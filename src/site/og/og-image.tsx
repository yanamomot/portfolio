import { ImageResponse } from 'next/og';
import { BRAND } from '@/content/site/common';
import { ogFonts } from './fonts';
import { OG_COLORS as C } from './palette';

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = 'image/png';
const LINE = `${BRAND} · Frontend developer`;

/** The 1200 × 630 share image of a route: its H1 large on the dark canvas, the owner line under it. */
export async function ogImage(h1: string) {
  const headline = h1.replace(/ /g, ' ');
  const fonts = await ogFonts(headline, LINE);
  const display = fonts.some((f) => f.name === 'Red Hat Display') ? 'Red Hat Display' : 'sans-serif';
  const text = fonts.some((f) => f.name === 'Red Hat Text') ? 'Red Hat Text' : 'sans-serif';
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: `linear-gradient(135deg, ${C.dark} 0%, ${C.dark2} 100%)`,
          color: C.onDark,
        }}
      >
        <div style={{ display: 'flex', width: 96, height: 12, background: C.action, borderRadius: 6 }} />
        <div style={{ display: 'flex', fontFamily: display, fontWeight: 700, fontSize: headline.length > 60 ? 64 : 76, lineHeight: 1.08, letterSpacing: '-0.03em' }}>
          {headline}
        </div>
        <div style={{ display: 'flex', fontFamily: text, fontWeight: 600, fontSize: 32, color: C.accentOnDark }}>{LINE}</div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
