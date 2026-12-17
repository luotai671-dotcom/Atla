import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const distIndex = path.join(distDir, 'index.html');
const distRobots = path.join(distDir, 'robots.txt');

if (!fs.existsSync(distIndex) || !fs.existsSync(distRobots)) {
  console.error('SYNC-ROOT-ENTRY FAILED: dist/index.html or dist/robots.txt is missing.');
  process.exit(1);
}

const rawHtml = fs.readFileSync(distIndex, 'utf8');
if (!rawHtml.includes('data-atlas-file-root="./"')) {
  console.error('SYNC-ROOT-ENTRY FAILED: expected data-atlas-file-root="./" in dist/index.html.');
  process.exit(1);
}

const rootHtml = rawHtml.replace('data-atlas-file-root="./"', 'data-atlas-file-root="./dist/"');
fs.writeFileSync(path.resolve('index.html'), rootHtml, 'utf8');
fs.copyFileSync(distRobots, path.resolve('robots.txt'));

console.log('SYNC-ROOT-ENTRY PASSED: Synced root index.html (file root -> ./dist/) and robots.txt.');
