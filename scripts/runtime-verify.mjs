import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PREVIEW_PORT = 4321;
const BASE_URL = `http://127.0.0.1:${PREVIEW_PORT}`;
const CDP_PORT = 9229;
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const SERVICES = JSON.parse(fs.readFileSync(path.resolve('src/data/services.json'), 'utf8'));

const PROBE_URLS = [
  '/',
  '/rankings/',
  '/free/',
  '/budget/',
  '/one-yuan/',
  '/reviews/',
  ...SERVICES.map((s) => `/reviews/${s.id}-review/`),
  '/brands/',
  ...SERVICES.map((s) => `/brands/${s.id}/`),
  '/tutorials/',
  '/tutorials/clash-verge-quickstart/',
  '/tutorials/shadowrocket-guide/',
  '/tech/',
  '/tech/iepl-vs-iplc-routes/',
  '/tech/hysteria2-protocol/',
  '/speedlab/',
  '/wiki/',
  '/wiki/bgp-anycast-explained/',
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
  '/os/ios/',
  '/compare/',
  '/risk-alerts/',
  '/faq/',
  '/about/',
  '/review-standards/',
  '/affiliate-disclosure/',
  '/contact/',
  '/privacy/',
  '/disclaimer/',
  '/favicon.svg',
  '/logo.svg',
  '/robots.txt',
  '/sitemap.xml',
  '/rss.xml',
  '/llms.txt',
  '/llms-full.txt',
  '/search-index.json',
  '/pagefind/pagefind.js',
];

const BROWSER_ROUTES = [
  '/',
  '/rankings/',
  '/brands/',
  '/brands/shandianshu/',
  '/reviews/shandianshu-review/',
  '/reviews/feiv-review/',
  '/tutorials/shadowrocket-guide/',
  '/tech/hysteria2-protocol/',
  '/wiki/tun-mode-guide/',
  '/guides/',
  '/tools/',
  '/tags/',
  '/hot-search/',
  '/latest/',
  '/ai-tools/',
  '/ai-tools/chatgpt/',
  '/guides/2027-airport-recommend/',
  '/tech/clash-compatibility-guide/',
  '/os/windows/',
  '/tutorials/clash-verge-quickstart/',
  '/privacy/',
  '/disclaimer/',
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForHttp(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {}
    await sleep(300);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
    this.waiters = [];
  }

  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
        for (let i = this.waiters.length - 1; i >= 0; i--) {
          if (this.waiters[i].method === msg.method) {
            const waiter = this.waiters[i];
            this.waiters.splice(i, 1);
            waiter.resolve(msg);
          }
        }
      }
    });
  }

  waitForEvent(method, timeoutMs = 15000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        const idx = this.waiters.findIndex((w) => w.entry === entry);
        if (idx !== -1) this.waiters.splice(idx, 1);
        reject(new Error(`CDP event timeout waiting for ${method}`));
      }, timeoutMs);
      const entry = {
        method,
        resolve: (msg) => {
          clearTimeout(timer);
          resolve(msg);
        },
      };
      entry.entry = entry;
      this.waiters.push(entry);
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout on ${method} (${JSON.stringify(params)})`));
        }
      }, 25000);
      this.pending.set(id, {
        resolve: (v) => { clearTimeout(timer); resolve(v); },
        reject: (e) => { clearTimeout(timer); reject(e); },
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Runtime eval error: ${JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result?.value;
  }

  close() {
    this.ws.close();
  }
}

async function launchEdge(cdpPort, userDataDir) {
  const edge = spawn(
    EDGE_PATH,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--remote-allow-origins=*',
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );

  let edgeErr = '';
  edge.stdout?.resume();
  edge.stderr?.on('data', (d) => { edgeErr += d.toString(); });

  await waitForHttp(`http://127.0.0.1:${cdpPort}/json/version`, 12000).catch((e) => {
    throw new Error(`${e.message}. Edge stderr: ${edgeErr.slice(0, 600)}`);
  });
  const targetsRes = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
  const targets = await targetsRes.json();
  const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
  if (!pageTarget?.webSocketDebuggerUrl) {
    throw new Error(`Could not find Edge page target. Targets: ${JSON.stringify(targets.map((t) => t.type))}`);
  }

  const client = new CdpClient(pageTarget.webSocketDebuggerUrl);
  await client.connect();
  try {
    await client.send('Page.enable');
  } catch (e) {
    throw new Error(`${e.message}. Targets: ${JSON.stringify(targets.map((t) => t.type))}. Edge stderr: ${edgeErr.slice(0, 600)}`);
  }
  await client.send('Runtime.enable');
  return { edge, client };
}

