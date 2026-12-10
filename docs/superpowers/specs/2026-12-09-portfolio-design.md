# Nagaraju Jada: Portfolio Site Design

Date: 2026-12-09
Status: Approved by user 2026-12-09 (autonomy granted: "pick the best option")

## 1. Intent

This is a personal portfolio site for Nagaraju Jada, a senior Java full-stack engineer with 6+ years of experience (Citi, The Home Depot, Vonic Edtech). The audience is **recruiters and hiring managers** filling senior backend or full-stack roles.

**The one job of the site is to get them to make contact.** Every section either builds credibility fast or pushes toward the contact actions.

All content comes from the resume (`Nagaraju_Jada_Resume_ATS_3P.pdf`). The site should feel built for this person's actual work, especially the event-driven, streaming and data systems. Generic portfolio templates are what it should not feel like.

### What success looks like
- A recruiter on a phone understands "senior Java / Kafka / Spring WebFlux engineer, banking + retail scale" within 5 seconds.
- A Contact action is reachable from every scroll position.
- A hiring manager who stays finds interactive project pieces that show how Nagaraju thinks about systems, and remembers the site.

## 2. Goals, non-goals, anti-goals

**Goals**
- Resume-focused content: experience, measurable impact, projects and skills.
- Rich, purposeful motion and interaction. Each project gets an animation that reflects what the project does. StormWatch gets rain or hurricane effects on scroll and hover, as the user asked.
- Fast, accessible, and fully usable on mobile.
- Good search presence when someone searches the name.

**Non-goals (for now)**
- No resume PDF download (the user asked for this).
- No contact form or backend.
- No links to project repositories (the user asked for this). GitHub is linked only as a profile.
- No blog, CMS, analytics or dark/light toggle.
- No phone number shown anywhere.

**Anti-goals (fail even if it "works")**
- **AI slop.** That means none of: purple/indigo-to-pink gradients, glassmorphism cards everywhere, a grid of icon + title + blurb feature cards, "Hi, I'm 👋" heros, floating 3D blobs, generic sparkle/particle backgrounds unrelated to the content, a skill section that is a wall of tech logos, centered-everything layouts, buzzword copy ("passionate", "crafting digital experiences").
- Animation that delays reading content. The hero text must be readable immediately, and motion decorates it, never gates it.
- Animation that drops frames on a mid-range phone.
- Anything a recruiter has to "figure out" (hidden nav, scroll-jacking, mystery-meat icons).

## 3. Constraints

- **Stack (decided by user):** Next.js (App Router) + TypeScript + Tailwind CSS + Motion (motion.dev, `motion/react`), built as a **static export** (`output: 'export'`) and deployable to Vercel. Use current stable versions and check APIs against current docs (Context7) while building.
- **Contact details:** email `rajjada.m429@gmail.com` (mailto), LinkedIn `https://www.linkedin.com/in/nagaraju-jada-897819195/`, GitHub `https://github.com/Rajjada001`.
- **Accessibility:** WCAG AA contrast, full keyboard navigation, visible focus states, semantic headings. Every animation respects `prefers-reduced-motion`. When it's on, decorative motion stops and the content appears at once.
- **Performance budget (mobile, Lighthouse):** Performance ≥ 90, Accessibility ≥ 95, LCP < 2.5s, CLS < 0.05. Heavy effects (rain particles, streams) run on `<canvas>` or SVG, only while on screen (IntersectionObserver), and pause on hidden tabs.
- **Touch devices:** hover effects also trigger when a section scrolls into view, or on tap. No interaction may require hover.
- **Skills used while building:**
  - **Taste Skill** (`design-taste-frontend`, installed) sets the art direction (type, palette, composition) and runs its screenshot look-and-fix loop.
  - **Motion docs** come through Context7.
  - **UI/UX Pro Max** and **21st.dev** are **not installed**. If the user installs them before the build, use them for component ideas. Otherwise build the components by hand. They are not required.

## 4. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| **Next.js + Tailwind + Motion, static export** | Slightly heavier setup; the best fit for Motion and 21st.dev examples; pages are pre-rendered for search and link previews; free Vercel hosting | **Chosen by user** |
| Vite + React + Motion | Simplest setup, but pages render in the browser, which is weaker for search and LinkedIn previews | Rejected |
| Astro + React islands | Fastest load, but linked scroll effects across sections are harder and 21st.dev components need adapting | Rejected |

## 5. Site structure

A single long page with anchor navigation. The layout below was approved by the user ("layout looks fine, changes later").

```
Sticky header: "NJ" mark · Work · Projects · Skills · [Contact] (always visible)
1. Hero        name, one-line positioning, "Get in touch", Tampa FL · open to roles
2. Impact      5M+ txns/day · −30% downtime · −20% API latency · +25% DB throughput · −35% deploy time · 10,000+ users
3. Experience  Citi → The Home Depot → Vonic Edtech (timeline)
4. Projects    StormWatch · CDC Lakehouse · PlateWiz
5. Skills      grouped by domain
6. Contact     closing call to action: email · LinkedIn · GitHub
Footer         name, year, back-to-top
```

### 5.1 Content source
Keep all copy in a single typed data file (e.g. `src/content/resume.ts`): profile, metrics, roles with bullets, projects, skill groups and links. Components only render data, so changing a resume detail means editing one file.

Use the resume wording, tightened for scanning. On the site, each role shows its **3–4 strongest bullets**, and the rest go behind an "expand" interaction. Do not invent claims, numbers, employers or technologies that are not in the resume.

### 5.2 Section-by-section interactions

