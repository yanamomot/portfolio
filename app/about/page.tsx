import { ABOUT_META } from '@/content/about';
import { ROUTES } from '@/content/common';
import { aboutGraph } from '@/lib/json-ld';
import { pageMetadata } from '@/lib/page-metadata';
import { About } from '@/site/About';
import { JsonLd } from '@/ui/JsonLd';

export const metadata = pageMetadata({ ...ABOUT_META, path: ROUTES.about });

export default function AboutPage() {
  return (
    <>
      <JsonLd graph={aboutGraph} />
      <About />
    </>
  );
}
