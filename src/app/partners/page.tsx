import Link from "next/link";
import { ArrowRight, BadgePercent, LineChart, Mail, Users, Wallet } from "lucide-react";

import { MarketingShell, PageHead } from "@/components/marketing/marketing-shell";
import { Reveal } from "@/components/marketing/motion";
import { PartnerApplicationForm } from "@/components/marketing/partner-application-form";
import { PARTNER_POSTS } from "@/lib/blog-partners";
import { SUPPORT_EMAIL } from "@/lib/brand-links";
import { pageMeta } from "@/lib/seo";

/**
 * /partners — the public front door to the partner programme.
 *
 * SEARCH TARGET (26 Dec 2026): "IELTS institute software". The live India SERP
 * for it is all vendor product pages, and this page was titled "Partner
 * Programme", which nobody searches for. It owns that term; the "best IELTS
 * software for coaching institutes" post owns the comparison intent and links
 * here. Keep every feature line below true of the panel as it ships today.
 *
 * NOT /partner, which is the panel a class signs into. This page is for the
 * institutes that do not have one yet, so it is the only thing on the site that
 * explains what a partner IS before asking anyone to apply: the wholesale rate,
 * the roster, the paying-on-a-student's-behalf.
 *
 * The form below creates nothing — see src/app/actions/partner-apply.ts. That is
 * why the copy talks about applying and about us replying, never about an
 * account being ready. The account is real work an admin does afterwards, and
 * writing a cheque the next screen cannot cash is the one thing a landing page
 * must not do.
 */

export const metadata = pageMeta({
  title: "IELTS Institute Software: Mock Tests & AI Scoring",
  description:
    "IELTS software for coaching institutes: computer-based mock tests, AI Writing and Speaking band scores, and one panel for every student. No joining fee.",
  path: "/partners",
  keywords: [
    "IELTS institute software",
    "IELTS software for coaching institutes",
    "IELTS mock test software for institutes",
    "white label IELTS software",
    "IELTS partner programme",
    "IELTS platform for institutes",
    "bulk IELTS practice licences",
    "IELTS reseller",
  ],
});

const BENEFITS = [
  {
    Icon: BadgePercent,
    title: "A wholesale rate, not a list price",
    body: "Every partner gets its own rate on every plan we sell. You see what a seat costs you and what it costs everyone else, on the same screen, before you buy.",
  },
  {
    Icon: Users,
    title: "Enrol students in seconds",
    body: "Create an account for a candidate from your panel and hand them the login. No invite emails to chase, no sign-up form for them to get wrong.",
  },
  {
    Icon: LineChart,
    title: "See who is actually practising",
    body: "One roster with every student's plan, attempts, mock tests and average band — so a class review is a page you open, not a week of asking.",
  },
  {
    Icon: Wallet,
    title: "You pay, they practise",
    body: "Buy a plan on a student's behalf and it activates on their account immediately. Their access runs for exactly as long as it was paid for.",
  },
];

/** What the software does, one line per job. Every line is live in the product. */
const FEATURES = [
  {
    name: "Computer-based mock tests",
    detail:
      "Full timed mocks in Academic and General Training. Listening plays once, then students get two minutes to check, as in the real computer test.",
  },
  {
    name: "Writing and Speaking band scores",
    detail:
      "AI scores every essay and recorded answer against the four official criteria, so feedback does not wait for a trainer's free evening.",
  },
  {
    name: "Practice between classes",
    detail: "15,000+ questions across all four skills, for students to work on at home or in your lab.",
  },
  {
    name: "One roster for every student",
    detail:
      "Search and filter by plan, see who has never signed in, and open any student's answers and feedback.",
  },
  {
    name: "Three ways to enrol",
    detail: "Create the login yourself, send an email invitation, or share one link with a whole batch.",
  },
  {
    name: "Your own branding",
    detail:
      "Your subdomain, logo and colours, and student emails in your institute's name. We set it up with you on an annual arrangement.",
  },
];

/** Invented students. The caption on the page says so, and must keep saying so. */
const SAMPLE_ROSTER = [
  { name: "Aarav S.", plan: "Premium", attempts: 48, mocks: 4, band: "7.0" },
  { name: "Diya P.", plan: "Premium", attempts: 31, mocks: 3, band: "6.5" },
  { name: "Kunal M.", plan: "Pro", attempts: 12, mocks: 1, band: "5.5" },
  { name: "Neha R.", plan: "Pro", attempts: 0, mocks: 0, band: null },
];

