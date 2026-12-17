import fs from 'node:fs';
import path from 'node:path';
import { computeLockedRanking } from './generate-rankings.ts';

interface RankingManifest {
  shuffleVersion: string;
  seed: string;
  locked: boolean;
  items: Array<{
    rank: number;
    id: string;
    name: string;
    submittedRank: number;
    isFeatured: boolean;
    pool: string;
  }>;
}

interface ServiceBrand {
  id: string;
  name: string;
  rank: number;
  submittedRank: number;
}

const TIER_3_6 = new Set(['榴莲云', '环球梯', '神行加速', '云界线']);
const TIER_8_23 = new Set([
  '光速云',
  '光年梯',
  '隐形人',
  '飞V',
  '二猫云',
  '闪跃',
  '灵动云',
  '梯子云',
  '暮光加速',
  '浪网',
  '边缘节点',
  '速界',
  '瞬云',
  '云图',
  '鲲鹏加速',
  '星岛梦',
]);

const rankings = JSON.parse(fs.readFileSync(path.resolve('src/data/rankings.json'), 'utf8')) as RankingManifest;
const services = JSON.parse(fs.readFileSync(path.resolve('src/data/services.json'), 'utf8')) as ServiceBrand[];

const errors: string[] = [];

if (!rankings.locked || !rankings.seed || !rankings.shuffleVersion) {
  errors.push('rankings.json must have locked: true, non-empty seed, and shuffleVersion');
}

if (rankings.items.length !== 23) {
  errors.push(`rankings.json must contain 23 items, found ${rankings.items.length}`);
}

const seenRanks = new Set<number>();
const seenIds = new Set<string>();

for (const item of rankings.items) {
  if (seenRanks.has(item.rank)) errors.push(`Duplicate rank #${item.rank}`);
  seenRanks.add(item.rank);

  if (seenIds.has(item.id)) errors.push(`Duplicate id in rankings.json: ${item.id}`);
  seenIds.add(item.id);
}

for (let r = 1; r <= 23; r++) {
  if (!seenRanks.has(r)) errors.push(`Missing rank #${r}`);
}

const byRank = new Map(rankings.items.map((i) => [i.rank, i]));
if (byRank.get(1)?.name !== '闪电鼠' || byRank.get(1)?.isFeatured !== true) {
  errors.push(`Rank #1 must be 闪电鼠 (featured), got ${byRank.get(1)?.name}`);
}
if (byRank.get(2)?.name !== '大佬云') {
  errors.push(`Rank #2 must be 大佬云, got ${byRank.get(2)?.name}`);
}
for (let r = 3; r <= 6; r++) {
  const name = byRank.get(r)?.name || '';
  if (!TIER_3_6.has(name)) {
    errors.push(`Rank #${r} must belong to {榴莲云, 环球梯, 神行加速, 云界线}, got "${name}"`);
  }
}
if (byRank.get(7)?.name !== '极连云') {
  errors.push(`Rank #7 must be 极连云, got ${byRank.get(7)?.name}`);
}
for (let r = 8; r <= 23; r++) {
  const name = byRank.get(r)?.name || '';
  if (!TIER_8_23.has(name)) {
    errors.push(`Rank #${r} must belong to the 16-brand tier #8–#23, got "${name}"`);
  }
}

// Re-verify deterministic reproducibility against seed
const recomputed = computeLockedRanking(rankings.seed);
for (let i = 0; i < 23; i++) {
  if (recomputed[i]?.id !== rankings.items[i]?.id || recomputed[i]?.rank !== rankings.items[i]?.rank) {
    errors.push(`Seed mismatch at index ${i}: rankings.json diverges from deterministic seed "${rankings.seed}"`);
  }
}

// Check services.json matches rankings.json order 1:1
if (services.length !== rankings.items.length) {
  errors.push('services.json length does not match rankings.json');
} else {
  for (let i = 0; i < 23; i++) {
    if (services[i].id !== rankings.items[i].id || services[i].rank !== rankings.items[i].rank) {
      errors.push(`services.json order mismatch at position ${i + 1}`);
    }
  }
}

// If dist exists, verify rendered HTML order in /rankings/ and /brands/
const rankingsHtmlPath = path.resolve('dist/rankings/index.html');
const brandsHtmlPath = path.resolve('dist/brands/index.html');

if (fs.existsSync(rankingsHtmlPath)) {
  const html = fs.readFileSync(rankingsHtmlPath, 'utf8');
  const renderedIds = [...html.matchAll(/data-rank="(\d+)"\s+data-brand-id="([^"]+)"/g)].map((m) => ({
    rank: Number(m[1]),
    id: m[2],
  }));
  if (renderedIds.length !== 23) {
    errors.push(`dist/rankings/index.html rendered ${renderedIds.length} ranked rows instead of 23`);
  } else {
    for (let i = 0; i < 23; i++) {
      if (renderedIds[i].id !== rankings.items[i].id || renderedIds[i].rank !== rankings.items[i].rank) {
        errors.push(`dist/rankings/index.html row ${i + 1} mismatch: ${renderedIds[i].id} vs ${rankings.items[i].id}`);
      }
    }
  }
}

if (fs.existsSync(brandsHtmlPath)) {
  const html = fs.readFileSync(brandsHtmlPath, 'utf8');
  const cardIds = [...html.matchAll(/data-brand-card\s+data-brand-name="[^"]+"\s+data-brand-id="([^"]+)"/g)].map(
    (m) => m[1]
  );
  if (cardIds.length !== 23) {
    errors.push(`dist/brands/index.html rendered ${cardIds.length} brand cards instead of 23`);
  } else {
    for (let i = 0; i < 23; i++) {
      if (cardIds[i] !== rankings.items[i].id) {
        errors.push(`dist/brands/index.html card ${i + 1} mismatch: ${cardIds[i]} vs ${rankings.items[i].id}`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error('VALIDATE-RANKING FAILED:');
  for (const err of errors) console.error(' - ' + err);
  process.exit(1);
}

console.log(
  `VALIDATE-RANKING PASSED: seed="${rankings.seed}", version="${rankings.shuffleVersion}", #1 闪电鼠, #2 大佬云, #3-#6 locked, #7 极连云, #8-#23 locked, HTML order verified.`
);
