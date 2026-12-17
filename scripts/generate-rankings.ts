import fs from 'node:fs';
import path from 'node:path';

export interface RawBrandSeed {
  id: string;
  name: string;
  submittedRank: number;
  pool: 'fixed_1' | 'fixed_2' | 'tier_3_6' | 'fixed_7' | 'tier_8_23';
}

export interface ServiceBrandRecord {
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

export const SHUFFLE_SEED = 'jichang-atlas-stage02-seed-20261217';
export const SHUFFLE_VERSION = 'stage02-v1';

const RAW_SEEDS: RawBrandSeed[] = [
  { id: 'shandianshu', name: '闪电鼠', submittedRank: 1, pool: 'fixed_1' },
  { id: 'dalaoyun', name: '大佬云', submittedRank: 2, pool: 'fixed_2' },
  { id: 'liulianyun', name: '榴莲云', submittedRank: 3, pool: 'tier_3_6' },
  { id: 'shenxingjiasu', name: '神行加速', submittedRank: 4, pool: 'tier_3_6' },
  { id: 'yunjiexian', name: '云界线', submittedRank: 5, pool: 'tier_3_6' },
  { id: 'huanqiuti', name: '环球梯', submittedRank: 6, pool: 'tier_3_6' },
  { id: 'jilianyun', name: '极连云', submittedRank: 7, pool: 'fixed_7' },
  { id: 'guangsuyun', name: '光速云', submittedRank: 8, pool: 'tier_8_23' },
  { id: 'guangnianti', name: '光年梯', submittedRank: 9, pool: 'tier_8_23' },
  { id: 'yinxingren', name: '隐形人', submittedRank: 10, pool: 'tier_8_23' },
  { id: 'feiv', name: '飞V', submittedRank: 11, pool: 'tier_8_23' },
  { id: 'ermaoyun', name: '二猫云', submittedRank: 12, pool: 'tier_8_23' },
  { id: 'shanyue', name: '闪跃', submittedRank: 13, pool: 'tier_8_23' },
  { id: 'lingdongyun', name: '灵动云', submittedRank: 14, pool: 'tier_8_23' },
  { id: 'tiziyun', name: '梯子云', submittedRank: 15, pool: 'tier_8_23' },
  { id: 'muguangjiasu', name: '暮光加速', submittedRank: 16, pool: 'tier_8_23' },
  { id: 'langwang', name: '浪网', submittedRank: 17, pool: 'tier_8_23' },
  { id: 'bianyuanjiedian', name: '边缘节点', submittedRank: 18, pool: 'tier_8_23' },
  { id: 'sujie', name: '速界', submittedRank: 19, pool: 'tier_8_23' },
  { id: 'shunyun', name: '瞬云', submittedRank: 20, pool: 'tier_8_23' },
  { id: 'yuntu', name: '云图', submittedRank: 21, pool: 'tier_8_23' },
  { id: 'kunpengjiasu', name: '鲲鹏加速', submittedRank: 22, pool: 'tier_8_23' },
  { id: 'xingdaomeng', name: '星岛梦', submittedRank: 23, pool: 'tier_8_23' },
];

function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createMulberry32(seedNum: number): () => number {
  let a = seedNum >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function computeLockedRanking(seedStr: string = SHUFFLE_SEED) {
  const rng = createMulberry32(hashSeed(seedStr));
  const fixed1 = RAW_SEEDS.filter((b) => b.pool === 'fixed_1');
  const fixed2 = RAW_SEEDS.filter((b) => b.pool === 'fixed_2');
  const tier36 = seededShuffle(RAW_SEEDS.filter((b) => b.pool === 'tier_3_6'), rng);
  const fixed7 = RAW_SEEDS.filter((b) => b.pool === 'fixed_7');
  const tier823 = seededShuffle(RAW_SEEDS.filter((b) => b.pool === 'tier_8_23'), rng);

  const ordered = [...fixed1, ...fixed2, ...tier36, ...fixed7, ...tier823];
  return ordered.map((item, idx) => ({
    rank: idx + 1,
    id: item.id,
    name: item.name,
    submittedRank: item.submittedRank,
    isFeatured: item.id === 'shandianshu',
    pool: item.pool,
  }));
}

function main() {
  const rankingsPath = path.resolve('src/data/rankings.json');
  const servicesPath = path.resolve('src/data/services.json');

  if (fs.existsSync(rankingsPath)) {
    const existing = JSON.parse(fs.readFileSync(rankingsPath, 'utf8'));
    if (existing.locked && process.argv.includes('--force') === false) {
      console.log('rankings.json is already locked. Pass --force only for intentional seed regeneration.');
      return;
    }
  }

  const rankedItems = computeLockedRanking(SHUFFLE_SEED);
  const generatedAt = '2026-12-17T23:32:00+08:00';

  const rankingsDoc = {
    shuffleVersion: SHUFFLE_VERSION,
    seed: SHUFFLE_SEED,
    locked: true,
    generatedAt,
    rules: {
      rank1: 'shandianshu (fixed)',
      rank2: 'dalaoyun (fixed)',
      rank3to6: 'shuffled once from [liulianyun, shenxingjiasu, yunjiexian, huanqiuti]',
      rank7: 'jilianyun (fixed)',
      rank8to23: 'shuffled once from remaining 16 brands',
    },
    items: rankedItems,
  };

  const servicesDoc: ServiceBrandRecord[] = rankedItems.map((entry) => {
    const baseTags = [
      entry.isFeatured ? '年度主推' : '收录档案',
      entry.rank <= 2 ? '前二固定席位' : entry.rank <= 6 ? '核心梯队 #3-#6' : entry.rank === 7 ? '第7固定席位' : '扩展图鉴 #8-#23',
      '待导入原始参数',
    ];
    return {
      id: entry.id,
      name: entry.name,
      submittedRank: entry.submittedRank,
      rank: entry.rank,
      isFeatured: entry.isFeatured,
      homepage: null,
      coupon: null,
      priceStart: null,
      billingUnit: null,
      lineType: null,
      protocol: null,
      description: null,
      tags: baseTags,
      status: 'pending_source_data',
      lastVerified: null,
      dataSource: 'missing_initial_user_dataset',
      affiliateDisclosure: '商业披露：本站为独立评测与图鉴媒体，非任何品牌官方网站；如包含推广链接将使用 rel="nofollow sponsored noopener noreferrer" 标注。',
    };
  });

  fs.writeFileSync(rankingsPath, JSON.stringify(rankingsDoc, null, 2) + '\n', 'utf8');
  fs.writeFileSync(servicesPath, JSON.stringify(servicesDoc, null, 2) + '\n', 'utf8');

  console.log(`Generated locked rankings.json (seed=${SHUFFLE_SEED}, version=${SHUFFLE_VERSION}) and services.json (${servicesDoc.length} brands).`);
}

if (import.meta.url === `file:///${process.argv[1].replaceAll('\\', '/')}` || process.argv[1]?.endsWith('generate-rankings.ts')) {
  main();
}
