import { ROUTES } from '@/content/common';
import { CASE_META } from '@/content/case';
import { caseGraph } from '@/lib/json-ld';
import { pageMetadata } from '@/lib/page-metadata';
import { Case } from '@/site/Case';
import { JsonLd } from '@/ui/JsonLd';

export const metadata = pageMetadata({ ...CASE_META, path: ROUTES.case, article: CASE_META });

export default function CasePage() {
  return (
    <>
      <JsonLd graph={caseGraph} />
      <Case />
    </>
  );
}
