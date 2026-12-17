import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');

function collectHtmlFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectHtmlFiles(full));
    else if (entry.isFile() && entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const errors: string[] = [];

if (!fs.existsSync(DIST)) {
  console.error('VALIDATE-SEO FAILED: dist/ does not exist.');
  process.exit(1);
}

// 1. Check robots.txt, llms.txt, llms-full.txt
const robotsPath = path.join(DIST, 'robots.txt');
if (!fs.existsSync(robotsPath)) {
  errors.push('Missing dist/robots.txt');
} else {
  const robots = fs.readFileSync(robotsPath, 'utf8');
  if (!robots.includes('Sitemap: https://jichangatlas.shop/sitemap.xml')) {
    errors.push('dist/robots.txt does not point to https://jichangatlas.shop/sitemap.xml');
  }
  if (!robots.includes('Disallow: /go/')) {
    errors.push('dist/robots.txt should disallow /go/');
  }
}

const llmsPath = path.join(DIST, 'llms.txt');
const llmsFullPath = path.join(DIST, 'llms-full.txt');
if (!fs.existsSync(llmsPath) || fs.readFileSync(llmsPath, 'utf8').length < 200) {
  errors.push('Missing or empty dist/llms.txt');
}
if (!fs.existsSync(llmsFullPath) || fs.readFileSync(llmsFullPath, 'utf8').length < 1000) {
  errors.push('Missing or incomplete dist/llms-full.txt');
}

// 2. Audit all HTML pages
const htmlFiles = collectHtmlFiles(DIST);
const titles = new Map<string, string>();
const descriptions = new Map<string, string>();
const schemaTypesSeen = new Set<string>();

for (const file of htmlFiles) {
  const rel = path.relative(DIST, file).replaceAll('\\', '/');
  const html = fs.readFileSync(file, 'utf8');
  const isNoindex = rel === '404.html' || rel.startsWith('go/');

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const title = titleMatch?.[1].trim() || '';
  if (!title) {
    errors.push(`Missing <title> in ${rel}`);
  } else if (!isNoindex) {
    if (titles.has(title)) errors.push(`Duplicate <title> "${title}" in ${rel} and ${titles.get(title)}`);
    titles.set(title, rel);
  }

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  const desc = descMatch?.[1].trim() || '';
  if (!desc) {
    errors.push(`Missing meta description in ${rel}`);
  } else if (!isNoindex) {
    if (descriptions.has(desc)) {
      errors.push(`Duplicate meta description in ${rel} and ${descriptions.get(desc)}`);
    }
    descriptions.set(desc, rel);
  }

  if (!/<link\s+rel="canonical"\s+href="https:\/\/jichangatlas\.shop\//i.test(html)) {
    errors.push(`Invalid or missing canonical link in ${rel}`);
  }

  if (!/<meta\s+property="og:title"/i.test(html) || !/<meta\s+property="og:description"/i.test(html)) {
    errors.push(`Missing Open Graph tags in ${rel}`);
  }

  if (!/<meta\s+name="twitter:card"/i.test(html) || !/<meta\s+name="twitter:title"/i.test(html)) {
    errors.push(`Missing Twitter Card tags in ${rel}`);
  }

  const robotsMeta = html.match(/<meta\s+name="robots"\s+content="([^"]+)"/i)?.[1] || '';
  if (isNoindex && !robotsMeta.includes('noindex')) {
    errors.push(`Page ${rel} should emit robots noindex`);
  }
  if (!isNoindex && !robotsMeta.includes('index')) {
    errors.push(`Page ${rel} missing robots index meta`);
  }

  // Validate JSON-LD blocks & forbid fabricated ratingValue / AggregateRating
  const jsonLdBlocks = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  if (jsonLdBlocks.length === 0) {
    errors.push(`No JSON-LD structured data found in ${rel}`);
  }
  for (const blk of jsonLdBlocks) {
    try {
      const parsed = JSON.parse(blk[1]);
      if (parsed['@type']) schemaTypesSeen.add(String(parsed['@type']));
      const serialized = JSON.stringify(parsed);
      if (/"ratingValue"|"AggregateRating"|"reviewRating"/i.test(serialized)) {
        errors.push(`Forbidden fabricated rating schema found in ${rel}`);
      }
    } catch (e) {
      errors.push(`Invalid JSON-LD in ${rel}: ${(e as Error).message}`);
    }
  }
}

for (const expectedType of ['Organization', 'WebSite', 'BreadcrumbList', 'Article', 'TechArticle', 'Review', 'ItemList', 'FAQPage']) {
  if (!schemaTypesSeen.has(expectedType)) {
    errors.push(`Missing expected Schema.org @type across site: ${expectedType}`);
  }
}

if (errors.length > 0) {
  console.error('VALIDATE-SEO FAILED:');
  for (const err of errors.slice(0, 20)) console.error(' - ' + err);
  process.exit(1);
}

console.log(
  `VALIDATE-SEO PASSED: ${htmlFiles.length} HTML files, unique titles/descriptions, canonicals, OG/Twitter, robots.txt, llms.txt & llms-full.txt, 0 fabricated ratings, schema types: [${[...schemaTypesSeen].join(', ')}].`
);
