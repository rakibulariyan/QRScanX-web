# memory.md — QR ScanX Pro Website Agent Handoff

**Last updated:** 2026-12-24  
**Current phase:** Phase 4 Build Complete (Ready for Owner Launch Inputs, Manual Browser QA & Hostinger Deployment)  
**Target domain:** `https://qrscanx.barakwebsoft.com`  
**Hosting:** Hostinger shared hosting (`output: 'static'`, pure static files in `dist/`)

## 1. Verified Stack & Versions

- `astro`: `^7.5.3` (`output: 'static'`, zero SSR/API/middleware)
- `@astrojs/react`: `^7.1.11` (selective React 19 islands only)
- `@astrojs/sitemap`: `^3.7.8`
- `tailwindcss` / `@tailwindcss/vite`: `^4.3.5`
- `react` / `react-dom`: `^19.3.1`
- `lucide-react`: `^1.96.0`
- `qrcode`: `^1.5.4` (+ `@types/qrcode`)
- `jsbarcode`: `^3.12.3` (bundled types)
- `@zxing/browser`: `^0.2.1`, `@zxing/library`: `^0.23.0` (bundled types, dynamically imported only inside scanner actions)
- `@fontsource-variable/outfit`: `^5.3.1`, `@fontsource-variable/inter`: `^5.3.2`
- `typescript`: `^5.9.3`, `@astrojs/check`: `^0.9.12`

## 2. Phase 4 Additions & Updates

- Added static pages:
  - `src/pages/app/index.astro` (`/app/`, `SoftwareApplication` JSON-LD, verified features, WebP previews, permissions & monetization summary)
  - `src/pages/about/index.astro` (`/about/`)
  - `src/pages/support/index.astro` (`/support/`, conditionally renders `SITE.supportEmail` without inventing an address)
  - `src/pages/privacy-policy/index.astro` (`/privacy-policy/`, distinguishes website vs Android app; discloses AdMob, `AD_ID`, Play Billing, Room, Photo Picker, `CAMERA`, and temporary Hostinger server logs based on `AndroidManifest.xml` & `docs/RELEASE_AUDIT_REPORT.md`)
  - `src/pages/terms/index.astro` (`/terms/`, UPI/GS1/test-before-printing disclaimers, Play Billing & 24h rewarded pass terms)
- Assets generated & optimized:
  - `public/images/brand/og-image.png`: 1200×630 PNG (`143,749` bytes / `140.4 KB`)
  - Converted app previews to WebP and removed PNG originals (`213,902` bytes / `208.9 KB` total):
    - `barcode-studio.webp` (`59,484` bytes / `58.1 KB`)
    - `home-dashboard.webp` (`62,234` bytes / `60.8 KB`)
    - `live-scanner.webp` (`30,898` bytes / `30.2 KB`)
    - `qr-studio.webp` (`61,286` bytes / `59.8 KB`)
- Post-Phase 4 refinements:
  - Four-column CSS Grid footer (`1.6fr 1.2fr 1fr 0.8fr`, tablet 2×2, mobile stacked) in `src/components/Footer.astro`.
  - Upgraded static `/about/` page with verified `developerUrl: 'https://barakwebsoft.com/'`, optimized `public/images/brand/barak-websoft-logo.webp` (`11,694` bytes, 256×256 WebP), and `public/images/brand/rakibul-ariyan.webp` (`20,098` bytes, 512×512 WebP; renamed from typo `rakibul-araiyan.webp`).
  - Refined Light Theme semantic tokens (dark theme preserved unchanged, `.nav-link-active` adjusted to `var(--primary-hover)` for WCAG AA+ contrast, preview WebPs switched to `loading="eager"` with explicit `width`/`height`, `docs/DESIGN.md` updated).
  - Replaced `src/pages/privacy-policy/index.astro` with an audit-verified **19-section** static HTML Privacy Policy (`0` React islands, `76,026` bytes, Effective/Last Updated **December 24, 2026**, exact SEO title/description, `WebPage` + `BreadcrumbList` JSON-LD, sticky desktop TOC, collapsible mobile `<details>` TOC, `Print Policy` button, `@media print` CSS in `src/styles/global.css`, anchor links on sections `01`–`19`, `Back to Top`).
  - Configured `supportEmail: 'connect@barakwebsoft.com'` in `src/config/site.ts` (also populates `/support/`).
  - Configured simple Git branch-based Hostinger deployment (`main` = source, `deploy` = compiled `dist/` only): installed `gh-pages@^6.3.0` as devDependency, added `"deploy": "npm run verify && node tests/verify-dist.mjs && gh-pages -d dist -b deploy --dotfiles"` to `package.json`, added Apache/LiteSpeed `.git` HTTP protection (`RewriteRule (^|/)\.git(/|$) - [F,L,NC]` + `RedirectMatch 404 /\.git(/|$)`) in `public/.htaccess` with assertion in `tests/verify-dist.mjs`, kept `dist/` in `.gitignore`, and rewrote `docs/DEPLOYMENT.md` for SSH fast-forward `git pull origin deploy`.