async function run() {
  const userDataDirs = [fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-edge-'))];
  const preview = spawn(
    process.execPath,
    ['scripts/preview-server.mjs', '--host', '127.0.0.1', '--port', String(PREVIEW_PORT)],
    {
      stdio: 'ignore',
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
    }
  );

  const edges = [];
  let cdp = null;

  try {
    await waitForHttp(`${BASE_URL}/`);

    // 1. Live HTTP probe for all core routes, 23 brand pages, 23 review pages & assets
    for (const p of PROBE_URLS) {
      const res = await fetch(`${BASE_URL}${p}`);
      if (!res.ok) {
        throw new Error(`HTTP probe failed for ${p}: status ${res.status}`);
      }
    }
    for (const missingRoute of ['/brands/not-a-real-brand-xyz/', '/no-such-page-xyz/', '/go/not-a-real-brand-xyz/']) {
      const res = await fetch(`${BASE_URL}${missingRoute}`, { redirect: 'manual' });
      if (res.status !== 404) {
        throw new Error(`Expected HTTP 404 for unknown route ${missingRoute}, got ${res.status}`);
      }
    }
    const noSlashRes = await fetch(`${BASE_URL}/brands/shandianshu`, { redirect: 'manual' });
    if (noSlashRes.status !== 301 || noSlashRes.headers.get('location') !== '/brands/shandianshu/') {
      throw new Error(`Expected 301 -> /brands/shandianshu/ for /brands/shandianshu, got ${noSlashRes.status} (${noSlashRes.headers.get('location')})`);
    }
    for (const svc of SERVICES) {
      if (!svc.homepage) continue;
      for (const goPath of [`/go/${svc.id}/`, `/go/${svc.id}`]) {
        const res = await fetch(`${BASE_URL}${goPath}`, { redirect: 'manual' });
        const loc = res.headers.get('location') || '';
        const body = await res.text();
        if (res.status !== 302 || loc !== svc.homepage || body.length !== 0) {
          throw new Error(`Expected 302 -> "${svc.homepage}" with empty body for ${goPath}, got status=${res.status} location="${loc}" bodyLen=${body.length}`);
        }
      }
    }
    console.log(`HTTP PROBE PASSED: ${PROBE_URLS.length} endpoints returned 200 OK; 3 unknown routes returned 404; 23/23 /go/ routes returned HTTP 302 with exact AFF URL.`);

    // 2. Real Headless Browser Verification via Microsoft Edge CDP
    if (!fs.existsSync(EDGE_PATH)) {
      throw new Error(`Edge binary not found at ${EDGE_PATH}`);
    }

    const initial = await launchEdge(CDP_PORT, userDataDirs[0]);
    edges.push(initial.edge);
    cdp = initial.client;
    console.log('EDGE CDP READY');

    const viewports = [
      { name: 'desktop', width: 1440, height: 900 },
      { name: 'mobile', width: 390, height: 844 },
    ];

    for (const vp of viewports) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.name === 'mobile',
      });

      for (const route of BROWSER_ROUTES) {
        cdp.events.length = 0;
        await cdp.send('Page.navigate', { url: `${BASE_URL}${route}` });
        await sleep(900);

        const metrics = await cdp.eval(`(() => {
          const doc = document.documentElement;
          const logo = document.querySelector('.site-header__brand svg');
          const logoRect = logo ? logo.getBoundingClientRect() : { width: 0, height: 0 };
          const h1 = document.querySelector('h1');
          const h1Text = h1 ? h1.textContent.trim() : '';
          const navLinks = Array.from(document.querySelectorAll('.primary-nav__link'));
          const navWraps = navLinks.filter(el => el.getBoundingClientRect().height > 44).length;
          return {
            scrollWidth: doc.scrollWidth,
            innerWidth: window.innerWidth,
            logoW: Math.round(logoRect.width),
            logoH: Math.round(logoRect.height),
            h1Text,
            navWraps,
          };
        })()`);

        const exceptions = cdp.events.filter((e) => e.method === 'Runtime.exceptionThrown');
        if (exceptions.length > 0) {
          throw new Error(`Uncaught JS exception on ${vp.name} ${route}: ${JSON.stringify(exceptions)}`);
        }
        if (metrics.scrollWidth > metrics.innerWidth) {
          throw new Error(
            `Horizontal overflow on ${vp.name} ${route}: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`
          );
        }
        if (metrics.logoW <= 0 || metrics.logoH <= 0) {
          throw new Error(`Logo SVG failed to render on ${vp.name} ${route}`);
        }
        if (!metrics.h1Text) {
          throw new Error(`Empty <h1> on ${vp.name} ${route}`);
        }
        if (vp.name === 'desktop' && metrics.navWraps > 0) {
          throw new Error(`Header nav link wrapped onto multiple lines on desktop ${route}`);
        }
      }
      console.log(`VIEWPORT CHECK PASSED (${vp.name} ${vp.width}x${vp.height}): ${BROWSER_ROUTES.length} routes clean, 0 overflow, 0 JS exceptions.`);
    }

    // 3. Interactive component verification on homepage
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send('Page.navigate', { url: `${BASE_URL}/` });
    await sleep(900);

    const desktopInteractive = await cdp.eval(`(async () => {
      // A. Sidebar toggle
      document.querySelector('[data-sidebar-toggle]')?.click();
      const collapsed = document.documentElement.getAttribute('data-sidebar') === 'collapsed';
      document.querySelector('[data-sidebar-toggle]')?.click();
      const expanded = document.documentElement.getAttribute('data-sidebar') !== 'collapsed';

      // B. MegaMenu open & close
      window.__atlasMega?.openMega('rankings');
      const megaVisible = !document.getElementById('atlas-mega-layer')?.hidden;
      window.__atlasMega?.closeMega();
      const megaClosed = Boolean(document.getElementById('atlas-mega-layer')?.hidden);

      // C. BrandDirectory 4D filter (objective line/price/protocol/scenario) & equality check
      const lineSelect = document.querySelector('[data-brand-directory="home-directory"] [data-bd-line]');
      if (lineSelect) {
        lineSelect.value = 'iepl';
        lineSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
      const visibleRows = Array.from(document.querySelectorAll('[data-brand-directory="home-directory"] [data-brand-card]'))
        .filter(c => !c.hidden).length;
      if (lineSelect) {
        lineSelect.value = 'all';
        lineSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
      const sampleCards = Array.from(document.querySelectorAll('[data-brand-directory="home-directory"] [data-brand-card]')).slice(0, 3);
      const cardStyles = sampleCards.map(el => {
        const cs = getComputedStyle(el);
        return {
          bg: cs.backgroundColor,
          borderTop: cs.borderTopColor,
          w: Math.round(el.getBoundingClientRect().width),
        };
      });

      // D. SearchBox open + query Pagefind/index
      document.querySelector('[data-open-search]')?.click();
      const searchInput = document.getElementById('atlas-search-input');
      searchInput.value = '闪电鼠';
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 900));
      const searchHits = document.querySelectorAll('#atlas-search-results .search-result-item').length;
      document.querySelector('[data-close-search]')?.click();

      // E. FAQ accordion toggle
      const faqSecond = document.querySelectorAll('.faq-item')[1];
      const faqBefore = Boolean(faqSecond?.open);
      faqSecond?.querySelector('summary')?.click();
      const faqOpened = Boolean(faqSecond?.open);

      // F. Server-side 302 affiliate link check (/go/shandianshu/, zero raw AFF URL/code exposure)
      const goLinkCount = document.querySelectorAll('a[href*="/go/"]').length;
      const shandianLink = document.querySelector('a[data-affiliate-id="shandianshu"]');
      const shandianHref = shandianLink?.getAttribute('href') || '';
      const shandianTarget = shandianLink?.getAttribute('target') || '';
      const shandianRel = shandianLink?.getAttribute('rel') || '';
      const rawDomLeak = document.documentElement.innerHTML.includes('shandianshuaff.com') || document.documentElement.innerHTML.includes('m28TvPVX');
      const rightRailWidth = Math.round(document.querySelector('.atlas-right-rail')?.getBoundingClientRect().width || 0);

      return { collapsed, expanded, megaVisible, megaClosed, visibleRows, cardStyles, searchHits, faqBefore, faqOpened, goLinkCount, shandianHref, shandianTarget, shandianRel, rawDomLeak, rightRailWidth };
    })()`);

    if (desktopInteractive.goLinkCount < 1 || desktopInteractive.rawDomLeak) {
      throw new Error(`Expected /go/ 302 CTA links and 0 raw AFF leaks on homepage: ${JSON.stringify(desktopInteractive)}`);
    }
    if (desktopInteractive.rightRailWidth < 200) {
      throw new Error(`Expected visible 3-column right rail >= 200px at 1440px, got ${desktopInteractive.rightRailWidth}`);
    }
    if (desktopInteractive.shandianHref !== '/go/shandianshu/') {
      throw new Error(`shandianshu 302 CTA href mismatch: ${desktopInteractive.shandianHref}`);
    }
    if (desktopInteractive.shandianTarget !== '_blank' || !desktopInteractive.shandianRel.includes('sponsored') || !desktopInteractive.shandianRel.includes('nofollow')) {
      throw new Error(`shandianshu affiliate attrs invalid: ${JSON.stringify(desktopInteractive)}`);
    }

    if (!desktopInteractive.collapsed || !desktopInteractive.expanded) {
      throw new Error(`Sidebar collapse toggle failed: ${JSON.stringify(desktopInteractive)}`);
    }
    if (!desktopInteractive.megaVisible || !desktopInteractive.megaClosed) {
      throw new Error(`MegaMenu open/close failed: ${JSON.stringify(desktopInteractive)}`);
    }
    if (desktopInteractive.visibleRows !== 11) {
      throw new Error(`BrandDirectory IEPL filter expected 11 items: ${JSON.stringify(desktopInteractive)}`);
    }
    if (
      desktopInteractive.cardStyles.length < 3 ||
      desktopInteractive.cardStyles[0].bg !== desktopInteractive.cardStyles[1].bg ||
      desktopInteractive.cardStyles[0].borderTop !== desktopInteractive.cardStyles[1].borderTop ||
      Math.abs(desktopInteractive.cardStyles[0].w - desktopInteractive.cardStyles[1].w) > 2
    ) {
      throw new Error(`Uniform BrandCard visual equality check failed: ${JSON.stringify(desktopInteractive.cardStyles)}`);
    }
    if (desktopInteractive.searchHits < 1) {
      throw new Error(`SearchBox returned 0 hits for "闪电鼠": ${JSON.stringify(desktopInteractive)}`);
    }
    if (desktopInteractive.faqBefore || !desktopInteractive.faqOpened) {
      throw new Error(`FAQ accordion toggle failed: ${JSON.stringify(desktopInteractive)}`);
    }
    console.log(`DESKTOP INTERACTION PASSED: ${JSON.stringify(desktopInteractive)}`);

    // Mobile drawer verification
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await sleep(300);

    const mobileInteractive = await cdp.eval(`(() => {
      document.querySelector('[data-mobile-open]')?.click();
      const drawer = document.getElementById('atlas-mobile-drawer');
      const opened = drawer && !drawer.hidden;
      document.querySelector('[data-mobile-close]')?.click();
      const closed = drawer && drawer.hidden;
      return { opened, closed };
    })()`);

    if (!mobileInteractive.opened || !mobileInteractive.closed) {
      throw new Error(`Mobile drawer interaction failed: ${JSON.stringify(mobileInteractive)}`);
    }
    console.log(`MOBILE INTERACTION PASSED: ${JSON.stringify(mobileInteractive)}`);

    // 4. Decision Tools (/tools/) & Brands Search + CouponCopy verification on desktop
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send('Page.navigate', { url: `${BASE_URL}/tools/` });
    await sleep(900);

    const toolsCheck = await cdp.eval(`(() => {
      const monthsSel = document.querySelector('[data-pc-months]');
      monthsSel.value = '3';
      monthsSel.dispatchEvent(new Event('change', { bubbles: true }));
      const totalAfter = document.querySelector('[data-pc-total]')?.textContent?.trim();

      const budgetSel = document.querySelector('[data-bs-budget]');
      budgetSel.value = '999';
      budgetSel.dispatchEvent(new Event('change', { bubbles: true }));
      const budgetAllCount = Array.from(document.querySelectorAll('[data-bs-item]')).filter(el => !el.hidden).length;

      const osSel = document.querySelector('[data-cc-os]');
      osSel.value = 'iOS';
      osSel.dispatchEvent(new Event('change', { bubbles: true }));
      const iosClients = Array.from(document.querySelectorAll('[data-cc-item]')).filter(el => !el.hidden).length;

      return { totalAfter, budgetAllCount, iosClients };
    })()`);

    if (!toolsCheck.totalAfter || toolsCheck.totalAfter === '¥8.00') {
      throw new Error(`PriceCalculator did not recalculate on /tools/: ${JSON.stringify(toolsCheck)}`);
    }
    if (toolsCheck.budgetAllCount !== 23) {
      throw new Error(`BudgetSelector expected 23 items on 'all': ${JSON.stringify(toolsCheck)}`);
    }
    if (toolsCheck.iosClients < 1 || toolsCheck.iosClients >= 12) {
      throw new Error(`ClientCompatChecker iOS filter failed: ${JSON.stringify(toolsCheck)}`);
    }
    console.log(`TOOLS INTERACTION PASSED: ${JSON.stringify(toolsCheck)}`);

    await cdp.send('Page.navigate', { url: `${BASE_URL}/brands/` });
    await sleep(700);
    const brandsCheck = await cdp.eval(`(() => {
      const input = document.getElementById('brands-hub-search');
      input.value = '闪电鼠';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      const visibleBrands = Array.from(document.querySelectorAll('#brands-grid > *')).filter(el => !el.hidden).length;
      const copyBtn = document.querySelector('[data-copy-coupon]');
      const beforeText = copyBtn?.textContent?.trim();
      copyBtn?.click();
      return { visibleBrands, hasCopyBtn: Boolean(copyBtn), beforeText };
    })()`);

    if (brandsCheck.visibleBrands !== 1 || !brandsCheck.hasCopyBtn) {
      throw new Error(`Brands hub search or CouponCopy failed: ${JSON.stringify(brandsCheck)}`);
    }
    console.log(`BRANDS & COUPON PASSED: ${JSON.stringify(brandsCheck)}`);

    // 5. Tutorial right-rail related articles, TOC anchor scroll, RSS link & Footer legal links
    await Promise.all([
      cdp.waitForEvent('Page.loadEventFired'),
      cdp.send('Page.navigate', { url: `${BASE_URL}/tutorials/clash-verge-quickstart/` }),
    ]);
    await sleep(300);
    const tutorialCheck = await cdp.eval(`(async () => {
      const asideRelatedWidth = Math.round(document.querySelector('.aside-related')?.getBoundingClientRect().width || 0);
      const mobileRelatedDisplay = getComputedStyle(document.querySelector('.article-related-mobile')).display;
      const tocLinks = Array.from(document.querySelectorAll('[data-toc-link]'));
      const secondLink = tocLinks[1] || tocLinks[0];
      const slug = secondLink?.getAttribute('data-toc-link') || '';
      const targetEl = slug ? document.getElementById(slug) : null;
      secondLink?.click();
      await new Promise(r => setTimeout(r, 300));
      const scrolledY = Math.round(window.scrollY);
      const hasRss = Boolean(document.querySelector('head link[rel="alternate"][type="application/rss+xml"]'));
      const hasPrivacy = Boolean(document.querySelector('footer a[href="/privacy/"]'));
      const hasDisclaimer = Boolean(document.querySelector('footer a[href="/disclaimer/"]'));
      const footerGrid = document.querySelector('.site-footer__grid');
      const footerGtc = footerGrid ? getComputedStyle(footerGrid).gridTemplateColumns : '';
      const footerCols = footerGtc ? footerGtc.split(' ').filter(Boolean).length : 0;
      const footerNavLinks = Array.from(document.querySelectorAll('footer nav a'));
      const invalidFooterLinks = footerNavLinks.filter(a => {
        const href = a.getAttribute('href') || '';
        return !href || href === '#' || href.includes('sitemap');
      }).length;
      const footerCopyOk = (document.querySelector('footer')?.innerText || '').includes('© 2026-2027 机场 Atlas · AIRPORT ATLAS');
      return {
        asideRelatedWidth,
        mobileRelatedDisplay,
        tocCount: tocLinks.length,
        hasTarget: Boolean(targetEl),
        scrolledY,
        hasRss,
        hasPrivacy,
        hasDisclaimer,
        footerGtc,
        footerCols,
        footerNavLinkCount: footerNavLinks.length,
        invalidFooterLinks,
        footerCopyOk,
      };
    })()`);

    if (
      tutorialCheck.asideRelatedWidth <= 200 ||
      tutorialCheck.mobileRelatedDisplay !== 'none' ||
      tutorialCheck.tocCount < 1 ||
      !tutorialCheck.hasTarget ||
      tutorialCheck.scrolledY <= 0 ||
      !tutorialCheck.hasRss ||
      !tutorialCheck.hasPrivacy ||
      !tutorialCheck.hasDisclaimer ||
      tutorialCheck.footerCols !== 4 ||
      tutorialCheck.footerNavLinkCount !== 27 ||
      tutorialCheck.invalidFooterLinks !== 0 ||
      !tutorialCheck.footerCopyOk
    ) {
      throw new Error(`Tutorial right-rail / TOC / RSS / Footer legal check failed: ${JSON.stringify(tutorialCheck)}`);
    }
    console.log(`TUTORIAL RAIL & TOC PASSED: ${JSON.stringify(tutorialCheck)}`);

    // 6. Verify objective brand display, 0 featured/fixed-ranking labels, and /rankings/ table filter
    await cdp.send('Page.navigate', { url: `${BASE_URL}/rankings/` });
    await sleep(600);
    const rkFilterCount = await cdp.eval(`(() => {
      const sel = document.querySelector('[data-ranking-root="rankings-hub"] [data-rk-line]');
      sel.value = 'iepl';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      return Array.from(document.querySelectorAll('[data-ranking-root="rankings-hub"] tbody tr')).filter(r => !r.hidden).length;
    })()`);
    if (rkFilterCount !== 11) {
      throw new Error(`RankingTable /rankings/ IEPL filter expected 11 rows, got ${rkFilterCount}`);
    }

    const forbiddenPattern = /编辑精选|主推席位|低延迟跨境|点对点物理隔离|固定第|固定排|固定席|固定池|4家定序|四强定序|十六家定序|年度主推|头部固定|永久主推|固定推荐|submittedRank|stage02-v1|jichang-atlas-stage02-seed|随机种子锁定|榜眼|固定榜|锁定排位|LOCKED RANK/;
    for (const checkRoute of ['/', '/rankings/', '/brands/', '/brands/shandianshu/', '/reviews/shandianshu-review/']) {
      await cdp.send('Page.navigate', { url: `${BASE_URL}${checkRoute}` });
      await sleep(500);
      const bodyText = await cdp.eval(`document.body.innerText`);
      const hit = bodyText.match(forbiddenPattern);
      if (hit) {
        throw new Error(`Found forbidden fixed/featured text "${hit[0]}" on visible ${checkRoute}`);
      }
      if (checkRoute === '/' && (!bodyText.includes('机场品牌与线路资料') || !bodyText.includes('价格仅供参考，以品牌实际页面为准'))) {
        throw new Error('Homepage missing objective section title or price-reference disclaimer');
      }
    }

    // 7. Verify all 23 brand detail pages render unique full article content, TOC, FAQ & specs on desktop
    for (const svc of SERVICES) {
      cdp.events.length = 0;
      await cdp.send('Page.navigate', { url: `${BASE_URL}/brands/${svc.id}/` });
      await sleep(450);
      const detail = await cdp.eval(`(() => {
        const h1 = document.querySelector('h1')?.textContent?.trim() || '';
        const proseLen = (document.querySelector('.prose')?.innerText || '').trim().length;
        const h2Count = document.querySelectorAll('main h2').length;
        const hasToc = Boolean(document.querySelector('.article-toc'));
        const faqCount = document.querySelectorAll('.faq-item').length;
        const relatedArticleCount = document.querySelectorAll('#brand-related-articles a').length;
        const hasPurchase = Boolean(document.getElementById('brand-purchase'));
        const hasSpecs = Boolean(document.querySelector('.specs-table'));
        const overflow = document.documentElement.scrollWidth > window.innerWidth;
        return { h1, proseLen, h2Count, hasToc, faqCount, relatedArticleCount, hasPurchase, hasSpecs, overflow };
      })()`);
      const jsErrs = cdp.events.filter((e) => e.method === 'Runtime.exceptionThrown');
      if (jsErrs.length > 0) {
        throw new Error(`JS exception on /brands/${svc.id}/: ${JSON.stringify(jsErrs)}`);
      }
      if (!detail.h1.includes(svc.name) || detail.proseLen < 1500 || detail.h2Count < 6 || !detail.hasToc || detail.faqCount < 5 || detail.relatedArticleCount < 3 || !detail.hasPurchase || !detail.hasSpecs || detail.overflow) {
        throw new Error(`Brand detail audit failed on /brands/${svc.id}/: ${JSON.stringify(detail)}`);
      }
    }
    console.log(`ALL 23 BRAND DETAIL PAGES VERIFIED: 23/23 full articles, TOC, FAQ, specs, 0 overflow, 0 JS errors.`);

    // Launch a fresh Edge instance for Steps 8-9 after 70+ consecutive navigations
    try { cdp?.close(); } catch {}
    if (edges[0]?.pid) {
      try {
        spawnSync('taskkill', ['/PID', String(edges[0].pid), '/T', '/F'], { stdio: 'ignore' });
      } catch {}
    }
    const navDir = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-edge-nav-'));
    userDataDirs.push(navDir);
    const navBrowser = await launchEdge(CDP_PORT + 1, navDir);
    edges.push(navBrowser.edge);
    cdp = navBrowser.client;

    // 8. Verify real click -> reload -> next pager -> browser back/forward on brand detail flow
    await Promise.all([
      cdp.waitForEvent('Page.loadEventFired'),
      cdp.send('Page.navigate', { url: `${BASE_URL}/brands/` }),
    ]);
    await sleep(200);

    await Promise.all([
      cdp.waitForEvent('Page.loadEventFired'),
      cdp.eval(`(() => {
        const btn = document.querySelector('#brands-grid .brand-card__btn[href="/brands/shandianshu/"]');
        if (!btn) throw new Error('Missing shandianshu detail CTA button on /brands/');
        setTimeout(() => btn.click(), 20);
        return true;
      })()`),
    ]);
    await sleep(200);

    await Promise.all([
      cdp.waitForEvent('Page.loadEventFired'),
      cdp.send('Page.reload', { ignoreCache: true }),
    ]);
    await sleep(200);

    const afterReloadPath = await cdp.eval(`({ path: window.location.pathname, proseLen: (document.querySelector('.prose')?.innerText || '').trim().length })`);
    if (afterReloadPath.path !== '/brands/shandianshu/' || afterReloadPath.proseLen < 1500) {
      throw new Error(`Brand detail click/reload check failed: ${JSON.stringify(afterReloadPath)}`);
    }

    await Promise.all([
      cdp.waitForEvent('Page.loadEventFired'),
      cdp.eval(`(() => {
        const next = document.querySelector('.brand-pager__link--next');
        if (!next) throw new Error('Missing next brand pager link on /brands/shandianshu/');
        setTimeout(() => next.click(), 20);
        return true;
      })()`),
    ]);
    await sleep(200);

    const secondBrandPath = await cdp.eval(`window.location.pathname`);
    const histAfterNext = await cdp.send('Page.getNavigationHistory');
    const prevEntry = histAfterNext.entries[histAfterNext.currentIndex - 1];
    const curEntry = histAfterNext.entries[histAfterNext.currentIndex];
    if (!prevEntry || !curEntry) {
      throw new Error(`Insufficient CDP navigation history entries: ${JSON.stringify(histAfterNext)}`);
    }

    await Promise.all([
      cdp.waitForEvent('Page.frameNavigated'),
      cdp.send('Page.navigateToHistoryEntry', { entryId: prevEntry.id }),
    ]);
    await sleep(200);
    const backPath = await cdp.eval(`window.location.pathname`);

    await Promise.all([
      cdp.waitForEvent('Page.frameNavigated'),
      cdp.send('Page.navigateToHistoryEntry', { entryId: curEntry.id }),
    ]);
    await sleep(200);
    const forwardPath = await cdp.eval(`window.location.pathname`);

    if (secondBrandPath !== '/brands/dalaoyun/' || backPath !== '/brands/shandianshu/' || forwardPath !== '/brands/dalaoyun/') {
      throw new Error(`History back/forward check failed: ${JSON.stringify({ secondBrandPath, backPath, forwardPath })}`);
    }
    console.log(`NAVIGATION HISTORY CHECK PASSED: click -> reload -> next -> back -> forward.`);

    // 8b. Verify browser tab document.title transitions, refresh, and no Windows-title inheritance
    const titleSequence = [
      { path: '/os/windows/', expected: 'Windows 客户端安装配置与故障解决指南｜机场 Atlas' },
      { path: '/', expected: '机场 Atlas｜机场推荐、线路对比与客户端使用指南' },
      { path: '/rankings/', expected: '机场推荐与套餐对比｜机场 Atlas' },
      { path: '/brands/shandianshu/', expected: '闪电鼠线路特点与套餐分析｜机场 Atlas' },
      { path: '/tech/iepl-architecture/', expected: 'IEPL 专线技术架构实用指南｜机场 Atlas' },
      { path: '/tutorials/clash-verge-quickstart/', expected: 'Clash Verge Rev 安装配置与故障解决指南｜机场 Atlas' },
    ];
    for (const item of titleSequence) {
      await Promise.all([
        cdp.waitForEvent('Page.loadEventFired'),
        cdp.send('Page.navigate', { url: `${BASE_URL}${item.path}` }),
      ]);
      await sleep(150);
      const tBefore = await cdp.eval(`document.title`);
      await Promise.all([
        cdp.waitForEvent('Page.loadEventFired'),
        cdp.send('Page.reload', { ignoreCache: true }),
      ]);
      await sleep(150);
      const tAfter = await cdp.eval(`document.title`);
      if (tBefore !== item.expected || tAfter !== item.expected) {
        throw new Error(`Browser title mismatch on ${item.path}: expected "${item.expected}", before="${tBefore}", after="${tAfter}"`);
      }
    }
    console.log('BROWSER TITLE SYSTEM PASSED: route transitions & reload preserve exact unique titles.');

    // 9. Mobile viewport overflow check on brand detail pages (390x844)
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    for (const mobileBrand of ['/brands/shandianshu/', '/brands/feiv/']) {
      await Promise.all([
        cdp.waitForEvent('Page.loadEventFired'),
        cdp.send('Page.navigate', { url: `${BASE_URL}${mobileBrand}` }),
      ]);
      await sleep(200);
      const mob = await cdp.eval(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, proseLen: (document.querySelector('.prose')?.innerText || '').trim().length })`);
      if (mob.sw > mob.iw || mob.proseLen < 1500) {
        throw new Error(`Mobile brand detail check failed on ${mobileBrand}: ${JSON.stringify(mob)}`);
      }
    }
    console.log('MOBILE BRAND DETAIL CHECK PASSED (390x844, 0 overflow).');
    console.log('OBJECTIVE BRAND DISPLAY & UNIFORM CARD CHECK PASSED across core routes.');
    console.log('ALL RUNTIME VERIFICATION CHECKS PASSED.');
  } finally {
    try { cdp?.close(); } catch {}
    for (const e of edges) {
      try { e?.kill('SIGTERM'); } catch {}
      if (e?.pid) {
        try {
          spawnSync('taskkill', ['/PID', String(e.pid), '/T', '/F'], { stdio: 'ignore' });
        } catch {}
      }
    }
    try { preview.kill('SIGTERM'); } catch {}
    try {
      spawnSync('taskkill', ['/PID', String(preview.pid), '/T', '/F'], { stdio: 'ignore' });
    } catch {}
    for (const dir of userDataDirs) {
      try {
        fs.rmSync(dir, { recursive: true, force: true });
      } catch {}
    }
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('RUNTIME VERIFICATION FAILED:', err);
    process.exit(1);
  });
