'use client';

import { CONTACTS } from '@/content/site/common';
import { useCopyEmail } from './useCopyEmail';

type Props = { linkClassName: string; buttonClassName: string };

/**
 * The address as a mail link plus a «Copy» button, as siblings (a fragment), so the parent lays them out: a row of the
 * contact card, or the closing call's note card.
 */
export function CopyEmail({ linkClassName, buttonClassName }: Props) {
  const { copied, failed, copy } = useCopyEmail();
  return (
    <>
      <a className={linkClassName} href={`mailto:${CONTACTS.email}`}>{CONTACTS.email}</a>
      <button type="button" className={buttonClassName} onClick={copy}>
        {copied ? 'Copied' : failed ? 'Copy failed, select the address' : 'Copy'}
      </button>
      {/* a live region present from the start, so the result is announced; the button label alone is not */}
      <span role="status" className="visually-hidden">{copied ? 'Email copied' : failed ? 'Copy failed, select the address above' : ''}</span>
    </>
  );
}
