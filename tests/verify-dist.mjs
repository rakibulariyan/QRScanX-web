import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');

const EXPECTED_ROUTES = [
  { file: 'index.html', canonical: 'https://qrscanx.barakwebsoft.com/', appSchema: 'WebApplication', faq: true },
  { file: 'qr-generator/index.html', canonical: 'https://qrscanx.barakwebsoft.com/qr-generator/', appSchema: 'WebApplication', faq: true },
  { file: 'wifi-qr-generator/index.html', canonical: 'https://qrscanx.barakwebsoft.com/wifi-qr-generator/', appSchema: 'WebApplication', faq: true },
  { file: 'upi-qr-generator/index.html', canonical: 'https://qrscanx.barakwebsoft.com/upi-qr-generator/', appSchema: 'WebApplication', faq: true },
  { file: 'vcard-qr-generator/index.html', canonical: 'https://qrscanx.barakwebsoft.com/vcard-qr-generator/', appSchema: 'WebApplication', faq: true },
  { file: 'barcode-generator/index.html', canonical: 'https://qrscanx.barakwebsoft.com/barcode-generator/', appSchema: 'WebApplication', faq: true },
  { file: 'qr-scanner/index.html', canonical: 'https://qrscanx.barakwebsoft.com/qr-scanner/', appSchema: 'WebApplication', faq: true },
  { file: 'barcode-scanner/index.html', canonical: 'https://qrscanx.barakwebsoft.com/barcode-scanner/', appSchema: 'WebApplication', faq: true },
  { file: 'app/index.html', canonical: 'https://qrscanx.barakwebsoft.com/app/', appSchema: 'SoftwareApplication', faq: false },
  { file: 'about/index.html', canonical: 'https://qrscanx.barakwebsoft.com/about/', appSchema: null, faq: false },
  { file: 'contact/index.html', canonical: 'https://qrscanx.barakwebsoft.com/contact/', appSchema: null, faq: false },
  { file: 'support/index.html', canonical: 'https://qrscanx.barakwebsoft.com/support/', appSchema: null, faq: false },
  { file: 'privacy-policy/index.html', canonical: 'https://qrscanx.barakwebsoft.com/privacy-policy/', appSchema: null, faq: false },
  { file: 'terms/index.html', canonical: 'https://qrscanx.barakwebsoft.com/terms/', appSchema: null, faq: false },
  { file: 'guides/index.html', canonical: 'https://qrscanx.barakwebsoft.com/guides/', appSchema: null, faq: false },
  { file: 'guides/how-to-scan-qr-code-from-screenshot/index.html', canonical: 'https://qrscanx.barakwebsoft.com/guides/how-to-scan-qr-code-from-screenshot/', appSchema: null, faq: false },
  { file: 'guides/how-to-create-wifi-qr-code/index.html', canonical: 'https://qrscanx.barakwebsoft.com/guides/how-to-create-wifi-qr-code/', appSchema: null, faq: false },
  { file: 'guides/how-to-create-upi-qr-code-with-amount/index.html', canonical: 'https://qrscanx.barakwebsoft.com/guides/how-to-create-upi-qr-code-with-amount/', appSchema: null, faq: false },
  { file: 'guides/static-vs-dynamic-qr-codes/index.html', canonical: 'https://qrscanx.barakwebsoft.com/guides/static-vs-dynamic-qr-codes/', appSchema: null, faq: false },
  { file: 'guides/code-128-vs-ean-13-barcodes/index.html', canonical: 'https://qrscanx.barakwebsoft.com/guides/code-128-vs-ean-13-barcodes/', appSchema: null, faq: false },
];

const requiredStatic = [
  '.htaccess',
  '404.html',
  'robots.txt',
  'app-ads.txt',
  'sitemap-index.xml',
  'sitemap-0.xml',
  'favicon.svg',
  'images/brand/app-icon.png',
  'images/brand/og-image.png',
  'images/brand/qrscanx-logo.svg',
  'images/brand/barak-websoft-logo.webp',
  'images/brand/rakibul-ariyan.webp',
  'images/app-previews/home-dashboard.webp',
  'images/app-previews/live-scanner.webp',
  'images/app-previews/qr-studio.webp',
  'images/app-previews/barcode-studio.webp',
  ...EXPECTED_ROUTES.map((r) => r.file),
];

let failed = false;
const missing = requiredStatic.filter((r) => !fs.existsSync(path.join(dist, r)));
console.log('=== REQUIRED FILES ===');
if (missing.length) {
  console.log(`FAIL missing: ${missing.join(', ')}`);
  failed = true;
} else {
  console.log(`PASS all ${requiredStatic.length} required files present`);
}

const appAds = fs.readFileSync(path.join(dist, 'app-ads.txt'), 'utf8');
const sitemap0 = fs.readFileSync(path.join(dist, 'sitemap-0.xml'), 'utf8');
const titles = new Set();

