"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { LogoMark } from "@/components/ui/logo";
import { cn } from "@/lib/utils";

/**
 * LandingNav — the one sticky header for the marketing landing. Reusable and
 * self-contained: it starts transparent over the dark hero (light text) and,
 * once scrolled past the hero, turns into a solid theme surface (ink text +
 * hairline border). No glass, all colours from the theme tokens.
 */

// In-page anchors (#) scroll (only meaningful on the homepage); routes (/) are
// real pages. Route links MUST use <Link> below so navigation is client-side —
// a plain <a> triggers a full reload, which remounts the app and re-fires the
// AuthProvider's /api/me probe on every click.
const LINKS = [
  { label: "Pricing", href: "/pricing" },
  { label: "Resources", href: "/resources" },
  { label: "Templates", href: "/templates" },
  { label: "Blog", href: "/blog" },
  { label: "FAQ", href: "/faq" },
];

export function LandingNav({
  alwaysSolid = false,
  banner,
}: {
  alwaysSolid?: boolean;
  /**
   * A strip above the nav row (the home page's offer banner). Shown only while
   * the page is at the top, then collapsed, so it reads as scrolling away with
   * the page; it sits inside the fixed header, so it never shifts the layout.
   */
  banner?: ReactNode;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const solid = alwaysSolid || scrolled;
  const hasBanner = banner != null;
  const showBanner = hasBanner && atTop && !solid;
  // Shared app-wide auth state (one probe, see AuthProvider). null = unknown:
  // guests see the default CTAs immediately; logged-in visitors get "Dashboard".
  const { authenticated: authed } = useAuth();

  useEffect(() => {
    // Pages with a dark hero start transparent; flip to solid past the hero.
    // Pages passing `alwaysSolid` (light pages, no hero) skip the listener.
    if (alwaysSolid && !hasBanner) return;
    const onScroll = () => {
      setScrolled(window.scrollY > window.innerHeight * 0.8);
      setAtTop(window.scrollY < 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [alwaysSolid, hasBanner]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        // On scroll the bar detaches from the edges so it can read as a pill.
        solid ? "px-3 pt-3 sm:px-5" : "px-0 pt-0",
      )}
    >
      {hasBanner && (
        <div
          inert={!showBanner}
          className={cn(
            "grid transition-[grid-template-rows] duration-300",
            showBanner ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
          )}
        >
          <div className="overflow-hidden">{banner}</div>
        </div>
      )}
      <div
        className={cn(
          "mx-auto flex w-full max-w-6xl items-center justify-between transition-all duration-300",
          // Rounds into a floating pill once scrolled; flush + transparent at top.
          solid ? "rounded-full border border-line bg-paper px-5 py-2.5 shadow-lg" : "px-5 py-3.5",
        )}
      >
        <Link href="/" className={cn("flex items-center gap-2 font-semibold transition-colors", solid ? "text-ink" : "text-white")}>
          <LogoMark className="size-8" priority />
          IELTSVega
        </Link>

        <nav className="hidden items-center gap-8 text-[13px] font-medium md:flex">
          {LINKS.map((l) => {
            const cls = cn("transition-colors", solid ? "text-ink-soft hover:text-ink" : "text-white/70 hover:text-white");
            // Hash links scroll in-page (plain <a>); route links navigate
            // client-side via <Link> so the app doesn't reload + refetch /api/me.
            return l.href.startsWith("#") ? (
              <a key={l.label} href={l.href} className={cls}>{l.label}</a>
            ) : (
              <Link key={l.label} href={l.href} className={cls}>{l.label}</Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {authed ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-green px-4 py-2 text-sm font-semibold text-green-ink transition-[filter] hover:brightness-105"
            >
              <LayoutDashboard className="size-4" /> Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className={cn("hidden rounded-lg px-3.5 py-2 text-sm font-medium transition-colors sm:block", solid ? "text-ink-soft hover:text-ink" : "text-white/70 hover:text-white")}
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 rounded-lg bg-green px-4 py-2 text-sm font-semibold text-green-ink transition-[filter] hover:brightness-105"
              >
                Get started <ArrowRight className="size-4" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
