"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, auditLog } from "@/db/schema";
import { signupSchema, loginSchema, type AuthFormState } from "@/lib/validation";
import { hashPassword, verifyPassword, fakeVerify } from "@/lib/security/password";
import { rateLimit, clearRateLimit } from "@/lib/security/rate-limit";
import { homeFor, safeNext } from "@/lib/auth-routes";
import {
  createSession,
  destroySession,
  getRequestContext,
} from "@/lib/session";
import { getCurrentUser } from "@/lib/dal";
import { deactivatedMessage } from "@/lib/account-status";
import { liftExpiredPause } from "@/lib/security/rate-guard";
import { isUniqueViolation } from "@/lib/db-errors";
import { referringPartner } from "@/lib/partners";
import { emailBrandFrom, partnerOrigin, requestTenant } from "@/lib/partner-tenant";
import {
  clearedInviteCookie,
  INVITE_COOKIE,
  openInvite,
  redeemInvite,
} from "@/lib/partner-invites";
import { sendEmail } from "@/lib/email/mailer";
import { welcomeTemplate } from "@/lib/email/templates";
import { env } from "@/lib/env";
import { SIGNED_UP_COOKIE } from "@/lib/analytics";
import { creditsForNewAccount, readDeviceSignals, recordSignupDevice } from "@/lib/security/ai-credits";

// Identical message for "no such user" and "wrong password" — no enumeration.
const INVALID_CREDENTIALS = "Incorrect email or password.";

const LOCKOUT_THRESHOLD = 5; // failed attempts before the account locks
const LOCKOUT_BASE_MS = 15 * 60 * 1000; // 15 min, doubling each further failure
const LOCKOUT_CAP_MS = 24 * 60 * 60 * 1000; // capped at 24h

function lockoutMs(attempts: number): number {
  const over = Math.max(0, attempts - LOCKOUT_THRESHOLD);
  return Math.min(LOCKOUT_BASE_MS * 2 ** over, LOCKOUT_CAP_MS);
}

async function audit(
  userId: string | null,
  event: string,
  ip: string | null,
  userAgent: string | null,
  metadata?: Record<string, unknown>,
): Promise<void> {
  try {
    await db.insert(auditLog).values({ userId, event, ipAddress: ip, userAgent, metadata });
  } catch {
    // Never let audit logging break the auth flow.
  }
}

/* ------------------------------------------------------------------ *
 * Sign up
 * ------------------------------------------------------------------ */
