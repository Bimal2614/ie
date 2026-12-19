import { eq } from "drizzle-orm";

import { db } from "@/db";
import { partners } from "@/db/schema";
import { isAllowedSubdomain, isHexColor, sameHostUrl } from "@/lib/partner-brand";
import { ICON_CACHE_CONTROL, ICON_FILES, isIconFile, renderIcon, type IconFile } from "@/lib/partner-icon";
import { getObjectStream } from "@/lib/speech/s3";

/**
 * A class's browser-tab icon, home-screen icons and web app manifest.
 *
 * Reached by the proxy's rewrite on a class's subdomain (`/favicon.ico` there
 * becomes `/api/partner-icon/<subdomain>/favicon.ico`), never linked by a
 * page. Why it is done this way, and why it caches for a day rather than
 * forever: src/lib/partner-icon.ts.
 *
 * PUBLIC, like /api/partner-logo: the tab icon shows on the sign-in page, and
 * it is the class's public mark.
 */

const MANIFEST = "manifest.webmanifest";

/** `?v=` for the manifest's icon links: the S3 key's uuid, so a new image is a new URL. */
function version(key: string): string {
  return key.split("/").pop()?.split(".")[0] ?? "0";
}

export async function GET(req: Request, { params }: { params: Promise<{ subdomain: string; file: string }> }) {
  const { subdomain, file } = await params;
  if (!isAllowedSubdomain(subdomain) || (file !== MANIFEST && !isIconFile(file))) {
    return new Response(null, { status: 404 });
  }

  const [row] = await db
    .select({
      name: partners.name,
      logoKey: partners.logoKey,
      faviconKey: partners.faviconKey,
      brandColor: partners.brandColor,
    })
    .from(partners)
    .where(eq(partners.subdomain, subdomain))
    .limit(1);
  const key = row?.faviconKey ?? row?.logoKey ?? null;

  if (file === MANIFEST) {
    // The class's name on the installed app, not IELTSVega's (src/app/manifest.ts).
    const name = row?.name ?? "IELTS Practice";
    const brandColor = row?.brandColor;
    const color = isHexColor(brandColor) ? brandColor : "#0A1A2F";
    const icon = (f: IconFile) => (key ? `/api/partner-icon/${subdomain}/${f}?v=${version(key)}` : ICON_FILES[f].fallback);
    const manifest = {
      name,
      short_name: name,
      description: `IELTS practice with ${name}`,
      start_url: "/",
      display: "standalone",
      background_color: "#ffffff",
      theme_color: color,
      orientation: "portrait",
      categories: ["education", "productivity"],
      lang: "en",
      icons: [
        { src: icon("icon-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
        { src: icon("icon-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
        { src: icon("icon-maskable.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    };
    return Response.json(manifest, {
      headers: { "Content-Type": "application/manifest+json", "Cache-Control": ICON_CACHE_CONTROL },
    });
  }

  // `file` is an icon from here on: the manifest returned above.
  const iconFile = file as IconFile;
  // No class here, or one with no image: IELTSVega's icon, exactly as the
  // class's header shows IELTSVega's mark when it has no logo.
  const fallback = () =>
    new Response(null, {
      status: 307,
      headers: {
        Location: sameHostUrl(ICON_FILES[iconFile].fallback, req).toString(),
        "Cache-Control": ICON_CACHE_CONTROL,
      },
    });
  if (!key) return fallback();

  const object = await getObjectStream(key);
  if (!object) return fallback();
  const icon = await renderIcon(new Uint8Array(await new Response(object.body).arrayBuffer()), iconFile);
  if (!icon) return fallback();

  return new Response(new Uint8Array(icon.body), {
    headers: {
      "Content-Type": icon.contentType,
      "Content-Length": String(icon.body.length),
      "Cache-Control": ICON_CACHE_CONTROL,
      // Only ever an image we drew; never let a browser sniff it into something else.
      "X-Content-Type-Options": "nosniff",
    },
  });
}
