import { useId } from 'react';
import { architecture } from '@/content/case/architecture';
import { Arrow, ArrowHead, Diagram, Node } from './svg';

const W = 188;
const H = 52;
const GAP = 36;
const COLS = 4;
const ROW = 104;

/** One order through the system, in a snake of two rows (top to bottom on a phone), like the factory map;
    the steps on a live channel in the state colour. */
export function DataFlow({ compact = false }: { compact?: boolean }) {
  const marker = `df-${useId().replace(/[^a-z0-9]/gi, '')}`;
  const steps = architecture.flow;
  const live = new Set<string>(architecture.live);
  const col = (i: number) => (Math.floor(i / COLS) % 2 === 0 ? i % COLS : COLS - 1 - (i % COLS));
  const pos = (i: number) => (compact ? { x: 60, y: 10 + i * (H + 20) } : { x: col(i) * (W + GAP), y: 10 + Math.floor(i / COLS) * ROW });
  const box = compact ? { w: 180, h: H } : { w: W, h: H };
  const viewBox = compact ? `0 0 300 ${10 + steps.length * (H + 20)}` : `0 0 ${COLS * (W + GAP) - GAP} ${10 + 2 * ROW - (ROW - H) + 10}`;
  /* the arrow from step i to step i + 1: along the row, or down at the row's end */
  const link = (i: number): [[number, number], [number, number]] => {
    const a = pos(i);
    const b = pos(i + 1);
    if (a.y !== b.y) return [[a.x + W / 2, a.y + H], [b.x + W / 2, b.y - 2]];
    return b.x > a.x ? [[a.x + W, a.y + H / 2], [b.x - 2, b.y + H / 2]] : [[a.x, a.y + H / 2], [b.x + W + 2, b.y + H / 2]];
  };
  return (
    <Diagram
      viewBox={viewBox}
      label={`One order through the system: ${steps.join(', then ')}. ${architecture.live.join(', ')} run on live channels.`}
      caption="Highlighted steps update live over WebSocket; the rest are requests."
    >
      <ArrowHead id={marker} />
      {steps.map((step, i) => {
        const p = pos(i);
        return (
          <g key={step} data-live={live.has(step) ? 'true' : undefined}>
            <Node x={p.x} y={p.y} w={box.w} h={box.h} label={step} tone={live.has(step) ? 'state' : 'plain'} />
            {i < steps.length - 1 ? (
              compact ? (
                <Arrow from={[p.x + box.w / 2, p.y + H]} to={[p.x + box.w / 2, p.y + H + 18]} marker={marker} />
              ) : (
                <Arrow from={link(i)[0]} to={link(i)[1]} marker={marker} />
              )
            ) : null}
          </g>
        );
      })}
    </Diagram>
  );
}
