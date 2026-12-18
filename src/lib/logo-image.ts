import "server-only";

import sharp from "sharp";

/**
 * A class's logo, made ready to draw small.
 *
 * Logos arrive as whatever the class had to hand, and that is usually a square
 * export with the mark floating in the middle: Tesca's was 2048×2048 with a
 * 3:1 wordmark across the centre third. Drawn in a 36px box, that became a
 * 36×12 sliver. So the empty border is cut off here — transparent, or the
 * flat colour of a JPG's background — and the image is scaled down to what a
 * header can use.
 *
 * The result's dimensions travel with it: they go into the object key, so the
 * shells can reserve the logo's exact shape before it loads (see brandFrom).
 */
export type PreparedLogo = { bytes: Uint8Array; width: number; height: number };

/** Wide enough for a wordmark at 3x in the widest place it is drawn. */
const MAX_EDGE = 800;

export async function prepareLogo(bytes: Uint8Array, ext: "png" | "jpg" | "webp"): Promise<PreparedLogo | null> {
  try {
    // rotate() applies the EXIF orientation before anything is measured.
    const oriented = await sharp(bytes).rotate().toBuffer();
    // trim() cuts away everything matching the top-left pixel. A logo that is
    // nothing but its background has nothing left to keep, and sharp throws:
    // keep it as it came rather than refuse the upload.
    const trimmed = await sharp(oriented)
      .trim({ threshold: 12 })
      .toBuffer()
      .catch(() => oriented);

    const pipeline = sharp(trimmed).resize({
      width: MAX_EDGE,
      height: MAX_EDGE,
      fit: "inside",
      withoutEnlargement: true,
    });
    const encoded =
      ext === "jpg"
        ? pipeline.jpeg({ quality: 90 })
        : ext === "webp"
          ? pipeline.webp({ quality: 90 })
          : pipeline.png({ compressionLevel: 9 });
    const { data, info } = await encoded.toBuffer({ resolveWithObject: true });
    return { bytes: new Uint8Array(data), width: info.width, height: info.height };
  } catch {
    // Not decodable after all, despite its magic number.
    return null;
  }
}
