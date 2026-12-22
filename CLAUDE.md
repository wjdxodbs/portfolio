# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run lint     # Run ESLint
```

No test framework is configured.

## Architecture

### Routing & Layout

- **App Router** with a `(withHeader)` route group — pages inside inherit the header layout automatically. Pages outside (e.g., `not-found.tsx`) render without the header.
- Pages: `/` (Home), `/projects`, `/contact`

### File Colocation Pattern

Each page owns its dependencies inside its folder:

```
app/(withHeader)/projects/
  ├── page.tsx
  ├── _components/   ← page-specific components
  ├── _hooks/        ← page-specific hooks
  ├── _types/        ← page-specific types
  ├── _constants/    ← static data
  └── _utils/        ← helper functions
```

Shared components live in `src/components/` (layout, ui, common, icons).

### Server vs Client Components

- Default to **React Server Components**. Add `"use client"` only for components with event handlers or hooks.
- When a section needs interactivity, split it: keep the outer section as a Server Component and extract only the interactive part into a separate Client Component (e.g., `Hero.tsx` stays server; `BadgeCanvas.tsx` (3D badge) is a `"use client"` component). Prefer CSS when it can do the job without JS — the `HeroStats` count-up is pure CSS, so it stays a Server Component.
- All interactive components (modals, cards with toggle, copy buttons, typewriter) are client components.
- Heavy client-only components (e.g., `ProjectModal`) use `next/dynamic` with `ssr: false` to exclude them from the initial bundle.

### Styling

- **CSS Modules only** — one `.module.css` per component.
- CSS class names use **camelCase** (e.g., `.groupLabel`) for dot-notation access (`styles.groupLabel`).
- Design tokens (colors, spacing, etc.) are defined as CSS variables in `globals.css`. Use `var(--token-name)` whenever a token exists — never re-type a value that is already tokenized.
- A value used in exactly one place is **not** a token. Write it inline at the use site. `globals.css` holds values shared across components or whose meaning is global (z-index order, radius/transition scales); a component-specific one-off (`--close-btn-bg-hover`) belongs in that component's `.module.css`, not in `:root`. The rule bans magic numbers, not local values.
- Badge/chip padding uses `--badge-padding-md` (4px 10px) — don't hardcode.
- **Accent & no-neon policy**: the accent is amber `var(--accent)` (`#d9a55b`) on a neutral near-black background (`#0e0e0f`). Use the accent as **fill and line** (button backgrounds, rules, focus rings, text emphasis) — never as a glow. Do **not** add new glow effects (zero-offset colored `box-shadow`/`text-shadow` halos, accent `radial-gradient` light pools); they read as AI-template neon. Glows have been removed from the codebase. Responsiveness comes from motion (lift, border-color change, underline draw), not light. The Hero "즉시 입사 가능" status dot is static (the earlier expanding-ring ping was dropped with the Hero redesign); the 3D ID badge is the Hero's only motion focus. When a translucent accent or background tint is needed, derive it with `color-mix(in srgb, var(--accent) N%, transparent)` instead of hardcoding rgba.
- Hover styles go inside `@media (hover: hover)` (the global `a:hover` amber included). Touch devices keep `:hover` on the last tapped element — even after navigating back — so an unguarded hover background or color sticks.
- Accordion/expand animations use `grid-template-rows: 0fr → 1fr` pattern (not `max-height`).

#### Responsive: `@media` 우선

