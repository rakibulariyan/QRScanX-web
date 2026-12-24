# Architecture & Product Decisions — QR ScanX Pro Website

## ADR-001: Pure Static Site Generation (`output: 'static'`)
- **Context:** Website deploys exclusively to Hostinger shared hosting with no persistent Node.js server, backend, or database.
- **Decision:** Configure Astro with `output: 'static'`, generating all HTML, CSS, JS, and assets into `dist/`. Zero SSR, zero API routes, zero server middleware.

## ADR-002: Selective React Islands Only
- **Context:** Keep bundle weight tiny and Core Web Vitals high.
- **Decision:** Use static `.astro` components for layout, SEO, header, footer, FAQ, and marketing sections. Mount React 19 strictly for interactive client tools (e.g., `HomeQrGenerator.tsx`). Keep theme toggling and mobile menu in minimal inline vanilla JS.

## ADR-003: Self-Hosted Variable Fonts (`@fontsource-variable/*`)
- **Context:** Eliminate external Google Fonts network requests for stronger privacy, CSP tightness, and faster rendering with minimal layout shift.
- **Decision:** Bundle `Outfit Variable` and `Inter Variable` directly from npm packages.

## ADR-004: Honest Pre-Launch Play Store & AdMob Config
- **Context:** As of Phase 1, the companion Android app release audit is pending final production AdMob IDs, UMP consent, physical device testing, and Play Store publishing.
- **Decision:** Centralize `PUBLIC_PLAY_STORE_URL` and `PUBLIC_ANDROID_PACKAGE_ID` in `src/config/site.ts` (empty until confirmed published). Keep `public/app-ads.txt` as an explicit unconfigured placeholder without inventing any publisher ID. Never display fake ratings, downloads, reviews, or prices.

## ADR-005: Defer Barcode & Scanner Libraries Until Phases 2 & 3
- **Context:** Follow strict phased scope and avoid unnecessary dependencies in Phase 1.
- **Decision:** Install only `qrcode` in Phase 1. Add `jsbarcode` in Phase 2 and lazy-loaded `@zxing/browser` in Phase 3.

## ADR-006: Zero Broken Internal Links During Phased Rollout
- **Context:** Phase 1 builds only the homepage and custom 404 page; dedicated tool/legal routes arrive in Phases 2–4.
- **Decision:** Do not link navigation items to nonexistent 404 pages during Phase 1. Route active items to `#qr-generator`, `#tools`, and `#download-app` on `/` and label future routes cleanly as coming in upcoming phases inside the tools grid and footer.
