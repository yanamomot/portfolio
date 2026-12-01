import { ABOUT_FAQ } from '@/content/site/about';
import { HomeFaq } from '@/site/home/HomeFaq';
import { AboutSection } from './AboutSection';
import styles from './AboutFaq.module.css';

/** Every Home question, answers open, in the same 5 / 7 split as Home's practical block. */
export function AboutFaq() {
  return (
    <AboutSection id="faq" labelId="faq-title" title={ABOUT_FAQ.title}>
      <div className={styles.faq}>
        <HomeFaq open items={ABOUT_FAQ.items} />
      </div>
    </AboutSection>
  );
}
