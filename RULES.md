# RULES.md — Engineering, Design & Privacy Rules

## Core Technical Rules

- Process all QR generation, barcode generation, and scanning strictly client-side in the browser.
- Never send user-entered URLs, Wi-Fi passwords, vCard contacts, phone numbers, emails, SMS bodies, UPI details, or scanned payloads to any server or analytics endpoint.
- Use static generation (`output: 'static'`) with zero server runtime dependencies.
- Keep JavaScript minimal: use Astro components by default and React islands only for genuinely interactive tools.
- Lazy-load heavy browser-only libraries (such as barcode generation and ZXing camera scanning) on their dedicated routes.
- Validate all external URL schemes strictly (`http:` / `https:` only for clickable external links); never auto-open scanned URLs or trigger payments automatically.
- Sanitize and render all decoded payloads as plain text.

## Truthfulness & Compliance Rules

- Centralize Google Play Store URL and package ID in `src/config/site.ts` (backed by environment variables).
- Until the Android app is officially published, keep Play Store URL unconfigured rather than inventing a live link.
- Do not display fake ratings, fake download counts, fake testimonials, or unverified pricing.
- Explicitly warn users that generating a UPI QR code does not verify the recipient or process payments.
- Explicitly state that generated retail barcodes (EAN/UPC/ITF-14) are not officially registered GS1 identifiers.
- Label design mockup previews honestly until live device screenshots replace them.
- Privacy Policy must accurately reflect both website and Android app behavior (including AdMob / Play Billing SDKs in the Android app when present).
- Do not fabricate an AdMob publisher ID in `public/app-ads.txt`.

## Design & Accessibility Rules

- Support `light`, `dark`, and `system` theme modes with no flash of wrong theme.
- Default to dark theme aligned with QR ScanX Pro brand identity (`#031525` canvas, `#102B42` surface, `#1C3B53` secondary surface, `#3095DC` primary, `#20C997` accent).
- Meet WCAG AA contrast targets in both light and dark modes.
- Maintain ~44–48px minimum interactive touch targets on mobile.
- Support keyboard navigation and visible focus rings.
- Avoid excessive animations, unnecessary cards, glassmorphism overuse, and oversized headers.
