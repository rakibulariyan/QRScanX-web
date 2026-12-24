# TASKS.md — Ordered Development Plan

Status legend: `[ ]` Pending | `[~]` In Progress | `[x]` Verified Complete

## Phase 1 — Foundation, Architecture, Design System & Homepage
- [x] Inspect empty workspace and companion Android project identity/assets
- [x] Verify latest compatible npm package versions
- [x] Create documentation suite (`AGENTS.md`, `RULES.md`, `TASKS.md`, `README.md`, `docs/*`, `memory.md`)
- [x] Configure Astro 7 static build (`output: 'static'`), Tailwind v4, React 19 integration, sitemap, TypeScript, and Hostinger `.htaccess`
- [x] Copy verified app logo icon and create exact brand vector SVG (`favicon.svg` + `qrscanx-logo.svg`)
- [x] Implement semantic design tokens with Light / Dark / System theme support
- [x] Build `BaseLayout`, `SEOHead`, `Header`, `Footer`, `ThemeToggle`, `BrandLogo`, and `PlayStoreBadge`
- [x] Build functional homepage QR Code Generator (`HomeQrGenerator.tsx`) covering 8 types with local PNG/SVG export, colors, size, ECC, copy, reset, validation, contrast warning, and UPI notice
- [x] Build all 10 homepage sections and custom `404.astro`
- [x] Add unit tests (`tests/qr.test.mjs`) and dist artifact verifier (`tests/verify-dist.mjs`)
- [x] Run `npm run check`, `npm test`, `npm run build`, and `node tests/verify-dist.mjs`

## Phase 2 — Dedicated Generators
- [x] Install `jsbarcode@^3.12.3`
- [x] Build `src/lib/barcode.ts` (8 formats, GS1 Mod-10 check-digit math, validation)
- [x] Extend `HomeQrGenerator.tsx` with `initialType` and `lockedType` props
- [x] Build `BarcodeGenerator.tsx` (live SVG preview, bar width/height/margin, display text, colors, contrast warning, PNG/SVG export, copy, reset, GS1 disclaimer)
- [x] Build `Breadcrumbs.astro` with `BreadcrumbList` JSON-LD
- [x] Build `/qr-generator`, `/wifi-qr-generator`, `/upi-qr-generator`, `/vcard-qr-generator`, and `/barcode-generator`
- [x] Update header navigation, tools grid, and footer links
- [x] Add `tests/barcode.test.mjs` and expand `tests/verify-dist.mjs`
- [x] Run `npm run check`, `npm test`, `npm run build`, and `node tests/verify-dist.mjs`

## Phase 3 — Online Scanners
- [x] Install `@zxing/browser@^0.2.1` and `@zxing/library@^0.23.0`
- [x] Build `src/lib/scanResult.ts` (payload classifier, unsafe scheme blocking, hostname extraction, symbology labels)
- [x] Build `src/components/OnlineScanner.tsx` (lazy-loaded ZXing via dynamic `import()`, live camera + image upload, camera selection, teardown on stop/unmount/`pagehide`/`visibilitychange`, HTTPS/browser fallback, safe link confirmation)
- [x] Build `/qr-scanner` and `/barcode-scanner` with unique SEO, breadcrumbs, and JSON-LD
- [x] Wire header navigation, tools grid, and footer links
- [x] Add `tests/scanResult.test.mjs` and expand `tests/verify-dist.mjs` with lazy-load chunk audit
- [x] Run `npm run check`, `npm test`, `npm run build`, and `node tests/verify-dist.mjs`
- [ ] Manual device/browser check of camera permissions, live decoding, image upload decoding, and camera teardown

