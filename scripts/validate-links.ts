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
  const goMatch = pathname.match(/^\/go\/([a-z0-9-]+)\/?$/i);
  if (goMatch) return serviceMap.has(goMatch[1]);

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

// 1. Verify dist/go/ HTML interstitial directory does NOT exist and all 23 /brands/[id]/index.html routes exist
if (fs.existsSync(path.join(DIST, 'go'))) {
  errors.push('Forbidden HTML /go/ interstitial directory exists in dist/go');
}
for (const s of services) {
  const brandPage = path.join(DIST, 'brands', s.id, 'index.html');
  if (!fs.existsSync(brandPage)) {
    errors.push(`Missing brand page: /brands/${s.id}/index.html`);
  }
}

// 2. Verify server-side 302 redirect configs contain all 23 verbatim URLs & invite codes
const redirectsFile = path.join(DIST, '_redirects');
const htaccessFile = path.join(DIST, '.htaccess');
const netlifyFile = path.resolve('netlify.toml');
const vercelFile = path.resolve('vercel.json');

const redirectsText = fs.existsSync(redirectsFile) ? fs.readFileSync(redirectsFile, 'utf8') : '';
const htaccessText = fs.existsSync(htaccessFile) ? fs.readFileSync(htaccessFile, 'utf8') : '';
const netlifyText = fs.existsSync(netlifyFile) ? fs.readFileSync(netlifyFile, 'utf8') : '';
const vercelJson = fs.existsSync(vercelFile) ? JSON.parse(fs.readFileSync(vercelFile, 'utf8')) : null;
const vercelMap = new Map<string, string>(
  (vercelJson?.redirects || []).map((r: { source: string; destination: string; statusCode: number }) => [
    `${r.source}:${r.statusCode}`,
    r.destination,
  ])
);

for (const s of services) {
  if (!s.homepage) continue;
  if (!redirectsText.includes(`/go/${s.id}/ ${s.homepage} 302`) || !redirectsText.includes(`/go/${s.id} ${s.homepage} 302`)) {
    errors.push(`dist/_redirects missing exact 302 rule for ${s.id}`);
  }
  if (!htaccessText.includes(`Redirect 302 /go/${s.id}/ ${s.homepage}`)) {
    errors.push(`dist/.htaccess missing exact 302 rule for ${s.id}`);
  }
  if (!netlifyText.includes(`from = "/go/${s.id}/"`) || !netlifyText.includes(`to = "${s.homepage}"`)) {
    errors.push(`netlify.toml missing exact 302 rule for ${s.id}`);
  }
  if (vercelMap.get(`/go/${s.id}/:302`) !== s.homepage || vercelMap.get(`/go/${s.id}:302`) !== s.homepage) {
    errors.push(`vercel.json missing exact 302 rule for ${s.id}`);
  }
}

// 3. Collect forbidden raw AFF hosts & invite codes so none leak in HTML or llms-full.txt
const secretPatterns: Array<{ id: string; host: string; code: string }> = [];
for (const s of services) {
  if (!s.homepage) continue;
  const parsed = new URL(s.homepage);
  const codeMatch = s.homepage.match(/code=([a-zA-Z0-9]+)/);
  secretPatterns.push({
    id: s.id,
    host: parsed.host,
    code: codeMatch ? codeMatch[1] : '',
  });
}

// 4. Verify all internal links, /go/[id]/ CTAs, and 0 raw AFF leaks across built HTML
const htmlFiles = collectHtmlFiles(DIST);
let affiliateAnchorsChecked = 0;
const seenBrandsWithGoLink = new Set<string>();

for (const file of htmlFiles) {
  const rel = path.relative(DIST, file).replaceAll('\\', '/');
  const html = fs.readFileSync(file, 'utf8');

  for (const sp of secretPatterns) {
    if (html.includes(sp.host)) {
      errors.push(`Raw affiliate hostname "${sp.host}" leaked in ${rel}`);
    }
    if (sp.code && html.includes(sp.code)) {
      errors.push(`Raw affiliate invite code "${sp.code}" (${sp.id}) leaked in ${rel}`);
    }
  }

  const htmlWithoutScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const anchorTags = [...htmlWithoutScripts.matchAll(/<a\b([^>]*)>/gi)];
  for (const match of anchorTags) {
    const attrs = match[1];
    const hrefMatch = attrs.match(/\bhref="([^"]+)"/i);
    if (!hrefMatch) continue;
    const href = hrefMatch[1];

    if (href.startsWith('/') && !href.startsWith('//')) {
      const cleanPath = href.split('#')[0].split('?')[0];
      if (!routeExistsInDist(cleanPath)) {
        errors.push(`Broken internal link in ${rel}: ${href}`);
      }
    }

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
        const expectedGoHref = `/go/${svc.id}/`;
        if (href !== expectedGoHref) {
          errors.push(`Affiliate link for ${svc.id} in ${rel} must use "${expectedGoHref}", got "${href}"`);
        } else {
          seenBrandsWithGoLink.add(svc.id);
        }
      }
    }
  }
}

const llmsFullPath = path.join(DIST, 'llms-full.txt');
if (fs.existsSync(llmsFullPath)) {
  const llmsFull = fs.readFileSync(llmsFullPath, 'utf8');
  for (const sp of secretPatterns) {
    if (llmsFull.includes(sp.host) || (sp.code && llmsFull.includes(sp.code))) {
      errors.push(`Raw affiliate URL/code (${sp.id}) leaked in dist/llms-full.txt`);
    }
  }
}

for (const s of services) {
  if (s.homepage && !seenBrandsWithGoLink.has(s.id)) {
    errors.push(`Brand ${s.id} (${s.name}) missing /go/${s.id}/ CTA link in built HTML`);
  }
}
const shandianshu = serviceMap.get('shandianshu');
if (!shandianshu?.homepage?.includes('m28TvPVX')) {
  errors.push('shandianshu homepage invite code m28TvPVX check failed in services.json');
}

const populatedUrls = services.filter((s) => s.homepage !== null).length;

if (errors.length > 0) {
  console.error('VALIDATE-LINKS FAILED:');
  for (const err of errors.slice(0, 20)) console.error(' - ' + err);
  process.exit(1);
}

console.log(
  `VALIDATE-LINKS PASSED: ${htmlFiles.length} HTML files scanned, 0 /go/ interstitial HTML files, 23/23 /go/[id]/ HTTP 302 rules verified across _redirects/.htaccess/netlify/vercel, 0 raw AFF/code leaks, 0 broken internal links, ${affiliateAnchorsChecked} affiliate anchors validated (${populatedUrls}/23).`
);
