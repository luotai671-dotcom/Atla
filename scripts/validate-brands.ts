import fs from 'node:fs';
import path from 'node:path';

interface ServiceBrand {
  id: string;
  name: string;
  submittedRank: number;
  rank: number;
  isFeatured: boolean;
  homepage: string | null;
  coupon: string | null;
  priceStart: number | null;
  billingUnit: string | null;
  lineType: string | null;
  protocol: string | null;
  description: string | null;
  tags: string[];
  status: string;
  lastVerified: string | null;
  dataSource: string;
  affiliateDisclosure: string;
}

const EXPECTED_NAMES = [
  '闪电鼠',
  '大佬云',
  '榴莲云',
  '神行加速',
  '云界线',
  '环球梯',
  '极连云',
  '光速云',
  '光年梯',
  '隐形人',
  '飞V',
  '二猫云',
  '闪跃',
  '灵动云',
  '梯子云',
  '暮光加速',
  '浪网',
  '边缘节点',
  '速界',
  '瞬云',
  '云图',
  '鲲鹏加速',
  '星岛梦',
];

const REQUIRED_KEYS: Array<keyof ServiceBrand> = [
  'id',
  'name',
  'submittedRank',
  'rank',
  'isFeatured',
  'homepage',
  'coupon',
  'priceStart',
  'billingUnit',
  'lineType',
  'protocol',
  'description',
  'tags',
  'status',
  'lastVerified',
  'dataSource',
  'affiliateDisclosure',
];

const servicesPath = path.resolve('src/data/services.json');
const services = JSON.parse(fs.readFileSync(servicesPath, 'utf8')) as ServiceBrand[];
const strictSource = process.argv.includes('--strict-source');

const errors: string[] = [];
const warnings: string[] = [];

if (!Array.isArray(services) || services.length !== 23) {
  errors.push(`Expected exactly 23 brands in services.json, got ${Array.isArray(services) ? services.length : 'non-array'}`);
}

const seenIds = new Set<string>();
const seenNames = new Set<string>();
let populatedHomepages = 0;
let populatedPrices = 0;
let populatedCoupons = 0;

for (const s of services) {
  for (const key of REQUIRED_KEYS) {
    if (!(key in s)) {
      errors.push(`Brand "${s.id || s.name}" is missing required field "${key}"`);
    }
  }

  if (seenIds.has(s.id)) errors.push(`Duplicate brand id: ${s.id}`);
  seenIds.add(s.id);

  if (seenNames.has(s.name)) errors.push(`Duplicate brand name: ${s.name}`);
  seenNames.add(s.name);

  if (s.name === '闪电鼠' && !s.isFeatured) {
    errors.push('闪电鼠 must have isFeatured: true');
  }
  if (s.name !== '闪电鼠' && s.isFeatured) {
    errors.push(`Only 闪电鼠 may be featured, found isFeatured: true on ${s.name}`);
  }

  if (!s.affiliateDisclosure || s.affiliateDisclosure.trim().length < 10) {
    errors.push(`Brand ${s.id} is missing affiliateDisclosure`);
  }

  if (s.homepage !== null) {
    populatedHomepages++;
    try {
      const parsed = new URL(s.homepage);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.push(`Brand ${s.id} homepage uses unsupported protocol: ${s.homepage}`);
      }
      if (/example\.com|placeholder|dummy/i.test(s.homepage)) {
        errors.push(`Brand ${s.id} homepage looks fabricated: ${s.homepage}`);
      }
    } catch {
      errors.push(`Brand ${s.id} homepage is not a valid URL: ${s.homepage}`);
    }
  } else {
    warnings.push(`${s.name} (${s.id}): homepage is null (awaiting raw user source dataset)`);
  }

  if (s.priceStart !== null) {
    populatedPrices++;
    if (typeof s.priceStart !== 'number' || Number.isNaN(s.priceStart) || s.priceStart < 0) {
      errors.push(`Brand ${s.id} has invalid priceStart: ${s.priceStart}`);
    }
  }

  if (s.coupon !== null) {
    populatedCoupons++;
    if (typeof s.coupon !== 'string' || s.coupon.trim() === '') {
      errors.push(`Brand ${s.id} has invalid coupon: ${s.coupon}`);
    }
  }
}

for (const expectedName of EXPECTED_NAMES) {
  if (!seenNames.has(expectedName)) {
    errors.push(`Missing expected brand: ${expectedName}`);
  }
}

if (strictSource && (populatedHomepages < 23 || populatedPrices < 23)) {
  errors.push(
    `Strict source check failed: homepage=${populatedHomepages}/23, priceStart=${populatedPrices}/23, coupon=${populatedCoupons}/23`
  );
}

if (errors.length > 0) {
  console.error('VALIDATE-BRANDS FAILED:');
  for (const err of errors) console.error(' - ' + err);
  process.exit(1);
}

console.log(
  `VALIDATE-BRANDS PASSED: 23 unique brands verified (17 fields each, 闪电鼠 featured). Source coverage: homepage=${populatedHomepages}/23, priceStart=${populatedPrices}/23, coupon=${populatedCoupons}/23.`
);
if (warnings.length > 0) {
  console.log(`NOTE: ${warnings.length} brands have status="pending_source_data" (null raw fields preserved without fabrication).`);
}
