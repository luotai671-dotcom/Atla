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

const EXPECTED_SPECS: Record<
  string,
  { homepage: string; coupon: string | null; priceStart: number; lineType: string | null; protocol: string }
> = {
  闪电鼠: {
    homepage: 'https://chenpin.shandianshuaff.com/#/?code=m28TvPVX',
    coupon: 'sd88',
    priceStart: 8,
    lineType: 'IEPL+内网专线',
    protocol: 'VLESS',
  },
  大佬云: {
    homepage: 'https://chenpin01.dalaoyunaff.com/#/?code=GQ6CL6Km',
    coupon: 'dly88',
    priceStart: 8,
    lineType: 'IEPL',
    protocol: 'VLESS',
  },
  榴莲云: {
    homepage: 'https://chenpingan.liulianyunaff.com/#/?code=7pdjs9zt',
    coupon: 'll88',
    priceStart: 8,
    lineType: 'IEPL',
    protocol: 'VLESS',
  },
  神行加速: {
    homepage: 'https://chenpingan01.shenxingaff.com/#/?code=RZ48f9wP',
    coupon: 'sx0077',
    priceStart: 15,
    lineType: 'IEPL',
    protocol: 'VLESS',
  },
  云界线: {
    homepage: 'https://chenpinga.yunjiexianaff.com/#/?code=rTCMGvQT',
    coupon: 'yjx888',
    priceStart: 15,
    lineType: 'IEPL',
    protocol: 'VLESS',
  },
  环球梯: {
    homepage: 'https://chenpingan01.huanqiutiaff.com/#/?code=FGCcYdFo',
    coupon: 'hq66',
    priceStart: 8,
    lineType: '内网专线+IEPL',
    protocol: 'VLESS',
  },
  极连云: {
    homepage: 'https://haozevpn.jlyvipaff.com/#/?code=6h2TMD5b',
    coupon: 'jly888',
    priceStart: 18,
    lineType: 'IEPL',
    protocol: 'VLESS',
  },
  光速云: {
    homepage: 'https://hu8jnfv.gsyvipaff.com/#/?code=vELLETdq',
    coupon: null,
    priceStart: 15,
    lineType: 'IPLC 专线',
    protocol: 'VLESS',
  },
  光年梯: {
    homepage: 'https://gnt001.gntvipaff.cc/#/?code=rN3ybxa7',
    coupon: null,
    priceStart: 10,
    lineType: 'IEPL',
    protocol: 'VLESS',
  },
  隐形人: {
    homepage: 'https://lw.invisibleaff.com/#/?code=8msgQBgl',
    coupon: 'yxr888',
    priceStart: 24,
    lineType: 'IPLC 专线',
    protocol: 'VLESS',
  },
  飞V: {
    homepage: 'https://xz.flyvaff.com/#/?code=MfoDYZhb',
    coupon: 'fly1111',
    priceStart: 25,
    lineType: 'IEPL',
    protocol: 'VLESS',
  },
  二猫云: {
    homepage: 'https://server.ermaotztz3.homes/#/?code=Vf45aB7S',
    coupon: null,
    priceStart: 25,
    lineType: 'IEPL',
    protocol: 'VLESS',
  },
  闪跃: {
    homepage: 'https://koolykh88.flashleapaff.com/#/?code=vIqdvntr',
    coupon: 'shanyue',
    priceStart: 24,
    lineType: 'IEPL',
    protocol: 'VLESS',
  },
  灵动云: {
    homepage: 'https://xv.lingdongaff.com/#/?code=o90hdEVFl',
    coupon: 'ld888',
    priceStart: 20,
    lineType: 'IPLC 专线',
    protocol: 'VLESS',
  },
  梯子云: {
    homepage: 'https://hz.ladderaff.com/#/?code=F0toRraB',
    coupon: '2hy85',
    priceStart: 25,
    lineType: 'IPLC 专线',
    protocol: 'VLESS',
  },
  暮光加速: {
    homepage: 'https://njn.twilightaff.com/#/?code=AwUDlUfF',
    coupon: 'mm88',
    priceStart: 20,
    lineType: 'IPLC 专线',
    protocol: 'VLESS',
  },
  浪网: {
    homepage: 'https://sa.wavenetaff.com/#/?code=SYKgKyc7',
    coupon: 'lw888',
    priceStart: 30,
    lineType: 'IPLC 专线',
    protocol: 'VLESS',
  },
  边缘节点: {
    homepage: 'https://wep.edgenovaaff.com/#/?code=papME7sh',
    coupon: 'xk808',
    priceStart: 22,
    lineType: null,
    protocol: 'VLESS',
  },
  速界: {
    homepage: 'https://pygllc.speedworldaff.cc/#/?code=ll8LjYBJ',
    coupon: 'sujie80',
    priceStart: 15,
    lineType: 'IPLC 专线',
    protocol: 'VLESS',
  },
  瞬云: {
    homepage: 'https://ddd.jichang.best/#/register?code=weN73kGq',
    coupon: null,
    priceStart: 20,
    lineType: 'IPLC 专线',
    protocol: 'VLESS',
  },
  云图: {
    homepage: 'https://super.ytjcok.org/#/register?code=BKvuyYJI',
    coupon: null,
    priceStart: 20,
    lineType: 'IPLC 专线',
    protocol: 'VLESS',
  },
  鲲鹏加速: {
    homepage: 'https://kunpengjiasu.com/#/register?code=oBWoiCcv',
    coupon: null,
    priceStart: 15,
    lineType: 'IPLC 专线',
    protocol: 'VLESS',
  },
  星岛梦: {
    homepage: 'https://rweqr.xdmttt4.click/#/?code=lSVhHFnY',
    coupon: null,
    priceStart: 20,
    lineType: 'IPLC 专线',
    protocol: 'VLESS',
  },
};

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

