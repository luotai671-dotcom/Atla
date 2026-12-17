import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_CONFIG } from '@data/site';
import { getOrderedServices } from '@data/brands';
import { FAQ_ITEMS } from '@data/faq';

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

  const lines: string[] = [
    `# ${SITE_CONFIG.brandMainTitle} (${SITE_CONFIG.englishSubtitle}) — Full Catalog`,
    '',
    `Canonical Origin: ${SITE_CONFIG.url}`,
    `Tagline: ${SITE_CONFIG.tagline}`,
    `Catalog Coverage: 23 Airport Brands & 120 Original Technical/Review Articles`,
    '',
    '## 1. 23-Brand Directory (from src/data/services.json)',
    '',
    ...services.map((s) => {
      const price = s.priceStart !== null ? `¥${s.priceStart}/${s.billingUnit ?? '周期'}` : 'null (pending_source_data)';
      return [
        `### ${s.name} (${s.id})`,
        `- URL: ${SITE_CONFIG.url}/brands/${s.id}/`,
        `- Price Start: ${price}`,
        `- Line Type: ${s.lineType ?? 'null'} | Protocol: ${s.protocol ?? 'null'}`,
        `- Coupon: ${s.coupon ?? 'null'} | Official Access Route: ${SITE_CONFIG.url}/go/${s.id}/`,
        `- Status: ${s.status} | Data Source: ${s.dataSource}`,
        `- Disclosure: ${s.affiliateDisclosure}`,
        '',
      ].join('\n');
    }),
    '## 2. Interactive Decision Tools, Intelligence & 6 OS Handbooks',
    `- [机场 Atlas 决策工具箱（6 款工具：价格计算器 / 流量计算器 / 预算直选器 / 品牌横向对比 / 客户端兼容性查询 / 机场筛选器）](${SITE_CONFIG.url}/tools/)`,
    `- [AI 工具导航（18 款常用 AI 服务与节点地区建议）](${SITE_CONFIG.url}/ai-tools/)`,
    `- [近期热搜词](${SITE_CONFIG.url}/hot-search/) | [最新发布流](${SITE_CONFIG.url}/latest/)`,
    `- [Windows 手册](${SITE_CONFIG.url}/os/windows/) | [macOS 手册](${SITE_CONFIG.url}/os/macos/) | [Linux 手册](${SITE_CONFIG.url}/os/linux/) | [iOS 手册](${SITE_CONFIG.url}/os/ios/) | [Android 手册](${SITE_CONFIG.url}/os/android/) | [iPadOS 手册](${SITE_CONFIG.url}/os/ipados/)`,
    `- [关于本站](${SITE_CONFIG.url}/about/) | [评测标准](${SITE_CONFIG.url}/review-standards/) | [商业推广声明](${SITE_CONFIG.url}/affiliate-disclosure/) | [联系方式](${SITE_CONFIG.url}/contact/) | [隐私政策](${SITE_CONFIG.url}/privacy/) | [免责声明](${SITE_CONFIG.url}/disclaimer/)`,
    '',
    '## 3. Editorial Guides, Reviews, Tutorials, Tech & Wiki',
    '',
    ...guides.map((g) => `- [Guide:${g.data.section}] ${g.data.title} -> ${SITE_CONFIG.url}/guides/${g.id}/`),
    ...reviews.map((r) => `- [Review] ${r.data.title} -> ${SITE_CONFIG.url}/reviews/${r.id}/`),
    ...tutorials.map((t) => `- [Tutorial] ${t.data.title} -> ${SITE_CONFIG.url}/tutorials/${t.id}/`),
    ...tech.map((t) => `- [Tech] ${t.data.title} -> ${SITE_CONFIG.url}/tech/${t.id}/`),
    ...wiki.map((w) => `- [Wiki] ${w.data.title} -> ${SITE_CONFIG.url}/wiki/${w.id}/`),
    ...aiTools.map((a) => `- [AI Tool] ${a.data.title} -> ${SITE_CONFIG.url}/ai-tools/${a.id}/`),
    '',
    '## 4. Frequently Asked Questions',
    '',
    ...FAQ_ITEMS.map((f) => `Q: ${f.question}\nA: ${f.answer}\n`),
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
