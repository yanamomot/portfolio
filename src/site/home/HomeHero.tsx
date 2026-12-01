import { HOME } from '@/content/site/home';
import { Button } from '@/ui/Button';
import { Eyebrow } from '@/ui/Eyebrow';
import { SketchFrame } from './SketchFrame';
import styles from './HomeHero.module.css';

/** The first screen: a pine scene inset under the header (8 px below it), the promise on the left, a real screen with its sketch on the right. */
export function HomeHero() {
  const h = HOME.hero;
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.grid}>
        <div>
          <Eyebrow onDark>{h.eyebrow}</Eyebrow>
          <h1 id="hero-title" className={styles.title}>
            {h.title.plain} <span className={styles.accent}>{h.title.accent}</span>
          </h1>
          <p className={styles.lead}>{h.lead}</p>
          <p className={styles.permit}>{h.permit}</p>
          <p className={styles.actions}>
            <Button variant="action" href={h.primary.href} className={styles.go}>
              {h.primary.label}
              <span className={styles.arrow} aria-hidden="true">
                →
              </span>
            </Button>
            <Button variant="glass" href={h.secondary.href}>
              {h.secondary.label}
            </Button>
          </p>
          <figure className={styles.mini}>
            <span className={styles.ava} aria-hidden="true">
              {h.quote.initials}
            </span>
            <div>
              <blockquote>
                <p>“{h.quote.text}.”</p>
              </blockquote>
              <figcaption>
                {h.quote.name}, {h.quote.role}
              </figcaption>
            </div>
          </figure>
        </div>
        <SketchFrame
          src={h.shot.src}
          alt={h.shot.alt}
          width={h.shot.width}
          height={h.shot.height}
          lines={h.lines}
          tags={h.tags}
          caption={h.caption}
          figure={
            <>
              <b>{h.share.value}</b>{' '}
              {h.share.line}, {h.share.source}
            </>
          }
        />
      </div>
    </section>
  );
}