const FAQS = [
  {
    q: "What does IELTSVega's institute software include?",
    a: "Computer-based mock tests, 15,000+ practice questions, AI band scores for Writing and Speaking, and a panel where you enrol students, buy their plans and follow their progress. It does not handle fee collection from students, attendance or enquiries, so keep the tool you already use for those.",
  },
  {
    q: "Can we use our own institute's name and logo?",
    a: "Yes. White-labelling gives your students your own subdomain, logo and colours, and their emails carry your institute's name. We set it up with each partner on an annual arrangement, so mention it when you apply.",
  },
  {
    q: "Do we need to install anything?",
    a: "No. It runs in the browser. Students need a computer, a headset with a microphone and an internet connection.",
  },
  {
    q: "How much does the IELTS institute software cost?",
    a: "There is no joining fee and no minimum. You pay only for the plans you buy for your students, at your partner rate, which we agree with you when you apply.",
  },
  {
    q: "Can we look at it before paying?",
    a: "Partly. A free account includes Reading and Listening practice, so you can see the question screens for yourself. Mock tests and AI scoring need a paid plan. With no minimum, you can buy a plan for one student and test everything before you enrol a batch.",
  },
  {
    q: "How long does approval take?",
    a: "We reply to every application within one business day. Once we have agreed your rate, your panel and login are set up the same day.",
  },
  {
    q: "Do my students need to pay anything?",
    a: "Not if you are buying for them. A plan you pay for activates on the student's own account, and they never see a payment screen.",
  },
  {
    q: "Can students keep their account if they leave my class?",
    a: "Yes. The account belongs to the candidate. Whatever plan was paid for runs its full term regardless of what happens to the partnership.",
  },
];

/** FAQPage data built from the same array as the visible Q&A, so they cannot differ. */
function FaqJsonLd() {
  const json = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }} />;
}