- **Breakpoints**: only `640 / 768 / 1024` with `max-width` (mobile breaks down from desktop base). No new breakpoints.
- **Default approach**: use `@media` breakpoints for responsive values (font-size, padding, gap). Discrete step changes match industry standard and align with designer-spec workflows.
- **Body text rule**: do not shrink body/clickable text (`~14-16px`) on mobile — only large display/heading text needs to shrink. Touch targets must stay ≥ 44px.
- **Fluid `clamp()` token**: `--section-padding` is the only `clamp()` token left in `globals.css`; it is retained for section-level spacing where fluid scaling is intentional. Do **not** introduce new `clamp()` values in components — use `@media` instead (headings use discrete size steps).
- **Discrete layout changes** (grid columns, flex-basis 100%, flex direction, show/hide, hover-capability) use `@media`. A non-standard breakpoint (e.g., 480px) is allowed **only** when the change is genuinely discrete and the standard 640px branch would degrade UX — current examples: `ProjectModalInfoGrid.module.css` and `ProjectModalSection.module.css` each keep a 480px branch for grid/flex layout changes.
- **Container size limit** (e.g., modal width) uses `min(100vw - n, max)`. ProjectModal demonstrates the canonical pattern: `width: 100%; max-width: 960px;` on the modal lets the overlay's `padding: clamp(...)` handle the breathing room automatically.
- **No `html` font-size scaling**: the root font-size is not adjusted via `@media`. `rem` values are stable across viewports, and component-level fonts use `@media` for responsive adjustment.

#### Header Bar

The header is a solid bar docked to the top edge, full width, with a 1px `var(--border)` rule at the bottom — the same line grammar as the home ledgers. No pill, glass, blur or shadow.

- Height is `var(--header-height)` (60px, 52px at 768 in `globals.css`), rule included (`border-box`). Don't set it per component; Hero padding, the fallback badge position and `scroll-margin-top` derive from it.
- `.nav` re-builds the container (`max-width: var(--container-width)`, `padding: 0 var(--container-padding)`), so the logo's left edge lines up with the Hero and ledgers. `.navList` pulls itself right by the link padding (`--link-pad-x`: 16px, 10px at 768, 6px at 640) so the last link's **text** ends on the container edge — keep the margin and padding tied to that one variable.
- Links fill the bar height (touch target 51–59px). Active = amber text + a 2px amber underline sitting on the bottom rule; hover (inside `@media (hover: hover)`) = foreground text + a dimmed gray underline (50% `--foreground-secondary`, one step below the amber). The underline's `scaleX` transition is off under `prefers-reduced-motion`. No numbers or uppercase on page links (the section index `01 Stack` already owns numbering).
- At 640px only the logo (`1rem`) and link padding (6px) shrink so the logo and 3 links fit a 320px phone (content 288px); link font size stays. `.logo` has `flex-shrink: 0` so a tight row never squeezes the SVG out of proportion — if links are added, re-measure at 320. The logo and links draw their focus ring inside (`outline-offset: -2px`): the 52px bar leaves no room for an outer ring.

#### Section Padding

`--section-padding` uses `clamp(60px, calc(10.42vw - 6.67px), 100px)` for responsive spacing — no media query override needed.

#### Section Background Pattern

Home page sections are separated by color, not by a divider line or a glow. Rhythm comes from alternating section backgrounds: Hero and Experience sit on `--background`, Stack on `--background-alt` (one subtle step lighter). Boundaries are blended, not hard: an alt section uses `--section-fade-alt`, which fades from `--background` over `--section-blend` (160px) at **both** its top and bottom edge; base sections need no background of their own (no `border-top`). Because the alt section owns both edges, the space above and below its content looks symmetric however short the section is — a top-only fade made a short section look top-light and bottom-heavy. A new home section continues the alternation: alt sections use the token, base sections stay plain.

Home order is Hero → Stack → Experience (kept deliberately: with a single short career entry, the stack leads). When reordering or adding a section, update together: the `SectionHeader` `index` numbers, the `SECTIONS` array in `SectionDots.tsx`, and the alt/base background + fade token alternation.

#### CSS Keyframe Rule — Critical

CSS Modules scope `@keyframes` names locally. A CSS Module **cannot** reliably reference keyframes defined in `globals.css`. Any `@keyframes` used within a `.module.css` file must be **defined in that same file**. `globals.css` may also define them for reference, but each module needs its own copy.

```css
/* ✅ Correct — keyframe defined locally in the same module */
@keyframes fadeInUp { ... }
.visual { animation: fadeInUp 0.8s ease forwards; }

/* ❌ Wrong — .visual will stay invisible if fadeInUp is only in globals.css */
.visual { animation: fadeInUp 0.8s ease 0.2s forwards; opacity: 0; }
```

This is especially dangerous when `opacity: 0` is set explicitly — without the animation running, the element is permanently invisible.

