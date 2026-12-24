# QR ScanX Pro — Website

Official production website for **QR ScanX Pro** by **Barak Websoft** (`https://qrscanx.barakwebsoft.com`).

Built with **Astro 7**, **TypeScript**, **Tailwind CSS v4**, and selective **React 19** islands for browser-side QR generation. Deployed as pure static files on Hostinger shared hosting.

## Key Principles

- **Privacy-first local tools:** QR codes are generated entirely in the browser using `qrcode`. No user inputs are sent to a server.
- **Static & fast:** Zero backend, zero database, minimal JavaScript.
- **Theme-aware:** Supports Dark (default), Light, and System themes.
- **Honest configuration:** Play Store URL, package ID, GSC verification token, and `app-ads.txt` are centralized and must be populated with real values prior to public launch.

## Commands

```bash
npm install      # Install dependencies
npm run dev      # Start local dev server
npm run check    # Run Astro + TypeScript diagnostics
npm test         # Run Node unit tests for QR formatters and validation
npm run build    # Build static site into dist/
npm run preview  # Preview dist/ locally
npm run verify   # Run check + test + build
```

## Documentation

- `AGENTS.md` — Agent operating workflow
- `RULES.md` — Engineering, design, and privacy constraints
- `TASKS.md` — Phased roadmap and verification checklist
- `memory.md` — Current project handoff state
- `docs/PRD.md` — Website product requirements
- `docs/ARCHITECTURE.md` — Technical architecture
- `docs/DESIGN.md` — Brand tokens and layout guidelines
- `docs/SECURITY.md` — Security, privacy, and CSP posture
- `docs/TEST_PLAN.md` — Verification strategy
- `docs/DECISIONS.md` — Architecture decision log
- `docs/DEPLOYMENT.md` — Hostinger shared hosting deployment guide