## Phase 4 — Product, Legal, SEO & Launch Hardening
- [x] `/app` — Android App showcase page (`SoftwareApplication` JSON-LD, verified features, WebP previews, permissions & monetization summary)
- [x] `/about`, `/support`, `/privacy-policy`, `/terms` (website vs Android app Privacy Policy aligned with `AndroidManifest.xml` & `RELEASE_AUDIT_REPORT.md`)
- [x] Generate social sharing OG image (`public/images/brand/og-image.png`, 1200x630 PNG) and update `SEOHead.astro`
- [x] Optimize app preview PNGs to WebP (`public/images/app-previews/*.webp`, 208.9 KB total) and remove bulky PNG originals
- [x] Sync Header, Footer, PlayStoreBadge, and `site.ts` navigation/asset links (no stale Phase badges)
- [x] Upgrade `tests/verify-dist.mjs` for all 13 public routes + `404.html` and run `npm run check`, `npm test`, `npm run build`, and `node tests/verify-dist.mjs`
- [ ] Populate verified Google Play Store URL (`PUBLIC_PLAY_STORE_URL`), `PUBLIC_ANDROID_PACKAGE_ID`, optional `PUBLIC_GSC_VERIFICATION`, and authorized `app-ads.txt` publisher ID (owner launch inputs; `supportEmail` now configured as `connect@barakwebsoft.com`)
- [ ] Replace Stitch UI design preview WebPs with live Android device screenshots
- [ ] Cross-browser, mobile viewport (360–1920px), accessibility, Light/Dark/System theme visual & screenshot verification, download, and Core Web Vitals manual QA
- [ ] Hostinger shared hosting deployment (`dist/` including hidden `.htaccess`) & live HTTPS/CSP check

## Post-Phase 4 Refinements
- [x] Four-column footer grid (`1.6fr 1.2fr 1fr 0.8fr`, tablet 2×2, mobile stacked)
- [x] Upgraded static `/about/` page with verified `barakwebsoft.com` link, Barak Websoft logo (`barak-websoft-logo.webp`), and founder photo (`rakibul-ariyan.webp`)
- [x] Premium Light Theme token refinement (`global.css`, `Header.astro`, `Footer.astro`, `index.astro`, `about/index.astro`, `app/index.astro`, `HomeQrGenerator.tsx`, `BarcodeGenerator.tsx`, `docs/DESIGN.md`) — approved dark theme preserved unchanged; preview WebPs switched from `loading="lazy"` to `loading="eager"` with explicit `width`/`height`
- [x] Production-ready `/privacy-policy/` page (19 numbered sections, 0 React islands, sticky desktop TOC + collapsible mobile `<details>` TOC, `@media print` styling, `Print Policy` button, `Back to Top`, `WebPage` + `BreadcrumbList` JSON-LD, Effective Date / Last Updated December 24, 2026) and `SITE.supportEmail` set to `connect@barakwebsoft.com` (also populates `/support/`) — grounded in direct Android & website privacy audits
- [x] Git branch-based Hostinger deployment configured (`gh-pages@^6.3.0`, `"deploy"` script in `package.json`, `.git` HTTP block rules in `public/.htaccess` + check in `tests/verify-dist.mjs`, complete SSH guide in `docs/DEPLOYMENT.md`)
- [x] Advanced Google SEO & Organic Growth Optimization (`docs/KEYWORD_STRATEGY.md`, `src/lib/seo.ts` `@id` graph across all 20 public routes, upgraded `SEOHead.astro`/`BaseLayout.astro`, `trailingSlash: 'always'`, homepage `client:visible` hydration deferral, `/guides/` hub + 5 original guides via Astro Content Collections, `scripts/seo-audit.mjs` + `scripts/performance-audit.mjs`, `docs/SEO.md`, `docs/PERFORMANCE.md`, `docs/SEO_AUDIT.md`) — verified `0` errors / `0` warnings; **not auto-deployed**
- [ ] Review & commit SEO changes, run manual `npm run deploy` + Hostinger SSH `git pull origin deploy` (includes `/contact/`, refined footer, and `/guides/`)
- [ ] Manual browser/print QA of `/privacy-policy/` and `/guides/`, live Lighthouse/CWV check, Search Console / Bing sitemap submission, and developer verification of Play Console Target Audience, Data Safety answers (including SDK-collected data & `AD_ID`), Hostinger log retention, AdMob production IDs, and Google UMP consent before release