if (!Array.isArray(services) || services.length !== 23) {
  errors.push(`Expected 23 brands in services.json, got ${Array.isArray(services) ? services.length : 'non-array'}`);
}

const seenIds = new Set<string>();
const seenNames = new Set<string>();
let populatedHomepages = 0;
let populatedPrices = 0;
let populatedCoupons = 0;

for (const s of services) {
  for (const key of REQUIRED_KEYS) {
    if (!(key in s)) {
      errors.push(`Brand "${s.id || s.name}" missing required field "${key}"`);
    }
  }

  if (seenIds.has(s.id)) errors.push(`Duplicate brand id: ${s.id}`);
  seenIds.add(s.id);

  if (seenNames.has(s.name)) errors.push(`Duplicate brand name: ${s.name}`);
  seenNames.add(s.name);

  if (s.name === '闪电鼠' && !s.isFeatured) errors.push('闪电鼠 must have isFeatured: true');
  if (s.name !== '闪电鼠' && s.isFeatured) errors.push(`Only 闪电鼠 may be featured (${s.name})`);

  const expected = EXPECTED_SPECS[s.name];
  if (!expected) {
    errors.push(`Unexpected brand name: ${s.name}`);
    continue;
  }

  if (s.homepage !== expected.homepage) {
    errors.push(`Brand ${s.name} homepage mismatch: expected "${expected.homepage}", got "${s.homepage}"`);
  } else {
    populatedHomepages++;
    const parsed = new URL(s.homepage);
    if (!parsed.hash.includes('code=')) {
      errors.push(`Brand ${s.name} hash missing code= parameter: ${s.homepage}`);
    }
  }

  if (s.coupon !== expected.coupon) {
    errors.push(`Brand ${s.name} coupon mismatch: expected "${expected.coupon}", got "${s.coupon}"`);
  } else if (s.coupon !== null) {
    populatedCoupons++;
  }

  if (s.priceStart !== expected.priceStart) {
    errors.push(`Brand ${s.name} priceStart mismatch: expected ${expected.priceStart}, got ${s.priceStart}`);
  } else {
    populatedPrices++;
  }

  if (s.lineType !== expected.lineType) {
    errors.push(`Brand ${s.name} lineType mismatch: expected "${expected.lineType}", got "${s.lineType}"`);
  }
  if (s.protocol !== expected.protocol) {
    errors.push(`Brand ${s.name} protocol mismatch: expected "${expected.protocol}", got "${s.protocol}"`);
  }
}

for (const name of Object.keys(EXPECTED_SPECS)) {
  if (!seenNames.has(name)) errors.push(`Missing brand: ${name}`);
}

if (strictSource && (populatedHomepages !== 23 || populatedPrices !== 23)) {
  errors.push(`Strict source check failed: homepage=${populatedHomepages}/23, priceStart=${populatedPrices}/23`);
}

if (errors.length > 0) {
  console.error('VALIDATE-BRANDS FAILED:');
  for (const err of errors) console.error(' - ' + err);
  process.exit(1);
}

console.log(
  `VALIDATE-BRANDS PASSED: 23/23 exact verbatim brands verified (homepage=${populatedHomepages}/23 with exact Hash & case-sensitive ?code=, priceStart=${populatedPrices}/23, coupon=${populatedCoupons}/23).`
);
