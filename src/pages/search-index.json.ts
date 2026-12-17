import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getOrderedServices } from '@data/brands';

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

  const docs = [
    {
      title: '机场排行榜 — 23 家固定排名与分层席位榜单',
      url: '/rankings/',
      description: '基于固定随机种子锁定的 23 家机场品牌综合排行榜。',
      category: '排行榜',
      keywords: '排行 榜单 23家 闪电鼠 大佬云 极连云',
    },
    {
      title: '免费机场专题 — 体验额度、限制与安全边界',
      url: '/free/',
      description: '免费试用配额特征、使用场景与安全提醒。',
      category: '免费机场',
      keywords: '免费 试用 公益 体验',
    },
    {
      title: '便宜机场专题 — 高性价比月付选型与倍率规范',
      url: '/budget/',
      description: '便宜月付方案评估框架与 1x 倍率透明分析。',
      category: '便宜机场',
      keywords: '便宜 高性价比 月付 预算',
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
      description: '香港、日本、新加坡、台湾、美西、欧洲六大地区基准测速模型。',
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
    {
      title: '机场决策工具箱 — 价格/流量/预算/对比/客户端/筛选器',
      url: '/tools/',
      description: '集成价格计算器、流量估算器、预算直选器、品牌横向对比、12款客户端兼容性与机场多维筛选器。',
      category: '决策工具',
      keywords: '价格计算器 流量计算器 预算筛选器 品牌对比 客户端兼容',
    },
    {
      title: '全站专题指南总库（38 篇）',
      url: '/guides/',
      description: '汇总排行榜指南、免费机场、一元与一分机场、便宜机场与测速实验室全部专题。',
      category: '专题指南',
      keywords: '专题指南 机场推荐 免费 一元 便宜 测速',
    },
    {
      title: '全站内容标签索引',
      url: '/tags/',
      description: '按协议、专线类型、预算档位、客户端及故障标签快速索引全站文章。',
      category: '标签索引',
      keywords: '标签 IEPL IPLC VLESS Reality 故障排查',
    },
    {
      title: '近期热搜词 — 机场、协议与客户端高频检索直达',
      url: '/hot-search/',
      description: '聚合机场 Atlas 高频搜索词条与热门专题直达卡片。',
      category: '近期热搜',
      keywords: '热门搜索 热搜词 闪电鼠 IEPL 免费 一元',
    },
    {
      title: '最新发布流 — 全站 101 篇评测、指南与技术更新',
      url: '/latest/',
      description: '按更新时间浏览全站评测、攻略指南、教程、技术文档与百科更新。',
      category: '最新文章',
      keywords: '最新文章 动态 更新 评测 教程',
    },
    {
      title: 'AI 工具导航 — 18 款常用 AI 助手与节点建议',
      url: '/ai-tools/',
      description: '汇总 ChatGPT、Claude、Gemini、Cursor 等常用 AI 工具官方入口与地区建议。',
      category: 'AI 工具',
      keywords: 'AI工具大全 ChatGPT Claude Gemini Cursor Midjourney',
    },
    {
      title: 'Windows 代理客户端配置与 TUN 模式手册',
      url: '/os/windows/',
      description: 'Clash Verge Rev、FlClash、v2rayN 在 Windows 10/11 上的规范安装与 TUN 设置。',
      category: '六端手册',
      keywords: 'Windows教程 Clash Verge v2rayN TUN模式',
    },
    {
      title: 'macOS (M 系列 / Intel) 代理客户端手册',
      url: '/os/macos/',
      description: 'macOS 下 Clash Verge Rev、FlClash、Stash 安装与终端代理技巧。',
      category: '六端手册',
      keywords: 'macOS教程 Apple Silicon Clash Verge Stash',
    },
    {
      title: 'Linux 与 OpenWrt 软路由代理配置手册',
      url: '/os/linux/',
      description: 'Ubuntu/Debian 桌面与无头服务器运行 Mihomo、sing-box 与 OpenClash 指南。',
      category: '六端手册',
      keywords: 'Linux教程 OpenWrt OpenClash Mihomo sing-box',
    },
    {
      title: 'iOS iPhone 客户端（Shadowrocket / Stash / Karing）手册',
      url: '/os/ios/',
      description: 'iPhone 外区下载、小火箭与 Stash 订阅配置及按需连接要点。',
      category: '六端手册',
      keywords: 'iOS教程 Shadowrocket 小火箭 Stash Karing',
    },
    {
      title: 'Android 安卓客户端（FlClash / v2rayNG / Hiddify）手册',
      url: '/os/android/',
      description: '安卓端官方 APK 获取、后台防杀与分应用代理配置教程。',
      category: '六端手册',
      keywords: 'Android教程 v2rayNG FlClash Hiddify',
    },
    {
      title: 'iPadOS 大屏分屏客户端配置与省流量指南',
      url: '/os/ipados/',
      description: 'iPad 通用授权复用、iCloud 同步规则与 4K 节点倍率注意。',
      category: '六端手册',
      keywords: 'iPadOS教程 iPad Shadowrocket Stash Karing',
    },
    ...services.map((s) => ({
      title: `#${s.rank} ${s.name}（${s.id}）品牌档案`,
      url: `/brands/${s.id}/`,
      description: s.description ?? `固定排名 #${s.rank} 机场品牌图鉴档案（${s.tags.join(' · ')}）。`,
      category: '品牌档案',
      keywords: `${s.name} ${s.id} ${s.tags.join(' ')} ${s.lineType ?? ''} ${s.protocol ?? ''}`,
    })),
    ...guides.map((g) => ({
      title: g.data.title,
      url: `/guides/${g.id}/`,
      description: g.data.description,
      category: g.data.categoryLabel,
      keywords: `${g.data.primaryKeyword} ${g.data.tags.join(' ')}`,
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
    ...aiTools.map((a) => ({
      title: a.data.title,
      url: `/ai-tools/${a.id}/`,
      description: a.data.description,
      category: 'AI 工具指南',
      keywords: `${a.data.primaryKeyword ?? ''} ${a.data.tags.join(' ')}`,
    })),
  ];

  return new Response(JSON.stringify(docs), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
