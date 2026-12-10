# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-page, statically exported portfolio for Nagaraju Jada that turns recruiters/hiring managers into contacts, with resume-specific interactive animations (event stream hero, StormWatch rain/hurricane, CDC Lakehouse stream, PlateWiz scan).

**Architecture:** Next.js App Router page composed of section components that render from one typed content file. Heavy effects are isolated client components drawing to `<canvas>`/SVG, driven by pure, unit-tested simulation modules and gated by in-viewport + reduced-motion hooks.

**Tech Stack:** Next.js (App Router, `output: 'export'`), TypeScript, Tailwind CSS, Motion (`motion/react`), Vitest (unit), Playwright (e2e/screenshots).

**Spec:** `docs/superpowers/specs/2026-12-09-portfolio-design.md`

## Global Constraints

- Static export: `next.config.ts` has `output: 'export'`, `images: { unoptimized: true }`; `npm run build` emits `out/index.html`.
- Contact: email `rajjada.m429@gmail.com`; LinkedIn `https://www.linkedin.com/in/nagaraju-jada-897819195/`; GitHub `https://github.com/Rajjada001`.
- Never render: phone number, resume PDF link, project repo links. `platewiz.app` link is allowed.
- Every claim/number must exist in the resume (spec §5.1).
- Every animation honours `prefers-reduced-motion` (content visible, no decorative motion); every canvas loop runs only while in viewport and tab visible.
- No hover-only interactions; touch gets scroll/in-view or tap equivalents.
- Budgets (mobile Lighthouse): Perf ≥ 90, A11y ≥ 95, LCP < 2.5s, CLS < 0.05.
- Anti-slop list in spec §2 is binding (no purple→pink gradients, no glass-card grids, no logo wall, no "Hi I'm 👋", no unrelated particles, no buzzword copy).
- Look up current Next.js / Motion / Tailwind APIs via Context7 before using them.
- No git commits unless the user asks (repo is not under git; commit steps are omitted).

## Review Focus

1. Reduced-motion users: all section content (incl. counters showing final values) visible with no motion → Playwright test in Task 9.
2. Touch/phone (390px): StormWatch pins and role "show more" operable by tap; Contact button visible in header → Task 4 + Task 9 tests.
3. Off-screen canvases must stop their rAF loop (battery/jank) → unit test on `useCanvasLoop` gating fn in Task 3.
4. Static export with `next/image`/fonts must not break (`out/` opened without a server renders photo) → Task 1/9 build check.
5. Copy-email when Clipboard API is unavailable/denied: falls back to mailto, no crash → Task 8 unit test.

---

## File Structure

```
next.config.ts                 static export config
src/app/layout.tsx             fonts, metadata, JSON-LD
src/app/page.tsx               composes sections
src/app/globals.css            Tailwind + design tokens (from art direction)
src/app/robots.ts, sitemap.ts  SEO (static)
src/content/resume.ts          ALL copy + types
src/lib/motion.ts              motion tokens (durations/easings/springs)
src/lib/hooks.ts               useInView gating, useCanvasLoop
src/lib/sim/stream.ts          hero event-stream simulation (pure)
src/lib/sim/rain.ts            StormWatch rain simulation (pure)
src/lib/sim/cdc.ts             CDC row → tile simulation (pure)
src/lib/format.ts              countUp/formatMetric helpers
src/lib/skills.ts              whereUsed(skill) cross-reference
src/lib/clipboard.ts           copyEmail with fallback
src/components/Header.tsx, Footer.tsx
src/components/hero/Hero.tsx, EventStream.tsx
src/components/Impact.tsx
src/components/experience/Experience.tsx, RoleCard.tsx
src/components/projects/Projects.tsx, StormWatch.tsx, RainCanvas.tsx, Hurricane.tsx, CdcLakehouse.tsx, PlateWiz.tsx
src/components/Skills.tsx, Contact.tsx
tests/unit/*.test.ts           Vitest
tests/e2e/*.spec.ts            Playwright
```

---

### Task 1: Scaffold + static export

