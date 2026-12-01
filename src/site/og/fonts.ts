/* Red Hat Display (headline) and Red Hat Text (line) for the share images, fetched from Google Fonts at build and subset to the
   text drawn. If the fetch fails (offline build) the image falls back to the renderer's default sans: no crash. */
type OgFont = { name: string; data: ArrayBuffer; weight: 400 | 600 | 700; style: 'normal' };

async function load(family: string, weight: number, text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:wght@${weight}&text=${encodeURIComponent(text)}`)).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

export async function ogFonts(headline: string, line: string): Promise<OgFont[]> {
  const [display, text] = await Promise.all([load('Red Hat Display', 700, headline), load('Red Hat Text', 600, line)]);
  const fonts: OgFont[] = [];
  if (display) fonts.push({ name: 'Red Hat Display', data: display, weight: 700, style: 'normal' });
  if (text) fonts.push({ name: 'Red Hat Text', data: text, weight: 600, style: 'normal' });
  return fonts;
}
