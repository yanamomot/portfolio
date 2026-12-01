import { MAX_STEP, WORKFLOWS, stepName, type WorkflowCode } from '@/erp/model/steps';
import styles from './WorkflowArtifact.module.css';

/* The test that runs every route (frontend e2e, workflow-pass.spec.ts) and its name, verbatim. */
const SPEC_FILE = 'workflow-pass.spec.ts';
const TEST_NAME = 'Every workflow W00–W13 passes its steps in order and rejects the other steps';

/* The pillow route and the first route, then two of the routes the reorganised line added. */
const EXCERPT: readonly WorkflowCode[] = ['W00', 'W1', 'W12', 'W13'];

/* Every step of today's line, 1 to 12 (the card's "from 10 steps to 12"); no workflow passes step 8, its column is empty. */
const STEPS = Array.from({ length: MAX_STEP }, (_, i) => i + 1);

/**
 * The workflows card's artifact (an artifact, not a demo): the test's name and an excerpt of the
 * workflow data the screens read, as a table of the steps each workflow passes, with the call's note on how to read
 * its row names. Static, server-rendered.
 */
export function WorkflowArtifact({ note }: { note?: string }) {
  return (
    <figure className={styles.artifact} aria-label={`${SPEC_FILE} and an excerpt of the workflow data`}>
      <p className={styles.artifactHead}>
        <span className={styles.artifactFile}>{SPEC_FILE}</span>
        <span className={styles.artifactTest}>“{TEST_NAME}”</span>
      </p>
      <table className={styles.steps}>
        <caption className={styles.stepsCaption}>
          From the workflow-pass spec I wrote; the steps each route passes, from the route data (excerpt)
          {/* what the row names W00–W13 are, read before the rows */}
          {note ? <span className={styles.stepsNote}>{note}</span> : null}
        </caption>
        <thead>
          <tr>
            <td />
            {STEPS.map((step) => (
              <th key={step} scope="col" abbr={stepName(step)}>
                {step}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {EXCERPT.map((code) => (
            <tr key={code}>
              <th scope="row">{code}</th>
              {STEPS.map((step) =>
                WORKFLOWS[code].includes(step) ? (
                  <td key={step} data-on="">
                    <span className="visually-hidden">passes</span>
                  </td>
                ) : (
                  <td key={step} />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
