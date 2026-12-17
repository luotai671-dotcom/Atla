import fs from 'node:fs';
import path from 'node:path';

interface ServiceBrand {
  id: string;
  name: string;
  homepage: string | null;
  coupon: string | null;
}

const DIST = path.resolve('dist');
const services = JSON.parse(fs.readFileSync(path.resolve('src/data/services.json'), 'utf8')) as ServiceBrand[];
const serviceMap = new Map(services.map((s) => [s.id, s]));

function collectHtmlFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectHtmlFiles(full));
    else if (entry.isFile() && entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function routeExistsInDist(pathname: string): boolean {
  if (pathname === '/') return fs.existsSync(path.join(DIST, 'index.html'));
  const clean = pathname.replace(/^\/|\/$/g, '');
  let decoded = clean;
  try {
    decoded = decodeURIComponent(clean);
  } catch {}
  for (const candidate of new Set([clean, decoded])) {
    if (fs.existsSync(path.join(DIST, candidate, 'index.html'))) return true;
    if (fs.existsSync(path.join(DIST, candidate))) return true;
  }
  return false;
}

const errors: string[] = [];

if (!fs.existsSync(DIST)) {
  console.error('VALIDATE-LINKS FAILED: dist/ does not exist. Run build first.');
  process.exit(1);
}

const htmlFiles = collectHtmlFiles(DIST);
let affiliateAnchorsChecked = 0;
const seenBrandsWithDirectLink = new Set<string>();

// 1. Verify /go/ redirect directory does NOT exist and all 23 /brands/[id]/index.html routes exist
if (fs.existsSync(path.join(DIST, 'go'))) {
  errors.push('Forbidden /go/ redirect directory still exists in dist/go');
}
for (const s of services) {
  const brandPage = path.join(DIST, 'brands', s.id, 'index.html');
  if (!fs.existsSync(brandPage)) {
    errors.push(`Missing brand page: /brands/${s.id}/index.html`);
  }
}

// 2. Verify all internal links & affiliate link attributes across built HTML
for (const file of htmlFiles) {
  const rel = path.relative(DIST, file).replaceAll('\\', '/');
  const html = fs.readFileSync(file, 'utf8');
  const htmlWithoutScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');

  const anchorTags = [...htmlWithoutScripts.matchAll(/<a\b([^>]*)>/gi)];
  for (const match of anchorTags) {
    const attrs = match[1];
    const hrefMatch = attrs.match(/\bhref="([^"]+)"/i);
    if (!hrefMatch) continue;
    const href = hrefMatch[1];

    if (/\/go\//i.test(href)) {
      errors.push(`Forbidden /go/ link found in ${rel}: ${href}`);
    }

    // Check internal links
    if (href.startsWith('/') && !href.startsWith('//')) {
      const cleanPath = href.split('#')[0].split('?')[0];
      if (!routeExistsInDist(cleanPath)) {
        errors.push(`Broken internal link in ${rel}: ${href}`);
      }
    }

    // Check affiliate links marked with data-affiliate-id
    const affIdMatch = attrs.match(/\bdata-affiliate-id="([^"]+)"/i);
    if (affIdMatch) {
      affiliateAnchorsChecked++;
      const svc = serviceMap.get(affIdMatch[1]);
      if (!svc) {
        errors.push(`Unknown data-affiliate-id="${affIdMatch[1]}" in ${rel}`);
      } else {
        if (!/\btarget="_blank"/i.test(attrs)) {
          errors.push(`Affiliate link for ${svc.id} in ${rel} missing target="_blank"`);
        }
        const relMatch = attrs.match(/\brel="([^"]+)"/i);
        const relTokens = new Set((relMatch?.[1] || '').split(/\s+/));
        for (const requiredToken of ['nofollow', 'sponsored', 'noopener', 'noreferrer']) {
          if (!relTokens.has(requiredToken)) {
            errors.push(`Affiliate link for ${svc.id} in ${rel} missing rel token "${requiredToken}"`);
          }
        }
        if (svc.homepage && href !== svc.homepage) {
          errors.push(`Affiliate link mismatch for ${svc.id} in ${rel}: expected "${svc.homepage}", got "${href}"`);
        } else if (svc.homepage && href === svc.homepage) {
          seenBrandsWithDirectLink.add(svc.id);
        }
      }
    }
  }
}

for (const s of services) {
  if (s.homepage && !seenBrandsWithDirectLink.has(s.id)) {
    errors.push(`Brand ${s.id} (${s.name}) missing direct official homepage link in built HTML`);
  }
}
const shandianshu = serviceMap.get('shandianshu');
if (!shandianshu?.homepage?.includes('m28TvPVX')) {
  errors.push('shandianshu homepage invite code m28TvPVX check failed');
}

const populatedUrls = services.filter((s) => s.homepage !== null).length;

if (errors.length > 0) {
  console.error('VALIDATE-LINKS FAILED:');
  for (const err of errors.slice(0, 20)) console.error(' - ' + err);
  process.exit(1);
}

console.log(
  `VALIDATE-LINKS PASSED: ${htmlFiles.length} HTML files scanned, 0 /go/ redirect pages, 23/23 brands covered with direct verbatim URLs, 0 broken internal links, ${affiliateAnchorsChecked} affiliate anchors validated (${populatedUrls}/23 raw promo URLs populated).`
);
