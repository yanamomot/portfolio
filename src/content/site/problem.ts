/* The Before and After diagram's copy (case section «The challenge»): three separate programs against one web app. */

export const problem: { programs: string[]; oneApp: string; roles: string[]; captions: { before: string; after: string }; alt: { before: string; after: string } } = {
  programs: ['Orders', 'Production', 'Labels'],
  oneApp: 'One web app',
  roles: ['Office', 'Kiosk', 'Loading'],
  captions: { before: 'Before: three programs that did not talk to each other.', after: 'Now: one record, live for every role.' },
  alt: {
    before: 'Before: three separate programs, Orders, Production and Labels, with broken links between them.',
    after: 'With the web app: one web app where an order becomes production work and every step is recorded live.',
  },
};
