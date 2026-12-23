import type { MetadataRoute } from "next";
import { STUDY } from "@/lib/study-content";
import { POSTS } from "@/lib/blog";
import { blogImageUrl } from "@/lib/blog-images";
import { BAND_SLUGS } from "@/lib/band-content";
import { WRITING_GUIDES } from "@/lib/study-writing";
import { SITE_URL as BASE } from "@/lib/site";
import { allScorePaths } from "@/lib/score-pages";

/**
 * XML sitemap of every public, indexable URL — the map Google uses to discover
 * and prioritise pages. Authenticated app routes are intentionally excluded
 * (see robots.ts).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    "", // home
    "/pricing",
    "/about",
    "/contact",
    "/partners",
    "/terms",
    "/privacy",
    "/refunds",
    "/blog",
    "/templates",
    "/faq",
    "/resources",
    "/resources/writing",
    "/resources/writing/task-1",
    "/resources/writing/task-2",
    "/ielts-band-scores",
    "/ielts-band-score-calculator",
    "/ielts-typing-test",
    "/ielts-2026-changes",
    "/ielts-recent-questions",
  ];

  const sectionPaths = STUDY.filter((s) => s.key !== "writing").map((s) => `/resources/${s.key}`);
  const bandPaths = BAND_SLUGS.map((b) => `/ielts-band/${b}`);

  // One URL per Writing question type (line graph, discussion essay, …) — twelve
  // pages generated from the same data the task guides render.
  const writingTypePaths = (["task-1", "task-2"] as const).flatMap((task) =>
    WRITING_GUIDES[task].types.map((t) => `/resources/writing/${task}/${t.slug}`),
  );

  /**
   * Non-blog pages carry NO `lastModified`.
   *
   * They used to carry `now`, and that was actively harmful. This file is
   * evaluated per request, so every fetch of /sitemap.xml told Google that all
   * 36 static pages had changed that very second. Google's documented behaviour
   * is to ignore `lastmod` on a sitemap it finds unreliable — and a sitemap
   * where nothing is ever older than the current timestamp is the textbook
   * case. Faking freshness on every URL does not buy a recrawl; it costs you
   * the signal on the URLs where it would have been true.
   *
   * Omitting the field is the sanctioned option: Google falls back to its own
   * crawl history, which is what it was doing anyway. Add a real date here only
   * if these pages ever start tracking one.
   */
  // One URL per raw score per section (/ielts-score/listening/32-out-of-40):
  // 93 pages computed from BAND_TABLES, see src/lib/score-pages.ts.
  const scorePaths = allScorePaths();

  const staticEntries: MetadataRoute.Sitemap = Array.from(
    new Set([...staticPaths, ...sectionPaths, ...bandPaths, ...writingTypePaths, ...scorePaths]),
  ).map((path) => ({
    url: `${BASE}${path}`,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path.startsWith("/resources") || path.startsWith("/ielts-band") || path.startsWith("/ielts-score") ? 0.8 : 0.6,
  }));

  /**
   * Blog posts: a real `lastModified` only when the post actually declares one.
   * `publishedAt` is optional on BlogPost and thirteen of the evergreen posts
   * leave it unset — those previously fell back to `now`, i.e. the same
   * per-request timestamp described above. Undated posts now ship no `lastmod`
   * rather than a false one.
   *
   * Every post is listed. There is no scheduling here — a post in POSTS is live
   * and linked from /blog the moment it ships, so filtering the sitemap on the
   * date would hide a reachable page from Google while leaving it crawlable.
   * `publishedAt` must therefore never be set in the future; two posts briefly
   * were, which is what surfaced this.
   */
  const blogEntries: MetadataRoute.Sitemap = POSTS.map((p) => {
    /**
     * `<lastmod>` is the ONLY date the sitemap protocol carries, and it means
     * last modification. So a revised post reports `updatedAt` and an untouched
     * one falls back to `publishedAt`.
     *
     * There is deliberately no creation date here because the format has no
     * element for one — `<lastmod>` is it. The creation date is published in
     * the BlogPosting JSON-LD as `datePublished` (see blog/[slug]/page.tsx),
     * which is where Google reads it from and where it can actually surface in
     * a result. Do not try to encode it here.
     *
     * Still subject to the rule above: a date we did not earn is worse than no
     * date, because Google stops trusting the whole file.
     */
    const lastmod = p.updatedAt ?? p.publishedAt;
    // The cover photo, as an image-sitemap entry: how Google Images finds it
    // without having to render the page first.
    const image = blogImageUrl(p.slug);
    return {
      url: `${BASE}/blog/${p.slug}`,
      ...(lastmod ? { lastModified: new Date(lastmod) } : {}),
      changeFrequency: "weekly" as const,
      priority: 0.7,
      ...(image ? { images: [image] } : {}),
    };
  });

  return [...staticEntries, ...blogEntries];
}
