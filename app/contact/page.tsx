import type { Metadata } from 'next';
import { pageOpenGraph } from '@/lib/site-url';
import { Contact } from '@/site/contact/Contact';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Book a 30-minute call or write to Yana Momot, a frontend lead moving to Finland who needs work-permit sponsorship.',
  alternates: { canonical: '/contact' },
  openGraph: pageOpenGraph('/contact'),
};

/* Contact: the pine hero with the call, then email with Copy, LinkedIn, GitHub, CV and where I am. No closing CTA block: the hero is the ask. */
export default function ContactPage() {
  return (
    <main id="top" tabIndex={-1}>
      <Contact />
    </main>
  );
}
