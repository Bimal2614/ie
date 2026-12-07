import type { BlogPost } from "./blog-types";

/**
 * Cluster: rising / newly-searched IELTS queries (2026).
 *
 * These target the questions that started spiking as IELTS moved to computer
 * delivery and as test-centre demand outran supply — "ielts centres near me",
 * "ielts slot booking", "ielts one skill retake", "ielts vs pte vs duolingo",
 * "ielts score for canada pr". They are logistics- and decision-intent posts:
 * the reader is not practising yet, they are working out what to book, where,
 * for how much, and to what score. Each one ends by handing that reader the
 * practice product.
 *
 * Facts with an expiry date (fees, per-country availability, visa thresholds)
 * are always written with a "check the official source" hedge, because they
 * change on a schedule we do not control and a stale number is worse than no
 * number. Rules quoted here reflect the 2026 test year.
 */
export const TOPIC_POSTS_2026: BlogPost[] = [
  /**
   * Timely fee post (7 Dec 2026): IELTS fee in India rises on 1 January 2027.
   * Source: IDP India fee page, https://ieltsidpindia.com/information/ielts-test-fee ,
   * read in Chrome on 7 Dec 2026 (the page returns 403 to automated fetches).
   * IDP says the fee is revised from 1 Jan 2027 and that a booking paid by
   * 31 Dec 2026 keeps the current fee for any future test date, 2027 included.
   *
   * HEDGE: IDP's table heads the new figures "Proposed revised fee (w.e.f. 1st
   * Jan, 2027)", so every new figure is written as "IDP lists" / "IDP says",
   * with a "confirm on the booking screen" line. 2027 transfer and EOR fees are
   * NOT published; the post says so. Transfer/cancel/EOR figures are the
   * current ones from the same page. Arithmetic: +1,900 (computer, WoP, UKVI),
   * +1,800 (Life Skills), +1,250 (OSR); about 10% on each.
   * Remove the "Proposed" hedge once IDP drops the word, and set updatedAt.
   */
  {
    slug: "ielts-fee-increase-2027",
    seoTitle: "IELTS Fee Hike 2027 India: INR 20,900 From 1 January",
    title: "IELTS fee in India rises to INR 20,900 on 1 January 2027",
    excerpt:
      "IDP says the IELTS fee in India goes from INR 19,000 to INR 20,900 on 1 January 2027. Pay by 31 December and the old fee holds, even for a 2027 date.",
    category: "Booking",
    date: "December 2026",
    publishedAt: "2026-12-07",
    readMins: 6,
    keywords: [
      "ielts fee increase 2027",
      "ielts fee hike 2027",
      "ielts exam fee in india 2027",
      "ielts new fee 1 january 2027",
      "ielts fee 20900",
      "book ielts before 31 december 2026",
      "does ielts fee increase",
      "ielts one skill retake fee 2027",
      "ielts ukvi fee 2027",
      "ielts fee in india",
    ],
    sections: [
      { paragraphs: [
        "Short answer: yes, the IELTS fee in India goes up on 1 January 2027. IDP says IELTS on computer, with or without the Writing on Paper option, will rise from INR 19,000 to INR 20,900, an increase of INR 1,900, or 10%. If you pay for your booking on or before 31 December 2026, you pay INR 19,000, even if your test date falls in 2027.",
        "The fee is the same in every city and the same for Academic and General Training. In India you book IELTS through IDP. IDP's own table still calls the new figures a \"proposed revised fee\", so check the amount on the booking screen before you pay.",
      ] },
      {
        heading: "Old and new IELTS fees in India",
        table: {
          caption: "From IDP India's IELTS test fee page, checked 7 December 2026. IDP labels the 2027 column \"proposed\". Confirm the amount on the booking screen.",
          headers: ["Test", "Fee if you pay by 31 Dec 2026", "Fee from 1 Jan 2027", "Difference"],
          rows: [
            ["IELTS on computer (Academic or General Training)", "INR 19,000", "INR 20,900", "+INR 1,900"],
            ["IELTS Writing on Paper", "INR 19,000", "INR 20,900", "+INR 1,900"],
            ["IELTS on computer for UKVI", "INR 19,250", "INR 21,150", "+INR 1,900"],
            ["IELTS Life Skills (A1 or B1)", "INR 18,000", "INR 19,800", "+INR 1,800"],
            ["One Skill Retake", "INR 12,650", "INR 13,900", "+INR 1,250"],
          ],
        },
        paragraphs: ["Every line rises by close to 10%. This is the second rise in a year: the standard fee went from INR 18,000 to INR 19,000 on 1 April 2026."],
        links: [{ label: "IELTS exam fee 2026: costs by country and the hidden fees", href: "/blog/ielts-exam-fee-2026" }],
      },
      { heading: "The rule that matters: the day you pay, not the day you sit", paragraphs: [
        "IDP ties the fee to your payment date. Pay by 31 December 2026 and you lock in the current fee for any test date it offers, including dates in 2027. Pay on 1 January 2027 or later and you pay the new fee, even for a test only a week away.",
        "So a booking paid on 20 December for a test on 15 March 2027 costs INR 19,000. Under IDP's rule the current fee applies, so there is no difference to pay later. Keep your payment receipt and booking email in case of any query.",
        "Only dates IDP has already released can be booked. If the month you want is not open yet, the old fee only helps if you are happy to take a date that is.",
      ] },
      { heading: "Who should book now, and who should wait", paragraphs: ["Saving INR 1,900 is worth having, but it is not worth a wasted test. Weigh it against what a change of plan costs:"], bullets: [
        "Book now if you need a score in the first half of 2027 and your practice scores are already close to target. You save INR 1,900 for nothing.",
        "Book now if your deadline is fixed, such as a September 2027 intake, and you can pick a date you are confident you will keep.",
        "Think twice if you are not sure of the month. Moving the date costs INR 4,750 at today's rate, more than twice the saving.",
        "Wait if you have not started preparing or do not know which test your university or visa needs. Cancelling costs at least 25% of the fee, about INR 4,750, and the wrong test version is a full fee lost.",
        "If you need IELTS for UKVI, check that first. The UKVI fee also rises by INR 1,900, to INR 21,150.",
      ], links: [
        { label: "When to book IELTS for 2027: a date for every intake", href: "/blog/when-to-book-ielts-2027" },
        { label: "How to book the IELTS test, step by step", href: "/blog/how-to-book-ielts-test" },
      ] },
      { heading: "One Skill Retake fee in 2027", paragraphs: [
        "IDP lists the One Skill Retake fee rising from INR 12,650 to INR 13,900, an increase of INR 1,250. The same payment-date rule should apply, but you cannot book a retake until you have the result of your full test.",
        "That matters for anyone sitting a test in December. If your result shows one skill short, a retake booked in January will be charged at the new fee. Remember the other rules too: One Skill Retake is for IELTS on computer, including the Writing on Paper option (a Writing retake uses the same mode as your original test), and it must be taken within 60 days of your original test, in the same country. Check that your university or visa route accepts it before you pay.",
      ], links: [{ label: "IELTS One Skill Retake: rules, fee and who accepts it", href: "/blog/ielts-one-skill-retake-guide" }] },
      {
        heading: "Transfer, cancellation and remark fees",
        paragraphs: ["These are the current figures on IDP's page. IDP has not published 2027 rates for transfers or remarks, so do not assume they stay the same."],
        table: {
          caption: "Current fees from IDP India, checked 7 December 2026. No 2027 figures have been published for these.",
          headers: ["Fee", "Computer or Writing on Paper", "UKVI", "Life Skills", "One Skill Retake"],
          rows: [
            ["Transfer (reschedule)", "INR 4,750", "INR 4,850", "INR 4,500", "INR 3,200"],
            ["Enquiry on Results (remark)", "INR 14,250", "INR 14,400", "INR 13,500", "INR 9,450"],
          ],
        },
        bullets: [
          "Cancellation: IDP's terms for IELTS on computer and Writing on Paper need supporting documents and its approval, and keep 25% of the fee as a charge. Read the current terms on IDP's fee page before you count on a refund.",
          "Remark: the Enquiry on Results fee is refunded if your band changes.",
          "Rescheduling a 2026-paid booking into 2027: IDP has not said whether the transfer fee will be charged at the 2027 rate, or whether the move triggers the new test fee. Ask IDP in writing before you move a date across the new year.",
          "If the test centre cancels your test, you get a refund or a free transfer.",
        ],
      },
      { heading: "How to avoid paying twice", paragraphs: [
        "A 10% rise is INR 1,900. A second sitting is INR 20,900. The money that really matters is not the rise, it is whether you sit once.",
      ], bullets: [
        "Know your exact target, including any minimum per skill, before you book.",
        "Pick a date you can keep, so you never pay a transfer fee.",
        "Book only when your timed practice scores are at target, not when you hope they will be.",
        "Practise on screen if you are sitting IELTS on computer, so the format holds no surprises.",
      ] },
      { heading: "Know you are ready before you pay", paragraphs: [
        "On IELTSVega you can sit full timed mock tests on screen, the way the computer test runs, and get an instant AI band for Writing and Speaking. If your mocks are at target this month, booking before 31 December saves you INR 1,900. If they are not, the bigger saving is waiting until they are.",
      ] },
    ],
    faqs: [
      { q: "What is the IELTS fee in India from 1 January 2027?", a: "IDP lists INR 20,900 for IELTS on computer and Writing on Paper, INR 21,150 for IELTS for UKVI, INR 19,800 for Life Skills and INR 13,900 for One Skill Retake. IDP's table still calls these proposed, so confirm the amount on the booking screen." },
      { q: "Can I pay the old IELTS fee for a test in 2027?", a: "Yes. IDP says a booking paid on or before 31 December 2026 is charged the current fee, INR 19,000, whatever the test date, including dates in 2027. Only dates IDP has already released can be booked." },
      { q: "If I pay in December for a March test, will I pay the difference later?", a: "No. IDP says bookings made by 31 December 2026 are charged the current fee, even for future test dates, so there is nothing to top up. Keep your receipt and booking confirmation." },
      { q: "Should I book IELTS now if I am not ready?", a: "Usually not. The saving is INR 1,900, but a transfer costs INR 4,750 at today's rate and a cancellation loses at least 25% of the fee. Book now only if you can name a date you will keep." },
      { q: "Does the IELTS fee depend on the city or test type?", a: "No. The fee is the same in every Indian city, and Academic and General Training cost the same. Only UKVI, Life Skills and One Skill Retake have different fees." },
      { q: "Will the IELTS transfer and remark fees also rise in 2027?", a: "IDP has not published 2027 figures for them. Today a transfer costs INR 4,750 and an Enquiry on Results INR 14,250 for IELTS on computer or Writing on Paper. Check IDP's fee page before you change a booking in 2027." },
    ],
  },
  /**
   * Timely policy post (7 Dec 2026): UK settlement (ILR) English rises from B1
   * to B2 for applications made on or after 26 March 2027.
   * Primary source: Statement of Changes HC 1691, LAID 5 March 2026; the B2
   * settlement changes come INTO FORCE 26 March 2027 (explanatory memorandum
   * paras 5.60 to 5.62; rule text splits on "date of application"). Appendix
   * KoLL (B2 speaking and listening, test taken within 2 years) and Appendix
   * English Language (65+/under-18/disability exemptions, EL 4.1 country list,
   * EL 5.2 degree route) checked on gov.uk 7 Dec 2026. IELTS for UKVI B2 =
   * 5.5 in each of the four skills and Life Skills tops out at B1, per the
   * Home Office approved SELT lists (.ods, UK and outside UK). As of that list
   * there is no 2-skill test at B2. Earned settlement: response published
   * 2 Nov 2026, rules NOT laid as of 7 Dec 2026, so it is written as a plan.
   */
  {
    slug: "uk-ilr-b2-english-requirement-2027",
    seoTitle: "IELTS for UK ILR in 2027: B2 English From 26 March",
    title: "UK ILR English rises to B2 in March 2027: the IELTS score you need",
    excerpt:
      "From 26 March 2027 most UK settlement routes need B2 English, not B1. Who it hits, the IELTS for UKVI score, why Life Skills B1 fails, and the exemptions.",
    category: "Requirements",
    date: "December 2026",
    publishedAt: "2026-12-07",
    readMins: 8,
    keywords: [
      "b2 english for uk settlement",
      "ilr english requirement 2027",
      "ielts for ilr 2027",
      "b2 english requirement ilr march 2027",
      "ielts life skills b1 ilr",
      "ielts score for uk ilr",
      "uk settlement english b2",
      "indefinite leave to remain english test",
      "hc 1691 english language",
      "ielts for ukvi b2 settlement",
    ],
    sections: [
      { paragraphs: ["Short answer: if you apply for UK Indefinite Leave to Remain on or after 26 March 2027, you will need English at CEFR level B2 in speaking and listening, up from B1. On the Home Office list of approved tests, the only IELTS that reaches B2 is IELTS for UKVI (Academic or General Training), and B2 means at least 5.5 in each of the four skills. IELTS Life Skills, the test most people used for settlement until now, only goes up to B1, so it will not be enough after that date.", "The change is already law. It was laid before Parliament on 5 March 2026 in Statement of Changes HC 1691, and its start was pushed back a year so that people already on a route to settlement had time to prepare. What decides which level you need is the date you submit your settlement application, not the date you first came to the UK."] },
      { heading: "What changes, and when", paragraphs: ["Under HC 1691, the settlement English requirement moves from B1 to B2 across a long list of routes. The rules are written as a date switch: where the date of application is before 26 March 2027, B1 still applies; on or after that date, B2 applies. The Home Office says plainly that this covers people who are already on a pathway to settlement, so no one already in the UK is protected by an older visa."], table: {
        caption: "Checked against HC 1691 and its explanatory memorandum on gov.uk, 7 December 2026.",
        headers: ["", "Before 26 March 2027", "On or after 26 March 2027"],
        rows: [
          ["English level for ILR", "CEFR B1, speaking and listening", "CEFR B2, speaking and listening"],
          ["IELTS Life Skills B1", "Meets it", "Does not meet it"],
          ["IELTS for UKVI", "4.0 in each skill", "5.5 in each skill"],
          ["Life in the UK test", "Required", "Still required, not changed by HC 1691"],
          ["What decides your level", "Date you submit the ILR application", "Date you submit the ILR application"],
        ],
      } },
      { heading: "Which settlement routes are covered", paragraphs: ["The explanatory memorandum to HC 1691 lists the routes where settlement already needed B1 and now needs B2:"], bullets: ["Work and business: Skilled Worker, Scale-up, Global Talent, Innovator Founder, International Sportsperson, Minister of Religion (Tier 2) and Representative of an Overseas Business.", "Ancestry and residence: UK Ancestry, Long Residence and Private Life.", "Family and protection: Settlement Family Life, Bereaved Partner, and Child Relative (Sponsors with Protection).", "Appendix KoLL itself, the shared knowledge of language and life rule that many settlement routes point to, including family settlement. If your route's settlement rules refer to Appendix KoLL, the B2 level reaches you through it."], links: [
        { label: "What changed in IELTS and UK visa rules in 2026", href: "/ielts-2026-changes" },
      ] },
      { heading: "The test to book: IELTS for UKVI, not Life Skills", paragraphs: ["The settlement rule only asks for speaking and listening at B2. The catch is in the Home Office list of approved Secure English Language Tests: every two-skill test on it (IELTS Life Skills, PTE Home, LanguageCert ESOL speaking and listening, Trinity GESE) stops at B1. Every B2 test on the list is a four-skill test. So unless a two-skill B2 test is added before you apply, you will sit Reading and Writing as well, and the minimum applies in all four.", "For IELTS that means IELTS for UKVI. Either module is accepted on the list. General Training is usually the more natural fit, because its Reading and Writing are built around everyday and work situations rather than academic ones."], table: {
        caption: "From the Home Office approved SELT lists for tests taken in and outside the UK, as published on gov.uk. Check the current list before you book.",
        headers: ["Test", "Skills tested", "Highest CEFR level", "Good for ILR from 26 March 2027?"],
        rows: [
          ["IELTS Life Skills B1", "Speaking and Listening", "B1", "No"],
          ["IELTS for UKVI General Training", "All four", "Up to C2", "Yes, with 5.5 in each skill"],
          ["IELTS for UKVI Academic", "All four", "Up to C2", "Yes, with 5.5 in each skill"],
          ["Standard IELTS (not UKVI)", "All four", "Not on the SELT list", "No"],
          ["Other approved SELTs (PTE Academic UKVI, LanguageCert, Skills for English, Trinity ISE II)", "All four", "B2 and above", "Yes, at their own B2 minimums"],
        ],
      }, links: [
        { label: "IELTS for UKVI vs IELTS Academic: which one a UK visa needs", href: "/blog/ielts-ukvi-vs-ielts-academic" },
        { label: "IELTS exam fee 2026, including IELTS for UKVI", href: "/blog/ielts-exam-fee-2026" },
      ] },
      { heading: "5.5 in each skill: the per-skill trap", paragraphs: ["B2 on IELTS for UKVI is a floor in every skill, not an overall band. A 6.5 overall with 5.0 in Writing fails, while a flat 5.5 across the board passes. For many settlement applicants Writing is the risk. You may have lived and worked in English for five years and still never written a timed 250-word essay, and the speaking and listening rule says nothing about that.", "IELTS for UKVI is only offered on computer, so plan to type both Writing tasks. Speaking is still a face-to-face interview with an examiner."], links: [
        { label: "Computer-delivered IELTS: what the screen test is like", href: "/blog/computer-delivered-ielts-guide" },
        { label: "Can you take IELTS for UKVI on paper?", href: "/blog/ielts-online-vs-paper-based" },
      ] },
      { heading: "Apply before 26 March 2027, or prepare for B2?", paragraphs: ["If you already meet every other settlement requirement, including the qualifying period, and can submit before 26 March 2027, the B1 rules apply and a Life Skills B1 pass (or another B1 route) still works. If your qualifying period ends on or after that date, you will be assessed at B2 whatever level you passed before.", "A B1 result you used for an earlier visa does not carry over, because the rules let you rely on an earlier pass only at the level your current application needs. If you are close to the line, sit IELTS for UKVI early. Appendix KoLL accepts a test taken up to two years before the date of application, so a pass in the first half of 2027 still covers an ILR application well into 2029."] },
      { heading: "Who does not need a test", paragraphs: ["The B2 change raises the level, not the list of people who must meet it. Under Appendix English Language and Appendix KoLL you are exempt, or meet the requirement without a test, if:"], bullets: ["You are 65 or over, or under 18, on the date of application.", "A physical or mental condition makes it unreasonable to expect you to meet it, backed by a GOV.UK medical form from your GP or a GMC-registered consultant.", "You are a national of a majority English-speaking country on the Home Office list (for example Australia, Canada, New Zealand, the USA, Jamaica or Malta). India is not on that list.", "You hold a UK bachelor's, master's or PhD, or a degree taught or researched in English that the Home Office's qualifications provider confirms is equivalent.", "You are a partner, parent or child with an A2 speaking and listening qualification and a qualified teacher's letter confirming you are unlikely to reach the level through further study. This is narrow, so read the rule before relying on it."] },
      { heading: "Two things most guides skip", bullets: ["Indian degrees: a degree from India can count only if it was taught in English and the Home Office's assessment provider confirms both the level and the language of teaching. Many Indian graduates qualify this way and never need a SELT, but the confirmation takes time, so start it before you plan around a test date.", "Your first visa score may already be B2. First-time Skilled Worker applicants since 8 January 2026 already proved B2 with 5.5 in each skill. Whether that same SELT counts again at ILR, years later, is not spelled out clearly for settlement, and Appendix KoLL asks for a test taken within two years. Do not assume it carries over; check it with an adviser before you skip a test."] },
      { heading: "Earned settlement: announced, not law yet", paragraphs: ["Separately, the government published its earned settlement response on 2 November 2026, which would change how long people wait for ILR and what they must show. As of 7 December 2026, no Statement of Changes putting it into the Immigration Rules has been laid, and commencement dates have not been confirmed. Treat anything you read about it as a plan. The B2 change in HC 1691 is different: it is already in the rules and will apply from 26 March 2027 whatever happens to earned settlement."], links: [
        { label: "UK Graduate visa: two years or 18 months?", href: "/blog/uk-graduate-visa-2-years-or-18-months-2026" },
      ] },
      { heading: "How long to prepare, and when to book", paragraphs: ["Take a full practice test first and look at your weakest skill, not your overall band. If every skill is already at 5.5 or above in timed practice, book within four to six weeks. If one skill sits at 5.0, allow six to eight weeks of focused work on it. Results arrive in a few days, but leave room for a second sitting before your ILR date."], links: [
        { label: "IELTS study plan, with a 6-week UKVI schedule", href: "/blog/ielts-4-week-study-plan" },
        { label: "IELTS results, TRF validity and remarks", href: "/blog/ielts-results-trf-validity-remark" },
      ] },
      { heading: "Check your four skills before you pay for the test", paragraphs: ["The fee is the same whether you pass or miss by half a band in one skill, so find out which skill is short first. On IELTSVega you can take full timed mock tests on screen, in the same computer format IELTS for UKVI uses, and get an instant AI band for Writing and Speaking, so you know you are at 5.5 in all four before you book."] },
    ],
    faqs: [
      { q: "What IELTS score do I need for UK ILR from March 2027?", a: "For settlement applications made on or after 26 March 2027, you need CEFR B2. On IELTS for UKVI (Academic or General Training) that is at least 5.5 in each of Listening, Reading, Writing and Speaking. Applications made before that date still need B1, which is 4.0 in each skill on IELTS for UKVI." },
      { q: "Is IELTS Life Skills B1 accepted for ILR after March 2027?", a: "No. IELTS Life Skills only goes up to B1, and from 26 March 2027 settlement needs B2. Life Skills B1 still works for ILR applications submitted before 26 March 2027." },
      { q: "Does the B2 rule apply if I came to the UK before it was announced?", a: "Yes. The Home Office says the change applies to people already on a pathway to settlement. What matters is the date you submit your ILR application, not when your first visa was granted." },
      { q: "Do I still need the Life in the UK test?", a: "Yes. HC 1691 raises the English level only. The Life in the UK test is still part of the knowledge of language and life requirement for settlement." },
      { q: "Who is exempt from the B2 English requirement for settlement?", a: "Applicants aged 65 or over or under 18, people whose physical or mental condition makes it unreasonable to expect them to meet it, nationals of majority English-speaking countries on the Home Office list, and people with a UK degree or an equivalent degree taught in English. India is not on the nationality list." },
      { q: "How long is an IELTS for UKVI result valid for ILR?", a: "Appendix KoLL accepts a test taken no more than two years before the date of your application. A result from early 2027 can therefore support an ILR application into early 2029, but it must be a B2 result if you apply on or after 26 March 2027." },
    ],
  },
  /**
   * Timely policy post (7 Dec 2026): Canada's 2027 study permit cap.
   * Primary source: IRCC notice "2027 provincial and territorial allocations
   * under the international student cap", dated 1 December 2026,
   * https://www.canada.ca/en/immigration-refugees-citizenship/news/notices/2027-provincial-territorial-allocations-international-student-cap.html
   * ANNOUNCED (set by that notice, applies to 2027): 309,670 PAL/TAL-required
   * applications accepted for processing; issuance target up to 403,000
   * (150,000 new arrivals + 253,000 extensions), down from 408,000 in 2026;
   * provincial allocations identical to 2026; master's/doctoral at public DLIs,
   * K-12, some priority/vulnerable groups and same-DLI-same-level extensions
   * exempt. The notice says nothing about language tests or the PGWP.
   * The 2026 new-arrival figure (155,000) is attributed to CIC News, not canada.ca.
   * IN FORCE (unchanged): SDS ended 8 Nov 2024, 2 p.m. ET (IRCC notice);
   * PGWP language rule CLB 7 university / CLB 5 college for PGWP applications
   * made on or after 1 Nov 2024; results under 2 years old at submission;
   * IELTS General Training (canada.ca PGWP eligibility + documents pages).
   * IELTS-CLB values from the canada.ca Express Entry language-testing page,
   * matching the table in ielts-score-for-canada-express-entry.
   * A House of Commons CIMM report recommending country-specific caps is a
   * recommendation only; the 2027 notice contains no country cap.
   */
  {
    slug: "canada-study-permit-cap-2027",
    seoTitle: "Canada Study Permit Cap 2027: What Indian Students Need",
    title: "Canada study permit cap 2027: what it means for Indian students",
    excerpt:
      "Canada will issue up to 403,000 study permits in 2027, with only 150,000 for new arrivals. Who needs a PAL, who is exempt, and what IELTS score to aim for.",
    category: "Requirements",
    date: "December 2026",
    publishedAt: "2026-12-07",
    readMins: 8,
    keywords: [
      "canada study permit cap 2027",
      "canada study permit 2027",
      "canada international student cap 2027",
      "pal cap 2027",
      "canada student visa 2027 india",
      "ielts for canada student visa 2027",
      "pgwp language requirement ielts",
      "provincial attestation letter 2027",
      "canada study permit 2027 provincial allocation",
      "pgwp clb 7 ielts",
    ],
    sections: [
      { paragraphs: ["Short answer: on 1 December 2026, IRCC said it expects to issue up to 403,000 study permits in 2027. That is 5,000 fewer than the 2026 target, and the whole cut falls on newcomers. Only 150,000 permits are planned for new arrivals, and 253,000 are for students already in Canada who are extending. The cap on applications from students who need a provincial or territorial attestation letter (PAL/TAL) stays at 309,670, and every province gets the same share it had in 2026.", "For an Indian student aiming at a 2027 intake, three things follow. Fewer seats for new arrivals means apply early. Master's and PhD students at public universities still do not need a PAL. And IRCC announced no change to English tests: your university sets your IELTS score for admission, and the PGWP language rule from November 2024 still applies when you graduate."] },
      { heading: "The 2027 numbers at a glance", paragraphs: ["Everything in this table comes from IRCC's 1 December 2026 notice unless it says otherwise. These are planning targets and caps for the 2027 calendar year, not a guarantee of how many permits will actually be approved."], table: {
        caption: "Source: IRCC notice, 1 December 2026, unless marked. Figures are targets and caps for 2027.",
        headers: ["Measure", "2027", "2026", "What it means for you"],
        rows: [
          ["Study permits IRCC expects to issue", "Up to 403,000", "408,000", "5,000 fewer permits overall"],
          ["Permits for new arrivals", "150,000", "155,000 (reported by CIC News)", "The whole cut falls on first-time students"],
          ["Extensions for students already in Canada", "253,000", "Not given in the 2027 notice", "Most permits go to people already studying there"],
          ["PAL/TAL applications IRCC will process", "309,670", "309,670", "Same application cap as 2026"],
          ["Provincial and territorial shares", "Same as 2026", "-", "No province gained or lost places"],
          ["English test rules", "No change announced", "-", "Your university's IELTS score still decides admission"],
        ],
      } },
      { heading: "How the 309,670 places are split by province", paragraphs: ["Each province and territory hands its share to its own colleges and universities, which issue the attestation letters. A seat in Ontario cannot be used in British Columbia, so the province you choose matters."], table: {
        caption: "2027 PAL/TAL application allocations, unchanged from 2026. Source: IRCC notice, 1 December 2026.",
        headers: ["Province or territory", "2027 allocation"],
        rows: [
          ["Ontario", "104,780"],
          ["Quebec", "93,069"],
          ["British Columbia", "32,596"],
          ["Alberta", "32,271"],
          ["Saskatchewan", "11,349"],
          ["Manitoba", "11,196"],
          ["Nova Scotia", "8,480"],
          ["New Brunswick", "8,004"],
          ["Newfoundland and Labrador", "5,507"],
          ["Prince Edward Island", "1,376"],
          ["Northwest Territories", "785"],
          ["Yukon", "257"],
          ["Nunavut", "0 (no designated post-secondary institutions)"],
          ["Total", "309,670"],
        ],
      } },
      { heading: "Do you need a PAL for 2027?", paragraphs: ["A PAL or TAL is a letter from the province confirming that your application uses one of its cap places. You get it through your college or university after you accept the offer, and it goes in with your study permit application. An offer letter alone does not guarantee one: the institution has a fixed number to give out."], bullets: ["You need one if you are applying for a diploma, a postgraduate certificate, an undergraduate degree, or a master's or PhD at a private institution. This covers most Indian students heading to Canadian colleges.", "You do not need one for a master's or doctoral programme at a public designated learning institution (DLI). This exemption, in place since 1 January 2026, continues in 2027.", "You do not need one for school (kindergarten to grade 12), if you belong to certain Government of Canada priority or vulnerable groups, or if you are extending your permit at the same institution and at the same level of study.", "Exempt applications do not count against the 309,670 cap, but they are still assessed in full. Exempt from the cap does not mean exempt from refusal."] },
      { heading: "What the cut means for an Indian student in 2027", paragraphs: ["The 309,670 figure counts applications, not approvals, and the planned number of new arrivals is lower than in 2026. Each institution has a fixed share of attestation letters, so timing and the quality of your application both count."], bullets: ["Apply early. College and university PAL quotas for popular programmes in Ontario and BC can run out before the intake is full. Aim to have your offer, PAL and study permit application ready months before the course starts, not weeks.", "Make the application hard to refuse. Clear proof of funds, a study plan that explains why this course in Canada makes sense after your Indian qualifications, and documents that agree with each other.", "Clear the English requirement with room to spare. Since the Student Direct Stream ended, there is no IRCC fast-track that hinges on a fixed IELTS score, but your institution's minimum is still a hard gate. A score that only just meets it can leave you out if the programme fills with stronger applicants.", "Weigh a master's at a public university. It skips the PAL step entirely, although it still needs a full study permit approval."], links: [
        { label: "When to book IELTS for 2027, worked back from your intake", href: "/blog/when-to-book-ielts-2027" },
        { label: "IELTS Academic vs General Training: which one you need", href: "/blog/ielts-academic-vs-general-training" },
      ] },
      { heading: "What IELTS score do you need for a Canada study permit in 2027?", paragraphs: ["IRCC does not publish one IELTS minimum for study permits. Your college or university sets the English requirement for admission, and the visa officer looks at whether you meet it. Requirements vary by course and level: check the programme page for the overall band and the minimum in each skill.", "This changed on 8 November 2024, when IRCC closed the Student Direct Stream. SDS was the faster route many Indian students used, and it came with a fixed IELTS minimum. Since then everyone applies through the regular stream, so the test score you need is whatever your institution asks for. Nothing in the 2027 notice changes that, and IRCC announced no new English-test rule for students."] },
      { heading: "The PGWP language rule, in IELTS bands", paragraphs: ["The English test that catches students out comes later. Anyone applying for a Post-Graduation Work Permit (PGWP) on or after 1 November 2024 must prove their language level, and the bar depends on what you studied:"], bullets: ["University graduates (bachelor's, master's, PhD or other university programme): CLB 7, which on IELTS General Training is 6.0 in Listening, Reading, Writing and Speaking.", "College graduates (college, polytechnic or other non-university programme): CLB 5, which on IELTS General Training is Listening 5.0, Reading 4.0, Writing 5.0 and Speaking 5.0.", "The result must be less than two years old on the day you submit the PGWP application. A test you took for admission before a two-year course will usually have expired by then.", "IRCC tells PGWP applicants to take IELTS General Training, not Academic. If you sat Academic for your university, plan on a General Training test before you graduate."], links: [
        { label: "IELTS score for Canada PR: the full CLB chart", href: "/blog/ielts-score-for-canada-express-entry" },
        { label: "IELTS vs PTE vs Duolingo: which test to take", href: "/blog/ielts-vs-pte-vs-duolingo" },
      ] },
      { heading: "What is announced, and what is already in force", bullets: ["Announced on 1 December 2026: the 2027 application cap, the 403,000 issuance target with its 150,000 and 253,000 split, the provincial allocations and the PAL exemptions. The notice sets these for the 2027 calendar year.", "Already in force: the end of SDS (8 November 2024), the PGWP language rule (PGWP applications made on or after 1 November 2024) and the master's and PhD PAL exemption (since 1 January 2026).", "Proposed only: a House of Commons immigration committee report recommended caps on nationals of countries with high overstay or asylum-claim rates. That is a recommendation, not a rule, and there is no country cap in the 2027 notice."], links: [
        { label: "Australia student visa 2026: can you still bring your spouse?", href: "/blog/australia-student-visa-dependants-ban-2026" },
        { label: "UK Graduate visa: two years or 18 months?", href: "/blog/uk-graduate-visa-2-years-or-18-months-2026" },
      ] },
      { heading: "Get your IELTS score secured before the rush", paragraphs: ["With fewer places for new students, the applications that move first are the ones with every document ready, and the English score is the one you control completely. On IELTSVega you can sit full timed mock tests on screen, the way computer-delivered IELTS runs, and get an instant AI band for Writing and Speaking, so you know you have margin over your university's minimum before you book."] },
    ],
    faqs: [
      { q: "What is Canada's study permit cap for 2027?", a: "IRCC will accept up to 309,670 study permit applications from students who need a PAL or TAL in 2027, the same as 2026. Separately, it expects to issue up to 403,000 study permits in total: 150,000 to new arrivals and 253,000 to students extending their stay." },
      { q: "Do master's students need a PAL for Canada in 2027?", a: "Not if the programme is at a public designated learning institution. Master's and doctoral students at public DLIs remain exempt in 2027, as do school students and people extending at the same institution and level. Master's students at private institutions still need one." },
      { q: "Is the 2027 cap harder for Indian students?", a: "The cap is not country-specific, but it is tighter for anyone arriving for the first time: new-arrival permits fall to 150,000 and the whole 5,000 cut comes from that group. Many Indian students choose college programmes that need a PAL, so applying early matters more than before." },
      { q: "Did IRCC change the IELTS requirement for a Canada study permit in 2027?", a: "No. The 1 December 2026 notice does not mention language tests. Your college or university sets the IELTS score for admission, and has done since the Student Direct Stream ended on 8 November 2024." },
      { q: "What IELTS score do I need for a PGWP?", a: "CLB 7 if you studied at university, which is 6.0 in each skill on IELTS General Training. CLB 5 if you studied at a college or polytechnic, which is Listening 5.0, Reading 4.0, Writing 5.0 and Speaking 5.0. The result must be under two years old when you apply." },
      { q: "Does an offer letter guarantee a PAL?", a: "No. Each institution receives a fixed number of attestation letters from its province, and they can run out. Accept your offer early and ask the admissions office how and when it issues PALs for your intake." },
    ],
  },
  /**
   * Booking-season post (23 Nov 2026): "when should I book IELTS for 2027".
   * Nothing on the site answered it at peak booking season, while a competitor
   * refreshed its 2027 guide on 27 Oct. Distinct from ielts-exam-dates-slot-
   * booking-2026 (how to FIND a slot); this one is WHEN, worked back from the
   * intake. Every timing figure (3 to 5 day results, 4 to 6 week lead, peak
   * months, INR fees, 60-day One Skill Retake) matches what the site already
   * says elsewhere. Intake deadlines are written as "typically" because each
   * university sets its own.
   */
  {
    slug: "when-to-book-ielts-2027",
    seoTitle: "When to Book IELTS for 2027: A Date for Every Intake",
    title: "When should you book IELTS for 2027? A date for every intake",
    excerpt:
      "Work back from your 2027 intake or visa deadline: when to sit IELTS, when to book, which months fill first, and how to leave room for a retake.",
    category: "Booking",
    date: "November 2026",
    publishedAt: "2026-11-23",
    updatedAt: "2026-12-07",
    readMins: 8,
    keywords: [
      "when should i book ielts",
      "when to book ielts for 2027",
      "ielts exam dates 2027",
      "ielts test dates 2027",
      "ielts for september 2027 intake",
      "ielts for fall 2027",
      "ielts for january 2027 intake",
      "how early should i take ielts",
      "how far in advance should i book ielts",
      "ielts booking 2027",
    ],
    sections: [
      { paragraphs: ["Short answer: sit your first IELTS about three months before the date you need the score in hand, and book it four to six weeks before that. Three months leaves room for results, one retake if a skill falls short, and the busy months when the best slots go first. For a UK or Australian intake in early 2027 that means testing now. For September 2027 it means testing between February and May, before the June to August rush.", "Your score is valid for two years, so testing early costs you nothing for a study application in 2027. The real risk runs the other way: leaving the test so late that one weak skill leaves you with no time to fix it."] },
      { heading: "The rule: work back from your deadline", paragraphs: ["Start from the date the university or visa office needs your result, not from the intake date. Then subtract:"], bullets: ["3 to 5 days for results. Computer-delivered IELTS results usually arrive within 3 to 5 days of the test.", "About 6 to 8 weeks for one retake. If one skill misses, One Skill Retake must be taken within 60 days of your original test, in the same country. If more than one skill misses, you need a full test, and that means booking another slot.", "4 to 6 weeks of booking lead time, more in peak months, for the slot you actually want.", "Your preparation. Book the first date after your practice scores are already at your target band, not the date you hope to get there by."] },
      { heading: "When to test and book, by 2027 intake", paragraphs: ["The dates below are typical. Each university and visa office sets its own deadline, and it is printed in your offer letter or on the course page. Use that date when you have one."], table: {
        caption: "Typical windows as of November 2026. Your offer letter or course page has the date that actually applies to you.",
        headers: ["Your intake or goal", "When you usually need the score", "Sit IELTS by", "Book by"],
        rows: [
          ["UK January 2027", "Now: offer conditions and CAS are being issued", "Early December 2026", "Today"],
          ["Australia Semester 1 (Feb–Mar 2027)", "Before you accept the offer and lodge the visa", "December 2026", "Today"],
          ["US or Canada Fall 2027, graduate", "With the application, usually December 2026 to February 2027", "December 2026 to January 2027", "November to December 2026"],
          ["Australia Semester 2 (July 2027)", "Around March to April 2027", "February to March 2027", "January to February 2027"],
          ["UK September 2027", "Usually by June to July 2027, to turn a conditional offer into a CAS", "February to May 2027", "January to April 2027"],
          ["Canada Express Entry (PR)", "Valid on the day you submit your PR application", "When your mocks are at target", "4 to 6 weeks ahead"],
          ["UK Skilled Worker visa", "Valid (2 years) on the day you apply", "When your mocks reach 5.5 in each skill", "4 to 6 weeks ahead"],
        ],
      } },
      { heading: "Which months fill first in 2027", paragraphs: ["Demand follows university deadlines. Centres feel it in the same months every year:"], bullets: ["December and January: peak. Late applicants for January and February intakes, plus Fall applicants meeting application deadlines.", "February to April: the easiest stretch of the year. Often a slot within two weeks. This is the best window for September 2027 applicants.", "May: busier as UK and Australian offer deadlines approach.", "June to August: peak. Everyone holding a conditional offer for September needs the score now. Book four to six weeks ahead, or longer for a weekend slot.", "September to November: easier again, and the time to test for a January 2028 or Fall 2028 application."] },
      { heading: "Can you book a 2027 IELTS date now?", paragraphs: ["Partly. Test centres publish dates in blocks covering the next two to three months and add more as capacity is confirmed. In late November you will usually see dates into January or February 2027. If the month you want is missing, it has probably not been released yet, so check again in a week or two rather than settling for a date that does not suit you. Check both providers where both operate. In India, IELTS is booked through IDP only."], links: [
        { label: "IELTS slot booking: how to find an available date fast", href: "/blog/ielts-exam-dates-slot-booking-2026" },
        { label: "How to book the IELTS test, step by step", href: "/blog/how-to-book-ielts-test" },
      ] },
      { heading: "Is it too early to take IELTS in 2026 for a 2027 course?", paragraphs: ["Usually not. A Test Report Form is normally valid for two years from the test date, so a test in December 2026 is valid until December 2028, long after a 2027 intake. Two cases need a closer look:"], bullets: ["Visas check the date you apply. A UK visa needs a result still within its two years on the day you apply. An Australian student visa expects the test to have been taken within two years before you lodge.", "Canada Express Entry needs results less than two years old on the day you submit the PR application, not the day you create the profile. If PR is a year or more away, testing now may mean testing twice."], links: [
        { label: "IELTS results, TRF validity and remarks", href: "/blog/ielts-results-trf-validity-remark" },
        { label: "IELTS score for Canada Express Entry", href: "/blog/ielts-score-for-canada-express-entry" },
      ] },
      { heading: "Leave room for one retake", paragraphs: ["Plan for a second attempt even if you do not expect to need one. If one skill misses your target, One Skill Retake lets you re-sit just that skill within 60 days of the original test and in the same country. It is offered for IELTS on computer, including the Writing on Paper option, and costs less than a full test: in India, INR 12,650 against INR 19,000 for IELTS on computer, or INR 19,250 for IELTS for UKVI. These fees rise on 1 January 2027, though a booking paid by 31 December keeps the current fee even for a 2027 date. Confirm that your university or visa route accepts a One Skill Retake result before you rely on one.", "A first test three months before your deadline gives you time for a One Skill Retake and still leaves a full test as a backup. A first test three weeks before leaves you with no second chance."], links: [
        { label: "IELTS One Skill Retake: rules, fee and who accepts it", href: "/blog/ielts-one-skill-retake-guide" },
        { label: "IELTS exam fee 2026", href: "/blog/ielts-exam-fee-2026" },
        { label: "IELTS fee hike 2027: book before 31 December 2026", href: "/blog/ielts-fee-increase-2027" },
      ] },
      { heading: "Policy dates that matter for 2027 plans", bullets: ["UK Graduate visa: 18 months for applications made from 1 January 2027, and two years for applications made on or before 31 December 2026. A two-year exception for some universities was announced in the 28 October Budget but is not yet law.", "Australia: since 2 October 2026 most new student visas cannot include a partner or children. No IELTS requirement changed.", "UK Skilled Worker: since 8 January 2026, first-time applicants need B2, which on IELTS for UKVI means 5.5 in every skill.", "Canada: up to 403,000 study permits in 2027, only 150,000 of them for new arrivals, with the attestation letter cap unchanged at 309,670.", "UK settlement: ILR applications made on or after 26 March 2027 need B2 English, 5.5 in each skill on IELTS for UKVI, instead of B1."], links: [
        { label: "B2 English for UK settlement from March 2027", href: "/blog/uk-ilr-b2-english-requirement-2027" },
        { label: "Canada study permit cap 2027: what it means for Indian students", href: "/blog/canada-study-permit-cap-2027" },
        { label: "UK Graduate visa: two years or 18 months?", href: "/blog/uk-graduate-visa-2-years-or-18-months-2026" },
        { label: "Australia student visa 2026: can you still bring your spouse?", href: "/blog/australia-student-visa-dependants-ban-2026" },
        { label: "Is the IELTS format changing in 2027? The rumours checked", href: "/ielts-2026-changes" },
      ] },
      { heading: "Book when your practice says you are ready", paragraphs: ["The best date is the first one after your mock scores are already at target. Booking a date in the hope of getting there by then is how most retakes happen. On IELTSVega you can sit full timed mock tests on screen, the way the computer test runs, and get an instant band for Writing and Speaking, so you know when you are ready to spend the fee."] },
    ],
    faqs: [
      { q: "When should I book IELTS for the September 2027 intake?", a: "Aim to sit the test between February and May 2027 and book four to six weeks before. Most UK and Australian universities want the score by June or July to turn a conditional offer into a CAS or CoE, and June to August is peak season, when the best slots go first." },
      { q: "How early should I take IELTS before applying to university?", a: "About three months before the date the university needs your score. That covers results in 3 to 5 days, a One Skill Retake within 60 days if one skill falls short, and the booking lead time. Your score is valid for two years, so testing early does not hurt a 2027 application." },
      { q: "Are IELTS test dates for 2027 out yet?", a: "Partly. Centres publish dates two to three months ahead and add more as capacity is confirmed, so in late 2026 you will usually see dates into early 2027. Later months appear as the year goes on. In major cities, computer-delivered IELTS runs on most days of the week." },
      { q: "Is December 2026 too early for a 2027 course?", a: "No. A December 2026 result is valid until December 2028. The exception is Canada Express Entry, where results must be under two years old on the day you submit the PR application, so check your PR timeline before you test." },
      { q: "How far in advance should I book IELTS in 2027?", a: "Four to six weeks in most cities, and longer in December, January and June to August, when demand peaks. February to April and September to November are quieter, and a slot within two weeks is often available." },
    ],
  },
  /**
   * Timely policy post (28 Oct 2026): UK Budget 2026 announced the Graduate visa
   * will be two years for graduates of "high compliance universities". ANNOUNCED
   * ONLY: no start date, no definition, no Statement of Changes. The law today is
   * still 2 years if applying by 31 Dec 2026, 18 months from 1 Jan 2027, PhD 3 years.
   */
  {
    slug: "uk-graduate-visa-2-years-or-18-months-2026",
    seoTitle: "UK Graduate Visa 2026: 2 Years or 18 Months?",
    title: "UK Graduate visa 2026: will you get 2 years or 18 months?",
    excerpt:
      "The 2026 Budget promised two years for graduates of high-compliance universities, but no date or list exists. What the law says today and what to do.",
    category: "Requirements",
    date: "November 2026",
    publishedAt: "2026-11-16",
    readMins: 6,
    keywords: [
      "uk graduate visa 2 years",
      "uk graduate visa 18 months",
      "graduate route budget 2026",
      "high compliance universities uk",
      "will i get 2 years graduate visa uk",
      "uk graduate visa 2027",
      "graduate visa phd 3 years",
      "high potential individual visa top 150",
      "ielts for uk graduate visa",
      "uk student visa ielts requirement",
    ],
    sections: [
      { paragraphs: [
        "Short answer: if you apply for the Graduate visa on or before 31 December 2026, you get two years, whichever UK university you studied at. From 1 January 2027 the law gives 18 months, and the Budget of 28 October 2026 promised that graduates of some universities will keep two years. It has not said which universities, or when.",
        "That second part is an announcement, not a rule. Until the Home Office publishes a change to the Immigration Rules, the dates below are what a caseworker will apply. Check gov.uk on the day you apply.",
      ] },
      {
        heading: "What is law today, and what was announced",
        table: {
          caption: "UK Graduate visa length. Law today from gov.uk/graduate-visa; announcement from Budget 2026 (HM Treasury, 28 October 2026). Checked 16 November 2026; confirm on gov.uk before you apply.",
          headers: ["Your situation", "Law today", "After the Budget announcement"],
          rows: [
            ["Bachelor's or master's, apply on or before 31 December 2026", "2 years", "No change: 2 years"],
            ["Bachelor's or master's, apply on or after 1 January 2027", "18 months", "2 years if your university is 'high compliance' with strong graduate job outcomes. Not yet defined, no start date"],
            ["PhD or other doctorate", "3 years", "No change announced"],
            ["Fee and health surcharge", "£937, plus usually £1,035 per year", "No change announced"],
          ],
        },
      },
      { heading: "Is the two-year extension law yet?", paragraphs: [
        "No. The Budget says the government will set the Graduate visa at two years for graduates of high compliance universities where graduates have strong labour market outcomes. It gives no start date, no definition of either test, and no list of universities. No Statement of Changes to the Immigration Rules has been laid.",
        "So the 18-month rule for applications from 1 January 2027 still stands in law. Whether the two-year exception arrives before, on or after that date is not known. UKCISA, the UK's international student advice body, said on 28 October that no further detail was available yet.",
      ] },
      { heading: "Which universities count as high compliance?", paragraphs: [
        "Nobody can tell you yet, and you should be wary of anyone who claims to. The government has not defined it. Some commentators link it to the Basic Compliance Assessment that sponsor universities already have to pass, which looks at visa refusals, enrolments and course completions, but the Budget does not say so. The second test, strong labour market outcomes, has not been defined either.",
        "When the Home Office publishes the criteria or a list, this page will be updated.",
      ] },
      { heading: "If you finish your course this year", bullets: [
        "If your university has already reported your course as completed and your Student visa is still valid, you can apply now. You do not need to wait for your graduation ceremony or certificate.",
        "Applying on or before 31 December 2026 is the one route to two years that is certain under today's law, at any university.",
        "You must be in the UK when you apply, and you must apply before your Student visa expires.",
        "The visa starts on the day it is approved and cannot be extended, so the 18-month or two-year clock begins at approval.",
      ] },
      { heading: "If you are starting a UK course in 2027", paragraphs: [
        "Plan on 18 months unless your university is later confirmed as qualifying. If post-study work time matters to your choice, ask each university's international office in writing whether it expects to qualify, and treat any answer as a forecast until the Home Office publishes the rule. Doctoral students keep three years either way.",
      ] },
      { heading: "The other change: High Potential Individual visa widened", paragraphs: [
        "The same Budget said the High Potential Individual (HPI) visa will be opened to graduates of the top 150 universities in the world, up from the current list, with the cap raised in proportion. No date was given. HPI is a separate route for recent graduates of listed universities outside the UK, and it already requires English at CEFR B2 for first-time applicants.",
      ] },
      { heading: "What this does NOT change: your English test", paragraphs: [
        "The Graduate visa has no English test of its own. You met the English requirement when you got your Student visa, and nothing in the Budget changes that requirement. A degree-level Student visa still needs CEFR B2, which on IELTS for UKVI means at least 5.5 in each of the four skills.",
        "Whether you need IELTS for UKVI or standard IELTS Academic for your Student visa depends on your university. Get it in writing before you book.",
      ], links: [
        { label: "IELTS for UKVI vs IELTS Academic: which one your UK visa needs", href: "/blog/ielts-ukvi-vs-ielts-academic" },
        { label: "IELTS Academic vs General Training", href: "/blog/ielts-academic-vs-general-training" },
      ] },
      { heading: "What to do now", bullets: [
        "Finishing in 2026: check whether your university has reported your completion, and apply on or before 31 December 2026 if you can.",
        "Applying for 2027 entry: assume 18 months in your plans and budget, and recheck when the Home Office publishes the criteria.",
        "Still to sit your English test: book the right version (UKVI or Academic) for your university, and aim for at least 5.5 in every skill, not just overall.",
        "Ignore any agent or website that names 'high compliance' universities before the Home Office does.",
      ], links: [
        { label: "Gov.uk: Graduate visa", href: "https://www.gov.uk/graduate-visa" },
        { label: "Budget 2026 (HM Treasury), section 5.6", href: "https://www.gov.uk/government/publications/budget-2026-document/budget-2026-html" },
      ] },
    ],
    faqs: [
      { q: "Will I get a 2-year Graduate visa in the UK?", a: "Yes, if you apply on or before 31 December 2026, whichever UK university you attended. From 1 January 2027 the law gives 18 months; the 2026 Budget promised two years for graduates of 'high compliance' universities, but with no definition or start date yet." },
      { q: "Which universities are high compliance for the UK Graduate visa?", a: "None have been named. The Budget of 28 October 2026 did not define 'high compliance' or 'strong labour market outcomes', and the Home Office has published no list. Treat any list you see before then as a guess." },
      { q: "When does the two-year Graduate visa extension start?", a: "No date has been given. It was announced in the Budget on 28 October 2026 and still needs a change to the Immigration Rules. Until then, applications from 1 January 2027 get 18 months." },
      { q: "Does the Graduate visa change affect PhD students?", a: "No. PhD and other doctoral graduates get three years under the current rules, and the Budget announced no change to that." },
      { q: "Do I need IELTS for the UK Graduate visa?", a: "No. The Graduate visa has no separate English test; you met the requirement for your Student visa. A degree-level Student visa still needs CEFR B2, which on IELTS for UKVI is at least 5.5 in each skill." },
    ],
  },
  /**
   * Evergreen, news-pegged (15 Oct 2026): what happens when the TEST CENTRE
   * cancels or a test fails on the day. The candidate-initiated transfer and
   * cancel rules are owned by how-to-book-ielts-test; link there, never copy.
   *
   * Sources: ielts.org cancellations page (centre cancels -> full refund or
   * transfer, your choice); ielts.org complaints procedure (5 / 20 working
   * days); IDP India transfer-cancellation page; China Daily 13 Oct 2026 and
   * Global Times 13 Oct 2026 (remedy terms); Caixin 14 Oct 2026 (~10,000
   * affected, OSR on the last day of the 60-day window, IDP slots 17-31 Oct);
   * The PIE News 13 Nov 2025 (2023-2025 score correction).
   * DO NOT add the claim that Cambridge refused to extend the OSR window: one
   * secondary source only. Update if the British Council or IELTS publishes
   * anything on the 60-day window for cancelled sittings.
   */
  {
    slug: "ielts-test-cancelled-refund-rights",
    seoTitle: "IELTS Test Cancelled? Your Refund and Rebooking Rights",
    title: "IELTS test cancelled or disrupted? Your refund and retest rights",
    excerpt:
      "If the centre cancels your IELTS test, you choose a full refund or a free transfer. What China's October outage showed, test-day faults, and One Skill Retake.",
    category: "Booking",
    date: "October 2026",
    publishedAt: "2026-10-15",
    updatedAt: "2026-11-26",
    readMins: 8,
    keywords: [
      "ielts test cancelled",
      "ielts test cancelled refund",
      "ielts cancelled by test centre",
      "ielts technical problem on test day",
      "ielts reschedule after cancellation",
      "ielts one skill retake 60 days cancelled",
      "ielts complaint test day",
      "british council ielts china cancellation",
      "ielts force majeure",
    ],
    sections: [
      {
        paragraphs: [
          "If the test centre cancels your IELTS test, whether for bad weather, unrest or a technical failure, the official IELTS terms give you the choice: a full refund, or a transfer to a future test date at no cost. That is the opposite of what happens when you cancel, when you lose up to 25% of the fee or all of it, depending on how close the test is.",
          "Between 10 and 13 October 2026, the British Council cancelled computer-delivered IELTS across mainland China after a technical failure, and around 10,000 candidates found out what those rights look like in practice. Here is what happened, what you are entitled to if it happens to you, what to do if your test fails partway through, and the One Skill Retake question nobody has answered yet.",
        ],
      },
      {
        heading: "Cancelling your own IELTS test instead?",
        paragraphs: [
          "This page is about tests the centre cancels. If you want to cancel or move your own booking, different rules apply and you usually lose part of the fee. In India, IDP refunds the fee minus up to 25% if you cancel 15 or more days before the test, and nothing inside 14 days. Moving the date is free 15 or more days out and costs an administration fee of up to 25% between 5 and 14 days before. A serious illness or emergency goes through special consideration, with evidence, rather than the normal cancellation rules. Elsewhere, the terms are set locally and shown when you book.",
        ],
        links: [{ label: "How to cancel or move an IELTS booking, and what it costs", href: "/blog/how-to-book-ielts-test" }],
      },
      {
        heading: "What happened to IELTS in China in October 2026",
        paragraphs: [
          "Computer-delivered IELTS sessions run by the British Council were cancelled across the Chinese mainland on Saturday 10 and Sunday 11 October, and One Skill Retake sessions on 10, 12 and 13 October. The British Council blamed a technical failure that it said may have affected test security, and cancelled to protect the fairness of the results. Caixin estimated about 10,000 candidates were affected. Testing resumed on Wednesday 14 October.",
          "The remedy package, as reported by China Daily and the Global Times on 13 October:",
        ],
        table: {
          caption: "British Council remedies for cancelled sessions in mainland China, announced 13 October 2026",
          headers: ["Your situation", "What the British Council offered"],
          rows: [
            ["Computer-delivered test cancelled", "A full refund of the test fee"],
            ["You also had another date booked", "Keep that booking and get one test fee refunded, or move free to a special session on 19 or 20 October"],
            ["No other date, and 19–20 October does not work", "A free voucher for the same test type, valid until the end of December 2026"],
            ["One Skill Retake cancelled", "One test fee refunded if you had another date booked; otherwise a free voucher valid until the end of December"],
            ["You travelled from another city", "Reimbursement of reasonable travel and accommodation costs, claimed with tickets or hotel invoices"],
          ],
        },
        bullets: [
          "The British Council also offered explanatory letters for overseas universities on request. If a deadline is the problem, that letter is the most useful thing in the package.",
          "IDP, which also runs IELTS in China, was not affected. Its tests went ahead, and it added extra test slots from 17 to 31 October.",
        ],
      },
      {
        heading: "Your rights when the test centre cancels",
        paragraphs: [
          "The official IELTS terms separate two kinds of cancellation, and your rights depend on which one it is. When the cancellation comes from the test centre's side, you are not the one paying for it:",
        ],
        table: {
          caption: "Centre cancellations: IELTS terms on ielts.org. Candidate cancellations: IDP India's rules for IELTS on Computer, checked 15 October 2026",
          headers: ["Who cancels", "Why", "What you get"],
          rows: [
            ["The test centre", "Outside its control: extreme weather, natural disaster, civil unrest, industrial action, a pandemic", "Your choice of a full refund or a transfer to a future date"],
            ["The test centre", "Technical failure, venue or environmental problems", "Your choice of a refund or a transfer"],
            ["You, 15 or more days before", "Any reason", "Refund minus an administration fee of up to 25%"],
            ["You, 14 days or fewer before", "Any reason", "No refund"],
            ["You, with evidence", "Illness, injury, bereavement or a similar crisis", "You can apply to the centre for special consideration"],
          ],
        },
        bullets: [
          "The centre has to give you as much notice as possible, but there is no minimum. The China cancellations for Tuesday 13 October reached candidates by text the day before.",
          "Travel and hotel costs are not in the standard terms. The China reimbursement was part of a one-off package, not a right you can rely on elsewhere. If you travelled and the centre cancelled, ask in writing anyway, with receipts.",
          "Where your local consumer law gives better cancellation rights than the IELTS terms, the IELTS terms say the local law applies.",
          "A transfer to a later date is usually the better choice if you still need the score. A refund leaves you competing for a new seat at the same time as everyone else who was cancelled.",
        ],
        links: [
          { label: "Cancelling or moving your IELTS booking yourself: the IDP India fee table", href: "/blog/how-to-book-ielts-test" },
        ],
      },
      {
        heading: "If your computer fails during the test",
        paragraphs: [
          "IELTS publishes no special rule for a single candidate whose screen freezes or whose headphones die partway through. What it does publish is a complaints procedure, and the timing in it decides how much can be done for you.",
        ],
        bullets: [
          "Tell the invigilator the moment it happens. Raise your hand, do not keep working on a frozen screen, and note the time and the section.",
          "Before you leave, ask for the problem to be written down, and get the name of the person who recorded it. Problems the centre recorded on the day are far easier to act on than ones reported a week later.",
          "If the centre could not fix it, file the formal complaint on the official IELTS complaints form, on the day if you can and in any case before your results are released. The complaints procedure says delay limits what can be investigated.",
          "IELTS says it acknowledges a referred complaint within five working days and gives a full reply within 20 working days.",
          "The same applies to Speaking: a broken video link, a noisy room or an interrupted interview is a test-day problem, and it should be reported before you leave, not after you see your band.",
        ],
        links: [
          { label: "What computer-delivered IELTS looks like on screen", href: "/blog/computer-delivered-ielts-guide" },
        ],
      },
      {
        heading: "One Skill Retake: what a cancellation does to the 60-day window",
        paragraphs: [
          "One Skill Retake has to be sat within 60 days of your original test, and the official terms say there are no exceptions. A cancellation is exactly the situation that rule does not cover. Caixin reported that some of the One Skill Retake sessions cancelled in China fell on the last day of a candidate's 60-day window. The published remedy offers those candidates a refund or a voucher valid until the end of December, and says nothing about whether the 60-day limit moves with them.",
          "Until IELTS or the British Council says otherwise, treat the 60-day window as fixed, and plan around it:",
        ],
        bullets: [
          "Book your retake early in the window, not at the end. A retake on day 20 survives one cancellation. A retake on day 59 does not.",
          "If your retake is cancelled, ask the centre in writing whether your new date or voucher still counts as a One Skill Retake. Get the answer in writing before you sit it.",
          "If the window closes, the fallback is a full test at the full fee. In India that is INR 19,000 against INR 12,650 for the retake.",
        ],
        links: [
          { label: "IELTS One Skill Retake: the rules and the 60-day deadline", href: "/blog/ielts-one-skill-retake-guide" },
        ],
      },
      {
        heading: "How to protect a deadline against a cancelled test",
        paragraphs: [
          "The candidates who suffered most in China were the ones testing a week before an application deadline. A cancellation costs you a date, and a date is the one thing you cannot buy back. The protection is buffer, not luck.",
        ],
        bullets: [
          "Count backwards from the deadline. Computer-delivered results usually arrive in 3 to 5 days, so a test two weeks before the deadline leaves room for one cancellation and a rebooking.",
          "In China, candidates with a deadline could switch to IDP, which kept testing and added seats. In India that option does not exist: IDP is the only IELTS provider, so your hedge is a different city or an earlier date, not a different organisation.",
          "If a cancellation does push you past a deadline, ask the university for a short extension, and attach the cancellation notice or the centre's explanatory letter. Admissions offices see this often, and an official letter usually settles it.",
          "Keep the cancellation email, the booking confirmation and any receipts. Every remedy in China, from refunds to travel costs, needed evidence.",
        ],
        links: [
          { label: "IELTS slot booking: how to find an earlier date", href: "/blog/ielts-exam-dates-slot-booking-2026" },
        ],
      },
      {
        heading: "What to do in the first 48 hours after a cancellation",
        bullets: [
          "Read the cancellation notice properly: which sessions, why, and what options it lists. Do not accept the first offer by reflex.",
          "Choose between refund and transfer on purpose. If you still need the score, a transfer usually gets you a seat sooner than a refund and a new booking.",
          "If you had a One Skill Retake booked, ask in writing whether your 60-day window is protected.",
          "Tell your university or visa adviser the same day, with the notice attached, if any deadline is close.",
          "Collect receipts for travel and accommodation if you made the journey, and claim if the centre offers it.",
          "Use the extra time. A cancelled test is unwelcome, but a week more of targeted practice before the new date is worth having.",
        ],
      },
      {
        heading: "When a result goes wrong after the test",
        paragraphs: [
          "Disruption is not always a cancelled day. In November 2025 IELTS apologised for a technical issue that affected some Listening and Reading results issued between August 2023 and September 2025. Most corrections went up, some went down, and some candidates' overall band moved by 0.5. IELTS sent revised results, told the receiving organisations, and offered refunds and free resits. It said more than 99% of tests in that period were unaffected.",
          "If you simply think a band is wrong, that is a different process: an Enquiry on Results, whose fee is refunded in full if any band changes.",
        ],
        links: [
          { label: "How an IELTS remark works, and when it is worth it", href: "/blog/ielts-results-trf-validity-remark" },
        ],
      },
      {
        heading: "Make the new date count",
        paragraphs: [
          "If your test moved, the extra days are preparation time. On IELTSVega you can sit full computer-delivered mock tests on real timing, get instant AI band scores on Writing and Speaking against all four official criteria, and drill the one skill holding your band down, so you walk into the rebooked test better prepared than you would have been for the original.",
        ],
      },
    ],
    faqs: [
      { q: "Can I cancel my own IELTS test and get a refund?", a: "Partly, if you cancel early enough. In India, IDP refunds the fee minus an administration charge of up to 25% when you cancel 15 or more days before the test, and refunds nothing inside 14 days. Illness and similar emergencies go through special consideration, with evidence. Other countries set their own terms, shown at booking. This is different from a cancellation by the centre, which always gives you a full refund or a free transfer." },
      { q: "What happens if my IELTS test is cancelled by the test centre?", a: "You choose between a full refund and a transfer to a future test date at no cost. That applies whether the cause was outside the centre's control, such as extreme weather or unrest, or a technical failure or venue problem. The centre should give you as much notice as possible." },
      { q: "Do I get a full refund if IELTS cancels my test?", a: "Yes, if you choose a refund rather than a transfer. The administration fee of up to 25% applies only when you cancel, not when the test centre does." },
      { q: "Will IELTS pay my travel costs if the test is cancelled?", a: "Not as a standard right. The IELTS terms promise a refund or a transfer, not travel costs. In October 2026 the British Council did reimburse reasonable travel and accommodation for candidates in mainland China, but that was part of a one-off package. Ask in writing with receipts, but do not count on it." },
      { q: "What should I do if my computer stops working during the IELTS test?", a: "Tell the invigilator immediately, note the time and section, and ask for the problem to be recorded before you leave the centre. If it is not resolved on the day, file a complaint on the official IELTS form before your results are released. IELTS acknowledges complaints within five working days and replies within 20." },
      { q: "Is the One Skill Retake 60-day window extended if my retake is cancelled?", a: "No rule says so. The terms state the retake must be sat within 60 days with no exceptions, and the British Council's October 2026 remedy in China did not address the window. Ask the centre in writing whether your new date still counts as a One Skill Retake, and book retakes early in the window so one cancellation does not end it." },
      { q: "Why was IELTS cancelled in China in October 2026?", a: "The British Council cancelled computer-delivered sessions across the Chinese mainland from 10 to 13 October 2026 after a technical failure it said may have affected test security. Testing resumed on 14 October, with free make-up sessions on 19 and 20 October, refunds, vouchers valid to the end of December, and travel reimbursement. IDP's tests were not affected." },
      { q: "Can I switch from the British Council to IDP if my test is cancelled?", a: "Where both run IELTS, yes, by booking a new test with IDP, as many candidates in China did in October 2026. In India it is not an option: IDP has been the only IELTS provider since 2021, so the hedge there is a different city or an earlier date." },
    ],
  },
  /**
   * Timely policy post (13 Oct 2026) — SEVP broadcast messages 2608-01 (12 Aug
   * 2026) and 2608-02 (24 Aug 2026) narrowing when DSOs may authorise CPT, and
   * the lawsuit AAU v. DHS filed 5 Oct 2026 in the District of Massachusetts,
   * with a motion for a preliminary injunction and stay.
   * GUIDANCE, NOT A NEW RULE: the CPT regulation is unchanged; the broadcasts
   * say they are not a rule or final action.
   *
   * Updated 7 Dec 2026 (news/drafts/2026-11-19-us-cpt-restrictions-lawsuit-
   * 2026-update.md): on 17 Nov 2026 Judge Kobick granted a stay (5 U.S.C. 705)
   * and a preliminary injunction (ECF 36, read in full from the aau.edu PDF on
   * 7 Dec). Order para 1: both broadcasts STAYED, may not be enforced or
   * applied pending judicial review (nationwide, per the opinion). Para 2: DHS
   * ENJOINED from carrying out the broadcasts' reading of 8 CFR
   * 214.2(f)(10)(i) as to the plaintiffs and their members, incl. members'
   * employees and students, prospectively and for past approvals. The court
   * REFUSED to order rescission of adverse actions or notice to every school.
   * Preliminary; no appeal on the docket (last filing 17 Nov) as of 7 Dec.
   */
  {
    slug: "us-cpt-restrictions-lawsuit-2026",
    seoTitle: "CPT 2026: Court Pauses ICE Limits. Is CPT Back?",
    title: "Can F-1 students do CPT again? The 2026 ICE limits and the court ruling",
    excerpt:
      "A court has paused ICE's 2026 CPT restrictions. What it means for elective internships, Day 1 CPT and offers you already lost, and what is still uncertain.",
    category: "Requirements",
    date: "October 2026",
    publishedAt: "2026-10-13",
    updatedAt: "2026-12-07",
    readMins: 9,
    keywords: [
      "cpt lawsuit ruling",
      "court blocks cpt restrictions",
      "is cpt allowed again",
      "cpt new rules 2026",
      "is cpt banned 2026",
      "is day 1 cpt banned",
      "cpt lawsuit",
      "why is cpt being paused",
      "cpt elective internship f1",
      "sevp cpt guidance august 2026",
      "universities pause cpt",
      "cpt vs opt 2026",
      "f1 internship rules 2026",
      "ielts score for us student visa",
    ],
    sections: [
      { paragraphs: [
        "Short answer: yes, for now more internships can qualify again, but only your school can authorise CPT and many will move carefully. On 17 November 2026 a federal judge in Massachusetts paused the August 2026 ICE guidance that said Curricular Practical Training is allowed only when the training is required for every student in a program. That pause brings back, for the time being, the older reading under which an elective internship taken for credit could count.",
        "It is a preliminary ruling, not the end of the case, and the government can appeal. This post covers what ICE said in August, what the court did, who the ruling protects, what it means for Day 1 CPT and for offers you already lost, and what to ask a university before you accept one.",
      ] },
      { heading: "What ICE told universities in August", paragraphs: [
        "The Student and Exchange Visitor Program (SEVP), part of Immigration and Customs Enforcement, sent two broadcast messages to designated school officials (DSOs), the staff who approve CPT. The first, on 12 August 2026 (BCM 2608-01), said SEVP was seeing CPT approvals that did not meet the regulation and would scrutinise them more closely. It told DSOs to approve CPT only where a degree could not be completed without it and where the work is required for all students in that degree.",
        "The second, on 24 August 2026 (BCM 2608-02), answered follow-up questions. An optional elective does not count. If a program treats practical training as integral, every student in it, American students included, must do that training. CPT must be with an employer that has a cooperative agreement with the school. Both messages warned that wrong approvals could cost a school its permission to enrol international students and expose individual DSOs to penalties.",
      ] },
      { heading: "Is this a new rule?", paragraphs: [
        "No. The CPT regulation has not been amended, and both broadcasts state that they are not a rule or a final agency action. What changed is how strictly ICE says the existing words must be read, and the warning attached to it. Universities have responded by applying the strict reading, because the risk of getting it wrong falls on the institution.",
        "That is why the lawsuit mattered. On 17 November 2026 the court found the universities were likely to win on one point in particular: ICE had dropped its long-standing practice of treating elective for-credit training as CPT without admitting the change, explaining it or weighing the harm to schools and students that relied on the old practice. Under the Administrative Procedure Act that was enough to pause the guidance while the case goes on.",
      ] },
      { heading: "CPT before and after the August guidance", paragraphs: [
        "The table compares how many schools handled CPT before August with what the broadcasts required. Since 17 November the broadcasts cannot be enforced, so the left-hand column is closer to what is allowed now. Individual schools always had their own policies, so check yours.",
      ], table: {
        caption: "Based on SEVP broadcast messages 2608-01 (12 Aug 2026) and 2608-02 (24 Aug 2026) on ice.gov. Guidance paused by the District of Massachusetts on 17 November 2026. Your DSO's current policy is what counts. Confirm with them before accepting any offer.",
        headers: ["Situation", "Common practice before Aug 2026", "What the August guidance required (paused 17 Nov 2026)"],
        rows: [
          ["Internship as an optional elective for credit", "Often approved as CPT", "Does not qualify: optional training is not integral"],
          ["Internship required for every student in the program", "Approved", "Still qualifies"],
          ["Program where only international students do the internship", "Sometimes approved", "Does not qualify: required for all students, regardless of citizenship"],
          ["Employer without a cooperative agreement with the school", "Varied by school", "Should not be approved"],
          ["CPT in the first term (\"Day 1 CPT\")", "Offered by some programs", "Not banned as such, but must meet the same required-for-all test"],
          ["OPT (after or during study)", "Separate from CPT", "Unchanged by this guidance. A fee is proposed separately"],
        ],
      } },
      { heading: "Why universities paused CPT, and whether they will restart", paragraphs: [
        "Because the penalty for a wrong approval lands on the school. SEVP warned that improper CPT could cost an institution its certification to enrol international students, which would affect every international student on campus, not just the ones on internships. Faced with that, many offices chose to stop approving anything that might not meet the strict reading until they had reviewed each program.",
        "The pauses are written in similar terms. The University of Utah's international office said on 3 September 2026 that it would issue no new optional CPT until its review is complete. Iowa State's office paused new CPT for work that is not required for all students, regardless of citizenship, and said previously approved CPT stays valid until its current end date. Press reports also name Harvard, MIT, Boston University, Tufts, Penn and several University of California campuses among schools that paused or narrowed CPT.",
        "After the ruling, expect schools to restart at different speeds. Some will resume approving elective CPT quickly. Others will wait to see whether the government appeals. Your international office's own notice is the answer for your school.",
      ] },
      { heading: "The lawsuit", paragraphs: [
        "The Association of American Universities, the Presidents' Alliance on Higher Education and Immigration, NAFSA and the Association of Independent Colleges and Universities in Massachusetts filed the case on 5 October 2026 in the federal district court in Massachusetts, against ICE, the Department of Homeland Security and the Department of Justice. With the complaint they asked the court for a preliminary injunction and a stay, which would pause the August guidance while the case is decided.",
        "They argued that the broadcasts reversed about 35 years of practice without explanation or public comment. The court heard the motion on 6 November 2026, and on 17 November Judge Julia E. Kobick granted it. Her order does two things. It stays both August broadcasts, so they cannot be enforced or applied anywhere while the case continues. It also bars DHS from applying the broadcasts' reading of the CPT regulation to the four groups that sued and their members, including member schools' students, both for new approvals and for approvals given before August.",
        "The judge refused two other requests: an order making DHS undo actions already taken, and an order making it notify every certified school. It is preliminary relief, so the court has not decided the case in full. As of 7 December 2026 no appeal had been filed on the court docket.",
      ] },
      { heading: "If you already have CPT or an internship offer", paragraphs: [
        "Authorisations that were approved and never withdrawn stay valid as before. If your CPT was refused, withdrawn or allowed to expire under the August guidance, the ruling does not bring it back on its own, and the court specifically declined to order DHS to undo past actions. You need a fresh authorisation from your DSO, entered in SEVIS, before you start. If you lost an offer, ask the employer whether the start date can move, and ask your DSO in writing whether it will now review your program again.",
        "Do not start or continue work unless your CPT authorisation shows in SEVIS and on your I-20 for those exact dates and that employer. Working without it can break F-1 status, and that problem follows you into OPT, H-1B and any later visa.",
      ] },
      { heading: "How much CPT can you do, and does it cost you OPT?", paragraphs: [
        "The regulation sets no overall cap on CPT, and the August guidance did not add one. Part-time CPT, 20 hours a week or less, has no effect on OPT. Full-time CPT is the trap: if you build up 12 months or more of full-time CPT, you lose eligibility for post-completion OPT. Less than 12 months of full-time CPT does not reduce your OPT.",
        "CPT is also never mandatory for you as a student. It is a work authorisation your school grants when the training is part of your curriculum.",
      ] },
      { heading: "If you are choosing a US university for 2027", paragraphs: [
        "If paid work during your degree is part of your plan, ask each university two questions in writing before you accept. First, is practical training required for every student in this program, international and domestic? Second, has the school paused or narrowed CPT since August 2026? A program built around a required co-op or practicum is in a much stronger position than one that offers internships as an option.",
        "Be careful with programs sold mainly on Day 1 CPT. The ruling helps them for now, but it is preliminary, the government can appeal, and SEVP has said it is scrutinising schools that use CPT mainly for work. A program built around a required co-op or practicum is safe whichever way the case ends. Put this together with the proposed OPT fee before you commit: both affect how much work, and how much income, a US degree can lead to.",
      ] },
      { heading: "What this does NOT change: your English requirement", paragraphs: [
        "The CPT guidance is about work during study, not about admission or the F-1 visa. There is no single US visa-level IELTS score. Universities set their own minimums, usually 6.5 to 7.0 for graduate programs and around 6.0 to 6.5 for undergraduate, and your I-20 records whether you met them.",
        "If the US route looks less attractive because of CPT, the OPT fee proposal and the duration-of-status case, you may compare other countries, each with its own English rules. One score that clears the strictest requirement keeps every option open.",
      ], links: [
        { label: "Will you have to pay $70,000 for OPT? The proposed rule explained", href: "/blog/us-opt-fee-70000-proposed-rule-2026" },
        { label: "How long you can stay on an F-1 visa now the 4-year rule is struck down", href: "/blog/us-f1-duration-of-status-rule-blocked-2026" },
        { label: "IELTS vs TOEFL: which one US universities prefer", href: "/blog/ielts-vs-toefl" },
        { label: "IELTS band score calculator", href: "/ielts-band-score-calculator" },
      ] },
      { heading: "What to do now", bullets: [
        "Already on CPT: confirm with your DSO that your authorisation still stands, and do not work outside the dates and employer in SEVIS.",
        "Holding or chasing an internship offer: ask your DSO whether the school has resumed approving elective CPT since the 17 November ruling, and get the answer in writing.",
        "Choosing a university: ask whether practical training is required for every student in the program, and whether CPT was paused after August 2026 and has restarted.",
        "Treat Day 1 CPT programs with caution: the ruling is preliminary and can be appealed.",
        "Do not start work on the strength of news about the ruling. Start only when your CPT shows in SEVIS and on your I-20 for that employer and those dates.",
        "Keep full-time CPT under 12 months in total if you want to keep OPT.",
        "Do not pay an agent or employer who promises CPT \"regardless\" of the new guidance. Only your DSO can authorise it.",
        "Finish your English test early. It is the one part of the plan no US rule change has touched.",
      ] },
      { heading: "Sources", paragraphs: ["Checked on 7 December 2026. The case is ongoing, so check the date at the top of this post."], links: [
        { label: "Memorandum and order on the motion for a preliminary injunction, AAU v. DHS, D. Mass. No. 1:26-cv-14520 (17 November 2026)", href: "https://www.aau.edu/uploads/files/general/District-Judge-Julia-E-Kobick-Memorandum-and-Order-on-Plaintiffs-Motion-for-a-Preliminary-Injuntion-11-17.pdf" },
        { label: "CourtListener: district court docket, AAU v. DHS", href: "https://www.courtlistener.com/docket/74919449/association-of-american-universities-v-us-department-of-homeland-security/" },
        { label: "ICE SEVP broadcast message 2608-01 (12 August 2026)", href: "https://www.ice.gov/doclib/sevis/pdf/bcm260801.pdf" },
        { label: "ICE SEVP broadcast message 2608-02 (24 August 2026)", href: "https://www.ice.gov/doclib/sevis/pdf/bcm_260802.pdf" },
      ] },
    ],
    faqs: [
      { q: "Is CPT banned in 2026?", a: "No. CPT still exists and the regulation never changed. ICE guidance from August 2026 narrowed it to training required for every student in a program, but a federal court paused that guidance on 17 November 2026." },
      { q: "Has a court blocked the new CPT guidance?", a: "Yes, for now. On 17 November 2026 Judge Julia E. Kobick in the District of Massachusetts stayed the two August 2026 SEVP broadcasts and granted a preliminary injunction protecting the university groups that sued and their members. It is a preliminary ruling and the government can appeal." },
      { q: "Does the court ruling restore CPT I was refused?", a: "No, not automatically. The ruling does not authorise anyone to work, and the court declined to order DHS to undo past actions. If your CPT was refused, withdrawn or expired under the August guidance, you need a new authorisation from your DSO in SEVIS before you start." },
      { q: "Why did universities pause CPT?", a: "SEVP warned in August 2026 that wrongly approved CPT could cost a school its certification to enrol international students. Many universities paused new CPT approvals to check which programs met the stricter test. Since the 17 November ruling, schools are deciding when to restart." },
      { q: "Is Day 1 CPT banned?", a: "No rule bans CPT in the first term, and the 17 November 2026 ruling paused the stricter August test. Day 1 programs still face SEVP scrutiny, and the ruling could be appealed, so check with the school before relying on one." },
      { q: "Can I do CPT for an elective internship?", a: "Possibly again. The 17 November 2026 ruling paused the guidance that excluded elective internships, so a school may authorise CPT for credit-bearing training that is part of your curriculum even if it is not required of everyone. Your DSO still decides, and some schools may wait to see if the government appeals." },
      { q: "How much CPT can an F-1 student do?", a: "There is no overall limit. Part-time CPT (20 hours a week or less) does not affect OPT, but 12 months or more of full-time CPT makes you ineligible for post-completion OPT." },
      { q: "Does the CPT guidance affect OPT?", a: "No. OPT is separate and unchanged by this guidance. A separate DHS proposal of 8 October 2026 would add a fee for OPT, but it is not law and does not cover CPT." },
      { q: "Has the IELTS score for US universities changed because of this?", a: "No. The guidance is about work during study. Universities still set their own English minimums, usually IELTS 6.5 to 7.0 for graduate programs, and the F-1 visa rules on English are unchanged." },
    ],
  },
  /**
   * Timely policy post (12 Oct 2026) — DOL suspension of eight employers from
   * PERM, announced 8 Oct 2026 by VP Vance and Labor Secretary Sonderling at a
   * White House press conference. As of 10 Oct DOL had published no written
   * notice, Federal Register entry or guidance (Boundless, i-9intelligence);
   * every detail here is "as announced / as reported". No end date given.
   * H-1B $100k fee: proclamation of 18 Sep 2026 extends it to 21 Sep 2027;
   * vacated by D. Mass. 8 Jun 2026, stay denied by 1st Cir. 24 Jul 2026, not
   * collected (Yale OISS). Destination thresholds: canada.ca (GT only, CLB 7,
   * 2-year validity), gov.uk (B2, £41,700), British Council (UKVI 5.5 each),
   * Home Affairs via ielts-score-for-australia-pr; 482 "5 in each" is from
   * IDP/agents only. Update on a DOL notice, an end date, or litigation.
   */
  {
    slug: "us-green-card-freeze-perm-infosys-tcs-2026",
    seoTitle: "US Green Card Freeze 2026: Is H-1B Banned for Indians?",
    title: "US green card freeze on Infosys, TCS and Microsoft: is H-1B banned?",
    excerpt:
      "No, H-1B is not banned. The US froze green card filings at 8 firms on 8 Oct 2026. Who it affects, and the IELTS scores for Canada, the UK and Australia.",
    category: "Requirements",
    date: "October 2026",
    publishedAt: "2026-10-12",
    readMins: 7,
    keywords: [
      "us green card freeze infosys tcs",
      "perm suspension 2026",
      "is h1b banned for indians",
      "h1b news october 2026",
      "green card suspension wipro hcl cognizant",
      "h1b $100000 fee court",
      "ielts score for canada pr",
      "ielts for uk skilled worker visa",
      "ielts score for australia pr",
      "ielts general training or academic for pr",
    ],
    sections: [
      { paragraphs: [
        "Short answer: no, the US has not banned H-1B visas for Indians. On 8 October 2026 the US Department of Labor suspended eight employers, Microsoft, Adobe, Infosys, TCS, Wipro, HCL, Cognizant and Capgemini, from PERM, the labor certification that is the first step of most employer-sponsored green cards. That freezes green card sponsorship at those eight companies. It does not cancel anyone's H-1B, and it does not stop other employers sponsoring green cards.",
        "It still matters, because for many Indian engineers at these firms the green card was the long-term plan. This post sets out what was announced, who it touches, where the separate $100,000 H-1B fee stands, and, for anyone now weighing Canada, the UK or Australia instead, the exact IELTS scores each of those routes asks for.",
      ] },
      { heading: "What was announced on 8 October", paragraphs: [
        "Vice President JD Vance and Labor Secretary Keith Sonderling announced the suspension at a White House press conference. As reported, the Department of Labor will not accept new PERM applications from the eight employers and will not process applications they have already filed.",
        "Officials gave two different reasons. For Microsoft and Adobe, Sonderling cited multiple active federal investigations. For the six IT services firms, the stated reason was volume: officials said the eight companies had obtained more than 100,000 permanent labor certifications since 2009.",
        "One caution about everything that follows. As of 10 October, the Department of Labor had not published a written notice, a Federal Register entry or any guidance on the suspension. The details come from the press conference and from immigration lawyers reading it. They may be refined once something is in writing.",
      ] },
      { heading: "Who is affected, and who is not", paragraphs: [
        "The suspension is narrow. It targets one step, PERM, at eight named employers.",
      ], table: {
        caption: "As announced on 8 October 2026 and reported by immigration law firms. No written DOL guidance had been published as of 10 October 2026. Confirm your own case with an immigration attorney.",
        headers: ["Situation", "Affected?", "What we know"],
        rows: [
          ["New PERM filed by one of the eight employers", "Yes", "Not being accepted"],
          ["PERM already filed and pending at one of the eight", "Yes", "Reported to be on hold, not rejected"],
          ["PERM already certified, or I-140 filed or approved", "Unclear", "Officials did not address it"],
          ["Your current H-1B status and job", "No", "H-1B was not part of the announcement"],
          ["PERM filed by any other employer", "No", "Normal rules still apply"],
          ["Students on F-1 or OPT", "No", "Not part of this action"],
        ],
      } },
      { heading: "Is H-1B banned? Where the $100,000 fee stands", paragraphs: [
        "No. H-1B is open, and there is no nationality-based restriction on it. The confusion comes from two separate actions landing within three weeks of each other.",
        "On 18 September 2026 the President extended the $100,000 payment on certain new H-1B petitions for people outside the US until 21 September 2027. That fee is not being collected. A federal court in Massachusetts struck down the policy that implemented it on 8 June 2026, and on 24 July 2026 the First Circuit refused the government's request to pause that ruling during its appeal. USCIS says it will collect the fee if the court order is lifted, so watch the appeal.",
        "The same day, the White House also ordered closer review of H-1B filings across agencies, including attention to employers who have laid off US workers. That changes how petitions are scrutinised. It does not stop them.",
      ], links: [
        { label: "The proposed $70,000 OPT fee for F-1 students", href: "/blog/us-opt-fee-70000-proposed-rule-2026" },
      ] },
      { heading: "If you are on H-1B at one of these eight companies", paragraphs: [
        "Your status and your job are not touched by this announcement. What is at risk is the time it takes to get a green card, and that has a knock-on effect if you are close to the six-year H-1B limit, because extensions beyond six years depend on a PERM or I-140 having been filed at least a year earlier, or on an approved I-140.",
      ], bullets: [
        "Find out exactly where your case is: not yet filed, PERM pending, PERM certified, or I-140 approved. The answer decides how exposed you are.",
        "If your I-140 is already approved, lawyers note that you generally keep its priority date if you change employer.",
        "A new employer can sponsor you from scratch with its own PERM. Its labor market test starts from the beginning, so this is a reset, not a transfer.",
        "Speak to an immigration attorney before you resign, travel or move. This post explains the announcement; it cannot assess your case.",
      ] },
      { heading: "Why people are looking at Canada, the UK and Australia", paragraphs: [
        "For some engineers this is the moment to keep a second option open. Unlike US employer sponsorship, the main Canadian, UK and Australian skilled routes all ask for an English test, and IELTS is accepted by all of them. The scores below are the ones that decide whether you qualify.",
      ], table: {
        caption: "Checked on 12 October 2026 against canada.ca, gov.uk, the British Council and the Department of Home Affairs. The 482 figure is reported by IDP and migration agents. Confirm on the official site before you book a test or lodge anything.",
        headers: ["Route", "Job offer needed?", "Which IELTS", "Minimum score", "Competitive score"],
        rows: [
          ["Canada Express Entry (Federal Skilled Worker)", "No", "General Training only", "CLB 7: 6.0 in each skill", "CLB 9: L 8.0, R 7.0, W 7.0, S 7.0"],
          ["UK Skilled Worker visa", "Yes, from a licensed sponsor", "IELTS for UKVI, at a test centre", "B2: 5.5 in each skill", "No points for higher scores"],
          ["Australia skilled PR (189, 190, 491)", "No for 189", "Academic or General Training", "6.0 in each skill", "7.0 each = 10 points, 8.0 each = 20 points"],
          ["Australia Skills in Demand (482)", "Yes, employer-sponsored", "Academic or General Training", "5.0 in each skill (tests from 13 Sep 2025)", "No points for higher scores"],
        ],
      } },
      { heading: "Canada Express Entry: the points route", paragraphs: [
        "Canada takes General Training only. Academic results are not accepted for Express Entry, and results must be under two years old both when you create your profile and when you apply for permanent residence. CELPIP-General and PTE Core are the alternatives in English.",
        "The Federal Skilled Worker Program needs CLB 7, which is 6.0 in every skill, and 67 points on its own selection grid. That makes you eligible, not invited. Invitations go by CRS score, and CLB 9 is where the language points and the skill transferability bonuses for education and work experience really open up. For an experienced engineer, the step from CLB 7 to CLB 9 is often the largest single gain available.",
      ], links: [
        { label: "IELTS score for Canada PR: the full CLB chart and CRS points", href: "/blog/ielts-score-for-canada-express-entry" },
      ] },
      { heading: "UK Skilled Worker: the job-offer route", paragraphs: [
        "The UK route starts with a job offer from a Home Office licensed sponsor, paid at least £41,700 a year or the going rate for the role, whichever is higher. Since 8 January 2026, first-time applicants need English at B2. On IELTS for UKVI that is 5.5 in each of the four skills, not an overall average.",
        "The test must be IELTS for UKVI taken at an approved centre. A standard IELTS result, or IELTS Online, does not count for a UK visa, however good the score. Some people are exempt, including holders of a degree taught in English that Ecctis confirms is equivalent to a UK bachelor's or higher.",
      ], links: [
        { label: "IELTS for UKVI vs IELTS Academic: which one you need", href: "/blog/ielts-ukvi-vs-ielts-academic" },
      ] },
      { heading: "Australia: points PR or an employer visa", paragraphs: [
        "Australia's points-tested skilled visas need Competent English, 6.0 in each skill, just to be eligible. Proficient English, 7.0 in each, adds 10 points and Superior English, 8.0 in each, adds 20, which is often the difference between an invitation and a long wait. Your level is set by your lowest skill, not your overall band.",
        "Academic and General Training have the same thresholds for Australian visas. The test must be taken at a centre: at-home and online tests are not accepted for Australian visas.",
      ], links: [
        { label: "IELTS score for Australia PR: what each band is worth in points", href: "/blog/ielts-score-for-australia-pr" },
      ] },
      { heading: "What to do this week", bullets: [
        "Do not panic-resign. Your H-1B is unaffected by this announcement, and a gap in employment creates problems of its own.",
        "Get your case stage in writing from your employer's immigration team, then take it to your own attorney.",
        "If you want a second option, pick one country, not three. Each needs different paperwork, and Canada's General Training requirement differs from the UK's UKVI requirement.",
        "Take a diagnostic before booking. Canada's CLB 9 asks for 8.0 in Listening, which surprises many strong speakers. Know your weakest skill before you pay for a test.",
        "Watch for a written DOL notice and for the First Circuit ruling on the $100,000 fee. Either could change the picture, and we will update this post when they do.",
      ] },
      { heading: "Practise for the score your route needs", paragraphs: [
        "Each of these routes turns on a specific number in a specific skill. On IELTSVega you can sit full General Training and Academic practice tests, drill Listening by question type, and get instant AI band scores on Writing and Speaking, so you know which skill stands between you and CLB 9, B2 or Proficient English before you book the real test.",
      ], links: [
        { label: "IELTS Academic vs General Training: which one to take", href: "/blog/ielts-academic-vs-general-training" },
      ] },
    ],
    faqs: [
      { q: "Has the US stopped H-1B visas for Indians?", a: "No. The 8 October 2026 action suspended eight employers from PERM, the first step of an employer-sponsored green card. It did not cancel H-1B visas, and there is no H-1B restriction based on nationality. The separate $100,000 H-1B fee has been extended to September 2027 but is blocked by a court and is not being collected." },
      { q: "Which companies are suspended from the US green card process?", a: "Microsoft, Adobe, Infosys, Tata Consultancy Services, Wipro, HCL, Cognizant and Capgemini. The Department of Labor will not accept new PERM applications from them, and pending ones are reported to be on hold. Other employers are not affected." },
      { q: "What happens to my pending green card at Infosys or TCS?", a: "A pending PERM is reported to be on hold, not rejected. Officials did not say how certified PERMs or approved I-140s are treated, and no written guidance had been published as of 10 October 2026. Check your case stage with your employer and speak to an immigration attorney before making any move." },
      { q: "How long will the PERM suspension last?", a: "No end date or path to reinstatement has been announced. Until the Department of Labor publishes a written notice, the duration is unknown." },
      { q: "Do I need IELTS for an H-1B or a US green card?", a: "No. Neither H-1B nor employer-sponsored green cards require an English test. You need IELTS if you are applying through Canada's Express Entry, the UK Skilled Worker visa or Australia's skilled visas." },
      { q: "Which IELTS do I need for Canada PR, and which for a UK work visa?", a: "Canada Express Entry accepts IELTS General Training only, with CLB 7 (6.0 in each skill) as the minimum. A UK Skilled Worker visa needs IELTS for UKVI taken at an approved centre, with 5.5 in each skill for B2. Australia accepts Academic or General Training with the same thresholds." },
    ],
  },
  /**
   * Timely policy post (8 Oct 2026) — DHS/ICE notice of proposed rulemaking
   * "Optional Practical Training Fees" (FR Doc 2026-20660, Docket
   * ICEB-2026-0100, RIN 1653-AB01), published in the Federal Register 8 Oct
   * 2026. PROPOSED ONLY: comments close 9 Nov 2026, no final rule, no
   * effective date. A final rule would take effect 60 days after publication
   * and apply to DSO recommendations dated on or after that date. Update on
   * the final rule, any change to the amounts, or litigation.
   */
  {
    slug: "us-opt-fee-70000-proposed-rule-2026",
    seoTitle: "$70,000 OPT Fee: Who Pays, and Does It Apply to You?",
    title: "Will you have to pay $70,000 for OPT? The proposed US rule explained",
    excerpt:
      "DHS has proposed a $70,000 fee for OPT and $30,000 for STEM OPT. It is not law yet. Who would pay, who is exempt, and what 2027 starters should do now.",
    category: "Requirements",
    date: "October 2026",
    publishedAt: "2026-10-08",
    readMins: 7,
    keywords: [
      "opt fee 2026",
      "$70,000 opt fee",
      "who pays the opt fee",
      "opt fee proposed rule",
      "stem opt fee $30,000",
      "is the opt fee final",
      "opt fee already on opt",
      "opt fee master's 2027",
      "pre-completion opt fee",
      "f1 opt new rules 2026",
      "ielts score for us student visa",
    ],
    sections: [
      { paragraphs: [
        "Short answer: not yet, and maybe never. On 8 October 2026 the US Department of Homeland Security proposed that universities pay $70,000 the first time they recommend an F-1 student for Optional Practical Training (OPT), and $30,000 for each later period, including the STEM OPT extension. It is a proposal open for public comment, not a rule. Nobody pays anything today.",
        "The school, not the student, would be the one billed. DHS says openly, though, that schools may pass the cost on to students or employers, so in practice it could land on you. This post covers what the proposal says, who it would and would not catch, when it could realistically start, and what to do if you are planning a US degree.",
      ] },
      { heading: "What DHS proposed", paragraphs: [
        "The proposal is a notice of proposed rulemaking from Immigration and Customs Enforcement, part of DHS, published in the Federal Register on 8 October 2026 (document 2026-20660, docket ICEB-2026-0100). It would add an OPT fee to the federal regulations that govern F-1 students.",
        "DHS gives two reasons: fighting OPT fraud, citing investigations into employers that did not exist or had no staff on site, and protecting US workers. It set the first fee at a level it describes as comparable to the H-1B fee, so that OPT is not used as a cheaper route around it. DHS also states that without these fees it may shut the OPT program down entirely. That is a statement of position in the proposal, not a separate plan with a date.",
      ] },
      { heading: "How much, and for which kind of OPT", paragraphs: [
        "The fee is charged when your school's designated school official (DSO) recommends you for OPT, not when you change employer. It applies per student, not per job.",
      ], table: {
        caption: "Fees in the DHS proposed rule of 8 October 2026 (Federal Register 2026-20660). Proposed only. None of these fees is charged today. Check federalregister.gov and your school's international office before acting.",
        headers: ["Situation", "Fee the school would pay", "Notes"],
        rows: [
          ["First OPT recommendation of any kind", "$70,000", "One-time, per student. Pre-completion counts as your first OPT"],
          ["STEM OPT 24-month extension", "$30,000", "Charged as a subsequent OPT"],
          ["Post-completion OPT after pre-completion OPT", "$30,000", "So pre plus post would total $100,000, against $70,000 for post-completion only"],
          ["OPT at a second degree level (e.g. master's after a US bachelor's)", "$30,000 as proposed", "DHS is also considering charging $70,000 again at each new level, and has asked for comments on it"],
          ["Curricular Practical Training (CPT)", "No fee", "Not covered by this proposal. DHS says it is watching CPT"],
          ["Already on approved OPT, or recommended before the effective date", "No fee", "But a new OPT request made after the effective date would be charged"],
        ],
      } },
      { heading: "Who would pay", paragraphs: [
        "Your university pays DHS, before the DSO can enter the OPT recommendation in SEVIS. If the school has not paid, the DSO cannot recommend you and USCIS may not approve your work permit (the EAD). Your own I-765 application and its USCIS fee stay as they are.",
        "The proposal places no limit on where the school finds the money. DHS says schools may charge it to the F-1 student, spread it across all students, or ask employers to cover it. It also expects schools to become more selective and to recommend fewer students. So the realistic outcomes range from a university absorbing the fee for strong STEM candidates, to a university passing the full amount on, to a university not recommending a student at all.",
        "A refund is possible only if you never receive the OPT work permit. SEVP decides case by case, the decision cannot be appealed, and once the EAD is issued the fee is not refunded under any circumstances.",
      ] },
      { heading: "Is it law? When could it start?", paragraphs: [
        "No. As of 8 October 2026 this is a proposal. The process from here: public comments close on 9 November 2026, then DHS must consider the comments and publish a final rule, which may differ from the proposal or never appear. A final rule would take effect 60 days after it is published, and the fee would apply to OPT recommendations dated on or after that day.",
        "No date has been given for a final rule. Counting only the minimum steps, comment period plus 60 days, the earliest the fee could bite is early 2027, and only if DHS finalises quickly. Large, contested rules usually take longer, and universities, which would pay the fee directly, are well placed to challenge a final rule in court. A court challenge is not guaranteed to happen or to succeed, so plan as though it might apply.",
      ] },
      { heading: "If you are already on OPT or about to apply", paragraphs: [
        "If you already hold an OPT work permit, or your DSO's recommendation is dated before a final rule takes effect, the fee would not apply to that OPT period. Under the proposal, your school would not have to pay for OPT that is already approved or already recommended.",
        "The catch is the next step. If you are on post-completion OPT now and later apply for the STEM OPT extension after the rule takes effect, that extension is a new recommendation, and as proposed your school would owe $30,000 for it. If that applies to you, ask your international office how it would handle it. Nothing has to be decided while the rule is only proposed.",
      ] },
      { heading: "If you start a US degree in 2027", paragraphs: [
        "This is the group with most at stake. A master's that starts in fall 2027 usually ends in 2029, so if a final rule is adopted, it would almost certainly be in force by the time your OPT is recommended. Before you accept an offer, ask the university in writing whether it would pay the fee, pass it on, or limit OPT recommendations.",
        "Two details in the proposal matter for planning. First, taking pre-completion OPT during your degree would make your post-completion OPT a \"subsequent\" period, adding $30,000 on top of $70,000. Second, if you plan a US bachelor's and then a US master's, DHS is weighing whether to charge the full $70,000 again at the second level. The final rule will settle both. Until then, treat OPT as a cost to budget for, not a free right after graduation.",
      ] },
      { heading: "What happens next", paragraphs: [
        "Anyone can comment on the proposal at regulations.gov by searching for docket ICEB-2026-0100. Comments close on 9 November 2026, as shown on the Federal Register page for document 2026-20660. DHS must consider the comments before it publishes a final rule. Comments that include data, such as what OPT meant for your career or your university's numbers, carry more weight than opinions.",
        "We will update this post when a final rule is published, if the amounts change, or if a court acts. Check the date at the top before relying on it.",
      ] },
      { heading: "What this does NOT change: your English requirement", paragraphs: [
        "The proposal is about work after study, not about getting in. It does not change the F-1 visa, university admission or English testing. The US has no single visa-level IELTS score. Your university sets its own minimum, usually 6.5 to 7.0 for graduate programs and around 6.0 to 6.5 for undergraduate, and your I-20 records whether you met it.",
        "Where it may change your plans is the choice of country. If US post-study work becomes expensive, some applicants will compare other countries' post-study work routes, each with its own English requirement. The UK Graduate Route, for example, is due to fall from two years to 18 months for applications made from 1 January 2027, although the UK Budget of 28 October 2026 announced that graduates of some universities will keep two years. Sitting one test that is accepted in all of them, and scoring high enough for the strictest, keeps your options open while the US rule is decided.",
      ], links: [
        { label: "IELTS vs TOEFL: which one US universities prefer", href: "/blog/ielts-vs-toefl" },
        { label: "IELTS vs PTE vs Duolingo: which test is accepted where", href: "/blog/ielts-vs-pte-vs-duolingo" },
        { label: "CPT in 2026: what ICE changed and what the lawsuit asks for", href: "/blog/us-cpt-restrictions-lawsuit-2026" },
        { label: "How long you can stay on an F-1 visa now the 4-year rule is struck down", href: "/blog/us-f1-duration-of-status-rule-blocked-2026" },
        { label: "The US green card freeze on Infosys, TCS and Microsoft, and what it means for H-1B", href: "/blog/us-green-card-freeze-perm-infosys-tcs-2026" },
        { label: "IELTS band score calculator", href: "/ielts-band-score-calculator" },
      ] },
      { heading: "What to do now", bullets: [
        "Already on OPT: carry on. Nothing is charged while the rule is a proposal, and approved OPT would not be charged if it is adopted.",
        "Planning STEM OPT after a final rule could be in force: ask your international office now whether it would pay the $30,000 or pass it on.",
        "Starting a US degree in 2027: ask each university in writing how it would handle the fee before you accept an offer, and include it in your budget.",
        "Think twice before taking pre-completion OPT if a final rule might apply to you, because as proposed it turns your post-completion OPT into a second, charged period.",
        "Do not pay anyone who says they collect an \"OPT fee\". Under the proposal only your university pays DHS, and no fee exists yet.",
        "Settle your English score early. It is the one part of the plan no rule change will touch, and a higher band widens your choice of countries if the US becomes too costly.",
      ] },
    ],
    faqs: [
      { q: "Do international students have to pay the $70,000 OPT fee?", a: "Not directly, and not yet. Under the 8 October 2026 proposal the university pays DHS, but DHS says schools may pass the cost on to students or employers. No fee is charged today because the rule has not been finalised." },
      { q: "Is the OPT fee already law?", a: "No. It is a proposed rule published on 8 October 2026, with public comments open until 9 November 2026. DHS must publish a final rule before anything changes, and that would take effect 60 days after publication. No date has been given." },
      { q: "Does the fee apply to STEM OPT?", a: "Yes, as proposed. The STEM OPT 24-month extension counts as a subsequent OPT period, so the school would pay $30,000 for it, on top of the $70,000 paid for the student's first OPT." },
      { q: "If I did OPT after my bachelor's, would my master's OPT cost $70,000 again?", a: "As proposed, a later OPT recommendation costs $30,000. But DHS is also considering charging the full $70,000 again at each new degree level and has asked for public comment, so the final rule could go either way." },
      { q: "Does pre-completion OPT count as my first OPT?", a: "Yes. Under the proposal the first OPT recommendation of any kind triggers the $70,000 fee, so pre-completion followed by post-completion OPT would cost the school $100,000 in total, against $70,000 for post-completion only." },
      { q: "Has the IELTS score for US universities changed because of this?", a: "No. The proposal is only about work after study. Universities still set their own English minimums, usually IELTS 6.5 to 7.0 for graduate programs, and the F-1 visa itself is unchanged." },
    ],
  },
  /**
   * Timely policy post (24 Sep 2026) — DHS final rule ending "duration of
   * status" for F/J/I (Federal Register 2026-14439, 17 July 2026), due in force
   * 15 September 2026, BLOCKED by a nationwide preliminary injunction in the
   * District of Massachusetts on 14 September 2026. Updated 2 Oct 2026: notice
   * of appeal to the First Circuit filed 30 Sep 2026 (D. Mass. ECF 53, 1st Cir.
   * No. 26-2112).
   *
   * Updated 7 Dec 2026 (news/drafts/2026-11-19-us-f1-duration-of-status-rule-
   * blocked-2026-update.md): on 16 Nov 2026 Judge Saylor granted the
   * plaintiffs' summary judgment, denied DHS's, and VACATED the rule under
   * 5 U.S.C. 706 (ECF 73, final judgment ECF 74; read on the CourtListener
   * docket 7 Dec). Appealable within 60 days (to about 15 Jan 2027); no notice
   * of appeal on the docket as of its 23 Nov update and none reported by 7 Dec.
   * The "1st Cir. appeal held in abeyance" report (VisaVerge only) was NOT
   * confirmed, so it is not stated. Slug kept for its history and links.
   */
  {
    slug: "us-f1-duration-of-status-rule-blocked-2026",
    seoTitle: "F-1 4-Year Limit Struck Down: How Long Can You Stay?",
    title: "How long can you stay on an F-1 visa now the 4-year rule is struck down?",
    excerpt:
      "A US court has struck down the rule that would have capped F-1 stays at four years. What applies now, whether it can come back, and what to do.",
    category: "Requirements",
    date: "September 2026",
    publishedAt: "2026-09-24",
    updatedAt: "2026-12-07",
    readMins: 6,
    keywords: [
      "duration of status rule struck down",
      "duration of status rule vacated",
      "is the f1 4 year rule still in effect",
      "f1 visa new rules 2026",
      "duration of status rule blocked",
      "how long can you stay in the us on an f1 visa",
      "f1 4 year limit",
      "duration of status appeal",
      "f1 extension of stay i-539",
      "f1 grace period 60 days",
      "f1 transfer rules 2026",
      "ielts score for us student visa",
    ],
    sections: [
      { paragraphs: ["Short answer: as long as your program lasts and you keep your status, exactly as before. On 16 November 2026 a federal judge in Massachusetts struck down the Department of Homeland Security rule that would have capped F-1 admission at four years. This time the court did not just pause it. It vacated the whole rule, so duration of status remains the system for every F-1 and J-1 student.", "The government can still appeal, and DHS could try again with a new rule through fresh rulemaking. Neither had happened as of 7 December 2026. This post explains what the court decided, what it means for students already in the US and for 2027 starters, and what would have to happen for a four-year cap to return."] },
      { heading: "What the court did", paragraphs: ["In September the court blocked the rule the day before it was due to start, which kept it on hold while the case was argued. On 16 November 2026 Judge F. Dennis Saylor IV decided the case itself. He granted summary judgment to the coalition of higher-education groups that brought it, refused the government's request for judgment, and vacated the rule under the Administrative Procedure Act, the law that governs how federal agencies make regulations. The order calls the rule arbitrary, capricious and an abuse of discretion, and enters final judgment for the challengers.", "According to NAFSA's summary of the decision, the court found that DHS had not properly weighed costs against benefits, had not backed up its fraud and security reasons, had not looked at less burdensome options and had not answered significant public comments. Because the rule is vacated rather than paused for particular schools, it applies to no one."] },
      { heading: "Is the 4-year rule in force?", paragraphs: ["No. No part of it applies, and after the 16 November judgment it is no longer an enforceable rule. Students are admitted for duration of status, shown as \"D/S\" on the I-94. You can stay as long as you are enrolled, make normal progress and follow the terms of your status, plus the existing 60-day grace period after you finish.", "One thing to watch: the DHS Study in the States summary of the rule may still describe it without mentioning the court's decision. That page describes the rule as written, not what applies. Your school's international office is the best day-to-day source."] },
      { heading: "What the rule would have changed", paragraphs: ["The rule could only come back if an appeals court reverses the 16 November decision, or if DHS writes a new rule and puts it through a fresh public comment period. If either happened, these are the provisions to know. None of them apply today."], table: {
        caption: "Provisions of the DHS final rule published 17 July 2026 (Federal Register 2026-14439), vacated by the District of Massachusetts on 16 November 2026. Check your school's international office before acting on any of them.",
        headers: ["Issue", "Today (duration of status)", "Under the struck-down rule"],
        rows: [
          ["How long you are admitted", "For as long as you are enrolled and maintain status", "Until the program end date on your I-20, capped at four years"],
          ["Grace period after your program", "60 days", "30 days"],
          ["Needing more time", "Your school extends the I-20", "Updated I-20 plus Form I-539 filed with USCIS, with a fee and biometrics, or leave and re-enter"],
          ["Changing major or level (graduate students)", "Allowed with your school's approval", "Not allowed, except in limited circumstances"],
          ["Transferring university (graduate students)", "Allowed", "Not allowed, except in limited circumstances"],
          ["Transferring or changing major (undergraduates)", "Allowed", "Not in the first academic year"],
          ["English language programs", "No fixed overall limit", "24 months in total"],
        ],
      } },
      { heading: "If you are already in the US", paragraphs: ["Do nothing new. You do not need to file Form I-539 or request a fixed-date I-94. Keep your enrolment full-time, keep your I-20 current, and speak to your designated school official before changing program, school or level, as you always should."] },
      { heading: "If you start in spring or fall 2027", paragraphs: ["This group had the most at stake, and the ruling is good news for it. Unless the decision is reversed before you arrive, you will be admitted for duration of status like everyone before you, and as a graduate student you keep the normal ability to transfer or change program with your school's approval. An appeal takes months, and an appeals court would also have to agree to pause or reverse the ruling before anything changed at the border.", "If you already have an I-20 and a visa appointment, nothing about the appointment changes. The visa is the same F-1. The rule was about how long you are admitted at the border, not whether you get the visa."], links: [{ label: "The proposed $70,000 OPT fee and what it means for 2027 starters", href: "/blog/us-opt-fee-70000-proposed-rule-2026" }] },
      { heading: "What happens next", paragraphs: ["The government has 60 days from the 16 November judgment to appeal to the US Court of Appeals for the First Circuit, which runs to about mid-January 2027. As of 7 December 2026 no appeal of the judgment had been filed on the district court docket or reported. If the government does appeal, the ruling stays in place unless it also asks for a stay and a court grants one.", "The government had already appealed the September injunction (First Circuit case 26-2112). That appeal was about an order the final judgment has now replaced. Separately, DHS could propose a new version of the rule, which would need a fresh public comment period before it could take effect. We will update this post on any of these steps."] },
      { heading: "What this does NOT change: your English requirement", paragraphs: ["The court case was about how long you can stay, not how you qualify. Nothing in the rule or the ruling touches English testing. The US has no single visa-level IELTS score. Your university sets its own minimum, usually 6.5 to 7.0 for graduate programs and around 6.0 to 6.5 for undergraduate, and your I-20 records whether you have met it. The consular officer can still ask you questions in English at the interview.", "The struck-down rule would have capped English language programs at 24 months. That cap does not apply, but the practical point stands: if you plan an intensive English course before your degree, raising your IELTS band before you travel shortens the time you need in it, and may let you skip it altogether."], links: [
        { label: "IELTS vs TOEFL: which one US universities prefer", href: "/blog/ielts-vs-toefl" },
        { label: "Court pauses the 2026 CPT restrictions: can F-1 students do CPT again?", href: "/blog/us-cpt-restrictions-lawsuit-2026" },
        { label: "IELTS exam fee in the USA", href: "/blog/ielts-exam-fee-usa" },
        { label: "IELTS band score calculator", href: "/ielts-band-score-calculator" },
      ] },
      { heading: "What to do now", bullets: ["If you are in the US on F-1: carry on as normal and do not file anything because of this rule.", "If you start in 2027: plan on duration of status. An appeal ruling would be widely reported, so check with your international office before you travel only if you see one.", "If you are a PhD applicant with a program longer than four years, the struck-down rule no longer threatens your timeline. Keep your I-20 extended through your school as usual.", "Do not pay anyone to file an I-539 \"to be safe\". The rule that created that process has been struck down, so there is nothing to file.", "Get your English score settled early. It is the one part of the application that no court case will change, and a stronger band gives you more universities to choose from."] },
      { heading: "Sources", paragraphs: ["Checked on 7 December 2026. Court cases move quickly, so check the date at the top of this post."], links: [
        { label: "CourtListener: district court docket, Presidents' Alliance v. DHS (No. 1:26-cv-13799), memorandum and order and final judgment of 16 November 2026", href: "https://www.courtlistener.com/docket/74661796/presidents-alliance-on-higher-education-and-immigration-v-united-states/" },
        { label: "NAFSA: district court ruling preserves duration of status (16 November 2026)", href: "https://www.nafsa.org/district-court-ruling-preserves-DS" },
        { label: "Federal Register: DHS final rule ending duration of status (17 July 2026)", href: "https://www.federalregister.gov/documents/2026/07/17/2026-14439/establishing-a-fixed-time-period-of-admission-and-an-extension-of-stay-procedure-for-nonimmigrant" },
        { label: "Study in the States (DHS): quick facts on the final rule", href: "https://studyinthestates.dhs.gov/final-rule-establishing-a-fixed-time-period-of-admission-and-an-extension-of-stay-procedure-quick" },
      ] },
    ],
    faqs: [
      { q: "How long can you stay in the US on an F-1 visa?", a: "For as long as you are enrolled in your program and maintain your status, plus a 60-day grace period after you finish. This is called duration of status. A DHS rule that would have capped admission at four years was struck down by a federal court on 16 November 2026, so duration of status still applies." },
      { q: "Is the F-1 4-year limit in effect?", a: "No. It was due to start on 15 September 2026, was blocked by a federal court the day before, and on 16 November 2026 the same court vacated the whole rule. The government can appeal, but nothing changes unless an appeals court reverses or pauses the ruling." },
      { q: "Has the government appealed the duration of status ruling?", a: "Not the final ruling, as of 7 December 2026. The government appealed the September injunction to the First Circuit on 30 September 2026. It has 60 days from the 16 November judgment, to about mid-January 2027, to appeal that too. An appeal alone does not bring the rule back." },
      { q: "Can the 4-year F-1 rule come back?", a: "Only in two ways: an appeals court reverses the 16 November 2026 decision, or DHS writes a new rule and puts it through a fresh public comment period. Neither had happened as of 7 December 2026, and either would take months." },
      { q: "Do I need to file Form I-539 for an extension of stay?", a: "No. Form I-539 extensions were part of the rule the court struck down. Your school keeps extending your I-20 as it did before." },
      { q: "Is the F-1 grace period 60 or 30 days?", a: "It is 60 days. The rule would have cut it to 30 days for new admissions, but the court struck that rule down." },
      { q: "Can I transfer universities on an F-1 visa?", a: "Yes, under the normal transfer process with your current and new schools. The rule would have stopped most graduate students from transferring, but the court struck it down." },
      { q: "Has the IELTS score for a US student visa changed?", a: "No. There is no visa-level IELTS minimum for the F-1. Each university sets its own score, and neither the rule nor the court ruling changed any English test requirement." },
    ],
  },
  /**
   * Timely policy post (18 Sep 2026) — the dependants announcement of
   * 17 September 2026. High, sudden intent ("can I bring my wife on an
   * Australian student visa"), and nothing on the site answered it.
   *
   * Originally written as an ANNOUNCEMENT with no start date. It became law
   * on 2 October 2026 (see the 3 Oct note below).
   *
   * Revised 24 Sep 2026 (content-research/2026-09-24-australia-student-visa-
   * dependants.md): added the Temporary Graduate (485) half of the change,
   * which the speech states in so many words; stopped claiming research
   * master's is exempt, since only PhDs were named; added subsequent entrants,
   * South Asia, spouse work rights and a country comparison. The page-one
   * results for "can i bring my wife on australia student visa" were all
   * pre-announcement pages still saying yes.
   *
   * Updated 3 Oct 2026 (news/drafts/2026-10-03-australia-student-visa-
   * dependants-ban-2026-in-force.md): in force 2 Oct 2026 for applications
   * lodged on or after that day (F2026L01347, F2026L01348, F2026L01349).
   * ASEAN list read from reg 1222(5A) via the explanatory statement;
   * Timor-Leste counts as Pacific-regional. Subsequent entrants barred with
   * NO exemptions (Home Affairs family-members page). Still announced only:
   * the 485 family change, the 12-month provider-transfer bar and the July
   * 2027 transfer visa.
   *
   * Updated 7 Dec 2026 (news/drafts/2026-12-06-australia-student-visa-
   * dependants-ban-2026-onshore-charge.md): AUD 1,500 onshore application
   * charge, Migration Amendment (Onshore Application Charge and Other
   * Measures) Regulations 2026, F2026L01607, made 26 Nov, in force 28 Nov 2026
   * for applications lodged on/after. Covers Student (500/590) and 485, plus
   * family classes; not 482/186/189/190/491. Student exemptions: ASEAN,
   * ELICOS, non-award. Pacific scope worded differently in the ES and SoC, so
   * hedged. Per-person treatment of secondary applicants is not stated
   * plainly in the regulation; agents report the estimator charges each
   * person, so it is hedged too.
   */
  {
    slug: "australia-student-visa-dependants-ban-2026",
    seoTitle: "Australia Student Visa New Rules 2026: Spouse & Dependents",
    title: "Australia student visa 2026: can you still bring your spouse?",
    excerpt:
      "Since 2 October 2026 most students in Australia cannot bring a partner or children. Who is exempt, the new onshore rules, and why IELTS is unaffected.",
    category: "Requirements",
    date: "September 2026",
    publishedAt: "2026-09-18",
    updatedAt: "2026-12-07",
    readMins: 13,
    keywords: [
      "australia onshore application charge",
      "485 visa fee 2026",
      "australia student visa spouse",
      "australia student visa dependants",
      "australia student dependent visa new rules",
      "can i bring my wife on australia student visa",
      "australia student visa family ban 2026",
      "australia student visa new rules 2026",
      "australia student visa 500 dependent",
      "485 visa dependants 2026",
      "ielts score for australia student visa",
      "study in australia 2026",
    ],
    sections: [
      { paragraphs: ["Short answer: for most people, no, not any more. The change announced by Home Affairs and Immigration Minister Tony Burke on 17 September 2026 is now law. The Migration Amendment (Student Visa Reform) Regulations 2026 were made on 1 October and took effect on 2 October 2026. For any Student (subclass 500) visa application lodged on or after that day, your partner and dependent children, the secondary applicants in visa terms, can only be included if you fall into one of a few exempt groups.", "What counts is the date you apply, not the date you are granted. Applications lodged on or before 1 October 2026 are assessed under the old rules. The same regulation also changed who can apply for a student visa from inside Australia, covered below. Always confirm the position on the Department of Home Affairs website on the day you lodge."] },
      { heading: "What was actually announced", paragraphs: ["The dependants change is one part of a wider migration package aimed at cutting net overseas migration from roughly 292,000 a year to 245,000 in 2026-27 and 225,000 in 2027-28. The measures that affect students and graduates:"], bullets: ["Most student visas will no longer permit secondary applicants, so a partner or child cannot be included in the application.", "The same restriction applies to the Temporary Graduate (subclass 485) visa, so staying on after your degree will not be a route to bringing family over either.", "Changing your education provider or your course will require a new student visa application, rather than a variation of the one you hold.", "You will generally only be able to continue studying in Australia by moving up a qualification level, for example bachelor's to master's. Sideways moves between institutions and drops to a lower qualification are being blocked as \"visa hopping\".", "Visitor visas used for short English-language or vocational courses of three months or less will carry a \"no further stay\" condition.", "Second- and third-year Working Holiday visas move to a ballot with regional work requirements."] },
      { heading: "Who can still bring family", paragraphs: ["The exemptions are set out in the regulation and in a ministerial instrument made alongside it. They depend on what you study and who funds or sends you, not on your relationship."], table: {
        caption: "Exemptions in force from 2 October 2026 under the Student Visa Reform Regulations and LIN 26/087. Confirm on immi.homeaffairs.gov.au before lodging.",
        headers: ["Student", "Can include partner / children?", "Basis"],
        rows: [
          ["Doctoral (PhD) students", "Yes", "Named class in the ministerial instrument"],
          ["Master's by research", "No", "Only doctoral degrees are named"],
          ["Defence or DFAT-sponsored students (Australian government)", "Yes", "Written into the regulation"],
          ["Course fully funded by a foreign government", "Yes", "Named class in the ministerial instrument"],
          ["Pacific nationals, including Timor-Leste", "Yes", "Passport from a Pacific-regional country"],
          ["ASEAN nationals", "Yes", "Passport from an ASEAN member country"],
          ["Everyone else: undergraduate, coursework master's, VET, ELICOS", "No", "The great majority of student visa applicants"],
          ["Family already in Australia on your student visa", "Yes, in your next application", "Protected if they held that visa on 2 October, or had applied before it and were granted after"],
          ["Temporary Graduate (485) holders", "Not changed yet", "Announced on 17 September but not in the 2 October regulation"],
        ],
      } },
      { heading: "When did it start?", paragraphs: ["The new rules started on 2 October 2026. The regulation was made by the Governor-General on 1 October, registered the same day, and applies to visa applications made on or after its start. Because it was made as a regulation, it did not need a vote in parliament, which is why it arrived about two weeks after the announcement. Two parts of the original package are not in it: the change for Temporary Graduate (subclass 485) visas, and the 12-month bar on changing provider with a new transfer visa planned for July 2027. Treat those as announced but not yet in force."] },
      { heading: "If your family is already in Australia", paragraphs: ["Families already here are protected. If your partner or child held a student visa as your family member on 2 October 2026, they can be included again when you apply for your next student visa. The same applies if they had applied before 2 October and were granted afterwards, and to a child born in Australia after 2 October to a student who already held a student visa. Your current visa, and theirs, is not affected by the change."] },
      { heading: "Can you still add your partner later?", paragraphs: ["No, and this rule has no exemptions. Since 2 October 2026 family members cannot be added to a student visa after it has been granted. The Department of Home Affairs states that there are no exemptions to this rule, so it applies to PhD students and to Pacific and ASEAN nationals as well. If you are in an exempt group, your partner and children have to be included in the application itself, and you and every family member in it must be in the same location when it is lodged.", "In practice the decision has to be made before you apply. Arriving alone and bringing a partner once you are settled is no longer a route on a student visa."] },
      { heading: "Applying from inside Australia: what else changed on 2 October", paragraphs: ["The same regulation limits who can apply for a student visa while already in Australia. If you hold a student visa now, you generally have to lodge your next one from outside Australia, and be outside Australia when it is granted, unless one of these applies:"], bullets: ["You are applying for a PhD.", "You need up to 12 more months to finish your main course with the same provider.", "You have finished your main course and are moving to one further course at a higher qualification (AQF) level. If your last course was a degree, the next one must also be a degree from a higher education provider.", "You are a school student, or a Defence or DFAT-sponsored student.", "Your provider has defaulted and you apply within 12 months."] },
      { paragraphs: ["Holders of several other temporary visas, including Working Holiday and Work and Holiday, visitor and eVisitor, Temporary Graduate (485), Skills in Demand and Temporary Skill Shortage (482), Training (407) and Temporary Activity (408), must now lodge a student visa application from outside Australia and be outside Australia when it is granted. There are no exemptions for them. If you are in Australia as a family member on someone else's student visa and want your own, you also have to apply from outside Australia.", "Moving sideways between courses, or down a level, from inside Australia is the \"visa hopping\" these rules are aimed at. A 12-month bar on changing provider and a new transfer visa from July 2027 were also announced, but neither is in the rules published on 1 October."] },
      { heading: "The AUD 1,500 onshore application charge (from 28 November 2026)", paragraphs: [
        "If you apply for a student visa or a Temporary Graduate (subclass 485) visa while you are in Australia, you now pay an extra AUD 1,500 on top of the normal visa application charge. The charge comes from the Migration Amendment (Onshore Application Charge and Other Measures) Regulations 2026, made on 26 November and in force for applications lodged on or after 28 November 2026. It is paid with the first instalment, so it is part of what you pay when you lodge. An application lodged before 28 November is not charged it.",
        "The 2 October rules already push most people to apply for a student visa from outside Australia, so for students the charge mostly falls on those still allowed to apply onshore: PhD applicants, students finishing their course within 12 months, and students moving up one qualification level. The 485 is different. You can only apply for it from inside Australia, so almost every graduate applying for one now pays the extra AUD 1,500. Skilled visas such as the 482, 186, 189, 190 and 491 are not covered by this charge.",
        "Family members may each pay it too. The regulation attaches the charge to each applicant's part of the fee in an application lodged in Australia, and migration agents report that the Home Affairs pricing estimator adds it for every person, children included. Check your exact total in the estimator before you lodge.",
      ], table: {
        caption: "Onshore application charge under F2026L01607, in force 28 November 2026. Fees change often, so check the Home Affairs visa pricing estimator for your exact total before you lodge.",
        headers: ["Applicant", "Pays the AUD 1,500?", "Basis"],
        rows: [
          ["Student visa (500) lodged from inside Australia", "Yes, unless exempt", "Student visas are in the charge table"],
          ["Student visa lodged from outside Australia", "No", "The charge applies only when you are in Australia at lodgement"],
          ["ASEAN passport holders applying for a 500", "No", "Exempt under the student visa rules"],
          ["ELICOS and non-award students", "No", "Exempt under the student visa rules"],
          ["Pacific passport holders", "Exempt for at least some visas", "The official documents word it differently, so confirm for your visa"],
          ["PhD, Defence/DFAT or foreign-government-funded students applying onshore", "Yes", "No exemption named for these groups"],
          ["Temporary Graduate (485)", "Yes, unless exempt", "Can only be lodged onshore"],
          ["Skilled visas (482, 186, 189, 190, 491)", "No", "Not covered by this charge"],
        ],
      } },
      { heading: "If you are from India, Nepal, Bangladesh, Bhutan or Sri Lanka", paragraphs: ["This change falls hardest on South Asia. More than 70% of the student dependant visas granted offshore last financial year, about 10,448 visas, went to applicants from Nepal, Bangladesh, Bhutan, India and Sri Lanka. None of these countries is covered by the Pacific or ASEAN exemptions, so for most students from the region the PhD exemption is the only one available.", "Bhutan stands out. Many Bhutanese students travel with a spouse, and Bhutan sits outside both exempt groups. If you are from any of these countries and your plan depended on bringing family, compare your options before you pay a deposit or lodge."] },
      { heading: "Can your partner work in Australia?", paragraphs: ["For families who already have a partner attached to a student visa, work rights under the current rules depend on the main student's course. If the student is enrolled in a master's degree or a doctorate, the family member can work unlimited hours. For other courses, the family member is limited to 48 hours a fortnight. In both cases the partner cannot start work until the student's course has begun. None of this changes for families already onshore, but new applicants outside the exemptions will not have a partner on the visa to begin with."] },
      { heading: "The scale of it", paragraphs: ["Australia granted 337,427 student visas in the last financial year. Of those, 45,991 went to secondary applicants — partners and children rather than students. That is the population this measure targets, and it is why the government describes student visa numbers themselves as unaffected: the students still come, the families do not. Applying has also become more expensive. The standard student visa application charge rose to AUD 2,500 on 1 July 2026, and since 28 November 2026 most applications lodged from inside Australia carry an extra AUD 1,500, covered below."] },
      { heading: "How Australia now compares", paragraphs: ["If bringing your partner is the deciding factor, here is where the main destinations stand. Australia is following the UK, which restricted student dependants in 2024."], links: [{ label: "US F-1 visa: how long you can stay now the 4-year rule is struck down", href: "/blog/us-f1-duration-of-status-rule-blocked-2026" }], table: {
        caption: "Rules in force as of October 2026. Each country revises these regularly — check the official immigration site before you decide.",
        headers: ["Country", "Can most students bring a partner?", "Who still can", "Can the partner work?"],
        rows: [
          ["Australia", "No, since 2 October 2026", "PhD students, government-sponsored students, Pacific and ASEAN nationals", "Yes, for families already onshore"],
          ["United Kingdom", "No, since January 2024", "Postgraduate research students and government-sponsored students", "Yes, if eligible to come"],
          ["Canada", "Only on some courses", "Partners of students on a master's of 16 months or longer, a doctorate, or selected professional programmes can get an open work permit", "Yes, with that permit"],
          ["New Zealand", "Only on some courses", "Partners of master's and doctoral students qualify for an open work visa; level 7 and 8 courses only if on the eligible lists", "Yes, with that visa"],
          ["United States", "Yes", "F-2 dependants of F-1 students", "No"],
        ],
      } },
      { heading: "What this does NOT change: your English requirement", paragraphs: ["No English test or IELTS score requirement was changed by the 2 October 2026 regulation. The English rules that apply to you are still the ones that came into force on 7 August 2025, and they are worth knowing precisely, because two of them catch people out."], table: {
        caption: "Current IELTS positions for the main Australian visa routes. Thresholds change on a schedule nobody controls — verify on the Department of Home Affairs site before you book a test.",
        headers: ["Route", "IELTS position", "Status"],
        rows: [
          ["Student visa (subclass 500)", "Set by your education provider and the visa English requirement", "Unchanged by the October 2026 rules"],
          ["Temporary Graduate (subclass 485)", "6.5 overall with no band below 5.5", "Raised from 6.0 on 7 August 2025"],
          ["Competent English", "6.0 in each of the four skills", "Unchanged"],
          ["Proficient English", "7.0 in each of the four skills", "Unchanged"],
          ["Superior English", "8.0 in each of the four skills", "Unchanged"],
        ],
      } },
      { heading: "Two English rules people still get wrong", bullets: ["At-home and remote-proctored tests are not accepted for any Australian visa, from any provider. You must sit the test in person at a secure test centre, and booking IELTS Online by mistake is an expensive way to lose a month.", "IELTS One Skill Retake is accepted for the Temporary Graduate visa, so if you land 6.5 overall with a single 5.0 band, you can retake that one skill rather than the whole test.", "Results from a test sat on or before 6 August 2025 remain usable as evidence until 6 August 2028."], links: [
        { label: "IELTS One Skill Retake: how it works and when it is worth it", href: "/blog/ielts-one-skill-retake-guide" },
        { label: "IELTS vs PTE vs Duolingo: which test to sit", href: "/blog/ielts-vs-pte-vs-duolingo" },
        { label: "IELTS score for Australia PR: points for each band", href: "/blog/ielts-score-for-australia-pr" },
        { label: "IELTS band score calculator", href: "/ielts-band-score-calculator" },
      ] },
      { heading: "What to do now", bullets: ["Check whether an exemption applies to you before you plan around family. A PhD instead of a coursework master's is now a different visa outcome; a research master's is not.", "If you are exempt, include your partner and children in the application itself. They cannot be added after the visa is granted.", "If you are in Australia on a Working Holiday, visitor or 485 visa and planned to switch to a student visa, you now need to apply from outside Australia. Plan the trip and the timing before you accept an offer.", "If you are about to lodge a 485, or a further student visa from inside Australia, budget AUD 1,500 more than the standard charge for each applicant. It has applied since 28 November 2026.", "If Australia was your choice because of family, compare Canada, New Zealand and the UK on their current rules using the table above, not on the version you read last year.", "Whatever you decide, the English requirement is the one part of this you fully control, and a higher band widens every option at once. Get the score first."] },
      { heading: "Get the band that keeps your options open", paragraphs: ["A 6.5 with nothing below 5.5 is now the floor for the Temporary Graduate route, and a 7.0 across the board opens skilled pathways in every destination country, not just Australia. On IELTSVega you can sit full timed mock tests, practise Writing and Speaking with instant AI band feedback against the official criteria, and see exactly which skill is holding your overall band down — which is the difference between retaking one skill and retaking the whole test."] },
      { heading: "Sources", paragraphs: ["Checked on 7 December 2026. The dependants and onshore rules took effect on 2 October 2026, and the AUD 1,500 onshore application charge on 28 November 2026. The 485 family change and the July 2027 transfer visa are announced but not yet in force."], links: [
        { label: "Migration Amendment (Onshore Application Charge and Other Measures) Regulations 2026 (F2026L01607)", href: "https://www.legislation.gov.au/F2026L01607/latest/text" },
        { label: "Home Affairs: changes to Student visa application rules (subclasses 500 & 590)", href: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/changes-to-student-visa-application-rules-500-590" },
        { label: "Home Affairs: including or adding family members", href: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/changes-to-student-visa-application-rules-500-590/family-members" },
        { label: "Migration Amendment (Student Visa Reform) Regulations 2026 (F2026L01347)", href: "https://www.legislation.gov.au/F2026L01347/asmade/text" },
        { label: "Student visa applications to be made from outside Australia (F2026L01348)", href: "https://www.legislation.gov.au/F2026L01348/asmade/text" },
        { label: "LIN 26/087: classes of persons for student visa applications (F2026L01349)", href: "https://www.legislation.gov.au/F2026L01349/asmade/text" },
        { label: "Transcript: Tony Burke, National Press Club address, 17 September 2026", href: "https://www.tonyburke.com.au/speechestranscripts/transcript-national-press-club-address-17-september-2026" },
        { label: "Minister for Home Affairs: migration reform announcement", href: "https://minister.homeaffairs.gov.au/TonyBurke/Pages/migration-reform-end-rorts-bring-skills-australia-needs-strong-economy.aspx" },
        { label: "Study Australia: student visa application charge increase", href: "https://www.studyaustralia.gov.au/en/tools-and-resources/news/student-visa-application-charge-increase" },
        { label: "IRCC: changes to open work permits for family members (Canada)", href: "https://www.canada.ca/en/immigration-refugees-citizenship/news/notices/changes-open-work-permits-family-members-temporary-residents.html" },
      ] },
    ],
    faqs: [
      { q: "Can I bring my wife on an Australian student visa in 2026?", a: "For most students, no. Since 2 October 2026 a partner or child can only be included if you are a PhD student, a Defence or DFAT-sponsored student, on a course fully funded by a foreign government, or a Pacific or ASEAN national. What counts is the date you lodge: applications made on or before 1 October follow the old rules." },
      { q: "Is the student dependants ban already law?", a: "Yes. It was announced on 17 September 2026, made as a regulation on 1 October, and took effect on 2 October 2026. It applies to student visa applications lodged on or after that day." },
      { q: "Does the dependants ban apply to the 485 Temporary Graduate visa?", a: "It was announced for graduate visas too, but the regulation that took effect on 2 October 2026 covers student visas only. As of 3 October 2026 no change to 485 family rules has been published. Families already on a 485 are not affected; check Home Affairs before lodging." },
      { q: "Can I still add my wife as a subsequent entrant?", a: "No. Since 2 October 2026 family members cannot be added to a student visa after it has been granted, and Home Affairs says there are no exemptions, so this applies to PhD students and Pacific and ASEAN nationals too. If you are exempt, include your family in the application itself." },
      { q: "Can I switch from a working holiday visa to a student visa in Australia?", a: "Not from inside Australia any more. Since 2 October 2026, Working Holiday and Work and Holiday visa holders, visitors and Temporary Graduate holders, among others, must lodge a student visa application from outside Australia and be outside Australia when it is granted." },
      { q: "Does the AUD 1,500 onshore charge apply to the 485 visa?", a: "Yes. Since 28 November 2026 the Temporary Graduate (subclass 485) visa carries an extra AUD 1,500 on top of its normal application charge, because it can only be applied for from inside Australia. Pacific nationals may be exempt for some visas. The charge does not change the English requirement, which is still IELTS 6.5 overall with no band below 5.5." },
      { q: "Do family members in my application pay the onshore charge too?", a: "Probably. The regulation attaches the charge to each applicant's part of the fee in an application lodged in Australia, and migration agents report the Home Affairs estimator adds AUD 1,500 for every person, children included. Check your exact total in the Home Affairs visa pricing estimator before you lodge." },
      { q: "Is a master's by research exempt from the dependants ban?", a: "No. The exemption covers doctoral degrees only. A master's by research is not named, so its students fall under the general rule." },
      { q: "What happens to my family who are already in Australia?", a: "They keep their current visa. If they held a student visa as your family member on 2 October 2026, or had applied before then and were granted afterwards, they can also be included in your next student visa application." },
      { q: "Can a spouse of a student visa holder work in Australia?", a: "Yes, under the current rules. If the student is doing a master's or a doctorate, the spouse can work unlimited hours; otherwise the spouse is limited to 48 hours a fortnight. The spouse cannot start work until the student's course has started." },
      { q: "Can I change my student visa to a partner visa in Australia?", a: "Only if your partner is an Australian citizen, permanent resident or eligible New Zealand citizen, because a partner visa is sponsored by them. The dependants change does not create a new partner visa route, and a partner visa is a separate, much longer application with its own requirements." },
      { q: "What is the age limit for a dependent child on an Australian student visa?", a: "A child can be included only if they are under 18 when the decision on the visa is made. Since 2 October 2026, children can be included only if you are in an exempt group or they already hold a student visa as your family member." },
      { q: "Has the IELTS score for an Australian student visa changed?", a: "No. The 2 October 2026 regulation contained no change to English testing. The current English rules date from 7 August 2025: the Temporary Graduate visa needs 6.5 overall with no band below 5.5, Competent English remains 6.0 in each skill, and remote-proctored or at-home tests are not accepted for any Australian visa regardless of provider." },
      { q: "Can I still change my course or university in Australia?", a: "Only upward from inside Australia. Since 2 October 2026 a student visa holder can apply onshore for one further course at a higher qualification level, or to finish the current course within 12 months; otherwise the application must be made from outside Australia. A 12-month bar on changing provider and a transfer visa from July 2027 have been announced but are not yet in force." },
    ],
  },
  {
    slug: "ielts-test-centres-near-me",
    seoTitle: "IELTS Centres Near Me: How to Find & Choose One",
    title: "IELTS centres near me: how to find and choose the right test centre",
    excerpt:
      "How to find every official IELTS test centre near you, what actually differs between centres, and how to pick the one that gives you the best shot at your band.",
    category: "Booking",
    date: "August 2026",
    publishedAt: "2026-08-04",
    readMins: 9,
    keywords: [
      "ielts centres near me",
      "ielts centers near me",
      "ielts test centre near me",
      "ielts exam centre near me",
      "find ielts test centre",
      "ielts test centre",
      "ielts test locations",
      "book ielts",
      "ielts exam",
      "ielts practice",
    ],
    sections: [
      { paragraphs: ["\"IELTS centres near me\" is one of the most searched IELTS queries there is, and the results are usually a mess of coaching institutes that are not test centres at all. Only two organisations deliver IELTS: the British Council and IDP: IELTS. A genuine test centre is one they have authorised, and there are over 800 of them across more than 130 countries. Almost everything else competing for that search term is a tuition centre, an agent, or both.", "Here is how to find the real ones, what actually differs between them, and how to choose."] },
      { heading: "Where to look, and what to ignore", bullets: ["Use the official test-centre finder on ielts.org, or the booking site for the British Council or IDP in your country. Both list every authorised location.", "Search by city, not by \"near me\". The official finders are city- and country-based, not GPS-based.", "Ignore results offering \"IELTS classes\" alongside \"IELTS booking\". A coaching institute can help you register, but you are still booking through the British Council or IDP, and you should never pay a third party a markup to do it.", "Be sceptical of any site promising a guaranteed date, a guaranteed band, or a certificate without a test. Those are scams, and IELTS results are verified electronically by receiving organisations."] },
      { heading: "British Council or IDP: does it matter?", paragraphs: ["Not for your score. Both deliver the identical test, mark to the identical band descriptors, and issue a Test Report Form that carries the same weight everywhere. The practical differences are date availability, centre location, and occasionally price.", "One thing is worth checking: for a UK visa you need IELTS for UKVI, which is only offered at a subset of centres approved by the UK Home Office. If that is your route, filter for UKVI-approved centres before you look at anything else."] },
      { heading: "What actually differs between the centres near you", bullets: ["Date and slot availability, the single biggest difference. A centre an hour further away may have a slot three weeks sooner.", "Test format offered. Since paper-based delivery was retired in most markets in mid-2026, nearly all centres run computer-delivered IELTS, but the \"Writing on Paper\" option exists only in selected markets and centres.", "Speaking scheduling. Some centres run Speaking on the same day as the other three skills, others place it on a separate day up to a week either side.", "Whether they offer IELTS for UKVI, IELTS Life Skills, or One Skill Retake.", "Facilities: room size, keyboard type, headphone quality, distance from public transport, whether there is parking."] },
      { heading: "How to choose between two nearby centres", paragraphs: ["Rank on these, in this order. First, does it offer the exact test you need (Academic or General Training, UKVI or standard)? Getting that wrong invalidates your application, and no other factor comes close. Second, does it have a date that leaves you enough preparation time and enough buffer before your application deadline? Third, can you get there calm and early. A centre you reach after a two-hour commute costs you more band than a slightly less convenient date would.", "Speaking is the part people underestimate. If your Speaking test is scheduled for a separate day, factor in a second trip. Some candidates deliberately pick a centre with same-day Speaking purely to avoid travelling twice."] },
      { heading: "What to check before you pay", bullets: ["The exact address of the test room, not just the centre's head office. Some centres run tests at a different venue.", "The ID rules. You must present the same passport or national ID you registered with, and centres refuse entry over mismatches every single day.", "The arrival time, which is usually well before the start time. Latecomers are normally refused entry with no refund.", "The centre's rules on what you can bring into the room (usually ID and a clear bottle of water, and nothing else).", "The reschedule and cancellation policy, and the deadline after which you lose most of the fee."] },
      { heading: "Do not let \"near me\" decide your date", paragraphs: ["The most common mistake is booking the nearest centre's next available slot before you are ready, then sitting a test you were three weeks short for. A retake costs the full fee again. Distance is a one-day inconvenience; an under-prepared test date is a wasted fee and a lost month.", "Book when your practice scores are consistently at or above your target band, then pick the best centre among those with dates in that window."] },
      { heading: "Be ready before you walk in", paragraphs: ["Finding a centre near you is the easy part. Walking in already scoring your target band is what decides the day. On IELTSVega you can sit full computer-delivered mock tests on real timing, get instant AI band scores on Writing and Speaking against all four official criteria, and see exactly which skill is holding your overall band down, so you book the centre near you at the right moment rather than the earliest one."] },
    ],
    faqs: [
      { q: "How do I find an official IELTS test centre near me?", a: "Use the test-centre finder on ielts.org, or the booking site of the British Council or IDP: IELTS in your country. Those are the only two organisations that deliver IELTS. Anything else appearing in a \"near me\" search is a coaching institute or an agent, not a test centre." },
      { q: "Is there a difference between a British Council and an IDP test centre?", a: "Not for your score. Both deliver the same test, mark against the same band descriptors and issue an equally accepted Test Report Form. The practical differences are available dates, location and sometimes price. For a UK visa, check the centre is approved for IELTS for UKVI." },
      { q: "Can I take IELTS at a centre in a different city or country?", a: "Yes, you can book any centre you can travel to. Note that One Skill Retake must be taken in the same country as your original test, so if you might use it, factor that in before booking somewhere far from home." },
      { q: "How far in advance should I book my nearest IELTS centre?", a: "Aim for four to six weeks ahead, and longer for peak periods such as June to August and December to January, when seats in major cities fill fastest. Computer-delivered dates are far more frequent than paper ever was, but popular weekend slots still go quickly." },
    ],
  },
  {
    slug: "ielts-exam-dates-slot-booking-2026",
    seoTitle: "IELTS Slot Booking 2026: Finding Available Dates",
    title: "IELTS slot booking in 2026: how to find an available date fast",
    excerpt:
      "Every IELTS slot in your city taken? Here is how test dates are released, when demand peaks, and the practical tactics that get you an earlier date.",
    category: "Booking",
    date: "August 2026",
    publishedAt: "2026-08-05",
    updatedAt: "2026-10-15",
    readMins: 8,
    keywords: [
      "ielts slot booking",
      "ielts exam dates 2026",
      "ielts test dates",
      "ielts booking",
      "ielts slot availability",
      "book ielts test online",
      "ielts registration",
      "ielts exam",
      "computer based ielts",
      "ielts practice",
    ],
    sections: [
      { paragraphs: ["Booking IELTS used to mean picking from a handful of fixed Saturdays. Since delivery moved to computer, major cities run tests on most days of the week, often with morning, afternoon and evening slots. And yet candidates still open the booking page and find nothing for six weeks. Here is why, and what to do about it."] },
      { heading: "How dates are actually released", paragraphs: ["Test centres publish dates in blocks, typically covering the next two to three months, and top them up as capacity is confirmed. Two things follow. First, a date that does not exist today may appear next week, so an empty calendar is not a closed door. Second, the last dates in a published block are the least contested, because most people book from the front of the list."] },
      { heading: "When demand peaks", bullets: ["June to August and December to January are the heaviest periods, driven by university intake deadlines. Book four to six weeks ahead in these windows.", "February to April and September to November are noticeably easier. You can often find something within two weeks.", "Weekend and morning slots go first everywhere. Weekday afternoon and evening slots frequently sit open.", "Test cycles around major visa deadlines in your own country can spike locally, regardless of the global pattern."], links: [{ label: "When to book IELTS for 2027: a date for every intake", href: "/blog/when-to-book-ielts-2027" }] },
      { heading: "Six tactics that find you an earlier slot", bullets: ["Widen the city, not just the date. A centre 60 to 90 minutes away often has capacity when your nearest one does not.", "Check both providers. The British Council and IDP publish separate calendars, and candidates routinely check only one.", "Take a weekday slot. If you can take a day off, you will usually find something one to two weeks sooner.", "Check back mid-week. Cancellations and transfers release seats, and they are re-listed immediately rather than held.", "Book the confirmed date you can get, then use the reschedule window if a better one appears. Check the fee and deadline first, because rescheduling is usually cheaper than losing the seat.", "If your Speaking test can be on a separate day, do not filter that out. Same-day Speaking slots are the scarcest part of the calendar."] },
      { heading: "What to have ready before you start", paragraphs: ["Complete the booking in one sitting. The slot you have selected is held only for a short window, and abandoned bookings release it. Have your passport or accepted national ID open in front of you: the name and number must match exactly, because you will present that same document at the centre, and a mismatch means refused entry.", "Decide two things before you start clicking: Academic or General Training, and standard IELTS or IELTS for UKVI. Both are chosen during booking, both are difficult to change afterwards, and choosing wrong is the most expensive mistake in the whole process."] },
      { heading: "Rescheduling and cancelling", paragraphs: ["In India, IDP lets you move an IELTS on Computer booking free of charge 15 or more days before the test, and for an administration fee of up to 25% between 5 and 14 days before. Cancelling 15 or more days out refunds the fee minus up to 25%; inside 14 days there is no refund. Illness and similar emergencies go through special consideration. Other countries set their own deadlines and fees, so read the terms your centre shows during booking.", "If the test centre cancels instead, the position reverses: you choose a full refund or a free transfer."], links: [{ label: "IDP India's transfer and cancellation table", href: "/blog/how-to-book-ielts-test" }, { label: "IELTS test cancelled by the centre: your refund and rebooking rights", href: "/blog/ielts-test-cancelled-refund-rights" }] },
      { heading: "Pick the date your practice supports", paragraphs: ["The best predictor of a good IELTS day is not the slot you got, it is whether your practice scores are already sitting at your target band. Work backwards: get to consistent target-band mocks, then book the first date after that. On IELTSVega you can sit full timed mock tests and get instant AI band scores on Writing and Speaking, so you know precisely when you are ready to spend the fee."] },
    ],
    faqs: [
      { q: "How far in advance should I book my IELTS test?", a: "Four to six weeks is a good default, and longer between June and August or December and January when demand peaks. Booking too early carries its own risk: pick a date you can realistically be prepared for, because a retake costs the full fee again." },
      { q: "Why are there no IELTS slots available in my city?", a: "Centres publish dates in two to three month blocks and top them up as capacity is confirmed, so an empty calendar usually means the next block has not been released yet. Check both the British Council and IDP calendars, look at nearby cities, and check back mid-week when cancellations are re-listed." },
      { q: "Can I change my IELTS test date after booking?", a: "Yes. In India, IDP transfers an IELTS on Computer booking free 15 or more days before the test, and for an administration fee of up to 25% between 5 and 14 days before. Within 4 days a transfer is treated as a cancellation and the fee is lost. Other countries set their own rules, so check the terms shown by your test centre during booking." },
      { q: "Are IELTS test dates available every day?", a: "In major cities, computer-delivered IELTS now runs on most days of the week, often with several slots a day. Smaller centres run fewer dates. Weekend and morning slots are the most contested; weekday afternoons are usually the easiest to get." },
    ],
  },
  {
    slug: "ielts-exam-fee-2026",
    seoTitle: "IELTS Exam Fee 2026: Cost by Country Explained",
    title: "IELTS exam fee in 2026: what it costs, and the fees nobody mentions",
    excerpt:
      "What IELTS costs in 2026, why the UKVI version costs more, and the rescheduling, remarking and re-sit fees that quietly turn one test into three payments.",
    category: "Booking",
    date: "August 2026",
    publishedAt: "2026-08-06",
    updatedAt: "2026-12-07",
    readMins: 9,
    keywords: [
      "ielts exam fee",
      "ielts fees 2026",
      "ielts test cost",
      "ielts price",
      "ielts registration fee",
      "ielts fee in india",
      "ielts ukvi fee",
      "book ielts",
      "ielts exam",
      "ielts practice",
    ],
    sections: [
      { paragraphs: ["IELTS is not cheap, and the headline fee is only part of what people actually end up paying. Below is what the test costs in 2026, what drives the differences between countries, and the secondary fees that catch candidates out.", "One caveat before any number: fees are set locally, change without much notice, and move with exchange rates. Treat everything here as a planning figure and confirm the current price on your test centre's booking page before you commit."] },
      {
        heading: "Roughly what it costs in 2026",
        table: {
          caption: "Planning figures for IELTS Academic and General Training. USA figure checked on ielts.org 2 October 2026; others last reviewed 14 September 2026.",
          headers: ["Where", "Standard test fee", "Notes"],
          rows: [
            ["Global range", "≈ USD 230 – 490 equivalent", "Set locally by the British Council and IDP"],
            ["India", "≈ INR 19,000", "Rose from INR 18,000 on 1 April 2026. IDP lists INR 20,900 from 1 January 2027"],
            ["United States", "USD 325 at most centres", "Rose from USD 285 on 1 October 2026"],
            ["United Kingdom", "≈ USD 210 – 230 equivalent", "Varies with the GBP rate"],
            ["Canada", "≈ USD 230 equivalent", "—"],
            ["Australia", "≈ AUD 415 – 430", "Among the more expensive markets"],
            ["IELTS for UKVI", "+10 – 15% on the standard fee", "The centre reports your test details to the UK Home Office"],
          ],
        },
        paragraphs: ["The same test costs different amounts in different places, and the UKVI premium applies on top of whatever the local standard fee is. If you are comparing quotes between centres in the same country and they differ by more than a few percent, one of them is quoting the UKVI or Life Skills fee rather than the standard one."],
      },
      { heading: "Why is IELTS so expensive?", paragraphs: ["Because a person marks it. Your Writing is assessed by a trained examiner, and your Speaking is a live interview with one, so every candidate uses examiner time that fully automated tests do not pay for. That is the main reason IELTS costs more than PTE or the Duolingo English Test. The rest of the fee goes on:"], bullets: ["Human examiners. Two of the four sections are marked by trained, certified people, and the Speaking test needs an examiner present for every single candidate.", "Supervised, secure test days. ID checks on arrival, invigilated rooms and secure test materials cost money at every sitting.", "Local operating costs. Venue hire, staff, taxes and exchange rates differ by country, which is why the fee is set market by market rather than globally.", "Extra requirements for some versions. IELTS for UKVI adds the UK Home Office's reporting rules and is only run at approved centres, so it costs more again."] },
      { heading: "Why the same test costs different amounts", paragraphs: ["The fee is set per market by the British Council and IDP, and it absorbs local costs: venue hire, examiner pay, invigilation, and the Speaking examiner's time. It also reflects what the local market will bear. None of this changes the test you sit or the score you get: a USD 325 test in the United States and an INR 19,000 test in India are the same paper, marked to the same standard."] },
      { heading: "The fees nobody mentions", links: [{ label: "How long an IELTS remark takes and how the fee refund works", href: "/blog/ielts-results-trf-validity-remark" }, { label: "IELTS One Skill Retake: fee, booking and the 60-day rule", href: "/blog/ielts-one-skill-retake-guide" }], bullets: ["Rescheduling: free in India 15 or more days before the test, then an administration fee of up to 25% between 5 and 14 days before. Other countries set their own rules.", "Cancellation: in India, the fee minus up to 25% if you cancel 15 or more days out, and nothing inside 14 days. If the test centre cancels, you get a full refund or a free transfer instead.", "Enquiry on Results (a remark): a fee that is refunded in full if any band changes. You normally have six weeks from your test date to apply.", "One Skill Retake: a separate fee, though generally lower than a full test. That is the point of it.", "Extra Test Report Forms sent to institutions beyond the free allowance.", "A full re-sit: the entire fee again, which is why the cheapest thing you can buy in IELTS is preparation."] },
      { heading: "How to spend it once", paragraphs: ["The real cost of IELTS is not the fee, it is the number of times you pay it. Two sittings plus a remark costs more than most people's entire preparation budget. Three things reduce the odds of a second payment: know your exact requirement including any per-skill minimum, practise in the format you will actually sit, and only book once your timed mock scores are consistently at or above target.", "If you fall short in exactly one skill, check One Skill Retake before booking a full test. It is offered for IELTS on computer, including the Writing on Paper option (a Writing retake is taken in the same mode as the original), must be taken within 60 days of your original test and in the same country, and is available across most of the 110+ IELTS countries, though not in the United States. Confirm your receiving organisation accepts a One Skill Retake result before relying on it."] },
      { heading: "Is IELTS worth it against cheaper tests?", paragraphs: ["Duolingo English Test and PTE Academic are usually cheaper. Acceptance is what decides it. IELTS is accepted by essentially every university and immigration system that asks for English, while the cheaper tests are accepted broadly but not universally, and some visa routes still specify IELTS. Check your specific university, employer or visa route first: a cheaper test your institution does not accept costs you 100% of its fee."] },
      { heading: "Get your money's worth on the first attempt", paragraphs: ["The most expensive IELTS is the one you sit twice. On IELTSVega you can sit full timed mock tests, get instant AI band scores on Writing and Speaking against all four criteria, and work through 15,000+ Academic and General Training questions, so the fee buys a result rather than a diagnostic."] },
      {
        heading: "Fees by country",
        paragraphs: ["This page is the global picture. For a single market in detail, including local fee changes and what is and is not accepted there:"],
        links: [
          { label: "IELTS fee increase 2027: INR 20,900 in India from 1 January", href: "/blog/ielts-fee-increase-2027" },
          { label: "IELTS exam fee in the USA: USD 325 since 1 October 2026", href: "/blog/ielts-exam-fee-usa" },
          { label: "Australia student visa new rules for spouses and dependents (in force from 2 October 2026)", href: "/blog/australia-student-visa-dependants-ban-2026" },
        ],
      },
    ],
    faqs: [
      { q: "How much does the IELTS exam cost in 2026?", a: "Globally the fee typically falls between about USD 230 and USD 490 equivalent, set locally by the British Council and IDP. In India it rose to roughly INR 19,000 from 1 April 2026, and IDP lists INR 20,900 from 1 January 2027, though a booking paid by 31 December 2026 keeps the current fee. Always confirm the current price on your test centre's booking page, as fees change without much notice." },
      { q: "Why does IELTS for UKVI cost more?", a: "IELTS for UKVI is the same test under additional UK Home Office administrative and reporting requirements, and it is only offered at approved centres. That adds around 10% to the standard fee in some markets, but much less in others: in India, IDP charges INR 19,250 for UKVI against INR 19,000 for standard IELTS on computer." },
      { q: "Is the IELTS fee refundable if I cancel?", a: "Partly, if you cancel early enough. In India, IDP refunds the fee minus an administration fee of up to 25% when you cancel 15 or more days before the test, and nothing inside 14 days. Illness and similar emergencies go through special consideration. If the test centre cancels, you get a full refund or a free transfer. Other countries set their own terms, shown during booking." },
      { q: "Is One Skill Retake cheaper than sitting IELTS again?", a: "Yes. It carries its own fee, but it is generally lower than a full test, which is the reason it exists. It applies to IELTS on computer, including the Writing on Paper option, must be taken within 60 days and in the same country as your original test, and is not available in the United States." },
      { q: "Did the IELTS fee increase in 2026?", a: "Yes, in several markets. In India the fee rose to around INR 19,000 from 1 April 2026, up from INR 18,000. In the United States it rose from USD 285 to USD 325 at most centres on 1 October 2026. Fees are set per market rather than globally, so an increase in one country does not mean every country changed. Check your own centre's booking page for the figure that applies to you." },
      { q: "Is an IELTS score valid for 5 years?", a: "No. An IELTS Test Report Form is normally valid for two years from your test date. Some institutions and immigration routes accept older results in specific circumstances, but two years is the standard validity and you should plan around it. If your result is close to expiring and you still need it, budget for a re-sit rather than assuming an extension." },
      { q: "Why is IELTS so expensive?", a: "Most of the cost is the Speaking test. IELTS is marked by trained human examiners, and the Speaking section is a live one-to-one interview that has to be scheduled, staffed and assessed individually. Add venue hire, invigilation and secure test materials, and you get a fee well above fully automated tests. It is also priced to what each local market will bear, which is why the same test costs very different amounts in different countries." },
    ],
  },
  /* ---------------------------------------------------------------- *
   * Country fee pages.
   *
   * TARGETING: geo-modified fee intent. `ielts-exam-fee-2026` stays the
   * global hub and owns the country-comparison table; each country page
   * owns one market in depth and links back to the hub.
   *
   * Why country pages and NOT city pages: on 14 Sep 2026 the SERP for
   * "ielts exam fee in delhi" returned only nation-level pages from IDP,
   * PW and KC Overseas, plus ielts.org's own per-centre listings. Not one
   * content site ranked with a city page, because the fee is national.
   * The single site that addressed the city did it with a city TABLE
   * inside a national page. Copy that, and do not generate city pages —
   * our templated /ielts-band/[band] pages all sit at position 38-66,
   * which is what templated pages do on a domain with no authority.
   *
   * The USA is the first of these because it is our second-largest market
   * by impressions (411 in the 28 days to 12 Sep 2026) against a single
   * click at position 38.0 — the biggest untapped demand we can see.
   * ---------------------------------------------------------------- */
  {
    slug: "ielts-exam-fee-usa",
    seoTitle: "IELTS Exam Fee in the USA: USD 325 Since 1 October 2026",
    title: "IELTS exam fee in the USA 2026: USD 325 since 1 October",
    excerpt:
      "IELTS costs USD 325 at most US centres since 1 October 2026, USD 340 at ELS. UKVI, Life Skills and IELTS Online fees, ID you need, and what the fee covers.",
    category: "Booking",
    date: "September 2026",
    publishedAt: "2026-09-14",
    updatedAt: "2026-11-26",
    readMins: 5,
    keywords: [
      "ielts exam fee usa",
      "ielts test fee united states",
      "how much does ielts cost in usa",
      "ielts fee increase october 2026",
      "ielts price usa 2026",
      "ielts academic fee usa",
      "ielts general training fee usa",
      "ielts test centre usa cost",
      "ielts ukvi fee usa",
      "ielts life skills fee usa",
      "ielts els test center fee",
    ],
    sections: [
      { paragraphs: ["IELTS in the United States now costs USD 325 at most test centres, for both Academic and General Training. The fee rose by USD 40, about 14%, for tests taken on or after 1 October 2026. Before that date it was USD 285. IELTS Online, sat at home, is still USD 244.40."], links: [{ label: "The F-1 four-year rule and what the court ruling means", href: "/blog/us-f1-duration-of-status-rule-blocked-2026" }] },
      {
        heading: "IELTS fees in the USA",
        table: {
          caption: "Standard test-centre fees from ielts.org test centre listings (New York City Metro, San Francisco, Washington DC, Fort Worth, Salt Lake City). First checked 14 September 2026, rechecked 2 October 2026.",
          headers: ["Test", "Now (from 1 Oct 2026)", "Before 1 Oct 2026", "Change"],
          rows: [
            ["IELTS Academic", "USD 325", "USD 285", "+USD 40"],
            ["IELTS General Training", "USD 325", "USD 285", "+USD 40"],
            ["IELTS Online (at home)", "USD 244.40", "USD 244.40", "Unchanged"],
          ],
        },
        paragraphs: ["USD 325 is the price most centres list, but it is not quite national. ELS Language Centers, which run IELTS in Boston, Houston, Philadelphia, San Francisco, Minneapolis, St. Petersburg, Cincinnati, Cleveland and Nashville, charge USD 325 plus a USD 15 non-refundable admin fee, so USD 340 in total. Their Cleveland and Nashville centres charge USD 365 plus the same USD 15, so USD 380. British Council quotes a US range of USD 280 to 340 depending on location. Check the total on your centre's booking page before you pay."],
      },
      {
        heading: "IELTS for UKVI and Life Skills fees in the USA",
        table: {
          caption: "From British Council's United States page and ELS centre listings, checked 26 November 2026.",
          headers: ["Test", "Fee", "Who needs it"],
          rows: [
            ["IELTS Academic / General Training", "USD 325 at most centres (USD 340 at ELS, USD 380 at ELS Cleveland and Nashville)", "Universities, US and Canadian immigration, professional bodies"],
            ["IELTS for UKVI (Academic or General Training)", "USD 305 on British Council's US page", "UK visa applications that ask for a UKVI-approved test"],
            ["IELTS Life Skills (A1 or B1)", "USD 195", "UK family and settlement visas that ask for speaking and listening only"],
            ["IELTS Online (at home)", "USD 244.40", "Some universities only; never UK visas"],
          ],
        },
        paragraphs: ["The British Council's UKVI figure has not visibly changed since the 1 October rise on the standard test, so treat it as a floor and confirm the total at booking. Only book the UKVI version if a UK visa actually requires it: for a US or Canadian university the standard test is the one they ask for."],
        links: [{ label: "IELTS for UKVI vs IELTS Academic: which test a UK visa needs", href: "/blog/ielts-ukvi-vs-ielts-academic" }],
      },
      {
        heading: "What you need to book IELTS in the USA",
        bullets: ["A valid ID: a passport, US Permanent Resident Card or US Employment Authorization Card (ELS centres also accept a US Passport Card). You upload a clear scan when you book.", "The same original ID on test day. A different document, or a photocopy, means you are not allowed to sit.", "Under 18: a parent or guardian must register you and give consent. IELTS is not recommended for anyone under 16.", "Your Speaking time. The confirmation email gives separate start times for Speaking and for Listening, Reading and Writing, and the centre can move the Speaking slot."],
        links: [{ label: "How to book IELTS with IDP or British Council, step by step", href: "/blog/how-to-book-ielts-test" }],
      },
      { heading: "What changed on 1 October 2026", paragraphs: ["The standard fee at US test centres went from USD 285 to USD 325. The increase applies by test date, not by booking date, so a test taken on or after 1 October is charged at the new price at most centres even if you are only booking now.", "If you missed the old price, do not rush to make up for it. A re-sit costs the full fee again, so the cheapest test is the one you only sit once. Book when your timed mock scores are consistently at or above the band you need."], links: [{ label: "An IELTS 4-week study plan, if your test is a month away", href: "/blog/ielts-4-week-study-plan" }] },
      { heading: "What the fee covers, and what it does not", links: [{ label: "IELTS remark (Enquiry on Results): how long it takes and when the fee is refunded", href: "/blog/ielts-results-trf-validity-remark" }, { label: "IELTS exam fee in every country, and why IELTS is so expensive", href: "/blog/ielts-exam-fee-2026" }], bullets: ["All four sections — Listening, Reading, Writing and a face-to-face Speaking interview with a human examiner.", "One Test Report Form for you, plus a number of copies sent directly to receiving institutions (the free allowance varies by centre).", "It does not cover an Enquiry on Results, which is charged separately and refunded in full if any band changes.", "It does not cover rescheduling, which normally carries an administrative fee if you move your date more than about five weeks out.", "It does not cover One Skill Retake, which has its own lower fee — and note that One Skill Retake is not available in the United States."] },
      { heading: "IELTS Online versus a test centre", paragraphs: ["IELTS Online costs USD 244.40 and is sat at home under remote proctoring, which makes it the cheaper option and it was not affected by the October increase. The catch is acceptance: IELTS Online is not accepted for UK visa purposes, is not accepted by every university, and cannot be used where a UKVI-approved test is required. Confirm with the organisation receiving your score before you book it, because a cheaper test that is not accepted is the most expensive option of all."] },
      {
        heading: "IELTS fees outside the USA",
        table: {
          caption: "Planning figures. Fees are set locally and change; confirm on your centre's booking page.",
          headers: ["Where", "Standard test fee"],
          rows: [
            ["United States", "USD 325 at most centres"],
            ["India", "≈ INR 19,000"],
            ["Canada", "≈ USD 230 equivalent"],
            ["United Kingdom", "≈ USD 210 – 230 equivalent"],
            ["Australia", "≈ AUD 415 – 430"],
          ],
        },
        paragraphs: ["Fees vary sharply by country. For the full picture, the extra fees and why IELTS for UKVI costs more:"],
        links: [
          { label: "IELTS exam fee in 2026: global costs and the fees nobody mentions", href: "/blog/ielts-exam-fee-2026" },
          { label: "How the IELTS band score is calculated, and how to raise it", href: "/blog/how-ielts-band-score-is-calculated" },
          { label: "IELTS practice tests with answers, free to start", href: "/blog/best-free-ielts-practice-tests-online" },
        ],
      },
    ],
    faqs: [
      { q: "How much does IELTS cost in the USA in 2026?", a: "USD 325 at most test centres for tests taken on or after 1 October 2026, up from USD 285. The fee is the same for IELTS Academic and IELTS General Training. IELTS Online, sat at home, costs USD 244.40. Some centres add an admin fee, so confirm the total on your centre's booking page." },
      { q: "Did the IELTS fee go up in the USA?", a: "Yes. The standard fee at US test centres rose from USD 285 to USD 325 for tests taken on or after 1 October 2026, an increase of about 14%. The change is tied to the test date, so a test sat now is charged at the new price at most centres." },
      { q: "Is IELTS cheaper in some US cities than others?", a: "Slightly. Most centres list USD 325, including those in New York, San Francisco and Washington DC. ELS centres add a USD 15 admin fee (USD 340), and ELS Cleveland and Nashville charge USD 380 in total. British Council quotes a range of USD 280 to 340 depending on location. Choose your centre on date availability first, then compare totals." },
      { q: "How much is IELTS for UKVI in the USA?", a: "British Council's United States page lists USD 305 for IELTS for UKVI (Academic or General Training) and USD 195 for IELTS Life Skills A1 or B1. Confirm the total on the booking page, and only choose UKVI if a UK visa requires it." },
      { q: "What ID do I need to book IELTS in the USA?", a: "A passport, US Permanent Resident Card or US Employment Authorization Card; ELS centres also accept a US Passport Card. You upload a scan when booking and must bring the same original document on test day." },
      { q: "Why is IELTS so expensive?", a: "Mostly because of the Speaking test. It is a live one-to-one interview with a trained human examiner, which has to be scheduled, staffed and marked individually. Add venue hire, invigilation and secure test materials, and the fee ends up well above fully automated tests." },
      { q: "Is IELTS Online accepted in the USA?", a: "It depends entirely on who is receiving your score. IELTS Online is cheaper at USD 244.40, but it is not accepted for UK visa and immigration purposes and not every university accepts it. Confirm acceptance in writing with your institution before booking, because an unaccepted result means paying for the test twice." },
      { q: "Can I retake just one section of IELTS in the USA?", a: "No. One Skill Retake is available in most IELTS countries but not in the United States. If you fall short in a single skill, a full re-sit at the current fee is the only route, which is a strong argument for not booking until your practice scores are consistently at target." },
    ],
  },
  /**
   * Exam-day guide (blog-writer, 2 Dec 2026). Blueprint:
   * content-research/blueprints/2026-12-02-ielts-exam-day.md.
   *
   * Every rule here is taken from the official test-day pages read on 2 Dec
   * 2026: ielts.org "on test day", IDP "test day", British Council "test day
   * advice" and IDP India "on test day". Deliberately absent: a reporting time
   * in minutes (no official page gives one; centres set their own) and any
   * claim that the clock pauses for a toilet visit (not stated anywhere).
   * Where IDP and British Council disagree (Speaking timing on computer),
   * the text says so rather than picking one.
   */
  {
    slug: "ielts-exam-day",
    seoTitle: "IELTS Exam Day: What to Bring, Rules & What to Expect",
    title: "IELTS exam day: what to bring, the rules and what happens",
    excerpt:
      "Bring only the passport you booked with and a clear water bottle. The IELTS exam day sequence, room rules, Speaking timing, and what to do if it goes wrong.",
    category: "Test format",
    date: "December 2026",
    publishedAt: "2026-12-02",
    readMins: 9,
    keywords: [
      "ielts exam day",
      "ielts test day",
      "what to bring to ielts exam",
      "ielts exam day checklist",
      "ielts test day rules",
      "ielts exam day tips",
      "can i wear a watch in ielts",
      "ielts dress code",
      "is ielts speaking on the same day",
      "ielts reporting time",
    ],
    sections: [
      {
        paragraphs: [
          "On IELTS exam day you need one thing: the same passport or national identity card you used to book. Everything else (phone, smartwatch, ordinary watch, bag, notes, food) goes into storage outside the test room. You can take in water, but only in a clear bottle with no label. The centre gives you the pens and paper.",
          "Listening, Reading and Writing run back to back in one sitting of about 2 hours 40 minutes with no break. Speaking is a separate 11 to 14 minute interview, on the same day or on another day close to it. The rest of this page goes through the day in order: what to pack, what happens at check-in, the rules that get people disqualified, and what to do if something goes wrong.",
        ],
      },
      {
        heading: "What to bring to the IELTS exam",
        paragraphs: [
          "The list is short on purpose. Anything not in the 'allowed' column is either provided by the centre or stays in a locker.",
        ],
        table: {
          caption: "What you can take into the IELTS test room",
          headers: ["Item", "Allowed in the room?", "What to know"],
          rows: [
            ["Passport or national ID card", "Yes, and required", "Must be the exact document you booked with. It is checked at entry and again in the Speaking room. Wrong or missing ID means no test. In India a passport is required"],
            ["Water", "Yes", "Clear, transparent bottle with the label removed"],
            ["Pens, pencils, paper", "Provided", "On the computer test the centre gives you pens and paper for notes. Do not bring your own stationery"],
            ["Mobile phone, smartwatch, earbuds", "No", "Switched off and left with your belongings. Keeping a device on you leads to disqualification"],
            ["Ordinary wristwatch", "No", "Every test room has a wall clock, and the computer test shows an on-screen timer"],
            ["Food", "No", "Eat before you arrive. No food in the test room"],
            ["Bag, notes, books, dictionary", "No", "Stored outside the room, and staff look after them"],
          ],
        },
        links: [
          { label: "What ID you need when booking IELTS", href: "/blog/how-to-book-ielts-test" },
        ],
      },
      {
        heading: "IELTS exam day checklist: the night before and the morning",
        bullets: [
          "Re-read your confirmation email. It gives the venue address, the arrival time and, at many centres, a separate Speaking slot. Centres set their own arrival time, so do not rely on a figure from a forum.",
          "Put your passport or ID next to your keys the night before. Check the name and number match your booking.",
          "Plan the route and leave a margin. If you arrive late you may not be allowed to sit the test.",
          "Sleep instead of revising. A tired brain loses more marks in a 2 hour 40 minute sitting than one evening of study can win back.",
          "Eat a proper meal before you travel, and go to the toilet before you enter the room.",
          "Wear layers. There is no dress code, but you will sit for almost three hours in a room you cannot control the temperature of.",
          "Leave anything valuable at home. It will spend the morning in a locker.",
        ],
        links: [
          { label: "The last seven days before IELTS: a day-by-day plan", href: "/blog/ielts-last-minute-practice-plan" },
        ],
      },
      {
        heading: "What happens when you arrive: check-in",
        paragraphs: [
          "Check-in takes longer than people expect, which is why the official advice is to arrive early. Your ID is checked against your booking and your photo is taken. That photo goes on your Test Report Form. Some centres also scan a fingerprint.",
          "You then lock away your belongings and an invigilator takes you to your seat. From that point you cannot talk to other candidates. On the computer test you get a login details sheet. You can write notes on it during the test.",
        ],
      },
      {
        heading: "The IELTS exam day timeline",
        paragraphs: [
          "The order never changes: Listening, then Reading, then Writing, in one sitting with no breaks between them. Speaking is scheduled on its own.",
        ],
        table: {
          caption: "IELTS exam day, in order",
          headers: ["Stage", "How long", "What happens"],
          rows: [
            ["Check-in", "Before your arrival time", "ID check, photo, sometimes a fingerprint, belongings into storage, seated by an invigilator"],
            ["Listening", "About 30 minutes", "4 parts, 40 questions, each recording played once. On computer you type answers as you listen and get about 2 minutes at the end to check"],
            ["Reading", "60 minutes", "3 passages, 40 questions, no extra time to transfer answers"],
            ["Writing", "60 minutes", "Task 1 (suggested 20 minutes) and Task 2 (suggested 40 minutes). Task 2 carries twice the weight"],
            ["Speaking", "11 to 14 minutes", "Face-to-face interview with an examiner, recorded. Same day, or on a different day up to a week either side"],
          ],
        },
        links: [
          { label: "IELTS Speaking: all three parts, with sample answers", href: "/blog/ielts-speaking-parts-questions-answers" },
        ],
      },
      {
        heading: "IELTS test day rules, and what gets you disqualified",
        paragraphs: [
          "The rules are strict, and the penalty for breaking them is serious. Your result is withheld, and any institution you named to receive it is told why.",
        ],
        bullets: [
          "No phones, smartwatches or other electronic devices on you, even switched off. They stay with your belongings.",
          "No dictionaries, spell-checkers, recorders or notes.",
          "No talking to other candidates once you are seated, and no lending or borrowing anything.",
          "No eating or smoking in the room.",
          "Do not leave the room without an invigilator's permission. Raise your hand rather than calling out.",
          "Do not copy, record or take away any test material: question papers, answer sheets or the notes you made.",
          "Invigilators cannot help you with a question, so do not ask what a word means.",
        ],
      },
      {
        heading: "Watch, water, toilet and clothes: the questions everyone asks",
        bullets: [
          "Can you wear a watch? No, not even a plain analogue one. Use the wall clock, or the timer at the top of the screen on the computer test. It changes colour near the end of each section.",
          "Can you take water? Yes, in a transparent bottle with no label.",
          "Is there a break? No. Listening, Reading and Writing run straight through for about 2 hours 40 minutes.",
          "Can you go to the toilet? Yes, by raising your hand and waiting for an invigilator. There is no scheduled break, and nobody wants to leave the room mid-Listening, so go before you enter.",
          "Is there a dress code? No. Wear what is comfortable for three hours of sitting, ideally in layers.",
        ],
      },
      {
        heading: "Is the IELTS Speaking test on the same day?",
        paragraphs: [
          "Sometimes. Some centres run Speaking on the same day as the written sections, before or after them. Others schedule it on a different day, up to seven days before or after your test date. IDP says that on the computer-delivered test Speaking is on the same day. British Council says the up-to-a-week rule applies to both formats. Your confirmation email is the only reliable answer for your booking.",
          "Bring the same ID to Speaking. It is checked before you go in and again during the interview. The interview is recorded, and it is always a person, not software.",
        ],
        links: [
          { label: "What Band 6, 7 and 8 mean in IELTS Speaking", href: "/blog/ielts-speaking-band-descriptors" },
        ],
      },
      {
        heading: "Inside the room: small things that save marks",
        bullets: [
          "Check the sound before Listening starts. If you cannot hear the recording clearly, raise your hand immediately. Once the test is under way, it is too late to fix.",
          "Read every instruction line, especially word limits like 'NO MORE THAN TWO WORDS'. They decide more lost marks than difficult vocabulary does.",
          "Capital letters are fine in Listening and Reading. In Writing they are allowed too, but your punctuation must still show where sentences start and end.",
          "Use the highlighter and notes tools on the computer test, and write on the paper you are given. Nobody marks your notes.",
          "Watch the clock per section, not just overall. Reading has no transfer time, so an answer you have not typed by the hour is lost.",
        ],
        links: [
          { label: "Computer-delivered IELTS: what the screen looks like in every section", href: "/blog/computer-delivered-ielts-guide" },
        ],
      },
      {
        heading: "If something goes wrong on exam day",
        paragraphs: [
          "Tell someone at the time, not afterwards. Almost every fix depends on it being reported on the day.",
        ],
        bullets: [
          "Running late for reasons outside your control: contact the test centre straight away. Late arrivals may be refused entry, but the centre may offer the next available date.",
          "Feeling ill during the test, or anything else affecting your work: raise your hand and tell the invigilator while you are still in the room.",
          "Audio, computer or room problems: raise your hand at once so it is logged.",
          "If you think the problem affected your result, fill in a Test Day Incident form as soon as possible after the test.",
          "If the centre itself cancels or abandons the sitting, you have specific refund and retest rights.",
        ],
        links: [
          { label: "IELTS test cancelled or disrupted: your refund and retest rights", href: "/blog/ielts-test-cancelled-refund-rights" },
        ],
      },
      {
        heading: "IELTS exam day nerves: what actually helps",
        paragraphs: [
          "Most exam-day panic comes from surprise, so remove the surprises. Candidates who have sat at least one full mock in exam order, Listening once, three skills back to back, no pausing, already know what minute 120 feels like. Everyone else finds out in the real test.",
        ],
        bullets: [
          "Treat each section as a fresh start. A bad Listening part is four or five marks, not the test.",
          "In Listening, if you miss an answer, let it go and move to the next question immediately. Chasing it costs you the next two.",
          "In Reading, give up on any question you cannot locate in about 90 seconds and come back at the end.",
          "If your heart rate climbs, stop for three slow breaths. It costs fifteen seconds and gives you back the next ten minutes.",
          "Do not compare answers with other candidates during a Speaking wait or afterwards. It changes nothing and unsettles you before your interview.",
        ],
      },
      {
        heading: "Taking IELTS Online at home instead?",
        paragraphs: [
          "Exam day for IELTS Online is different in practice and the same in strictness. You download the test software in advance, check that your computer meets the system requirements, and log in early, because late candidates may not be allowed to start. A phone or tablet camera is used for a room scan before the test and then switched off and put away. The clock is on screen.",
          "IELTS Online is Academic only and is not accepted for UK visas or by every university. Confirm that it is accepted before you book.",
        ],
        links: [
          { label: "IELTS on computer, paper or online: which one to book", href: "/blog/ielts-online-vs-paper-based" },
        ],
      },
      {
        heading: "After the test",
        paragraphs: [
          "Stay in your seat until an invigilator says you can leave, then collect your belongings. Results for the computer-delivered test usually arrive within a few days. If one skill comes in below your target, a One Skill Retake within 60 days may be cheaper than sitting the whole test again.",
        ],
        links: [
          { label: "When IELTS results arrive, how long they are valid, and remarks", href: "/blog/ielts-results-trf-validity-remark" },
          { label: "IELTS One Skill Retake: rules, cost and when it is worth it", href: "/blog/ielts-one-skill-retake-guide" },
        ],
      },
      {
        heading: "Rehearse the day before you live it",
        paragraphs: [
          "The best exam-day preparation is a full dress rehearsal. On IELTSVega you can sit a complete timed mock test in the real order, on screen, with Listening played once. You get an instant band score for every skill, with Writing and Speaking marked criterion by criterion. That way the first time you sit for 2 hours 40 minutes without a break is not the day that counts.",
        ],
        links: [
          { label: "Free IELTS mock tests online, timed like the real exam", href: "/blog/ielts-mock-test-online-free" },
        ],
      },
    ],
    faqs: [
      { q: "What should I bring to the IELTS exam?", a: "Only the passport or national identity card you used to book the test, and water in a clear bottle with no label if you want it. The centre provides pens and paper. Phones, watches, bags, notes and food stay in storage outside the room." },
      { q: "Can I wear a watch in the IELTS exam?", a: "No. Watches of any kind, including ordinary analogue ones and smartwatches, are not allowed in the test room. Every room has a wall clock, and the computer-delivered test shows a countdown timer on screen." },
      { q: "Is there a dress code for IELTS?", a: "No. You can wear whatever you like. Choose something comfortable for nearly three hours of sitting, and wear layers because you cannot control the room temperature." },
      { q: "Can I take water into the IELTS exam?", a: "Yes, but only in a transparent bottle with the label removed. Food is not allowed in the test room, so eat before you arrive." },
      { q: "Is there a break during the IELTS exam?", a: "No. Listening, Reading and Writing run back to back for about 2 hours 40 minutes with no break. You can raise your hand to ask to use the toilet, but there is no scheduled break, so go beforehand." },
      { q: "Is the IELTS Speaking test on the same day as the other sections?", a: "It depends on the centre. Speaking can be on the same day, before or after the written sections, or on a different day up to a week either side. Your booking confirmation states your Speaking time." },
      { q: "What is the IELTS reporting time?", a: "Your test centre sets it, and it is in your confirmation email. No single official reporting time applies to every centre. Arrive early, because check-in includes an ID check and a photo, and late candidates may not be allowed to sit." },
      { q: "What happens if I am late for the IELTS exam?", a: "You may not be allowed to take the test. If the delay is outside your control, contact the test centre immediately. It may offer you the next available test date." },
      { q: "Can I write in capital letters in IELTS?", a: "Yes. Capitals are accepted in Listening and Reading. They are also allowed in Writing, but your punctuation must still make clear where each sentence begins and ends." },
      { q: "What happens if I keep my phone with me during IELTS?", a: "Keeping a mobile phone or other electronic device on you leads to disqualification, even if it is switched off. Hand everything in at check-in." },
    ],
  },
  {
    slug: "computer-delivered-ielts-guide",
    seoTitle: "Computer-Delivered IELTS: On-Screen Guide (2026)",
    title: "Computer-delivered IELTS: a screen-by-screen guide for 2026",
    excerpt:
      "Paper IELTS is gone in most markets. Exactly what the computer-delivered test looks like on screen, the tools you get, and the habits you need to change.",
    category: "Test format",
    date: "August 2026",
    publishedAt: "2026-08-07",
    readMins: 10,
    keywords: [
      "computer based ielts",
      "computer delivered ielts",
      "ielts on computer",
      "cd ielts",
      "ielts online test format",
      "ielts 2026 changes",
      "ielts exam",
      "ielts practice",
      "listening ielts",
      "reading ielts",
    ],
    sections: [
      { paragraphs: ["From mid-2026, IELTS is a computer-delivered test in most markets. The final paper-based date in most locations was 27 June 2026. The content, the timing and the 9-band scale are unchanged. What changed is the interface, and the interface is where a lot of people quietly lose half a band on their first attempt.", "This is what you will actually see, section by section."] },
      { heading: "What is identical to paper", bullets: ["The same four skills, the same question types, the same number of questions.", "The same total time: about 30 minutes for Listening, 60 for Reading, 60 for Writing, 11 to 14 for Speaking.", "Speaking is still a live conversation with a real examiner, in person or by video call at the centre. It is not recorded and marked later, and it is not an AI.", "The same band descriptors and the same marking standards. A Band 7 means exactly what it meant on paper."], links: [{ label: "Every real IELTS change in 2026, and the 2027 rumours that are not true", href: "/ielts-2026-changes" }] },
      { heading: "The screen you get in every section", paragraphs: ["The layout is consistent: the question or passage occupies the main area, a timer sits at the top and turns to a warning colour in the last 10 and 5 minutes, and a numbered question navigator runs along the bottom so you can jump to any question and see which you have answered.", "You also get three tools worth practising with: text highlighting, a notes function, and a review flag on individual questions. Nobody reads your highlights or notes. They exist purely to reproduce what you used to do with a pencil."] },
      { heading: "Listening: the two-minute difference", paragraphs: ["The recording plays once, as always. The change that catches people out is at the end. Paper gave you 10 minutes to transfer answers to an answer sheet. On computer there is no transfer, because you type straight into the answer box, and you get about two minutes to check.", "That is a net gain if you use it correctly. It means typing your answer as you hear it rather than scribbling and copying later. It also means spelling matters in real time, and a misspelt answer is simply wrong. This is the largest source of avoidable Listening loss."] },
      { heading: "Reading: scrolling is the skill", paragraphs: ["The passage sits on one side and the questions on the other, with a draggable divider. Long Academic passages do not fit on one screen, so you scroll, and losing your place while scrolling is the main reason people report that reading feels slower on computer.", "Two habits fix it. Highlight the keywords in each question before you go hunting, so your eye has a target. And answer in passage order wherever the question type allows it, since most IELTS question sets follow the text, so you scroll in one direction rather than jumping."] },
      { heading: "Writing: the word count is free information", bullets: ["You type both tasks. There is a live word count, so the old skill of estimating 250 words by eye is obsolete. Use the count and stop guessing.", "Cut, copy and paste work, so restructuring a paragraph is cheap. Take advantage: write your Task 2 body paragraphs in whatever order they come, then reorder.", "There is no spell-checker and no grammar checker. Proofreading is entirely on you, and it is worth the last three minutes.", "Typing speed matters. If you type under about 30 words per minute, that is a real risk to your Writing band, and it is the single most improvable thing on this list."], links: [{ label: "Free IELTS typing test: check your speed on a copy of the Writing screen", href: "/ielts-typing-test" }] },
      { heading: "Results arrive faster, which changes your planning", paragraphs: ["Computer-delivered results usually arrive within 3 to 5 days, against up to 13 days for paper. If you are working to an application deadline, that shortens the buffer you need. It also means a One Skill Retake, which must happen within 60 days of your original test, is genuinely usable rather than theoretical."] },
      { heading: "The 'Writing on Paper' option", paragraphs: ["In selected markets you can choose to handwrite the Writing component while Listening and Reading run on computer. It is an option at some centres, not the default, and availability varies. If handwriting is genuinely faster for you than typing, check whether your centre offers it before you book, but be aware that you are also giving up the live word count and free editing."] },
      { heading: "Practise on the screen you will sit", paragraphs: ["Familiarity with the interface is worth real marks, and it is free. IELTSVega runs entirely in your browser with a typed Writing editor and word count, on-screen Listening and Reading with highlighting, and full timed mock tests that mirror the computer-delivered experience, plus instant AI band scoring on Writing and Speaking so you know where you actually stand."], links: [{ label: "Computer or paper: which to choose", href: "/blog/ielts-online-vs-paper-based" }, { label: "IELTS test cancelled or a technical problem on test day: what to do", href: "/blog/ielts-test-cancelled-refund-rights" }, { label: "IELTS exam day: check-in, room rules and what to bring", href: "/blog/ielts-exam-day" }] },
    ],
    faqs: [
      { q: "Is IELTS fully computer-based now?", a: "In most markets, yes. Paper-based delivery was retired from mid-2026, with the final paper date in most locations on 27 June 2026. A \"Writing on Paper\" option exists in selected markets, where you handwrite the Writing component while the rest runs on computer." },
      { q: "Is computer-delivered IELTS easier than paper?", a: "It is the same test with the same questions and the same band descriptors, so neither is easier by design. In practice it favours people who type well and are comfortable reading on screen, and it removes handwriting legibility as a risk. Familiarity with the interface is the deciding factor." },
      { q: "Do I still get 10 minutes to transfer Listening answers?", a: "No. That transfer time existed because paper needed an answer sheet. On computer you type answers directly during the recording and get about two minutes at the end to check them, so accurate spelling as you listen matters more." },
      { q: "Is the Speaking test done on a computer too?", a: "No. Speaking remains a live conversation with a certified examiner, either face to face or by video call at the test centre. It is not recorded for later marking and it is not scored by software." },
    ],
  },
  {
    slug: "ielts-one-skill-retake-guide",
    seoTitle: "IELTS One Skill Retake 2026: Retake Rules, Fee & Booking",
    title: "IELTS One Skill Retake: the rules, the 60-day deadline, and who accepts it",
    excerpt:
      "Can you retake IELTS? Yes: the whole test any time, or one skill within 60 days. One Skill Retake rules, the fee in India, how to book, results and validity.",
    category: "Test format",
    date: "August 2026",
    publishedAt: "2026-08-08",
    updatedAt: "2026-12-07",
    readMins: 12,
    keywords: [
      "ielts one skill retake",
      "ielts osr",
      "ielts one skill retake fees in india",
      "how to book ielts one skill retake",
      "ielts one skill retake result",
      "ielts one skill retake accepted universities",
      "retake one ielts section",
      "ielts retake",
      "ielts one skill retake eligibility",
      "can i retake ielts",
      "ielts retake policy",
      "ielts retake fee",
      "ielts 2026 changes",
    ],
    sections: [
      { paragraphs: ["You needed 7.0 in every skill. You got 7.5, 7.5, 7.5 and 6.5 in Writing. Until recently that meant sitting the entire three-hour exam again and paying the whole fee to fix one number. IELTS One Skill Retake (often shortened to OSR) ends that: you re-sit the single skill that let you down and receive an additional Test Report Form with the new score.", "It is genuinely useful, and it comes with specific rules that people get caught by: a hard 60-day deadline, one retake per test, and an acceptance question you have to settle before you pay. Here is all of it, including the fee, how to book and what happens if the retake goes worse."] },
      { heading: "Can you retake IELTS? The two ways, side by side", paragraphs: ["Yes, in two ways. You can sit the full test again as often as you like, or, if only one skill fell short on a computer-delivered test, retake that one skill within 60 days. The rules for each differ on almost every point, so settle which one fits before you pay."], table: { caption: "IELTS retake policy: full re-sit vs One Skill Retake", headers: ["", "Full IELTS re-sit", "One Skill Retake"], rows: [["How often", "No limit on attempts", "Once per full test"], ["Waiting period", "None: book the next available date", "Must be sat within 60 days of the original test"], ["What you sit", "All four skills", "One skill: Listening, Reading, Writing or Speaking"], ["Which tests qualify", "Any", "IELTS on computer at a participating centre (not IELTS Online)"], ["Fee in India (IDP)", "INR 19,000", "INR 12,650"], ["Your result", "A new Test Report Form that replaces the old one", "An extra Test Report Form; the original stays valid"], ["Validity", "Two years from the new test date", "Two years from the original test date"]] } },
      { heading: "IELTS One Skill Retake: the eligibility rules", bullets: ["Your original test must have been IELTS on computer, taken at a centre that offers One Skill Retake. Since full paper-based IELTS was withdrawn in most markets in 2026, computer is now the default rather than a restriction.", "A test taken with the Writing on Paper option counts. IELTS confirmed in March 2026 that One Skill Retake is available for Writing on Paper, but the retake must use the same delivery mode as the original test: if you handwrote Writing, a Writing retake is handwritten too.", "The at-home IELTS Online test does not qualify. The British Council describes One Skill Retake only for a full IELTS on computer test sat at a participating centre, and the retake itself is also sat at a centre.", "You must sit the retake within 60 days of your original test date. The official terms say there are no exceptions to this rule.", "You get one One Skill Retake per full test. You cannot retake a second skill, or the same skill twice, against the same original test.", "You retake exactly one skill: Listening, Reading, Writing or Speaking.", "It is offered for both IELTS Academic and General Training. IELTS on computer for UKVI is eligible in selected locations only.", "There is no minimum band required. You do not need to have nearly passed.", "Book with the same passport you used for the original test. A different ID document can stop you sitting the retake."] },
      { heading: "How much does IELTS One Skill Retake cost?", paragraphs: ["There is no single global price. Each test centre sets its own fee, and you see the exact amount in your test taker portal before you pay. It is always cheaper than a full test, but not dramatically: in India it costs about two-thirds of the full fee."], table: { caption: "IELTS One Skill Retake fee in India vs a full test (IDP India, checked 7 December 2026). IDP lists INR 13,900 for One Skill Retake and INR 20,900 for a full test from 1 January 2027", headers: ["Booking", "Fee in India"], rows: [["IELTS One Skill Retake (Academic or General Training)", "INR 12,650"], ["IELTS One Skill Retake for UKVI", "INR 12,650"], ["Full IELTS on Computer test", "INR 19,000"], ["Full IELTS on Computer for UKVI", "INR 19,250"]] }, links: [{ label: "IELTS exam fee in 2026, country by country", href: "/blog/ielts-exam-fee-2026" }, { label: "IELTS fee increase 2027: what One Skill Retake costs from 1 January", href: "/blog/ielts-fee-increase-2027" }] },
      { heading: "Where One Skill Retake is available", paragraphs: ["One Skill Retake is offered at participating IELTS on computer centres in most markets, including every city in India where IDP runs computer-delivered tests, and the list keeps growing. It is not offered at every centre, and several prep guides report that it is not available in the United States, so check before you book your full test, not after.", "The quickest check is your test taker portal: if your test is eligible, a Retake option appears next to each skill on your results page. If it is not there, ask your centre why before planning around it."], links: [{ label: "How to book the IELTS test and pick a centre", href: "/blog/how-to-book-ielts-test" }, { label: "If your IELTS test or retake is cancelled: refund, rebooking and the 60-day window", href: "/blog/ielts-test-cancelled-refund-rights" }] },
      { heading: "How to book IELTS One Skill Retake", bullets: ["Wait for your full test results. You cannot book a retake until the original result is issued.", "Log in to the test taker portal of the provider you booked with (IDP or British Council) and open your results.", "Click Retake next to the one skill you want to improve.", "Choose a date and session. The retake itself, not just the booking, must fall within 60 days of your original test date.", "Pay the fee shown and confirm. Bring the same passport on the day.", "If you also want a remark on the original test, submit that first: in India, an Enquiry on Results on the original must be made before you register for the retake."] },
      { heading: "One Skill Retake results: when they arrive and which TRF you use", paragraphs: ["One Skill Retake results normally arrive in 3 to 5 calendar days, the same turnaround as any computer-delivered test, though a centre can take longer if extra checks are needed.", "You receive an additional Test Report Form with its own unique TRF number. It shows the new score for the skill you retook, your other three scores from the original sitting, and a recalculated overall band. Your original Test Report Form stays valid. You decide which of the two to send to a university or visa authority.", "Watch the validity date. Both reports are valid for two years from your original test date, not from the retake, so a retake does not restart the clock. If your original test was 20 months ago when you apply, the new report has about four months left too."], links: [{ label: "How the overall IELTS band score is calculated", href: "/blog/how-ielts-band-score-is-calculated" }] },
      { heading: "What if your One Skill Retake score is lower?", paragraphs: ["It can happen. The official terms are explicit that the retaken skill can go up, down or stay the same, and the overall band on the new report is recalculated from it, so that can drop too.", "A lower result does not cost you your original score. Because the original Test Report Form remains valid, you simply keep using it. What you do lose is the fee and your one retake for that test, which is why the decision to sit it should rest on evidence that the skill has actually improved, not on the calendar."] },
      { heading: "Who accepts IELTS One Skill Retake?", paragraphs: ["This is the part that matters most and gets the least attention. A One Skill Retake produces a valid Test Report Form, but the organisation receiving it decides whether it will accept a score assembled from two sittings.", "Acceptance is broad. The British Council says thousands of organisations accept it, including leading universities in Australia, the USA, Canada and the UK. In Australia, the Department of Home Affairs accepts it for most visa subclasses, as do Ahpra, Engineers Australia and Chartered Accountants ANZ. UKVI accepts it for computer-delivered tests in selected locations.", "Some immigration routes and professional registration bodies still require all four skills from a single test date. Check with your specific university, employer, visa route or registration body before you pay. If they require a single sitting, a One Skill Retake result is worth nothing to them."], links: [{ label: "IELTS score for Australia PR", href: "/blog/ielts-score-for-australia-pr" }, { label: "IELTS score for Canada Express Entry", href: "/blog/ielts-score-for-canada-express-entry" }, { label: "IELTS for UKVI vs IELTS Academic", href: "/blog/ielts-ukvi-vs-ielts-academic" }] },
      { heading: "One Skill Retake vs a remark (Enquiry on Results)", paragraphs: ["If you think the examiner got it wrong rather than you, a remark is the cheaper first move. If you know you underperformed, a remark will not help and a retake will. The two can be combined, but the order matters."], table: { caption: "IELTS One Skill Retake vs Enquiry on Results", headers: ["", "One Skill Retake", "Enquiry on Results (remark)"], rows: [["What it does", "You sit one skill again", "Your existing answers are marked again"], ["Deadline", "Sit it within 60 days of the test", "Apply within six weeks of the test"], ["Can the score go down?", "Yes, but your original TRF stays valid", "No, it stays the same or goes up"], ["Fee", "Set by the centre (INR 12,650 in India)", "Set by the centre, refunded if your band changes"], ["Best when", "You know why you lost marks and have fixed it", "You scored well below your usual level in Writing or Speaking"]] }, links: [{ label: "How long an IELTS remark takes, and when it is worth it", href: "/blog/ielts-results-trf-validity-remark" }] },
      { heading: "Is IELTS One Skill Retake worth it?", bullets: ["One skill is below requirement and the other three are comfortably above. Classic case, clear yes.", "Two skills are short. It cannot help you, because you can only retake one. Book a full test.", "Your weak skill is Speaking or Writing. These are the most improvable in a few weeks of focused work with feedback, so a retake has the best odds.", "Your weak skill is Listening or Reading and you missed by one or two raw marks. Often fixable with targeted question-type practice and spelling discipline.", "You are close to the 60-day deadline and have not improved yet. Do not burn the retake to meet a deadline. An unimproved retake is a wasted fee and it uses up your one attempt."] },
      { heading: "How to prepare for your One Skill Retake in 60 days", paragraphs: ["Sixty days is enough to move one skill by half to a full band if you spend it on that skill alone. Do not revise everything. Diagnose the specific loss first, then drill that, under time, with feedback on every attempt.", "Writing: find out which of the four criteria held you back. Task Response and Grammatical Range and Accuracy are the usual culprits at 6.5. Speaking: record yourself on full Part 2 and Part 3 answers and check them against the descriptors for fluency and lexical range. Reading: identify the question type that costs you, which is most often True/False/Not Given or Matching Headings. Listening: work on spelling and on the section where your marks drop away.", "The biggest waste of a retake window is general practice. You already know your other three skills are fine. Spend all of it on the one number that has to move."], links: [{ label: "Why Writing gets stuck at 6.5", href: "/blog/writing-mistakes-stuck-at-6-5" }, { label: "IELTS Speaking band descriptors explained", href: "/blog/ielts-speaking-band-descriptors" }, { label: "IELTS True/False/Not Given strategy", href: "/blog/ielts-true-false-not-given" }, { label: "IELTS Matching Headings strategy", href: "/blog/ielts-matching-headings" }, { label: "IELTS Listening strategies", href: "/blog/ielts-listening-strategies" }] },
      { heading: "Can you just retake the whole test instead?", paragraphs: ["Yes, and for many candidates it is the better option. There is no limit on how many times you can sit IELTS, and no mandatory waiting period between attempts: you can rebook as soon as there is a seat, subject only to your centre's calendar. You pay the full test fee each time, and your new Test Report Form replaces the old one rather than being combined with it.", "A full re-sit is the right call when two or more skills are short, when the gap is more than half a band, when your 60-day One Skill Retake window has already closed, or when the organisation receiving your score will not accept a combined report. It is also the only route if your original test was paper-based.", "A One Skill Retake is the right call when exactly one skill is short, you know why, and you can name what you would do differently. If you cannot name it, the retake will reproduce the same band and you will have paid for the privilege."], links: [{ label: "Plan the preparation before you rebook", href: "/blog/ielts-4-week-study-plan" }, { label: "When a remark is worth trying first", href: "/blog/ielts-results-trf-validity-remark" }] },
      { heading: "Fix the one skill that is costing you", paragraphs: ["A retake window is short and narrow, which is exactly the situation targeted practice is for. On IELTSVega you can drill one skill by question type, sit timed single sections rather than whole tests, and get instant AI band scoring on Writing and Speaking against all four official criteria, so you know before you rebook whether the number has actually moved."] },
    ],
    faqs: [
      { q: "What is IELTS One Skill Retake?", a: "It lets you re-sit a single section of IELTS, either Listening, Reading, Writing or Speaking, instead of the full test, and receive an updated Test Report Form combining your new score with the other three from your original sitting." },
      { q: "How long do I have to book a One Skill Retake?", a: "You must sit it within 60 days of your original test date, and there are no exceptions to that rule. Your original test must have been IELTS on computer, including one with the Writing on Paper option, at a centre that offers One Skill Retake, and you can use it once per full test." },
      { q: "How long do IELTS One Skill Retake results take?", a: "Results normally arrive within 3 to 5 calendar days of the retake, the same as a full computer-delivered test. You get an additional Test Report Form with its own TRF number, and your original Test Report Form stays valid." },
      { q: "Can my score go down after a One Skill Retake?", a: "The retaken skill can go up, down or stay the same, and the overall band on the new report is recalculated. Your original Test Report Form remains valid, though, so you can keep using it and send whichever report is better." },
      { q: "Is IELTS One Skill Retake free?", a: "No. It is a paid booking with its own fee set by each test centre. In India it costs INR 12,650 through IDP, against INR 19,000 for a full IELTS on computer test." },
      { q: "Can I use One Skill Retake for UKVI?", a: "In selected locations, yes. UKVI accepts One Skill Retake for IELTS on computer, and IDP India lists a One Skill Retake for UKVI at INR 12,650. Check that your centre offers it for UKVI before you book." },
      { q: "Do universities accept IELTS One Skill Retake?", a: "Most universities do, but acceptance is decided by the receiving organisation, and some immigration authorities and professional bodies require all four skills from one sitting. Confirm with your specific institution or visa route before you pay for the retake." },
      { q: "Is there a minimum score needed to qualify for One Skill Retake?", a: "No. There is no minimum band requirement. Any candidate who sat a computer-delivered test can book a retake of one skill within the 60-day window, regardless of the original scores." },
      { q: "Can I retake IELTS as many times as I want?", a: "Yes. There is no limit on the number of attempts and no mandatory waiting period between them, so you can rebook as soon as your test centre has a seat. You pay the full fee each time, and each new Test Report Form replaces the previous one rather than being merged with it. The practical limit is preparation: sitting the test again without changing anything about how you prepare generally reproduces the same band." },
      { q: "How much does IELTS One Skill Retake cost?", a: "Centres set their own price, so it varies by country. In India it is INR 12,650 through IDP, about two-thirds of the INR 19,000 full test fee. Weigh it against a full re-sit: if more than one skill is short, paying for a One Skill Retake first and a full test afterwards costs more than going straight to the re-sit." },
      { q: "Can I take IELTS One Skill Retake online?", a: "You book it online, through your test taker portal, but you sit it at a test centre. The at-home IELTS Online test is not eligible: One Skill Retake is offered for a full IELTS on computer test taken at a participating centre." },
      { q: "Is a One Skill Retake result valid for two years?", a: "It is valid for two years from your original test date, not from the date of the retake. Both the new Test Report Form and the original are valid for the same period, so retaking one skill does not extend how long your scores can be used." },
      { q: "How many times can you take a One Skill Retake?", a: "Once per full test. You cannot request a second One Skill Retake against the same original test, whether for the same skill or a different one. A further attempt means sitting a full test again, which then opens its own new 60-day window." },
    ],
  },
  {
    slug: "ielts-writing-on-paper-option",
    seoTitle: "IELTS Writing on Paper: The Hybrid Option Explained",
    title: "IELTS 'Writing on Paper': who should take the hybrid option?",
    excerpt:
      "The hybrid format lets you handwrite Writing while Listening and Reading run on computer. What you gain, what you give up, and how to decide before booking.",
    category: "Test format",
    date: "August 2026",
    publishedAt: "2026-08-09",
    readMins: 7,
    keywords: [
      "ielts writing on paper",
      "ielts hybrid format",
      "paper based ielts discontinued",
      "ielts handwriting",
      "ielts 2026 changes",
      "computer based ielts",
      "ielts writing",
      "ielts exam",
      "ielts writing task 2",
      "ielts practice",
    ],
    sections: [
      { paragraphs: ["Paper-based IELTS is gone in most markets, but the format that replaced it is not purely digital everywhere. In selected markets, centres offer a hybrid option: Listening and Reading on computer, Writing by hand. If you have spent years writing essays with a pen, this looks like a lifeline. Sometimes it is. Often it is not.", "Here is an honest account of what you gain and what you give up."] },
      { heading: "What the hybrid option actually is", bullets: ["Listening and Reading are delivered on computer, exactly as in the standard computer-delivered test.", "Writing Task 1 and Task 2 are handwritten on paper in the test room.", "Speaking is unchanged: a live conversation with an examiner.", "Marking, band descriptors and the 9-band scale are identical. The format has no effect on how your work is scored.", "It is an option at selected centres in selected markets, not a global default. Availability changes, so confirm with your centre before booking."] },
      { heading: "What you gain by handwriting", paragraphs: ["If you genuinely write faster than you type, that is a real advantage under a 60-minute limit, and it is the only advantage that matters much. Some candidates also plan better on paper: arrows, brackets and crossings-out are quicker than restructuring a paragraph in a text box, and a visible plan in the margin costs nothing.", "There is also a comfort argument. If every practice essay you have ever written was handwritten, test day is not the moment to change the motor skill."] },
      { heading: "What you give up", bullets: ["The live word count. You are back to estimating 150 and 250 words, and under-length answers are penalised. You will need to know your own words-per-line figure and count lines.", "Free editing. Moving a sentence means crossing out and rewriting, which costs time and looks messy.", "Legibility as a non-issue. Examiners mark what they can read. Handwriting that degrades under time pressure genuinely costs marks.", "Results speed, potentially. Handwritten scripts can take longer to reach an examiner, so check the turnaround your centre quotes rather than assuming the 3 to 5 day computer timeline."] },
      { heading: "How to decide in ten minutes", paragraphs: ["Run one test. Write a full Task 2 essay by hand under 40 minutes, then type another one on a different prompt under 40 minutes. Count the words in each and read both back the next day.", "If typing produced more words at the same quality, take the standard computer-delivered test and stop thinking about it. If handwriting produced noticeably more, and someone else can read it comfortably, the hybrid option is worth seeking out. If they are close, take the computer version, because the word count and free editing are worth more than a small speed edge."] },
      { heading: "If you take the computer version, fix typing first", paragraphs: ["Typing speed is the most improvable variable in this entire decision. Most people who prefer handwriting prefer it because they type at 20 to 25 words per minute, and that is fixable in two weeks of ten-minute daily drills. At 40 words per minute the handwriting advantage disappears entirely, and you keep the word count, the editing and the legibility.", "Do not choose a rarer, less available test format to work around a problem you could solve before your test date."], links: [{ label: "Take the free IELTS typing test to see where you stand", href: "/ielts-typing-test" }] },
      { heading: "Practise in the format you will actually sit", paragraphs: ["Whichever you choose, practise that way. If you are taking the standard computer-delivered test, write your practice essays in a typed editor with a word count and no spell-checker, exactly as IELTSVega's Writing practice works, and get instant AI band scores against Task Response, Coherence and Cohesion, Lexical Resource and Grammatical Range and Accuracy so you know the essay lands before the format question ever matters."] },
    ],
    faqs: [
      { q: "Is paper-based IELTS still available in 2026?", a: "Not as a full paper test in most markets. Paper-based delivery was retired from mid-2026, with the final date in most locations on 27 June 2026. What remains in selected markets is a hybrid \"Writing on Paper\" option, where only the Writing component is handwritten." },
      { q: "Does handwriting my IELTS Writing affect my score?", a: "Not by design. The band descriptors and marking are identical. In practice, handwriting can cost marks indirectly if it becomes hard to read under time pressure, or if you misjudge the word count without a live counter." },
      { q: "How do I know if my test centre offers Writing on Paper?", a: "Check your centre's booking page or contact them directly before you pay. It is offered in selected markets and at selected centres only, and availability changes, so do not assume it is on the menu where you are." },
      { q: "Should I choose handwriting or typing for IELTS Writing?", a: "Test it. Write one full Task 2 essay by hand and one typed, both under 40 minutes, and compare word count and quality. Unless handwriting is clearly faster and clearly legible, take the computer version for the live word count and free editing." },
    ],
  },
  {
    slug: "ielts-ukvi-vs-ielts-academic",
    seoTitle: "IELTS for UKVI vs IELTS Academic: Which Do You Need?",
    title: "IELTS for UKVI vs IELTS Academic: which one does your visa need?",
    excerpt:
      "The difference between IELTS Academic and IELTS for UKVI: same test, stricter centre. Fees, test day, validity, and which one your UK visa needs.",
    category: "Requirements",
    date: "August 2026",
    publishedAt: "2026-08-11",
    updatedAt: "2026-11-26",
    readMins: 11,
    keywords: [
      "ielts ukvi",
      "ielts for ukvi",
      "ukvi ielts vs ielts academic",
      "difference between ielts academic and ukvi",
      "ielts life skills",
      "uk student visa ielts requirement",
      "secure english language test",
      "ielts academic",
      "ielts general",
      "ielts exam",
      "ielts practice",
    ],
    sections: [
      { paragraphs: ["This is the single most expensive mistake in IELTS, and it happens before you sit a single question. IELTS for UKVI and IELTS Academic contain the same test, the same questions and the same marking, but they are different bookings, taken at different approved centres, producing different report forms. If your visa route requires UKVI and you booked standard IELTS, your result cannot be used and you pay again.", "Here is how to work out which one you need."] },
      { heading: "The four things you can book", bullets: ["IELTS Academic: university and college admission, and professional registration. Accepted worldwide.", "IELTS General Training: work, migration and secondary education in countries such as the UK, Australia, Canada and New Zealand.", "IELTS for UKVI (Academic or General Training): the same two tests, delivered under UK Home Office conditions at approved centres, as a Secure English Language Test.", "IELTS Life Skills (A1, A2, B1): a short Speaking and Listening only test for specific UK visa routes such as family visas and settlement. It gives a pass or fail, not a band score."], links: [{ label: "IELTS Academic vs General Training: which module you need", href: "/blog/ielts-academic-vs-general-training" }] },
      {
        heading: "IELTS Academic vs IELTS for UKVI at a glance",
        table: {
          caption: "IELTS Academic compared with IELTS for UKVI Academic. India fees from IDP India, checked October 2026.",
          headers: ["", "IELTS Academic", "IELTS for UKVI Academic"],
          rows: [
            ["Questions, timing and marking", "Standard IELTS", "Identical"],
            ["Band score scale", "0 to 9", "0 to 9, read the same way"],
            ["Where you sit it", "Any IDP or British Council centre, or at home with IELTS Online", "Only at a UK Home Office approved SELT centre"],
            ["Format", "On computer (paper withdrawn from mid-2026)", "On computer only, no Writing on Paper option"],
            ["Test-day security", "Standard ID and photo check", "Extra identity checks, biometrics for the Home Office, CCTV before and during the test"],
            ["Report form", "Standard Test Report Form", "Shows the approved UKVI centre and can be verified by a visa caseworker"],
            ["Fee in India", "INR 19,000", "INR 19,250"],
            ["Accepted for a UK visa", "Only where your university assesses your English itself", "Yes, for every route that asks for a SELT"],
            ["Accepted outside the UK", "Yes", "Yes, as an ordinary IELTS result"],
          ],
        },
      },
      { heading: "The difference between IELTS Academic and IELTS for UKVI", paragraphs: ["Not the content. The test is identical. What differs is the administration: UKVI tests run only at centres approved by the UK Home Office, under additional identity and security requirements, and the centre reports your test details to the Home Office. Your Test Report Form carries a unique reference number that a caseworker can verify.", "The price gap is smaller than most people expect. In India, IDP lists IELTS for UKVI at INR 19,250 against INR 19,000 for standard IELTS on computer, a difference of INR 250. In some other countries the premium is closer to 10%, so check your local fee page. UKVI IELTS also became computer-only in early 2026, ahead of the wider move away from paper. The cut-over was set country by country, between February and March 2026."], links: [{ label: "IELTS exam fee in 2026, country by country", href: "/blog/ielts-exam-fee-2026" }, { label: "Computer-delivered IELTS: what the test looks like on screen", href: "/blog/computer-delivered-ielts-guide" }] },
      { heading: "What happens differently on test day", paragraphs: ["The questions are the same, but the room is not. Expect a longer check-in. Your passport is checked against your booking, your photo is taken, and biometric data is collected for identity checks on behalf of the Home Office. CCTV records the test room before and during the test. The British Council's privacy notice says the footage is kept by the centre for 60 days, for security and malpractice checks.", "None of this changes how you are marked, but it does change the morning. Arrive early, bring the exact passport you booked with, and do not carry anything into the room that you would not want to explain on camera. Approved UKVI centres are also fewer than standard centres, so you may have to travel to another city for a date."], links: [{ label: "How to book the IELTS test, step by step", href: "/blog/how-to-book-ielts-test" }] },
      { heading: "Do you actually need UKVI?", paragraphs: ["Two questions decide it. First: are you applying to the UK Home Office for a visa, as opposed to applying to a university? Second: has your university told you it can assess your English itself?", "Many UK universities are permitted to assess English proficiency for degree-level students and will accept standard IELTS Academic. Many still require UKVI. The university's own admissions page is the authority here, not a general article, and it is worth asking admissions directly in writing. For Skilled Worker, family and settlement routes you are dealing with the Home Office directly, and UKVI or Life Skills is required.", "IELTS is not the only test the Home Office accepts. Its approved list also includes PTE Academic UKVI, LanguageCert SELT, Skills for English UKVI and Trinity's SELT. They are all valid for a UK visa, but your university may accept only some of them."], links: [{ label: "IELTS vs PTE vs Duolingo: which test fits your plan", href: "/blog/ielts-vs-pte-vs-duolingo" }] },
      { heading: "IELTS Online is not accepted for a UK visa", paragraphs: ["IELTS Online is the at-home version of IELTS Academic, and it is a common and expensive mistake for UK applicants. It is not on the Home Office list of approved Secure English Language Tests. The only IELTS tests on that list are IELTS for UKVI and IELTS Life Skills, sat at an approved centre.", "Some universities accept IELTS Online for admission, but that does not carry over to the visa. If you need a UK visa, book IELTS for UKVI at a centre, even if your university would have accepted the at-home test."], links: [{ label: "IELTS on computer or paper, and how IELTS Online differs", href: "/blog/ielts-online-vs-paper-based" }] },
      { heading: "The scores the UK asks for", bullets: ["Degree-level Student visa: CEFR B2, which on IELTS for UKVI means at least 5.5 in each of the four skills. That is a per-skill minimum, not an overall average.", "From 8 January 2026, first-time Skilled Worker, Scale-up and High Potential Individual applicants must meet B2 rather than the previous B1, again meaning 5.5 in every skill.", "Below degree level, the requirement is usually B1, meaning 4.0 in each skill on IELTS for UKVI.", "Settlement (ILR) applications made on or after 26 March 2027 need B2 rather than B1, which in practice means IELTS for UKVI with 5.5 in each skill.", "Universities set their own, higher, requirements on top of the visa minimum, commonly 6.5 to 7.0 overall with 6.0 or 6.5 in Writing.", "Always check the current Home Office guidance and your institution's page. Thresholds change, and 2026 already moved one of them."], links: [{ label: "What IELTS band 5.5 means", href: "/ielts-band-scores" }, { label: "Every IELTS change in 2026", href: "/ielts-2026-changes" }, { label: "How long the UK Graduate visa lasts after the 2026 Budget", href: "/blog/uk-graduate-visa-2-years-or-18-months-2026" }, { label: "UK ILR English rises to B2 in March 2027", href: "/blog/uk-ilr-b2-english-requirement-2027" }] },
      { heading: "The per-skill trap", paragraphs: ["An overall 6.5 with 5.0 in Writing does not meet a B2 requirement, because B2 is defined per skill. Candidates fail visa applications on this constantly, having comfortably exceeded the overall figure. Read your requirement carefully and find the lowest number you are allowed to score in any single skill, then treat that as your real target."], links: [{ label: "IELTS band score calculator", href: "/ielts-band-score-calculator" }] },
      { heading: "How to book IELTS for UKVI", paragraphs: ["In India, all IELTS tests are booked through IDP. The British Council stopped selling IELTS in India in 2021. On the booking page, choose IELTS for UKVI rather than IELTS on computer, then choose Academic or General Training. Those are two separate choices, and the first one is where people go wrong. Pick an approved centre, upload the passport you will bring on the day, and pay INR 19,250.", "Changing a UKVI booking is stricter than changing a standard one. You get one transfer per booking, only if you ask more than 14 days before the test, to a new date within three months, and there is an administration fee. Inside 14 days, a transfer counts as a cancellation. Check the details in your own booking before you commit to a date."], links: [{ label: "IELTS exam dates and slot booking in 2026", href: "/blog/ielts-exam-dates-slot-booking-2026" }] },
      { heading: "How long a UKVI result is valid", paragraphs: ["For a UK visa, your result must have been awarded in the two years before the date you apply. That counts from the date you apply, not the date you travel. If your test is 22 months old, you have about two months to submit, not two years.", "If one skill lands below your threshold, IELTS for UKVI on computer accepts One Skill Retake in selected locations, so you can re-sit only that skill rather than the whole test. If you think a band was marked wrongly, an Enquiry on Results is the other route, and it cannot lower your score."], links: [{ label: "IELTS One Skill Retake: fee, rules and when it is worth it", href: "/blog/ielts-one-skill-retake-guide" }, { label: "IELTS results, TRF validity and remarks", href: "/blog/ielts-results-trf-validity-remark" }] },
      { heading: "Can you use a UKVI result outside the UK?", paragraphs: ["Yes. An IELTS for UKVI result is an ordinary IELTS result with extra security around it, so universities, employers and immigration authorities outside the UK read it in the same way. Canada and Australia accept it as IELTS, provided the module is right. Canada's Express Entry needs General Training, while Australia's skilled visas accept either module.", "This changes the decision for anyone still choosing between countries. If the UK is possible, booking UKVI keeps every option open, and in India it costs only INR 250 more. Confirm with each institution that it accepts the UKVI version, because a few admission pages still list only standard IELTS."], links: [{ label: "IELTS score for Canada PR: the CLB chart", href: "/blog/ielts-score-for-canada-express-entry" }, { label: "IELTS score for Australia PR", href: "/blog/ielts-score-for-australia-pr" }] },
      { heading: "Practise for the per-skill minimum", paragraphs: ["If your requirement is per-skill, your weakest skill is the only one that matters. On IELTSVega you can see your band by skill after every practice set and mock test, get instant AI scoring on Writing and Speaking against all four criteria, and drill the one skill sitting below your threshold, which is exactly where visa applications are won or lost."], links: [{ label: "Build a UKVI study plan", href: "/blog/ielts-4-week-study-plan" }, { label: "IELTS Writing practice online with AI band scores", href: "/blog/ielts-writing-practice-online" }] },
    ],
    faqs: [
      { q: "What does UKVI mean in IELTS?", a: "UKVI stands for UK Visas and Immigration, the part of the UK Home Office that decides visa applications. IELTS for UKVI is the version of IELTS it approves as a Secure English Language Test (SELT) for visas that need one. The questions and marking are the same as ordinary IELTS; what changes is where you sit it and how your result is reported." },
      { q: "Is IELTS for UKVI Academic or General Training?", a: "Either. IELTS for UKVI comes in an Academic version and a General Training version, plus IELTS Life Skills (A1, A2 or B1) for some family and settlement routes. Students going to a UK university usually book IELTS for UKVI Academic; work routes usually accept either, so check what your visa or sponsor names." },
      { q: "IELTS UKVI vs normal IELTS: what is the difference?", a: "The test itself is the same: four skills, the same questions and the same band scores. Normal IELTS is accepted by universities and most employers. IELTS for UKVI is sat at a Home Office approved centre with stricter identity checks, costs slightly more, and is the version a UK visa asks for when it needs a SELT. If your UK university can assess your English itself, normal IELTS Academic may be enough, so ask the university before paying for UKVI." },
      { q: "What is the difference between IELTS for UKVI and IELTS Academic?", a: "The test content, questions and marking are identical. IELTS for UKVI is delivered at UK Home Office approved centres under extra identity and security requirements, and your details are reported to the Home Office. It costs slightly more and produces a Test Report Form a visa caseworker can verify." },
      { q: "Do I need IELTS for UKVI for a UK student visa?", a: "It depends on your institution. Many UK universities can assess English themselves for degree-level courses and accept standard IELTS Academic; many still require UKVI. Confirm with your university's admissions team in writing before booking, because the wrong booking cannot be used." },
      { q: "What IELTS score do I need for a UK Skilled Worker visa?", a: "From 8 January 2026, first-time Skilled Worker, Scale-up and High Potential Individual applicants must meet CEFR B2, which on IELTS for UKVI means at least 5.5 in each of the four skills. It is a per-skill minimum, so an overall 6.5 with 5.0 in one skill does not qualify." },
      { q: "What is IELTS Life Skills?", a: "A short Speaking and Listening only test at level A1, B1 or B2, used for specific UK visa routes such as family visas and settlement. It results in a pass or fail rather than a band score, and it is not accepted for university admission." },
      { q: "Is IELTS for UKVI harder than IELTS Academic?", a: "No. The questions, timing and marking are identical, and a band 6.5 means the same on both. Only the conditions differ: an approved centre, longer identity checks and CCTV in the room. Some candidates find that stricter check-in stressful, so arrive early." },
      { q: "Is IELTS for UKVI accepted in other countries?", a: "Yes. A UKVI result is a normal IELTS result with extra security, so it is accepted wherever IELTS is, including universities and immigration in Canada and Australia, as long as you took the module they ask for. Confirm with the institution, because a few admission pages list only standard IELTS." },
      { q: "Can I use IELTS Academic for a work visa?", a: "For a UK work visa, only if it is IELTS for UKVI: either the Academic or the General Training module works for Skilled Worker, at 5.5 in each skill. Outside the UK it depends on the country. Australia's skilled visas accept Academic or General Training, but Canada's Express Entry accepts General Training only." },
      { q: "Is IELTS Online accepted for a UK visa?", a: "No. IELTS Online, the at-home test, is not on the Home Office list of approved Secure English Language Tests. For a UK visa you need IELTS for UKVI or IELTS Life Skills, taken at an approved test centre." },
      { q: "How long is an IELTS for UKVI result valid for a UK visa?", a: "Two years. The Home Office needs your result to have been awarded in the two years before the date you apply, so count back from your application date, not your travel date." },
    ],
  },
  {
    slug: "ielts-score-for-canada-express-entry",
    seoTitle: "IELTS Score for Canada PR: CLB Chart & CRS Points",
    title: "IELTS score for Canada PR: the CLB chart and what it costs you in points",
    excerpt:
      "How IELTS bands convert to CLB levels for Express Entry, why CLB 9 is the real target, and how many CRS points each half-band is actually worth.",
    category: "Requirements",
    date: "August 2026",
    publishedAt: "2026-08-12",
    readMins: 9,
    keywords: [
      "ielts score for canada pr",
      "clb chart ielts",
      "ielts for express entry",
      "ielts score for canada",
      "canada pr english requirement",
      "ielts general training",
      "crs score ielts",
      "ielts score",
      "band ielts",
      "ielts practice",
    ],
    sections: [
      { paragraphs: ["For Canadian permanent residence, IELTS is not a pass or fail. It is a points machine. Your bands convert to Canadian Language Benchmark levels, and CLB levels convert to CRS points, which decide whether you are invited to apply. Understanding the conversion is worth more than any amount of general study, because it tells you exactly which half-band to chase.", "Note that for Express Entry you need IELTS General Training, not Academic. Academic is for study and professional registration."] },
      { heading: "The IELTS to CLB conversion", bullets: ["CLB 10: Listening 8.5, Reading 8.0, Writing 7.5, Speaking 7.5", "CLB 9: Listening 8.0, Reading 7.0, Writing 7.0, Speaking 7.0", "CLB 8: Listening 7.5, Reading 6.5, Writing 6.5, Speaking 6.5", "CLB 7: Listening 6.0, Reading 6.0, Writing 6.0, Speaking 6.0", "CLB 6: Listening 5.5, Reading 5.0, Writing 5.5, Speaking 5.5", "Your CLB is set per skill, and your overall level is your lowest skill. Confirm the current table on the official Government of Canada site before you plan around it."] },
      { heading: "Why Listening is the odd one out", paragraphs: ["Look at the CLB 9 row again: you need 8.0 in Listening but only 7.0 in Reading, Writing and Speaking. Listening carries the highest bar at almost every level, and it is the skill candidates most often neglect because it feels passive.", "The good news is that Listening is also the fastest skill to improve, because most losses are mechanical: spelling, plurals, word limits, and losing the thread during a transition. Fixing those is a matter of drilling, not of learning English."] },
      { heading: "The minimum versus the real target", paragraphs: ["The Federal Skilled Worker Program requires CLB 7, which is a flat 6.0 in every skill. That makes you eligible. It does not make you competitive: recent all-programme draws have generally required CRS scores in roughly the 470 to 540+ range, and CLB 7 leaves a large number of points on the table.", "CLB 9 is the target that matters. It unlocks the maximum core language points and, critically, the skill transferability bonuses that pair language with education and work experience. The step from CLB 7 to CLB 9 is frequently worth more CRS points than any other single thing an applicant can change."], links: [{ label: "Canada study permit cap 2027 and the PGWP IELTS rule", href: "/blog/canada-study-permit-cap-2027" }] },
      { heading: "Where the points actually are", bullets: ["Core language points rise steeply from CLB 7 to CLB 9, then flatten. CLB 10 is worth chasing only if you are already comfortably at 9.", "Skill transferability adds points when CLB 9 combines with post-secondary education or Canadian or foreign work experience. This is the multiplier most people miss.", "A spouse's language score earns points too, so if you have an accompanying partner, their IELTS is not optional admin, it is CRS points.", "French as a second language adds a further block of points, which is why some candidates near the cut-off add a TEF or TCF rather than pushing IELTS higher.", "Points tables are revised periodically. Check the current CRS criteria on the official site before making a plan around a specific number."] },
      { heading: "The practical plan", paragraphs: ["Work out which single half-band moves you a CLB level, and go get that one. In practice this is almost always Listening 7.5 to 8.0, or Reading 6.5 to 7.0. Both are raw-mark skills where a handful of careless errors separate the two bands, which makes them the cheapest points in the entire system.", "Then sit the test with One Skill Retake in mind. If exactly one skill lands short, you can re-sit it alone within 60 days, in the same country, provided your test was computer-delivered. Confirm that Immigration, Refugees and Citizenship Canada will accept a combined report for your specific programme before you rely on that route."] },
      { heading: "Practise the skills that carry the points", paragraphs: ["Chasing CLB 9 means chasing specific numbers in specific skills, not general improvement. On IELTSVega you can practise General Training Reading and Writing, drill Listening by question type until careless losses stop, and get instant AI band scores on Writing and Speaking, so you can see which skill is one half-band away from moving your whole CLB level."] , links: [{ label: "IELTS score for Australia PR: Competent, Proficient and Superior English", href: "/blog/ielts-score-for-australia-pr" }, { label: "On H-1B and weighing Canada after the US green card freeze?", href: "/blog/us-green-card-freeze-perm-infosys-tcs-2026" }] },
    ],
    faqs: [
      { q: "What IELTS score do I need for Canada PR?", a: "The minimum for the Federal Skilled Worker Program is CLB 7, which is 6.0 in each of the four skills on IELTS General Training. To be competitive in recent draws, most applicants target CLB 9: Listening 8.0, Reading 7.0, Writing 7.0 and Speaking 7.0." },
      { q: "Do I need IELTS Academic or General Training for Express Entry?", a: "General Training. IELTS Academic is for university admission and professional registration and is not accepted for Canadian permanent residence applications through Express Entry." },
      { q: "Why does Canada require a higher IELTS Listening score?", a: "The CLB conversion table simply sets a higher IELTS band for Listening at each level, so CLB 9 needs 8.0 in Listening but only 7.0 in the other three. It reflects how the two scales align, and it makes Listening the skill most worth drilling for Express Entry candidates." },
      { q: "Is CLB 9 worth the extra effort over CLB 7?", a: "Usually yes. CLB 9 unlocks the maximum core language points and the skill transferability bonuses that combine language with education and work experience. For most candidates it is the single largest available CRS increase." },
    ],
  },
  {
    /*
     * Sourced 2026-10-08 from the Department of Home Affairs pages for
     * Competent, Proficient and Superior English (tables for tests taken on or
     * after 7 August 2025, and on or before 6 August 2025), the points tables
     * for subclasses 189, 190 and 491, and the April 2024 points-test
     * discussion paper (65-point pass mark, under 45, competent English).
     * Invitation-round cut-offs change every round and are deliberately not
     * quoted. Re-check every threshold before editing.
     */
    slug: "ielts-score-for-australia-pr",
    seoTitle: "IELTS Score for Australia PR: Bands, Points & PTE",
    title: "IELTS score for Australia PR: what each band is worth in points",
    excerpt:
      "Australia PR needs IELTS 6 in each skill. 7 in each adds 10 points and 8 in each adds 20. The levels, PTE scores, partner points and validity rules.",
    category: "Requirements",
    date: "October 2026",
    publishedAt: "2026-10-08",
    readMins: 10,
    keywords: [
      "ielts score for australia pr",
      "minimum ielts score for australia pr",
      "ielts points for australia pr",
      "ielts requirement for australia pr",
      "superior english ielts score",
      "proficient english ielts score",
      "competent english ielts",
      "spouse ielts score for australia pr",
      "pte score for australia pr",
      "ielts validity for australia pr",
    ],
    sections: [
      {
        paragraphs: [
          "The minimum IELTS score for Australia PR on the points-tested skilled visas (subclasses 189, 190 and 491) is 6.0 in each of Listening, Reading, Writing and Speaking. The Department of Home Affairs calls this Competent English. It makes you eligible but earns no points. 7.0 in each skill is Proficient English and earns 10 points. 8.0 in each skill is Superior English and earns 20 points, the maximum for English.",
          "The word that catches people is 'each'. Australia does not use your overall band. Your level is set by your lowest skill, so 8.5 overall with a 7.5 in Writing counts as Proficient, not Superior. Below: the full score table with PTE equivalents, what English is worth against the 65-point pass mark, your partner's score, which tests are refused and how long a result stays valid.",
        ],
      },
      {
        heading: "IELTS scores for Australia PR at a glance",
        table: {
          caption: "Home Affairs English levels for tests taken on or after 7 August 2025. IELTS Academic and General Training have the same thresholds.",
          headers: ["English level", "IELTS (each of the 4 skills)", "PTE Academic (L / R / W / S)", "Points for skilled visas"],
          rows: [
            ["Competent English", "6.0", "47 / 48 / 51 / 54", "0, but required to be eligible"],
            ["Proficient English", "7.0", "58 / 59 / 69 / 76", "10"],
            ["Superior English", "8.0", "69 / 70 / 85 / 88", "20"],
          ],
        },
        bullets: [
          "The IELTS thresholds did not change on 7 August 2025. The PTE thresholds did, because PTE changed its scoring. Older PTE results follow a different table, covered below.",
          "A score between levels earns only the lower level. 7.5 in every skill is still Proficient English and 10 points.",
          "Citizens of the UK, Ireland, the US, Canada and New Zealand who hold a valid passport from that country meet Competent English without a test. Proficient and Superior English can only be shown with a test score, so they still need a test to claim 10 or 20 points.",
        ],
        links: [
          { label: "IELTS band score chart: what each band means", href: "/blog/ielts-band-score-chart" },
          { label: "Leaving the US? The 2026 green card freeze and the IELTS score each country needs", href: "/blog/us-green-card-freeze-perm-infosys-tcs-2026" },
        ],
      },
      {
        heading: "Why 'in each skill' matters more than your overall band",
        paragraphs: [
          "Every Australian English level is defined per component: 'in each of the 4 test components, at least' a set score. Your overall band never appears in the rule. One weak skill therefore decides your points.",
        ],
        table: {
          caption: "How the lowest skill sets your level",
          headers: ["L", "R", "W", "S", "Overall", "Level", "Points"],
          rows: [
            ["8.5", "8.5", "7.5", "8.0", "8.0", "Proficient", "10"],
            ["7.0", "7.5", "6.5", "7.0", "7.0", "Competent", "0"],
            ["8.0", "8.0", "8.0", "8.0", "8.0", "Superior", "20"],
            ["9.0", "8.5", "5.5", "7.5", "7.5", "Below Competent", "Not eligible"],
          ],
        },
        bullets: [
          "Find your lowest skill and plan around it. Improving your best skill earns nothing.",
          "Home Affairs accepts IELTS results that include a One Skill Retake for eligible visas. If one skill is holding you back, a One Skill Retake may be faster and cheaper than a full re-sit. Check your visa's own page first.",
        ],
        links: [
          { label: "IELTS One Skill Retake: how it works and who accepts it", href: "/blog/ielts-one-skill-retake-guide" },
        ],
      },
      {
        heading: "How many points English is worth on the 189, 190 and 491",
        paragraphs: [
          "All three points-tested visas use the same English points. To be invited you need at least 65 points, competent English, a suitable skills assessment and an age under 45. The visas differ in what else they add.",
        ],
        table: {
          caption: "English points and nomination points by visa",
          headers: ["Visa", "Competent / Proficient / Superior English", "Nomination or sponsorship points"],
          rows: [
            ["Skilled Independent (subclass 189)", "0 / 10 / 20", "None. No nomination"],
            ["Skilled Nominated (subclass 190)", "0 / 10 / 20", "5, for state or territory nomination"],
            ["Skilled Work Regional (subclass 491)", "0 / 10 / 20", "15, for state or territory nomination or eligible family sponsorship"],
          ],
        },
      },
      {
        heading: "Why 65 is not your real target",
        paragraphs: [
          "65 points is the pass mark, but it does not get you invited. SkillSelect ranks expressions of interest and invites from the top, so in practice each occupation's cut-off sits above the pass mark. It varies by occupation and by round. Check the latest invitation round on the SkillSelect site rather than trusting a number from an article, this one included.",
          "That is why English is the lever people pull first. Age points change only as the years pass, and work experience takes years to build. English points can move by 20 in a few months of focused preparation. For a 28-year-old, age is already worth 30 points (the band for at least 25 but under 33). Moving from 6 to 7 in each skill adds 10 more, and moving from 7 to 8 adds another 10.",
        ],
        bullets: [
          "Superior English (20 points) is worth more than state nomination on a 190 (5 points), and more than the 491's nomination or sponsorship points (15 points).",
          "If your points sit just under recent cut-offs, Superior English is usually the only claim you can add before your next birthday changes your age points.",
        ],
      },
      {
        heading: "Your partner's IELTS score",
        paragraphs: [
          "Partner skills is a separate points line, and your partner's English is part of it. Your partner must be on the same visa application. They must also not be an Australian citizen or permanent resident, and their English is assessed as at the time of invitation.",
        ],
        table: {
          caption: "Partner skills points (subclass 189 points table)",
          headers: ["Situation", "Points"],
          rows: [
            ["Partner is under 45, has competent English (IELTS 6 in each skill), a skilled occupation on the same list and a suitable skills assessment", "10"],
            ["Partner has competent English only", "5"],
            ["You are single, or your partner is an Australian citizen or permanent resident", "10"],
            ["Partner applies with you but none of the above", "0"],
          ],
        },
        bullets: [
          "The spouse IELTS score for Australia PR is therefore 6.0 in each skill. A higher score earns your partner no extra points.",
          "If your marital status changes during processing, Home Affairs says it may not award these points.",
        ],
      },
      {
        heading: "IELTS General Training or Academic for Australia PR?",
        paragraphs: [
          "Either. Home Affairs lists IELTS Academic and IELTS General Training separately, with identical thresholds at every level, and accepts One Skill Retake on both. Choose the version you score higher on. If you also need a university place in Australia, take Academic, because universities generally ask for it.",
          "Computer-delivered and paper-based IELTS are both accepted, as long as you sit the test at a secure test centre.",
        ],
        links: [
          { label: "IELTS Academic vs General Training: which one you need", href: "/blog/ielts-academic-vs-general-training" },
          { label: "IELTS on computer or paper: which is better", href: "/blog/ielts-online-vs-paper-based" },
        ],
      },
      {
        heading: "Tests Australia will not accept",
        paragraphs: [
          "Home Affairs does not accept any English test taken entirely online, also called remote-proctored or at-home testing. IELTS Online is on that list, whatever its result shows. So are TOEFL iBT Home Edition, CELPIP Online, LanguageCert Academic Online, OET@Home and MET Digital taken at home.",
          "TOEFL iBT has one extra condition. You must select 'Taking TOEFL for Australia' when you register, or the result may not be accepted.",
        ],
      },
      {
        heading: "How long your IELTS score is valid for Australia PR",
        paragraphs: [
          "For the skilled visas the test must be taken in the 3 years before your application. Points are assessed at the time you are invited, so the result also has to be inside that window on the invitation date. A score that expires while your EOI waits in the pool cannot support the claim.",
          "Results from tests taken on or before 6 August 2025 can still be used until 6 August 2028 inclusive, depending on the visa, and they are judged against the older table.",
        ],
        table: {
          caption: "Older results: tests taken on or before 6 August 2025",
          headers: ["English level", "IELTS (each skill)", "PTE Academic, old scoring (each skill)"],
          rows: [
            ["Competent", "6.0", "50"],
            ["Proficient", "7.0", "65"],
            ["Superior", "8.0", "79"],
          ],
        },
      },
      {
        heading: "IELTS vs PTE for Australia PR",
        paragraphs: [
          "Both are accepted at every level, along with TOEFL iBT, Cambridge C1 Advanced, OET, CELPIP General, LanguageCert Academic and the Michigan English Test. IELTS uses one number per skill at each level. Since 7 August 2025, PTE uses a different number for each skill, with the highest bars in Writing and Speaking: 85 and 88 for Superior.",
          "Neither test is easier for everyone. Take the one whose format suits your weakest skill. A candidate whose Speaking falls apart under a live examiner may do better with a computer microphone, and the reverse is just as common. A practice test in each, scored honestly, settles it better than any comparison table.",
        ],
        links: [
          { label: "IELTS vs PTE vs Duolingo: which test to take", href: "/blog/ielts-vs-pte-vs-duolingo" },
        ],
      },
      {
        heading: "Nurses, doctors and teachers: registration is a separate test",
        paragraphs: [
          "The scores above are what Home Affairs needs for the visa. Many professions also need registration or a skills assessment, and that body sets its own English requirement, often a different score and sometimes a different test. Nurses, for example, register with their national board, separately from the visa. Check your assessing authority's rule before booking, and plan to sit one test that clears both bars.",
        ],
      },
      {
        heading: "How to get from 7 to 8 in each skill",
        bullets: [
          "Take a full timed practice test and record the four bands separately. Your lowest skill is your whole plan.",
          "Writing is where most 8.0 attempts fail. Band 8 needs a well-developed response that covers every part of the task, with only occasional errors, so get every practice essay scored against the four criteria.",
          "In Speaking, Band 8 allows hesitation while you think about content, but rarely while you search for language. Record yourself and count the times you stop to find a word.",
          "In Reading and Listening, 8.0 means very few lost marks. Check the raw-score chart and drill the question types where you drop them.",
        ],
        links: [
          { label: "The best IELTS practice for Band 8", href: "/blog/best-ielts-practice-for-band-8" },
          { label: "IELTS score for Canada PR: the CLB chart", href: "/blog/ielts-score-for-canada-express-entry" },
        ],
      },
      {
        heading: "Practise for the band that carries the points",
        paragraphs: [
          "The difference between 10 and 20 points is usually one skill. On IELTSVega you can sit full IELTS practice tests and get each skill scored separately, with instant AI band scores for Writing and Speaking against the official criteria. Find out which skill is holding you at Proficient before you pay for the real test.",
        ],
        links: [
          { label: "Home Affairs: English language visa requirements", href: "https://immi.homeaffairs.gov.au/help-support/meeting-our-requirements/english-language" },
          { label: "Home Affairs: Superior English scores", href: "https://immi.homeaffairs.gov.au/help-support/meeting-our-requirements/english-language/superior-english" },
          { label: "Home Affairs: subclass 189 points table", href: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189/points-table" },
        ],
      },
    ],
    faqs: [
      { q: "What IELTS score is required for Australia PR?", a: "At least 6.0 in each of Listening, Reading, Writing and Speaking, which Home Affairs calls Competent English. That makes you eligible for the 189, 190 and 491 visas but earns no points. 7.0 in each skill earns 10 points and 8.0 in each earns 20." },
      { q: "Is IELTS 7 each enough for Australia PR?", a: "It is Proficient English and earns 10 points. Whether that is enough depends on the rest of your points and on recent invitation cut-offs for your occupation, which usually sit above the 65-point pass mark. Many applicants aim for 8 in each skill because it adds another 10 points." },
      { q: "Does a high overall band count if one skill is lower?", a: "No. Australia's English levels are set per skill, and the overall band is never used. 8.5 overall with a 7.5 in Writing is Proficient English, not Superior. Your lowest skill sets your level." },
      { q: "What IELTS score does my spouse need for Australia PR?", a: "6.0 in each skill, which is Competent English. That earns 5 partner points on its own, or 10 if your partner is also under 45, has a skilled occupation on the same list and a suitable skills assessment. Your partner must be on the same application." },
      { q: "Is 70 a good score for Australia PR?", a: "70 points is above the 65 pass mark, but the pass mark only makes you eligible to be invited. Invitations go to the highest-ranked expressions of interest in each occupation, and the cut-off changes every round. Check the latest SkillSelect round for your occupation." },
      { q: "Does IELTS Online count for Australia PR?", a: "No. Home Affairs does not accept any English test taken fully online or at home, and it names IELTS Online specifically. Sit IELTS on computer or on paper at a test centre." },
      { q: "How long is an IELTS score valid for Australia PR?", a: "The test must be taken in the 3 years before you apply. Because points are assessed when you are invited, the result also needs to be within that window on the invitation date." },
      { q: "Can I use IELTS One Skill Retake for Australia PR?", a: "Home Affairs accepts IELTS results that include a One Skill Retake for eligible visas, on both Academic and General Training. Check the specific visa page to confirm it applies to yours before you book." },
    ],
  },
  {
    slug: "ielts-vs-pte-vs-duolingo",
    seoTitle: "IELTS vs PTE vs Duolingo: Which Test in 2026?",
    title: "IELTS vs PTE vs Duolingo in 2026: which test should you actually take?",
    excerpt:
      "An honest comparison of IELTS, PTE Academic and the Duolingo English Test on acceptance, format, cost and difficulty, and how to pick without wasting a fee.",
    category: "Requirements",
    date: "August 2026",
    publishedAt: "2026-08-13",
    updatedAt: "2026-11-26",
    readMins: 9,
    keywords: [
      "ielts vs pte",
      "ielts vs duolingo",
      "duolingo vs ielts vs pte",
      "which english test is easier",
      "pte academic",
      "duolingo english test",
      "english test for study abroad",
      "ielts exam",
      "test ielts",
      "ielts practice",
    ],
    sections: [
      { paragraphs: ["Three tests, three very different experiences, and one question that decides it before any of the others: which does your institution accept? Everything else is a tie-breaker. Here is the honest comparison, including where each test genuinely wins."] },
      { heading: "Acceptance: the only question that matters first", bullets: ["IELTS: the broadest acceptance of the three. Accepted by essentially every university and by the immigration systems of the UK, Canada, Australia and New Zealand. Some visa routes name it specifically.", "PTE Academic: very widely accepted for study, and accepted for several major visa routes, though not universally across all of them.", "Duolingo English Test: accepted by more than 5,000 universities and programmes, with strong coverage in the US, Canada and Australia, but noticeably thinner for visa and immigration purposes and at some highly selective institutions.", "The rule: check your specific university programme page and your specific visa route. Not the country. Not a comparison article. The programme page."], links: [{ label: "Australia student visa 2026: can you still bring your spouse?", href: "/blog/australia-student-visa-dependants-ban-2026" }, { label: "IELTS and PTE scores for Australia PR", href: "/blog/ielts-score-for-australia-pr" }] },
      { heading: "How the three feel to sit", paragraphs: ["IELTS runs about 2 hours 45 minutes and its Speaking test is a live conversation with a human examiner, which is either its best feature or its most stressful, depending on who you are. It uses a wide range of question types, including short written answers, so you cannot guess your way through.", "PTE Academic is fully computer-based and AI-scored, about two hours, with heavily integrated tasks: you speak into a microphone, and one task often scores several skills at once. It rewards a specific, learnable technique more than any of the three.", "The Duolingo English Test is the shortest, around an hour, taken at home under remote proctoring, with an adaptive question set that adjusts to your answers. It is the cheapest and the fastest to book and receive."] },
      { heading: "Cost and results speed", bullets: ["IELTS: typically USD 230 to 490 equivalent depending on the country; results in 3 to 5 days for computer-delivered tests.", "PTE Academic: generally somewhat cheaper than IELTS in most markets; results usually within about two days.", "Duolingo English Test: substantially cheaper than both; results usually within about two days.", "Fees and turnaround change. Check the current figures on each provider's site before deciding on price."] },
      { heading: "Which is actually easier?", paragraphs: ["None of them is easier in the abstract, but they reward different people. IELTS suits candidates who are comfortable talking to a person, have good general reading stamina, and write reasonable essays. PTE suits candidates who are comfortable with a microphone, dislike being watched, and are willing to learn a fairly mechanical task technique. Duolingo suits candidates who want a short, cheap, adaptive test and are not applying anywhere that demands a traditional test.", "The one honest generalisation: PTE's AI scoring is more predictable and less forgiving of technique errors, IELTS Writing and Speaking are more forgiving of technique but harder to game, and Duolingo's brevity means a single bad ten minutes weighs more heavily."] },
      { heading: "Choose in three steps", bullets: ["Step 1: list every institution and visa route you might apply to, and check what each accepts. If only one test appears on every list, you are done.", "Step 2: if several are accepted, take a free practice test of the two frontrunners and compare how they feel, not how they are described.", "Step 3: pick the one where your weakest skill is least exposed. If Speaking to a person terrifies you, that is a real argument for PTE. If your written English is your strength and your microphone technique is not, that is an argument for IELTS."] },
      { heading: "IELTS vs Duolingo in Peru", paragraphs: ["For students in Peru the decision usually comes down to where you are applying, because the two tests are sat very differently. IELTS is taken at a test centre, on computer, in Lima or Arequipa, with a face-to-face Speaking interview. The Duolingo English Test is taken at home online, so it is available anywhere in Peru with a reliable connection and a quiet room."], bullets: ["Applying to US or Canadian universities: many accept the Duolingo English Test, and it is cheaper and faster to book. Confirm on each university's admissions page before choosing it.", "Applying to UK universities with a student visa: book IELTS for UKVI or another UK-approved test. The Duolingo English Test is not a UK visa test, even where a university accepts it for admission.", "Applying for migration or a work visa anywhere: choose IELTS (or PTE where it is accepted). Duolingo coverage for visas is thin.", "Not sure yet: IELTS keeps every door open, which matters if your list of countries could still change."], links: [{ label: "IELTS on paper vs computer in Peru: what you can book now", href: "/blog/ielts-online-vs-paper-based" }, { label: "IELTS vs TOEFL: which test to take", href: "/blog/ielts-vs-toefl" }] },
      { heading: "One thing to avoid", paragraphs: ["Do not choose a test because it is cheaper or shorter and then discover your target university requires something else. A cheap test your institution rejects costs you the whole fee plus the delay of booking the right one, and application deadlines rarely wait. The fee difference between these tests is small compared with the cost of applying twice."] },
      { heading: "If you choose IELTS, prepare for the format", paragraphs: ["Once IELTS is decided, format-specific practice is what moves your band. IELTSVega covers every IELTS question type across Academic and General Training, gives instant AI band scoring on Writing and Speaking against all four official criteria, and lets you sit full computer-delivered mock tests on real timing, so nothing about test day is new."] },
    ],
    faqs: [
      { q: "Is IELTS or PTE easier?", a: "Neither is easier by design. PTE is fully computer-based with AI scoring and rewards a learnable, quite mechanical technique; IELTS has a live Speaking interview and a wider range of question types. Choose the format that exposes your weakest skill least." },
      { q: "Is the Duolingo English Test accepted for visas?", a: "Acceptance for study is broad, with more than 5,000 universities and programmes, but it is noticeably thinner for immigration and visa purposes than IELTS. If your route involves a visa English requirement, verify acceptance on the official immigration guidance before booking." },
      { q: "Which English test is cheapest?", a: "The Duolingo English Test is generally the cheapest, followed by PTE Academic, with IELTS usually the most expensive. The saving is small compared with the cost of taking a test your institution does not accept, so check acceptance before price." },
      { q: "Which is better in Peru, IELTS or Duolingo?", a: "It depends on where you are applying. Many US and Canadian universities accept the Duolingo English Test, which you take at home and which costs less. For a UK student visa, or for migration and work visas, IELTS is the safer choice, and it is taken at test centres in Lima and Arequipa. Check every university and visa on your list before booking." },
      { q: "PTE vs Duolingo: which is easier and which is better for Canadian universities?", a: "Neither is easier overall. Duolingo is shorter (about an hour, at home) and adaptive; PTE is about two hours at a test centre and rewards a learnable technique. Many Canadian universities accept both, so check your programme's page. If a Canadian immigration route is involved later, note that Duolingo is not an accepted test for it." },
      { q: "Can I switch to IELTS if I already took PTE or Duolingo?", a: "Yes, there is nothing stopping you sitting a different test, and many candidates do after a disappointing result. You pay the new fee in full, so it is worth taking a free practice test of the new format first to confirm it genuinely suits you better." },
    ],
  },
  {
    slug: "ielts-results-trf-validity-remark",
    seoTitle: "How Long Does an IELTS Remark Take? Results & TRF",
    title: "IELTS results: when they arrive, how long they last, and when to ask for a remark",
    excerpt:
      "An IELTS remark takes 2 hours to 21 days and cannot lower your band. When results arrive, how long your TRF is valid, and when a remark is worth the fee.",
    category: "Scoring",
    date: "August 2026",
    publishedAt: "2026-08-14",
    updatedAt: "2026-10-03",
    readMins: 9,
    keywords: [
      "ielts results",
      "ielts result check",
      "ielts trf",
      "ielts test report form",
      "ielts remark",
      "enquiry on results ielts",
      "ielts score validity",
      "ielts score",
      "band ielts",
      "ielts practice",
    ],
    sections: [
      { paragraphs: ["The gap between sitting IELTS and seeing the number is short now, but it is still the most anxious week of the process, and it is full of small rules that matter: when results appear, how long they are valid, when a remark is worth the fee, and what to do if the number is not what you needed."] },
      { heading: "When results arrive", bullets: ["Computer-delivered tests: usually 3 to 5 days after your test date.", "Paper-based tests, where they still exist: around 13 days.", "You are notified by email and can preview your scores online through your test centre's results portal.", "The online preview is not the official document. Institutions want the Test Report Form or an electronic result sent directly by the centre.", "Some centres release results at a fixed hour on the day. Refreshing the page for six hours does not accelerate anything."] },
      { heading: "Reading your Test Report Form", paragraphs: ["The TRF shows a band for each of the four skills and an overall band. The overall band is the average of the four, rounded to the nearest half band: an average ending in .25 rounds up to the next half band and .75 rounds up to the next whole band, so a 6.75 average becomes 7.0.", "Check the per-skill numbers against your requirement before you celebrate the overall figure. A great many visa and registration requirements are per-skill minimums, and an overall 7.0 with a 6.0 in one skill fails a 6.5-each requirement."] },
      { heading: "How long IELTS results are valid", paragraphs: ["The Test Report Form is normally treated as valid for two years from the test date. That is a convention of the receiving organisations rather than the score expiring on a switch, and it is the standard almost everywhere.", "Some institutions accept older results with evidence of continued English use, and some immigration routes are stricter than two years. Plan against your specific requirement, and if you are applying near the boundary, get written confirmation before assuming."] },
      { heading: "Should you apply for a remark?", paragraphs: ["An Enquiry on Results is a re-mark by a senior examiner. You normally have six weeks from your test date to apply, it carries a fee, and that fee is refunded in full if any band changes. The result comes back in anywhere from 2 hours to 21 days, and your band cannot go down.", "It is worth considering when: a skill came back well below every practice score you have ever produced, or when you are half a band from your requirement in Writing or Speaking. Those two are examiner-marked and therefore the only ones where judgement is genuinely involved. Listening and Reading are marked against a key, so a change is far less likely, though clerical checks do occasionally find something.", "Be realistic. Bands do change on remark, but most do not. If you are two bands short, a remark is not the route, preparation is."] },
      { heading: "How to request an IELTS remark, step by step", paragraphs: ["The process works the same way at both providers. You apply to whoever ran your test, not to a third party, and you apply inside a fixed window."], bullets: ["Apply through your own provider. British Council candidates submit the Enquiry on Results through the official Test Taker Portal; IDP candidates contact the test centre where they sat the test. Do not use agents or third-party links for this.", "Apply within six weeks of the test date printed on your Test Report Form. After that the window is closed.", "Choose the sections. You can ask for any one section, several, or all four (Listening, Reading, Writing and Speaking) to be re-marked.", "Pay the Enquiry on Results fee. The centre sets the amount, so it varies by country, and it is refunded if your band changes.", "Wait for the outcome. If any band changes, the centre issues you a new Test Report Form; if nothing changes, your original result stands."] },
      { heading: "How long an IELTS remark takes", paragraphs: ["IDP publishes the window as anywhere from 2 hours to 21 days after you apply, depending partly on how many sections you asked to be re-marked. If you have heard nothing after 28 days, IDP tells candidates to contact their test centre. The two-hour outcomes you will read about on forums are real: senior examiners each re-mark one section, so several sections can be re-marked at the same time rather than one after another.", "The range is still wide because the work is not automated. A senior examiner re-marks your paper from scratch, and how fast that happens depends on how many enquiries the centre is holding. Querying all four skills is generally slower than querying one.", "Plan against 21 days, not against the best case. If you have a visa or admissions deadline, count backwards from it before you apply, because there is no expedited option once the enquiry is in the queue."] },
      { heading: "Can a remark lower your score?", paragraphs: ["No. Both test providers say so on their own remark pages. British Council states that a re-mark may leave your score the same but will never lower it, and IDP states that after the second assessment your score either stays the same or goes up.", "The re-mark is done by a senior examiner who does not see your original marks, so it is a genuine second assessment rather than a check of the first. The only outcomes are no change, which is the most common, or a higher band in one or more sections.", "That makes the decision simpler than forum threads suggest. The real costs of a remark are the fee if nothing changes, and the waiting time if you have a deadline. Your band is not at risk."] },
      { heading: "Remark, One Skill Retake, or full re-sit?", bullets: ["Half a band short in Writing or Speaking, and your practice scores were consistently higher: consider a remark first, since it costs nothing if it succeeds.", "One skill short, and you know why: One Skill Retake, sat within 60 days of a computer-delivered original test at a participating centre. Confirm your institution accepts a combined report.", "Two or more skills short: a full re-sit, after real preparation. Nothing else will do.", "Do not run a remark and book a retake for the same week. If the remark succeeds you have wasted a fee; if it fails you have lost preparation time to waiting."], links: [{ label: "IELTS One Skill Retake: fee, booking and the 60-day rule", href: "/blog/ielts-one-skill-retake-guide" }] },
      { heading: "Sending results to institutions", paragraphs: ["Your centre will send results electronically to a number of receiving organisations for free, with a fee for additional ones. Most universities and immigration authorities now prefer or require the electronic route, because it is verifiable and a paper TRF is not. Nominate your recipients accurately, because corrections after the fact cost time you may not have."] },
      { heading: "Make the next result the last one", paragraphs: ["Whatever the number says, the fix is the same: find the specific skill and the specific question types costing you marks, and drill those under time. On IELTSVega you get a band per skill after every mock, instant AI scoring on Writing and Speaking against all four criteria, and question-type level practice, so your next Test Report Form is the one you actually send."] },
    ],
    faqs: [
      { q: "How long do IELTS results take?", a: "Computer-delivered results usually arrive within 3 to 5 days of your test date. Paper-based tests, where they still run, take around 13 days. You are notified by email and can preview scores in your test centre's online portal." },
      { q: "How long is an IELTS score valid?", a: "The Test Report Form is normally treated as valid for two years from the test date. Some institutions accept older results with evidence of continued English use, and some immigration routes are stricter, so confirm against your specific requirement." },
      { q: "Is an IELTS remark worth it?", a: "It can be, if a Writing or Speaking band came back well below your consistent practice level, or you are half a band short. Those sections involve examiner judgement. The fee is refunded in full if any band changes, but most remarks do not change a score, so it is not a substitute for preparation." },
      { q: "How long does an IELTS remark take?", a: "Anywhere from 2 hours to 21 days after you apply, according to IDP, depending partly on how many sections you asked to be re-marked. A single-section enquiry is generally faster than querying all four. If you have heard nothing after 28 days, contact your test centre. Plan against 21 days if you have a deadline, because there is no expedited option once the enquiry is submitted." },
      { q: "How long do I have to request an Enquiry on Results?", a: "Normally six weeks from your test date. The re-mark is carried out by a senior examiner who does not see your original mark. Check your centre's stated deadline, since it is the one that applies to you." },
      { q: "Can an IELTS remark decrease my score?", a: "No. British Council and IDP both state on their official remark pages that a re-mark leaves your score the same or raises it; it never lowers it. The re-mark is done by a senior examiner who does not see your original marks. The only real risk is losing the fee if no band changes." },
      { q: "Can I get just one section of IELTS remarked?", a: "Yes. You can ask for any one section, several, or all four (Listening, Reading, Writing and Speaking) to be re-marked. Writing and Speaking are where bands realistically move, because they involve examiner judgement. Listening and Reading are marked against an answer key, so a change there is rare." },
      { q: "How do I apply for an IELTS remark?", a: "Apply through the provider that ran your test, within six weeks of the test date on your Test Report Form. British Council candidates use the Test Taker Portal; IDP candidates contact the test centre where they sat. Choose the sections, pay the fee, and you receive a new Test Report Form if any band changes." },
      { q: "How much does an IELTS remark cost, and is the fee refunded?", a: "Centres set their own Enquiry on Results fee, so the amount varies by country. The important part is standard everywhere: the fee is refunded in full if any band on your Test Report Form changes. A successful remark therefore costs you nothing but the waiting time." },
      { q: "How successful are IELTS remarks?", a: "No official success rate is published, and any figure you see quoted is someone's estimate. What the process tells you is where the odds sit: Writing and Speaking involve examiner judgement, so they are where bands realistically move. Listening and Reading are marked against an answer key, so a change there means a clerical error rather than a difference of opinion, and that is rare. A remark is worth it when one examiner-marked skill came back well below your consistent practice level." },
    ],
  },
];
