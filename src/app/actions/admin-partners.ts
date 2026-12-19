"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { auditLog, coupons, partnerCoupons, partners, users } from "@/db/schema";
import { isUniqueViolation } from "@/lib/db-errors";
import { env } from "@/lib/env";
import { prepareLogo } from "@/lib/logo-image";
import {
  RESERVED_SUBDOMAINS,
  brandFrom,
  faviconUrl,
  isAllowedSubdomain,
  isHexColor,
  type LogoShape,
} from "@/lib/partner-brand";
import {
  attachSubdomain,
  detachSubdomain,
  domainStatus,
  type DomainResult,
} from "@/lib/partner-domains";
import { putObject } from "@/lib/speech/s3";
import { requireAdmin } from "@/lib/dal";
import {
  createPartnerWithLogin,
  setPartnerStatus,
  setPasswordFor,
  updatePartner,
} from "@/lib/partners";
import { couponSchema, createPartnerSchema, editPartnerSchema } from "@/lib/validation";

/**
 * Onboarding an institution — our side of the partnership.
 *
 * Every action here is admin-only and says so in its first line. They are thin
 * on purpose: the writes themselves live in src/lib/partners.ts, so the two
 * rows that make a partner (the class and its login) are always created
 * together, in one transaction, from one place.
 */

export type AdminPartnerResult =
  | { ok: true; partnerId?: string }
  | { ok: false; error?: string; fieldErrors?: Record<string, string[]> };

/**
 * Create a class and the single login we hand over with it.
 *
 * THE PASSWORD IS CHOSEN HERE AND SPOKEN ONCE. It is hashed with bcrypt on the
 * way in, exactly like a candidate's, so this screen is the last time anyone —
 * us included — can read it. If it is lost, it is reset, not recovered.
 */
export async function createPartnerAction(input: unknown): Promise<AdminPartnerResult> {
  const admin = await requireAdmin();

  const parsed = createPartnerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, fieldErrors: parsed.error.flatten().fieldErrors };

  const result = await createPartnerWithLogin(parsed.data);
  if (!result.ok) {
    return {
      ok: false,
      fieldErrors: { email: ["That email already has an account. Use another for the login."] },
    };
  }

  await db.insert(auditLog).values({
    userId: admin.id,
    event: "partner.created",
    metadata: { partnerId: result.partnerId, name: parsed.data.name },
  });

  revalidatePath("/admin/partners");
  return { ok: true, partnerId: result.partnerId };
}

/** Edit the class's own details. Its login and status change separately. */
export async function updatePartnerAction(
  partnerId: string,
  input: unknown,
): Promise<AdminPartnerResult> {
  await requireAdmin();
  if (!z.uuid().safeParse(partnerId).success) return { ok: false, error: "That request wasn't valid." };

  const parsed = editPartnerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, fieldErrors: parsed.error.flatten().fieldErrors };

  await updatePartner(partnerId, parsed.data);
  revalidatePath("/admin/partners");
  revalidatePath(`/admin/partners/${partnerId}`);
  return { ok: true };
}

/**
 * Suspend a class, or bring it back.
 *
 * SUSPENDING TAKES NOTHING AWAY FROM THE STUDENTS. Their plans run exactly as
 * long as they were paid for; what stops is the class's ability to enrol anyone
 * new or pay for anyone. Revoking students' access would be refunding ourselves
 * with their study time.
 */
export async function setPartnerStatusAction(
  partnerId: string,
  status: "active" | "suspended",
): Promise<AdminPartnerResult> {
  const admin = await requireAdmin();
  if (!z.uuid().safeParse(partnerId).success) return { ok: false, error: "That request wasn't valid." };
  if (status !== "active" && status !== "suspended") {
    return { ok: false, error: "That request wasn't valid." };
  }

  await setPartnerStatus(partnerId, status);
  await db.insert(auditLog).values({
    userId: admin.id,
    event: status === "suspended" ? "partner.suspended" : "partner.reactivated",
    metadata: { partnerId },
  });

  revalidatePath("/admin/partners");
  revalidatePath(`/admin/partners/${partnerId}`);
  return { ok: true };
}

