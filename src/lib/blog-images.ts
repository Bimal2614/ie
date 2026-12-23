import type { StaticImageData } from "next/image";
import { SITE_URL } from "@/lib/site";
import manifest from "./blog-images.json";
import { BLOG_IMAGE_FILES } from "./blog-image-files";

/**
 * Cover photos for blog posts.
 *
 * Three files, one job each:
 *
 *   blog-images.json      What each photo IS: the alt text, the photographer
 *                         credit, the Unsplash id it came from and its average
 *                         colour. Hand-editable — improve an alt text here.
 *   blog-image-files.ts   GENERATED static imports of src/assets/blog/*.webp.
 *                         Never edit; scripts/blog-images.ts rewrites it.
 *   this file             The typed lookup the pages use.
 *
 * WHY STATIC IMPORTS AND NOT /public. A file in /public is served with
 * `max-age=0`, so Next's optimiser re-derives every resized copy after its
 * 4-hour default TTL, and a replaced photo under the same name keeps serving
 * the old picture until that expires (the hero image hit exactly this). A
 * static import gets a content-hashed URL with an immutable cache header: the
 * optimised copies are cached for good, and a new photo is a new URL. It also
 * hands us the intrinsic width and height, so the browser reserves the box
 * before the bytes arrive and nothing on the page shifts.
 *
 * A post with no entry simply has no photo. Every consumer must handle that —
 * the monthly "recent questions" posts ship before anyone has picked a photo.
 *
 * Adding photos: see the header of scripts/blog-images.ts.
 */

type ManifestEntry = {
  /** Where the photo is licensed from. Shown in the credit. */
  source: "Unsplash";
  /** The source's photo id — also how the script refuses to reuse a photo. */
  photoId: string;
  /**
   * Hand-written: what is in the photo, in the terms of the article. It is the
   * cover's alt on the post page and its caption in the JSON-LD. Cards render
   * the image as decorative (see BlogCover), so this is never read twice.
   */
  alt: string;
  photographer: string;
  /** The photo's page at the source; the credit under the cover links here. */
  photoUrl: string;
  /** Average colour, painted behind the image while it loads. */
  color: string;
};

/** The Unsplash License: free for commercial use, no attribution required. */
export const UNSPLASH_LICENSE_URL = "https://unsplash.com/license";

export type BlogImage = ManifestEntry & { file: StaticImageData };

const ENTRIES = manifest as Record<string, ManifestEntry>;

export function blogImage(slug: string): BlogImage | undefined {
  const entry = ENTRIES[slug];
  const file = BLOG_IMAGE_FILES[slug];
  return entry && file ? { ...entry, file } : undefined;
}

/**
 * Absolute URL of the original (1200×675 WebP) — for JSON-LD and the sitemap,
 * which must name a crawlable file rather than a /_next/image transform.
 */
export function blogImageUrl(slug: string): string | undefined {
  const file = BLOG_IMAGE_FILES[slug];
  return file ? `${SITE_URL}${file.src}` : undefined;
}
