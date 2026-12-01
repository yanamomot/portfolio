'use client';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import { BundleBars } from '@/components/diagrams/BundleBars';
import { RetrySequence } from '@/components/diagrams/RetrySequence';
import { SessionStates } from '@/components/diagrams/SessionStates';
import { WorkflowArtifact } from '@/components/problems/WorkflowArtifact';
import type { DecisionId } from '@/content/case/decisions';

/* The interactive demos are their own chunks, fetched when a card's Deeper opens (Deeper mounts them then). */
const loading = () => <div style={{ minHeight: 320 }} aria-hidden="true" />;
const RetryDemo = dynamic(() => import('@/components/demos/retry/Demo').then((m) => m.RetryDemo), { ssr: false, loading });
const SessionDemo = dynamic(() => import('@/components/demos/session/Demo').then((m) => m.SessionDemo), { ssr: false, loading });

const DEMOS: Record<DecisionId, ComponentType> = {
  scan: () => (
    <>
      <RetrySequence compact />
      <RetryDemo />
    </>
  ),
  planner: () => (
    <>
      <SessionStates compact />
      <SessionDemo />
    </>
  ),
  line: () => <WorkflowArtifact />,
  kiosk: BundleBars,
};

/** The demo of one decision. A component, so a server component can render it by id without reaching into this
    client module's objects (a client reference cannot be indexed on the server). */
export function DecisionDemo({ id }: { id: DecisionId }) {
  const Demo = DEMOS[id];
  return <Demo />;
}
