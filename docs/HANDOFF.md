# Handoff: rj-portfolio redesign

Paste the prompt below into a new Claude Code chat opened in `/Users/rajjada/Coding/Projects/rj-portfolio`.

---

I'm continuing work on my portfolio site in this folder (`rj-portfolio`). Read this whole message, then read `docs/HANDOFF.md`, `src/content/resume.ts`, and `docs/superpowers/specs/2026-12-09-portfolio-design.md` before doing anything.

## Goal
A personal portfolio, built from my resume, that gets **recruiters and hiring managers to contact me** about senior Java backend or full-stack roles. It must be modern, interactive and animated, and it must not look AI-generated. Each project needs its own themed interaction. StormWatch, for example, gets rain or hurricane effects on scroll and hover.

## What happened so far
- A full first version is built and working: Next.js 16.5 (App Router, `output: 'export'`), Tailwind v4 and Motion (`motion/react`). It deploys as a static site to Vercel.
- **I rejected its visual design** ("most disgusting website I've seen"). It used a beige/putty ground, the Erode serif, a giant cropped "JADA" word, an editorial magazine layout, and a dark teal "storm" field. **Do not keep that look.**
- What's worth keeping (restyle it, don't rebuild it):
  - `src/content/resume.ts`: all copy, the single source of truth. No claims beyond my resume.
  - Simulations, each unit-tested:
    - `src/lib/sim/stream.ts`: the Kafka-style event stream.
    - `src/lib/sim/rain.ts`: rain with a cursor umbrella.
    - `src/lib/sim/cdc.ts`: CDC rows becoming Parquet files with contiguous offset ranges.
    - `src/lib/sim/rng.ts`: the seeded random-number generator the sims use.
  - Helpers:
    - `src/lib/format.ts`: count-up values and tenure.
    - `src/lib/skills.ts`: `whereUsed`.
    - `src/lib/clipboard.ts`: copy-email.
    - `src/lib/hooks.ts`:
      - `useLoopGate`: runs loops only while on screen, the tab is visible, and reduced motion is off.
      - `useCanvasLoop`.
      - `useWarmStart`: starts first-screen loops on first interaction, or after 10 s.
  - Project interactions in `src/components/projects/*`:
    - StormWatch: Irma satellite photo, rain canvas, cursor umbrella, hurricane spiral, alert pins, a duplicate merging, a pipeline log.
    - CDC Lakehouse: live pipeline of rows into Parquet tiles.
    - PlateWiz: scan line, macro count-up, six log modes.
  - Hero event stream: `src/components/hero/EventWord.tsx`, canvas-based. An earlier SVG clip-path version wrecked performance; don't go back to it.
  - Tests: `tests/unit/*` with Vitest, 23 tests, and `tests/e2e/site.spec.ts` with Playwright, 20 tests on desktop and mobile. Update the e2e tests as copy changes.
  - Assets:
    - `public/images/nagaraju.png`: my headshot, white background. Show it in the hero.
    - `public/assets/`: Irma GOES-16 (public domain), NLM tape library (public domain), salad (CC0). Credits are in `public/assets/credits.json` and must stay credited in the footer.

## My decisions (fixed)
- **Contact:**
  - Email: `rajjada.m429@gmail.com`.
  - LinkedIn: https://www.linkedin.com/in/nagaraju-jada-897819195/
  - GitHub: https://github.com/Rajjada001
  - No contact form.
- **Never show:** my phone number, a resume PDF download, or project repo links. Linking https://platewiz.app is fine.
- **Stack:** Next.js + Tailwind + Motion, static export.
- **How I work:** I'm happy for you to pick the best option and keep going; I'll correct later.

## New visual direction: follow these two references
Match the **feel, animations, gradients, styling and interactivity**, not the exact layout:
1. **https://platewiz.app**, my own site:
   - Off-white ground (`#f3f3f5`).
   - Schibsted Grotesk, heavy weight, very tight tracking, short punchy headlines ending in a period ("Six ways to log.").
   - Deep forest-green full-width fields (`~#0f3d2e`) with **curved top edges**.
   - Lime (`~#b9ea5c`) and mint accents; large circular shapes and rings.
   - Rounded pill buttons and chips; a black pill CTA in a clean sticky nav.
   - A live interactive demo in the hero ("Try another plate"); split sections with a headline left and a short paragraph right; a FAQ accordion of rounded white cards.
2. **https://annakurilets.com/**, a Framer site: Schibsted Grotesk plus Archivo on a white ground. Study it in the browser before designing.

To capture screenshots of both, rerun `node .superpowers/ref.mjs <url> <name> 1440 900`. It saves scroll screenshots to the scratchpad `ref/` folder and prints the fonts and scripts each site uses.

## Skills and tools
- **UI/UX Pro Max** is installed as a plugin (`ui-ux-pro-max@ui-ux-pro-max-skill`); use it for style, palette and type decisions.
- **Taste Skill** (`design-taste-frontend`) is installed. Its inspector, `node ~/.claude/skills/design-taste-frontend/scripts/inspect.mjs http://localhost:4173/`, is useful for measuring, but **do not let its dealt direction override the references above**. That is what produced the rejected look.
- **21st.dev** isn't set up and isn't needed.
- Look up Motion and Next.js APIs before using them: the Context7 docs, or `node_modules/next/dist/docs/`. Next 16 differs from older versions.

## Commands
- `npm run build`: static site to `out/`.
- `npm run preview`: serves `out/` at http://localhost:4173.
- `npm run dev`: development server.
- `npm test`: Vitest. `npm run e2e`: Playwright; build first.
- Lighthouse (mobile): `CHROME_PATH=$(node -e "console.log(require('@playwright/test').chromium.executablePath())") npx lighthouse@12 http://localhost:4173/ --chrome-flags="--headless=new"`. The last version scored 88–94 for performance and 100 for accessibility, best practices and SEO, with the largest paint at about 3.2 s. Targets: performance ≥ 90, largest paint < 2.5 s, layout shift < 0.05.

## Constraints that still hold
- Respect `prefers-reduced-motion`: content stays visible and decorative motion stops.
- Canvas loops run only while on screen.
- Hover effects need touch equivalents.
- The first-screen text paints without waiting for JavaScript.
- Everything readable at WCAG AA contrast.
- A contact action stays reachable from every scroll position.
- The phone layout is a design of its own, not a squeezed desktop.
- Not under git; don't commit unless I ask.

## What I want now
Restyle the whole site in the PlateWiz/Anna direction:
1. Study both references.
2. Propose the new palette, type and section treatments, briefly.
3. Rebuild the components on the existing content and simulations.
4. Re-run the tests, the inspector, Lighthouse, and screenshots at 1440, 768 and 390.
5. Show me the result running.
