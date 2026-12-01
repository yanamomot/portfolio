/* Work page copy. Figures come from the registry by id and show their source. */
import { FIGURES } from '@/content/case/figures';
import { typeset } from '@/content/case/text';

/** The case page's own title (the ERP case header and the Work card use different lines). */
export const ERP_CASE_TITLE = 'One web app follows each mattress, from recipe to loaded truck.';

const ROLE = 'Frontend Developer';

export const WORK = typeset({
  hero: {
    eyebrow: 'Work',
    title: 'One ERP in depth, and three commercial sites.',
    lead: 'I led the frontend of a production ERP for two years. Before and alongside it, I built parts of commercial sites as a Frontend Developer.',
  },
  case: {
    href: '/work/factory-erp',
    name: 'Production ERP',
    role: 'Lead Frontend Developer',
    title: `Production ERP, from the first commit to ${FIGURES.screenCount.value} screens in daily use`,
    /* public/work/recipes-crop.webp: the recipe editor, x 0, y 20, 900 x 520 of the 1280 capture */
    shot: { src: '/work/recipes-crop.webp', width: 1200, height: 693, alt: 'Recipe editor of the ERP, real screen on demo data' },
    facts: [
      { value: FIGURES.codeShare.value, line: `${FIGURES.codeShare.label}, by git blame` },
      { value: FIGURES.firstCommit.value, line: FIGURES.firstCommit.label },
    ],
    cta: 'Read the case',
  },
  cards: [
    {
      name: 'Textile-Contact',
      line: 'Storefront, cart, account and checkout for a 30,000+ product store, plus the SEO move from the old site.',
      role: ROLE,
      cover: '/work/textile-contact',
      url: 'https://tk.ua',
    },
    {
      name: 'Links.me',
      line: 'Built the platform list as a table, a new login and a finance page for advertisers and publishers.',
      role: ROLE,
      cover: '/work/links-me',
      url: 'https://links.me',
    },
    {
      name: 'Esporta Skola',
      line: 'Laid out the new Minecraft section and matched the tournament pages to the main site, on phones too.',
      role: ROLE,
      cover: '/work/esporta-skola',
      url: 'https://www.esportaskola.lv',
    },
  ],
  also: {
    title: 'What I also did',
    items: [
      { name: 'MeteoUa', line: 'Seven pages laid out in two weeks.' },
      { name: 'An online shop', line: 'Buying and renting: the payment and delivery page, checkout fixes, quick search and catalogue details.' },
    ],
  },
});
