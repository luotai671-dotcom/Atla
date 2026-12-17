import fs from 'node:fs';
import path from 'node:path';

const servicesPath = path.resolve('src/data/services.json');
const services = JSON.parse(fs.readFileSync(servicesPath, 'utf8'));

if (!Array.isArray(services) || services.length !== 23) {
  throw new Error(`Expected 23 brands in src/data/services.json, got ${services?.length}`);
}

const withHomepage = services.filter((s) => Boolean(s.homepage));

// 1. public/_redirects (Cloudflare Pages & Netlify static 302 rules)
const cfLines = [
  '# Server-side HTTP 302 affiliate redirects (auto-generated from src/data/services.json)',
  ...withHomepage.flatMap((s) => [
    `/go/${s.id} ${s.homepage} 302`,
    `/go/${s.id}/ ${s.homepage} 302`,
  ]),
  '',
];
fs.writeFileSync(path.resolve('public/_redirects'), cfLines.join('\n'), 'utf8');

// 2. public/.htaccess (Apache / cPanel / BT / Laoxue static 302 + 404 rules)
const htaccessLines = [
  'DirectoryIndex index.html',
  'Options -Indexes',
  'ErrorDocument 404 /404.html',
  '',
  '# Server-side HTTP 302 affiliate redirects (auto-generated from src/data/services.json)',
  ...withHomepage.flatMap((s) => [
    `Redirect 302 /go/${s.id}/ ${s.homepage}`,
    `Redirect 302 /go/${s.id} ${s.homepage}`,
  ]),
  '',
  '<IfModule mod_rewrite.c>',
  '  RewriteEngine On',
  '  # Normalize directory URLs to include a trailing slash',
  '  RewriteCond %{REQUEST_FILENAME} -d',
  '  RewriteCond %{REQUEST_URI} !/$',
  '  RewriteRule ^(.*)$ /$1/ [R=301,L]',
  '</IfModule>',
  '',
];
fs.writeFileSync(path.resolve('public/.htaccess'), htaccessLines.join('\n'), 'utf8');

// 3. netlify.toml (Netlify explicit 302 + 404 fallback)
const netlifyLines = [
  '[build]',
  '  command = "npm run build"',
  '  publish = "dist"',
  '',
  '# Server-side HTTP 302 affiliate redirects (auto-generated from src/data/services.json)',
  ...withHomepage.flatMap((s) => [
    '[[redirects]]',
    `  from = "/go/${s.id}"`,
    `  to = "${s.homepage}"`,
    '  status = 302',
    '  force = true',
    '',
    '[[redirects]]',
    `  from = "/go/${s.id}/"`,
    `  to = "${s.homepage}"`,
    '  status = 302',
    '  force = true',
    '',
  ]),
  '# Serve 404.html with HTTP 404 for unknown routes; never rewrite to /index.html',
  '[[redirects]]',
  '  from = "/*"',
  '  to = "/404.html"',
  '  status = 404',
  '',
];
fs.writeFileSync(path.resolve('netlify.toml'), netlifyLines.join('\n'), 'utf8');

// 4. vercel.json (Vercel explicit 302 redirects + trailingSlash)
const vercelConfig = {
  trailingSlash: true,
  cleanUrls: false,
  redirects: withHomepage.flatMap((s) => [
    { source: `/go/${s.id}`, destination: s.homepage, statusCode: 302 },
    { source: `/go/${s.id}/`, destination: s.homepage, statusCode: 302 },
  ]),
};
fs.writeFileSync(path.resolve('vercel.json'), `${JSON.stringify(vercelConfig, null, 2)}\n`, 'utf8');

console.log(
  `GENERATE-REDIRECTS PASSED: Wrote 302 rules for ${withHomepage.length}/23 brands to public/_redirects, public/.htaccess, netlify.toml, and vercel.json.`
);
