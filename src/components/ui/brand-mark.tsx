"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { LogoMark } from "@/components/ui/logo";
import type { LogoShape, PartnerBrand } from "@/lib/partner-brand";
import { cn } from "@/lib/utils";

/**
 * The mark in a shell's corner: the partner's logo when it uploaded one, the
 * IELTSVega mark otherwise. Every white-labelled surface draws it through here
 * so "which logo?" is answered in one place, the way LogoMark answers "which
 * file?".
 *
 * `size` is a HEIGHT. The IELTSVega mark is square, but a class's logo is
 * often a wordmark three times as wide as it is tall, and squeezing that into
 * a square box shrank it to a sliver. So a partner logo keeps its own shape,
 * up to `maxWidth`.
 *
 * `tile` is for dark and coloured surfaces — the sidebar, the sign-in panel, a
 * coloured header: see PartnerLogo. The IELTSVega mark is drawn for those
 * already and never gets one.
 */
export function BrandLogo({
  brand,
  size,
  maxWidth,
  tile = false,
  className,
  priority = false,
}: {
  brand: PartnerBrand | null | undefined;
  /** Height in px; also the IELTSVega mark's width. */
  size: number;
  /** The widest a partner's logo may grow, in px. */
  maxWidth?: number;
  tile?: boolean;
  className?: string;
  priority?: boolean;
}) {
  if (!brand?.logoUrl) {
    return <LogoMark className={className} style={{ width: size, height: size }} priority={priority} />;
  }
  return (
    <PartnerLogo
      src={brand.logoUrl}
      shape={brand.logoShape}
      size={size}
      maxWidth={maxWidth}
      tile={tile}
      className={className}
      priority={priority}
    />
  );
}

/**
 * A partner's logo, on a white tile when `tile` is set.
 *
 * THE TILE IS WHAT MAKES IT READABLE on a coloured surface. Logos are drawn
 * for white paper, and the sidebar is painted in the class's own brand colour
 * — usually the very colour of the logo's lettering, so Tesca's teal wordmark
 * vanished into Tesca's teal sidebar. On a light surface it would only be a
 * box around a box, so it is left off there.
 *
 * A logo that brings its own coloured backdrop — a badge, white letters on a
 * blue block — never gets the tile: around one of those it is only a white
 * frame. The upload decides which (src/lib/logo-image.ts), so it is known
 * before the image loads and nothing flickers.
 *
 * Exported for the admin form's preview, which also draws a file not yet
 * uploaded (no `shape`: tiled, until the save says otherwise).
 */
export function PartnerLogo({
  src,
  shape,
  size,
  maxWidth = size * 4,
  tile = false,
  className,
  priority = false,
}: {
  src: string;
  shape?: LogoShape | null;
  size: number;
  maxWidth?: number;
  tile?: boolean;
  className?: string;
  priority?: boolean;
}) {
  const image = (height: number, widest: number, extra?: string) => (
    // A plain <img>: the logo is already a small, cached, same-origin file, and
    // next/image would need every query-string version allow-listed.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      // Decorative, as with LogoMark: the name is always typed beside it.
      alt=""
      aria-hidden
      // The stored size reserves the logo's width before it loads.
      width={shape?.width}
      height={shape?.height}
      fetchPriority={priority ? "high" : undefined}
      className={cn("block w-auto shrink-0 object-contain", extra)}
      style={{ height, maxWidth: widest }}
    />
  );

  if (!tile || shape?.ownBackdrop) return image(size, maxWidth, className);

  const pad = Math.max(2, Math.round(size * 0.1));
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center bg-white ring-1 ring-black/5", className)}
      style={{ height: size, padding: pad, borderRadius: Math.round(size * 0.22) }}
    >
      {image(size - 2 * pad, maxWidth - 2 * pad)}
    </span>
  );
}

/**
 * Puts the partner's name in the browser tab, and its icon in the favicon.
 *
 * Page titles are written as "Practice · IELTSVega" in some forty files; this
 * rewrites the brand half on the client rather than threading a name through
 * every one of their `metadata` exports. It re-applies on navigation and
 * whenever Next swaps the <title>, which it does after the route change lands.
 *
 * ONLY TITLES NEXT WROTE ARE REWRITTEN. A class called "Test IELTSVega" still
 * contains the word after the swap, and the observer fires on our own write —
 * so without remembering what we set, it rewrote its own output forever
 * ("Test Test Test …") and the tab never finished loading.
 *
 * THE FAVICON IS LEFT ALONE ON THE CLASS'S OWN ADDRESS. There the server
 * already answers the icon URLs with the class's icons — its favicon, or its
 * logo made square (src/lib/partner-icon.ts) — and pointing the links at the
 * raw logo here would cover them up. Anywhere else (a class's student signed
 * in on the main site) the links are pointed at those same icons by the
 * class's subdomain, or at the logo itself for a class without one.
 *
 * The favicon links are Next's own (favicon.ico, icon.png, apple-icon), so they
 * are re-pointed in place rather than removed — React owns those nodes — and
 * re-pointed again whenever Next puts them back.
 */
export function BrandDocument({ brand }: { brand: PartnerBrand | null | undefined }) {
  const pathname = usePathname();
  const name = brand?.name;
  const logo = brand?.logoUrl ?? null;
  const subdomain = brand?.subdomain ?? null;

  useEffect(() => {
    if (!name) return;
    let written: string | null = null;
    const apply = () => {
      if (document.title === written || !document.title.includes("IELTSVega")) return;
      written = document.title.replaceAll("IELTSVega", name);
      document.title = written;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, [name, pathname]);

  useEffect(() => {
    // The class's own address: the server's icons are already the class's.
    if (subdomain && window.location.hostname.startsWith(`${subdomain}.`)) return;
    if (!subdomain && !logo) return;
    const iconFor = (link: HTMLLinkElement) =>
      subdomain
        ? `/api/partner-icon/${subdomain}/${link.rel === "apple-touch-icon" ? "apple-icon.png" : "icon.png"}`
        : logo!;
    const apply = () => {
      document.head
        .querySelectorAll<HTMLLinkElement>('link[rel~="icon"], link[rel="apple-touch-icon"]')
        .forEach((link) => {
          const href = iconFor(link);
          if (link.getAttribute("href") === href) return;
          link.href = href;
          // The sizes and type described IELTSVega's files, not the class's icon.
          link.removeAttribute("sizes");
          link.removeAttribute("type");
        });
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
    return () => observer.disconnect();
  }, [subdomain, logo, pathname]);

  return null;
}