**Header.** It shrinks and gains a background after you scroll past the hero. The active section is underlined as you scroll. The Contact button stays visible on mobile too, with no hidden contact behind a hamburger menu.

**Hero: "event stream."** Includes the user's headshot (`public/images/nagaraju.png`, 400×400, white background). Treat it so it sits in the art direction (e.g. duotone/masked crop with a subtle hover reveal to full colour), never a generic circle avatar. Headline: *Senior Java engineer building event-driven systems that move 5M+ transactions a day.* (Final wording is left to the builder; it must keep that substance.)
- Background: a quiet, slow-moving visual of message "events" flowing along partitioned lanes (a nod to Kafka partitions).
- When the cursor moves near a lane, that lane speeds up or brightens. A rare red "bad" event drops into a dead-letter lane, matching the resume's DLQ work.
- The text renders immediately, and the stream fades in after it.
- Reduced motion: show a static frame.

**Impact strip.** The numbers count up once when they first scroll into view. Each number carries a small label naming its source ("Citi · Kafka pipelines", "Home Depot · WebFlux").

**Experience timeline.**
- A vertical line draws itself as you scroll (scroll-linked).
- Each role card shows the company, title, dates and top bullets. "Show more" expands the rest with a layout animation.
- Tech tags inside a role light up when hovered.

**Projects.** These are the signature pieces. Each is a large panel with its own animation and short copy (what it does, two technical highlights from the resume, and a tech list).

- **StormWatch (real-time hurricane alert tracker)**
  - *Scroll:* as the panel enters, the background darkens like an incoming storm and rain begins (canvas particles, wind angle tied to scroll speed). Partway through, an SVG hurricane spiral forms over a stylized Florida outline and slowly rotates.
  - *Hover/tap:* rain gets heavier and the cursor works like an umbrella, pushing drops aside nearby. Alert "pins" pulse on the map, and hovering one shows a mock NWS-style alert card.
  - *Story beat:* duplicate alerts visibly merge into one, a nod to the Redis deduplication.
  - Mobile: rain intensity follows scroll, and tapping a pin opens its card.
- **CDC Lakehouse (change data capture pipeline)**
  - Table rows (insert/update/delete, color-coded) stream from a "Postgres" table through a "Kafka" pipe and stack into day-partitioned "Parquet" tiles as you scroll.
  - Deleted rows stay as ghosted outlines ("deleted rows stay auditable").
  - Hovering a tile shows its offset range, a nod to "files named by offset range, no duplicates on replay".
- **PlateWiz (AI nutrition tracker, Google Play)**
  - A stylized meal illustration gets "scanned" (a sweeping line), then calories, macros and a health score count up beside it.
  - Hovering cycles through the six ways to log a meal.
  - It links to `platewiz.app` (that is a product, not a repo, so it's allowed).

**Skills.** Show grouped, typographic lists (Backend, Streaming & Data, Cloud & DevOps, Security, Front end, Testing, AI tools), not logos. Hovering a skill highlights every role and project on the page that uses it (or shows a "used at Citi, StormWatch" note), so skills connect to evidence.

**Contact (closing call to action).** A large headline (e.g. "Hiring for a backend or full-stack role? Let's talk."), a prominent email button, and LinkedIn and GitHub links. Add a "copy email" button with a confirmation tick, for recruiters who don't use mail apps.

### 5.3 Motion system
- Shared motion settings (durations, easings, springs) live in one file, so the whole site moves consistently. Use springs for interactive feedback and eased tweens for reveals.
- Section reveals are subtle: short distances and quick, never the same fade-up repeated on every element.
- Every effect is checked with `useReducedMotion` (or similar), and every canvas loop stops when off screen.
- No scroll-jacking: native scrolling always works.

### 5.4 Visual direction
Exact type, palette and composition are **left to the Taste Skill's art-direction step**, within the anti-goals above. The builder's starting proposal is a dark "control room / weather radar" mood that fits streaming systems and StormWatch, with one strong accent color and an editorial typeface pairing. The Taste Skill may override this.

### 5.5 SEO and sharing
- Page title and description built from the name and role.
- Open Graph and Twitter image, a static designed card generated at build time or hand-made.
- `Person` JSON-LD with the name, job title, and LinkedIn and GitHub as `sameAs`.
- `robots.txt` and `sitemap.xml`.

## 6. Verification
- `next build` with static export succeeds with no type or lint errors.
- Playwright screenshots at 390px (phone), 768px and 1440px, reviewed in the Taste Skill's look-and-fix loop.
- Reduced-motion run: all content visible, no decorative animation.
- Keyboard-only run: every link and interaction reachable, focus visible.
- Lighthouse (mobile) meets the budget in section 3.
- Content check: every claim on the site traces back to the resume.

## 7. Calls made by the builder (Claude), not the user
- Employers (Citi, The Home Depot, Vonic Edtech) are named, as they are on the resume.
- No contact form. Contact uses mailto, copy-email, LinkedIn and GitHub.
- Phone number left off the site.
- Single page with anchor navigation, not separate project pages.
- Hero "event stream" and the CDC Lakehouse / PlateWiz animation concepts.
- Dark radar-style starting mood (may change after the Taste Skill's art direction).
- Deployment: the build produces a Vercel-ready static site. Connecting the user's Vercel account and domain is a separate step the user does or approves.

## 8. Left to the builder
- Final copy polish within the resume's facts.
- Exact palette, fonts and spacing (from the Taste Skill).
- Canvas or SVG choices per effect, within the performance budget.
- File and component layout.
