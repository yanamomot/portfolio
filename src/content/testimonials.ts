/* The two real LinkedIn recommendations, the one source for Home, the case and About.
   Name and title are as written there. The Ukrainian recommendation is shown in English and marked `translated`; the component adds `TRANSLATED_LABEL` under its author.
   Every displayed text must match the recommendation as written. */

/** `post` is the author's post under the name (03/home.md), as the copy gives it; `avatar` is the author's LinkedIn picture, a 100 px WebP in `public/about/`. */
export type Testimonial = { name: string; post: string; avatar: string; text: string; translated: boolean };

export const TRANSLATED_LABEL = 'Translated from Ukrainian';

const TESTIMONIALS: readonly [Testimonial, Testimonial] = [
  {
    name: 'Maksym Shkarupa',
    post: 'CEO, CTO & Co-founder, AltSolution',
    avatar: '/about/avatar-maksym.webp',
    translated: false,
    text: 'I had the pleasure of working with Yana, and I can confidently recommend her as a developer. Her greatest strength is her ability to see and truly understand problems – not just the symptoms, but their root causes – and then find the right solutions for them. She approaches every task thoughtfully, asks the right questions, and delivers solutions that actually work.',
  },
  {
    name: 'Dmytro Kardashuk',
    post: 'CVO & Co-founder, AltSolution',
    avatar: '/about/avatar-dmytro.webp',
    translated: true,
    text: 'I recommend Yana as a specialist and as a person who is very focused on the work, consistent and organised. She doesn’t just do tasks; she really thinks about the project and the product as a whole.',
  },
];

export const [CTO, PEER] = TESTIMONIALS;

/** One whole sentence of the CTO's recommendation; fails the build if the text no longer has it. */
function ctoSentence(index: number): string {
  const sentence = CTO.text.split(/(?<=\.) /)[index];
  if (sentence === undefined) throw new Error(`The CTO recommendation has no sentence ${index + 1}`);
  return sentence;
}

/** The strength sentence of the CTO's recommendation, whole (the Home hero quotes it in full). */
export const CTO_STRENGTH_LINE = ctoSentence(1);

/** The closing sentence of the CTO's recommendation, whole (the case ends on it). */
export const CTO_CLOSING_LINE = ctoSentence(2);
