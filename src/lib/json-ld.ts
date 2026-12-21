import { BRAND, CONTACTS, COUNTRY, LANGUAGE_CODES, NAV, PORTRAIT, ROLE, ROUTES, SCHOOL, STACK, SUMMARY, UNIVERSITY, type Route } from '@/content/common';
import { ABOUT_META } from '@/content/about';
import { CASE_HERO, CASE_META } from '@/content/case';
import { CONTACT_META } from '@/content/contact';
import { HOME_META } from '@/content/home';
import { WORK_META } from '@/content/work';
import { siteUrl } from './site-url';

/* Structured data for search engines. Every value is a text the site already shows (nothing is added). One graph per page;
   the nodes share @ids, so Home, About and the case describe the same person and the same site. A search engine reads one
   page at a time, so every graph names the person and the site in full instead of pointing at another page. */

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
  /* the portrait Home and About both show */
  image: `${siteUrl}${PORTRAIT.base}-${PORTRAIT.width}.webp`,
  email: `mailto:${CONTACTS.email}`,
  sameAs: [CONTACTS.linkedin, CONTACTS.github],
};

/* the site every page is part of, in every graph */
const websiteNode = {
  '@type': 'WebSite',
  '@id': website,
  url: at(ROUTES.home),
  name: BRAND,
  inLanguage: 'en',
  publisher: { '@id': person },
};

export const homeGraph = [
  websiteNode,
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
  websiteNode,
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
    description: SUMMARY,
    /* the About page's Facts: Location, Languages, Education */
    address: {
      '@type': 'PostalAddress',
      addressCountry: COUNTRY.code,
    },
    knowsLanguage: LANGUAGE_CODES,
    knowsAbout: STACK,
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: UNIVERSITY },
      { '@type': 'EducationalOrganization', name: SCHOOL },
    ],
  },
];

export const caseGraph = [
  websiteNode,
  {
    '@type': 'TechArticle',
    '@id': at(ROUTES.case, '#article'),
    url: at(ROUTES.case),
    headline: CASE_HERO.title,
    description: CASE_META.description,
    datePublished: CASE_META.published,
    dateModified: CASE_META.modified,
    inLanguage: 'en',
    image: at(ROUTES.case, '/opengraph-image'),
    mainEntityOfPage: at(ROUTES.case),
    author: { '@id': person },
    publisher: { '@id': person },
    isPartOf: { '@id': website },
  },
  {
    /* the way to the case through the header's menu: Home, Work, then the case under its heading */
    '@type': 'BreadcrumbList',
    itemListElement: [
      ...NAV.filter(({ href }) => href === ROUTES.home || href === ROUTES.work).map(({ label, href }) => ({ name: label, item: at(href) })),
      { name: CASE_HERO.title, item: at(ROUTES.case) },
    ].map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, ...crumb })),
  },
  personNode,
];

export const workGraph = [
  websiteNode,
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
  websiteNode,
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
