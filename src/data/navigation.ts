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
  { label: '机场排行榜', href: '/rankings/', theme: 'rankings', megaId: 'rankings' },
  { label: '免费机场', href: '/free/', theme: 'free', megaId: 'value' },
  { label: '便宜机场', href: '/budget/', theme: 'budget', megaId: 'value' },
  { label: '机场评测', href: '/reviews/', theme: 'reviews', megaId: 'reviews' },
  { label: '品牌数据库', href: '/brands/', theme: 'brands', megaId: 'rankings' },
  { label: '使用教程', href: '/tutorials/', theme: 'tutorials', megaId: 'learn' },
  { label: '网络技术', href: '/tech/', theme: 'tech', megaId: 'learn' },
  { label: '测速实验室', href: '/speedlab/', theme: 'speedlab', megaId: 'reviews' },
  { label: '知识百科', href: '/wiki/', theme: 'wiki', megaId: 'learn' },
];

export const MEGA_MENU_SECTIONS: Record<string, MegaSection> = {
  rankings: {
    id: 'rankings',
    title: '全球机场榜单与 23 家品牌图鉴',
    subtitle: '基于固定随机种子锁定的 1–23 名榜单、品牌档案库与多维对比工具',
    theme: 'rankings',
    hubHref: '/rankings/',
    hubLabel: '查看 23 家完整排行榜',
    columns: [
      {
        heading: '核心榜单与比较',
        links: [
          { label: '23 家机场固定排行榜', href: '/rankings/', desc: '#1 闪电鼠 · #2 大佬云 · #3–#6 定序 · #7 极连云 · #8–#23', badge: 'TOP 23' },
          { label: '多维品牌对比矩阵', href: '/compare/', desc: '价格、线路类型、协议与优惠码同屏对照' },
          { label: '风险提醒与避坑中心', href: '/risk-alerts/', desc: '超低价过载、虚假专线与年付风险识别' },
        ],
      },
      {
        heading: '头部品牌档案',
        links: [
          { label: '全部 23 家品牌数据库', href: '/brands/', desc: '支持品牌筛选、关键词搜索与优惠码一键复制' },
          { label: '闪电鼠（#1 年度主推）', href: '/brands/shandianshu/', desc: '固定榜首主推品牌独立详情档案', badge: '主推' },
          { label: '大佬云（#2 固定榜眼）', href: '/brands/dalaoyun/', desc: '固定第 2 名头部品牌独立详情档案' },
          { label: '极连云（#7 固定席位）', href: '/brands/jilianyun/', desc: '固定第 7 名品牌独立详情档案' },
        ],
      },
    ],
    spotlight: {
      title: '闪电鼠 · Atlas 固定榜首主推品牌',
      desc: '在固定排序版本 stage02-v1 中稳居第 1 名，配套独立评测框架与推广披露通道。',
      href: '/brands/shandianshu/',
      cta: '进入闪电鼠档案',
    },
  },
  value: {
    id: 'value',
    title: '免费试错与高性价比专题',
    subtitle: '清晰区分免费额度、一元试错与月付性价比梯队的成本边界',
    theme: 'budget',
    hubHref: '/budget/',
    hubLabel: '进入便宜机场专题',
    columns: [
      {
        heading: '特惠与入门专题',
        links: [
          { label: '免费机场图谱', href: '/free/', desc: '明确限速、流量限额与免费节点的隐私安全红线', badge: '免费' },
          { label: '便宜机场性价比专题', href: '/budget/', desc: '月付预算规划、倍率透明性与选型框架', badge: '精选' },
          { label: '一元机场专项观察', href: '/one-yuan/', desc: '1 元试错适用场景、并发限制与防踩坑指南' },
        ],
      },
      {
        heading: '代表品牌与风控',
        links: [
          { label: '浏览器查看 23 家品牌库', href: '/brands/', desc: '按席位梯队筛选并核对起步价与优惠码' },
          { label: '风险与合规提示', href: '/risk-alerts/', desc: '明确低价年付、高倍率与闭源客户端风险边界' },
        ],
      },
    ],
    spotlight: {
      title: '低预算选购黄金法则',
      desc: '优先选择支持按月订阅、透明公布入口与倍率的品牌，避免盲目购买超长周期套餐。',
      href: '/one-yuan/',
      cta: '查看一元机场避坑指南',
    },
  },
  reviews: {
    id: 'reviews',
    title: '深度评测与测速实验室',
    subtitle: '独立评测研究框架、实验室模型对照与真实数据核验规范',
    theme: 'reviews',
    hubHref: '/reviews/',
    hubLabel: '浏览评测中心',
    columns: [
      {
        heading: '品牌评测档案',
        links: [
          { label: '机场评测总览', href: '/reviews/', desc: '坚持不虚构未实测数值的独立评测报告汇总', badge: '评测' },
          { label: '闪电鼠评测研究档案', href: '/reviews/shandianshu-review/', desc: '固定 #1 主推品牌的五维核验框架', badge: 'TOP 1' },
          { label: '大佬云评测研究档案', href: '/reviews/dalaoyun-review/', desc: '固定 #2 榜眼品牌的核验清单与档案入口' },
        ],
      },
      {
        heading: '测速与榜单',
        links: [
          { label: 'Atlas 测速实验室', href: '/speedlab/', desc: '香港/日本/新加坡/台湾/美欧六区参考模型', badge: 'Lab' },
          { label: '23 家固定排行榜', href: '/rankings/', desc: '锁定顺序的完整 23 品牌综合榜单' },
        ],
      },
    ],
    spotlight: {
      title: '测速实验室 · 客观数据口径',
      desc: '公开探针测试环境与时间窗口，拒绝使用单次闲时峰值截图替代日常晚高峰体验。',
      href: '/speedlab/',
      cta: '进入测速实验室',
    },
  },
  learn: {
    id: 'learn',
    title: '客户端教程、网络技术与百科',
    subtitle: '从客户端上手配置到 IEPL/IPLC 专线原理与 BGP 知识体系',
    theme: 'tech',
    hubHref: '/tutorials/',
    hubLabel: '查看使用教程中心',
    columns: [
      {
        heading: '实战教程与技术架构',
        links: [
          { label: '使用教程中心', href: '/tutorials/', desc: '覆盖桌面与移动端主流客户端的规范配置指引' },
          { label: 'Clash Verge Rev 快速入门', href: '/tutorials/clash-verge-quickstart/', desc: '订阅导入、分流规则与 TUN 模式核心设置' },
          { label: 'Sing-box 全平台配置指南', href: '/tutorials/sing-box-atlas-guide/', desc: '新一代高性能核心与多协议配置要点' },
        ],
      },
      {
        heading: '协议技术与百科术语',
        links: [
          { label: '网络技术研究', href: '/tech/', desc: '跨境专线传输、协议特征与抗干扰演进' },
          { label: 'IEPL 与 IPLC 专线解析', href: '/tech/iepl-vs-iplc-routes/', desc: '二层点对点专线与传统公网中转的本质差异' },
          { label: 'VLESS + Reality 机制详解', href: '/tech/vless-reality-protocol/', desc: '无落地证书特征的现代传输封装原理' },
          { label: '知识百科词典', href: '/wiki/', desc: 'BGP Anycast、流媒体解锁与倍率计费全解' },
        ],
      },
    ],
    spotlight: {
      title: '新手推荐路线：先懂规则再选客户端',
      desc: '掌握分流组与节点倍率概念后，任意机场均可实现秒级切换与低功耗后台运行。',
      href: '/wiki/',
      cta: '查阅知识百科',
    },
  },
};

