import { ROUTES } from '@/content/common';
import { HOME_META } from '@/content/home';
import { homeGraph } from '@/lib/json-ld';
import { pageMetadata } from '@/lib/page-metadata';
import { Home } from '@/site/Home';
import { JsonLd } from '@/ui/JsonLd';

export const metadata = pageMetadata({ ...HOME_META, path: ROUTES.home });

export default function HomePage() {
  return (
    <>
      <JsonLd graph={homeGraph} />
      <Home />
    </>
  );
}
