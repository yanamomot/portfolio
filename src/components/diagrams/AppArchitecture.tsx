import { useId } from 'react';
import { architecture } from '@/content/case/architecture';
import { Arrow, ArrowHead, Diagram, Group, Node } from './svg';

/* Widths of the three audience nodes, wide layout: a node is as wide as its subtitle needs (Kiosk's is the longest and did
   not fit an equal 192), and with the 12 gaps they fill the 608 of the shared core below. */
const AUDIENCE_W = [148, 214, 222] as const;
const AUDIENCE_GAP = 12;
const AUDIENCE_X = AUDIENCE_W.map((_, i) => 26 + AUDIENCE_W.slice(0, i).reduce((sum, w) => sum + w + AUDIENCE_GAP, 0));

/** One React app, a bundle per audience over a shared core, and what runs underneath. */
export function AppArchitecture({ compact = false }: { compact?: boolean }) {
  const marker = `aa-${useId().replace(/[^a-z0-9]/gi, '')}`;
  const { audiences, layers } = architecture;
  const label = `One React app: ${audiences.map((a) => `${a.name} (${a.text})`).join(', ')} are separate bundles over a shared core; underneath: ${layers.map((l) => `${l.name}, ${l.text}`).join('; ')}.`;
  if (compact) {
    return (
      <Diagram viewBox="0 0 320 560" label={label} caption="Each audience downloads only its own screens.">
        <ArrowHead id={marker} />
        <Group x={6} y={20} w={308} h={534} title="Browser" />
        {audiences.map((a, i) => (
          <Node key={a.name} x={24} y={40 + i * 60} w={272} h={48} label={a.name} sub={a.text} tone={a.name === 'Kiosk' ? 'state' : 'plain'} />
        ))}
        <Arrow from={[160, 220]} to={[160, 250]} marker={marker} />
        <Node x={24} y={252} w={272} h={44} label="Shared core" sub="routing, auth, design system" tone="muted" />
        {layers.map((l, i) => (
          <Node key={l.name} x={24} y={316 + i * 58} w={272} h={46} label={l.name} sub={l.short} />
        ))}
      </Diagram>
    );
  }
  return (
    <Diagram viewBox="0 0 660 330" label={label} caption="Each audience downloads only its own bundle over a shared core.">
      <ArrowHead id={marker} />
      <Group x={6} y={20} w={648} h={304} title="Browser" />
      {audiences.map((a, i) => (
        <Node key={a.name} x={AUDIENCE_X[i]} y={44} w={AUDIENCE_W[i]} h={56} label={a.name} sub={a.text} tone={a.name === 'Kiosk' ? 'state' : 'plain'} />
      ))}
      {audiences.map((a, i) => (
        <Arrow key={a.name} from={[AUDIENCE_X[i] + AUDIENCE_W[i] / 2, 102]} to={[AUDIENCE_X[i] + AUDIENCE_W[i] / 2, 136]} marker={marker} />
      ))}
      <Node x={26} y={138} w={608} h={48} label="Shared core" sub="routing, auth, design system" tone="muted" />
      {layers.map((l, i) => (
        <Node key={l.name} x={26 + i * 154} y={214} w={142} h={84} label={l.name} sub={l.short} />
      ))}
    </Diagram>
  );
}
