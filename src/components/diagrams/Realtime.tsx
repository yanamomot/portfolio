import { useId } from 'react';
import { Arrow, ArrowHead, Diagram, Node } from './svg';

/* one channel per screen plus the session's system channel (#58101: system channel, channels per screen) */
const CHANNELS = [
  { label: 'Session', sub: 'system channel' },
  { label: 'Truck plan', sub: 'planner screen' },
  { label: 'Print queue', sub: 'label screen' },
  { label: 'Scans', sub: 'shop-floor screens' },
];

/** The realtime path: one WebSocket connection, a channel per screen plus the session's own. */
export function Realtime({ compact = false }: { compact?: boolean }) {
  const marker = `rt-${useId().replace(/[^a-z0-9]/gi, '')}`;
  const label = 'Server pushes over one WebSocket connection (no polling fallback); each screen joins its own channel, and the session has a system channel of its own.';
  if (compact) {
    return (
      <Diagram viewBox="0 0 300 420" label={label} caption="WebSocket only, because the factory network has no internet and no fallback.">
        <ArrowHead id={marker} />
        <Node x={60} y={10} w={180} h={44} label="Server" tone="muted" />
        <Arrow from={[150, 56]} to={[150, 96]} label="WebSocket only" marker={marker} labelOffset={[56, 4]} />
        <Node x={60} y={98} w={180} h={44} label="Echo client" sub="one connection" tone="state" />
        {CHANNELS.map((c, i) => (
          <Node key={c.label} x={60} y={176 + i * 60} w={180} h={46} label={c.label} sub={c.sub} />
        ))}
        <Arrow from={[150, 144]} to={[150, 174]} label="joins" marker={marker} labelOffset={[24, 4]} />
      </Diagram>
    );
  }
  return (
    <Diagram viewBox="0 0 660 210" label={label} caption="WebSocket only, because the factory network has no internet and no fallback.">
      <ArrowHead id={marker} />
      <Node x={0} y={80} w={120} h={48} label="Server" tone="muted" />
      <Arrow from={[122, 104]} to={[200, 104]} label="WebSocket" marker={marker} labelOffset={[0, -18]} />
      <Node x={202} y={80} w={140} h={48} label="Echo client" sub="one connection" tone="state" />
      {CHANNELS.map((c, i) => {
        const y = 6 + i * 52;
        return (
          <g key={c.label}>
            <Arrow from={[344, 104]} to={[438, y + 22]} marker={marker} />
            <Node x={440} y={y} w={180} h={44} label={c.label} sub={c.sub} />
          </g>
        );
      })}
    </Diagram>
  );
}
