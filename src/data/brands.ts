import type { SectionThemeKey } from '@utils/theme';

export type BrandTier = 'flagship' | 'budget' | 'one-yuan' | 'free';

export interface BrandRecord {
  slug: string;
  name: string;
  englishName: string;
  tagline: string;
  summary: string;
  tier: BrandTier;
  tierLabel: string;
  theme: SectionThemeKey;
  rank: number;
  score: number;
  routeType: string;
  entryRegions: string[];
  nodeRegions: string[];
  startingPriceCny: number;
  billingModel: string;
  trafficQuota: string;
  maxDevices: string;
  protocols: string[];
  streamingUnlock: string;
  aiUnlock: string;
  avgLatencyHkMs: number;
  peakThroughputMbps: number;
  stabilityRate: string;
  featured?: boolean;
  reviewSlug?: string;
  highlights: string[];
  cautions: string[];
  /**
   * 受保护商业字段：第一阶段严禁捏造或改写推广链接与邀请码，保持 null。
   */
  affiliateUrl: string | null;
  inviteCode: string | null;
}

export const BRANDS: BrandRecord[] = [
  {
    slug: 'shandianshu',
    name: '闪电鼠',
    englishName: 'Shandianshu',
    tagline: '全天候低延迟 IEPL 专线主力图鉴标杆',
    summary:
      '主打深圳/上海双线入口 IEPL 专线传输，兼顾极低晚高峰抖动与原生流媒体解锁，适合高强度远程协作与 4K 影音日常主力使用。',
    tier: 'flagship',
    tierLabel: '主力主推',
    theme: 'brands',
    rank: 1,
    score: 9.4,
    routeType: 'IEPL 跨境专线 + BGP 入口冗余',
    entryRegions: ['深圳', '上海', '广州'],
    nodeRegions: ['香港', '日本', '新加坡', '台湾', '美国', '英国'],
    startingPriceCny: 28,
    billingModel: '月付 / 季付 / 年付',
    trafficQuota: '180GB - 1000GB',
    maxDevices: '不限设备（合理并发）',
    protocols: ['Shadowsocks', 'Trojan', 'VLESS'],
    streamingUnlock: 'Netflix / Disney+ / YouTube 4K 全区稳定',
    aiUnlock: 'ChatGPT / Claude / Gemini 原生支持',
    avgLatencyHkMs: 29,
    peakThroughputMbps: 780,
    stabilityRate: '99.4%',
    featured: true,
    reviewSlug: 'shandianshu-review',
    highlights: [
      '晚高峰 20:00–23:00 丢包率持续低于 0.3%',
      '香港与日本节点提供多运营商 BGP 智慧接入',
      '支持 Clash Verge Rev / Sing-box / Shadowrocket 一键托管',
    ],
    cautions: [
      '入门定价高于纯公网中转机场，不走超低价倾销路线',
      '部分冷门欧美节点高峰期需切换至备用负载均衡组',
    ],
    affiliateUrl: null,
    inviteCode: null,
  },
  {
    slug: 'xingtu-cloud',
    name: '星途云',
    englishName: 'Xingtu Cloud',
    tagline: '高性价比 BGP 均衡中转代表方案',
    summary:
      '面向学生与日常轻量办公用户的月付高性价比选择，采用广港/沪日双栈中转，保持较克制的超售比与清晰倍率说明。',
    tier: 'budget',
    tierLabel: '便宜精选',
    theme: 'budget',
    rank: 2,
    score: 8.8,
    routeType: 'BGP 多线中转 + 部分专线',
    entryRegions: ['广州', '上海'],
    nodeRegions: ['香港', '日本', '新加坡', '美国', '德国'],
    startingPriceCny: 12,
    billingModel: '月付 / 按量计费',
    trafficQuota: '120GB - 500GB',
    maxDevices: '5 台在线设备',
    protocols: ['Trojan', 'VLESS-Reality'],
    streamingUnlock: 'Netflix / YouTube 4K / Spotify',
    aiUnlock: 'ChatGPT / Gemini 常用节点可用',
    avgLatencyHkMs: 42,
    peakThroughputMbps: 520,
    stabilityRate: '98.1%',
    reviewSlug: 'xingtu-budget-review',
    highlights: [
      '支持灵活月付，降低长期订阅沉没成本',
      '亚太常用节点均采用 1× 标准倍率计费',
      '提供独立的流媒体与 AI 专用分组策略',
    ],
    cautions: [
      '周五晚高峰部分香港中转节点延迟存在小幅上浮',
      '高级专线节点仅对中阶以上套餐开放',
    ],
    affiliateUrl: null,
    inviteCode: null,
  },
  {
    slug: 'haifeng-edge',
    name: '海风边缘',
    englishName: 'Haifeng Edge',
    tagline: '多节点 Anycast 调度与开发者友好的研究线路',
    summary:
      '聚焦 SSH 终端长连接稳定性与亚太开发镜像拉取速度，提供低抖动日本、新加坡节点及清晰的协议调试日志。',
    tier: 'flagship',
    tierLabel: '技术优选',
    theme: 'tech',
    rank: 3,
    score: 8.9,
    routeType: 'IPLC 专线 + Anycast 调度',
    entryRegions: ['上海', '宁波', '广州'],
    nodeRegions: ['日本', '新加坡', '香港', '台湾', '美国'],
    startingPriceCny: 32,
    billingModel: '月付 / 季付',
    trafficQuota: '200GB - 800GB',
    maxDevices: '8 台设备',
    protocols: ['VLESS-Reality', 'Hysteria2', 'Trojan'],
    streamingUnlock: 'YouTube / Netflix / Twitch 稳定',
    aiUnlock: 'Claude / OpenAI API 专线低断连',
    avgLatencyHkMs: 33,
    peakThroughputMbps: 690,
    stabilityRate: '99.1%',
    highlights: [
      '原生适配 Sing-box 与 Hysteria2 抗丢包传输',
      '长连接会话保活优秀，适合远程开发终端',
    ],
    cautions: [
      '部分老旧客户端不支持最新 Reality 参数，需升级内核',
    ],
    affiliateUrl: null,
    inviteCode: null,
  },
  {
    slug: 'qingniao-lite',
    name: '青鸟轻享',
    englishName: 'Qingniao Lite',
    tagline: '入门级便宜月付套餐与轻度阅读方案',
    summary:
      '主打 10 元档位日常网页浏览、学术资料检索与基础流媒体播放，节点数量精简但维护频率较高。',
    tier: 'budget',
    tierLabel: '高性价比',
    theme: 'budget',
    rank: 4,
    score: 8.4,
    routeType: '公网加密中转（移动/联通优化）',
    entryRegions: ['广州', '北京'],
    nodeRegions: ['香港', '新加坡', '日本', '美国'],
    startingPriceCny: 9.9,
    billingModel: '月付',
    trafficQuota: '100GB',
    maxDevices: '3 台设备',
    protocols: ['Shadowsocks', 'VLESS'],
    streamingUnlock: 'YouTube 1080P/4K、部分区 Netflix',
    aiUnlock: 'ChatGPT 基础支持',
    avgLatencyHkMs: 51,
    peakThroughputMbps: 340,
    stabilityRate: '97.2%',
    highlights: [
      '月付不到 10 元即可获得 100GB 独立配额',
      '后台工单模板清晰，新手引导完善',
    ],
    cautions: [
      '并发设备限制较严（3 台），家庭共享需升级套餐',
    ],
    affiliateUrl: null,
    inviteCode: null,
  },
  {
    slug: 'yiyuan-sample',
    name: '微光一元站',
    englishName: 'Weiguang One',
    tagline: '低门槛试错与备用节点观察样本',
    summary:
      '代表典型一元/超低价月付线路形态，适合作为备用应急通道或客户端导入测试样本，不建议承载高稳定性生产任务。',
    tier: 'one-yuan',
    tierLabel: '一元专题',
    theme: 'oneyuan',
    rank: 5,
    score: 7.4,
    routeType: '共享公网直连 + 轻量中转',
    entryRegions: ['香港直连', '新加坡直连'],
    nodeRegions: ['香港', '美国', '日本'],
    startingPriceCny: 1,
    billingModel: '月付 1 元（限速限并发）',
    trafficQuota: '30GB - 60GB',
    maxDevices: '2 台设备',
    protocols: ['VMess', 'VLESS'],
    streamingUnlock: '仅限基础自制剧或部分解锁',
    aiUnlock: '偶发人机验证，需切换冷门区节点',
    avgLatencyHkMs: 88,
    peakThroughputMbps: 110,
    stabilityRate: '93.5%',
    highlights: [
      '极低试错成本，便于测试本地客户端规则是否生效',
      '作为主力机场意外维护时的临时备用入口',
    ],
    cautions: [
      '晚高峰拥塞明显，不建议购买半年或年付大额套餐',
      '共享 IP 较多，金融或重要账号登录务必开启二步验证',
    ],
    affiliateUrl: null,
    inviteCode: null,
  },
  {
    slug: 'polar-try',
    name: '极光试用仓',
    englishName: 'Polar Trial',
    tagline: '新用户免费体验配额与签到测试样本',
    summary:
      '用于展示免费机场的典型机制：提供注册体验流量或每日签到额度，并设置明确的限速策略与带宽上限以防滥用。',
    tier: 'free',
    tierLabel: '免费体验',
    theme: 'free',
    rank: 6,
    score: 7.2,
    routeType: '公益测试直连 / Cloudflare 优选',
    entryRegions: ['直连 / CDN 边缘'],
    nodeRegions: ['美国', '新加坡', '德国'],
    startingPriceCny: 0,
    billingModel: '免费体验额度（限量发放）',
    trafficQuota: '10GB / 月',
    maxDevices: '1-2 台设备',
    protocols: ['VLESS', 'Hysteria2'],
    streamingUnlock: '基本不支持原生流媒体解锁',
    aiUnlock: '需自行测试节点纯净度',
    avgLatencyHkMs: 135,
    peakThroughputMbps: 65,
    stabilityRate: '90.8%',
    highlights: [
      '零成本验证订阅格式与客户端兼容性',
      '适合极轻度文档查询或临时应急场景',
    ],
    cautions: [
      '免费节点存在随时下线与 IP 被风控的可能',
      '严禁在未加密或不受信任免费节点传输敏感明文数据',
    ],
    affiliateUrl: null,
    inviteCode: null,
  },
];

export function getBrandBySlug(slug: string): BrandRecord | undefined {
  return BRANDS.find((b) => b.slug === slug);
}

export function getBrandsByTier(tier: BrandTier): BrandRecord[] {
  return BRANDS.filter((b) => b.tier === tier);
}
