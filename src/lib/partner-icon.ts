import "server-only";

import sharp from "sharp";

/**
 * A class's icons — the browser tab, the iPhone home screen, the installed
 * app — made from its uploaded favicon, or from its logo when it has none.
 *
 * WHY THE PROXY AND NOT THE PAGES. Every page links the same icon URLs
 * (/favicon.ico, /icon.png, /apple-icon.png, /manifest.webmanifest, from the
 * files in src/app). Choosing an icon per class in the page metadata would
 * mean reading the request host in the root layout, which turns every public
 * page into a per-request render and takes it off the CDN. Instead the pages
 * stay exactly as they are, and on a class's subdomain the proxy rewrites
 * those four URLs to /api/partner-icon/<subdomain>/<file> (src/proxy.ts). The
 * main site never reaches this code.
 *
 * THE URLS NEVER CHANGE, so the icons cannot be cached forever the way a logo
 * is: a new logo would never reach a browser that kept the old icon. A day is
 * the compromise, the same window browsers tend to hold a favicon for anyway.
 */

/** One file the pages link, as the class's version of it. */
type IconSpec = {
  /** Square edge in pixels — or several, for the .ico. */
  sizes: number[];
  /** Empty space around the mark, as a share of the edge. */
  pad: number;
  /** Null keeps the transparency; a colour fills behind it. */
  background: string | null;
  /** IELTSVega's own file, for a class with nothing to make an icon from. */
  fallback: string;
};

export const ICON_FILES = {
  // What the tab shows. Next links it with sizes="any", so browsers take the
  // size they want from the three inside.
  "favicon.ico": { sizes: [16, 32, 48], pad: 0.04, background: null, fallback: "/brand/icon-192.png" },
  // The same in PNG, linked as 96×96 (the size of src/app/icon.png).
  "icon.png": { sizes: [96], pad: 0.04, background: null, fallback: "/brand/icon-192.png" },
  // iOS draws a transparent touch icon on black, so this one is filled.
  "apple-icon.png": { sizes: [180], pad: 0.1, background: "#ffffff", fallback: "/brand/icon-192.png" },
  // The installed app's icons, named in the class's manifest.
  "icon-192.png": { sizes: [192], pad: 0.06, background: null, fallback: "/brand/icon-192.png" },
  "icon-512.png": { sizes: [512], pad: 0.06, background: null, fallback: "/brand/logo-512.png" },
  // A launcher crops a maskable icon to its own shape; everything that must
  // survive sits inside the middle 80% circle, which a square of 56% fits in.
  "icon-maskable.png": { sizes: [512], pad: 0.22, background: "#ffffff", fallback: "/brand/icon-maskable-512.png" },
} as const satisfies Record<string, IconSpec>;

export type IconFile = keyof typeof ICON_FILES;

export function isIconFile(v: string): v is IconFile {
  return Object.hasOwn(ICON_FILES, v);
}

/** How long a browser and the CDN keep a class's icon or manifest. */
export const ICON_CACHE_CONTROL = "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800";

/** The image drawn square at `size`: contained, padded, and filled if asked. */
async function square(source: Uint8Array, size: number, spec: IconSpec): Promise<Buffer> {
  const inner = Math.max(1, Math.round(size * (1 - 2 * spec.pad)));
  const clear = { r: 0, g: 0, b: 0, alpha: 0 };
  const fitted = await sharp(source)
    .resize(inner, inner, { fit: "contain", background: clear })
    .png()
    .toBuffer();
  const canvas = sharp({
    create: { width: size, height: size, channels: 4, background: spec.background ?? clear },
  }).composite([{ input: fitted, gravity: "center" }]);
  return canvas.png({ compressionLevel: 9 }).toBuffer();
}

/**
 * PNGs packed into an .ico. Every browser since IE9 reads PNG entries, so the
 * container is just a 6-byte header and a 16-byte entry per image.
 */
function packIco(images: { size: number; png: Buffer }[]): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // 1 = icon
  header.writeUInt16LE(images.length, 4);

  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, png }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0); // width (0 means 256)
    e.writeUInt8(size >= 256 ? 0 : size, 1); // height
    e.writeUInt8(0, 2); // palette size
    e.writeUInt8(0, 3); // reserved
    e.writeUInt16LE(1, 4); // colour planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(png.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += png.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...images.map((i) => i.png)]);
}

/**
 * The class's version of one icon file, made from `source` (its favicon, or
 * its logo). Null when the image cannot be decoded, so the caller can fall
 * back to IELTSVega's file rather than serve an error to a browser tab.
 */
export async function renderIcon(
  source: Uint8Array,
  file: IconFile,
): Promise<{ body: Buffer; contentType: string } | null> {
  const spec: IconSpec = ICON_FILES[file];
  try {
    if (file === "favicon.ico") {
      const images = await Promise.all(spec.sizes.map(async (size) => ({ size, png: await square(source, size, spec) })));
      return { body: packIco(images), contentType: "image/x-icon" };
    }
    return { body: await square(source, spec.sizes[0], spec), contentType: "image/png" };
  } catch {
    return null;
  }
}