**Files:** project root (create-next-app), `next.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `package.json` scripts.

**Produces:** scripts `dev`, `build`, `test` (vitest run), `e2e` (playwright, serving `out/` via `npx serve out -l 4173`).

- [ ] Step 1: `npx create-next-app@latest` into a temp dir (folder is non-empty), TS + Tailwind + App Router + `src/` + ESLint, then move into project root.
- [ ] Step 2: `npm i motion`; `npm i -D vitest @playwright/test serve`; `npx playwright install chromium`.
- [ ] Step 3: Set static export config per Global Constraints.
- [ ] Step 4: Run `npm run build` → Expected: `out/index.html` exists.

### Task 2: Content model

**Files:** Create `src/content/resume.ts`; Test `tests/unit/content.test.ts`.

**Produces:** `export const profile: Profile`, `metrics: Metric[]`, `roles: Role[]`, `projects: Project[]`, `skillGroups: SkillGroup[]`, `contact: Contact`. Types: `Metric {value:number; prefix?:string; suffix:string; label:string; source:string}`, `Role {company; location; title; start; end; highlights:string[]; more:string[]; tech:string[]}`, `Project {id:'stormwatch'|'cdc'|'platewiz'; name; tagline; summary; highlights:string[]; tech:string[]; href?:string}`, `SkillGroup {name; skills:string[]}`, `Contact {email; linkedin; github}`.

- [ ] Step 1: Tests: `contact.email === 'rajjada.m429@gmail.com'`; serialized content contains no `720` / `850-9069`; `projects.map(p=>p.id)` equals `['stormwatch','cdc','platewiz']`; only platewiz has `href` (`https://platewiz.app`); metrics include values 5 (suffix `M+`), 30, 20, 25, 35, 10000; each role has 3–4 `highlights`.
- [ ] Step 2: `npx vitest run tests/unit/content.test.ts` → FAIL (module missing).
- [ ] Step 3: Write content from resume (tightened wording, no new facts).
- [ ] Step 4: Re-run → PASS.

### Task 3: Art direction, tokens, motion primitives

**Files:** `src/app/globals.css`, `src/app/layout.tsx` (fonts), `src/lib/motion.ts`, `src/lib/hooks.ts`, `src/lib/format.ts`; Test `tests/unit/format.test.ts`, `tests/unit/hooks.test.ts`.

**Produces:** `ease`, `spring`, `dur` tokens; `shouldRun(inView:boolean, docVisible:boolean, reduced:boolean): boolean`; `useCanvasLoop(ref, draw:(ctx,dt,t)=>void, opts:{active:boolean})`; `countUpValue(progress:number, target:number): number` (eased, clamped, integer); `formatMetric(m:Metric, v:number): string` (e.g. `5M+`, `10,000+`, `−30%`).

- [ ] Step 1: Run Taste Skill (`design-taste-frontend`) art-direction step against spec §5.4 → record chosen fonts/palette in `globals.css` as CSS variables + Tailwind theme.
- [ ] Step 2: Tests: `shouldRun(false,true,false)===false`, `shouldRun(true,false,false)===false`, `shouldRun(true,true,true)===false`, `shouldRun(true,true,false)===true`; `countUpValue(0,100)===0`, `countUpValue(1,100)===100`, `countUpValue(1.5,100)===100`; `formatMetric` for 10000 → `10,000+`.
- [ ] Step 3: Run → FAIL. Implement. Run → PASS.

### Task 4: Page shell (Header, sections, Footer)

**Files:** `src/app/page.tsx`, `src/components/Header.tsx`, `Footer.tsx`; Test `tests/e2e/shell.spec.ts`.

**Consumes:** `contact`, tokens. **Produces:** section ids `hero`, `impact`, `work`, `projects`, `skills`, `contact`.

- [ ] Step 1: e2e: at 390px and 1440px, header `Contact` link visible at top, after scrolling to 50% and to bottom; nav links scroll to matching ids; no element text matches `/\(720\)|850-9069|\.pdf/`.
- [ ] Step 2: Implement header (compacts after hero via `useScroll`, active-section underline), placeholders per section.
- [ ] Step 3: `npm run build && npm run e2e -- shell` → PASS.

### Task 5: Hero + event stream

**Files:** `src/components/hero/Hero.tsx`, `EventStream.tsx`, `src/lib/sim/stream.ts`; Test `tests/unit/stream.test.ts`.

**Produces:** `createStream(lanes:number, w:number, h:number, seed:number): StreamState`; `stepStream(s, dt:number, pointer:{x:number,y:number}|null): StreamState` — events advance along lanes; lane nearest pointer speeds ×2; ~1/60 events flagged `bad` route to the DLQ lane.

- [ ] Step 1: Tests: positions increase after step; lane under pointer advances faster than others over same dt; with seed fixed, at least one `bad` event reaches `dlq` lane within 600 steps; events recycle (count constant).
- [ ] Step 2: FAIL → implement → PASS.
- [ ] Step 3: Hero: headline/subhead from `profile`, "Get in touch" → `#contact`, "Tampa, FL · open to roles", headshot (`/images/nagaraju.png`) with art-directed treatment (duotone/mask, hover → colour). Text server-rendered; canvas fades in after mount; reduced motion → single static frame.

### Task 6: Impact strip + Experience timeline

**Files:** `src/components/Impact.tsx`, `experience/Experience.tsx`, `experience/RoleCard.tsx`.

**Consumes:** `metrics`, `roles`, `countUpValue`, `formatMetric`.

