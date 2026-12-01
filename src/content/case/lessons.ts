/* Production lessons, checked in the issue tracker and git on 2026-11-23. */

import { nowrap } from '@/content/case/text';

interface Lesson {
  id: 'draft';
  title: string;
  when: string;
  story: string;
  lesson: string;
}

/** The one incident of the Lessons section; the Wi-Fi incident is the Network card in Decisions. */
export const lessons: Lesson[] = [
  {
    id: 'draft',
    title: 'A recipe draft vanished in production',
    when: 'Mar 2026',
    story: 'A failed publish took the draft with it, because my code deleted the draft first. The same day, I made it delete the draft only after the version exists.',
    lesson: 'Two dependent writes belong in one backend transaction.',
  },
];

export const bugsTitle = 'Three more bugs only the live floor found';

export const bugs: { symptom: string; fix: string }[] = [
  { symptom: 'After a few hours every request on a kiosk failed.', fix: 'Code that ran on every request was registered on every render; now once.' },
  { symptom: 'A login bounced back to the login screen when a second tab was open.', fix: 'Login session and preferences shared one stored record; the session now has its own.' },
  { symptom: 'A scan after the scheduled logout was lost.', fix: 'A typed “session expired” result and a message to scan again.' },
];

/** What I would change. */
export const differently = {
  title: 'What I’d do differently',
  items: [
    { title: 'Split the big shared state earlier.', why: 'One context of dozens of values re-rendered every screen.' },
    { title: 'Ship updates atomically.', why: 'After an update some PCs kept an old page until someone hard-reloaded. My best guess is a reload during an unstable connection, before the new files had fully loaded; I proposed a service worker for that, and it is not built.' },
    { title: 'Estimate the whole task, not just the build.', why: nowrap('Some early estimates were off by 2 to 12 times; the worst was a scanning pop-up, 2 hours estimated and 24 logged.') },
  ],
} as const;