const resetLoginSchema = z.object({
  loginUserId: z.uuid(),
  password: z.string().min(6, "Use at least 6 characters").max(128),
});

/**
 * Rotate a class's password — after onboarding, or when they lose it.
 *
 * The target is re-read and checked to be a `partner` row before anything is
 * written: a user id in an argument is a claim, and without this check the
 * admin screen would be a way to set any account's password, our own included.
 */
export async function resetPartnerLoginPassword(input: unknown): Promise<AdminPartnerResult> {
  const admin = await requireAdmin();

  const parsed = resetLoginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Use a password of at least 6 characters." };
  const { loginUserId, password } = parsed.data;

  const [login] = await db
    .select({ id: users.id, partnerId: users.partnerId })
    .from(users)
    .where(and(eq(users.id, loginUserId), eq(users.role, "partner")))
    .limit(1);
  if (!login) return { ok: false, error: "That login no longer exists." };

  await setPasswordFor(loginUserId, password);
  await db.insert(auditLog).values({
    userId: admin.id,
    event: "partner.password_reset",
    metadata: { partnerId: login.partnerId, loginUserId },
  });

  if (login.partnerId) revalidatePath(`/admin/partners/${login.partnerId}`);
  return { ok: true };
}

/* ------------------------------------------------------------------ *
 * Coupons
 * ------------------------------------------------------------------ */

/** The columns a parsed coupon form writes, in minor units. */
function couponValues(data: ReturnType<typeof couponSchema.parse>) {
  return {
    code: data.code,
    plan: data.plan,
    amountInrCents: data.amountInr * 100,
    amountUsdCents: data.amountUsd === null ? null : data.amountUsd * 100,
    endsAt: data.endsAt ? new Date(`${data.endsAt}T23:59:59Z`) : null,
    note: data.note,
  };
}

const CODE_TAKEN = { ok: false as const, fieldErrors: { code: ["That code already exists."] } };

/** Every screen that shows a coupon or what it costs a class. */
function revalidateCouponScreens() {
  revalidatePath("/admin/coupons");
  revalidatePath("/admin/partners", "layout");
  revalidatePath("/partner", "layout");
}

/** Create a coupon. It does nothing until it is assigned to a class. */
export async function createCouponAction(input: unknown): Promise<AdminPartnerResult> {
  const admin = await requireAdmin();

  const parsed = couponSchema.safeParse(input);
  if (!parsed.success) return { ok: false, fieldErrors: parsed.error.flatten().fieldErrors };
  const values = couponValues(parsed.data);

  try {
    await db.insert(coupons).values(values);
  } catch (err) {
    if (isUniqueViolation(err)) return CODE_TAKEN;
    throw err;
  }

  await db.insert(auditLog).values({
    userId: admin.id,
    event: "coupon.created",
    metadata: { code: values.code, amountInrCents: values.amountInrCents, amountUsdCents: values.amountUsdCents },
  });

  revalidatePath("/admin/coupons");
  return { ok: true };
}

/**
 * Change a coupon's code, amounts, end date or note.
 *
 * APPLIES TO THE NEXT ORDER ONLY, for every class holding it. Seats already sold
 * keep what they were sold at — `partner_payments` froze the price and the
 * code — so this never rewrites a receipt.
 */
export async function updateCouponAction(couponId: string, input: unknown): Promise<AdminPartnerResult> {
  const admin = await requireAdmin();
  if (!z.uuid().safeParse(couponId).success) return { ok: false, error: "That request wasn't valid." };

  const parsed = couponSchema.safeParse(input);
  if (!parsed.success) return { ok: false, fieldErrors: parsed.error.flatten().fieldErrors };
  const values = couponValues(parsed.data);

  let updated: { id: string } | undefined;
  try {
    [updated] = await db
      .update(coupons)
      .set({ ...values, updatedAt: new Date() })
      .where(eq(coupons.id, couponId))
      .returning({ id: coupons.id });
  } catch (err) {
    if (isUniqueViolation(err)) return CODE_TAKEN;
    throw err;
  }
  if (!updated) return { ok: false, error: "That coupon no longer exists." };

  await db.insert(auditLog).values({
    userId: admin.id,
    event: "coupon.updated",
    metadata: { couponId, ...values, endsAt: values.endsAt?.toISOString() ?? null },
  });

  revalidateCouponScreens();
  return { ok: true };
}

