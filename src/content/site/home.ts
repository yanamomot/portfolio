/* Home copy. Figures come from the registry (src/content/case/figures.ts) by id and always show their source.
   Home never names what the ERP's client makes: that lives only on /work/factory-erp. */
import { FIGURES } from '@/content/case/figures';
import { initialsOf } from '@/lib/initials';
import { typeset } from '@/content/case/text';
import type { SketchSpec } from '@/ui/QuestionStage';
import { CONTACTS, CTA_LABELS, MOVING, callHref } from './common';
import { WORK } from './work';
import { CTO, CTO_CLOSING_LINE, CTO_QUOTE, PEER, PEER_LINE } from './testimonials';

/** Shared with the About page. */
export const FAQ_RECRUITER: { q: string; a: string }[] = typeset([
  { q: 'Do you need a work permit?', a: 'Yes. I’m looking for an employer in Finland who can sponsor a work permit and help with relocation.' },
  { q: 'When can you start?', a: 'Remote: right away. On-site: once the work permit is ready.' },
  { q: 'Remote, hybrid or on-site?', a: 'Any of them, full-time or part-time. For on-site or hybrid work, I relocate.' },
  {
    q: 'Why Finland?',
    a: 'I want to build my career and my life in one place for the long term, and I want that place to be Finland: a stable country with a work culture built on trust and plain talk, which suits how I work. I’m learning Finnish (A1 now), and I can relocate as soon as the permit is ready.',
  },
  { q: 'Which languages do you speak?', a: 'English B2, Finnish A1, Ukrainian native.' },
  {
    q: 'How much of the ERP did you build?',
    a: `${FIGURES.codeShare.value} of today’s frontend code by git blame, and ${FIGURES.screens.value} product screens are mostly my commits. The backend, hardware integration, the document signature and most price lists were teammates’ work.`,
  },
  { q: 'Can I see your code?', a: 'The ERP code is the client’s and under NDA, so the case shows real screens on demo data. My public code is on GitHub.' },
  {
    q: 'What level are you?',
    a: 'Two years of commercial React. On the ERP I was the frontend lead: I estimated tasks, shaped requirements and owned the frontend.',
  },
]);



type HomeStage = {
  tone: 'pine' | 'sage';
  eyebrow: string;
  title: string;
  points: { k: string; v: string }[];
  question: { label: string; text: string; cite: string };
  sketch: SketchSpec;
  shipped: { label: string; title: string; note: string };
};

const CTO_ROLE = `${CTO.role}. Managed me directly.`;
const HOME_CARDS = ['Links.me', 'Textile-Contact'];

const screens = FIGURES.screens.value.replace(' of ', ' / ');
const bundle = FIGURES.kioskBundle.value.replace(/[\s ]?MB$/, '');

