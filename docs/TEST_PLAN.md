# Test Plan — QR ScanX Pro Website

## Phase 1 Verification Scope

1. **Unit Tests (`npm test` via Node test runner):**
   - Website URL normalization and strict `http:`/`https:` scheme validation
   - Plain text formatting and empty validation
   - Wi-Fi QR escaping (`\`, `;`, `,`, `:`, `"`) and hidden flag formatting
   - vCard 3.0 payload generation and escaping
   - Email (`mailto:`), Phone (`tel:`), and SMS (`smsto:`) encoding
   - UPI payment URI formatting (`upi://pay?pa=...`) and VPA/amount validation
   - Color contrast ratio helper (warns when foreground/background contrast is too low for reliable scanning)
2. **Type & Astro Check (`npm run check`):**
   - Zero TypeScript or Astro template errors across `src/`
3. **Production Static Build (`npm run build`):**
   - Builds cleanly into `dist/` with `output: 'static'`
   - Verifies `dist/index.html`, `dist/404.html`, `dist/sitemap-index.xml`, `dist/robots.txt`, `dist/app-ads.txt`, `dist/.htaccess`, brand images, and self-hosted fonts exist
   - Verifies no broken internal `<a href>` references inside `dist/index.html`
   - Verifies SEO `<title>`, meta description, canonical URL, Open Graph metadata, and valid JSON-LD
4. **QR Round-Trip & Runtime Verification:**
   - Programmatic round-trip test using `qrcode` matrix/SVG generation across all 8 payload types to confirm valid scannable encoding without throwing errors
   - Manual / browser checks to verify after build: Light/Dark/System theme toggle, mobile drawer, PNG/SVG downloads, copy, reset, invalid inputs, responsive layout (mobile/tablet/desktop)

## Automated SEO & Performance Audits (Added Post-Phase 4)
- `npm run seo:audit` (`scripts/seo-audit.mjs`): validates unique `<title>` & `<meta name="description">`, exact canonical trailing-slash URLs, sitemap parity, `robots` directives (`404.html` = `noindex`), single `<h1>`, `<img>` `alt`/`width`/`height`, valid JSON-LD (zero fake ratings/unverified Play Store IDs), zero broken internal links/assets, and zero orphan pages (BFS click depth from `/`). Integrated into `npm run verify` so critical failures block `npm run deploy`.
- `npm run performance:audit` (`scripts/performance-audit.mjs`): reports raw JS/CSS/WOFF2/image sizes, confirms `HomeQrGenerator` uses `client:visible` on `/`, verifies ZXing (`esm.*.js`) is never referenced on non-scanner HTML pages, and verifies `.htaccess` compression & caching rules.

## Subsequent / Manual Verification Items
- Camera permission grant/deny, live decoding, image upload decoding, track cleanup on stop/navigation, HTTPS enforcement.
- Cross-browser check, Lighthouse / Core Web Vitals (`NOT VERIFIED` by static scripts), Privacy Policy accuracy review, live Play Store link & `app-ads.txt` verification.
- Visual review of `/guides/` hub and `/guides/*` articles in Light, Dark, and System themes across mobile, tablet, and desktop viewports.
