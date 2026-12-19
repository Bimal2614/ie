import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { INLINE_ANALYTICS_SCRIPTS } from "@/lib/analytics-snippets";
import { SIGNED_OUT_PARAM, safeNext } from "@/lib/auth-routes";
import { sameHostUrl, subdomainFromHost } from "@/lib/partner-brand";

/**
 * Proxy (formerly "middleware") — runs before every matched route.
 *
 * Responsibilities:
 *  1. Emit a fresh, nonce-based Content-Security-Policy + the full set of
 *     hardening headers on every response.
 *  2. Perform *optimistic* auth routing based only on cookie presence
 *     (the authoritative check happens in the DAL against the DB).
 *
 * It never touches the database — proxy runs on the hot path for every
 * request, so DB work would be a latency/DoS risk.
 */

const isDev = process.env.NODE_ENV === "development";

// Must match SESSION_COOKIE in src/lib/session.ts.
const SESSION_COOKIE = isDev ? "ielts_session" : "__Host-ielts_session";

// Anything under these prefixes requires a session.
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/practice",
  "/mock",
  "/profile",
  "/settings",
  "/admin",
  // Admin-only in practice — this list routes on cookie presence alone, so
  // requireAdmin() in the route's layout is what keeps candidates out.
  "/verify-students",
  // Partner-only, by the same rule: requirePartner() in the layout is the gate,
  // and this line only means a signed-out visitor gets the login form instead of
  // a redirect loop.
  "/partner",
];
// Auth pages a logged-in user shouldn't see.
const AUTH_ROUTES = ["/login", "/signup"];

/**
 * Routes that get the STRICT, nonce-based CSP. Everything else gets the public
 * one, which allows inline scripts and carries no nonce.
 *
 * WHY TWO POLICIES. A nonce is per request, so a page that carries one can never
 * be served from the CDN. With one policy for everything the whole site was
 * rendered in iad1 on every visit, and ~2–3% of those uncached responses were
 * measured freezing mid-body on the way to India (29 Sep 2026) — the reported
 * "sometimes takes 9–10 seconds". Public pages are now prerendered and cached at
 * the edge; the trade is that an injected inline script would run on them.
 *
 * EVERY ROUTE HERE MUST RENDER DYNAMICALLY. Next stamps the nonce onto its own
 * scripts only while rendering a request; a prerendered page served under this
 * policy has un-nonced scripts, so it never hydrates — a dead page with no error
 * on screen. These are all dynamic because they read the session cookie or
 * search params; check `next build`'s route table (ƒ, not ○) before adding one.
 */
const STRICT_CSP_PREFIXES = [
  ...PROTECTED_PREFIXES,
  "/mock-test",
  "/mock-tests",
  "/history",
  "/results",
  "/section-practice",
  "/login",
  "/signup",
  "/reset-password",
  "/invite",
];

const matchesPrefix = (pathname: string, prefixes: readonly string[]) =>
  prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));

/**
 * What a partner subdomain (classx.ieltsvega.com) serves: the app a class's
 * students and staff use, and nothing else. Every page drawn in IELTSVega's
 * marketing chrome (MarketingShell, LandingNav, LandingFooter: pricing,
 * contact, the legal pages, resources, the blog, the tools) puts IELTSVega's
 * logo in front of a class's students, so none of them is served here. A
 * request for one stays on the class's address and goes to its dashboard
 * (signed in) or its sign-in form (signed out): the class sells the plans, so
 * its students never see IELTSVega's pricing and are never sent to www.
 *
 * AN ALLOW-LIST, NOT A DENY-LIST: a page added to the site later is blocked on
 * a class subdomain until somebody decides a class should serve it too. Check
 * it does not render the marketing chrome before adding it here.
 *
 * /admin and /verify-students are deliberately absent. IELTSVega's own admin
 * lives on www only.
 */
const PARTNER_HOST_PREFIXES = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/invite",
  "/logout",
  "/verify-email",
  "/dashboard",
  "/history",
  "/practice",
  "/section-practice",
  "/mock-test",
  "/mock-tests",
  "/results",
  "/settings",
  "/partner",
  "/manifest.webmanifest",
];

