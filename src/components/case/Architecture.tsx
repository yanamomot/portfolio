'use client';

import type { ComponentType } from 'react';
import { AppArchitecture } from '@/components/diagrams/AppArchitecture';
import { DataFlow } from '@/components/diagrams/DataFlow';
import { Realtime } from '@/components/diagrams/Realtime';
import { architecture } from '@/content/case/architecture';
import { PanelTabs } from './panel/PanelTabs';
import styles from './Architecture.module.css';

/** The phone layout (vertical) and the wide one of a diagram; CSS shows the one that fits, so nothing moves after load. */
function Both({ Diagram }: { Diagram: ComponentType<{ compact?: boolean }> }) {
  return (
    <>
      <div className={styles.wide}>
        <Diagram />
      </div>
      <div className={styles.narrow}>
        <Diagram compact />
      </div>
    </>
  );
}

/** Three views of the same app, one tab each; a phone gets the vertical layout of each diagram. */
export function Architecture() {
  return (
    <PanelTabs
      label="Architecture views"
      tabs={[
        { id: 'flow', label: architecture.tabs.flow, render: () => <Both Diagram={DataFlow} /> },
        { id: 'app', label: architecture.tabs.app, render: () => <Both Diagram={AppArchitecture} /> },
        { id: 'realtime', label: architecture.tabs.realtime, render: () => <Both Diagram={Realtime} /> },
      ]}
    />
  );
}