/**
 * Turn a coupon on or off.
 *
 * DEACTIVATING CHANGES NOTHING ALREADY SOLD. Every seat bought under it keeps
 * the price it was bought at, and every class holding the coupon simply stops
 * seeing it at checkout. Unlike a delete, the assignments are kept, so turning
 * it back on restores it to the same classes.
 */
export async function setCouponStatusAction(
  couponId: string,
  status: "active" | "inactive",
): Promise<AdminPartnerResult> {
  const admin = await requireAdmin();
  if (!z.uuid().safeParse(couponId).success) return { ok: false, error: "That request wasn't valid." };
  if (status !== "active" && status !== "inactive") {
    return { ok: false, error: "That request wasn't valid." };
  }

  await db
    .update(coupons)
    .set({ status, updatedAt: new Date() })
    .where(eq(coupons.id, couponId));

  await db.insert(auditLog).values({
    userId: admin.id,
    event: status === "active" ? "coupon.activated" : "coupon.deactivated",
    metadata: { couponId },
  });

  revalidateCouponScreens();
  return { ok: true };
}

/**
 * Delete a coupon for good, and take it away from every class holding it.
 *
 * Safe for history: payments keep their own copy of the code and the price
 * (`partner_payments.coupon_code`, `list_price_cents`), and the assignments go
 * with the coupon by cascade.
 */
export async function deleteCouponAction(couponId: string): Promise<AdminPartnerResult> {
  const admin = await requireAdmin();
  if (!z.uuid().safeParse(couponId).success) return { ok: false, error: "That request wasn't valid." };

  const [deleted] = await db
    .delete(coupons)
    .where(eq(coupons.id, couponId))
    .returning({ code: coupons.code });
  if (!deleted) return { ok: false, error: "That coupon no longer exists." };

  await db.insert(auditLog).values({
    userId: admin.id,
    event: "coupon.deleted",
    metadata: { couponId, code: deleted.code },
  });

  revalidateCouponScreens();
  return { ok: true };
}

const couponIdsSchema = z.array(z.uuid()).max(100);

/**
 * Set exactly which coupons a class may apply — the whole list, replacing
 * whatever it held before. An empty list puts the class back on list price.
 *
 * Applies to their NEXT order; seats already paid for keep their price.
 */
export async function setPartnerCouponsAction(
  partnerId: string,
  couponIds: unknown,
): Promise<AdminPartnerResult> {
  const admin = await requireAdmin();
  if (!z.uuid().safeParse(partnerId).success) return { ok: false, error: "That request wasn't valid." };
  const parsed = couponIdsSchema.safeParse(couponIds);
  if (!parsed.success) return { ok: false, error: "That request wasn't valid." };
  const ids = [...new Set(parsed.data)];

  const [partner] = await db
    .select({ id: partners.id })
    .from(partners)
    .where(eq(partners.id, partnerId))
    .limit(1);
  if (!partner) return { ok: false, error: "That partner no longer exists." };

  if (ids.length > 0) {
    const found = await db.select({ id: coupons.id }).from(coupons).where(inArray(coupons.id, ids));
    if (found.length !== ids.length) {
      return { ok: false, error: "One of those coupons was just deleted. Refresh and try again." };
    }
  }

  await db.transaction(async (tx) => {
    await tx.delete(partnerCoupons).where(eq(partnerCoupons.partnerId, partnerId));
    if (ids.length > 0) {
      await tx.insert(partnerCoupons).values(ids.map((couponId) => ({ partnerId, couponId })));
    }
  });

  await db.insert(auditLog).values({
    userId: admin.id,
    event: "partner.coupons_set",
    metadata: { partnerId, couponIds: ids },
  });

  revalidatePath("/admin/coupons");
  revalidatePath("/admin/partners");
  revalidatePath(`/admin/partners/${partnerId}`);
  revalidatePath("/partner", "layout");
  return { ok: true };
}

