import { RETRY_TOAST, retryTimeline } from '@/erp/model/retry';
import { Diagram } from './svg';
import styles from './sequence.module.css';

/** Break a message into lines of at most `max` characters, at spaces, for the narrow layout. */
function wrap(text: string, max = 26): string[] {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last !== undefined && `${last} ${word}`.length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** What a worker sees while a scan waits on a weak network; the times and messages come from the retry model. */
export function RetrySequence({ compact = false }: { compact?: boolean }) {
  const events = retryTimeline('mattress', 1);
  const end = events[events.length - 1].atMs;
  const label = `A scan with no answer: ${events.map((e) => `${RETRY_TOAST[e.event]} at ${e.atMs / 1000} s`).join(', ')}. A pallet scan waits twice as long, except the last attempt (20 s).`;
  if (compact) {
    /* the last message wraps to three 15-unit lines below its dot: the bottom margin keeps them off the caption */
    const H = 330;
    const BOTTOM = 64;
    const y = (ms: number) => 20 + (ms / end) * (H - 20 - BOTTOM);
    return (
      <Diagram className={styles.compact} viewBox={`0 0 232 ${H}`} label={label} caption="A pallet scan waits twice as long, except the last attempt (20 s).">
        <line x1={40} y1={20} x2={40} y2={H - BOTTOM} className={styles.axis} />
        <text x={40} y={12} textAnchor="middle" className={styles.time}>0 s</text>
        {events.map((e) => (
          <g key={e.event}>
            <circle cx={40} cy={y(e.atMs)} r={5} className={e.event === 'giveUp' ? styles.stop : styles.dot} />
            <text x={30} y={y(e.atMs) + 4} textAnchor="end" className={styles.time}>{`${e.atMs / 1000} s`}</text>
            <text x={52} y={y(e.atMs) + 4} className={styles.msg}>
              {wrap(RETRY_TOAST[e.event]).map((line, i) => (
                <tspan key={line} x={52} dy={i ? 15 : 0}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        ))}
      </Diagram>
    );
  }
  const W = 640;
  const x = (ms: number) => 20 + (ms / end) * (W - 40);
  return (
    <Diagram viewBox={`0 0 ${W} 130`} label={label} caption="A pallet scan waits twice as long, except the last attempt (20 s).">
      <line x1={20} y1={60} x2={W - 20} y2={60} className={styles.axis} />
      <text x={20} y={84} textAnchor="middle" className={styles.time}>0 s</text>
      <text x={20} y={46} textAnchor="start" className={styles.msg}>scan sent</text>
      {events.map((e, i) => (
        <g key={e.event}>
          <circle cx={x(e.atMs)} cy={60} r={6} className={e.event === 'giveUp' ? styles.stop : styles.dot} />
          <text x={x(e.atMs)} y={84} textAnchor="middle" className={styles.time}>{`${e.atMs / 1000} s`}</text>
          <text x={x(e.atMs)} y={i % 2 === 0 ? 36 : 108} textAnchor={e.event === 'giveUp' ? 'end' : 'middle'} className={styles.msg}>
            {RETRY_TOAST[e.event]}
          </text>
        </g>
      ))}
    </Diagram>
  );
}
