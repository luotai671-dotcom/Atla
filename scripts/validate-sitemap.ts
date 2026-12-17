import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');

function walkFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

const errors: string[] = [];

if (!fs.existsSync(DIST)) {
  console.error('VALIDATE-SITEMAP FAILED: dist/ does not exist.');
  process.exit(1);
}

const allFiles = walkFiles(DIST);
const xmlSitemaps = allFiles
  .map((f) => path.relative(DIST, f).replaceAll('\\', '/'))
  .filter((rel) => rel.toLowerCase().includes('sitemap') && rel.toLowerCase().endsWith('.xml'));

if (xmlSitemaps.length !== 1 || xmlSitemaps[0] !== 'sitemap.xml') {
  errors.push(`Expected EXACTLY ONE XML sitemap at dist/sitemap.xml, found: ${JSON.stringify(xmlSitemaps)}`);
}

const sitemapPath = path.join(DIST, 'sitemap.xml');
if (!fs.existsSync(sitemapPath)) {
  errors.push('dist/sitemap.xml is missing');
} else {
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  if (/<sitemapindex/i.test(xml)) {
    errors.push('dist/sitemap.xml must be a <urlset>, not a <sitemapindex>');
  }

  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((m) => m[1].trim());
  const seen = new Set<string>();

  for (const loc of locs) {
    if (!loc.startsWith('https://jichangatlas.shop/')) {
      errors.push(`Sitemap URL does not use canonical origin https://jichangatlas.shop/: ${loc}`);
    }
    if (seen.has(loc)) {
      errors.push(`Duplicate URL in sitemap.xml: ${loc}`);
    }
    seen.add(loc);

    if (/\/404(\.html|\/)?$|\/go\/|search-index\.json|llms(-full)?\.txt/i.test(loc)) {
      errors.push(`Forbidden URL included in sitemap.xml: ${loc}`);
    }
  }

  const services = JSON.parse(fs.readFileSync(path.resolve('src/data/services.json'), 'utf8')) as Array<{ id: string }>;
  for (const s of services) {
    const expected = `https://jichangatlas.shop/brands/${s.id}/`;
    if (!seen.has(expected)) {
      errors.push(`Missing brand URL in sitemap.xml: ${expected}`);
    }
  }

  const requiredHubs = [
    '/',
    '/rankings/',
    '/free/',
    '/budget/',
    '/one-yuan/',
    '/reviews/',
    '/brands/',
    '/tutorials/',
    '/tech/',
    '/speedlab/',
    '/wiki/',
    '/guides/',
    '/tools/',
    '/tags/',
    '/hot-search/',
    '/latest/',
    '/ai-tools/',
    '/os/windows/',
    '/os/macos/',
    '/os/linux/',
    '/os/ios/',
    '/os/android/',
    '/os/ipados/',
    '/compare/',
    '/risk-alerts/',
    '/faq/',
    '/about/',
    '/review-standards/',
    '/affiliate-disclosure/',
    '/contact/',
    '/privacy/',
    '/disclaimer/',
  ];
  for (const hub of requiredHubs) {
    const expected = `https://jichangatlas.shop${hub}`;
    if (!seen.has(expected)) {
      errors.push(`Missing hub URL in sitemap.xml: ${expected}`);
    }
  }

  // Ensure no frontend HTML file exposes any sitemap link
  const htmlFiles = allFiles.filter((f) => f.endsWith('.html'));
  for (const hf of htmlFiles) {
    const html = fs.readFileSync(hf, 'utf8');
    if (/<a\b[^>]*href="[^"]*sitemap[^"]*"/i.test(html)) {
      errors.push(`Frontend HTML exposes forbidden sitemap link: ${path.relative(DIST, hf)}`);
    }
  }

  if (errors.length === 0) {
    console.log(
      `VALIDATE-SITEMAP PASSED: Exactly 1 XML sitemap (dist/sitemap.xml) with ${locs.length} canonical indexable URLs, 0 sub-sitemaps, 0 noindex/404/go URLs, 0 frontend links exposed.`
    );
  }
}

if (errors.length > 0) {
  console.error('VALIDATE-SITEMAP FAILED:');
  for (const err of errors) console.error(' - ' + err);
  process.exit(1);
}
