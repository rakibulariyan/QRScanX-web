# Architecture — QR ScanX Pro Website

## Stack

- **Framework:** Astro 7 (`output: 'static'`, pure HTML/CSS/JS output in `dist/`)
- **Language:** TypeScript (strict config via Astro)
- **Styling:** Tailwind CSS v4 via `@tailwindcss/vite` + CSS custom property design tokens
- **Interactivity:** Selective React 19 islands (`client:load` / `client:visible` only for tool UIs)
- **Icons:** `lucide-react` (used inside React islands) and lightweight inline SVGs for static Astro components
- **Fonts:** Self-hosted `@fontsource-variable/outfit` & `@fontsource-variable/inter` (no third-party font CDN requests)
- **QR Engine (Phase 1):** `qrcode` (local canvas/SVG rendering inside browser)
- **Planned Phase 2 Library:** `jsbarcode` (deferred until Phase 2)
- **Planned Phase 3 Library:** `@zxing/browser` (lazy-loaded on scanner pages only)
- **SEO & Sitemap:** `@astrojs/sitemap` + `SEOHead.astro`
- **Hosting:** Hostinger shared hosting (Apache + `.htaccess`, zero Node.js runtime)

## Static-First Principle

- Every public URL builds into static HTML inside `dist/`.
- Zero SSR, zero server actions, zero API routes, zero middleware.
- Zero external API calls for QR or barcode processing.
- Direct navigation and browser refresh on any route work natively via static directory `index.html` files and Apache `.htaccess` rules.

## Directory Structure

```text
qrscanx/
├── public/
│   ├── .htaccess              # Hostinger Apache HTTPS, CSP, security headers, 404, caching
│   ├── app-ads.txt            # Authorized seller file (placeholder until AdMob ID verified)
│   ├── favicon.svg            # Crisp brand vector favicon
│   ├── robots.txt             # Search engine crawl guidance + sitemap URL
│   └── images/
│       ├── brand/             # App icon PNG & vector logo SVG from Android repo
│       └── app-previews/      # UI preview mockups (replace with real captures pre-launch)
├── src/
│   ├── config/
│   │   └── site.ts            # Centralized brand, domain, nav, Play Store URL, FAQ, tools data
│   ├── lib/
│   │   └── qr.ts              # Pure TypeScript QR payload formatters, validators & safety helpers
│   ├── styles/
│   │   └── global.css         # Design tokens (Dark/Light/System), Tailwind v4 theme, utilities
│   ├── layouts/
│   │   └── BaseLayout.astro   # HTML shell, theme bootstrap script, SEOHead, Header, Footer
│   ├── components/
│   │   ├── SEOHead.astro
│   │   ├── BrandLogo.astro
│   │   ├── Header.astro
│   │   ├── Footer.astro
│   │   ├── ThemeToggle.astro
│   │   ├── PlayStoreBadge.astro
│   │   └── HomeQrGenerator.tsx  # Interactive React island for 8-type local QR studio
│   └── pages/
│       ├── index.astro        # Homepage (all 10 sections)
│       └── 404.astro          # Custom 404 error page
├── tests/
│   └── qr.test.mjs            # Node unit tests for QR payload encoding and validation
├── docs/                      # Architecture, design, security, deployment & test docs
├── astro.config.mjs
├── tsconfig.json
└── package.json
```

## Centralized Configuration

`src/config/site.ts` is the single source of truth for:
- Production domain (`https://qrscanx.barakwebsoft.com`)
- Play Store URL (`PUBLIC_PLAY_STORE_URL` env var — empty until officially live)
- Android package ID (`PUBLIC_ANDROID_PACKAGE_ID` env var — empty until confirmed published)
- Navigation structure and roadmap statuses
- Verified Android app capabilities (sourced from `QRScanXPro` repository)
