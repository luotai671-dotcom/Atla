import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const services = JSON.parse(fs.readFileSync(path.resolve('src/data/services.json'), 'utf8'));

const REQUIRED_ROUTES = [
  '/',
  '/rankings/',
  '/free/',
  '/budget/',
  '/one-yuan/',
  '/reviews/',
  ...services.map((s) => `/reviews/${s.id}-review/`),
  '/brands/',
  ...services.map((s) => `/brands/${s.id}/`),
  '/tutorials/',
  '/tutorials/clash-verge-quickstart/',
  '/tutorials/shadowrocket-guide/',
  '/tutorials/sing-box-atlas-guide/',
  '/tech/',
  '/tech/iepl-vs-iplc-routes/',
  '/tech/vless-reality-protocol/',
  '/tech/hysteria2-protocol/',
  '/speedlab/',
  '/wiki/',
  '/wiki/bgp-anycast-explained/',
  '/wiki/unlock-streaming-guide/',
  '/wiki/tun-mode-guide/',
  '/guides/',
  '/guides/airport-recommend/',
  '/guides/2027-airport-recommend/',
  '/tools/',
  '/tags/',
  '/hot-search/',
  '/latest/',
  '/ai-tools/',
  '/ai-tools/chatgpt/',
  '/tech/clash-compatibility-guide/',
  '/os/windows/',
  '/os/macos/',
  '/os/linux/',
  '/os/ios/',
  '/os/android/',
  '/os/ipados/',
  '/compare/',
  '/risk-alerts/',
  '/faq/',
  '/privacy/',
  '/disclaimer/',
];

const REQUIRED_ASSETS = [
  'favicon.svg',
  'favicon.ico',
  'favicon-32x32.png',
  'favicon-16x16.png',
  'apple-touch-icon.png',
  'logo.svg',
  'robots.txt',
  'sitemap.xml',
  'rss.xml',
  'llms.txt',
  'llms-full.txt',
  'search-index.json',
  'pagefind/pagefind.js',
  '404.html',
];

function routeToFile(route) {
  if (route === '/') return path.join(DIST, 'index.html');
  const trimmed = route.replace(/^\/|\/$/g, '');
  const direct = path.join(DIST, trimmed, 'index.html');
  if (fs.existsSync(direct)) return direct;
  try {
    const decoded = decodeURIComponent(trimmed);
    const decodedFile = path.join(DIST, decoded, 'index.html');
    if (fs.existsSync(decodedFile)) return decodedFile;
  } catch {}
  return direct;
}

function collectHtmlFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectHtmlFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

const errors = [];

if (!fs.existsSync(DIST)) {
  console.error('FAIL: dist/ directory does not exist.');
  process.exit(1);
}

for (const asset of REQUIRED_ASSETS) {
  const full = path.join(DIST, asset);
  if (!fs.existsSync(full)) {
    errors.push(`Missing required asset: ${asset}`);
  }
}

for (const route of REQUIRED_ROUTES) {
  const file = routeToFile(route);
  if (!fs.existsSync(file)) {
    errors.push(`Missing built HTML for route: ${route} (${file})`);
  }
}

const htmlFiles = collectHtmlFiles(DIST);
const seenTitles = new Map();
const brokenLinks = [];
const sitemapExposed = [];

for (const file of htmlFiles) {
  const rel = path.relative(DIST, file).replaceAll('\\', '/');
  const html = fs.readFileSync(file, 'utf8');

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';
  if (!title) {
    errors.push(`Missing <title> in ${rel}`);
  } else if (rel !== '404.html') {
    if (seenTitles.has(title)) {
      errors.push(`Duplicate <title> "${title}" in ${rel} and ${seenTitles.get(title)}`);
    } else {
      seenTitles.set(title, rel);
    }
  }

  if (!/<meta\s+name="description"\s+content="[^"]+"/i.test(html)) {
    errors.push(`Missing meta description in ${rel}`);
  }
  if (!/<link\s+rel="canonical"\s+href="https:\/\/jichangatlas\.shop/i.test(html)) {
    errors.push(`Missing or invalid canonical URL in ${rel}`);
  }
  if (!/<link[^>]+href="\/favicon\.svg"/i.test(html)) {
    errors.push(`Missing /favicon.svg link in ${rel}`);
  }
  if (!/<h1[\s>]/i.test(html)) {
    errors.push(`Missing <h1> in ${rel}`);
  }

  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const mainTextLen = mainMatch ? mainMatch[1].replace(/<[^>]+>/g, '').trim().length : 0;
  if (mainTextLen < 120) {
    errors.push(`Suspiciously thin <main> content (${mainTextLen} chars) in ${rel}`);
  }

  const htmlWithoutScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const anchorRegex = /<a\b[^>]*href="([^"]+)"[^>]*>/gi;
  let m;
  while ((m = anchorRegex.exec(htmlWithoutScripts)) !== null) {
    const href = m[1];
    if (href.includes('sitemap')) {
      sitemapExposed.push(`${rel} -> ${href}`);
    }
    if (href.startsWith('/') && !href.startsWith('//')) {
      const cleanPath = href.split('#')[0].split('?')[0];
      if (cleanPath === '/' || cleanPath.endsWith('/')) {
        const target = routeToFile(cleanPath);
        if (!fs.existsSync(target)) {
          brokenLinks.push(`${rel} -> ${href}`);
        }
      } else {
        const targetAsset = path.join(DIST, cleanPath.slice(1));
        if (!fs.existsSync(targetAsset) && !fs.existsSync(routeToFile(cleanPath))) {
          brokenLinks.push(`${rel} -> ${href}`);
        }
      }
    }
  }
}

if (sitemapExposed.length > 0) {
  errors.push(`Sitemap link exposed in frontend HTML: ${sitemapExposed.join(', ')}`);
}
if (brokenLinks.length > 0) {
  errors.push(`Broken internal links (${brokenLinks.length}): ${brokenLinks.slice(0, 10).join(', ')}`);
}

if (errors.length > 0) {
  console.error('STATIC VERIFICATION FAILED:');
  for (const err of errors) console.error(' - ' + err);
  process.exit(1);
}

console.log(`STATIC VERIFICATION PASSED: ${htmlFiles.length} HTML files, ${REQUIRED_ROUTES.length} required routes, 0 broken internal links, 0 exposed sitemap links.`);
