import { BOOKING_LABEL, BRAND, CONTACTS, ROLE, ROUTES, SCHOOL, STACK, SUMMARY, type Route } from '@/content/common';
import { ABOUT_META } from '@/content/about';
import { CASE_HERO, CASE_META } from '@/content/case';
import { CONTACT_META } from '@/content/contact';
import { HOME_META } from '@/content/home';
import { WORK_META } from '@/content/work';
import { siteUrl } from './site-url';

/* Structured data for search engines. Every value is a text the site already shows (nothing is added). One graph per page;
   the nodes share @ids, so Home, About and the case describe the same person and the same site. A search engine reads one
   page at a time, so every graph names the person in full instead of pointing at the About page. */

/** The address of a page, or of something on it (`suffix`: a fragment or a path under the page). */
const at = (path: Route, suffix = '') => `${siteUrl}${path}${suffix}`;

const website = at(ROUTES.home, '#website');
const person = at(ROUTES.about, '#person');

/* who the person is, in every graph; About adds the profile's facts */
const personNode = {
  '@type': 'Person',
  '@id': person,
  name: BRAND,
  jobTitle: ROLE,
  url: at(ROUTES.home),
  email: `mailto:${CONTACTS.email}`,
  contactPoint: { '@type': 'ContactPoint', contactType: BOOKING_LABEL, url: CONTACTS.booking },
  sameAs: [CONTACTS.linkedin, CONTACTS.github],
};

export const homeGraph = [
  {
    '@type': 'WebSite',
    '@id': website,
    url: at(ROUTES.home),
    name: BRAND,
    inLanguage: 'en',
    publisher: { '@id': person },
  },
  personNode,
  {
    '@type': 'WebPage',
    '@id': at(ROUTES.home, '#webpage'),
    url: at(ROUTES.home),
    name: HOME_META.title,
    description: HOME_META.description,
    isPartOf: { '@id': website },
    about: { '@id': person },
  },
];

export const aboutGraph = [
  {
    '@type': 'ProfilePage',
    '@id': at(ROUTES.about, '#profilepage'),
    url: at(ROUTES.about),
    name: ABOUT_META.title,
    inLanguage: 'en',
    isPartOf: { '@id': website },
    mainEntity: { '@id': person },
  },
  {
    ...personNode,
    image: at(ROUTES.about, '/portrait-614.webp'),
    description: SUMMARY,
    /* the About page's Facts: Location, Languages, Education */
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'UA',
    },
    knowsLanguage: ['en', 'fi', 'uk'],
    knowsAbout: STACK,
    alumniOf: { '@type': 'EducationalOrganization', name: SCHOOL },
  },
];

export const caseGraph = [
  {
    '@type': 'TechArticle',
    '@id': at(ROUTES.case, '#article'),
    url: at(ROUTES.case),
    headline: CASE_HERO.title,
    description: CASE_META.description,
    inLanguage: 'en',
    image: at(ROUTES.case, '/opengraph-image'),
    author: { '@id': person },
    isPartOf: { '@id': website },
  },
  personNode,
];

export const workGraph = [
  {
    '@type': 'CollectionPage',
    '@id': at(ROUTES.work, '#webpage'),
    url: at(ROUTES.work),
    name: WORK_META.title,
    description: WORK_META.description,
    inLanguage: 'en',
    isPartOf: { '@id': website },
    about: { '@id': person },
  },
  personNode,
];

export const contactGraph = [
  {
    '@type': 'ContactPage',
    '@id': at(ROUTES.contact, '#webpage'),
    url: at(ROUTES.contact),
    name: CONTACT_META.title,
    description: CONTACT_META.description,
    inLanguage: 'en',
    isPartOf: { '@id': website },
    about: { '@id': person },
  },
  personNode,
];
