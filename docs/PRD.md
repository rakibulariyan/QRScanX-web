# PRD — QR ScanX Pro Website

## Product Objective

Build a fast, privacy-first, static utility website at `https://qrscanx.barakwebsoft.com` that:

1. Attracts organic search traffic for QR code and barcode generation/scanning queries.
2. Provides genuinely useful browser-based tools running 100% locally.
3. Encourages users naturally to explore and download the full QR ScanX Pro Android app by Barak Websoft from Google Play.

## Target Audience

- Everyday users needing quick static QR codes (URLs, Wi-Fi, contacts, email, phone, SMS, UPI).
- Small business owners, retailers, and logistics operators needing standard 1D barcodes.
- Android users looking for offline batch scanning, history vaults, favorites, and CSV export.

## Core Functional Requirements

### Phase 1 (Current)
- Static Astro 7 + TypeScript + Tailwind v4 foundation (`output: 'static'`, `dist/`).
- Light, Dark (default), and System theme toggle with zero theme flash.
- Responsive navigation header + mobile menu + footer.
- Homepage containing all 10 sections:
  1. Header with real brand logo and navigation
  2. Hero section (`Scan. Generate. Simplify.`)
  3. Functional QR code generator (8 payload types, colors, size, ECC, PNG/SVG download, copy, reset, validation, UPI disclaimer)
  4. Free online tools grid
  5. Website features
  6. Android application feature showcase (verified app capabilities only)
  7. App UI previews showcase (labeled accurately until physical device screenshots replace mockups)
  8. Google Play download section (centralized config, honest pre-launch/live state)
  9. Frequently asked questions (`FAQPage` structured data)
  10. Footer with Barak Websoft identity and public link structure
- Custom 404 page, `robots.txt`, XML sitemap, `app-ads.txt` placeholder, and Hostinger `.htaccess`.

### Subsequent Phases (Deferred)
- **Phase 2:** Dedicated `/qr-generator`, `/wifi-qr-generator`, `/upi-qr-generator`, `/vcard-qr-generator`, and `/barcode-generator` (JsBarcode).
- **Phase 3:** Lazy-loaded `/qr-scanner` and `/barcode-scanner` (ZXing browser library).
- **Phase 4:** `/app`, `/about`, `/support`, `/privacy-policy`, `/terms`, live Play Store URL, `app-ads.txt` publisher line, OG PNG, full launch verification.

## Explicit Non-Goals

- No backend, Node.js runtime server, PHP, Laravel, MySQL, PostgreSQL, Firebase, or Supabase.
- No authentication, user accounts, database storage, or admin panel.
- No fake download counts, star ratings, testimonials, reviews, or unverified pricing.
- No redirect-based/dynamic expiring QR codes.