export async function signup(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = signupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    targetModule: formData.get("targetModule") ?? "academic",
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const { name, email, phone, password, targetModule } = parsed.data;
  const { ip, userAgent } = await getRequestContext();

  // Throttle account creation per network.
  const limit = await rateLimit(`signup:ip:${ip ?? "unknown"}`, 10, 60 * 60);
  if (!limit.allowed) {
    return { error: "Too many sign-ups from this network. Please try again later." };
  }

  const passwordHash = await hashPassword(password);

  /*
   * The class whose invite link this signup came through, if any.
   *
   * THE ID IS RE-READ HERE, not taken on trust from the form: the page rendered
   * the welcome straight from the URL (see src/lib/partner-referral.ts), so
   * until this line nothing has checked that the class exists, is still ours,
   * or is still active. A `ref` that fails any of those is dropped in silence
   * and the account is created as an ordinary one — a broken link must cost the
   * candidate their institution, not their account.
   */
  /*
   * ON A CLASS'S SUBDOMAIN THE HOST DECIDES, not the form. Every account made
   * there belongs to that class — the session check refuses anyone else on
   * that host, so an unattached account would be created and immediately
   * signed out. A class we have suspended takes nobody new, so the signup is
   * turned away instead.
   */
  const tenant = await requestTenant();
  const referrer = await referringPartner(tenant ? tenant.partnerId : formData.get("ref"));
  if (tenant && !referrer) {
    return { error: `${tenant.name} isn't accepting new sign-ups right now. Please ask your institute.` };
  }

  /*
   * An emailed invitation (src/lib/partner-invites.ts), from its httpOnly
   * cookie. It counts only when the account is being created with the very
   * address it was sent to, and then it replaces any `ref`: the row is created
   * with no class and `redeemInvite` sets one below, so the claim and the
   * attachment happen in the same transaction or not at all.
   */
  const jar = await cookies();
  const inviteToken = jar.get(INVITE_COOKIE)?.value;
  const invite = await openInvite(inviteToken);
  const viaInvite = invite?.email === email;

  // Free AI credits, unless this browser has already claimed a grant.
  const device = await readDeviceSignals();
  const aiCredits = await creditsForNewAccount(device);

  let userId: string;
  try {
    const [created] = await db
      .insert(users)
      .values({
        name,
        email,
        emailNormalized: email,
        phone,
        passwordHash,
        targetModule,
        partnerId: viaInvite ? null : (referrer?.id ?? null),
        /*
         * A signup IS a sign-in — `createSession` runs three lines below.
         *
         * Left NULL, this row reads as "never signed in" everywhere the column
         * is used as last-seen, which is a partner's roster telling a class
         * that a student who just joined through its link has never turned up.
         * Only the `login` action used to set it, and only logins used to
         * create accounts we cared about that way.
         */
        lastLoginAt: new Date(),
        lastLoginIp: ip,
        aiCredits,
      })
      .returning({ id: users.id });
    userId = created.id;
  } catch (err) {
    if (isUniqueViolation(err)) {
      return { fieldErrors: { email: ["An account with this email already exists."] } };
    }
    throw err;
  }

  await createSession(userId); // rotates in a fresh session token
  await audit(userId, "signup", ip, userAgent);
  await recordSignupDevice(userId, device, ip, aiCredits);
  // Read once by SignupBeacon on the page this redirects to — the only way the
  // browser can learn an account was created. Readable by script on purpose.
  (await cookies()).set(SIGNED_UP_COOKIE, "email", {
    path: "/",
    maxAge: 600,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  /*
   * A SEPARATE EVENT FROM `partner.student.enrolled`, deliberately. Both end in
   * a row carrying the same `partner_id`, but one account was created by the
   * class — which chose the password and handed it over in the room — and this
   * one was created by the candidate, who chose their own. That is the
   * difference that matters the day anyone asks what a class may do to one of
   * its students' accounts, and it cannot be reconstructed later.
   */
  if (viaInvite) {
    // Its own audit event (`partner.student.invited`) is written by redeemInvite.
    // A race lost here (the invite expired or was used a moment ago) still
    // leaves a perfectly good account, just not in the class.
    await redeemInvite(inviteToken, { id: userId, email });
    jar.set(INVITE_COOKIE, "", clearedInviteCookie);
  } else if (referrer) {
    await audit(userId, "partner.student.referred", ip, userAgent, { partnerId: referrer.id });
  }
  const destination = safeNext(formData.get("next"));

  // Send the welcome email (best-effort — must never block signup, and the try
  // MUST NOT wrap the redirect below, which throws NEXT_REDIRECT).
  //
  // No verification step for now: addresses are taken at face value and nothing
  // in the app gates on `emailVerified`. To turn verification back on, issue an
  // `email_verify` token here and send `verifyEmailTemplate` instead; the token
  // type and the /verify-email route are both still in place.
  try {
    const brand = emailBrandFrom(tenant);
    const t = welcomeTemplate(name, `${tenant ? partnerOrigin(tenant.subdomain) : (env.APP_URL ?? "https://ieltsvega.com")}/dashboard`, brand);
    await sendEmail({ to: email, subject: t.subject, html: t.html, text: t.text, fromName: brand?.name });
  } catch {
    // A mail outage must not fail account creation.
  }

  redirect(destination);
}

/* ------------------------------------------------------------------ *
 * Log in
 * ------------------------------------------------------------------ */
export async function login(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const { email, password } = parsed.data;
  const { ip, userAgent } = await getRequestContext();

  // Two independent limiters: per-network and per-account.
  const ipLimit = await rateLimit(`login:ip:${ip ?? "unknown"}`, 30, 15 * 60);
  const emailLimit = await rateLimit(`login:email:${email}`, 8, 15 * 60);
  if (!ipLimit.allowed || !emailLimit.allowed) {
    const wait = Math.max(ipLimit.retryAfterSec, emailLimit.retryAfterSec);
    return { error: `Too many attempts. Please try again in about ${Math.ceil(wait / 60)} minute(s).` };
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.emailNormalized, email))
    .limit(1);

  // Unknown account: still spend bcrypt time, then give the generic error.
  if (!user) {
    await fakeVerify(password);
    await audit(null, "login.fail.unknown_user", ip, userAgent, { email });
    return { error: INVALID_CREDENTIALS };
  }

  // OAuth-only account (Google, no password). Spend bcrypt time, then nudge to
  // the right method without confirming the account exists to a stranger.
  if (!user.passwordHash) {
    await fakeVerify(password);
    return { error: "This account uses Google sign-in. Please continue with Google." };
  }

  // Honor an active lockout.
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    await audit(user.id, "login.blocked.locked", ip, userAgent);
    return { error: "Account temporarily locked due to failed attempts. Try again later." };
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    const attempts = user.failedLoginAttempts + 1;
    const lockedUntil =
      attempts >= LOCKOUT_THRESHOLD ? new Date(Date.now() + lockoutMs(attempts)) : null;
    await db
      .update(users)
      .set({ failedLoginAttempts: attempts, lockedUntil })
      .where(eq(users.id, user.id));
    await audit(user.id, "login.fail", ip, userAgent, { attempts });
    return { error: INVALID_CREDENTIALS };
  }

  // A deactivated account is refused HERE, with its reason, after the password
  // (so the answer reveals nothing to a stranger). Without this the session was
  // created, the DAL rejected it, and /logout showed "signed in on another
  // device" — see src/lib/account-status.ts.
  // An automatic pause past its 48 hours is lifted here and sign-in continues.
  if (user.deactivatedAt && !(await liftExpiredPause(user))) {
    await audit(user.id, "login.blocked.deactivated", ip, userAgent);
    return { error: deactivatedMessage(user) };
  }

  /*
   * A class's subdomain signs in that class's people only — its own login and
   * its students. Checked AFTER the password, so the answer cannot be used to
   * learn which addresses have accounts; anyone who knows the password is told
   * where their account actually lives. The failed-attempt counter is left
   * alone: the password was right.
   */
  const tenant = await requestTenant();
  if (tenant && user.partnerId !== tenant.partnerId) {
    await audit(user.id, "login.fail.wrong_partner_host", ip, userAgent, { partnerId: tenant.partnerId });
    return {
      error: `This account isn't part of ${tenant.name}. Sign in at ieltsvega.com instead.`,
    };
  }

  // Success: reset counters, bind last-login, rotate session, clear throttle.
  await db
    .update(users)
    .set({ failedLoginAttempts: 0, lockedUntil: null, lastLoginAt: new Date(), lastLoginIp: ip })
    .where(eq(users.id, user.id));
  await clearRateLimit(`login:email:${email}`);
  await createSession(user.id);
  await audit(user.id, "login.success", ip, userAgent);
  // Back to whatever they were trying to reach — the pricing card they pressed
  // Subscribe on, or the protected page the proxy bounced. `safeNext` is what
  // stops that being an open redirect; see src/lib/auth-routes.ts. With nothing
  // asked for, the fallback follows the role: a partner's home is its panel.
  redirect(safeNext(formData.get("next"), homeFor(user.role)));
}

/* ------------------------------------------------------------------ *
 * Log out
 * ------------------------------------------------------------------ */
export async function logout(): Promise<void> {
  const user = await getCurrentUser();
  const { ip, userAgent } = await getRequestContext();
  await destroySession();
  if (user) await audit(user.id, "logout", ip, userAgent);
  redirect("/login");
}
