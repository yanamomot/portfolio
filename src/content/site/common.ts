/* Shared site copy: header nav, contacts, CTA block and footer. */
export const NAV: { label: string; href: string; external?: boolean }[] = [
  { label: 'Work', href: '/work' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'CV', href: '/cv', external: true },
];

/** Telegram stays empty until a real address is in the repo; the footer omits it then. */
export const CONTACTS = {
  email: 'yana.momot.dev@gmail.com',
  linkedin: 'https://www.linkedin.com/in/yana-momot',
  github: 'https://github.com/yanamomot',
  telegram: '',
  cv: '/cv',
  /** Cal.com booking link; while empty, the call buttons fall back to email. */
  cal: '' as string,
} as const;

export const CTA_LABELS = { call: 'Book a 30-minute call', callShort: 'Book a call', email: 'Email me' } as const;

export const MOVING = 'Moving to Finland';

/** The role the header shows on every page; the move stays in each hero, the closing call and the footer. */
export const ROLE = 'Lead Frontend Developer';

/** Where "Book a call" goes: the booking link, or an intro email while there is none. Never `#`. */
export function callHref(): string {
  return CONTACTS.cal || `mailto:${CONTACTS.email}?subject=Intro%20call`;
}

export const BRAND = 'Yana Momot';

export const CTA = {
  emailSubject: 'Frontend role',
  title: 'Hiring a frontend lead in Finland? I need work-permit sponsorship. Let’s talk for 30\u00a0minutes.',
  note: {
    label: 'Your question',
    text: 'Bring me the plan you are not sure about. I will tell you what it misses, and what it costs to build.',
  },
} as const;

/** Footer quiet, no second CTA. The NDA line lives on the case itself. */
export const FOOTER = {
  name: BRAND,
  role: 'Lead Frontend Developer, moving to Finland',
  pages: [
    { label: 'Work', href: '/work' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ],
  figures: 'Figures come from git and the task tracker; the case shows how each was counted.',
  copy: '© 2026 Yana Momot',
} as const;
