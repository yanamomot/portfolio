import type { ComponentProps, FC } from 'react';
import { CLOSING_LINE, CLOSING_TITLE } from '@/content/common';
import { H1_MOST_SECONDS, HandTitle } from '@/pen/HandTitle';
import { CvLink, EmailLink } from '@/ui/Links';
import styles from './Closing.module.css';

type ClosingProps = {
  /** The page's own title (Contact) is the H1 at display size; elsewhere it is a section title. */
  as?: 'h1' | 'h2';
  /** The words the hand writes; Contact keeps «Write to me». */
  title?: Pick<ComponentProps<typeof HandTitle>, 'text' | 'lines'>;
  /** One short line under the hand; Contact has its own. */
  line?: string;
};

/** The centred last screen: the closing title in her hand, a line, the actions in a row. The only centred block on the site. */
export const Closing: FC<ClosingProps> = ({ as = 'h2', title = CLOSING_TITLE, line = CLOSING_LINE }) => (
  <section className={styles.root} aria-labelledby="write">
    <HandTitle as={as} id="write" first={as === 'h1'} size={as === 'h1' ? 'display' : 'title'} text={title.text} lines={title.lines} most={H1_MOST_SECONDS} align="center" />
    <p className={styles.line}>{line}</p>
    <p className={styles.actions}>
      <EmailLink />
      <CvLink />
    </p>
  </section>
);
