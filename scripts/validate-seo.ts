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
  const isNoindex = rel === '404.html';

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const title = titleMatch?.[1].trim() || '';
  if (!title) {
    errors.push(`Missing <title> in ${rel}`);
  } else if (!isNoindex) {
    if (titles.has(title)) errors.push(`Duplicate <title> "${title}" in ${rel} and ${titles.get(title)}`);
    titles.set(title, rel);

    if (/机场\s*(Lens|Pilot|Scope)|JICHANG ATLAS|\b(SEO|GEO|AEO)\b/i.test(title)) {
      errors.push(`Forbidden legacy/marketing term in <title> (${rel}): ${title}`);
    }
    if (/Windows/i.test(title) && rel !== 'os/windows/index.html' && rel !== 'tags/Windows/index.html') {
      errors.push(`Unexpected "Windows" in non-Windows <title> (${rel}): ${title}`);
    }
    if (rel === 'index.html') {
      if (title !== '机场 Atlas｜机场推荐、线路对比与客户端使用指南') {
        errors.push(`Homepage <title> mismatch: got "${title}"`);
      }
    } else if (rel === 'rankings/index.html') {
      if (title !== '机场推荐与套餐对比｜机场 Atlas') {
        errors.push(`Rankings <title> mismatch: got "${title}"`);
      }
    } else {
      if (!title.endsWith('｜机场 Atlas')) {
        errors.push(`Subpage <title> missing "｜机场 Atlas" suffix (${rel}): ${title}`);
      }
      if (/^brands\/[^/]+\/index\.html$/.test(rel) && !title.endsWith('线路特点与套餐分析｜机场 Atlas')) {
        errors.push(`Brand detail <title> rule mismatch (${rel}): ${title}`);
      }
      if (/^tech\/[^/]+\/index\.html$/.test(rel) && !title.endsWith('实用指南｜机场 Atlas')) {
        errors.push(`Tech article <title> rule mismatch (${rel}): ${title}`);
      }
      if (/^tutorials\/[^/]+\/index\.html$/.test(rel) && !title.endsWith('安装配置与故障解决指南｜机场 Atlas')) {
        errors.push(`Tutorial <title> rule mismatch (${rel}): ${title}`);
      }
      if (/^os\/[^/]+\/index\.html$/.test(rel) && !title.endsWith('客户端安装配置与故障解决指南｜机场 Atlas')) {
        errors.push(`OS handbook <title> rule mismatch (${rel}): ${title}`);
      }
    }
  }

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  const desc = descMatch?.[1].trim() || '';
  if (!desc) {
    errors.push(`Missing meta description in ${rel}`);
  } else {
    if (desc.length < 30) {
      errors.push(`Meta description too short (${desc.length} < 30) in ${rel}`);
    }
    if (!isNoindex) {
      if (descriptions.has(desc)) {
        errors.push(`Duplicate meta description in ${rel} and ${descriptions.get(desc)}`);
      }
      descriptions.set(desc, rel);
    }
  }

  const canonicalHref = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1] || '';
  if (!/<link\s+rel="alternate"\s+hreflang="zh-CN"\s+href="[^"]+"/i.test(html)) {
    errors.push(`Missing hreflang="zh-CN" in ${rel}`);
  }
  if (!/<link\s+rel="alternate"\s+hreflang="x-default"\s+href="[^"]+"/i.test(html)) {
    errors.push(`Missing hreflang="x-default" in ${rel}`);
  }

  const legacyMatch = html.match(/机场\s*(Lens|Pilot|Scope)|jichang(lens|pilot|scope)|JICHANG ATLAS/i);
  if (legacyMatch) {
    errors.push(`Legacy brand or domain text "${legacyMatch[0]}" found in ${rel}`);
  }

  const mainRaw = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
  const mainClean = mainRaw.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  const headingMatches = [...mainClean.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
  const h1Count = headingMatches.filter((lv) => lv === 1).length;
  if (h1Count !== 1) {
    errors.push(`Expected exactly 1 <h1> in <main> for ${rel}, got ${h1Count}`);
  }
  let prevHeading = 0;
  for (const lv of headingMatches) {
    if (prevHeading > 0 && lv > prevHeading + 1) {
      errors.push(`Heading level skip (h${prevHeading} -> h${lv}) in <main> of ${rel}`);
      break;
    }
    prevHeading = lv;
  }
  if (!canonicalHref.startsWith('https://jichangatlas.shop/')) {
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
      if (
        parsed['@type'] === 'BreadcrumbList' &&
        !isNoindex &&
        rel !== 'index.html' &&
        Array.isArray(parsed.itemListElement) &&
        parsed.itemListElement.length > 0 &&
        canonicalHref
      ) {
        const lastItemUrl = String(parsed.itemListElement[parsed.itemListElement.length - 1]?.item || '');
        let normLast = lastItemUrl;
        let normCan = canonicalHref;
        try {
          normLast = decodeURI(lastItemUrl);
          normCan = decodeURI(canonicalHref);
        } catch {}
        if (normLast !== normCan) {
          errors.push(`BreadcrumbList last item "${lastItemUrl}" != canonical "${canonicalHref}" in ${rel}`);
        }
      }
    } catch (e) {
      errors.push(`Invalid JSON-LD in ${rel}: ${(e as Error).message}`);
    }
  }
}

const techDir = path.resolve('src/content/tech');
if (fs.existsSync(techDir)) {
  for (const file of fs.readdirSync(techDir).filter((f) => f.endsWith('.mdx') || f.endsWith('.md'))) {
    const raw = fs.readFileSync(path.join(techDir, file), 'utf8');
    const faqCount = (raw.match(/^\s*-\s*question:/gm) || []).length;
    if (faqCount < 3) {
      errors.push(`Tech article ${file} has fewer than 3 FAQs (${faqCount})`);
    }
  }
}

for (const expectedType of ['Organization', 'WebSite', 'BreadcrumbList', 'Article', 'TechArticle', 'Review', 'ItemList', 'FAQPage']) {
  if (!schemaTypesSeen.has(expectedType)) {
    errors.push(`Missing expected Schema.org @type across site: ${expectedType}`);
  }
}

const rootIndexPath = path.resolve('index.html');
if (fs.existsSync(rootIndexPath)) {
  const rootTitle = fs.readFileSync(rootIndexPath, 'utf8').match(/<title>([^<]+)<\/title>/i)?.[1]?.trim() || '';
  if (rootTitle !== '机场 Atlas｜机场推荐、线路对比与客户端使用指南') {
    errors.push(`Root index.html <title> mismatch: got "${rootTitle}"`);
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
