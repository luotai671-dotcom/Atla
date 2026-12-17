import type { SectionThemeKey } from '@utils/theme';

export interface NavItem {
  label: string;
  href: string;
  theme: SectionThemeKey;
  megaId?: string;
}

export interface MegaLink {
  label: string;
  href: string;
  desc: string;
  badge?: string;
}

export interface MegaSection {
  id: string;
  title: string;
  subtitle: string;
  theme: SectionThemeKey;
  hubHref: string;
  hubLabel: string;
  columns: Array<{
    heading: string;
    links: MegaLink[];
  }>;
  spotlight?: {
    title: string;
    desc: string;
    href: string;
    cta: string;
  };
}

export interface SidebarLink {
  label: string;
  href: string;
  theme: SectionThemeKey;
  badge?: string;
}

export interface SidebarGroup {
  id: string;
  title: string;
  icon: 'atlas' | 'value' | 'lab' | 'guide';
  defaultOpen?: boolean;
  items: SidebarLink[];
}

export const PRIMARY_NAV: NavItem[] = [
  { label: '首页', href: '/', theme: 'rankings' },
  { label: '榜单排行', href: '/rankings/', theme: 'rankings', megaId: 'rankings' },
  { label: '品牌名录', href: '/brands/', theme: 'brands', megaId: 'rankings' },
  { label: '独立评测', href: '/reviews/', theme: 'reviews', megaId: 'reviews' },
  { label: '价格分析', href: '/budget/', theme: 'budget', megaId: 'value' },
  { label: '技术专线', href: '/tech/', theme: 'tech', megaId: 'learn' },
  { label: '六端手册', href: '/os/windows/', theme: 'tutorials', megaId: 'learn' },
  { label: 'AI 工具', href: '/ai-tools/', theme: 'speedlab' },
  { label: '热搜', href: '/hot-search/', theme: 'faq' },
];

