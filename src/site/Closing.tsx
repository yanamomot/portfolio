import type { FC } from 'react';
import { WRITE_TO_ME } from '@/content/common';
import { HandTitle } from '@/pen/HandTitle';
import { BookLink, CvLink, DotList, EmailLink, PROFILE_LINKS } from '@/ui/Links';
import styles from './Closing.module.css';

type ClosingProps = {
  /** The page's own title (Contact) is the H1 at display size; elsewhere it is a section title. */
  as?: 'h1' | 'h2';
  /** One short line under the hand. */
  line?: string;
  /** The second action next to «Email me». */
  second: 'book' | 'cv';
  /** The small line «CV · LinkedIn · GitHub» under the actions. */
  profiles?: boolean;
};

/** The centred last screen: «Write to me» in her hand, a line, the actions in a row. The only centred block on the site. */
export const Closing: FC<ClosingProps> = ({ as = 'h2', line, second, profiles = false }) => (
  <section className={styles.root} aria-labelledby="write">
    <HandTitle as={as} id="write" first={as === 'h1'} size={as === 'h1' ? 'display' : 'title'} text={WRITE_TO_ME} />
    {line ? <p className={styles.line}>{line}</p> : null}
    <p className={styles.actions}>
      <EmailLink />
      {second === 'book' ? <BookLink /> : <CvLink />}
    </p>
    {profiles ? (
      <p className={styles.profiles}>
        <DotList items={PROFILE_LINKS} />
      </p>
    ) : null}
  </section>
);
