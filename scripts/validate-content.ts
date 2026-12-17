import fs from 'node:fs';
import path from 'node:path';

interface ContentDoc {
  collection: string;
  file: string;
  slug: string;
  title: string;
  description: string;
  primaryKeyword: string;
  bodyText: string;
  effectiveLength: number;
  h2Count: number;
  internalLinks: number;
  ngrams: Set<string>;
}

const CONTENT_ROOT = path.resolve('src/content');
const MIN_LENGTHS: Record<string, number> = {
  reviews: 2500,
  tutorials: 1500,
  tech: 1500,
  guides: 1200,
  wiki: 1200,
  'ai-tools': 1200,
};

function parseFrontmatter(raw: string): { meta: Record<string, string>; body: string; extraRenderedText: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw, extraRenderedText: '' };
  const yaml = m[1];
  const meta: Record<string, string> = {};
  for (const line of yaml.split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z0-9_]+):\s*"?(.+?)"?$/);
    if (kv) meta[kv[1]] = kv[2].replace(/^"|"$/g, '');
  }
  const extraParts: string[] = [];
  const daMatch = yaml.match(/^directAnswer:\s*"?(.+?)"?$/m);
  if (daMatch) extraParts.push(daMatch[1]);
  for (const qm of yaml.matchAll(/^\s*-\s*question:\s*"?(.+?)"?$/gm)) {
    extraParts.push(qm[1]);
  }
  for (const am of yaml.matchAll(/^\s*answer:\s*"?(.+?)"?$/gm)) {
    extraParts.push(am[1]);
  }
  return { meta, body: m[2], extraRenderedText: extraParts.join(' ') };
}

function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]+`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_>|~#-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function countEffectiveChars(text: string): number {
  const compact = text.replace(/\s+/g, '');
  return compact.length;
}

function buildCharNgrams(text: string, n = 6): Set<string> {
  const clean = text.replace(/[\s，。！？、；：“”‘’（）【】《》,.!?:;()[\]{}"'/-]/g, '').toLowerCase();
  const grams = new Set<string>();
  for (let i = 0; i <= clean.length - n; i++) {
    grams.add(clean.slice(i, i + n));
  }
  return grams;
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  const [small, large] = a.size < b.size ? [a, b] : [b, a];
  for (const g of small) {
    if (large.has(g)) inter++;
  }
  return inter / (a.size + b.size - inter);
}

const docs: ContentDoc[] = [];
const errors: string[] = [];

const dirFlagIndex = process.argv.indexOf('--dir');
const targetDirFilter = dirFlagIndex !== -1 ? process.argv[dirFlagIndex + 1] : null;
const collections = fs
  .readdirSync(CONTENT_ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && (!targetDirFilter || d.name === targetDirFilter));

for (const col of collections) {
  const dir = path.join(CONTENT_ROOT, col.name);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.mdx'));
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const raw = fs.readFileSync(fullPath, 'utf8');
    const { meta, body, extraRenderedText } = parseFrontmatter(raw);
    const plain = stripMarkdown(`${extraRenderedText} ${body}`);
    const bodyOnlyPlain = stripMarkdown(body);
    const effectiveLength = countEffectiveChars(plain);
    const h2Count = (body.match(/^##\s+/gm) || []).length;
    const internalLinks = (body.match(/\]\(\/[^)]+\)/g) || []).length;
    const slug = file.replace(/\.mdx$/, '');

    docs.push({
      collection: col.name,
      file: `${col.name}/${file}`,
      slug,
      title: meta.title || '',
      description: meta.description || '',
      primaryKeyword: meta.primaryKeyword || '',
      bodyText: bodyOnlyPlain,
      effectiveLength,
      h2Count,
      internalLinks,
      ngrams: buildCharNgrams(bodyOnlyPlain, 6),
    });
  }
}

const seenTitles = new Map<string, string>();
const seenDescs = new Map<string, string>();
const seenKeywords = new Map<string, string>();

for (const doc of docs) {
  const minLen = MIN_LENGTHS[doc.collection] ?? 1200;
  if (doc.effectiveLength < minLen) {
    errors.push(`[LENGTH] ${doc.file}: ${doc.effectiveLength} chars < required ${minLen}`);
  }
  if (doc.h2Count < 3) {
    errors.push(`[HEADINGS] ${doc.file}: only ${doc.h2Count} H2 sections (expected >= 3)`);
  }
  if (doc.internalLinks < 1) {
    errors.push(`[LINKS] ${doc.file}: missing contextual internal links`);
  }

  if (!doc.title) errors.push(`[META] ${doc.file}: missing title`);
  else if (seenTitles.has(doc.title)) errors.push(`[DUP_TITLE] ${doc.file} duplicates ${seenTitles.get(doc.title)}`);
  else seenTitles.set(doc.title, doc.file);

  if (!doc.description) errors.push(`[META] ${doc.file}: missing description`);
  else if (seenDescs.has(doc.description)) errors.push(`[DUP_DESC] ${doc.file} duplicates ${seenDescs.get(doc.description)}`);
  else seenDescs.set(doc.description, doc.file);

  if (!doc.primaryKeyword) {
    errors.push(`[KEYWORD] ${doc.file}: missing primaryKeyword`);
  } else {
    const kw = doc.primaryKeyword.toLowerCase();
    if (seenKeywords.has(kw)) {
      errors.push(`[CANNIBALIZATION] ${doc.file} shares primaryKeyword "${doc.primaryKeyword}" with ${seenKeywords.get(kw)}`);
    } else {
      seenKeywords.set(kw, doc.file);
    }
  }
}

let maxSim = 0;
let maxPair = '';
for (let i = 0; i < docs.length; i++) {
  for (let j = i + 1; j < docs.length; j++) {
    const sim = jaccard(docs[i].ngrams, docs[j].ngrams);
    if (sim > maxSim) {
      maxSim = sim;
      maxPair = `${docs[i].file} <-> ${docs[j].file}`;
    }
    if (sim > 0.1) {
      errors.push(`[SIMILARITY] ${(sim * 100).toFixed(2)}% > 10% between ${docs[i].file} and ${docs[j].file}`);
    }
  }
}

const byCol = new Map<string, number>();
for (const d of docs) byCol.set(d.collection, (byCol.get(d.collection) || 0) + 1);

if (errors.length > 0) {
  console.error(`VALIDATE-CONTENT FAILED (${errors.length} issues):`);
  for (const err of errors.slice(0, 30)) console.error(' - ' + err);
  process.exit(1);
}

console.log(
  `VALIDATE-CONTENT PASSED: ${docs.length} MDX articles verified (${[...byCol.entries()].map(([k, v]) => `${k}=${v}`).join(', ')}), max pairwise similarity=${(maxSim * 100).toFixed(2)}% (${maxPair || 'n/a'}).`
);
