/* ERP case study copy. Figures come from the registry with their source. The evidence of each section is src/site/case/evidence.tsx. */
import { FIGURES } from '@/content/case/figures';
import { nowrap } from '@/content/case/text';
import { CONTACTS, CTA_LABELS } from './common';
import { CTO, CTO_EXCERPT } from './testimonials';
import { ERP_CASE_TITLE } from './work';

/** The case header. The client stays generic (NDA). */
export const CASE_HEADER = {
  eyebrow: 'Case study',
  title: ERP_CASE_TITLE,
  lead: 'I started the React app and led its frontend for two years. About 700 mattresses, 1,000 labels and 7 trucks a day go through it.',
  /** NDA, stated on the case itself. */
  nda: 'The client is not named. Every screen shows demo data.',
} as const;

/** The fact line under the lead: Role, Time, My code share (FIGURES.codeShare, git blame over 228k lines, Nov 2026), Stack. */
export const CASE_FACTS: { label: string; value: string }[] = [
  { label: 'Role', value: 'Lead Frontend Developer' },
  { label: 'Time', value: nowrap('Oct 2024 – Nov 2026') },
  { label: 'My code share', value: `${FIGURES.codeShare.value}, by git blame` },
  { label: 'Stack', value: 'React, TypeScript, WebSockets, AG Grid, Playwright' },
];

export type CaseSectionDef = { id: string; nav: string; eyebrow: string; title: string };

/* Claims traced to sources:
   "Four calls": Network, Contract, Routes as data, Bundles.
   "I added both checks": lint:hooks (#63234) and lint:colors (#63363) run in the build.
   "I fixed it the same day": #60210, fix 8d87c56c6 on 2026-03-11. */

/** Reading order of the case; the approach stays after the calls it explains. */
export const CASE_SECTIONS: CaseSectionDef[] = [
  { id: 'c-challenge', nav: 'The challenge', eyebrow: 'Context', title: 'The floor never stops, so the app can’t either.' },
  { id: 'c-outcome', nav: 'Outcome', eyebrow: 'Outcome', title: 'What changed on the floor.' },
  { id: 'c-calls', nav: 'Four calls', eyebrow: 'Decisions', title: 'Four calls, each with its cost.' },
  { id: 'c-approach', nav: 'The approach', eyebrow: 'Approach', title: 'Routes as data, contracts before APIs, checks in the build.' },
  { id: 'c-product', nav: 'The product', eyebrow: 'Product', title: 'Nine modules, in the order a mattress meets them.' },
  { id: 'c-try', nav: 'Try it', eyebrow: 'Try it', title: 'Walk a mattress through the shop floor.' },
  { id: 'c-bugs', nav: 'Debugging', eyebrow: 'Debugging', title: 'Bugs only the live floor found, and how I traced them.' },
  { id: 'c-quality', nav: 'Quality', eyebrow: 'Quality', title: 'Checks that hold themselves.' },
  { id: 'c-lessons', nav: 'What made this work', eyebrow: 'Lessons', title: 'What the live factory taught me.' },
  { id: 'c-own', nav: 'Ownership', eyebrow: 'Ownership', title: 'From first commit to today.' },
  { id: 'c-team', nav: 'Who did what', eyebrow: 'Team', title: 'What my teammates built.' },
];

/* Hooks problems, "errors + warnings", as the registry holds them (#63234). */
const NBSP_PLUS = /[\s\u00a0]\+[\s\u00a0]/;
const [HOOKS_ERRORS, HOOKS_WARNINGS] = FIGURES.hooksLint.value.split(NBSP_PLUS);

/** The lead under a section's H2 where there is one (the constraints: #56849, #56362). */
export const CASE_LEADS: Record<string, string> = {
  'c-challenge': 'Weak Wi-Fi, old PCs, workers in gloves who scan without looking at the screen, and a business that changes while the app is live.',
};

/** The kiosk screen under the first decision: the real capture on demo data. */
export const KIOSK = {
  src: '/tours/floor/kiosk-good',
  alt: 'Worker kiosk showing GOOD SCAN, real screen on demo data',
  title: 'Read from two metres away, in gloves.',
  body: 'The worker kiosk after a good scan. Full-screen colour and one word, because nobody on the floor looks closely at a screen. Real screen, demo data.',
} as const;

/** The next card from Work at the end of the case (the last item of the case). */
export const NEXT_WORK = { eyebrow: 'Next work', link: 'See all work', href: '/work' } as const;