/**
 * The icon and manifest URLs every page links (from the files in src/app),
 * which a class's subdomain answers with the class's own. The three images
 * are also the third matcher entry in `config` below, kept to class hosts.
 */
const PARTNER_ICON_PATHS = new Set(["/favicon.ico", "/icon.png", "/apple-icon.png", "/manifest.webmanifest"]);

/**
 * The analytics bootstraps the root layout renders inline, trusted on strict
 * routes by hash — the layout cannot read the nonce without making every route
 * dynamic. Computed once per instance from the same strings the page renders.
 */
const ANALYTICS_HASHES = INLINE_ANALYTICS_SCRIPTS.map(
  (code) => `'sha256-${createHash("sha256").update(code, "utf8").digest("base64")}'`,
).join(" ");

// S3-hosted media (listening audio, Task 1 images) and signed URLs live on
// *.amazonaws.com. Allowed for media/img/fetch so playback isn't CSP-blocked.
const S3 = "https://*.amazonaws.com";

/**
 * Razorpay Checkout's origins.
 *
 * The modal is an IFRAME served from api.razorpay.com, loaded by a script from
 * checkout.razorpay.com, which then talks to several razorpay.com subdomains
 * (api for the payment itself, lumberjack for its telemetry) and pulls bank and
 * wallet logos from its CDN. Every one of those is a separate CSP directive,
 * and the failure mode when one is missing is silent: the button opens an empty
 * white box with the refusal only in the console.
 *
 * The wildcard covers those subdomains without pinning a list that Razorpay is
 * free to change. It is not in `script-src`, where `strict-dynamic` makes host
 * expressions meaningless — the checkout script is trusted there by being
 * inserted from already-trusted code (see use-razorpay-checkout.ts), not by its
 * origin, which is the stronger rule and the reason the host is listed here for
 * documentation and for browsers too old to honour strict-dynamic.
 */
const RAZORPAY = "https://*.razorpay.com";

/**
 * Google Analytics 4 and Microsoft Clarity origins.
 *
 * Split across three directives because the tags do three different things and
 * a missing one fails silently in a different way:
 *   script — the loaders. Listed for documentation and for browsers too old to
 *            honour strict-dynamic; modern ones trust the nonce instead.
 *   connect — where the beacons actually POST. Miss this and the tag loads,
 *            the console stays quiet, and every report reads zero.
 *   img    — GA4 falls back to a pixel when fetch/beacon is unavailable, and
 *            Clarity serves its recorder assets from the same hosts.
 *
 * c.bing.com is Clarity's, not a stray: the recorder pings it for consent state.
 * facebook.com / connect.facebook.net are the Meta Pixel's beacon and loader.
 */
const ANALYTICS_SCRIPT = "https://*.googletagmanager.com https://*.clarity.ms https://connect.facebook.net";
const ANALYTICS_CONNECT =
  "https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.clarity.ms https://c.bing.com https://www.facebook.com https://connect.facebook.net";
const ANALYTICS_IMG =
  "https://*.google-analytics.com https://*.googletagmanager.com https://*.clarity.ms https://www.facebook.com";

/**
 * Sentry's ingest host for the ielts-vega project (US region). Errors, traces
 * and replays POST here. Replay also compresses in a worker it starts from a
 * blob: URL — hence the worker-src below, without which it falls back to
 * script-src and the recorder is refused.
 */
const SENTRY = "https://*.ingest.us.sentry.io";

/**
 * `nonce` present → the strict policy for app routes. Absent → the public one.
 *
 * The public `script-src` is `'unsafe-inline' https:` rather than a host list:
 * without strict-dynamic, every script GTM's container inserts must match by
 * host, and a tag added there later from a new vendor would be blocked silently.
 * It must carry NO nonce and NO hash — either one makes browsers ignore
 * 'unsafe-inline', and then Next's own inline scripts on a prerendered page are
 * refused.
 */
