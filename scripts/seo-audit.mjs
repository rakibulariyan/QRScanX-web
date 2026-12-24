import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const SITE_ORIGIN = 'https://qrscanx.barakwebsoft.com';

if (!fs.existsSync(distDir)) {
  console.error('FAIL: dist/ directory not found. Run "npm run build" first.');
  process.exit(1);
}

function walkHtml(dir, base = dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtml(full, base));
    } else if (entry.name.endsWith('.html')) {
      results.push(path.relative(base, full).replace(/\\/g, '/'));
    }
  }
  return results.sort();
}

function fileToRoute(relFile) {
  if (relFile === 'index.html') return '/';
  if (relFile.endsWith('/index.html')) return `/${relFile.slice(0, -'index.html'.length)}`;
  return `/${relFile}`;
}

function routeToFile(route) {
  if (route === '/') return 'index.html';
  const clean = route.replace(/^\//, '').replace(/\/$/, '');
  const dirIndex = path.join(clean, 'index.html');
  if (fs.existsSync(path.join(distDir, dirIndex))) return dirIndex.replace(/\\/g, '/');
  if (fs.existsSync(path.join(distDir, clean))) return clean.replace(/\\/g, '/');
  return null;
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function getAttr(tag, attr) {
  const re = new RegExp(`\\b${attr}=(?:"([^"]*)"|'([^']*)')`, 'i');
  const m = tag.match(re);
  return m ? decodeHtmlEntities(m[1] ?? m[2] ?? '') : null;
}

const errors = [];
const warnings = [];

const htmlFiles = walkHtml(distDir);
const indexableFiles = htmlFiles.filter((f) => f !== '404.html');
const sitemap0Path = path.join(distDir, 'sitemap-0.xml');
const sitemapIndexPath = path.join(distDir, 'sitemap-index.xml');
const robotsPath = path.join(distDir, 'robots.txt');

if (!fs.existsSync(sitemapIndexPath)) errors.push('Missing dist/sitemap-index.xml');
if (!fs.existsSync(sitemap0Path)) errors.push('Missing dist/sitemap-0.xml');
if (!fs.existsSync(robotsPath)) errors.push('Missing dist/robots.txt');

const sitemap0 = fs.existsSync(sitemap0Path) ? fs.readFileSync(sitemap0Path, 'utf8') : '';
const sitemapUrls = new Set([...sitemap0.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));

const titles = new Map();
const descriptions = new Map();
const linkGraph = new Map();
const indexableCanonicals = new Set();

console.log('=== QR SCANX PRO — STATIC SEO AUDIT ===');
console.log(`Scanned ${htmlFiles.length} HTML files (${indexableFiles.length} indexable + 404.html)\n`);

for (const relFile of htmlFiles) {
  const html = fs.readFileSync(path.join(distDir, relFile), 'utf8');
  const route = fileToRoute(relFile);
  const is404 = relFile === '404.html';
  const expectedCanonical = `${SITE_ORIGIN}${route}`;

  // 1. Robots meta check
  const robotsMatch = html.match(/<meta\s+[^>]*name="robots"[^>]*>/i);
  const robotsContent = robotsMatch ? getAttr(robotsMatch[0], 'content') || '' : '';
  if (is404) {
    if (!/noindex/i.test(robotsContent)) {
      errors.push(`[${relFile}] 404.html must include noindex in robots meta.`);
    }
    if (sitemapUrls.has(expectedCanonical)) {
      errors.push(`[${relFile}] 404.html must not appear in sitemap-0.xml.`);
    }
    continue;
  }

  if (/noindex/i.test(robotsContent)) {
    errors.push(`[${relFile}] Indexable route unexpectedly has noindex (${robotsContent}).`);
  }
  if (!robotsContent) {
    warnings.push(`[${relFile}] Missing explicit <meta name="robots"> tag.`);
  }

  // 2. Title check (uniqueness & length)
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1].trim()) : '';
  if (!title) {
    errors.push(`[${relFile}] Missing <title>.`);
  } else {
    if (titles.has(title)) {
      errors.push(`[${relFile}] Duplicate <title> also used by ${titles.get(title)}: "${title}"`);
    } else {
      titles.set(title, relFile);
    }
    if (title.length > 72) {
      warnings.push(`[${relFile}] Long <title> (${title.length} chars): "${title}"`);
    }
    if (title.length < 20) {
      warnings.push(`[${relFile}] Short <title> (${title.length} chars): "${title}"`);
    }
  }

  // 3. Meta description check (uniqueness & length)
  const descMatch = html.match(/<meta\s+[^>]*name="description"[^>]*>/i);
  const desc = descMatch ? (getAttr(descMatch[0], 'content') || '').trim() : '';
  if (!desc) {
    errors.push(`[${relFile}] Missing meta description.`);
  } else {
    if (descriptions.has(desc)) {
      errors.push(`[${relFile}] Duplicate meta description also used by ${descriptions.get(desc)}.`);
    } else {
      descriptions.set(desc, relFile);
    }
    if (desc.length < 70 || desc.length > 175) {
      warnings.push(`[${relFile}] Meta description length ${desc.length} chars (recommended ~110–160).`);
    }
  }

  // 4. Canonical & sitemap parity
  const canonicalMatch = html.match(/<link\s+[^>]*rel="canonical"[^>]*>/i);
  const canonical = canonicalMatch ? getAttr(canonicalMatch[0], 'href') || '' : '';
  if (canonical !== expectedCanonical) {
    errors.push(`[${relFile}] Canonical mismatch: got "${canonical}", expected "${expectedCanonical}".`);
  } else {
    indexableCanonicals.add(canonical);
    if (!sitemapUrls.has(canonical)) {
      errors.push(`[${relFile}] Canonical URL missing from sitemap-0.xml: ${canonical}`);
    }
  }

  // 5. Open Graph basics
  if (!/property="og:title"/i.test(html)) warnings.push(`[${relFile}] Missing og:title.`);
  if (!/property="og:description"/i.test(html)) warnings.push(`[${relFile}] Missing og:description.`);
  if (!/property="og:image"/i.test(html)) warnings.push(`[${relFile}] Missing og:image.`);
  if (!/property="og:image:alt"/i.test(html)) warnings.push(`[${relFile}] Missing og:image:alt.`);
  if (!/property="og:locale"/i.test(html)) warnings.push(`[${relFile}] Missing og:locale.`);
  if (!/name="twitter:card"/i.test(html)) warnings.push(`[${relFile}] Missing twitter:card.`);

  // 6. Heading hierarchy: exactly one H1
  const h1Count = [...html.matchAll(/<h1\b[^>]*>/gi)].length;
  if (h1Count !== 1) {
    errors.push(`[${relFile}] Expected exactly 1 <h1>, found ${h1Count}.`);
  }

  // 7. Image attributes (alt, width, height)
  for (const imgMatch of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = imgMatch[0];
    const src = getAttr(tag, 'src') || '(no src)';
    const alt = getAttr(tag, 'alt');
    const width = getAttr(tag, 'width');
    const height = getAttr(tag, 'height');
    if (alt === null) {
      errors.push(`[${relFile}] <img> missing alt attribute: ${src}`);
    }
    if (!width || !height) {
      warnings.push(`[${relFile}] <img> missing explicit width/height: ${src}`);
    }
  }

  // 8. JSON-LD syntax & spam checks
  const jsonLdBlocks = [...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  if (jsonLdBlocks.length === 0) {
    warnings.push(`[${relFile}] No JSON-LD structured data found.`);
  }
  for (let i = 0; i < jsonLdBlocks.length; i++) {
    const raw = jsonLdBlocks[i][1].trim();
    try {
      const parsed = JSON.parse(raw);
      const serialized = JSON.stringify(parsed);
      if (/ratingValue|aggregateRating|reviewCount/i.test(serialized)) {
        errors.push(`[${relFile}] Forbidden rating/review schema detected (no verified ratings exist).`);
      }
      if (/play\.google\.com\/store\/apps\/details\?id=/i.test(serialized)) {
        errors.push(`[${relFile}] Unverified Play Store package ID detected in JSON-LD.`);
      }
    } catch (err) {
      errors.push(`[${relFile}] Invalid JSON-LD block #${i + 1}: ${err.message}`);
    }
  }

  // 9. Internal links & local asset existence + build crawl graph
  const outLinks = new Set();
  for (const refMatch of html.matchAll(/<(a|img)\b[^>]*?\b(href|src)="(\/[^"#?]*)"/gi)) {
    const tagName = refMatch[1].toLowerCase();
    const rawRef = refMatch[3];
    if (rawRef.startsWith('//')) continue;

    if (rawRef === '/') {
      if (tagName === 'a') outLinks.add('/');
      continue;
    }

    const clean = rawRef.replace(/\/$/, '');
    const targetPath = path.join(distDir, clean);
    const existsDirect = fs.existsSync(targetPath);
    const existsIndex = fs.existsSync(path.join(targetPath, 'index.html'));
    if (!existsDirect && !existsIndex) {
      errors.push(`[${relFile}] Broken internal ${tagName} reference: ${rawRef}`);
      continue;
    }

    if (tagName === 'a') {
      const resolvedFile = routeToFile(rawRef);
      if (resolvedFile && resolvedFile.endsWith('.html') && resolvedFile !== '404.html') {
        if (!rawRef.endsWith('/')) {
          warnings.push(`[${relFile}] Internal link missing trailing slash: ${rawRef}`);
        }
        outLinks.add(fileToRoute(resolvedFile));
      }
    }
  }
  linkGraph.set(route, [...outLinks]);
}

// 10. Check for sitemap entries with no matching indexable HTML file
for (const url of sitemapUrls) {
  if (!indexableCanonicals.has(url)) {
    errors.push(`Sitemap URL has no matching indexable HTML page: ${url}`);
  }
}

// 11. Orphan page & crawl depth check via BFS from /
const depth = new Map([['/'.toString(), 0]]);
const queue = ['/'];
while (queue.length > 0) {
  const current = queue.shift();
  const curDepth = depth.get(current);
  for (const next of linkGraph.get(current) || []) {
    if (!depth.has(next)) {
      depth.set(next, curDepth + 1);
      queue.push(next);
    }
  }
}

const maxDepthObserved = Math.max(0, ...depth.values());
for (const relFile of indexableFiles) {
  const route = fileToRoute(relFile);
  if (!depth.has(route)) {
    errors.push(`[${relFile}] Orphan page — unreachable from "/" via internal links.`);
  } else if (depth.get(route) > 3) {
    warnings.push(`[${relFile}] Click depth from "/" is ${depth.get(route)} (> 3).`);
  }
}

console.log('=== CRAWL DEPTH SUMMARY ===');
for (const relFile of indexableFiles) {
  const route = fileToRoute(relFile);
  const d = depth.get(route);
  const titleLen = [...titles.entries()].find(([, f]) => f === relFile)?.[0].length ?? 0;
  console.log(`  depth=${d ?? 'UNREACHABLE'}  title=${titleLen}ch  ${route}`);
}

if (warnings.length > 0) {
  console.log(`\n=== WARNINGS (${warnings.length}) ===`);
  for (const w of warnings) console.log(`  WARN  ${w}`);
}

if (errors.length > 0) {
  console.log(`\n=== ERRORS (${errors.length}) ===`);
  for (const e of errors) console.log(`  FAIL  ${e}`);
  process.exit(1);
}

console.log(
  `\nPASS: ${indexableFiles.length} indexable routes, ${sitemapUrls.size} sitemap URLs, ` +
    `0 broken links, 0 orphan pages (max click depth: ${maxDepthObserved}), ${warnings.length} warnings.`
);
