export type SectionThemeKey =
  | 'rankings'
  | 'free'
  | 'budget'
  | 'oneyuan'
  | 'reviews'
  | 'brands'
  | 'tutorials'
  | 'tech'
  | 'speedlab'
  | 'wiki'
  | 'compare'
  | 'risk'
  | 'faq';

export interface SectionThemeMeta {
  key: SectionThemeKey;
  label: string;
  accent: string;
  tint: string;
  badgeText: string;
  gradient: string;
}

const SECTION_THEMES: Record<SectionThemeKey, SectionThemeMeta> = {
  rankings: {
    key: 'rankings',
    label: '排行榜 · 蓝色系',
    accent: '#2878C8',
    tint: '#EEF5FC',
    badgeText: '#173B63',
    gradient: 'linear-gradient(135deg, #173B63 0%, #2878C8 100%)',
  },
  free: {
    key: 'free',
    label: '免费机场 · 青绿色系',
    accent: '#159B83',
    tint: '#EDF7F2',
    badgeText: '#0D5E4F',
    gradient: 'linear-gradient(135deg, #0E6959 0%, #159B83 100%)',
  },
  budget: {
    key: 'budget',
    label: '便宜机场 · 活力橙系',
    accent: '#F28C45',
    tint: '#FFF3E8',
    badgeText: '#944812',
    gradient: 'linear-gradient(135deg, #B85A17 0%, #F28C45 100%)',
  },
  oneyuan: {
    key: 'oneyuan',
    label: '一元机场 · 活力橙系',
    accent: '#F28C45',
    tint: '#FFF3E8',
    badgeText: '#944812',
    gradient: 'linear-gradient(135deg, #BA5A1B 0%, #F28C45 100%)',
  },
  reviews: {
    key: 'reviews',
    label: '深度评测 · 紫色系',
    accent: '#8068D9',
    tint: '#F3F0FC',
    badgeText: '#493499',
    gradient: 'linear-gradient(135deg, #4B389E 0%, #8068D9 100%)',
  },
  brands: {
    key: 'brands',
    label: '品牌数据库 · 品牌蓝',
    accent: '#2878C8',
    tint: '#EEF5FC',
    badgeText: '#173B63',
    gradient: 'linear-gradient(135deg, #173B63 0%, #2878C8 100%)',
  },
  tutorials: {
    key: 'tutorials',
    label: '使用教程 · 青绿色系',
    accent: '#159B83',
    tint: '#EDF7F2',
    badgeText: '#0D5E4F',
    gradient: 'linear-gradient(135deg, #125E5C 0%, #159B83 100%)',
  },
  tech: {
    key: 'tech',
    label: '网络技术 · 青绿色系',
    accent: '#159B83',
    tint: '#EDF7F2',
    badgeText: '#0D5E4F',
    gradient: 'linear-gradient(135deg, #105A5A 0%, #159B83 100%)',
  },
  speedlab: {
    key: 'speedlab',
    label: '测速实验室 · 蓝紫色系',
    accent: '#5B6ED8',
    tint: '#EEF2FD',
    badgeText: '#2A378A',
    gradient: 'linear-gradient(135deg, #2878C8 0%, #8068D9 100%)',
  },
  wiki: {
    key: 'wiki',
    label: '知识百科 · 青蓝系',
    accent: '#159B83',
    tint: '#EDF7F2',
    badgeText: '#0D5E4F',
    gradient: 'linear-gradient(135deg, #173B63 0%, #159B83 100%)',
  },
  compare: {
    key: 'compare',
    label: '品牌对比 · 品牌蓝',
    accent: '#2878C8',
    tint: '#EEF5FC',
    badgeText: '#173B63',
    gradient: 'linear-gradient(135deg, #173B63 0%, #2878C8 100%)',
  },
  risk: {
    key: 'risk',
    label: '风险提醒 · 珊瑚红',
    accent: '#EF6B65',
    tint: '#FEF0EF',
    badgeText: '#9B2722',
    gradient: 'linear-gradient(135deg, #A3312C 0%, #EF6B65 100%)',
  },
  faq: {
    key: 'faq',
    label: '常见问题 · 品牌蓝',
    accent: '#2878C8',
    tint: '#EEF5FC',
    badgeText: '#173B63',
    gradient: 'linear-gradient(135deg, #173B63 0%, #2878C8 100%)',
  },
};

export function getSectionTheme(key: SectionThemeKey): SectionThemeMeta {
  return SECTION_THEMES[key] ?? SECTION_THEMES.rankings;
}