/** The paragraph of each section. Figures and per-decision detail belong to the evidence. */
export const CASE_BODY: Record<string, string> = {
  'c-challenge': 'Before, orders, production and labels lived in three programs that didn’t talk to each other. One web app now keeps one record, live for every role.',
  'c-approach': 'Three ideas carried the build: steps come from the server, so a new route needs no rewrite; the planner’s data was agreed before the API existed; and rules that matter fail the build when broken.',
  'c-product': 'Open a module for the real screen, how it works and my part. The screen tours walk through each one on demo data.',
  'c-calls': 'Each call names who decided, what I did and what it cost.',
  'c-try': 'Steps come from data, so a wrong scan is refused the way the real system refuses it.',
  'c-quality': `The build stops on hooks problems and stray colours; I added both checks. React hooks went from ${HOOKS_ERRORS} errors and ${HOOKS_WARNINGS} warnings to zero.`,
  'c-bugs': 'A login bounced when a second tab was open. I reproduced it with two tabs, one throttled: the session and the preferences shared one stored record. The session got its own, and a two-tab test now fails on the old code.',
  'c-lessons': 'My code deleted a recipe draft before its version existed, and a failed publish lost both. I fixed it the same day: two dependent writes belong in one backend transaction.',
  'c-own': `I started the React app in October 2024 and wrote ${FIGURES.firstNine.value} of the frontend commits in its first nine months. From March to May 2025 every frontend commit was mine (${FIGURES.marMay.value}).`,
  'c-team': 'The backend, hardware integration, the shipping-document signature and most of the price lists were teammates’ work. The PM set policies; the designer drew the screens.',
};

/* My share of the frontend commits per quarter (git log --no-merges of src on origin/main up to 2026-11-26; author "Yana ..."),
   The last quarter is partial. */
export const COMMIT_SHARE: { quarter: string; mine: number; all: number }[] = [
  { quarter: '2024 Q4', mine: 294, all: 386 },
  { quarter: '2025 Q1', mine: 446, all: 548 },
  { quarter: '2025 Q2', mine: 760, all: 762 },
  { quarter: '2025 Q3', mine: 841, all: 1008 },
  { quarter: '2025 Q4', mine: 487, all: 723 },
  { quarter: '2026 Q1', mine: 463, all: 725 },
  { quarter: '2026 Q2', mine: 403, all: 695 },
  { quarter: '2026 Q3', mine: 369, all: 516 },
  { quarter: '2026 Q4', mine: 161, all: 264 },
];

/** Sections that carry evidence; each renders a `data-slot` for it. */
export const EVIDENCE_SLOTS: ReadonlySet<string> = new Set(['c-challenge', 'c-outcome', 'c-approach', 'c-product', 'c-calls', 'c-try', 'c-quality', 'c-bugs', 'c-lessons', 'c-own', 'c-team']);

export const RAIL_CTA = { title: 'Hiring a frontend lead?', button: CTA_LABELS.callShort, cv: { label: 'Download CV', href: CONTACTS.cv } } as const;

/** The result for the business after the challenge. Facts: bonus rules and reports;
    the figures of the lead (700 / 1,000 / 7) are not repeated here. The report is a real screen on demo data. */
export const CASE_OUTCOME = {
  card: {
    title: 'Bonus pay that follows the scans.',
    text: 'Bonuses are counted from scan data by fixed rules. Past weeks keep the rates of their week, and the PDF behind each payout stays on file.',
    shot: {
      /* public/tours/reports/week-outcome-*: the top left 1170 × 440 of the weekly report capture (1920 and 3840 sources) */
      base: '/tours/reports/week-outcome',
      widths: [1170, 2340],
      alt: 'The builders’ weekly report, real screen on demo data',
      caption: 'The builders’ weekly report, demo data. The green $ marks a day above the norm.',
    },
  },
  rows: [
    { title: 'Every order traceable.', line: 'Who scanned which item, when and at which step, in one log.' },
    { title: 'The right item version on every order.', line: 'An order picks the item version and shows its price.' },
    { title: 'Truck plans that warn before overload.', line: 'Plans are made by drag and drop and warn before a truck is too full.' },
  ],
} as const;

/** The one testimonial of the case: an excerpt of the CTO's LinkedIn recommendation, the name and title as written there. */
export const CASE_TESTIMONIAL = {
  text: CTO_EXCERPT,
  name: CTO.name,
  role: CTO.role,
} as const;