console.log('\n=== ROUTE SEO, COMPLIANCE & LINK CHECKS ===');
for (const route of EXPECTED_ROUTES) {
  const html = fs.readFileSync(path.join(dist, route.file), 'utf8');
  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  const title = titleMatch ? titleMatch[1] : '';
  const uniqueTitle = Boolean(title) && !titles.has(title);
  titles.add(title);

  const checks = [
    ['unique <title>', uniqueTitle],
    ['meta description >= 40 chars', /<meta name="description" content="[^"]{40,}"/.test(html)],
    ['exact canonical', html.includes(`<link rel="canonical" href="${route.canonical}"`)],
    ['OG image points to og-image.png', html.includes('https://qrscanx.barakwebsoft.com/images/brand/og-image.png')],
    ['sitemap includes route', sitemap0.includes(`<loc>${route.canonical}</loc>`)],
    ['no fake ratings', !/ratingValue|aggregateRating|reviewCount/i.test(html)],
    ['no invented Play Store ID', !/play\.google\.com\/store\/apps\/details\?id=/i.test(html)],
    ['no stale Phase badge in rendered page', !/Phase [234]<\/span>/.test(html)],
  ];
  if (route.faq) checks.push(['JSON-LD FAQPage', /"@type":"FAQPage"/.test(html)]);
  if (route.appSchema) checks.push([`JSON-LD ${route.appSchema}`, html.includes(`"@type":"${route.appSchema}"`)]);
  if (route.file !== 'index.html') {
    checks.push(['JSON-LD BreadcrumbList', /"@type":"BreadcrumbList"/.test(html)]);
  }
  if (!route.file.includes('scanner')) {
    checks.push(['no eager OnlineScanner bundle on non-scanner route', !/OnlineScanner/i.test(html)]);
  }

  for (const [label, ok] of checks) {
    if (!ok) {
      console.log(`FAIL [${route.file}] ${label}`);
      failed = true;
    }
  }

  const refs = [...html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)].map((m) => m[1]);
  const uniqueRefs = [...new Set(refs)];
  const broken = uniqueRefs.filter((ref) => {
    if (ref === '/') return false;
    const clean = ref.replace(/\/$/, '');
    const target = path.join(dist, clean);
    return !fs.existsSync(target) && !fs.existsSync(path.join(target, 'index.html'));
  });
  if (broken.length) {
    console.log(`FAIL [${route.file}] broken paths: ${broken.join(', ')}`);
    failed = true;
  } else {
    console.log(`PASS [${route.file}] SEO + ${uniqueRefs.length} local refs valid`);
  }
}

// Verify Privacy Policy mentions AdMob and Play Billing transparently
const privacyHtml = fs.readFileSync(path.join(dist, 'privacy-policy/index.html'), 'utf8');
const privacyAccurate = /AdMob/i.test(privacyHtml) && /Play Billing/i.test(privacyHtml) && /AD_ID/.test(privacyHtml);
console.log(`\n${privacyAccurate ? 'PASS' : 'FAIL'} privacy policy discloses AdMob, AD_ID, and Play Billing`);
if (!privacyAccurate) failed = true;

// Verify ZXing lazy chunk is code-split separately from OnlineScanner entry
const astroDir = path.join(dist, '_astro');
const jsFiles = fs.readdirSync(astroDir).filter((f) => f.endsWith('.js'));
const scannerChunk = jsFiles.find((f) => f.startsWith('OnlineScanner.'));
console.log('\n=== LAZY-LOAD BUNDLE CHECK ===');
if (scannerChunk) {
  const scannerContent = fs.readFileSync(path.join(astroDir, scannerChunk), 'utf8');
  const scannerSizeKb = (fs.statSync(path.join(astroDir, scannerChunk)).size / 1024).toFixed(1);
  const hasDynamicImport = scannerContent.includes('import(');
  console.log(`${hasDynamicImport ? 'PASS' : 'FAIL'} OnlineScanner chunk (${scannerSizeKb} KB) uses dynamic import() for ZXing`);
  if (!hasDynamicImport) failed = true;
} else {
  console.log('FAIL OnlineScanner chunk not found in dist/_astro');
  failed = true;
}

// Verify no invented AdMob publisher ID in app-ads.txt
const noFakeAdMob = !/pub-\d{10,}/.test(appAds);
console.log(`\n${noFakeAdMob ? 'PASS' : 'FAIL'} no invented AdMob publisher ID in app-ads.txt`);
if (!noFakeAdMob) failed = true;

// Verify .htaccess protects .git directory from public HTTP access
const htaccess = fs.readFileSync(path.join(dist, '.htaccess'), 'utf8');
const protectsGit = htaccess.includes('RewriteRule (^|/)\\.git(/|$) - [F,L,NC]') && htaccess.includes('RedirectMatch 404 /\\.git(/|$)');
console.log(`${protectsGit ? 'PASS' : 'FAIL'} .htaccess blocks public HTTP access to .git`);
if (!protectsGit) failed = true;

// Verify 404.html has noindex and zero server dependencies
const err404 = fs.readFileSync(path.join(dist, '404.html'), 'utf8');
const ok404 = err404.includes('noindex') && !sitemap0.includes('404');
console.log(`${ok404 ? 'PASS' : 'FAIL'} 404.html marked noindex and excluded from sitemap`);
if (!ok404) failed = true;

if (failed) process.exit(1);
console.log('\nALL FINAL PHASE 4 DIST CHECKS PASSED');
