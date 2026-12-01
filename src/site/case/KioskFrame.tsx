import { KIOSK } from '@/content/site/case';
import { Picture } from '../Picture';
import styles from './KioskFrame.module.css';

/** The worker kiosk after a good scan: the real capture in a dark bezel on the sage drafting mat, its caption beside it. */
export function KioskFrame() {
  return (
    <figure className={styles.row}>
      <div className={styles.kiosk}>
        <Picture base={KIOSK.src} sizes="(max-width: 900px) 90vw, 400px" alt={KIOSK.alt} />
      </div>
      <figcaption>
        <b className={styles.title}>{KIOSK.title}</b>
        <p className={styles.body}>{KIOSK.body}</p>
      </figcaption>
    </figure>
  );
}
