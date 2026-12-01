import { Canvas } from './Canvas';
import { initialsOf } from '@/lib/initials';
import styles from './Quote.module.css';

type Props = { text: string; name: string; role: string; /** Defaults to the name's initials. */ initials?: string; /** E.g. «translated from Ukrainian». */ note?: string; size?: 'lead' | 'normal' };

export function Quote({ text, name, role, initials = initialsOf(name), note, size = 'normal' }: Props) {
  return (
    <Canvas as="figure" className={size === 'lead' ? `${styles.card} ${styles.lead}` : styles.card}>
      <blockquote className={styles.text}>{text}</blockquote>
      <figcaption className={styles.who}>
        <span className={styles.avatar} aria-hidden="true">{initials}</span>
        <span>
          <cite className={styles.name}>{name}</cite>
          <span className={styles.role}>, {role}{note ? `, ${note}` : ''}</span>
        </span>
      </figcaption>
    </Canvas>
  );
}
