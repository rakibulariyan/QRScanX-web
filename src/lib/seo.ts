import { SITE } from '../config/site';

export const ENTITY_IDS = {
  organization: `${SITE.url}/#organization`,
  website: `${SITE.url}/#website`,
  founder: `${SITE.url}/#founder`,
  androidApp: `${SITE.url}/#android-app`,
} as const;

export function getOrganizationEntity() {
  return {
    '@type': 'Organization',
    '@id': ENTITY_IDS.organization,
    name: SITE.developer,
    url: SITE.developerUrl,
    email: SITE.supportEmail,
    logo: new URL('/images/brand/barak-websoft-logo.webp', SITE.url).toString(),
    founder: { '@id': ENTITY_IDS.founder },
  };
}

export function getFounderEntity() {
  return {
    '@type': 'Person',
    '@id': ENTITY_IDS.founder,
    name: 'Rakibul Ariyan',
    url: new URL('/about/', SITE.url).toString(),
    image: new URL('/images/brand/rakibul-ariyan.webp', SITE.url).toString(),
    worksFor: { '@id': ENTITY_IDS.organization },
  };
}

export function getWebSiteEntity() {
  return {
    '@type': 'WebSite',
    '@id': ENTITY_IDS.website,
    name: SITE.name,
    url: `${SITE.url}/`,
    description: SITE.description,
    inLanguage: 'en',
    publisher: { '@id': ENTITY_IDS.organization },
  };
}

export function getAndroidAppEntity() {
  return {
    '@type': 'SoftwareApplication',
    '@id': ENTITY_IDS.androidApp,
    name: SITE.name,
    url: new URL('/app/', SITE.url).toString(),
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Android 10+ (API 29+)',
    author: { '@id': ENTITY_IDS.organization },
    publisher: { '@id': ENTITY_IDS.organization },
    ...(SITE.playStore.isLive && SITE.playStore.url
      ? { downloadUrl: SITE.playStore.url }
      : {}),
  };
}

export function buildWebAppSchema(params: {
  name: string;
  description: string;
  path: string;
}) {
  const url = new URL(params.path, SITE.url).toString();
  return {
    '@type': 'WebApplication',
    '@id': `${url}#webapp`,
    name: params.name,
    description: params.description,
    url,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (Web Browser)',
    browserRequirements: 'Requires JavaScript for client-side processing',
    isPartOf: { '@id': ENTITY_IDS.website },
    publisher: { '@id': ENTITY_IDS.organization },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };
}

export function buildGraph(nodes: Record<string, unknown>[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes,
  };
}