export const HOME = typeset({
  hero: {
    eyebrow: 'React and TypeScript',
    title: { plain: 'I understand the problem', accent: 'before I write the code.' },
    lead: `For two years I led the frontend of a production ERP, from the first commit to ${FIGURES.screenCount.value} screens in daily use.`,
    permit: `${MOVING}. I need work-permit sponsorship.`,
    primary: { label: CTA_LABELS.call, href: callHref() },
    secondary: { label: CTA_LABELS.email, href: `mailto:${CONTACTS.email}` },
    quote: { text: CTO_QUOTE, name: CTO.name, role: CTO_ROLE, initials: initialsOf(CTO.name) },
    /* public/home/planner-crop.webp: the planner's overload capture, left 45 % × top 55 % */
    shot: { src: '/home/planner-crop.webp', width: 1152, height: 792, alt: 'A planning screen I built, real screen on demo data' },
    /* the sketch drawn over the screen: its own header line, column edges and names, in % of the crop */
    lines: [
      { y: 8.2, len: 100, dir: 'h', delay: 0 },
      { x: 36.4, y: 8.2, len: 91.8, dir: 'v', delay: 100 },
      { x: 62.9, y: 8.2, len: 91.8, dir: 'v', delay: 200 },
      { x: 89.3, y: 8.2, len: 91.8, dir: 'v', delay: 300 },
    ] as const,
    tags: [
      { x: 4, y: 15, label: 'list' },
      { x: 39, y: 15, label: 'column' },
      { x: 65.5, y: 15, label: 'column' },
    ],
    caption: 'A planning screen I built. Real screen, demo data.',
    share: { value: FIGURES.codeShare.value, line: 'of today’s frontend code is mine', source: 'by git blame' },
  },
  work: {
    id: 'selected-work',
    eyebrow: 'Selected work',
    title: 'Products people use every day.',
    erp: {
      href: '/work/factory-erp',
      role: 'Lead Frontend Developer',
      title: 'Production ERP, from the first commit',
      /* public/home/orders-crop.webp: the order form's header fields */
      shot: { src: '/home/orders-crop.webp', width: 1230, height: 645, alt: 'Order form, real screen on demo data' },
      facts: [
        { value: screens, line: 'screens where most commits are mine', source: 'by git log per page' },
        { value: bundle, line: 'MB to load before any screen opens, for old PCs on weak Wi-Fi', source: 'from the build output' },
      ],
      cta: 'Read the case',
    },
    /* two small slots: the platform, then the 30,000+ product store (Esporta Skola stays on Work) */
    cards: HOME_CARDS.map((name) => WORK.cards.find((c) => c.name === name)!).map((c) => ({ name: c.name, line: c.line, role: c.role, cover: c.cover, href: '/work' })),
    all: { label: 'All work', href: '/work' },
  },
  thesis: {
    id: 'why',
    title: 'AI writes code fast. Understanding the problem did not get cheaper.',
    lead: 'Most of my work happens before the code: I read a plan for what it misses, ask the question nobody asked, and look for the cause instead of the symptom. Then I build it, and AI agents help with the parts they do well, from a design system they can read.',
    tiles: ['?', '⌗', '✓'],
  },
  how: {
    id: 'work',
    eyebrow: 'How I work',
    title: 'Bring me a plan or a question.',
    lead: 'A PM came to me with a ready plan, or with “can we do this, fast and without breaking anything?”. Three real ones: the question, the sketch I drew first, and what shipped.',
    stages: [
      {
        tone: 'pine',
        eyebrow: 'The cause, not the symptom',
        title: 'I find the real problem first.',
        points: [
          { k: 'Looks like', v: 'a broken module after a release.' },
          { k: 'Actually was', v: 'old code asking for files the new release had replaced.' },
        ],
        question: {
          label: 'The question, PM',
          text: 'After an update, opening another module gives a white screen and an error. Can we reload the page then, without an endless loop?',
        },
        sketch: [
          { row: [{ text: 'A module fails to load' }, { text: 'A new release?', hot: true }] },
          { split: [{ sub: 'yes', box: { text: 'Reload once, say so' } }, { sub: 'no', box: { text: 'Report to Sentry' } }] },
        ],
        shipped: { label: 'Shipped, August 2025', title: '“A new version has been released”', note: 'instead of an error screen' },
      },
      {
        tone: 'sage',
        eyebrow: 'AI and design systems',
        title: 'I built a system the whole team builds from.',
        points: [
          { k: 'What it does', v: 'a skill turns the real components and patterns into rules and a UI kit that people and AI agents follow, so the whole project moves faster.' },
          { k: 'Why it lasts', v: 'it updates itself: when a task changes a shared component, the map changes with it. New people need no briefing.' },
          { k: 'Not done here before', v: 'I researched, built and tested it, then ran it on five apps across stacks; each after the first took about 2 hours.' },
        ],
        question: { label: 'The problem', text: 'AI agents skipped our components, wrote new ones, and the style drifted apart.' },
        sketch: [
          { row: [{ text: 'Real components and patterns' }, { text: 'The skill reads and writes them' }, { text: 'Rules and a UI kit' }] },
          { row: [{ text: 'People and agents build from one system' }] },
          { sub: 'a shared component changes' },
          { row: [{ text: 'The system updates itself', hot: true }] },
        ],
        shipped: {
          label: 'Shipped',
          title: 'A new screen in 15–20 min instead of a couple of hours',
          note: 'a small change in ~5 min instead of ~30; my estimates',
        },
      },
      {
        tone: 'pine',
        eyebrow: 'A live product',
        title: 'I own my mistakes and fix them the same day.',
        points: [
          { k: 'My code', v: 'deleted a draft before the new version existed.' },
          { k: 'On production', v: 'a failed save lost both. I fixed the order the same day.' },
        ],
        question: { label: 'The incident', text: 'On production, a failed save lost both the draft and the version.' },
        sketch: [
          { sub: 'before' },
          { row: [{ text: 'Delete the draft', off: true }, { text: 'Create the version', off: true }] },
          { sub: 'after' },
          { row: [{ text: 'Create the version' }, { text: 'Then delete the draft', hot: true }] },
        ],
        shipped: { label: 'Shipped', title: 'Fixed the same day', note: 'the draft goes only after the version is saved' },
      },
    ] as HomeStage[],
  },
  refs: {
    eyebrow: 'References',
    title: 'What my managers say.',
    link: { label: 'Read it on LinkedIn', href: `${CONTACTS.linkedin}/details/recommendations/` },
    items: [
      { text: CTO_CLOSING_LINE, name: CTO.name, role: CTO_ROLE, initials: initialsOf(CTO.name) },
      { text: PEER_LINE, name: PEER.name, role: `AI Agents & Automation. Managed me directly; ${PEER.note}.`, initials: initialsOf(PEER.name) },
    ],
  },
  practical: {
    eyebrow: 'Before you ask',
    title: 'The practical part.',
    lead: 'Everything a recruiter checks first, in one place.',
    rows: [
      { k: 'Relocation', v: 'To Finland. I need work-permit sponsorship' },
      { k: 'Now', v: 'Lubny, Ukraine (UTC+2)' },
      { k: 'Can start', v: 'Remote: right away. On-site: once the work permit is ready.' },
      { k: 'Work format', v: 'On-site, hybrid or remote; full-time or part-time' },
      { k: 'Level', v: 'Two years of commercial React. Frontend lead on the ERP: I estimated tasks, shaped requirements and owned the frontend.' },
      { k: 'Languages', v: 'English B2, Finnish A1, Ukrainian native' },
      { k: 'Stack', v: 'React, TypeScript, Next.js, Vite, Zustand, AG Grid, WebSockets, Playwright, Vitest, Sentry' },
    ],
    /* Why Finland and the code question live in the About FAQ; Home keeps the one about the numbers */
    faq: [
      {
        q: 'How were the numbers counted?',
        a: `From git history and the task tracker: code share by git blame over ${FIGURES.codeLines.value} lines, screens by commits per page folder, bundle sizes from the build output. The case shows the method for each.`,
      },
    ],
  },
});
