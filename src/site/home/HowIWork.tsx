import { HOME } from '@/content/site/home';
import { Eyebrow } from '@/ui/Eyebrow';
import { Reveal } from '@/ui/Reveal';
import { HomeSection } from './HomeSection';
import { QuestionStage, Sketch } from '@/ui/QuestionStage';
import styles from './HowIWork.module.css';

/** Three real requests: what was asked, the sketch drawn first, what shipped. The middle one is mirrored on sage. */
export function HowIWork() {
  const w = HOME.how;
  return (
    <HomeSection id={w.id} labelId="how-title" eyebrow={w.eyebrow} title={w.title} lead={w.lead} flush>
      {w.stages.map((s, i) => (
        <div key={s.title} className={`${styles.block} ${i === 0 ? styles.first : ''} ${s.tone === 'sage' ? styles.flip : ''}`}>
          <Reveal className={styles.copy}>
            <Eyebrow>{s.eyebrow}</Eyebrow>
            <h3 className={styles.title}>{s.title}</h3>
            <ul className={styles.points}>
              {s.points.map((p) => (
                <li key={p.k}>
                  <b>{p.k}</b>
                  {p.v}
                </li>
              ))}
            </ul>
          </Reveal>
          <QuestionStage tone={s.tone} question={s.question} sketch={<Sketch parts={s.sketch} />} shipped={s.shipped} />
        </div>
      ))}
    </HomeSection>
  );
}
