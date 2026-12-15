'use client';

import { useEffect } from 'react';
import { CONTACTS } from '@/content/common';
import { SITE_ERROR } from '@/content/lost';
import { Lost, PrintedTitle } from '@/site/Lost';
import { PrimaryButton, SecondaryLink } from '@/ui/Links';

type ErrorProps = { error: Error & { digest?: string }; reset: () => void };

/** The email carries the page's address and the error's digest, so a report needs no questions back. */
function reportHref(digest: string | undefined): string {
  const body = `Page: ${window.location.href}${digest ? `\nError: ${digest}` : ''}`;
  return `mailto:${CONTACTS.email}?subject=${encodeURIComponent(SITE_ERROR.subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * A page that failed. Printed only, without the pen: this screen must not depend on the code that may have just broken.
 * The visitor can try again, or tell her.
 */
export default function SiteError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <title>{SITE_ERROR.title}</title>
      <Lost heading={<PrintedTitle>{SITE_ERROR.heading}</PrintedTitle>} line={SITE_ERROR.line}>
        <PrimaryButton onClick={reset}>{SITE_ERROR.retry}</PrimaryButton>
        <SecondaryLink href={reportHref(error.digest)}>{SITE_ERROR.report}</SecondaryLink>
      </Lost>
    </>
  );
}
