import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getOrderedServices } from '@data/brands';
import { buildCanonicalUrl } from '@utils/seo';

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export const GET: APIRoute = async () => {
  const services = getOrderedServices();
  const [guides, reviews, tutorials, tech, wiki, aiTools] = await Promise.all([
    getCollection('guides'),
    getCollection('reviews'),
    getCollection('tutorials'),
    getCollection('tech'),
    getCollection('wiki'),
    getCollection('aiTools'),
  ]);

  const tagSet = new Set<string>();
  for (const item of [...guides, ...reviews, ...tutorials, ...tech, ...wiki, ...aiTools]) {
    for (const tag of item.data.tags || []) {
      if (tag && !/[\\/:*?"<>|]/.test(tag)) {
        tagSet.add(tag);
      }
    }
  }

  const today = '2026-12-17';

  const entries: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> = [
    { loc: buildCanonicalUrl('/'), lastmod: today, changefreq: 'daily', priority: '1.0' },
    { loc: buildCanonicalUrl('/rankings/'), lastmod: today, changefreq: 'daily', priority: '0.9' },
    { loc: buildCanonicalUrl('/brands/'), lastmod: today, changefreq: 'daily', priority: '0.9' },
    { loc: buildCanonicalUrl('/free/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/budget/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/one-yuan/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/reviews/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/tutorials/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/tech/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/speedlab/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/wiki/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/guides/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/tools/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/tags/'), lastmod: today, changefreq: 'weekly', priority: '0.7' },
    { loc: buildCanonicalUrl('/hot-search/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/latest/'), lastmod: today, changefreq: 'daily', priority: '0.8' },
    { loc: buildCanonicalUrl('/ai-tools/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/os/windows/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/os/macos/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/os/linux/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/os/ios/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/os/android/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/os/ipados/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/compare/'), lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: buildCanonicalUrl('/risk-alerts/'), lastmod: today, changefreq: 'monthly', priority: '0.7' },
    { loc: buildCanonicalUrl('/faq/'), lastmod: today, changefreq: 'monthly', priority: '0.7' },
    { loc: buildCanonicalUrl('/about/'), lastmod: today, changefreq: 'monthly', priority: '0.6' },
    { loc: buildCanonicalUrl('/review-standards/'), lastmod: today, changefreq: 'monthly', priority: '0.6' },
    { loc: buildCanonicalUrl('/affiliate-disclosure/'), lastmod: today, changefreq: 'monthly', priority: '0.5' },
    { loc: buildCanonicalUrl('/contact/'), lastmod: today, changefreq: 'monthly', priority: '0.5' },
    { loc: buildCanonicalUrl('/privacy/'), lastmod: today, changefreq: 'yearly', priority: '0.4' },
    { loc: buildCanonicalUrl('/disclaimer/'), lastmod: today, changefreq: 'yearly', priority: '0.4' },
    ...services.map((s) => ({
      loc: buildCanonicalUrl(`/brands/${s.id}/`),
      lastmod: s.lastVerified || today,
      changefreq: 'weekly',
      priority: '0.8',
    })),
    ...guides.map((g) => ({
      loc: buildCanonicalUrl(`/guides/${g.id}/`),
      lastmod: g.data.updatedDate || today,
      changefreq: 'weekly',
      priority: '0.8',
    })),
    ...reviews.map((r) => ({
      loc: buildCanonicalUrl(`/reviews/${r.id}/`),
      lastmod: r.data.updatedDate || today,
      changefreq: 'weekly',
      priority: '0.8',
    })),
    ...tutorials.map((t) => ({
      loc: buildCanonicalUrl(`/tutorials/${t.id}/`),
      lastmod: t.data.updatedDate || today,
      changefreq: 'monthly',
      priority: '0.7',
    })),
    ...tech.map((t) => ({
      loc: buildCanonicalUrl(`/tech/${t.id}/`),
      lastmod: t.data.updatedDate || today,
      changefreq: 'monthly',
      priority: '0.7',
    })),
    ...wiki.map((w) => ({
      loc: buildCanonicalUrl(`/wiki/${w.id}/`),
      lastmod: w.data.updatedDate || today,
      changefreq: 'monthly',
      priority: '0.7',
    })),
    ...aiTools.map((a) => ({
      loc: buildCanonicalUrl(`/ai-tools/${a.id}/`),
      lastmod: a.data.updatedDate || today,
      changefreq: 'weekly',
      priority: '0.8',
    })),
    ...[...tagSet].map((tag) => ({
      loc: buildCanonicalUrl(`/tags/${encodeURIComponent(tag)}/`),
      lastmod: today,
      changefreq: 'weekly',
      priority: '0.6',
    })),
  ];

  // Deduplicate by exact canonical loc
  const deduped = Array.from(new Map(entries.map((e) => [e.loc, e])).values());

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...deduped.map(
      (u) =>
        `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    ),
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
