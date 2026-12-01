import { useId } from 'react';
import { Arrow, ArrowHead, Diagram, Node } from './svg';

/** The planner's editing session; one editor per date, everyone else watches live. */
export function SessionStates({ compact = false }: { compact?: boolean }) {
  const marker = `ss-${useId().replace(/[^a-z0-9]/gi, '')}`;
  const label = 'Planner session: a viewer starts a session and becomes the only editor for that date; Stop or 5 min idle releases it; while someone edits, the others watch the plan change live.';
  if (compact) {
    return (
      <Diagram viewBox="0 0 300 330" label={label} caption="The one-editor rule was the PM’s; how it looks and behaves is mine.">
        <ArrowHead id={marker} />
        <Node x={50} y={10} w={200} h={50} label="Viewing" sub="watches live" />
        <Arrow from={[120, 62]} to={[120, 128]} label="Start session" marker={marker} labelOffset={[-48, 4]} />
        <Arrow from={[180, 128]} to={[180, 62]} label="Stop or 5 min idle" marker={marker} labelOffset={[60, 4]} />
        <Node x={50} y={130} w={200} h={50} label="Editing" sub="one editor per date" tone="state" />
        <Node x={50} y={250} w={200} h={50} label="Someone else edits" sub="buttons hidden, plan live" tone="muted" />
        <Arrow from={[150, 182]} to={[150, 248]} label="for the others" marker={marker} labelOffset={[52, 4]} />
      </Diagram>
    );
  }
  return (
    <Diagram viewBox="0 0 620 170" label={label} caption="The one-editor rule was the PM’s; how it looks and behaves is mine.">
      <ArrowHead id={marker} />
      <Node x={0} y={60} w={150} h={52} label="Viewing" sub="watches live" />
      <Arrow from={[152, 76]} to={[232, 76]} label="Start session" marker={marker} labelOffset={[0, -10]} />
      <Arrow from={[232, 98]} to={[152, 98]} label="Stop or 5 min idle" marker={marker} labelOffset={[0, 20]} />
      <Node x={234} y={60} w={160} h={52} label="Editing" sub="one editor per date" tone="state" />
      <Arrow from={[396, 86]} to={[464, 86]} label="for the others" marker={marker} labelOffset={[0, -10]} />
      <Node x={466} y={60} w={154} h={52} label="Someone else edits" sub="plan changes live" tone="muted" />
    </Diagram>
  );
}
