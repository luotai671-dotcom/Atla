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
    title: '全球机场榜单与品牌图鉴',
    subtitle: '以实测数据为基准的分层排行、品牌档案库与多维横向对比工具',
    theme: 'rankings',
    hubHref: '/rankings/',
    hubLabel: '查看完整综合排行榜',
    columns: [
      {
        heading: '核心榜单与比较',
        links: [
          { label: '机场综合排行榜', href: '/rankings/', desc: '五维加权综合表现、专线稳定性与性价比榜', badge: 'TOP' },
          { label: '多维品牌对比矩阵', href: '/compare/', desc: '价格、专线类型、流媒体与连接数同屏对照' },
          { label: '风险提醒与避坑中心', href: '/risk-alerts/', desc: '超低价过载、虚假专线与年付风险识别' },
        ],
      },
      {
        heading: '品牌图鉴与主推档案',
        links: [
          { label: '全部机场品牌数据库', href: '/brands/', desc: '按专线类型、价位区间与节点地区检索档案' },
          { label: '闪电鼠（Shandianshu）', href: '/brands/shandianshu/', desc: '全天候低延迟 IEPL 专线主力品牌深度档案', badge: '主推' },
          { label: '高频选购 FAQ', href: '/faq/', desc: '覆盖套餐规划、客户端选型与安全规范' },
        ],
      },
    ],
    spotlight: {
      title: '闪电鼠 · Atlas 重点跟踪品牌',
      desc: '香港/日本/新加坡低延迟专线在晚高峰保持稳定抖动表现，适合长期主力办公与流媒体。',
      href: '/brands/shandianshu/',
      cta: '进入闪电鼠档案',
    },
  },
  value: {
    id: 'value',
    title: '免费试错与高性价比专题',
    subtitle: '清晰区分长期可用、短期试用与一元体验线路的成本边界',
    theme: 'budget',
    hubHref: '/budget/',
    hubLabel: '进入便宜机场专题',
    columns: [
      {
        heading: '特惠与入门专题',
        links: [
          { label: '免费机场图谱', href: '/free/', desc: '筛选真实提供免费额度或签到体验的节点与限制说明', badge: '免费' },
          { label: '便宜机场性价比专题', href: '/budget/', desc: '月付 10-25 元档位的高可用日常线路精选', badge: '热选' },
          { label: '一元机场专项观察', href: '/one-yuan/', desc: '1 元试错适用场景、并发限制与防踩坑指南' },
        ],
      },
      {
        heading: '代表品牌与评测',
        links: [
          { label: '星途云（Xingtu）', href: '/brands/xingtu-cloud/', desc: '轻量化月付高性价比 BGP 线路样本档案' },
          { label: '星途云深度评测', href: '/reviews/xingtu-budget-review/', desc: '晚高峰 4K 实测与性价比得分拆解' },
          { label: '风险与合规提示', href: '/risk-alerts/', desc: '明确免费/一元节点的隐私与稳定性边界' },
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
    subtitle: '7×24 小时探针采集、晚高峰速率回放与逐项拆解报告',
    theme: 'reviews',
    hubHref: '/reviews/',
    hubLabel: '浏览全部深度评测',
    columns: [
      {
        heading: '深度测评报告',
        links: [
          { label: '机场评测总览', href: '/reviews/', desc: '独立五维评分模型与近期实测报告汇总', badge: '评测' },
          { label: '闪电鼠深度评测', href: '/reviews/shandianshu-review/', desc: '三网晚高峰测速、流媒体解锁与客服响应详测', badge: '9.4分' },
          { label: '星途云性价比评测', href: '/reviews/xingtu-budget-review/', desc: '百兆宽带入门档位真实表现记录' },
        ],
      },
      {
        heading: '测速数据与硬件基线',
        links: [
          { label: 'Atlas 测速实验室', href: '/speedlab/', desc: '香港/日本/新加坡/台湾/美欧六区实时模型数据', badge: 'Lab' },
          { label: '综合实力榜', href: '/rankings/', desc: '根据实验室数据自动对齐的综合榜与专线榜' },
        ],
      },
    ],
    spotlight: {
      title: '测速实验室 · 六大洲节点基准',
      desc: '公开探针测试环境、时间窗口与延迟统计口径，拒绝单一时段最高峰值截图误导。',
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
      { label: '综合实力榜', href: '/rankings/', theme: 'rankings', badge: 'TOP' },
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
    title: '实测与深度研究',
    icon: 'lab',
    defaultOpen: true,
    items: [
      { label: '长周期深度评测', href: '/reviews/', theme: 'reviews' },
      { label: '测速实验室', href: '/speedlab/', theme: 'speedlab', badge: 'LAB' },
      { label: '避坑与风险预警', href: '/risk-alerts/', theme: 'risk' },
    ],
  },
  {
    id: 'atlas-guide',
    title: '线路技术与指南',
    icon: 'guide',
    defaultOpen: true,
    items: [
      { label: '客户端上手教程', href: '/tutorials/', theme: 'tutorials' },
      { label: '网络传输架构', href: '/tech/', theme: 'tech' },
      { label: '术语知识百科', href: '/wiki/', theme: 'wiki' },
      { label: '高频问题解答', href: '/faq/', theme: 'faq' },
    ],
  },
];

// 注意：根据永久规范三，前台页脚与所有页面严格隐藏 sitemap 链接入口
export const FOOTER_COLUMNS = [
  {
    title: '图鉴与榜单',
    links: [
      { label: '机场排行榜', href: '/rankings/' },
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
    title: '百科与支持',
    links: [
      { label: '网络知识百科', href: '/wiki/' },
      { label: '常见问题 FAQ', href: '/faq/' },
      { label: 'Clash Verge 入门', href: '/tutorials/clash-verge-quickstart/' },
      { label: 'IEPL vs IPLC 解析', href: '/tech/iepl-vs-iplc-routes/' },
    ],
  },
];
