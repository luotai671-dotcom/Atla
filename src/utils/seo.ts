import { SITE_CONFIG } from '@data/site';

export function buildCanonicalUrl(pathname: string): string {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const withSlash = clean.endsWith('/') ? clean : `${clean}/`;
  return new URL(withSlash, SITE_CONFIG.url).toString();
}

export function formatPageTitle(title?: string): string {
  if (!title || title === SITE_CONFIG.name) {
    return `${SITE_CONFIG.name}｜机场推荐、线路对比与客户端使用指南`;
  }
  if (title.endsWith(`｜${SITE_CONFIG.name}`)) {
    return title;
  }
  return `${title}｜${SITE_CONFIG.name}`;
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_CONFIG.name,
    alternateName: SITE_CONFIG.englishName,
    url: SITE_CONFIG.url,
    logo: `${SITE_CONFIG.url}/logo.svg`,
    email: SITE_CONFIG.editorialEmail,
    description: SITE_CONFIG.description,
  };
}

export function buildWebsiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_CONFIG.name,
    alternateName: SITE_CONFIG.englishName,
    url: SITE_CONFIG.url,
    inLanguage: 'zh-CN',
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

export function buildArticleJsonLd(opts: {
  type: 'Article' | 'TechArticle';
  title: string;
  description: string;
  publishDate: string;
  updatedDate: string;
  pathname: string;
  tags?: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': opts.type,
    headline: opts.title,
    description: opts.description,
    datePublished: opts.publishDate,
    dateModified: opts.updatedDate,
    inLanguage: 'zh-CN',
    mainEntityOfPage: buildCanonicalUrl(opts.pathname),
    keywords: (opts.tags || []).join(', '),
    author: {
      '@type': 'Organization',
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.name,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_CONFIG.url}/logo.svg`,
      },
    },
  };
}

/**
 * 真实评测结构化数据：不包含虚构的用户评价、ratingValue 或 AggregateRating。
 */
export function buildReviewJsonLd(opts: {
  title: string;
  description: string;
  brandName: string;
  brandSlug: string;
  publishDate: string;
  updatedDate: string;
  pathname: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Review',
    name: opts.title,
    description: opts.description,
    datePublished: opts.publishDate,
    dateModified: opts.updatedDate,
    inLanguage: 'zh-CN',
    url: buildCanonicalUrl(opts.pathname),
    itemReviewed: {
      '@type': 'Service',
      name: opts.brandName,
      url: buildCanonicalUrl(`/brands/${opts.brandSlug}/`),
    },
    author: {
      '@type': 'Organization',
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
  };
}

export function buildItemListJsonLd(opts: {
  name: string;
  pathname: string;
  items: Array<{ name: string; url: string; position: number }>;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: opts.name,
    url: buildCanonicalUrl(opts.pathname),
    numberOfItems: opts.items.length,
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    itemListElement: opts.items.map((item) => ({
      '@type': 'ListItem',
      position: item.position,
      name: item.name,
      url: buildCanonicalUrl(item.url),
    })),
  };
}
