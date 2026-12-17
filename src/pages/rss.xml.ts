import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_CONFIG } from '@data/site';
import { buildCanonicalUrl } from '@utils/seo';

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function toRfc822Date(raw: string): string {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return new Date('2026-12-17T00:00:00Z').toUTCString();
  }
  return parsed.toUTCString();
}

export const GET: APIRoute = async () => {
  const [guides, reviews, tutorials, tech, wiki, aiTools] = await Promise.all([
    getCollection('guides'),
    getCollection('reviews'),
    getCollection('tutorials'),
    getCollection('tech'),
    getCollection('wiki'),
    getCollection('aiTools'),
  ]);

  const items = [
    ...guides.map((g) => ({
      title: g.data.title,
      description: g.data.description,
      link: buildCanonicalUrl(`/guides/${g.id}/`),
      category: g.data.categoryLabel,
      date: g.data.updatedDate || g.data.publishDate,
    })),
    ...reviews.map((r) => ({
      title: r.data.title,
      description: r.data.description,
      link: buildCanonicalUrl(`/reviews/${r.id}/`),
      category: `${r.data.brandName}评测`,
      date: r.data.updatedDate || r.data.publishDate,
    })),
    ...tutorials.map((t) => ({
      title: t.data.title,
      description: t.data.description,
      link: buildCanonicalUrl(`/tutorials/${t.id}/`),
      category: t.data.categoryLabel,
      date: t.data.updatedDate || t.data.publishDate,
    })),
    ...tech.map((t) => ({
      title: t.data.title,
      description: t.data.description,
      link: buildCanonicalUrl(`/tech/${t.id}/`),
      category: t.data.categoryLabel,
      date: t.data.updatedDate || t.data.publishDate,
    })),
    ...wiki.map((w) => ({
      title: w.data.title,
      description: w.data.description,
      link: buildCanonicalUrl(`/wiki/${w.id}/`),
      category: w.data.categoryLabel,
      date: w.data.updatedDate || w.data.publishDate,
    })),
    ...aiTools.map((a) => ({
      title: a.data.title,
      description: a.data.description,
      link: buildCanonicalUrl(`/ai-tools/${a.id}/`),
      category: a.data.categoryLabel,
      date: a.data.updatedDate || a.data.publishDate,
    })),
  ].sort((a, b) => {
    const da = new Date(a.date).getTime();
    const db = new Date(b.date).getTime();
    return (Number.isNaN(db) ? 0 : db) - (Number.isNaN(da) ? 0 : da);
  });

  const lastBuildDate = items[0] ? toRfc822Date(items[0].date) : new Date('2026-12-17T00:00:00Z').toUTCString();
  const rssUrl = `${SITE_CONFIG.url}/rss.xml`;

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(`${SITE_CONFIG.name}（${SITE_CONFIG.englishName}）`)}</title>`,
    `    <link>${escapeXml(`${SITE_CONFIG.url}/`)}</link>`,
    `    <description>${escapeXml(SITE_CONFIG.description)}</description>`,
    '    <language>zh-cn</language>',
    `    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(rssUrl)}" rel="self" type="application/rss+xml" />`,
    ...items.map(
      (item) =>
        `    <item>\n      <title>${escapeXml(item.title)}</title>\n      <link>${escapeXml(item.link)}</link>\n      <guid isPermaLink="true">${escapeXml(item.link)}</guid>\n      <description>${escapeXml(item.description)}</description>\n      <category>${escapeXml(item.category)}</category>\n      <pubDate>${escapeXml(toRfc822Date(item.date))}</pubDate>\n    </item>`
    ),
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
