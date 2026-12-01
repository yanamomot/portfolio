/* The two real LinkedIn recommendations, the one source for Home, the case and About.
   Name and title are as written there. The Ukrainian recommendation is shown in English with the translation noted in `note`.
   Every displayed text must match the recommendation as written. */

type Testimonial = { name: string; role: string; text: string; note?: string };

export const TESTIMONIALS: readonly [Testimonial, Testimonial] = [
  {
    name: 'Maksym Shkarupa',
    role: 'AltSolution LLC owner and Chief Technology Officer',
    text: 'I had the pleasure of working with Yana, and I can confidently recommend her as a developer. Her greatest strength is her ability to see and truly understand problems – not just the symptoms, but their root causes – and then find the right solutions for them. She approaches every task thoughtfully, asks the right questions, and delivers solutions that actually work.',
  },
  {
    name: 'Dmytro Kardashuk',
    role: 'AI Agents & Automation, ECOM, CRM, ERP, CyberSecurity',
    text: 'I recommend Yana as a specialist: very focused on the work, consistent and organised. She doesn’t just do tasks; she really thinks about the project and the product as a whole.',
    note: 'translated from Ukrainian',
  },
];

export const [CTO, PEER] = TESTIMONIALS;

/** The sentences of the CTO's recommendation: opening, the strength, the closing. */
const [, CTO_STRENGTH, CTO_CLOSING] = CTO.text.split(/(?<=\.) /);

/** The line the Home hero quotes: the strength sentence up to «root causes». */
export const CTO_QUOTE = CTO_STRENGTH.slice(0, CTO_STRENGTH.indexOf('root causes') + 'root causes'.length);

/** The closing sentence of the CTO's recommendation (Home's references). */
export const CTO_CLOSING_LINE = CTO_CLOSING;

/** The second sentence of the translated recommendation (Home's references). */
export const PEER_LINE = PEER.text.split(/(?<=\.) /)[1];

/** The excerpt the ERP case quotes. */
export const CTO_EXCERPT = `… ${CTO_CLOSING}`;
