# Performance Audit & Asset Inventory — QR ScanX Pro

**Last Measured:** 2026-12-25 (`npm run performance:audit` on production `dist/`)  
**Scope:** Static bundle sizes, code-splitting, island hydration, font/image assets, and `.htaccess` caching/compression.

> **Verification Boundary:** Live browser Core Web Vitals (**LCP**, **INP**, **CLS**) and **Lighthouse** scores require a real browser or CrUX field run against the live host and are **NOT VERIFIED** by the static script.

## 1. Optimization Implemented in This Pass

- **Homepage island hydration deferred (`client:load` → `client:visible`):** `HomeQrGenerator` sits below the hero fold on `/`. Switching to `client:visible` defers loading `client.BDMd5oxE.js` (`206.8 KB` raw) and `HomeQrGenerator.BTNBxJq1.js` (`43.6 KB` raw) until the user scrolls near the generator.
- **Lazy ZXing isolation verified:** The heavy `@zxing/browser` / `@zxing/library` chunk (`esm.DOXY1e5s.js`, `442.6 KB` raw) is loaded only via dynamic `import()` inside `OnlineScanner.DtSus8hK.js` (`19.5 KB` raw) when the user interacts with a scanner route—never referenced on homepage, generator, guide, app, or legal pages.
- **Pure static editorial & product routes:** `/guides/`, `/guides/*`, `/app/`, `/about/`, `/contact/`, `/support/`, `/privacy-policy/`, and `/terms/` ship **zero React islands**.
- **Explicit image dimensions & WebP assets:** App preview WebPs and brand assets carry explicit `width` and `height` attributes to prevent CLS.
- **Hostinger `.htaccess` verified:** Compression (`mod_deflate`) and cache headers (`mod_expires` / `Cache-Control`) are both present in `dist/.htaccess`.

## 2. Measured Production Asset Sizes (`dist/`)

### JavaScript Bundles (9 files, `836.8 KB` raw total — lazy-loaded per route)

| File | Raw Size | Loading Behavior |
| --- | ---: | --- |
| `_astro/esm.DOXY1e5s.js` | `442.6 KB` | Dynamic `import()` on scanner interaction only |
| `_astro/client.BDMd5oxE.js` | `206.8 KB` | React 19 runtime; only on interactive island routes (`client:visible` on `/`) |
| `_astro/BarcodeGenerator.zgzcyNrx.js` | `79.6 KB` | `/barcode-generator/` only |
| `_astro/HomeQrGenerator.BTNBxJq1.js` | `43.6 KB` | QR generator routes (`client:visible` on `/`) |
| `_astro/esm.Cw1w5_ts.js` | `26.2 KB` | Shared barcode/QR helper chunk |
| `_astro/OnlineScanner.DtSus8hK.js` | `19.5 KB` | `/qr-scanner/` and `/barcode-scanner/` only |
| `_astro/react.CD5skNM7.js` | `8.2 KB` | Shared React helper |
| `_astro/qr.Bw-ryr9d.js` | `5.7 KB` | QR payload builder |
| `_astro/jsx-runtime.BPwVBm-7.js` | `4.6 KB` | React JSX runtime |

### CSS Bundles (1 file, `48.7 KB` raw total)

| File | Raw Size | Notes |
| --- | ---: | --- |
| `_astro/BaseLayout.xhff9phb.css` | `48.7 KB` | Increased from `44.6 KB` (+4.1 KB raw) after adding `.guide-prose` & guide page utilities |

### Self-Hosted WOFF2 Fonts (9 files, `259.7 KB` total)

- Largest subsets: `inter-latin-ext` (`83.2 KB`), `inter-latin` (`47.2 KB`), `outfit-latin` (`31.5 KB`), `outfit-latin-ext` (`14.5 KB`).
- Remaining subsets (`cyrillic-ext`, `greek`, `cyrillic`, `greek-ext`, `vietnamese`) are downloaded by browsers only when matching Unicode ranges appear.

### Images (9 files, `410.8 KB` total; zero images over `250 KB`)

| File | Size |
| --- | ---: |
| `images/brand/og-image.png` | `140.4 KB` |
| `images/app-previews/home-dashboard.webp` | `60.8 KB` |
| `images/app-previews/qr-studio.webp` | `59.8 KB` |
| `images/app-previews/barcode-studio.webp` | `58.1 KB` |
| `images/app-previews/live-scanner.webp` | `30.2 KB` |
| `images/brand/app-icon.png` | `27.9 KB` |
| `images/brand/rakibul-ariyan.webp` | `19.6 KB` |
| `images/brand/barak-websoft-logo.webp` | `11.4 KB` |
| `images/brand/qrscanx-logo.svg` | `2.6 KB` |

## 3. Route HTML Sizes & Island Hydration

| Route | HTML Size | Islands |
| --- | ---: | --- |
| `index.html` | `72.8 KB` | `HomeQrGenerator` (`client:visible`) |
| `qr-generator/index.html` | `44.9 KB` | `client:load` |
| `barcode-generator/index.html` | `45.3 KB` | `client:load` |
| `upi-qr-generator/index.html` | `40.2 KB` | `client:load` |
| `vcard-qr-generator/index.html` | `39.8 KB` | `client:load` |
| `wifi-qr-generator/index.html` | `39.3 KB` | `client:load` |
| `qr-scanner/index.html` | `38.0 KB` | `client:load` |
| `barcode-scanner/index.html` | `37.9 KB` | `client:load` |
| `app/index.html` | `32.1 KB` | None (pure static HTML) |
| `guides/index.html` | `31.0 KB` | None (pure static HTML) |

## 4. Core Web Vitals & Field Data Status

| Metric | Status |
| --- | --- |
| Lighthouse Performance / SEO / Accessibility / Best Practices | `NOT VERIFIED` (requires browser/PageSpeed Insights run on live URL) |
| LCP (Largest Contentful Paint) | `NOT VERIFIED` |
| INP (Interaction to Next Paint) | `NOT VERIFIED` |
| CLS (Cumulative Layout Shift) | `NOT VERIFIED` |
| CrUX / GSC Core Web Vitals | `NOT VERIFIED` |

## 5. Re-Running the Audit

```bash
npm run build
npm run performance:audit
```