#### JS/CSS Duration Sync

When a JS timer and a CSS animation must share the same duration, sync them via an existing transition token — don't hardcode the value in both places:

- `TOAST_DURATION = 2000` (ms) ↔ `var(--transition-loop)` = 2s
- `MODAL_CLOSE_DURATION = 300` (ms) ↔ `var(--transition-normal)` = 0.3s

If no existing token matches, add a named variable to `globals.css` and reference it in both the CSS and the JS constant's comment.

### Component Patterns

- **`CtaButton`** requires an `as` prop (polymorphic) — renders as any element or component. `as` is mandatory (no default element) so a CTA never silently renders as a non-interactive `<div>`. Use `as="a"`, `as="button"`, or `as={Link}` for Next.js navigation. **Never wrap `<CtaButton>` in a `<button>`, `<a>`, or `<Link>` tag** — `Link` renders as `<a>`, which is the same violation.
- **`SectionHeader`** accepts an `as` prop to control the heading level (`as="h1"` on page-level sections). Its uppercase index/label caption (0.75rem, letter-spacing 0.15em) is the spec for the home page and page headers — Hero `.statLabel` uses the same size and tracking (lighter weight only). The modal `.infoLabel` is a separate, older spec not yet aligned.
- **Scroll motion**: the section header rule is the only scroll-triggered motion; the ledgers (Stack, Experience, Projects, Contact) are static by choice. Group fadeUp (the old `AnimateOnScroll` wrapper, now deleted) and ledger row-line drawing were both tried and dropped: a fade hides keywords from a recruiter who skims or jumps in via an anchor, and it read as a delay rather than motion. Don't add a text fade to ledger groups. If a scroll trigger is needed again, fire when the element's top crosses 10% above the viewport bottom (`threshold: 0` + `rootMargin: "0px 0px -10% 0px"`), not at a visible ratio — a ratio leaves an element taller than the screen blank while it is already in view.
- **`SectionHeader` rule**: the line right of the heading is `SectionRule` (`"use client"`), so the header text stays a Server Component and is visible from first paint (no fade). The line draws left-to-right once (`scaleX`, `--transition-slower`) when it crosses 10% above the viewport bottom; every section and page header (home, Projects, Contact) gets it. Under reduced motion it is drawn from the start. Without JS (`@media (scripting: none)`) it is drawn from the start too.
- **`ProjectThumbnail`** renders the modal thumbnail (fixed height, rounded top). It takes `project` and `sizes` only. The project list draws its own thumbnail inline (`ProjectList`), so this component is intentionally modal-scoped — do not re-add a `variant` prop for a second consumer that doesn't exist.
- Icons use **lucide-react**. Import named exports directly: `import { Mail, X } from "lucide-react"`. Always pass `size` and `aria-hidden="true"` props (e.g., `<Mail size={16} aria-hidden="true" />`). Do not create custom SVG icon components or inline SVGs.
- **`SectionDots`** (`src/app/_components/SectionDots.tsx`) — `"use client"` fixed-position dot navigation on the right side of the home page. Uses `IntersectionObserver` to track active section and anchor links (`<a href="#section">`) for navigation. Hidden at 1024px and below (`display: none`), so its hover rules only matter on wide screens — they still sit inside `@media (hover: hover)`. `page.tsx` renders it **after** the last section (it is `position: fixed`, so the position doesn't change) so Tab reaches the Hero CTAs first — keep it last when adding sections. The active dot carries `aria-current="location"`. Only rendered on the home page, not on Projects/Contact.
- **Logo** `<Portfolio/>` is JetBrains Mono SemiBold converted to outlines (no `<text>`: an SVG loaded as `<img>` or drawn on a canvas can't use web fonts). `public/logo.svg` (amber brackets, light text) is the header logo; `public/logo-ink.svg` (`badge.logoSrc`, one ink color) is drawn on both ID badges. They share one shape — regenerate both together, then re-capture the badge poster. Their fills are copies of `--accent`, `--foreground` and `--background` (an `<img>` SVG can't read CSS variables), so changing those tokens means regenerating the SVGs. Size comes from the parent's `font-size` with the image at `height: 0.94em` (the outline box height).
- Static data (projects, stack groups, experience, Hero notes in `heroNotes.ts`) lives in `_constants/` and is imported directly — no props drilling.
- Shared UI strings (labels, button text) live in `src/app/_constants/labels.ts`.
- Data consumed by more than one page is promoted out of the page folder into `src/app/_constants/` + `src/app/_types/` — `contact.ts` is shared by the Contact page, the Hero resume CTA and the ID badge (`BadgeCard`/`BadgeScene` render the email). `resume` holds the PDF path and download file name so both download the same file under the same name. Never re-type a contact value inline.

### Scroll Behavior

- `html` has `scroll-behavior: smooth` in `globals.css` for smooth anchor navigation, reset to `auto` under `prefers-reduced-motion: reduce`.
- `layout.tsx` has `data-scroll-behavior="smooth"` on `<html>` — this is a Next.js 16 attribute that temporarily sets `scroll-behavior: auto` during page navigation to prevent smooth scroll-to-top on route changes, then restores smooth. **Do not remove** — without it, navigating from a scrolled page causes a visible smooth scroll to top before the new page loads.
- All sections have `scroll-margin-top: calc(var(--header-height) + 16px)` via `section[id]` selector in `globals.css` to account for the fixed header bar.
- `html` has `scrollbar-gutter: stable`: with a classic (Windows, 15px) scrollbar, the header and content no longer shift when the project modal locks scroll (`body` `overflow: hidden`) or when moving between a scrolling page and a short one (Contact at wide widths). Trade-off: on a short page the right 15px gutter stays empty (same color as the background), so the header's bottom rule stops 15px short; under an open modal that strip isn't dimmed (fixed elements can't paint into the gutter). Overlay scrollbars (macOS, iOS, Android) are unaffected. Don't add JS scrollbar-width compensation on top.

### Contact Ledger

- The Contact page uses the same ledger grammar as the home Experience section (group label column in amber, `dl` rows, baseline alignment, 1px rules) instead of glass cards. Its `.group`/`.groupLabel` compose the shared `Ledger.module.css` (see Stack Ledger). The row name column is intentionally narrower (112px, 96px at 1024) than Experience's and is not a token.
- Ledger links override the global `a:hover` amber (`.link:hover { color: inherit }`); hover responds with the underline and icon turning amber, inside `@media (hover: hover)`.
- `CopyButton` takes `value` and `label` (`aria-label` becomes "`label` 복사"). Copy success and failure both show a toast (failure on a neutral surface, not amber) and the toast itself is the announcement: it renders inside an always-mounted `role="status"` span (no separate screen-reader text). The toast sits right of the button; at 640px it moves above the button so it never causes horizontal scroll.

### Hero & 3D ID Badge

- `Hero.tsx` renders `<section id="hero" className={styles.stage}>` containing the Hero block (`.hero`: status, h1, lead, `HeroStats`, CTAs), the notes band below it (`.notes`, 3 columns from `heroNotes.ts`; 1 column with a 40px label cell at 768px), and `BadgeCanvas`. The canvas covers both the Hero and the notes band, so the badge can be dragged over the notes and is clipped at the section bottom.
- `--hero-min-height` on `.stage` (760px, 640px at 1024px, 0 at 768px) sets the Hero height **and** the badge size: `BadgeScene` reads it with `getComputedStyle` and uses `camera.setViewOffset` so the frustum is Hero-high while the canvas extends lower. Changing the Hero height resizes the badge.
- Text sits above the canvas (`z-index: 1`) with `pointer-events: none` on containers and `auto` only on the text children, so empty space passes through to the badge. Keep that pattern when adding Hero content.
- `BadgeCanvas` loads `BadgeScene` (three.js + rapier) via `next/dynamic` `ssr: false`, only when `WEBGL_QUERY` (`not all and (max-width: 768px)`) matches — phones get no badge. That query must stay the exact inverse of the 768px blocks in `Hero.module.css` and `BadgeCanvas.module.css`.
- While the ~1MB 3D chunk loads, `public/badge-poster.webp` fills the spot from first paint: a transparent screenshot of the resting 3D badge (cords included), so it looks identical. It fades out when `BadgeScene` calls `onReady` (first frame `Badge` draws). The 3D card starts in that same resting pose (straight cord, `START_DROP` = measured stretched segment length, no sideways lean), so nothing moves at the swap. Phones don't download it: a hidden lazy `<img>` is still fetched (measured in Chromium), so it sits in a `<picture>` whose `<source media={WEBGL_QUERY}>` serves the poster and whose fallback `<img>` is an empty data-URI GIF (props from `getImageProps`). A `<link rel="preload" media={WEBGL_QUERY}>` (hoisted to `<head>` by React) fetches it early on wider screens, since a lazy image isn't requested until layout. `START_DROP` is measured too — re-measure it when gravity, segment length, damping or the physics step change. `<Physics>` mounts without waiting for the textures so the rapier WASM initializes in parallel. `PauseWhenOffscreen` switches the R3F `frameloop` to `never` while the canvas is out of view, so rendering and physics stop below the Hero.
- **Re-capture the poster** whenever the badge's look changes (`badge.ts` text or photo, texture drawing, materials, lights, cord/case shape, gravity, segment length, camera, anchor ratios). At 1440×900, DPR 2: let the 3D badge come to rest, hide everything but `#hero canvas` with a transparent page background (`Emulation.setDefaultBackgroundColorOverride` alpha 0), and capture x = anchor ± 150, y = 0–666 → 600×1332, saved as WebP. The anchor is measured on the `#hero` width, not the window: with the 15px scrollbar the section is 1425px, so the anchor is 712.5 + 0.22 × 1425 = 1026 — centering on 1036.8 (window width) shifts the poster ~11px. If the size changes, update `width`/`height` in `BadgeCanvas.tsx` and the `300 / 760` ratio in `.poster`.
- If WebGL, the physics WASM or the chunk fails (`FallbackBoundary` → `failed`), the poster is removed and `BadgeCard` (CSS badge, click to flip) takes its place. Its position in `BadgeCanvas.module.css` mirrors `ANCHOR_X_RATIO` / `ANCHOR_X_MAX_RATIO` in `BadgeScene.tsx` — update both together.
- Badge text and image paths live in `src/app/_constants/badge.ts`, shared by `BadgeScene` (3D) and `BadgeCard` (fallback) so both cards always match. Hero doesn't use `.container`; it re-builds the same width with `--container-padding`, so its left edge lines up with the sections below.
- `HeroStats` uses `Hero.module.css` (`.stats`, `.statNum`, `.statLabel`, `.statCount`, `.statFinal`). It is a Server Component: the count-up is pure CSS — `--stat-n` is registered with `@property` as `<integer>` and animated from 0 to the number in `--stat-end` (inline style), drawn by `counter()` in `.statCount::after` (`aria-hidden`), on `--transition-slower` like the headline `lineUp`. It runs without JS; under reduced motion there is no animation, so the final value shows at once. Screen readers read the visually hidden `.statFinal` text instead. Values live in `STATS` in `HeroStats.tsx`.

### Experience Ledger

- Data lives in `src/app/_constants/experiences.ts` as `categories` (career → education → certificate → award). **Array order is display order.** Item shape: `{ title, period, organization?, sub?, projects? }` — `sub` is the text beside the name (role, 수료, 학점); career items carry `projects: { title, period, description, stack }[]`. Don't add fields for one-off display needs.
- Rendered as one ledger, not tabs (tabs hide content from recruiters who skim): each category is a group with its label in a left column (the section's only amber), career renders company → projects, the others render one-line rows (period | name, sub, org pushed right). DOM order stays name → org → sub; `order` rearranges it. At 768px rows break into two lines (period · org · sub, then name) via `display: contents` + `order`.
- Separators (`·`) between fields are CSS `::after` only — never type them in data or JSX. A `·` inside one field's text (e.g. `sub: "학사 졸업 · 학점 …"`) is content, not a separator. Periods render as `<time>`; the `—` between dates is added at render, data keeps `" - "` because `parsePeriod` splits on it. The shared `Period` (`src/components/common/Period.tsx`, also used by Projects) does this; it writes a same-month range once and leaves `현재` outside `<time>`.
- Body text uses `\u00A0` only to keep a proper noun from breaking at a line end (`App\u00A0Router`). Keep it as the escape text in data strings, not a literal NBSP character — the literal is invisible and gets lost on edit.
- All ledger classes live in `ExperienceList.module.css` (descendant selectors need one module); `.group`/`.groupLabel`/`.period`/`.description`/`.stack` compose the shared `Ledger.module.css`, and the career group overrides its padding as `.group.career` so it doesn't depend on CSS load order. Groups are plain `div`s with no scroll animation, same as Stack and Contact.
- `Experience.tsx` sorts **within each category** and **within each company's projects**, so career always stays on top; items are never date-mixed across categories.
- Sort key is the **end date**, ties broken by later start. `period` formats: `"YYYY.MM - YYYY.MM"`; a single date `"YYYY.MM"` (certificates, awards) counts as start = end; ongoing is `"YYYY.MM - 현재"` — the literal string `현재` sorts first.

### Stack Ledger

- `Stack.tsx` (`01 Stack`) lists technology **names only** — no descriptions, level scores, "can do / tried" tiers, expand/collapse or logos. Evidence of use lives in Experience and Projects; this section is a keyword index for recruiters who skim.
- Data is `stackGroups` (`{ label, names }[]`) in `src/app/_constants/stack.ts`. **Array order is display order.** A new name is one string; a new group is one object — no CSS change. Spell names exactly as in `projects.ts` `techStack` and `experiences.ts` `stack` (e.g. `TanStack Query`, not `Tanstack`).
- Same ledger grammar as Experience: amber group label column `var(--ledger-label-col)` and gap `var(--ledger-col-gap)` (112px/24px, 88px/16px at 1024, set in `globals.css`; stacked at 768). The gap token is every column gap inside a ledger (label↔content, period↔title, contact name↔value), not only the label gap. Never re-type the label column or column gap as raw px. The common row rules — grid, baseline, group padding (24px, 16px at 768), border, amber `.groupLabel`, and the stacked label `padding-bottom: 4px` at 768 — live once in `src/components/common/Ledger.module.css`, along with the `.period`, `.description` and `.stack` text styles that Experience and Projects share; Stack, Experience, Projects and Contact pull them in with `composes: group from "…/Ledger.module.css"` (relative path). Change shared ledger rules there; a module that overrides a Ledger property must use a more specific selector, since composed-module load order isn't guaranteed. Each module adds the first item's 10px top so the stacked label→content gap matches. Contact keeps 44px link rows; between 641–768px its rows are still two columns, so the first row drops its top padding there (restored at 640). That brings label→first link text to ≈10–15px, close to the home ledgers' 13–16px (the 22px email link sits a little tighter). Names sit one step above the 16px rows of the other ledgers and well below the company name (1.125rem, 1.0625rem at 768, 1rem at 640). Unlike Experience/Contact, every Stack name is the same weight (no single lead item), so a bigger size makes the whole list outweigh the career evidence below it — 20px was tried and read louder than its neighbors. Separators `·` are CSS `::after` on the preceding item, so a wrapped line never starts with a dot.

### Projects Ledger

- `ProjectList` renders the Projects page as a ledger, one row per project: `[type label | logo | title · award, description, stack | period]`. Groups follow `PROJECT_TYPE_LABEL` (team → personal); inside a group, **the `projects` array order is display order** (personal: Portfolio stays first, then newest first). Adding a project is one object in `projects.ts` plus a logo file (and a `TECH_ICONS` entry for a new tech) — no CSS change. A 3-column grid was compared and dropped: it leaves holes unless every group is a multiple of 3.
- The logo column equals Experience's period column (168px, 148px at 1024; 104px at 640), so project titles start on the same x as on the home page. `.text` and the period use `align-self: baseline`, which makes the title the row's baseline — that is what aligns the amber type label and the period with it. Without it the label drops to the logo's bottom edge.
- Logos have different ratios; `.image` caps (`max-width: 84%`, `max-height: 60%`) even out their visual size. Don't add per-logo sizes. The tile is 16:10, and 4:3 at 640 so square logos don't shrink in the narrow column.
- The title is the only button (`aria-haspopup="dialog"`); its `::after` covers the row from logo to period, so the whole block is clickable and the focus ring wraps all of it. The button itself is passed as `triggerElement`.
- Hover: a 2px logo border (45% accent, drawn as an inset `outline` so the logo doesn't resize) and the arrow turning amber, as in Contact — the title keeps its color. `award` in `projects.ts` is the short name shown beside the title; the modal still reads `achievements`.

### Modal Pattern

`ProjectModal` is the reference implementation for accessible modals:

1. Loaded via `next/dynamic` with `ssr: false` (excludes from initial bundle).
2. Rendered via `createPortal` into `document.body`.
3. **Structure**: `.modal` uses `display: flex; flex-direction: column`. The close button sits at `position: absolute` inside `.modal`, and `.scrollArea` (`flex: 1; overflow-y: auto`) wraps the thumbnail + body so the button stays visible while content scrolls.
4. **Focus trap**: `useFocusTrap({ isActive, containerRef, initialFocusRef, onEscape })` — traps Tab/Shift+Tab within the container and calls `onEscape` on Escape key. The hook wraps `onEscape` in React 19.2 `useEffectEvent`, so the handler always calls the latest callback; do **not** add it to the effect's dependency array.
5. **Focus restore**: the opener element (`triggerElement`) is stored in parent state. On close, call `triggerElement?.focus()` before clearing state so keyboard users return to where they were.
6. **Exit animation**: `isClosing` state drives CSS exit classes on both the **overlay** (`.overlayClosing` → `fadeOut`) and the **modal** (`.modalClosing` → `scale + fadeOut`). A `setTimeout` matching `MODAL_CLOSE_DURATION` (synced with `var(--transition-normal)`) delays the actual unmount.

### WAI-ARIA Patterns

- **Dialog** (`ProjectModal`): the modal content div carries `role="dialog"`, `aria-modal="true"`, and `aria-labelledby` pointing to the visible `<h2 id="modal-title">` inside the modal. Do **not** put `role="dialog"` on the backdrop/overlay div.

### Metadata

Each page declares its own `export const metadata: Metadata` inline with `title`, `description`, `alternates.canonical`, and `openGraph` fields. The root layout (`layout.tsx`) owns the site-wide `metadataBase` and default metadata. The site origin comes from a single `SITE_URL` export in `src/app/_constants/site.ts` — import it, never re-declare `process.env.NEXT_PUBLIC_SITE_URL` locally. A page that sets `openGraph` replaces the layout's whole `openGraph` (shallow merge), so every page puts `OG_IMAGE` from the same file in `images`.

### Performance Memoization — Do Not Overuse

Do **not** reach for `React.memo`, `useCallback`, or `useMemo` by default. Only add them when a real performance problem has been observed and measured.

- **Skip them for**: simple prop passing, lightweight renders, static data display — which covers nearly everything in this portfolio.
- **Acceptable when**: a genuinely expensive computation (filtering, sorting large lists) needs caching, or a callback passed to a `memo`-wrapped child is causing measurable unnecessary re-renders.
- Reflexively wrapping every function in `useCallback` and every value in `useMemo` hurts readability and adds memoization overhead without benefit.

### TypeScript Conventions

- No `any`. Use proper types.
- `interface` for props and data shapes.
- `import type` for type-only imports.
- Use absolute imports via `@/` alias (e.g., `@/components/Header`).
- Derive union types from constant objects with `keyof typeof` (e.g., `TechName` from `TECH_ICONS`).

### Next.js Specifics

- **Async APIs**: `params`, `searchParams`, `cookies()` must be awaited (Next.js 15+ requirement).
- Images: use `next/image` with explicit `width`/`height` or `fill`.
- Navigation: use `next/link` for all internal links — via `CtaButton as={Link}`, not wrapping.
- External image domains allowed: `cdn.jsdelivr.net` (configured in `next.config.ts`).
- SEO: `sitemap.ts` and `robots.ts` auto-generate at build time.