- Updated: `src/components/SEOHead.astro`, `src/config/site.ts`, `src/components/Footer.astro`, `src/components/Header.astro`, `src/components/PlayStoreBadge.astro`, `src/styles/global.css`, `src/pages/privacy-policy/index.astro`, `public/.htaccess`, `package.json`, `package-lock.json`, `docs/DEPLOYMENT.md`, `tests/verify-dist.mjs`, `TASKS.md`, `memory.md`

## 3. Verification Results (Observed)

- `npm run check`: **exit 0** — **0 errors, 0 warnings, 0 hints** (35 files)
- `npm test`: **exit 0** — **18/18 passed, 0 failed** (`duration_ms 1102.4829`; 5 scanResult, 5 barcode, 8 QR tests)
- `npm run build`: **exit 0** — `output: "static"`, **14 page(s) built in 6.83s** (`404.html` + 13 public routes) + `sitemap-index.xml` / `sitemap-0.xml`
- `dist/sitemap-0.xml`: verified all **13 public URLs** included, `/404.html` excluded
- `node tests/verify-dist.mjs`: **exit 0** — **ALL FINAL PHASE 4 DIST CHECKS PASSED** — all **29 required files** present, unique SEO + valid local refs across all 13 public routes, Privacy Policy discloses `AdMob`, `AD_ID`, and `Play Billing`, `OnlineScanner` chunk (`19.5 KB`) uses dynamic `import()` for ZXing, no invented AdMob publisher ID in `app-ads.txt`, `404.html` marked `noindex` and excluded from sitemap
- `audit-privacy.mjs` (scratch audit of `dist/privacy-policy/index.html`): **exit 0** — exact `TITLE`/`CANONICAL`, `H1_COUNT: 1`, `H2_COUNT: 19`, `ASTRO_ISLANDS: 0`, `SIZE_BYTES: 76026`, `MISSING_SECTION_IDS: []`, `MISSING_TOC_LINKS: []`, `HAS_BACK_TO_TOP: true`, `HAS_PRINT_CSS: true`, `PRIVACY_EMAIL_OK: true`, `SUPPORT_EMAIL_OK: true`, `BAD_EXT_LINKS: 0`, `NO_PLACEHOLDERS: true`, `NO_ABSOLUTE_CLAIMS: true`

## 4. Owner Launch & Release Prerequisites

- Populate `PUBLIC_PLAY_STORE_URL`, `PUBLIC_ANDROID_PACKAGE_ID`, and optional `PUBLIC_GSC_VERIFICATION` before final rebuild once the Android app is live on Google Play (`supportEmail` is already set to `connect@barakwebsoft.com`).
- Replace comment placeholder in `public/app-ads.txt` with real authorized AdMob seller line.
- Android release blockers flagged during Privacy Policy audit:
  - Replace AdMob sample test App ID (`ca-app-pub-3940256099942544~3347511713`) and sample unit IDs with production IDs.
  - Integrate Google UMP (`user-messaging-platform`) consent flow before release (not currently integrated; Privacy Policy does not falsely claim it is).
  - Review `play-services-ads` version (`23.6.0` vs latest `25.6.0` noted in `RELEASE_AUDIT_REPORT.md`).
  - Confirm Play Console **Target Audience**, **Data Safety** answers (declare SDK-collected/shared data from AdMob & Play Billing + `AD_ID` usage despite first-party `"Zero telemetry"` UI string), and whether Android Auto Backup (`allowBackup="true"`) should continue backing up `qr_scanx_pro.db`.
  - Confirm Hostinger HTTP access log retention duration and note Android `Type.kt` fetches `Outfit`/`Inter` via Google Fonts Provider (`androidx.compose.ui:ui-text-google-fonts`).
  - No backend purchase verification, stale signed AAB, and no real-device release test (`RELEASE_AUDIT_REPORT.md`).
