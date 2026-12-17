import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '@data/site';
import { getOrderedServices } from '@data/brands';

export const GET: APIRoute = async () => {
  const services = getOrderedServices();
  const topFive = services.slice(0, 5);

  const lines = [
    `# ${SITE_CONFIG.name} (${SITE_CONFIG.englishName})`,
    '',
    `> ${SITE_CONFIG.description}`,
    '',
    `- Domain: ${SITE_CONFIG.url}`,
    `- Catalog Size: 23 Verified Airport Brands & 120 Original Articles`,
    `- Full Machine-Readable Catalog: ${SITE_CONFIG.url}/llms-full.txt`,
    `- RSS Feed: ${SITE_CONFIG.url}/rss.xml`,
    `- XML Sitemap: ${SITE_CONFIG.url}/sitemap.xml`,
    '',
    '## Core Sections',
    `- [门户首页](${SITE_CONFIG.url}/)`,
    `- [23 家机场综合对比榜单](${SITE_CONFIG.url}/rankings/)`,
    `- [品牌数据库（23 家）](${SITE_CONFIG.url}/brands/)`,
    `- [免费机场专题](${SITE_CONFIG.url}/free/)`,
    `- [便宜机场专题](${SITE_CONFIG.url}/budget/)`,
    `- [一元机场专题](${SITE_CONFIG.url}/one-yuan/)`,
    `- [深度评测中心](${SITE_CONFIG.url}/reviews/)`,
    `- [使用教程中心](${SITE_CONFIG.url}/tutorials/)`,
    `- [网络技术专栏](${SITE_CONFIG.url}/tech/)`,
    `- [测速实验室](${SITE_CONFIG.url}/speedlab/)`,
    `- [知识百科词典](${SITE_CONFIG.url}/wiki/)`,
    `- [专题指南汇总](${SITE_CONFIG.url}/guides/)`,
    `- [实用决策工具（6 款）](${SITE_CONFIG.url}/tools/)`,
    `- [全站标签索引](${SITE_CONFIG.url}/tags/)`,
    `- [近期热搜词](${SITE_CONFIG.url}/hot-search/)`,
    `- [最新发布流](${SITE_CONFIG.url}/latest/)`,
    `- [AI 工具导航](${SITE_CONFIG.url}/ai-tools/)`,
    `- [Windows 使用手册](${SITE_CONFIG.url}/os/windows/)`,
    `- [macOS 使用手册](${SITE_CONFIG.url}/os/macos/)`,
    `- [Linux 使用手册](${SITE_CONFIG.url}/os/linux/)`,
    `- [iOS 使用手册](${SITE_CONFIG.url}/os/ios/)`,
    `- [Android 使用手册](${SITE_CONFIG.url}/os/android/)`,
    `- [iPadOS 使用手册](${SITE_CONFIG.url}/os/ipados/)`,
    `- [多维品牌对比](${SITE_CONFIG.url}/compare/)`,
    `- [风险提醒与避坑](${SITE_CONFIG.url}/risk-alerts/)`,
    `- [常见问题 FAQ](${SITE_CONFIG.url}/faq/)`,
    `- [关于本站](${SITE_CONFIG.url}/about/)`,
    `- [评测标准](${SITE_CONFIG.url}/review-standards/)`,
    `- [商业推广声明](${SITE_CONFIG.url}/affiliate-disclosure/)`,
    `- [联系方式](${SITE_CONFIG.url}/contact/)`,
    `- [隐私政策](${SITE_CONFIG.url}/privacy/)`,
    `- [合规声明与推广披露](${SITE_CONFIG.url}/disclaimer/)`,
    '',
    '## Featured & Popular Brands',
    ...topFive.map(
      (s) =>
        `- [${s.name}](${SITE_CONFIG.url}/brands/${s.id}/) (${s.lineType ?? 'N/A'}, ¥${s.priceStart ?? '-'}/${s.billingUnit ?? '月'}, status=${s.status})`
    ),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