function buildCsp(nonce: string | null): string {
  const scriptSrc = nonce
    ? // 'strict-dynamic' lets the nonce'd Next bootstrap and the hashed
      // analytics loaders pull in the rest.
      `script-src 'self' 'nonce-${nonce}' ${ANALYTICS_HASHES} 'strict-dynamic' ${RAZORPAY} ${ANALYTICS_SCRIPT}`
    : `script-src 'self' 'unsafe-inline' https:`;
  return [
    `default-src 'self'`,
    // 'unsafe-eval' is dev-only (React uses eval for better stack traces).
    `${scriptSrc}${isDev ? " 'unsafe-eval'" : ""}`,
    // Styles use 'unsafe-inline' WITHOUT a nonce. Per the CSP spec, a nonce (or
    // hash) in style-src makes the browser IGNORE 'unsafe-inline' — which would
    // block every React inline style={{…}} (colours, gradients, widths, fonts)
    // and Next's own injected styles. Inline style is low-risk (it can't run
    // JS); scripts stay strict with the nonce above, where the real risk is.
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' blob: data: ${S3} ${RAZORPAY} ${ANALYTICS_IMG}`,
    `media-src 'self' blob: ${S3}`,
    `font-src 'self'`,
    `object-src 'none'`,
    `base-uri 'self'`,
    // Razorpay posts to its own domain for the bank / 3-D Secure hop.
    `form-action 'self' ${RAZORPAY}`,
    `frame-ancestors 'none'`, // clickjacking protection (with X-Frame-Options)
    // The Checkout modal itself. Without this it falls back to default-src
    // 'self' and the button opens a blank white box.
    // ...and GTM's noscript fallback iframe.
    `frame-src ${RAZORPAY} https://www.googletagmanager.com`,
    `connect-src 'self' ${S3} ${RAZORPAY} ${ANALYTICS_CONNECT} ${SENTRY}`,
    `worker-src 'self' blob:`,
    `upgrade-insecure-requests`,
  ].join("; ");
}