/* ------------------------------------------------------------------ *
 * White label
 * ------------------------------------------------------------------ */

/** Logos are small marks, not photographs. */
const MAX_LOGO_BYTES = 512 * 1024;

/**
 * The image type a logo's bytes ACTUALLY are, from their magic number — never
 * from the filename or the browser's claim. SVG is deliberately absent: it is a
 * document that can carry script, and this file is served from our own origin.
 */
function sniffImage(bytes: Uint8Array): { ext: "png" | "jpg" | "webp"; contentType: string } | null {
  const at = (i: number, ...b: number[]) => b.every((v, k) => bytes[i + k] === v);
  if (at(0, 0x89, 0x50, 0x4e, 0x47)) return { ext: "png", contentType: "image/png" };
  if (at(0, 0xff, 0xd8, 0xff)) return { ext: "jpg", contentType: "image/jpeg" };
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) {
    return { ext: "webp", contentType: "image/webp" };
  }
  return null;
}

export type BrandingResult =
  /** `logo` is the stored logo as it will be drawn — trimmed — so the form can preview that. */
  | {
      ok: true;
      domain: DomainResult | null;
      logo?: { url: string; shape: LogoShape | null } | null;
      /** The stored favicon's URL, for the form's preview; null when there is none. */
      favicon?: string | null;
    }
  | { ok: false; error: string };

/**
 * Save a class's white label: subdomain, logo, favicon, tagline, colours. Every
 * field is optional, and an empty one clears that piece back to the IELTSVega
 * default (an empty favicon falls back to the logo first).
 *
 * A FormData rather than an object because the logo travels with it. The row
 * is written first and the domain wired second: a Vercel or Hostinger outage
 * must not lose what the admin typed, and the wiring is safe to retry.
 */