export const MEGA_MENU_SECTIONS: Record<string, MegaSection> = {
  rankings: {
    id: 'rankings',
    title: '全球图鉴与 23 家品牌名录',
    subtitle: '汇集 23 家机场品牌真实起步价、专线架构、协议支持与同屏对比矩阵',
    theme: 'rankings',
    hubHref: '/rankings/',
    hubLabel: '查看 23 家完整榜单',
    columns: [
      {
        heading: '榜单与多维比较',
        links: [
          { label: '综合排行与对比', href: '/rankings/', desc: '按 IEPL/IPLC 专线、月付预算与优惠码筛选全部 23 家品牌', badge: '23 家' },
          { label: '精选与选型指南', href: '/guides/airport-recommend/', desc: '按场景、宽带环境与预算挑选适合线路' },
          { label: '品牌横向对比矩阵', href: '/compare/', desc: '价格、专线类型、协议与优惠码同屏对比' },
          { label: '风险与合规警示', href: '/risk-alerts/', desc: '识别低价过载、虚假专线与超长年付风险' },
        ],
      },
      {
        heading: '名录与品牌档案',
        links: [
          { label: '品牌名录全库（23 家）', href: '/brands/', desc: '支持按价格、线路、协议与场景筛选及优惠码一键复制' },
          { label: '闪电鼠', href: '/brands/shandianshu/', desc: 'IEPL+内网专线 · 8 元/月起品牌参数档案' },
          { label: '大佬云', href: '/brands/dalaoyun/', desc: 'IEPL 专线 · 8 元/月起品牌参数档案' },
          { label: '极连云', href: '/brands/jilianyun/', desc: 'IEPL 专线 · 18 元/月起品牌参数档案' },
        ],
      },
    ],
    spotlight: {
      title: '闪电鼠 · 品牌参数档案',
      desc: '公开资料标注采用 IEPL+内网专线架构并支持 VLESS 协议，8 元/月起（价格仅供参考，以官网为准）。',
      href: '/brands/shandianshu/',
      cta: '查看闪电鼠档案',
    },
  },
  value: {
    id: 'value',
    title: '套餐价格分析与低成本试错图谱',
    subtitle: '厘清免费试用限制、一元试错边界与月付性价比套餐真实成本',
    theme: 'budget',
    hubHref: '/budget/',
    hubLabel: '进入价格分析中心',
    columns: [
      {
        heading: '预算与价格分析',
        links: [
          { label: '套餐价格分析', href: '/budget/', desc: '对比月付起步价、1x 倍率透明性与预算底线', badge: '精选' },
          { label: '免费与一元观察', href: '/free/', desc: '盘点免费节点的限制、安全风险与可验证边界' },
          { label: '一元试错专项', href: '/one-yuan/', desc: '1 元试错适用场景、并发限制与防踩坑指南' },
        ],
      },
      {
        heading: '决策与选型工具',
        links: [
          { label: '选购与入门指南', href: '/wiki/plan-selection-guide/', desc: '按月付周期、设备并发与流量倍数科学决策' },
          { label: '决策计算工具箱', href: '/tools/', desc: '价格计算器、流量换算器、预算筛选与对比工具', badge: '6 款' },
        ],
      },
    ],
    spotlight: {
      title: '先算真实折合成本，再选月付档位',
      desc: '打开交互式价格与流量计算器，输入倍率与周期即可换算实际每百 GB 费用。',
      href: '/tools/',
      cta: '打开计算工具箱',
    },
  },
  reviews: {
    id: 'reviews',
    title: '独立评测档案与测速实验室',
    subtitle: '严格遵守零虚构规范，未测指标标注待核实，持续公开评测方法与延迟基准',
    theme: 'reviews',
    hubHref: '/reviews/',
    hubLabel: '浏览 23 篇独立评测',
    columns: [
      {
        heading: '评测档案与榜单',
        links: [
          { label: '独立评测库（23 篇）', href: '/reviews/', desc: '覆盖全站 23 家品牌的独立拆解与优缺点清单', badge: '23 篇' },
          { label: '闪电鼠深度评测', href: '/reviews/shandianshu-review/', desc: '8 元/月 IEPL+内网专线套餐、协议与核验档案' },
          { label: '大佬云深度评测', href: '/reviews/dalaoyun-review/', desc: '8 元/月 IEPL 专线架构、优惠码与注意事项拆解' },
        ],
      },
      {
        heading: '测速与情报流',
        links: [
          { label: '延迟与线路质量', href: '/speedlab/', desc: '探针基准模型与 9 篇测速方法论指南', badge: 'LAB' },
          { label: '最新发布流', href: '/latest/', desc: '按栏目筛选全站最新更新评测与技术文章' },
          { label: '近期热搜词', href: '/hot-search/', desc: '高频搜索专题入口与热门问题聚合' },
        ],
      },
    ],
    spotlight: {
      title: '测速实验室 · 拒绝单次峰值截图误导',
      desc: '公开三网晚高峰采样方法与物理距离延迟下限，帮助读者理性判读线路真实质量。',
      href: '/speedlab/',
      cta: '进入测速实验室',
    },
  },
  learn: {
    id: 'learn',
    title: '专线协议研究与六大系统使用手册',
    subtitle: '从 IEPL/IPLC 底层专线、VLESS Reality 到 Windows/macOS/Linux/iOS/Android/iPadOS 全端指南',
    theme: 'tech',
    hubHref: '/tech/',
    hubLabel: '浏览技术专栏',
    columns: [
      {
        heading: '专线技术与排错',
        links: [
          { label: 'IEPL 与 IPLC 专线', href: '/tech/iepl-vs-iplc-routes/', desc: 'L2 以太网专线与物理点对点电路核心区别' },
          { label: '现代传输协议栈', href: '/tech/vless-reality-protocol/', desc: 'VLESS、XTLS-Reality、Trojan 与 Hysteria 2 解析' },
          { label: '网络百科词典', href: '/wiki/', desc: 'BGP Anycast、流量倍率、原生 IP 与风控科普' },
          { label: '常见故障速查', href: '/wiki/subscription-failed-fix/', desc: '订阅失败、超时、DNS 残留与 TUN 排错' },
        ],
      },
      {
        heading: '六大系统软件手册',
        links: [
          { label: 'Windows 使用手册', href: '/os/windows/', desc: 'Clash Verge Rev / FlClash / v2rayN 安装配置' },
          { label: 'macOS 使用手册', href: '/os/macos/', desc: 'Apple Silicon / Intel 桌面客户端与代理配置' },
          { label: 'Linux 使用手册', href: '/os/linux/', desc: 'Mihomo / sing-box / 命令行透明代理指南' },
          { label: 'iOS & iPadOS 手册', href: '/os/ios/', desc: 'Shadowrocket / Stash / Karing 美区账号配置' },
          { label: 'Android 使用手册', href: '/os/android/', desc: 'FlClash / v2rayNG / Hiddify 安装与分流' },
        ],
      },
    ],
    spotlight: {
      title: 'AI 工具导航与客户端兼容性查询',
      desc: '查询主流 AI 工具节点区建议，并在 12 款官方客户端中快速筛选匹配你系统的工具。',
      href: '/ai-tools/',
      cta: '进入 AI 工具导航',
    },
  },
};

