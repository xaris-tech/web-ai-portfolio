# RANJO_VIDAD Portfolio (sandbox_portfolio)

Personal portfolio for Ranjo B. Vidad — AI Agentic Engineer @ Wizy Software Labs, founder-in-progress of XARIS SOLUTIONS. Dark terminal/automation aesthetic: navy `#0b1326`, cyan `#22d3ee`/`#8aebff`, orange `#f97316`. Fonts: Geist (display), JetBrains Mono (terminal/labels), Inter (body).

## Stack

- Vite + vanilla TypeScript (no framework)
- Tailwind CSS v4 via `@tailwindcss/vite` — tokens in `src/styles/theme.css` (`@theme` block)
- GSAP + ScrollTrigger for scroll animations
- Run: `npm run dev` (port 5173) · Build: `npm run build` (tsc + vite)

## Structure

```
index.html              all markup, single page: #home #metrics #experience #workflows #projects
src/main.ts             entry — boot sequence gates all module init
src/styles/theme.css    Tailwind v4 design tokens
src/styles/main.css     component CSS, keyframes, mascot/badge/cert styles
src/modules/
  boot.ts               page-load boot overlay (skippable, sessionStorage-gated)
  terminal.ts           interactive terminal: help/whoami/projects/skills/experience/certs/xaris/contact/uptime/clear
  typewriter.ts         hero role rotator (8 titles) + scramble effect
  metric-drawer.ts      metrics cards → inline drawers (per-category layouts + all cert/product data)
  workflow.ts           n8n-style renderer: parses real n8n export JSONs from src/assets/workflows/, run scripts + tab switcher live here
  mascots.ts            pixel-art pets: clawd.exe (crab) + codex.exe (bot), quips, jetpack flybys
  badge-slideshow.ts    operator ID card photo slideshow (8 photos, glitch cut)
  reveal.ts             bidirectional scroll reveals + experience git-graph line drawing
  counters.ts           metric count-ups (replay on re-enter)
  background.ts         canvas grid + particles + cursor glow
  cards.ts              project card 3D tilt
  nav.ts                smooth scroll + active section highlight
```

## Assets

- `public/certs/*.jpg` — 7 certificate previews (converted from PDFs via sips)
- `public/id-photos/photo-01..08.jpg` — badge slideshow photos (640px, optimized)
- `public/previews/` — **EMPTY: awaiting 3 product screenshots** (liquidation-scanner.png, ministry-connect.png, compare-cart.png)
- `public/resume.pdf` — served resume (no UI link yet)
- `source-assets/` — originals (photos, cert PDFs, resume). NOT deployed. Never delete.
- `dist/` — build output; NEVER store user files here (gets wiped)

## Content facts (from resume + certificates — verified)

- Contact: ranjovidad@gmail.com · +63 99 3659 0285 · github.com/xaris-tech · linkedin.com/in/ranjo-vidad
- 7 certs with verify URLs live in `metric-drawer.ts` CERTS array (Google AI ≠ Google AI Essentials — two distinct Coursera certs)
- Experience graph: XARIS (HEAD) → Wizy SW Engineer (Apr 2026–) → merge commit → volunteer branch (Church of God Dasmariñas: stage management + systems automating weekly service routine) → Wizy intern (Jun–Sep 2025) → CavSU BS CpE root (2022–2026)
- Metrics are honest counts: 6 products (liquidation-scanner, ministry-connect, compare-cart, jobhunter-agent, daily-brief-agent, swift-shelf — all public on github.com/xaris-tech), 7 certs, 7 AI tools, 20 techs — don't invent numbers

## Conventions / gotchas

- Terminal output uses color tokens `[[w:]] [[o:]] [[d:]] [[g:]] [[c:]]` parsed in `terminal.ts print()` — textContent only, no innerHTML
- Tailwind v4 trap: `--spacing-xl` etc. in theme hijacks `max-w-xl`-style utilities — use arbitrary values (`max-w-[620px]`)
- Every animation must respect `prefers-reduced-motion` (see `motion.ts`)
- All interactions verified in real browser via playwright-cli before declaring done; clean up screenshot files after
- Experience git-graph lanes live in a 64px left gutter (`pl-16`); lane x-positions are hand-tuned in main.css `.branch-*`
- Dev server as session background task gets killed on session cleanup — user should run it in own terminal or deploy

## Pending / ideas

- Product screenshots for deployment dashboard drawer
- Resume download link UI (file already at /resume.pdf)
- DEPLOYED: Firebase Hosting → https://ranjo-xaris.web.app (project ranjo-xaris, `npm run build && firebase deploy --only hosting`); custom domain ranjo-xaris.co still wishlist
- Sync XARIS SOLUTIONS branding (operator card still says WIZY_LABS; terminal/experience say XARIS)
- Workflow JSONs in src/assets/workflows/ are REAL sanitized n8n exports from github.com/xaris-tech/n8n-automations (techscript-automation, weekly-ir-summary, lead-scoring); log line numbers are plausible reconstructions from repo CONTEXT.md docs
