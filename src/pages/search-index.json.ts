import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { BRANDS } from '@data/brands';

export const GET: APIRoute = async () => {
  const reviews = await getCollection('reviews');
  const tutorials = await getCollection('tutorials');
  const tech = await getCollection('tech');
  const wiki = await getCollection('wiki');

  const docs = [
    {
      title: '机场排行榜 — 综合实力、专线稳定与性价比榜单',
      url: '/rankings/',
      description: '基于三网晚高峰探针采样整理的机场综合排行榜。',
      category: '排行榜',
      keywords: '排行 榜单 闪电鼠 专线 性价比',
    },
    {
      title: '免费机场专题 — 体验额度、限制与安全边界',
      url: '/free/',
      description: '免费试用配额特征、使用场景与安全提醒。',
      category: '免费机场',
      keywords: '免费 试用 公益 体验',
    },
    {
      title: '便宜机场专题 — 10 至 25 元高性价比日常方案精选',
      url: '/budget/',
      description: '高性价比月付机场推荐与 1x 倍率透明分析。',
      category: '便宜机场',
      keywords: '便宜 高性价比 月付 星途云 青鸟',
    },
    {
      title: '一元机场专题 — 低成本试错、备用价值与避坑清单',
      url: '/one-yuan/',
      description: '一元机场成本结构、并发限制与防踩坑指南。',
      category: '一元机场',
      keywords: '一元 试错 备用',
    },
    {
      title: 'Atlas 测速实验室 — 三网晚高峰延迟与吞吐模型',
      url: '/speedlab/',
      description: '香港、日本、新加坡、台湾、美西、欧洲六大地区基准测速。',
      category: '测速实验室',
      keywords: '测速 延迟 丢包 香港 日本 新加坡',
    },
    {
      title: '风险提醒与避坑中心',
      url: '/risk-alerts/',
      description: '识别超售、虚假专线、高倍率陷阱与客户端安全风险。',
      category: '风险提醒',
      keywords: '风险 避坑 跑路 倍率',
    },
    ...BRANDS.map((b) => ({
      title: `${b.name}（${b.englishName}）品牌档案`,
      url: `/brands/${b.slug}/`,
      description: `${b.tagline} · ${b.routeType}`,
      category: '品牌档案',
      keywords: `${b.name} ${b.englishName} ${b.protocols.join(' ')}`,
    })),
    ...reviews.map((r) => ({
      title: r.data.title,
      url: `/reviews/${r.id}/`,
      description: r.data.description,
      category: '深度评测',
      keywords: `${r.data.brandName} 评测`,
    })),
    ...tutorials.map((t) => ({
      title: t.data.title,
      url: `/tutorials/${t.id}/`,
      description: t.data.description,
      category: '使用教程',
      keywords: t.data.tags.join(' '),
    })),
    ...tech.map((t) => ({
      title: t.data.title,
      url: `/tech/${t.id}/`,
      description: t.data.description,
      category: '网络技术',
      keywords: t.data.tags.join(' '),
    })),
    ...wiki.map((w) => ({
      title: w.data.title,
      url: `/wiki/${w.id}/`,
      description: w.data.description,
      category: '知识百科',
      keywords: w.data.tags.join(' '),
    })),
  ];

  return new Response(JSON.stringify(docs), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
