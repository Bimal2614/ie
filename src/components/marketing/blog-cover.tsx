import Image from "next/image";
import { BookOpenText } from "lucide-react";
import { blogImage } from "@/lib/blog-images";
import { cn } from "@/lib/utils";

/**
 * `sizes` for every place a blog photo appears.
 *
 * Below `md` each value is about two-thirds of the slot's real width, on
 * purpose. Phones are 2.5–3.5x screens, and `sizes` is multiplied by that
 * ratio, so the honest width sends a 3x photo: visibly no sharper than 2x, but
 * more than twice the bytes. Declaring two-thirds caps phones at roughly 2x.
 * Desktop widths are honest, because 1x monitors are common there and a
 * shrunk photo on one of them does look soft.
 *
 * The largest file any of these can pull is the 1200px original: the optimiser
 * never enlarges, so a 2x laptop asking 1456px for the post cover gets 1200.
 *
 * NO calc(). Next builds the srcset from the smallest plain `NNvw` it finds in
 * this string, and does not see one inside calc(). With only "67vw" visible it
 * dropped 256 and 384 from the srcset, so a 356px desktop card fetched the
 * 640px file. The tablet values below are plain vw approximations of the real
 * column (e.g. 46vw for 50vw − 32px) for exactly that reason.
 */
export const BLOG_IMAGE_SIZES = {
  /** Post page: the prose column is max-w-3xl less padding = 728px. */
  cover: "(min-width: 768px) 728px, 67vw",
  /** /blog grid: 3 columns of ~356px from lg, 2 from md. */
  card: "(min-width: 1024px) 356px, (min-width: 768px) 46vw, 67vw",
  /** Home/resources strip: 3 columns of ~356px from md. */
  strip: "(min-width: 1024px) 356px, (min-width: 768px) 30vw, 67vw",
  /** "Related articles" under a post: 3 columns, 232px once the column is full. */
  related: "(min-width: 768px) 232px, (min-width: 640px) 30vw, 67vw",
} as const;

/**
 * A post's photo in a fixed 16:9 box, or a quiet branded panel when the post
 * has none yet — so a grid with a new, unillustrated post still lines up.
 *
 * The box is sized before anything loads (aspect ratio + `fill`), so the image
 * arriving never moves the text below it. While it loads, the box shows the
 * photo's own average colour rather than a grey flash.
 *
 * `alt`: pass `decorative` inside a card. The card is a link whose text already
 * names the article; a described image in front of it makes a screen reader
 * read a stock-photo caption before every title. The post page passes nothing,
 * so its cover carries the real description.
 */
export function BlogCover({
  slug,
  sizes,
  decorative = false,
  eager = false,
  className,
  imageClassName,
}: {
  slug: string;
  sizes: string;
  decorative?: boolean;
  /** Only for the post page cover, which is usually the LCP element. */
  eager?: boolean;
  className?: string;
  imageClassName?: string;
}) {
  const img = blogImage(slug);

  return (
    <div
      className={cn("relative aspect-[16/9] overflow-hidden bg-brand-soft", className)}
      style={img ? { backgroundColor: img.color } : undefined}
    >
      {img ? (
        <Image
          src={img.file}
          alt={decorative ? "" : img.alt}
          fill
          sizes={sizes}
          // Next's docs prefer these to `preload` for an LCP image: the <img>
          // is in the server HTML, so the browser finds it early anyway.
          {...(eager ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
          className={cn("object-cover", imageClassName)}
        />
      ) : (
        // No category label here: every card already shows it as a chip
        // directly below, and saying it twice reads as a mistake.
        <div
          aria-hidden
          className="absolute inset-0 grid place-items-center bg-gradient-to-br from-brand-soft via-paper-elev to-green-soft/60"
        >
          <BookOpenText className="size-10 text-brand/25" strokeWidth={1.5} />
        </div>
      )}
    </div>
  );
}
