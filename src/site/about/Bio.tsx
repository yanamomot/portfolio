import { BIO } from '@/content/site/about';
import { AboutSection } from './AboutSection';
import styles from './Bio.module.css';

/** From coaching to code: the path on the left, what I care about on the right. */
export function Bio() {
  return (
    <AboutSection id="bio" labelId="bio-title" eyebrow={BIO.eyebrow} title={BIO.title} lead={BIO.lead}>
      <p className={styles.text}>{BIO.text}</p>
    </AboutSection>
  );
}