// 全新 4 组 24 项左侧图鉴导航架构（完全独立设计，不复用历史站点结构）
export const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    id: 'atlas-main',
    title: '图鉴主览',
    icon: 'atlas',
    defaultOpen: true,
    items: [
      { label: '图鉴首页', href: '/', theme: 'rankings' },
      { label: '精选与选型', href: '/guides/airport-recommend/', theme: 'rankings' },
      { label: '品牌名录', href: '/brands/', theme: 'brands', badge: '23' },
      { label: '综合排行与对比', href: '/rankings/', theme: 'rankings' },
      { label: '独立评测库', href: '/reviews/', theme: 'reviews' },
      { label: '套餐价格分析', href: '/budget/', theme: 'budget' },
      { label: '选购与入门指南', href: '/wiki/plan-selection-guide/', theme: 'wiki' },
    ],
  },
  {
    id: 'atlas-network',
    title: '线路与协议',
    icon: 'lab',
    defaultOpen: true,
    items: [
      { label: 'IEPL 与 IPLC 专线', href: '/tech/iepl-vs-iplc-routes/', theme: 'tech' },
      { label: '现代传输协议栈', href: '/tech/vless-reality-protocol/', theme: 'tech' },
      { label: '延迟与线路质量', href: '/speedlab/', theme: 'speedlab', badge: 'LAB' },
      { label: '网络百科词典', href: '/wiki/', theme: 'wiki' },
      { label: '常见故障速查', href: '/wiki/subscription-failed-fix/', theme: 'risk' },
      { label: '免费与一元观察', href: '/free/', theme: 'free' },
    ],
  },
  {
    id: 'atlas-intel',
    title: '情报与工具',
    icon: 'value',
    defaultOpen: true,
    items: [
      { label: '近期热搜词', href: '/hot-search/', theme: 'faq' },
      { label: '最新发布流', href: '/latest/', theme: 'reviews' },
      { label: 'AI 工具导航', href: '/ai-tools/', theme: 'speedlab', badge: 'AI' },
      { label: '决策计算工具箱', href: '/tools/', theme: 'compare' },
    ],
  },
  {
    id: 'atlas-clients',
    title: '六端使用手册',
    icon: 'guide',
    defaultOpen: true,
    items: [
      { label: '全端客户端总览', href: '/tutorials/', theme: 'tutorials' },
      { label: 'Windows 手册', href: '/os/windows/', theme: 'tutorials' },
      { label: 'macOS 手册', href: '/os/macos/', theme: 'tutorials' },
      { label: 'Linux 手册', href: '/os/linux/', theme: 'tutorials' },
      { label: 'iOS 手册', href: '/os/ios/', theme: 'tutorials' },
      { label: 'Android 手册', href: '/os/android/', theme: 'tutorials' },
      { label: 'iPadOS 手册', href: '/os/ipados/', theme: 'tutorials' },
    ],
  },
];

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterSubgroup {
  title: string;
  links: FooterLink[];
}

export interface FooterColumn {
  id: string;
  title: string;
  links?: FooterLink[];
  subgroups?: FooterSubgroup[];
}

// 注意：前台页脚与所有页面严格隐藏 XML sitemap 链接入口
export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    id: 'brands-buying',
    title: '机场档案与选购',
    links: [
      { label: '机场推荐', href: '/guides/airport-recommend/' },
      { label: '机场排行榜', href: '/rankings/' },
      { label: '23家机场品牌档案', href: '/brands/' },
      { label: '机场独立评测', href: '/reviews/' },
      { label: '机场套餐价格对比', href: '/compare/' },
      { label: '机场购买指南', href: '/wiki/plan-selection-guide/' },
      { label: '免费机场与便宜机场专题', href: '/budget/' },
    ],
  },
  {
    id: 'tech-topics',
    title: '网络技术与热门专题',
    links: [
      { label: 'IEPL 专线技术', href: '/tech/iepl-architecture/' },
      { label: 'IPLC 专线技术', href: '/tech/iplc-architecture/' },
      { label: 'VLESS 与 Reality', href: '/tech/vless-reality-protocol/' },
      { label: '线路速度与稳定性', href: '/speedlab/' },
      { label: '网络知识', href: '/wiki/' },
      { label: '网络故障排查', href: '/tech/client-config-and-troubleshooting/' },
      { label: 'AI 工具大全', href: '/ai-tools/' },
      { label: '热门搜索专题', href: '/hot-search/' },
    ],
  },
  {
    id: 'tutorials-governance',
    title: '软件教程与网站规范',
    subgroups: [
      {
        title: '软件教程',
        links: [
          { label: 'Windows 教程', href: '/os/windows/' },
          { label: 'macOS 教程', href: '/os/macos/' },
          { label: 'Linux 教程', href: '/os/linux/' },
          { label: 'iOS 教程', href: '/os/ios/' },
          { label: 'Android 教程', href: '/os/android/' },
          { label: 'iPadOS 教程', href: '/os/ipados/' },
        ],
      },
      {
        title: '网站规范',
        links: [
          { label: '关于本站', href: '/about/' },
          { label: '评测标准', href: '/review-standards/' },
          { label: '商业推广声明', href: '/affiliate-disclosure/' },
          { label: '隐私政策', href: '/privacy/' },
          { label: '免责声明', href: '/disclaimer/' },
          { label: '联系方式', href: '/contact/' },
        ],
      },
    ],
  },
];
