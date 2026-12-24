# Hostinger Shared Hosting Deployment Guide

**Target Production Domain:** `https://qrscanx.barakwebsoft.com`  
**Hosting Model:** Pure static files served by Apache/LiteSpeed on Hostinger shared hosting. No Node.js process runs on the server.

## 1. Pre-Deployment Checklist

1. Set real environment variables before building (when ready for launch):
   - `PUBLIC_PLAY_STORE_URL=https://play.google.com/store/apps/details?id=<real-package-id>`
   - `PUBLIC_ANDROID_PACKAGE_ID=<real-package-id>`
   - `PUBLIC_GSC_VERIFICATION=<google-search-console-token>`
2. Replace `public/app-ads.txt` placeholder with your actual authorized Google AdMob seller line:
   ```text
   google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
   ```
   Confirm `https://qrscanx.barakwebsoft.com/app-ads.txt` matches the **developer website** configured in Google Play Console.
3. Replace UI mockup images in `public/images/app-previews/` with real Android device screenshots when available.
4. Run full verification locally:
   ```bash
   npm run verify
   ```
   Confirm `npm run check`, `npm test`, and `npm run build` all pass with zero errors.

## 2. Build Output

- **Build command:** `npm run build`
- **Output directory:** `dist/`
- **Contents to upload:** Every file and folder *inside* `dist/` (including hidden `.htaccess`!). Do **not** upload `node_modules/`, `src/`, or `package.json`.

## 3. Hostinger Subdomain & DNS Setup

1. In Hostinger **hPanel** → **Domains** → **Subdomains**, create `qrscanx` under `barakwebsoft.com` (document root usually `public_html/qrscanx` or `domains/barakwebsoft.com/public_html/qrscanx`).
2. If DNS is managed at Hostinger, the `A` record for `qrscanx` is added automatically. If managed externally (e.g., Cloudflare/Namecheap), add:
   - **Type:** `A`
   - **Name:** `qrscanx`
   - **Value:** Your Hostinger hosting IP address (shown in hPanel → Hosting → Plan Details)
   - **TTL:** Automatic / 300s
3. In Hostinger **hPanel** → **Security** → **SSL**, install and enable the free SSL certificate for `qrscanx.barakwebsoft.com` and enable **Force HTTPS**.

## 4. Upload via Hostinger File Manager

1. Zip the *contents* of `dist/` (ensure `.htaccess` is included at the root of the archive):
   - Windows PowerShell (from project root):
     ```powershell
     Compress-Archive -Path .\dist\*, .\dist\.htaccess -DestinationPath .\qrscanx-dist.zip -Force
     ```
     *(Tip: Verify inside the zip that `.htaccess`, `index.html`, `404.html`, `robots.txt`, `sitemap-index.xml`, `app-ads.txt`, `_astro/`, and `images/` sit directly at the top level.)*
2. Open Hostinger **File Manager**, navigate to the `qrscanx` subdomain root folder (e.g. `public_html/qrscanx/`).
3. Remove old build files from the previous deployment (keep backups if needed).
4. Upload `qrscanx-dist.zip` and click **Extract** directly into the subdomain root.
5. Verify **Show Hidden Files** is enabled in File Manager and confirm `.htaccess` is present.
6. Delete `qrscanx-dist.zip` from the server after extraction.

## 5. Post-Deployment Verification

- Visit `http://qrscanx.barakwebsoft.com` → confirm 301 redirect to `https://qrscanx.barakwebsoft.com`.
- Confirm valid SSL padlock (required for Phase 3 camera scanning APIs).
- Test direct navigation and browser refresh (`Ctrl+F5`) on every public page.
- Test invalid URL (e.g. `/does-not-exist-test`) → confirm custom `404.html` renders with HTTP 404 status.
- Open `https://qrscanx.barakwebsoft.com/robots.txt`, `/sitemap-index.xml`, and `/app-ads.txt`.
- Inspect response headers (browser DevTools → Network) to verify `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`.
- Submit `https://qrscanx.barakwebsoft.com/sitemap-index.xml` in Google Search Console.

## 6. Updating the Website

1. Pull latest changes locally and run `npm run verify`.
2. Zip the contents of `dist/` (including `.htaccess`).
3. Replace files in the Hostinger `qrscanx` document root via File Manager (or FTP/SFTP).
4. Clear browser/CDN cache if assets look stale and re-verify key routes.
