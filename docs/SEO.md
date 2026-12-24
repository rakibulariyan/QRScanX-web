# SEO Architecture & Maintenance Guide — QR ScanX Pro

**Domain:** `https://qrscanx.barakwebsoft.com`  
**Brand:** QR ScanX Pro  
**Developer:** Barak Websoft (`https://barakwebsoft.com/`)  
**Founder:** Rakibul Ariyan  
**Last Updated:** 2026-12-25

## 1. Technical SEO Foundations

- **Static SSG Delivery:** Built with Astro 7 (`output: 'static'`) so every page serves complete, crawlable HTML with zero client-side rendering dependency for primary content.
- **Canonical URLs & Trailing Slashes:** `astro.config.mjs` enforces `trailingSlash: 'always'`, matching canonical `<link rel="canonical">`, sitemap URLs, and internal links.
- **Sitemap & Robots:**
  - `@astrojs/sitemap` automatically generates `dist/sitemap-index.xml` and `dist/sitemap-0.xml` (20 indexable routes; `404.html` excluded).
  - `public/robots.txt` references the sitemap index cleanly.
  - `404.html` sets `<meta name="robots" content="noindex, nofollow" />`.
- **Metadata Component (`src/components/SEOHead.astro`):**
  - Explicit `robots` directive (`index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1` for public routes).
  - Unique `<title>` and `<meta name="description">` per route.
  - Open Graph (`og:type`, `og:locale="en_US"`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image`, `og:image:width`, `og:image:height`, `og:image:alt`, plus `article:published_time` and `article:modified_time` on `/guides/*`).
  - Twitter/X card (`summary_large_image` + `twitter:image:alt`).
  - Optional `PUBLIC_GSC_VERIFICATION` env var for Google Search Console HTML tag verification.

## 2. Connected Entity Graph (`src/lib/seo.ts`)

All 20 public routes emit valid JSON-LD using stable `@id` identifiers inside a `@graph`:

| Entity | `@id` | Type | Key Properties |
| --- | --- | --- | --- |
| Organization | `https://qrscanx.barakwebsoft.com/#organization` | `Organization` | Barak Websoft, `https://barakwebsoft.com/`, `connect@barakwebsoft.com`, logo, `founder` ref |
| Founder | `https://qrscanx.barakwebsoft.com/#founder` | `Person` | Rakibul Ariyan, `/about/`, photo, `worksFor` ref |
| WebSite | `https://qrscanx.barakwebsoft.com/#website` | `WebSite` | QR ScanX Pro, `https://qrscanx.barakwebsoft.com/`, `publisher` ref |
| Android App | `https://qrscanx.barakwebsoft.com/#android-app` | `SoftwareApplication` | `UtilitiesApplication`, Android 10+ (API 29+), conditional `downloadUrl` only when `PUBLIC_PLAY_STORE_URL` is configured |
| Web Tools | `<canonical>#webapp` | `WebApplication` | Distinct per tool page (not duplicated on homepage/QR generator) |
| Guides | `<canonical>#article` | `["Article", "TechArticle"]` | `headline`, `description`, `datePublished`, `dateModified`, `author` (`#founder`), `publisher` (`#organization`), `image`, `mainEntityOfPage` |
| Legal/Support/Hub | `<canonical>#webpage` / `#collection` | `WebPage` / `CollectionPage` | Connected to `#website` and `#organization` |
| Navigation | inline `Breadcrumbs.astro` | `BreadcrumbList` | On all inner routes |

## 3. Compliance with Current Google Search Central Rules (2026)

- **`FAQPage` rich results retired May 7, 2026:** Google removed `FAQPage` rich-result display (and Rich Results Test / Search Console reporting). Existing valid `FAQPage` JSON-LD remains only where it matches visible on-page Q&A text; do **not** expect FAQ rich snippets.
- **`Article` / `TechArticle`:** Google's Article guidelines recognize `Article`, `NewsArticle`, and `BlogPosting`; emitting `["Article", "TechArticle"]` preserves semantic precision while remaining eligible as an `Article`.
- **No fabricated trust signals:** Zero `aggregateRating`, `ratingValue`, `reviewCount`, fake Play Store package IDs, or fake download numbers.
- **No special AI Overviews schema:** Google confirms clear, helpful, well-structured HTML suffices; no special markup is required.
- **No Indexing API misuse:** Submit updates via `sitemap-index.xml` in Search Console and Bing Webmaster Tools. Do not use Google's Indexing API (restricted to JobPosting / BroadcastEvent).

## 4. Content Hub Architecture (`/guides/`)

Guides are managed via Astro Content Collections (`src/content.config.ts` + `src/content/guides/*.md`):
- Hub page: `/guides/` (linked from Footer Company column and homepage).
- Articles: 5 original guides covering screenshot scanning, Wi-Fi QR creation, UPI QR with amount, static vs dynamic QR codes, and Code 128 vs EAN-13 barcodes.
- Every guide links to its matching interactive tool, author profile (`/about/`), and 2 related guides.
- Maximum crawl depth from `/` across the entire site is **2 clicks**.

## 5. Automated SEO Verification Gate

- Run `npm run seo:audit` (`scripts/seo-audit.mjs`) after `npm run build`.
- `npm run verify` runs: `astro check` → `npm test` → `astro build` → `npm run seo:audit`.
- `npm run deploy` runs `npm run verify` and `node tests/verify-dist.mjs` before pushing to the `deploy` branch, so critical SEO regressions block deployment.

## 6. Post-Launch Search Console & Bing Setup (Manual Owner Steps)

1. Deploy latest `main` build (`npm run deploy` locally, then `git pull origin deploy` over SSH on Hostinger).
2. Verify domain property `qrscanx.barakwebsoft.com` in **Google Search Console** (DNS TXT preferred; or set `PUBLIC_GSC_VERIFICATION` and rebuild).
3. Submit `https://qrscanx.barakwebsoft.com/sitemap-index.xml` in Google Search Console and **Bing Webmaster Tools**.
4. Use URL Inspection to confirm canonicalization (`https://qrscanx.barakwebsoft.com/...`), mobile rendering, and index status for `/`, `/qr-generator/`, `/wifi-qr-generator/`, `/upi-qr-generator/`, `/barcode-generator/`, `/qr-scanner/`, and `/guides/`.
5. Monitor GSC Search Performance (impressions, clicks, CTR, queries) — currently `NOT VERIFIED` until post-launch data accrues.
