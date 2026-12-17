import { SITE_CONFIG } from '@data/site';

export function buildCanonicalUrl(pathname: string): string {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const withSlash = clean.endsWith('/') ? clean : `${clean}/`;
  return new URL(withSlash, SITE_CONFIG.url).toString();
}

export function formatPageTitle(title?: string): string {
  if (!title || title === SITE_CONFIG.name) {
    return `${SITE_CONFIG.name} — 全球机场图鉴、线路测速与专业评测媒体`;
  }
  return `${title} | ${SITE_CONFIG.name}`;
}

export function buildWebsiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_CONFIG.name,
    alternateName: SITE_CONFIG.englishName,
    url: SITE_CONFIG.url,
    description: SITE_CONFIG.description,
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ label: string; href: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label,
      item: buildCanonicalUrl(item.href),
    })),
  };
}

export function buildFaqJsonLd(items: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
