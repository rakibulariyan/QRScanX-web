# Security & Privacy Posture — QR ScanX Pro Website

## Client-Side Processing Guarantee

- All QR code generation runs 100% inside the user's browser using JavaScript (`qrcode`).
- User-entered data (URLs, Wi-Fi passwords, vCard contacts, phone numbers, emails, SMS messages, UPI payment URIs) is never transmitted to any server, API, log, or analytics service.
- Planned Phase 3 camera and image scanning will also execute strictly client-side via ZXing, requiring HTTPS and explicitly releasing `MediaStream` tracks when stopped or leaving the page.

## Input Validation & Safe Rendering

- External links generated from user input or scanned payloads must allow only `http:` and `https:` schemes when rendered as clickable links.
- Scanned or entered strings are rendered strictly as text nodes — never via `dangerouslySetInnerHTML` or unescaped HTML injection.
- UPI QR generator validates VPA (`name@bank`) and numeric amount formatting and displays a clear notice that creating a QR does not verify the recipient or process payments.
- Wi-Fi QR formatting properly escapes special characters (`\`, `;`, `,`, `:`, `"`).

## Content Security Policy & HTTP Headers (`public/.htaccess`)

Configured for Apache on Hostinger shared hosting:
- Enforced HTTPS redirect (`301`) for `qrscanx.barakwebsoft.com`.
- `Strict-Transport-Security` (after confirming SSL works cleanly — start conservative `max-age=31536000`).
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(self), microphone=(), geolocation=()` (camera reserved for Phase 3 scanner on same origin).
- Strict `Content-Security-Policy` tailored for static Astro assets, inline theme/nav scripts, `data:`/`blob:` images for QR PNG/SVG preview & download, and zero external API calls.

## Transparency Note on Android App vs Website

The **website** itself contains zero tracking scripts, zero ad SDKs, and zero backend storage in Phase 1. The **Android app** uses local Room storage for scan history and integrates Google Mobile Ads (AdMob) and Google Play Billing — the full Privacy Policy (Phase 4) will accurately disclose both behaviors without falsely claiming zero SDK data collection.
