'use client';

import { useEffect } from 'react';
import { mailtoHref } from '@/content/common';
import { SITE_ERROR, reportBody } from '@/content/lost';
import { Lost, PrintedTitle } from '@/site/Lost';
import { PrimaryButton, SecondaryLink } from '@/ui/Links';

type ErrorProps = { error: Error & { digest?: string }; reset: () => void };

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
        <SecondaryLink href={mailtoHref(SITE_ERROR.subject, reportBody(window.location.href, error.digest))}>{SITE_ERROR.report}</SecondaryLink>
      </Lost>
    </>
  );
}