- Replace Stitch UI design preview WebPs (`public/images/app-previews/*.webp`) with live Android device screenshots.
- Complete manual browser/device QA: Light/Dark/System theme toggle, `/privacy-policy/` visual & print layout, mobile menu, QR/barcode PNG & SVG exports, live HTTPS camera permissions/decoding/switching/teardown, responsive viewports, and Core Web Vitals.
- Note: Git repo is initialized and pushed to `origin/main` (HEAD `6260b21` prior to uncommitted SEO optimization changes); live Hostinger `origin/deploy` is still on `43ef405` (does not yet include `/contact/`, refined footer, or `/guides/`).

## 5. SEO & Organic Growth Optimization Pass (2026-12-25)

- Implemented across uncommitted working tree on `main`:
  - `docs/KEYWORD_STRATEGY.md`, `docs/SEO.md`, `docs/PERFORMANCE.md`, `docs/SEO_AUDIT.md`, updated `docs/TEST_PLAN.md`, `TASKS.md`, `memory.md`.
  - `src/lib/seo.ts`: centralized `@id` entity graph (`#organization`, `#website`, `#founder`, `#android-app`) applied across all 20 public routes.
  - `src/components/SEOHead.astro` & `src/layouts/BaseLayout.astro`: added `robots`, `og:locale`, `og:type`, `og:image:alt`, `article:published_time`/`modified_time`, `twitter:image:alt`.
  - `astro.config.mjs`: enforced `trailingSlash: 'always'`.
  - `src/pages/index.astro`: tightened description, updated `<h1>` to `"Free QR Code & Barcode Tools"`, differentiated `WebApplication`, deferred `<HomeQrGenerator client:visible />`, added compact Guides link card.
  - `src/pages/app/index.astro`: tightened description, updated title and `@graph`.
  - All 7 tool pages (`qr-generator`, `barcode-generator`, `qr-scanner`, `barcode-scanner`, `wifi-qr-generator`, `upi-qr-generator`, `vcard-qr-generator`): distinct intent titles/descriptions, `@graph` JSON-LD, contextual links to sibling tools & guides.
  - `src/pages/privacy-policy/index.astro`, `src/pages/terms/index.astro`, `src/pages/support/index.astro`: unified onto `@graph` JSON-LD.
  - `src/content.config.ts` + 5 guides in `src/content/guides/*.md` + `src/pages/guides/index.astro` + `src/pages/guides/[slug].astro` + `.guide-prose` in `src/styles/global.css` + Footer Company link to `/guides/`.
  - `scripts/seo-audit.mjs` + `scripts/performance-audit.mjs` + `package.json` scripts (`seo:audit` added to `verify` gate) + `tests/verify-dist.mjs` expanded to 20 public routes (`36` required files).
- Observed verification: `npm run check` (`42` files, `0` errors / `0` warnings / `0` hints), `npm test` (`18/18` pass), `npm run build` (`21` pages), `npm run seo:audit` (`20` routes, `20` sitemap URLs, `0` broken links, `0` orphans, max depth `2`, `0` warnings), `node tests/verify-dist.mjs` (`36/36` files pass), `npm run performance:audit` (`client:visible` verified on `/`, zero ZXing refs on non-scanner routes).
- Live Lighthouse / CWV / GSC / CrUX metrics remain `NOT VERIFIED`.

## 6. Next Exact Action

Review & commit the SEO changes on `main`, visually inspect `/guides/` and updated pages in Light/Dark themes, then manually run `npm run deploy` locally and `git pull origin deploy` via SSH on Hostinger (`/home/u337936776/domains/barakwebsoft.com/public_html/qrscanx`). Submit `sitemap-index.xml` to Google Search Console and Bing Webmaster Tools.
