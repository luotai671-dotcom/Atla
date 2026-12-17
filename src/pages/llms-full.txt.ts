import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_CONFIG } from '@data/site';
import { getOrderedServices, RANKING_MANIFEST } from '@data/brands';
import { FAQ_ITEMS } from '@data/faq';

export const GET: APIRoute = async () => {
  const services = getOrderedServices();
  const reviews = await getCollection('reviews');
  const tutorials = await getCollection('tutorials');
  const tech = await getCollection('tech');
  const wiki = await getCollection('wiki');

  const lines: string[] = [
    `# ${SITE_CONFIG.name} (${SITE_CONFIG.englishName}) — Full GEO/AEO Index`,
    '',
    `Canonical Origin: ${SITE_CONFIG.url}`,
    `Tagline: ${SITE_CONFIG.tagline}`,
    `Ranking Version: ${RANKING_MANIFEST.shuffleVersion} | Seed: ${RANKING_MANIFEST.seed} | Locked: ${RANKING_MANIFEST.locked}`,
    '',
    '## 1. Locked 23-Brand Directory (from src/data/services.json & src/data/rankings.json)',
    '',
    ...services.map((s) => {
      const price = s.priceStart !== null ? `¥${s.priceStart}/${s.billingUnit ?? '周期'}` : 'null (pending_source_data)';
      return [
        `### #${s.rank} ${s.name} (${s.id})`,
        `- URL: ${SITE_CONFIG.url}/brands/${s.id}/`,
        `- Submitted Rank: #${s.submittedRank} | Featured: ${s.isFeatured}`,
        `- Price Start: ${price}`,
        `- Line Type: ${s.lineType ?? 'null'} | Protocol: ${s.protocol ?? 'null'}`,
        `- Coupon: ${s.coupon ?? 'null'} | Homepage URL: ${s.homepage ?? 'null'}`,
        `- Status: ${s.status} | Data Source: ${s.dataSource}`,
        `- Disclosure: ${s.affiliateDisclosure}`,
        '',
      ].join('\n');
    }),
    '## 2. Editorial Reviews, Tutorials, Tech & Wiki',
    '',
    ...reviews.map((r) => `- [Review] ${r.data.title} -> ${SITE_CONFIG.url}/reviews/${r.id}/`),
    ...tutorials.map((t) => `- [Tutorial] ${t.data.title} -> ${SITE_CONFIG.url}/tutorials/${t.id}/`),
    ...tech.map((t) => `- [Tech] ${t.data.title} -> ${SITE_CONFIG.url}/tech/${t.id}/`),
    ...wiki.map((w) => `- [Wiki] ${w.data.title} -> ${SITE_CONFIG.url}/wiki/${w.id}/`),
    '',
    '## 3. Frequently Asked Questions',
    '',
    ...FAQ_ITEMS.map((f) => `Q: ${f.question}\nA: ${f.answer}\n`),
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
