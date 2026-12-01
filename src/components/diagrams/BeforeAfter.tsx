import { useId } from 'react';
import { problem } from '@/content/site/problem';
import { Arrow, ArrowHead, Diagram, Group, Node } from './svg';
import styles from './BeforeAfter.module.css';

/**
 * The difference between before and after is the links. Before, three programs with broken links between
 * them (dashed, crossed). After, one app and the same order reaching every role live.
 */
export function BeforeAfter() {
  const marker = `ba-${useId().replace(/:/g, '')}`;
  const [orders, production, labels] = problem.programs;
  const [office, kiosk, dock] = problem.roles;
  return (
    <div className={styles.pair}>
      <Diagram viewBox="8 0 324 230" label={problem.alt.before} caption={problem.captions.before}>
        <ArrowHead id={marker} />
        <Group x={10} y={20} w={320} h={200} title="Before" />
        <Node x={30} y={50} w={120} h={44} label={orders} tone="muted" />
        <Node x={190} y={50} w={120} h={44} label={production} tone="muted" />
        <Node x={110} y={150} w={120} h={44} label={labels} tone="muted" />
        <Arrow from={[150, 72]} to={[188, 72]} broken marker={marker} />
        <Arrow from={[240, 96]} to={[205, 148]} broken marker={marker} />
      </Diagram>
      <Diagram viewBox="8 0 324 230" label={problem.alt.after} caption={problem.captions.after}>
        <ArrowHead id={`${marker}-a`} />
        <Group x={10} y={20} w={320} h={200} title="With the web app" />
        <Node x={100} y={44} w={140} h={48} label={problem.oneApp} sub="one order record" tone="state" />
        <Node x={22} y={156} w={92} h={40} label={office} sub="plans, orders" />
        <Node x={124} y={156} w={92} h={40} label={kiosk} sub="shop floor" />
        <Node x={226} y={156} w={92} h={40} label={dock} sub="truck dock" />
        <Arrow from={[140, 94]} to={[72, 154]} label="live" marker={`${marker}-a`} labelOffset={[-20, 0]} />
        <Arrow from={[170, 94]} to={[170, 154]} label="live" marker={`${marker}-a`} labelOffset={[22, 0]} />
        <Arrow from={[200, 94]} to={[268, 154]} label="live" marker={`${marker}-a`} labelOffset={[20, 0]} />
      </Diagram>
    </div>
  );
}
