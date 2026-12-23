import { MarketingShell, PageHead } from "@/components/marketing/marketing-shell";
import { Reveal } from "@/components/marketing/motion";
import { BlogCard } from "@/components/marketing/blog-card";
import { BLOG_IMAGE_SIZES } from "@/components/marketing/blog-cover";
import { POSTS } from "@/lib/blog";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "IELTS Blog: Tips, Strategies & Score Guides | IELTSVega",
  description: "Practical IELTS advice: how the band score works, common Writing mistakes, study plans, and skill-by-skill strategies to reach your target band.",
  path: "/blog",
  keywords: ["IELTS tips", "IELTS blog", "IELTS strategies", "IELTS study plan", "how to improve IELTS score"],
});

export default function BlogIndex() {
  return (
    <MarketingShell width="wide">
      <Reveal>
        <PageHead
          eyebrow="Blog"
          title="Practical IELTS advice that moves your band."
          lead="Clear, no-fluff guides on scoring, strategy and study planning. Written around how the exam is actually marked."
        />
      </Reveal>

      {/* Cards reveal as they scroll into view, so the stagger is by column
          (i % 3) rather than by absolute index — an index-based delay made the
          last card in a 46-post list wait 3.6s after entering the viewport. */}
      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {POSTS.map((p, i) => (
          <Reveal key={p.slug} delay={(i % 3) * 0.08} className="h-full">
            <BlogCard post={p} heading="h2" sizes={BLOG_IMAGE_SIZES.card} />
          </Reveal>
        ))}
      </div>
    </MarketingShell>
  );
}
