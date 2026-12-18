import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { BRAND, ROLE } from '@/content/common';
import { INK, PAPER, PRINT } from '@/lib/palette';
import { DESCENT, HAND, HAND_SIZES, LINE, SLANT } from '@/pen/handParams';
import { ASCENT, lettering, toHand } from '@/pen/letters';

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = 'image/png';

/** `byline` follows her name on top: who she is and what the card is; `subtitle` is the proof under the hand, up to two lines. */
export type OgText = { title: string; subtitle: string; byline: string };

/* An ImageResponse cannot read CSS variables: the colours are the literals of src/lib/palette.ts. */

const MARGIN = 80;
const SUBTITLE_SIZE = 28;
const SUBTITLE_LINE = 1.4;
const SUBTITLE_LINES = 2;
/** The byline over the hand, as in the site's header: her name in bold, then the role. */
const BYLINE_SIZE = 28;
/** Air between the hand and the print under it. */
const GAP = 40;
const MOST_LINES = 3;
/** The title's letter unit on the image, px (a small letter is 22 units): biggest first, as large as three lines allow, but never above 2 so a short title is no heavier than a long one. */
const UNITS = Array.from({ length: 40 }, (_, index) => 2 - index * 0.05);
/** The ballpoint's line in letter units: the page's widest display title, its line over its small letter in units of 22. */
const WEIGHT = HAND_SIZES.display.line[1] / (HAND_SIZES.display.small[1] / 22);

/** Alt text of a preview image. */
export const ogAlt = ({ title }: Pick<OgText, 'title'>): string => `${BRAND}, ${ROLE}. ${title}`;

const widthOf = (line: string): number => lettering(line, HAND).width + 8;

/** Words into lines no wider than `limit` letter units. */
function breakLines(words: readonly string[], limit: number): string[] {
  const lines: string[] = [];
  for (const word of words) {
    const last = lines.at(-1);
    if (last !== undefined && widthOf(`${last} ${word}`) <= limit) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** The biggest hand that fits the title in at most three lines between the margins, and still leaves room for the subtitle. */
function fitTitle(title: string): { lines: string[]; unit: number } {
  const words = toHand(title).split(' ');
  const room = OG_SIZE.height - 2 * MARGIN - BYLINE_SIZE * SUBTITLE_LINE - 2 * GAP - SUBTITLE_SIZE * SUBTITLE_LINE * SUBTITLE_LINES;
  for (const unit of UNITS) {
    const lines = breakLines(words, (OG_SIZE.width - 2 * MARGIN) / unit);
    const height = (ASCENT + LINE * (lines.length - 1) + DESCENT) * unit;
    if (lines.length <= MOST_LINES && height <= room) return { lines, unit };
  }
  throw new Error(`The title does not fit the preview image in ${MOST_LINES} lines: ${title}`);
}

/**
 * A 1200 × 630 link preview: who she is on top (her name in bold, as in the header), the title written in her hand (the
 * page's own letters, ink) under it, and the print that says what the page is at the bottom, on paper. No logo, no frame.
 */
export async function ogImage({ title, subtitle, byline }: OgText): Promise<ImageResponse> {
  const font = (weight: 'Regular' | 'Bold') => readFile(join(process.cwd(), `src/og/AtkinsonHyperlegibleNext-${weight}.ttf`));
  const [regular, bold] = await Promise.all([font('Regular'), font('Bold')]);
  const { lines, unit } = fitTitle(title);
  const written = lines.map((line) => lettering(line, HAND));
  const width = Math.max(...written.map((line) => line.width)) + 8;
  const height = ASCENT + LINE * (lines.length - 1) + DESCENT;
  const print = { display: 'flex', fontFamily: 'Atkinson', lineHeight: SUBTITLE_LINE, color: PRINT } as const;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: MARGIN, background: PAPER }}>
        <div style={{ ...print, fontSize: BYLINE_SIZE }}>
          <span style={{ fontWeight: 700 }}>{BRAND}</span>
          <span style={{ whiteSpace: 'pre' }}>{`, ${byline}`}</span>
        </div>
        <svg width={width * unit} height={height * unit} viewBox={`0 ${-ASCENT} ${width} ${height}`} fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
          {written.map(({ strokes }, row) => (
            <g key={row} transform={`translate(0 ${row * LINE}) skewX(${SLANT})`}>
              {strokes.map(({ d, pressure }, index) => (
                <path key={index} d={d} strokeWidth={WEIGHT * pressure} />
              ))}
            </g>
          ))}
        </svg>
        <div style={{ ...print, fontSize: SUBTITLE_SIZE, maxWidth: OG_SIZE.width - 2 * MARGIN, textWrap: 'balance' }}>{subtitle}</div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Atkinson', data: regular, style: 'normal', weight: 400 },
        { name: 'Atkinson', data: bold, style: 'normal', weight: 700 },
      ],
    },
  );
}