export async function savePartnerBrandingAction(
  partnerId: string,
  form: FormData,
): Promise<BrandingResult> {
  const admin = await requireAdmin();
  if (!z.uuid().safeParse(partnerId).success) return { ok: false, error: "That request wasn't valid." };

  const text = (key: string) => {
    const v = form.get(key);
    return typeof v === "string" && v.trim() ? v.trim() : null;
  };
  const subdomain = text("subdomain")?.toLowerCase() ?? null;
  const tagline = text("tagline");
  const brandColor = text("brandColor")?.toLowerCase() ?? null;
  const brandTextColor = text("brandTextColor")?.toLowerCase() ?? null;

  if (subdomain && RESERVED_SUBDOMAINS.has(subdomain)) {
    return { ok: false, error: `"${subdomain}" is kept for IELTSVega's own use. Pick another name, such as "${subdomain}class".` };
  }
  if (subdomain && !isAllowedSubdomain(subdomain)) {
    return {
      ok: false,
      error: "Use 2–40 lowercase letters, numbers or hyphens for the subdomain, starting with a letter or number.",
    };
  }
  if (tagline && tagline.length > 120) return { ok: false, error: "Keep the tagline under 120 characters." };
  if (brandColor && !isHexColor(brandColor)) return { ok: false, error: "The brand colour must look like #1a2b3c." };
  if (brandTextColor && !isHexColor(brandTextColor)) {
    return { ok: false, error: "The text colour must look like #1a2b3c." };
  }

  const [current] = await db
    .select({ subdomain: partners.subdomain, logoKey: partners.logoKey, faviconKey: partners.faviconKey })
    .from(partners)
    .where(eq(partners.id, partnerId))
    .limit(1);
  if (!current) return { ok: false, error: "That partner no longer exists." };

  let logoKey = form.get("removeLogo") === "1" ? null : current.logoKey;
  const logo = form.get("logo");
  if (logo instanceof File && logo.size > 0) {
    if (logo.size > MAX_LOGO_BYTES) return { ok: false, error: "The logo must be under 512 KB." };
    const bytes = new Uint8Array(await logo.arrayBuffer());
    const kind = sniffImage(bytes);
    if (!kind) return { ok: false, error: "Upload the logo as a PNG, JPG or WebP." };
    const prepared = await prepareLogo(bytes, kind.ext);
    if (!prepared) return { ok: false, error: "That image couldn't be read. Try exporting it again as a PNG." };
    // Its size and backdrop ride in the name, so the shells know the logo's
    // shape before it loads (see logoShape in partner-brand.ts).
    const name = `${randomUUID()}-${prepared.width}x${prepared.height}${prepared.ownBackdrop ? "-bg" : ""}.${kind.ext}`;
    const key = `${env.S3_FOLDER_PREFIX ?? ""}partner-logos/${partnerId}/${name}`;
    if (!(await putObject(key, prepared.bytes, kind.contentType))) {
      return { ok: false, error: "The logo couldn't be stored. Check the S3 settings and try again." };
    }
    logoKey = key;
  }

  // The tab icon: the same checks and trim as the logo, under its own name.
  // Left out, the icons are made from the logo (src/lib/partner-icon.ts).
  let faviconKey = form.get("removeFavicon") === "1" ? null : current.faviconKey;
  const favicon = form.get("favicon");
  if (favicon instanceof File && favicon.size > 0) {
    if (favicon.size > MAX_LOGO_BYTES) return { ok: false, error: "The favicon must be under 512 KB." };
    const bytes = new Uint8Array(await favicon.arrayBuffer());
    const kind = sniffImage(bytes);
    if (!kind) return { ok: false, error: "Upload the favicon as a PNG, JPG or WebP." };
    const prepared = await prepareLogo(bytes, kind.ext);
    if (!prepared) return { ok: false, error: "That favicon couldn't be read. Try exporting it again as a PNG." };
    const key = `${env.S3_FOLDER_PREFIX ?? ""}partner-logos/${partnerId}/favicon-${randomUUID()}.${kind.ext}`;
    if (!(await putObject(key, prepared.bytes, kind.contentType))) {
      return { ok: false, error: "The favicon couldn't be stored. Check the S3 settings and try again." };
    }
    faviconKey = key;
  }

  try {
    await db
      .update(partners)
      .set({ subdomain, tagline, brandColor, brandTextColor, logoKey, faviconKey, updatedAt: new Date() })
      .where(eq(partners.id, partnerId));
  } catch (err) {
    if (isUniqueViolation(err)) return { ok: false, error: "Another class already has that subdomain." };
    throw err;
  }

  await db.insert(auditLog).values({
    userId: admin.id,
    event: "partner.branding_updated",
    metadata: {
      partnerId,
      subdomain,
      previousSubdomain: current.subdomain,
      logoChanged: logoKey !== current.logoKey,
      faviconChanged: faviconKey !== current.faviconKey,
    },
  });

  // A rename frees the old name — on Vercel and in DNS — before taking the new.
  if (current.subdomain && current.subdomain !== subdomain) await detachSubdomain(current.subdomain);
  const domain = subdomain ? await attachSubdomain(subdomain) : null;

  revalidatePath(`/admin/partners/${partnerId}`);
  const saved = logoKey ? brandFrom({ id: partnerId, name: "", subdomain, logoKey, tagline, brandColor, brandTextColor }) : null;
  return {
    ok: true,
    domain,
    logo: saved?.logoUrl ? { url: saved.logoUrl, shape: saved.logoShape } : null,
    favicon: faviconKey ? faviconUrl(partnerId, faviconKey) : null,
  };
}

/** Re-check a subdomain, or retry wiring it up when it is missing. */
export async function checkPartnerDomainAction(partnerId: string): Promise<BrandingResult> {
  await requireAdmin();
  if (!z.uuid().safeParse(partnerId).success) return { ok: false, error: "That request wasn't valid." };
  const [row] = await db
    .select({ subdomain: partners.subdomain })
    .from(partners)
    .where(eq(partners.id, partnerId))
    .limit(1);
  if (!row?.subdomain) return { ok: true, domain: null };
  const status = await domainStatus(row.subdomain);
  return { ok: true, domain: status.state === "missing" ? await attachSubdomain(row.subdomain) : status };
}
