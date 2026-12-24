# Hostinger Shared Hosting — Git Branch-Based Deployment Guide

**Target Production Domain:** `https://qrscanx.barakwebsoft.com`  
**Repository:** `https://github.com/rakibulariyan/QRScanX-web`  
**Hosting Model:** Pure static files served by Apache/LiteSpeed on Hostinger shared hosting. No Node.js runtime, no `npm install`, no `npm run build`, no backend, and no database on Hostinger.

## 1. Branch Architecture

| Branch | Purpose | Tracked Contents |
| :--- | :--- | :--- |
| `main` | Development source code | Astro source, React islands, docs, tests, `package.json`, `public/`, `.gitignore` (`dist/`, `node_modules/`, `.astro/`, and `.env*` remain excluded) |
| `deploy` | Compiled production output only | Contents of `dist/` directly at branch root: `index.html`, `.htaccess`, `404.html`, `robots.txt`, `sitemap-index.xml`, `sitemap-0.xml`, `app-ads.txt`, `_astro/`, `images/`, and all static route folders |

No GitHub Actions, webhooks, separate shell scripts, ZIP uploads, or force-pushes are used.

---

## 2. Pre-Deployment Checklist (Local)

1. Configure real environment variables locally when ready for launch (never commit `.env`):
   - `PUBLIC_PLAY_STORE_URL=https://play.google.com/store/apps/details?id=<real-package-id>`
   - `PUBLIC_ANDROID_PACKAGE_ID=<real-package-id>`
   - `PUBLIC_GSC_VERIFICATION=<google-search-console-token>`
2. Replace the placeholder comment in `public/app-ads.txt` with your authorized Google AdMob seller line:
   ```text
   google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
   ```
3. Replace UI mockup images in `public/images/app-previews/` with real Android device screenshots when available.
4. Keep `dist/`, `node_modules/`, `.astro/`, and `.env*` in `.gitignore` on `main`.

---

## 3. Local Deployment Workflow (Windows PowerShell / Antigravity Terminal)

`package.json` defines:

```json
"deploy": "npm run verify && node tests/verify-dist.mjs && gh-pages -d dist -b deploy --dotfiles"
```

What `npm run deploy` does step by step:
1. Runs `npm run verify` (`astro check` → `node --test tests/*.test.mjs` → `astro build`).
2. Runs `node tests/verify-dist.mjs` (verifies all required files, `.htaccess` `.git` protection, SEO tags, local links, lazy ZXing chunk, and `app-ads.txt`).
3. Stops immediately if any check, test, or build step fails.
4. Uses `gh-pages` (`-d dist -b deploy --dotfiles`) to copy the *contents* of `dist/` (including hidden `.htaccess`) to the root of the `deploy` branch (no extra `dist/` folder, no source files, no `node_modules`, no `.env` files).
5. Preserves `deploy` commit history (does **not** pass `--no-history` or `--force`) so Hostinger can run normal fast-forward `git pull origin deploy`.

### Standard Release Commands (Local)

```powershell
cd C:\Users\rakib\Desktop\Project\qrscanx

# 1. Confirm you are on main and review changes
git status
git add .
git commit -m "chore: update site content"
git push origin main

# 2. Verify, build, and publish compiled dist/ to the deploy branch
npm run deploy
```

> **Note:** `gh-pages` caches a working copy under `node_modules/.cache/gh-pages`. If a previous `deploy` run failed mid-way or you switch remotes, check `git ls-remote origin deploy` before re-running. Never pass `--no-history` or force-push `deploy`.

---

## 4. Hostinger Subdomain & SSL Setup (One-Time)

1. In Hostinger **hPanel** → **Domains** → **Subdomains**, create `qrscanx` under `barakwebsoft.com` (note the exact document root path shown in hPanel, commonly `~/domains/barakwebsoft.com/public_html/qrscanx` or `~/public_html/qrscanx`).
2. Confirm DNS points to your Hostinger IP (`A` record for `qrscanx`).
3. In Hostinger **hPanel** → **Security** → **SSL**, install free SSL for `qrscanx.barakwebsoft.com` and enable **Force HTTPS** (required for browser camera scanning APIs).
4. In Hostinger **hPanel** → **Advanced** → **SSH Access**, enable SSH and note your SSH host, port (usually `65002`), and username.

