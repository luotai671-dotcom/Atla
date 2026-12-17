import type { SectionThemeKey } from '@utils/theme';
import servicesRaw from './services.json';
import rankingsRaw from './rankings.json';

export interface ServiceBrand {
  id: string;
  name: string;
  submittedRank: number;
  rank: number;
  isFeatured: boolean;
  homepage: string | null;
  coupon: string | null;
  priceStart: number | null;
  billingUnit: string | null;
  lineType: string | null;
  protocol: string | null;
  description: string | null;
  tags: string[];
  status: string;
  lastVerified: string | null;
  dataSource: string;
  affiliateDisclosure: string;
}

export interface RankingItem {
  rank: number;
  id: string;
  name: string;
  submittedRank: number;
  isFeatured: boolean;
  pool: 'fixed_1' | 'fixed_2' | 'tier_3_6' | 'fixed_7' | 'tier_8_23';
}

export interface RankingManifest {
  shuffleVersion: string;
  seed: string;
  locked: boolean;
  generatedAt: string;
  rules: Record<string, string>;
  items: RankingItem[];
}

export const RANKING_MANIFEST = rankingsRaw as RankingManifest;

const SERVICES_MAP = new Map<string, ServiceBrand>(
  (servicesRaw as ServiceBrand[]).map((s) => [s.id, s])
);

export const SERVICES: ServiceBrand[] = RANKING_MANIFEST.items.map((item) => {
  const found = SERVICES_MAP.get(item.id);
  if (!found) {
    throw new Error(`Missing service entry in services.json for ranked id "${item.id}"`);
  }
  return found;
});

export function getOrderedServices(): ServiceBrand[] {
  return SERVICES;
}

export function getServiceById(id: string): ServiceBrand | undefined {
  return SERVICES_MAP.get(id);
}

export function getFeaturedService(): ServiceBrand {
  return SERVICES.find((s) => s.isFeatured) || SERVICES[0];
}

export function getRankingTierLabel(_rank: number): string {
  return '品牌档案';
}

export function getBrandLineBadge(service: ServiceBrand): string {
  if (service.lineType) return service.lineType;
  if (service.protocol) return `${service.protocol} 协议`;
  return '待核实';
}

export type BrandScenarioKey = 'entry' | 'mid' | 'high';
export type BrandLineKey = 'iepl' | 'iplc' | 'pending';
export type BrandPriceBand = 'low' | 'mid' | 'high' | 'pending';

export function getBrandLineKey(service: ServiceBrand): BrandLineKey {
  const line = (service.lineType || '').toLowerCase();
  if (line.includes('iepl') || line.includes('内网')) return 'iepl';
  if (line.includes('iplc')) return 'iplc';
  return 'pending';
}

export function getBrandPriceBand(service: ServiceBrand): BrandPriceBand {
  const price = service.priceStart;
  if (price === null) return 'pending';
  if (price <= 10) return 'low';
  if (price <= 20) return 'mid';
  return 'high';
}

export function getBrandScenario(service: ServiceBrand): {
  key: BrandScenarioKey;
  label: string;
  desc: string;
} {
  const price = service.priceStart;
  if (price !== null && price <= 10) {
    return {
      key: 'entry',
      label: '低预算试错',
      desc: '起步月付 ¥8–¥10（仅供参考），适合低门槛单月试用与客户端导入验证，实际配额与性能待核实。',
    };
  }
  if (price !== null && price <= 20) {
    return {
      key: 'mid',
      label: '常规月付对照',
      desc: '起步月付 ¥15–¥20（仅供参考），适合结合线路标注与优惠码进行单月对比，实际表现以自测为准。',
    };
  }
  return {
    key: 'high',
    label: '较高预算核验',
    desc: '起步月付 ¥22–¥30（仅供参考），适合月付预算较高且愿意至官网核对具体流量与设备规则的用户。',
  };
}

export function getBrandFeaturesText(service: ServiceBrand): string {
  const scenario = getBrandScenario(service);
  const protoText = service.protocol ? `支持 ${service.protocol} 协议` : '协议信息待核实';
  const couponText = service.coupon ? `提供优惠码 ${service.coupon}` : '暂无公开优惠码';
  if (service.lineType) {
    return `资料标注 ${service.lineType}，${protoText}，${couponText}；适用场景参考：${scenario.label}（未实测性能待核实）。`;
  }
  return `原始资料未标注线路类型（待核实），${protoText}，${couponText}；适用场景参考：${scenario.label}。`;
}

export function matchesBrandFilter(service: ServiceBrand, filter: string): boolean {
  const lineKey = getBrandLineKey(service);
  const price = service.priceStart ?? 999;
  if (filter === 'all') return true;
  if (filter === 'iepl') return lineKey === 'iepl';
  if (filter === 'iplc') return lineKey === 'iplc';
  if (filter === 'budget') return price > 0 && price <= 15;
  if (filter === 'coupon') return Boolean(service.coupon);
  return true;
}

export function getBrandThemeByRank(_rank: number): SectionThemeKey {
  return 'brands';
}

export function getFilterGroupByRank(rank: number): 'top2' | 'tier36' | 'fixed7' | 'tier823' {
  if (rank <= 2) return 'top2';
  if (rank <= 6) return 'tier36';
  if (rank === 7) return 'fixed7';
  return 'tier823';
}

export function getReviewSlugForBrand(id: string): string {
  return `${id}-review`;
}