export default function PartnersPage() {
  return (
    <MarketingShell width="wide">
      <FaqJsonLd />
      <Reveal>
        <PageHead
          eyebrow="For institutes"
          title="IELTS institute software that marks the mocks."
          lead="Give every student computer-based mock tests and AI band scores for Writing and Speaking, and follow the whole batch from one panel. For coaching institutes, tutors and study-abroad consultancies. Tell us about your class and we'll set you up."
        />
      </Reveal>

      {/*
        The form first, with what a partner gets beside it.

        THE PITCH SITS NEXT TO THE FORM RATHER THAN ABOVE IT, so the reason to
        apply is still on screen while someone is typing — a benefits grid above
        the fold is scrolled past and gone by the time it would do any
        persuading. On a phone the columns stack and the panel lands under the
        form, which is the right order there: a visitor who reached a form on a
        400px screen has already decided to read it.
      */}
      <div id="apply" className="mt-12 scroll-mt-28 lg:grid lg:grid-cols-[1.3fr_1fr] lg:items-start lg:gap-10">
        <Reveal>
          <PartnerApplicationForm />
        </Reveal>

        {/*
          The dark slab, which is the site's existing language for "this is the
          important part" — the landing hero, the auth showcase and the footer
          all use it. Sticky on desktop so the four reasons stay put alongside a
          form that is taller than they are.
        */}
        <Reveal delay={0.1} className="mt-8 lg:sticky lg:top-28 lg:mt-0">
          <div className="overflow-hidden rounded-3xl bg-paper-strong p-7 text-white">
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-white/40">
              What partners get
            </p>

            <ul className="mt-6 space-y-5">
              {BENEFITS.map((b) => (
                <li key={b.title} className="flex gap-3.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-brand-soft">
                    <b.Icon className="size-4.5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{b.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-white/50">{b.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            {/* The objection everyone arrives with, answered in the panel. */}
            <div className="mt-7 rounded-2xl bg-green p-5 text-green-ink">
              <p className="text-base font-semibold leading-tight">No joining fee, no minimum.</p>
              <p className="mt-1.5 text-sm leading-relaxed text-green-ink/75">
                You pay for the plans you buy for your students, at your rate. Nothing else.
              </p>
            </div>

            <p className="font-mono mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-wider text-white/35">
              <span>Academic + General</span>
              <span className="text-white/15">/</span>
              <span>15,000+ questions</span>
              <span className="text-white/15">/</span>
              <span>Full mocks</span>
            </p>
          </div>
        </Reveal>
      </div>

      {/* What it does, then what it looks like: the two questions a buyer has. */}
      <section className="mt-20 lg:grid lg:grid-cols-[1.1fr_1fr] lg:items-start lg:gap-14">
        <div>
          <h2 className="font-serif text-balance text-2xl tracking-tight text-ink sm:text-3xl">
            What the software does for your institute
          </h2>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {FEATURES.map((f) => (
              <div key={f.name} className="py-4 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="font-medium text-ink">{f.name}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-ink-soft sm:mt-0.5">{f.detail}</dd>
              </div>
            ))}
          </dl>
        </div>

        <figure className="mt-10 lg:sticky lg:top-28 lg:mt-0">
          <div className="overflow-hidden rounded-2xl border border-line bg-paper-elev">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-paper-sunken text-xs text-ink-soft">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Student</th>
                  <th scope="col" className="px-2 py-3 text-right font-medium">Attempts</th>
                  <th scope="col" className="px-2 py-3 text-right font-medium">Mocks</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Avg band</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {SAMPLE_ROSTER.map((s) => (
                  <tr key={s.name} className={s.band ? undefined : "bg-warning-soft"}>
                    <th scope="row" className="px-4 py-3 font-medium text-ink">
                      {s.name}
                      <span className="block text-xs font-normal text-ink-soft">
                        {s.band ? s.plan : "Never signed in"}
                      </span>
                    </th>
                    <td className="px-2 py-3 text-right tabular-nums text-ink-soft">{s.attempts}</td>
                    <td className="px-2 py-3 text-right tabular-nums text-ink-soft">{s.mocks}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-ink">{s.band ?? "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <figcaption className="mt-3 text-sm text-ink-soft">
            Monday morning, one look: Neha has a plan but has never signed in. Sample data, simplified from the
            partner panel.
          </figcaption>
        </figure>
      </section>

      {/* Q&A, below the fold where a reader goes looking for it. */}
      <div className="mt-16">
        <h2 className="font-serif text-2xl tracking-tight text-ink sm:text-3xl">Common questions</h2>
        <dl className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
          {FAQS.map((f) => (
            <div key={f.q} className="bg-paper-elev p-6">
              <dt className="font-medium text-ink">{f.q}</dt>
              <dd className="mt-1.5 text-sm text-ink-soft">{f.a}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/*
        Every article written for institutes, linked from here.

        This is a crawl path, not decoration. /partners is the only page in the
        B2B cluster carrying a site-wide footer link ("Become a partner"), and
        until 17 Sep 2026 the links ran one way only: all ten posts CTA'd to
        /partners and /partners linked back to none of them. Google crawled the
        whole cluster on 15 Sep and indexed none of it. Linking down from the
        hub gives each post a path from a page reachable on every screen of the
        site, instead of only from /blog and sitemap.xml.

        PARTNER_POSTS is the "For institutes" category in full, so this list
        cannot drift out of sync with the cluster it is meant to cover.
      */}
      <div className="mt-16">
        <h2 className="font-serif text-2xl tracking-tight text-ink sm:text-3xl">
          Reading for institute owners
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft">
          What we have written about running IELTS coaching as a business — buying
          software, pricing it per student, and marking at scale.
        </p>
        <ul className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
          {PARTNER_POSTS.map((p) => (
            <li key={p.slug} className="bg-paper-elev">
              <Link href={`/blog/${p.slug}`} className="group block h-full p-6">
                <p className="font-medium text-ink group-hover:text-brand group-hover:underline">
                  {p.title}
                </p>
                <p className="mt-1.5 text-sm text-ink-soft">{p.excerpt}</p>
                <p className="mt-3 text-xs font-medium text-ink-muted">{p.readMins} min read</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* The two ways in that are not the form. */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-line bg-paper-elev p-6">
          <p className="font-semibold text-ink">Already a partner?</p>
          <p className="mt-1.5 text-sm text-ink-soft">
            Sign in to your panel to enrol students and buy plans.
          </p>
          <Link
            href="/login"
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-line bg-paper-sunken px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-paper"
          >
            Partner log in <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="rounded-2xl border border-line bg-paper-elev p-6">
          <p className="font-semibold text-ink">Rather talk it through first?</p>
          <p className="mt-1.5 text-sm text-ink-soft">
            Email us and we&apos;ll answer before you fill anything in.
          </p>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-line bg-paper-sunken px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-paper"
          >
            <Mail className="size-4" /> {SUPPORT_EMAIL}
          </a>
        </div>
      </div>
    </MarketingShell>
  );
}
