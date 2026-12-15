import { ROUTES } from '@/content/common';
import { WORK_META } from '@/content/work';
import { workGraph } from '@/lib/json-ld';
import { pageMetadata } from '@/lib/page-metadata';
import { Work } from '@/site/Work';
import { JsonLd } from '@/ui/JsonLd';

export const metadata = pageMetadata({ ...WORK_META, path: ROUTES.work });

export default function WorkPage() {
  return (
    <>
      <JsonLd graph={workGraph} />
      <Work />
    </>
  );
}
