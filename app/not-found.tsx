import type { Metadata } from 'next';
import { NOT_FOUND } from '@/content/lost';
import { ROUTES } from '@/content/common';
import { HandTitle } from '@/pen/HandTitle';
import { ArrowLink, PrimaryLink } from '@/ui/Links';
import { Lost } from '@/site/Lost';

/* no Open Graph and no Twitter card: a missing page is not shared. Next adds the noindex tag to a not-found page itself. */
export const metadata: Metadata = { title: { absolute: NOT_FOUND.title }, openGraph: null, twitter: null };

/** 404: the hand writes the title like on every page, one plain line, then the way home and to the case most old links pointed to. */
export default function NotFound() {
  return (
    <Lost
      heading={<HandTitle as="h1" first size="display" text={NOT_FOUND.heading} wide={NOT_FOUND.written} narrow={NOT_FOUND.written} />}
      line={NOT_FOUND.line}
    >
      <PrimaryLink href={ROUTES.home}>{NOT_FOUND.home}</PrimaryLink>
      <ArrowLink href={ROUTES.case}>{NOT_FOUND.caseLink}</ArrowLink>
    </Lost>
  );
}
