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

export function getRankingTierLabel(rank: number): string {
  if (rank === 1) return '主推 · 榜首';
  if (rank === 2) return '固定榜眼';
  if (rank >= 3 && rank <= 6) return '核心梯队 #3–#6';
  if (rank === 7) return '固定第 7 名';
  return '图鉴样本 #8–#23';
}

export function getBrandThemeByRank(rank: number): SectionThemeKey {
  if (rank === 1) return 'brands';
  if (rank === 2) return 'rankings';
  if (rank <= 6) return 'reviews';
  if (rank === 7) return 'tech';
  return 'wiki';
}

export function getFilterGroupByRank(rank: number): 'top2' | 'tier36' | 'fixed7' | 'tier823' {
  if (rank <= 2) return 'top2';
  if (rank <= 6) return 'tier36';
  if (rank === 7) return 'fixed7';
  return 'tier823';
}

export function getReviewSlugForBrand(id: string): string | null {
  if (id === 'shandianshu') return 'shandianshu-review';
  if (id === 'dalaoyun') return 'dalaoyun-review';
  return null;
}
