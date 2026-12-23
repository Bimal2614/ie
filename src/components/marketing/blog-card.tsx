import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import type { BlogPost } from "@/lib/blog-types";
import { BlogCover } from "@/components/marketing/blog-cover";

/**
 * The article card used by /blog and by <BlogStrip/>. They were two copies of
 * the same markup; the cover photo would have made it three changes per tweak.
 *
 * `heading` follows the page outline: an h2 on /blog, where the cards sit
 * directly under the page H1, and an h3 in the strip, under its own h2.
 */
export function BlogCard({
  post: p,
  heading: Heading,
  sizes,
}: {
  post: BlogPost;
  heading: "h2" | "h3";
  sizes: string;
}) {
  return (
    <Link
      href={`/blog/${p.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper-elev transition-shadow hover:shadow-lg"
    >
      <BlogCover
        slug={p.slug}
        sizes={sizes}
        decorative
        className="border-b border-line"
        imageClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-full bg-brand-soft px-2.5 py-0.5 font-medium text-brand">{p.category}</span>
          <span className="flex items-center gap-1 text-ink-muted"><Clock className="size-3" /> {p.readMins} min</span>
        </div>
        <Heading className="mt-4 text-lg font-semibold leading-snug text-ink">{p.title}</Heading>
        <p className="mt-2 flex-1 text-sm text-ink-soft">{p.excerpt}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand">
          Read article <ArrowRight className="size-4" />
        </span>
      </div>
    </Link>
  );
}
