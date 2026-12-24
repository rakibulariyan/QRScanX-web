import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const astroDir = path.join(distDir, '_astro');
const imagesDir = path.join(distDir, 'images');

if (!fs.existsSync(distDir) || !fs.existsSync(astroDir)) {
  console.error('FAIL: dist/ or dist/_astro/ not found. Run "npm run build" first.');
  process.exit(1);
}

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function walkFiles(dir, base = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, base));
    else out.push({ rel: path.relative(base, full).replace(/\\/g, '/'), size: fs.statSync(full).size, full });
  }
  return out;
}

const assets = walkFiles(astroDir).sort((a, b) => b.size - a.size);
const jsAssets = assets.filter((a) => a.rel.endsWith('.js'));
const cssAssets = assets.filter((a) => a.rel.endsWith('.css'));
const fontAssets = assets.filter((a) => a.rel.endsWith('.woff2'));
const imgAssets = walkFiles(imagesDir).sort((a, b) => b.size - a.size);

const totalJs = jsAssets.reduce((s, a) => s + a.size, 0);
const totalCss = cssAssets.reduce((s, a) => s + a.size, 0);
const totalFonts = fontAssets.reduce((s, a) => s + a.size, 0);
const totalImages = imgAssets.reduce((s, a) => s + a.size, 0);

console.log('=== QR SCANX PRO — STATIC PERFORMANCE AUDIT ===\n');

console.log(`JS bundles (${jsAssets.length} files, ${formatKB(totalJs)} raw total):`);
for (const a of jsAssets) {
  console.log(`  ${formatKB(a.size).padStart(9)}  _astro/${a.rel}`);
}

console.log(`\nCSS bundles (${cssAssets.length} files, ${formatKB(totalCss)} raw total):`);
for (const a of cssAssets) {
  console.log(`  ${formatKB(a.size).padStart(9)}  _astro/${a.rel}`);
}

console.log(`\nSelf-hosted WOFF2 fonts (${fontAssets.length} files, ${formatKB(totalFonts)} total):`);
for (const a of fontAssets) {
  console.log(`  ${formatKB(a.size).padStart(9)}  _astro/${a.rel}`);
}

console.log(`\nImages (${imgAssets.length} files, ${formatKB(totalImages)} total):`);
for (const a of imgAssets) {
  const flag = a.size > 250 * 1024 ? '  [WARN >250KB]' : '';
  console.log(`  ${formatKB(a.size).padStart(9)}  images/${a.rel}${flag}`);
}

// Check island hydration strategy and lazy ZXing isolation per key HTML route
const keyRoutes = [
  'index.html',
  'qr-generator/index.html',
  'wifi-qr-generator/index.html',
  'upi-qr-generator/index.html',
  'vcard-qr-generator/index.html',
  'barcode-generator/index.html',
  'qr-scanner/index.html',
  'barcode-scanner/index.html',
  'guides/index.html',
  'app/index.html',
];

const errors = [];
console.log('\n=== ROUTE HTML & HYDRATION CHECKS ===');
for (const rel of keyRoutes) {
  const full = path.join(distDir, rel);
  if (!fs.existsSync(full)) continue;
  const html = fs.readFileSync(full, 'utf8');
  const htmlSize = Buffer.byteLength(html, 'utf8');
  const astroIslands = [...html.matchAll(/<astro-island\b[^>]*>/gi)].map((m) => {
    const comp = m[0].match(/component-export="([^"]*)"/)?.[1] || m[0].match(/component-url="[^"]*\/([^"/]+)\.js"/)?.[1] || 'island';
    const client = m[0].match(/client="([^"]*)"/)?.[1] || 'unknown';
    return `${comp}(client:${client})`;
  });

  const hasZxingRef = /esm\.[A-Za-z0-9_-]+\.js/.test(html);
  if (!rel.includes('scanner') && hasZxingRef) {
    errors.push(`[${rel}] ZXing chunk (esm.*.js) is referenced directly on a non-scanner page.`);
  }

  console.log(
    `  ${formatKB(htmlSize).padStart(8)}  ${rel.padEnd(32)} islands: ${astroIslands.length ? astroIslands.join(', ') : 'none (pure static HTML)'}`
  );
}

// Verify homepage defers HomeQrGenerator below the fold
const homeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const homeIslandMatch = homeHtml.match(/<astro-island\b[^>]*HomeQrGenerator[^>]*>/i);
if (homeIslandMatch) {
  const clientMode = homeIslandMatch[0].match(/client="([^"]*)"/)?.[1] || 'unknown';
  if (clientMode !== 'visible') {
    errors.push(`[index.html] HomeQrGenerator uses client:${clientMode} (expected client:visible to keep initial load lean).`);
  } else {
    console.log('\nPASS: Homepage HomeQrGenerator island uses client:visible (deferred below fold).');
  }
}

// Verify .htaccess enables compression and long-lived immutable asset caching
const htaccessPath = path.join(distDir, '.htaccess');
if (fs.existsSync(htaccessPath)) {
  const ht = fs.readFileSync(htaccessPath, 'utf8');
  const hasCompression = /mod_deflate|AddOutputFilterByType/i.test(ht);
  const hasCaching = /mod_expires|Cache-Control/i.test(ht);
  console.log(`${hasCompression ? 'PASS' : 'WARN'} .htaccess compression rules present`);
  console.log(`${hasCaching ? 'PASS' : 'WARN'} .htaccess cache headers present`);
}

console.log('\nNOTE: Live Core Web Vitals (LCP, INP, CLS) & Lighthouse scores require a real browser/CrUX run -> NOT VERIFIED by this static script.');

if (errors.length > 0) {
  console.log('\n=== PERFORMANCE AUDIT FAILURES ===');
  for (const e of errors) console.log(`  FAIL  ${e}`);
  process.exit(1);
}

console.log('\nPASS: Static performance & code-splitting checks succeeded.');
