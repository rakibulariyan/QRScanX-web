# AGENTS.md — QR ScanX Pro Website

Permanent operating guidelines for AI coding agents working on `qrscanx.barakwebsoft.com`.

## Project Identity

- **Product:** QR ScanX Pro Website
- **Developer / Publisher:** Barak Websoft
- **Target Domain:** `https://qrscanx.barakwebsoft.com`
- **Architecture:** Static Site Generation (Astro 7 + TypeScript + Tailwind CSS v4 + selective React islands)
- **Hosting:** Hostinger shared hosting (static `dist/` output, no continuous Node.js server)
- **Companion Android Repo:** `C:\Users\rakib\AndroidStudioProjects\QRScanXPro`

## Operating Workflow

Follow this order for every task:

`Inspect -> Plan -> Implement -> Test -> Verify -> Document`

1. Read `memory.md`, `TASKS.md`, and relevant `docs/` files before editing.
2. Check `git status` if Git is initialized; do not overwrite unrelated user changes.
3. Make the smallest coherent change for the current phase.
4. Do not implement subsequent phases until the current phase is verified.
5. Do not add backend services, databases, authentication, paid APIs, or external processing endpoints without explicit approval.
6. Never invent package IDs, Play Store URLs, AdMob publisher IDs, download counts, ratings, reviews, testimonials, or pricing.
7. Never claim a build, test, or verification passed unless executed and observed.
8. Update `memory.md` and `TASKS.md` at the end of every phase.
