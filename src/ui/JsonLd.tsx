import type { FC } from 'react';

/** One structured-data graph as a script in the page (Next's JSON-LD pattern). `<` is escaped so no text can close the script. */
export const JsonLd: FC<{ graph: readonly object[] }> = ({ graph }) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') }}
  />
);