---

## 5. Git Authentication on Hostinger (No Hardcoded Secrets)

Choose **one** supported method for private repos (or if you prefer explicit credentials even on public repos):

### Option A — Read-Only SSH Deploy Key (Recommended)
1. On Hostinger SSH:
   ```bash
   ssh-keygen -t ed25519 -C "hostinger-qrscanx-deploy" -f ~/.ssh/qrscanx_deploy
   cat ~/.ssh/qrscanx_deploy.pub
   ```
2. Copy the printed public key and add it in GitHub → **Repository Settings** → **Deploy keys** → **Add deploy key** (leave **Allow write access** *unchecked*).
3. Configure SSH on Hostinger (`~/.ssh/config`):
   ```text
   Host github-qrscanx
     HostName github.com
     User git
     IdentityFile ~/.ssh/qrscanx_deploy
     IdentitiesOnly yes
   ```
   ```bash
   chmod 600 ~/.ssh/config ~/.ssh/qrscanx_deploy
   ```
4. Use remote URL: `git@github-qrscanx:rakibulariyan/QRScanX-web.git`

### Option B — HTTPS + Fine-Grained Personal Access Token (PAT)
- If the repository is **public**, `https://github.com/rakibulariyan/QRScanX-web.git` can be pulled anonymously without any token.
- If the repository is **private**, create a GitHub **fine-grained PAT** scoped **only** to `QRScanX-web` with **Contents: Read-only** permission. Never put the token inside the remote URL or any file in the repo. Enter it interactively when prompted (or use Hostinger's SSH environment credential helper if desired).

---

## 6. First-Time Git Setup on Hostinger (SSH)

Replace `/path/to/qrscanx-docroot` with the exact document root shown in Hostinger hPanel (for example, `~/domains/barakwebsoft.com/public_html/qrscanx`).

### Step 1: Connect and Inspect Existing Files

```bash
ssh -p 65002 YOUR_SSH_USER@YOUR_HOSTINGER_HOST
cd ~/domains/barakwebsoft.com/public_html/qrscanx
ls -la
```

### Step 2: Back Up Existing Hosting Files (Mandatory)

```bash
BACKUP_DIR=~/backups/qrscanx-$(date +%Y%m%d-%H%M%S)
mkdir -p "$BACKUP_DIR"
cp -a . "$BACKUP_DIR/"
ls -la "$BACKUP_DIR"
```

### Step 3: Initialize Git, Connect Remote & Fetch `deploy`

```bash
git init
# Use HTTPS (public repo / PAT) OR the SSH deploy-key alias from Section 5:
git remote add origin https://github.com/rakibulariyan/QRScanX-web.git
# git remote add origin git@github-qrscanx:rakibulariyan/QRScanX-web.git

git fetch origin deploy
```

### Step 4: Safely Handle Existing Website Files & Check Out `deploy`

Because existing files (e.g., Hostinger's default `default.php` or a previous ZIP upload) may collide with tracked files in `origin/deploy`, move them out only **after** confirming your backup exists in `$BACKUP_DIR`:

```bash
# Confirm backup succeeded first!
test -d "$BACKUP_DIR" && echo "Backup OK: $BACKUP_DIR"

# Remove Hostinger default placeholder if present (already saved in backup)
rm -f default.php

# Check out deploy branch tracking origin/deploy (replaces matching files with the clean deploy commit)
git checkout -B deploy --track origin/deploy
```

If Git refuses to check out because untracked files would be overwritten, move those specific files (listed in the Git error) into `$BACKUP_DIR/conflicts/` and re-run `git checkout -B deploy --track origin/deploy`.

Verify the root directory contains `index.html` and `.htaccess` directly (no `dist/` folder and no `src/` or `node_modules/`):

```bash
git status -sb
git branch -vv
ls -la
```

---

## 7. Switching from `main` to `deploy` (If Hostinger Was Already Connected to `main`)

```bash
cd ~/domains/barakwebsoft.com/public_html/qrscanx

# 1. Back up current site first
BACKUP_DIR=~/backups/qrscanx-pre-switch-$(date +%Y%m%d-%H%M%S)
mkdir -p "$BACKUP_DIR"
cp -a . "$BACKUP_DIR/"

# 2. Fetch deploy branch
git fetch origin deploy

# 3. Check for local edits or untracked files before switching
git status

# 4. Switch to deploy branch tracking origin/deploy
git checkout -B deploy --track origin/deploy

# 5. Confirm only compiled static files are present
git status -sb
ls -la
```

*(If untracked files prevent checkout, move them out of the docroot into `$BACKUP_DIR` before running `git checkout -B deploy --track origin/deploy`.)*

---

## 8. Subsequent Deployments (Routine Updates)

After running `npm run deploy` locally on Windows:

```bash
ssh -p 65002 YOUR_SSH_USER@YOUR_HOSTINGER_HOST
cd ~/domains/barakwebsoft.com/public_html/qrscanx
git pull origin deploy
```

Expected output: a clean **fast-forward** update (`Fast-forward`) with zero conflicts, no force reset, and no build step on Hostinger.

If `git status` shows unexpected local modifications (e.g., an edited file on the server), inspect with `git diff` and back it up before pulling rather than blindly resetting.

---

## 9. Protecting `.git` From Public HTTP Access

`public/.htaccess` (copied into `dist/.htaccess` and pushed to `deploy` via `--dotfiles`) includes both `mod_rewrite` and `mod_alias` rules compatible with Apache and LiteSpeed on Hostinger:

```apache
RewriteEngine On

# Block public HTTP access to Git metadata (for SSH Git deployment)
RewriteRule (^|/)\.git(/|$) - [F,L,NC]
<IfModule mod_alias.c>
  RedirectMatch 404 /\.git(/|$)
</IfModule>
```

### Verify `.git` Protection After Deploying

Run from any terminal (or open in a browser):

```bash
curl -I https://qrscanx.barakwebsoft.com/.git/HEAD
curl -I https://qrscanx.barakwebsoft.com/.git/config
curl -I https://qrscanx.barakwebsoft.com/.git/
```

**Expected result:** Every request must return **`HTTP/1.1 403 Forbidden`** or **`HTTP/1.1 404 Not Found`** (never `200 OK`). Also confirm `https://qrscanx.barakwebsoft.com/.htaccess` returns `403` or `404`.

---

## 10. Safe Rollback Procedure

If a newly pulled deployment causes an issue:

### Option A — Revert to Previous Commit on `deploy` (Preserves Fast-Forward History)

1. On **Hostinger SSH** (immediate temporary rollback):
   ```bash
   cd ~/domains/barakwebsoft.com/public_html/qrscanx
   git log --oneline -n 5
   # Detached HEAD to inspect/serve previous working commit safely:
   git checkout <PREVIOUS_WORKING_COMMIT_HASH>
   ```
2. On your **local Windows machine**, fix the issue on `main`, commit, push `main`, and run `npm run deploy` again so `origin/deploy` moves forward cleanly with a new commit.
3. On **Hostinger SSH**, return to the `deploy` branch and pull normally:
   ```bash
   git checkout deploy
   git pull origin deploy
   ```

### Option B — Emergency Backup Restore

If Git state itself is corrupted or unavailable:

```bash
cd ~/domains/barakwebsoft.com/public_html/qrscanx
ls -la ~/backups/
# Copy back files from your verified timestamped backup directory
cp -a ~/backups/qrscanx-YYYYMMDD-HHMMSS/. .
```

---

## 11. Post-Deployment Verification Checklist

- `http://qrscanx.barakwebsoft.com` → redirects (`301`) to `https://qrscanx.barakwebsoft.com`.
- Valid SSL padlock (required for camera scanning on `/qr-scanner/` and `/barcode-scanner/`).
- `.git/HEAD`, `.git/config`, and `.git/` return **`403`** or **`404`**.
- Open `https://qrscanx.barakwebsoft.com/robots.txt`, `/sitemap-index.xml`, `/app-ads.txt`.
- Test direct navigation and hard refresh (`Ctrl+F5`) on key routes (`/`, `/qr-generator/`, `/barcode-generator/`, `/qr-scanner/`, `/about/`, `/privacy-policy/`).
- Test an invalid URL (e.g., `/does-not-exist-test`) → custom `404.html` renders with HTTP `404`.
- Check browser DevTools → Network headers for `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`.
- Submit `https://qrscanx.barakwebsoft.com/sitemap-index.xml` in Google Search Console.
