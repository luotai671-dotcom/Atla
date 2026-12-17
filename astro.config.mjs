import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

function loadGoRedirectMap() {
  const servicesPath = path.resolve('src/data/services.json');
  const services = JSON.parse(fs.readFileSync(servicesPath, 'utf8'));
  const map = new Map();
  for (const svc of services) {
    if (svc.id && svc.homepage) {
      map.set(String(svc.id).toLowerCase(), String(svc.homepage));
    }
  }
  return map;
}

function attachGo302Middleware(middlewares) {
  const redirectMap = loadGoRedirectMap();
  middlewares.use((req, res, next) => {
    const rawUrl = req.url || '';
    const pathname = rawUrl.split('?')[0].split('#')[0];
    const match = pathname.match(/^\/go\/([a-z0-9-]+)\/?$/i);
    if (!match) return next();

    const target = redirectMap.get(match[1].toLowerCase());
    if (!target) return next();

    res.statusCode = 302;
    res.setHeader('Location', target);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.end();
  });
}

function atlasGo302Plugin() {
  return {
    name: 'atlas-go-302-redirects',
    configureServer(server) {
      attachGo302Middleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachGo302Middleware(server.middlewares);
    },
  };
}

export default defineConfig({
  site: 'https://jichangatlas.shop',
  output: 'static',
  trailingSlash: 'always',
  integrations: [mdx()],
  build: {
    format: 'directory',
    inlineStylesheets: 'always',
  },
  vite: {
    plugins: [atlasGo302Plugin()],
  },
});
