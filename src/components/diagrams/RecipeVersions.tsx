import { useId } from 'react';
import { Arrow, ArrowHead, Diagram, Node } from './svg';

/** How publishing works since the fix: the version is written first, the draft is deleted only after that. */
export function RecipeVersions({ compact = false }: { compact?: boolean }) {
  const marker = `rv-${useId().replace(/[^a-z0-9]/gi, '')}`;
  const label = 'Publishing a recipe draft: first the new version is created and never changes; only after it exists is the draft deleted; orders use published versions only.';
  if (compact) {
    return (
      <Diagram viewBox="40 0 228 330" label={label} caption="The fix was the order of the two writes.">
        <ArrowHead id={marker} />
        <Node x={50} y={10} w={200} h={50} label="Draft" sub="edits go here" tone="muted" />
        <Arrow from={[150, 62]} to={[150, 124]} label="1. create version" marker={marker} labelOffset={[62, 4]} />
        <Node x={50} y={126} w={200} h={50} label="Published version" sub="never changes" tone="state" />
        <Arrow from={[150, 178]} to={[150, 240]} label="used by" marker={marker} labelOffset={[36, 4]} />
        <Node x={50} y={242} w={200} h={50} label="Orders" sub="published only" />
        <text x={150} y={318} textAnchor="middle" fontSize={12} fill="currentColor">
          2. then the draft is deleted
        </text>
      </Diagram>
    );
  }
  return (
    <Diagram viewBox="0 0 620 150" label={label} caption="The fix was the order of the two writes: the draft goes only once the version exists.">
      <ArrowHead id={marker} />
      <Node x={0} y={40} w={160} h={56} label="Draft" sub="edits go here" tone="muted" />
      <Arrow from={[162, 68]} to={[228, 68]} label="1. create version" marker={marker} labelOffset={[0, -12]} />
      <Node x={230} y={40} w={180} h={56} label="Published version" sub="never changes" tone="state" />
      <Arrow from={[412, 68]} to={[458, 68]} label="used by" marker={marker} labelOffset={[0, -12]} />
      <Node x={460} y={40} w={160} h={56} label="Orders" sub="published only" />
      <text x={80} y={128} textAnchor="middle" fontSize={11} fill="currentColor">
        2. then deleted
      </text>
    </Diagram>
  );
}
