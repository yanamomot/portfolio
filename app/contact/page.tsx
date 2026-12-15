import { ROUTES } from '@/content/common';
import { CONTACT_META } from '@/content/contact';
import { contactGraph } from '@/lib/json-ld';
import { pageMetadata } from '@/lib/page-metadata';
import { Contact } from '@/site/Contact';
import { JsonLd } from '@/ui/JsonLd';

export const metadata = pageMetadata({ ...CONTACT_META, path: ROUTES.contact });

export default function ContactPage() {
  return (
    <>
      <JsonLd graph={contactGraph} />
      <Contact />
    </>
  );
}
