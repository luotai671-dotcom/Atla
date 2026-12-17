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
    label: '榜单排行 · 琥珀金',
    accent: '#C98A1C',
    tint: '#FBF3E2',
    badgeText: '#6F4A08',
    gradient: 'linear-gradient(135deg, #1C1D22 0%, #35303F 62%, #523F1F 100%)',
  },
  free: {
    key: 'free',
    label: '免费观察 · 鼠尾草绿',
    accent: '#4D7C5F',
    tint: '#ECF3EE',
    badgeText: '#264633',
    gradient: 'linear-gradient(135deg, #1C2320 0%, #2F4F3C 100%)',
  },
  budget: {
    key: 'budget',
    label: '价格分析 · 陶土橙',
    accent: '#C4633A',
    tint: '#FBEFE9',
    badgeText: '#753318',
    gradient: 'linear-gradient(135deg, #271F1D 0%, #7D3B20 100%)',
  },
  oneyuan: {
    key: 'oneyuan',
    label: '一元观察 · 陶土橙',
    accent: '#C4633A',
    tint: '#FBEFE9',
    badgeText: '#753318',
    gradient: 'linear-gradient(135deg, #261E1D 0%, #8A4021 100%)',
  },
  reviews: {
    key: 'reviews',
    label: '独立评测 · 深紫灰',
    accent: '#685483',
    tint: '#F2EEF6',
    badgeText: '#3A2C4E',
    gradient: 'linear-gradient(135deg, #1F1C26 0%, #4E3E66 100%)',
  },
  brands: {
    key: 'brands',
    label: '品牌名录 · 石墨琥珀',
    accent: '#C98A1C',
    tint: '#FBF3E2',
    badgeText: '#6F4A08',
    gradient: 'linear-gradient(135deg, #1C1D22 0%, #35303F 60%, #59431C 100%)',
  },
  tutorials: {
    key: 'tutorials',
    label: '六端手册 · 石板灰',
    accent: '#4B6777',
    tint: '#EDF2F5',
    badgeText: '#283A45',
    gradient: 'linear-gradient(135deg, #1B2228 0%, #364F5E 100%)',
  },
  tech: {
    key: 'tech',
    label: '专线协议 · 石板灰',
    accent: '#4B6777',
    tint: '#EDF2F5',
    badgeText: '#283A45',
    gradient: 'linear-gradient(135deg, #1B2228 0%, #384F5E 100%)',
  },
  speedlab: {
    key: 'speedlab',
    label: '测速实验室 · 暗紫砂',
    accent: '#534B78',
    tint: '#EFEFF6',
    badgeText: '#2E284B',
    gradient: 'linear-gradient(135deg, #1E1D27 0%, #49416B 100%)',
  },
  wiki: {
    key: 'wiki',
    label: '百科故障 · 深灰青',
    accent: '#4B6777',
    tint: '#EDF2F5',
    badgeText: '#283A45',
    gradient: 'linear-gradient(135deg, #1C2026 0%, #354957 100%)',
  },
  compare: {
    key: 'compare',
    label: '对比矩阵 · 琥珀金',
    accent: '#C98A1C',
    tint: '#FBF3E2',
    badgeText: '#6F4A08',
    gradient: 'linear-gradient(135deg, #1C1D22 0%, #4A3921 100%)',
  },
  risk: {
    key: 'risk',
    label: '风险警示 · 砖红',
    accent: '#B84A44',
    tint: '#FAECEB',
    badgeText: '#6E221E',
    gradient: 'linear-gradient(135deg, #271B1C 0%, #7F2D29 100%)',
  },
  faq: {
    key: 'faq',
    label: '问答与热搜 · 紫灰金',
    accent: '#685483',
    tint: '#F2EEF6',
    badgeText: '#3A2C4E',
    gradient: 'linear-gradient(135deg, #1E1C25 0%, #463A5A 100%)',
  },
};

export function getSectionTheme(key: SectionThemeKey): SectionThemeMeta {
  return SECTION_THEMES[key] ?? SECTION_THEMES.rankings;
}
