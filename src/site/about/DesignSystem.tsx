import { DESIGN_SYSTEM } from '@/content/site/about';
import { HomeSection } from '@/site/home/HomeSection';
import { Reveal } from '@/ui/Reveal';
import styles from './DesignSystem.module.css';

/** Why the design system stays current: the lead, a «You need → The agent uses» map on pine, three points. */
export function DesignSystem() {
  const d = DESIGN_SYSTEM;
  return (
    <HomeSection id={d.id} labelId={`${d.id}-title`} eyebrow={d.eyebrow} title={d.title} lead={d.lead}>
      <div className={styles.grid}>
        <Reveal as="figure" className={styles.figure}>
          <div className={styles.scene}>
            <table className={styles.map}>
              <thead>
                <tr>
                  <th scope="col">{d.map.head[0]}</th>
                  <th scope="col">{d.map.head[1]}</th>
                </tr>
              </thead>
              <tbody>
                {d.map.rows.map((r) => (
                  <tr key={r.need} className={'gap' in r ? styles.gap : undefined}>
                    <td>{r.need}</td>
                    <td>{r.use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <figcaption>{d.map.caption}</figcaption>
        </Reveal>
        <Reveal as="dl" i={1} className={styles.points}>
          {d.points.map((p) => (
            <div key={p.title}>
              <dt>{p.title}</dt>
              <dd>{p.line}</dd>
            </div>
          ))}
        </Reveal>
      </div>
    </HomeSection>
  );
}
