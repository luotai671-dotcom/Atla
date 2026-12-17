import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const DIST = path.resolve('dist');
const args = process.argv.slice(2);

function readFlag(name, fallback) {
  const idx = args.indexOf(name);
  if (idx !== -1 && args[idx + 1]) return args[idx + 1];
  return fallback;
}

const host = readFlag('--host', '127.0.0.1');
const port = Number(readFlag('--port', '4321'));

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.pf_meta': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_fragment': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
};

function loadRedirectMap() {
  const map = new Map();
  const redirectsPath = path.join(DIST, '_redirects');
  if (!fs.existsSync(redirectsPath)) return map;
  const lines = fs.readFileSync(redirectsPath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split(/\s+/);
    if (parts.length >= 2) {
      const source = parts[0];
      const target = parts[1];
      const status = Number(parts[2] || '302');
      map.set(source, { target, status });
    }
  }
  return map;
}

const redirectMap = loadRedirectMap();

function sendFile(res, statusCode, filePath, isHead) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const buf = fs.readFileSync(filePath);
  res.writeHead(statusCode, {
    'Content-Type': contentType,
    'Content-Length': buf.length,
  });
  if (isHead) res.end();
  else res.end(buf);
}

const server = http.createServer((req, res) => {
  const method = (req.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  const rawPath = (req.url || '/').split('?')[0].split('#')[0];
  let pathname = rawPath;
  try {
    pathname = decodeURIComponent(rawPath);
  } catch {
    res.writeHead(400);
    res.end('Bad Request');
    return;
  }

  // 1. Check explicit HTTP 302 redirects from dist/_redirects
  const rule = redirectMap.get(pathname) || redirectMap.get(rawPath);
  if (rule) {
    res.writeHead(rule.status, {
      Location: rule.target,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    });
    res.end();
    return;
  }

  // 2. Resolve static file safely inside dist/
  const rel = pathname.replace(/^\/+/, '');
  const resolved = path.resolve(DIST, rel);
  if (resolved !== DIST && !resolved.startsWith(DIST + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (fs.existsSync(resolved)) {
    const stat = fs.statSync(resolved);
    if (stat.isDirectory()) {
      if (!pathname.endsWith('/')) {
        res.writeHead(301, { Location: `${rawPath}/` });
        res.end();
        return;
      }
      const indexHtml = path.join(resolved, 'index.html');
      if (fs.existsSync(indexHtml)) {
        sendFile(res, 200, indexHtml, method === 'HEAD');
        return;
      }
    } else if (stat.isFile()) {
      sendFile(res, 200, resolved, method === 'HEAD');
      return;
    }
  }

  // 3. Fallback to dist/404.html with HTTP 404 (never rewrite unknown routes to /index.html)
  const notFound = path.join(DIST, '404.html');
  if (fs.existsSync(notFound)) {
    sendFile(res, 404, notFound, method === 'HEAD');
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
  }
});

server.listen(port, host, () => {
  console.log(`Atlas preview server listening on http://${host}:${port} (302 rules: ${redirectMap.size})`);
});