export const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    id: 'atlas-overview',
    title: '图鉴总览与榜单',
    icon: 'atlas',
    defaultOpen: true,
    items: [
      { label: '门户总览', href: '/', theme: 'rankings' },
      { label: '23 家综合榜单', href: '/rankings/', theme: 'rankings', badge: '23' },
      { label: '品牌图鉴库', href: '/brands/', theme: 'brands' },
      { label: '多维横向对比', href: '/compare/', theme: 'compare' },
    ],
  },
  {
    id: 'atlas-value',
    title: '高性价比与特惠图谱',
    icon: 'value',
    defaultOpen: true,
    items: [
      { label: '免费试用图谱', href: '/free/', theme: 'free' },
      { label: '高性价比推荐', href: '/budget/', theme: 'budget' },
      { label: '一元试错专题', href: '/one-yuan/', theme: 'oneyuan' },
      { label: '闪电鼠主推档案', href: '/brands/shandianshu/', theme: 'brands', badge: '主推' },
    ],
  },
  {
    id: 'atlas-lab',
    title: '实测与决策工具',
    icon: 'lab',
    defaultOpen: true,
    items: [
      { label: '长周期深度评测', href: '/reviews/', theme: 'reviews' },
      { label: '测速实验室', href: '/speedlab/', theme: 'speedlab', badge: 'LAB' },
      { label: '决策工具箱（6款）', href: '/tools/', theme: 'speedlab', badge: '工具' },
      { label: '避坑与风险预警', href: '/risk-alerts/', theme: 'risk' },
    ],
  },
  {
    id: 'atlas-guide',
    title: '线路技术与指南',
    icon: 'guide',
    defaultOpen: true,
    items: [
      { label: '专题指南总库', href: '/guides/', theme: 'rankings' },
      { label: '客户端上手教程', href: '/tutorials/', theme: 'tutorials' },
      { label: '网络传输架构', href: '/tech/', theme: 'tech' },
      { label: '术语知识百科', href: '/wiki/', theme: 'wiki' },
      { label: '标签目录与 FAQ', href: '/tags/', theme: 'faq' },
    ],
  },
];

// 注意：根据永久规范三，前台页脚与所有页面严格隐藏 XML sitemap 链接入口
export const FOOTER_COLUMNS = [
  {
    title: '图鉴与榜单',
    links: [
      { label: '23 家机场排行榜', href: '/rankings/' },
      { label: '品牌数据库', href: '/brands/' },
      { label: '闪电鼠主推档案', href: '/brands/shandianshu/' },
      { label: '多维品牌对比', href: '/compare/' },
    ],
  },
  {
    title: '预算与特惠专题',
    links: [
      { label: '免费机场专题', href: '/free/' },
      { label: '便宜机场推荐', href: '/budget/' },
      { label: '一元机场观察', href: '/one-yuan/' },
      { label: '风险提醒与避坑', href: '/risk-alerts/' },
    ],
  },
  {
    title: '实测与技术研究',
    links: [
      { label: '深度评测中心', href: '/reviews/' },
      { label: '测速实验室', href: '/speedlab/' },
      { label: '网络技术专栏', href: '/tech/' },
      { label: '使用教程汇总', href: '/tutorials/' },
    ],
  },
  {
    title: '百科与工具支持',
    links: [
      { label: '6 款交互决策工具', href: '/tools/' },
      { label: '专题指南总库', href: '/guides/' },
      { label: '网络知识百科', href: '/wiki/' },
      { label: '全站标签与 FAQ', href: '/faq/' },
    ],
  },
];
