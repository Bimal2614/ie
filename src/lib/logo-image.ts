import "server-only";

import sharp from "sharp";

/**
 * A class's logo, made ready to draw small.
 *
 * Logos arrive as whatever the class had to hand, and that is usually a square
 * export with the mark floating in the middle: Tesca's was 2048×2048 with a
 * 3:1 wordmark across the centre third. Drawn in a 36px box, that became a
 * 36×12 sliver. So the empty margin is cut off here, and the image is scaled
 * down to what a header can use.
 *
 * Two facts about the result travel with it in the object key (see
 * logoShape in partner-brand.ts), so the shells know them before it loads:
 * its size, and whether it brings its own coloured backdrop.
 *
 * The trim and backdrop rules are PTEVega's (client/src/lib/logo-image.ts and
 * logo-backdrop.ts there), run here on the server so every upload gets them.
 */
export type PreparedLogo = {
  bytes: Uint8Array;
  width: number;
  height: number;
  /** A badge or a wordmark on a coloured block: drawn as it is, never on the white tile. */
  ownBackdrop: boolean;
};

/** Wide enough for a wordmark at 3x in the widest place it is drawn. */
const MAX_EDGE = 800;
/**
 * The logo is measured at no more than this. A 512 KB PNG of flat colour can
 * claim 20000×20000 pixels; the pixel loops below never see more than this.
 */
const WORK_EDGE = 1600;
/** Refuse to even decode a file claiming more pixels than this. */
const MAX_INPUT_PIXELS = 50_000_000;

/** A pixel this transparent counts as empty margin. */
const ALPHA_EMPTY = 16;
/** On an opaque logo, a pixel this close to white counts as background. */
const WHITE_EMPTY = 245;

export async function prepareLogo(bytes: Uint8Array, ext: "png" | "jpg" | "webp"): Promise<PreparedLogo | null> {
  try {
    // rotate() applies the EXIF orientation before anything is measured.
    const { data, info } = await sharp(bytes, { limitInputPixels: MAX_INPUT_PIXELS })
      .rotate()
      .resize({ width: WORK_EDGE, height: WORK_EDGE, fit: "inside", withoutEnlargement: true })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const raw = { raw: { width: info.width, height: info.height, channels: 4 as const } };

    const box = markBox(data, info.width, info.height) ?? {
      left: 0,
      top: 0,
      right: info.width - 1,
      bottom: info.height - 1,
    };
    const crop = { left: box.left, top: box.top, width: box.right - box.left + 1, height: box.bottom - box.top + 1 };

    const sample = await sharp(data, raw)
      .extract(crop)
      .resize(SAMPLE_SIZE, SAMPLE_SIZE, { fit: "fill" })
      .raw()
      .toBuffer();
    const ownBackdrop = hasOwnBackdrop(sample, SAMPLE_SIZE, SAMPLE_SIZE);

    const pipeline = sharp(data, raw)
      .extract(crop)
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true });
    const encoded =
      ext === "jpg"
        ? pipeline.flatten({ background: "#ffffff" }).jpeg({ quality: 90 })
        : ext === "webp"
          ? pipeline.webp({ quality: 90 })
          : pipeline.png({ compressionLevel: 9 });
    const out = await encoded.toBuffer({ resolveWithObject: true });
    return { bytes: new Uint8Array(out.data), width: out.info.width, height: out.info.height, ownBackdrop };
  } catch {
    // Not decodable after all, despite its magic number, or far too large.
    return null;
  }
}

/* ------------------------------------------------------------------ *
 * Trimming
 * ------------------------------------------------------------------ */

type Box = { left: number; top: number; right: number; bottom: number };

function isNearWhite(data: ArrayLike<number>, i: number): boolean {
  return data[i] >= WHITE_EMPTY && data[i + 1] >= WHITE_EMPTY && data[i + 2] >= WHITE_EMPTY;
}

/** The smallest box holding every pixel `isContent` accepts, or null if none does. */
function contentBox(width: number, height: number, isContent: (i: number) => boolean): Box | null {
  let left = width;
  let top = height;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!isContent((y * width + x) * 4)) continue;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
  }
  return right < 0 ? null : { left, top, right, bottom };
}

/**
 * The mark's box: by transparency when the logo has a transparent margin, else
 * by "not near-white" for a logo on a white background.
 *
 * ONLY EMPTY MARGIN IS CUT. A logo that is a coloured block edge to edge —
 * white letters on blue — has no margin, and is kept whole; trimming "whatever
 * matches the corner" would cut the blue away and leave white letters to be
 * drawn on a white tile. Null when nothing is worth trimming.
 */
function markBox(data: Uint8Array, width: number, height: number): Box | null {
  const byAlpha = contentBox(width, height, (i) => data[i + 3] > ALPHA_EMPTY);
  const hasTransparentMargin =
    byAlpha && (byAlpha.left > 0 || byAlpha.top > 0 || byAlpha.right < width - 1 || byAlpha.bottom < height - 1);
  if (hasTransparentMargin) return byAlpha;
  return contentBox(width, height, (i) => data[i + 3] > ALPHA_EMPTY && !isNearWhite(data, i));
}

/* ------------------------------------------------------------------ *
 * Own backdrop
 * ------------------------------------------------------------------ */

/** The trimmed logo is drawn this small to read its edges; plenty for a verdict. */
const SAMPLE_SIZE = 32;
/** How far in from each side the edge is read, in sample pixels: past anti-aliasing. */
const EDGE_INSET = 3;
/**
 * Only the middle of each side is read: a badge's corners are rounded away,
 * and a round logo meets its box only near the middle of each side.
 */
const SIDE_FROM = 0.3;
const SIDE_TO = 0.7;
/** A pixel at least this opaque is solid. */
const ALPHA_SOLID = 240;
/**
 * Share of the read pixels that must be solid and not white. High, because a
 * dark mark cropped tight to its ink fills much of its edges with ink (about
 * three quarters for an "L"-shaped mark), and it still needs the tile.
 */
const BACKDROP_SHARE = 0.9;

/**
 * Whether a logo, as RGBA rows of `width` × `height`, brings its own coloured
 * backdrop. A white-backed logo is left to the tile, which rounds and pads it;
 * a transparent one needs the tile to be seen at all on a coloured sidebar.
 */
export function hasOwnBackdrop(rgba: ArrayLike<number>, width: number, height: number): boolean {
  let solid = 0;
  let read = 0;
  const visit = (x: number, y: number) => {
    const i = (y * width + x) * 4;
    read++;
    if (rgba[i + 3] >= ALPHA_SOLID && !isNearWhite(rgba, i)) solid++;
  };

  const inset = Math.min(EDGE_INSET, Math.floor((Math.min(width, height) - 1) / 2));
  for (let x = Math.floor(width * SIDE_FROM); x < Math.ceil(width * SIDE_TO); x++) {
    visit(x, inset);
    visit(x, height - 1 - inset);
  }
  for (let y = Math.floor(height * SIDE_FROM); y < Math.ceil(height * SIDE_TO); y++) {
    visit(inset, y);
    visit(width - 1 - inset, y);
  }
  return read > 0 && solid / read >= BACKDROP_SHARE;
}
