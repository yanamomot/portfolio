import { existsSync } from 'node:fs';
import { join } from 'node:path';
import Image from 'next/image';
import { ABOUT_HERO } from '@/content/site/about';
import { Button } from '@/ui/Button';
import { Eyebrow } from '@/ui/Eyebrow';
import styles from './AboutHero.module.css';

const photoExists = () => existsSync(join(process.cwd(), 'public', ABOUT_HERO.photo.src));

/** The pine scene under the header tab: the promise on the left; on the right the facts card, or the photo once public/about/yana.webp exists. */
export function AboutHero({ photo = photoExists() }: { photo?: boolean }) {
  const h = ABOUT_HERO;
  return (
    <section className={styles.hero} aria-labelledby="about-title">
      <div className={styles.grid}>
        <div>
          <Eyebrow onDark>{h.eyebrow}</Eyebrow>
          <h1 id="about-title" className={styles.title}>
            {h.plain} <span className={styles.accent}>{h.accent}</span>
          </h1>
          <p className={styles.lead}>{h.lead}</p>
          <p className={styles.permit}>{h.permit}</p>
          <div className={styles.actions}>
            <Button variant="action" href={h.primary.href} className={styles.go}>
              {h.primary.label}
              <span className={styles.arrow} aria-hidden="true">
                →
              </span>
            </Button>
            <Button variant="glass" href={h.cv.href} target="_blank" rel="noreferrer">
              {h.cv.label}
            </Button>
          </div>
        </div>
        {photo ? (
          <Image className={styles.photo} src={h.photo.src} alt={h.photo.alt} width={460} height={560} priority />
        ) : (
          <dl className={styles.kv}>
            {h.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