function applySecurityHeaders(res: NextResponse, csp: string, partnerHost?: string | null): void {
  res.headers.set("Content-Security-Policy", csp);
  if (partnerHost) res.headers.set("X-Robots-Tag", "noindex, nofollow");
  // Force HTTPS for 2 years incl. subdomains (only meaningful over TLS).
  if (!isDev) {
    res.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload",
    );
  }
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("X-DNS-Prefetch-Control", "off");
  res.headers.set(
    "Permissions-Policy",
    // `payment=(self)` enables the Payment Request API that Razorpay Checkout
    // uses for saved cards and wallet autofill; it was disabled outright here
    // before there was anything on the site to pay for.
    "camera=(), geolocation=(), payment=(self), usb=(), microphone=(self)",
  );
  /*
   * `same-origin-allow-popups`, not `same-origin`.
   *
   * Razorpay Checkout sends some methods — netbanking especially — through a
   * popup that reports the result back via `window.opener`. Under plain
   * `same-origin` the browser severs that reference, and the popup completes
   * the payment with no way to tell the page it did: the customer is charged
   * and the modal sits there spinning. The relaxation only concerns popups THIS
   * page opens; a cross-origin document still cannot reach into this one, which
   * is the protection that matters here.
   */
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  res.headers.set("Cross-Origin-Resource-Policy", "same-origin");
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const partnerHost = subdomainFromHost(request.headers.get("host"));

  /*
   * A class's subdomain is not a website anyone should find in search: one
   * robots.txt that refuses everything, and noindex on every response below.
   */
  if (partnerHost && pathname === "/robots.txt") {
    return new NextResponse("User-agent: *\nDisallow: /\n", {
      headers: { "Content-Type": "text/plain", "Cache-Control": "public, max-age=3600" },
    });
  }
  /*
   * The class's own tab icon, home-screen icons and app name. The pages link
   * the same URLs on every host, so they stay prerendered; only here, on a
   * class's subdomain, do those URLs answer with the class's version. See
   * src/lib/partner-icon.ts.
   */
  if (partnerHost && PARTNER_ICON_PATHS.has(pathname)) {
    return NextResponse.rewrite(new URL(`/api/partner-icon/${partnerHost}${pathname}`, request.url));
  }
  if (partnerHost && pathname !== "/" && !matchesPrefix(pathname, PARTNER_HOST_PREFIXES)) {
    // Same host, so the class's brand stays on screen. Only the cookie's
    // presence is checked: a stale one costs a hop through /dashboard's own
    // session check, which sends it to /logout and then /login.
    const signedIn = Boolean(request.cookies.get(SESSION_COOKIE)?.value);
    const res = NextResponse.redirect(sameHostUrl(signedIn ? "/dashboard" : "/login", request));
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }
  const strict = matchesPrefix(pathname, STRICT_CSP_PREFIXES);
  const nonce = strict ? Buffer.from(crypto.randomUUID()).toString("base64") : null;
  const csp = buildCsp(nonce);

  // Make the nonce + CSP visible to the renderer so Next can stamp its scripts.
  // Only on strict routes: a public page is served from the CDN and never sees
  // this request.
  const requestHeaders = new Headers(request.headers);
  if (nonce) {
    requestHeaders.set("x-nonce", nonce);
    requestHeaders.set("Content-Security-Policy", csp);
  }

  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  const isProtected = matchesPrefix(pathname, PROTECTED_PREFIXES);
  const isAuthRoute = AUTH_ROUTES.includes(pathname);

  // Not logged in → bounce to login, preserving intended destination. On a
  // partner host the home page is the sign-in form: there is no landing page.
  if ((isProtected || (partnerHost && pathname === "/")) && !hasSession) {
    const url = new URL("/login", request.url);
    if (pathname !== "/") url.searchParams.set("next", pathname);
    const res = NextResponse.redirect(url);
    applySecurityHeaders(res, csp, partnerHost);
    return res;
  }

  // Already logged in → keep them out of login/signup. Skipped when the request
  // is the hop straight out of /logout: if the cookie-clearing Set-Cookie ever
  // fails to apply, bouncing to /dashboard would restart the /dashboard →
  // /logout → /login loop and the router would give up on a blank page. With
  // the marker honoured, a failed clear costs one extra hop and still lands on
  // a usable login form.
  //
  // The home page is in the same position: it is a prerendered landing page, so
  // the "signed in → your dashboard" hop it used to make with a database lookup
  // happens here instead. A stale cookie costs one extra hop — /dashboard's own
  // session check sends it through /logout, which clears it.
  //
  // HONOUR `next` ON THE AUTH ROUTES. The practice links under every prompt in
  // the blog's topic tables go through /signup?next=/practice/…; sending a
  // signed-in reader to /dashboard instead loses the page the link promised.
  // `safeNext` is the same validation the sign-in action uses (same-site path
  // only, never back to an auth route), so this opens no redirect.
  const justSignedOut = request.nextUrl.searchParams.has(SIGNED_OUT_PARAM);
  if ((isAuthRoute || pathname === "/") && hasSession && !justSignedOut) {
    const destination = isAuthRoute ? safeNext(request.nextUrl.searchParams.get("next")) : "/dashboard";
    const res = NextResponse.redirect(new URL(destination, request.url));
    applySecurityHeaders(res, csp, partnerHost);
    return res;
  }

  const res = NextResponse.next({ request: { headers: requestHeaders } });
  applySecurityHeaders(res, csp, partnerHost);
  return res;
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
    /*
     * Prefetches too, but only on a host with a subdomain in front. Without
     * this a prefetched link to a marketing page (/pricing, /resources, /blog)
     * skipped the redirect, and a click rendered IELTSVega's marketing pages on
     * the class's address. Through here the prefetch gets the redirect too.
     *
     * Kept to such hosts so the thousands of prefetches on www still cost
     * nothing.
     */
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
      has: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "host", value: "^(?!www\\.)[a-z0-9-]+\\.(?:ieltsvega\\.com|localhost)(?::\\d+)?$" },
      ],
    },
    /*
     * The tab and home-screen icons, which the first entry skips as static
     * files — on a class's host only, so www's icons still never run the proxy.
     * The manifest needs no entry: the first one already covers it.
     */
    {
      source: "/(favicon\\.ico|icon\\.png|apple-icon\\.png)",
      has: [
        { type: "header", key: "host", value: "^(?!www\\.)[a-z0-9-]+\\.(?:ieltsvega\\.com|localhost)(?::\\d+)?$" },
      ],
    },
  ],
};