- [ ] Step 1: Impact: counters run once on first in-view (Motion `useInView` + `animate`), label + source line; reduced motion → final values.
- [ ] Step 2: Experience: scroll-linked drawn line (`useScroll` on section → `scaleY`), RoleCard shows highlights; "Show more" button (`aria-expanded`) reveals `more` with layout animation; tech tags react on hover/focus.
- [ ] Step 3: e2e in `tests/e2e/sections.spec.ts`: clicking "Show more" on Citi sets `aria-expanded=true` and reveals an extra bullet; after scrolling impact into view, eventually shows `5M+`.

### Task 7: Projects — StormWatch, CDC Lakehouse, PlateWiz

**Files:** `projects/*.tsx`, `src/lib/sim/rain.ts`, `src/lib/sim/cdc.ts`; Tests `tests/unit/rain.test.ts`, `tests/unit/cdc.test.ts`.

**Produces:** `createRain(w,h,count,seed): Rain`; `stepRain(r, dt, opts:{wind:number; intensity:number; umbrella:{x:number,y:number,r:number}|null}): Rain`. `createCdc(seed): Cdc`; `stepCdc(c, dt): Cdc` — rows of op `insert|update|delete` move to tiles keyed by day; deleted rows remain with `ghost:true`; each tile records `[fromOffset,toOffset]` contiguous and non-overlapping.

- [ ] Step 1: Rain tests: drops move down; positive wind shifts x positively; no drop ends inside umbrella radius; drop count scales with intensity (0→0 active, 1→count); drops recycle at bottom.
- [ ] Step 2: CDC tests: after N steps, tiles' offset ranges contiguous and non-overlapping; every delete row is present with `ghost:true`.
- [ ] Step 3: FAIL → implement both sims → PASS.
- [ ] Step 4: StormWatch panel: section darkens via `useScroll`; `RainCanvas` intensity from scroll progress + hover/tap boost, wind from scroll velocity (`useVelocity`), umbrella = pointer; `Hurricane` SVG spiral draws (pathLength) and rotates over stylized Florida outline; 3 alert pins (buttons) open mock alert card on hover/focus/tap; duplicate pins merge animation ("dedup").
- [ ] Step 5: CdcLakehouse panel renders `stepCdc` state as SVG/DOM (colour-coded ops, ghost deletes, tile hover → offset range tooltip). PlateWiz panel: meal illustration + scan line, macros count up, hover/tap cycles six log modes, link to platewiz.app.
- [ ] Step 6: e2e: tapping a StormWatch pin at 390px shows an alert card; PlateWiz link href is `https://platewiz.app`; no other project anchors with `github.com` repo paths.

### Task 8: Skills + Contact

**Files:** `src/components/Skills.tsx`, `Contact.tsx`, `src/lib/skills.ts`, `src/lib/clipboard.ts`; Tests `tests/unit/skills.test.ts`, `tests/unit/clipboard.test.ts`.

**Produces:** `whereUsed(skill:string): string[]` (company/project names whose `tech` includes skill, case-insensitive); `copyEmail(email:string, nav?:Pick<Navigator,'clipboard'>): Promise<'copied'|'fallback'>`.

- [ ] Step 1: Tests: `whereUsed('Kafka')` includes `Citi` and `StormWatch`; `whereUsed('Nonexistent')` is `[]`; `copyEmail` with resolving clipboard → `'copied'`; with rejecting or missing clipboard → `'fallback'` (no throw).
- [ ] Step 2: FAIL → implement → PASS.
- [ ] Step 3: Skills: grouped typographic lists; hover/focus a skill → "Used at …" note from `whereUsed`. Contact: large headline, mailto button, copy-email button with tick confirmation (fallback opens mailto), LinkedIn/GitHub links (`rel="noopener"`, new tab).

### Task 9: SEO + verification

**Files:** `src/app/layout.tsx` (metadata, JSON-LD Person), `src/app/robots.ts`, `src/app/sitemap.ts`, `public/og.png`; Test `tests/e2e/a11y-motion.spec.ts`.

- [ ] Step 1: Metadata (title "Nagaraju Jada — Senior Java Engineer", description), OG image, JSON-LD `Person` with `sameAs` [LinkedIn, GitHub].
- [ ] Step 2: e2e: with `reducedMotion: 'reduce'`, every section heading visible and impact shows final values immediately; keyboard Tab reaches Contact, Show more, pins, copy-email.
- [ ] Step 3: `npm test && npm run build && npm run e2e` → all PASS.
- [ ] Step 4: Playwright screenshots 390/768/1440 → Taste Skill look-and-fix loop; fix issues.
- [ ] Step 5: Lighthouse mobile on served `out/` → meets budgets; fix regressions.
