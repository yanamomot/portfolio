import { KEY_FACTS, KEY_FACTS_EYEBROW, KEY_FACTS_TITLE, PROFILE_LINKS } from '@/content/site/about';
import { AboutSection } from './AboutSection';
import styles from './KeyFacts.module.css';

/** The rest of the practical part as one white card of label/value rows; «Profiles» holds links. The hero card has Now, Can start, Languages, Email. */
export function KeyFacts() {
  return (
    <AboutSection id="facts" labelId="facts-title" flush eyebrow={KEY_FACTS_EYEBROW} title={KEY_FACTS_TITLE}>
      <table className={styles.table}>
        <tbody>
          {KEY_FACTS.map(([label, value]) => (
            <tr key={label}>
              <th scope="row" className={styles.th}>
                {label}
              </th>
              <td className={styles.td}>
                {label === 'Profiles'
                  ? PROFILE_LINKS.map((p, i) => (
                      <span key={p.label}>
                        {i > 0 && ' · '}
                        <a className={styles.link} href={p.href} target="_blank" rel="noreferrer">
                          {p.label}
                        </a>
                      </span>
                    ))
                  : value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </AboutSection>
  );
}
