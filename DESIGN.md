# DESIGN.md — Obede Dintala · The Live System Whiteboard

## 1. Brief & Assumptions

- **Subject:** Obede Dintala, Software Engineer from Angola.
- **Real sources:** `https://obede-dev.vercel.app` and public GitHub `https://github.com/obedeDintala123`.
- **Audience:** Hiring engineers, technical leads, founders, and freelance clients looking for full-stack web and API engineering craft.
- **Site job:** Showcase real web applications, backend API design, and systems fundamentals through an interactive, memorable portfolio, and make reaching out effortless.
- **Language:** English (matching the existing `obede-dev.vercel.app` portfolio).
- **Stack:** Existing Astro 7 + React 19 + Tailwind v4 project (`pnpm`), extended with `@astrojs/sitemap`, `gsap` (including ScrollTrigger & SplitText), `lenis`, and `roughjs` (for deterministic hand-drawn Excalidraw geometry rendered to clean SVG).
- **Explicit assumptions / placeholders to note for owner:**
  - Exact project timelines, team sizes, and business metrics are omitted unless verified on `obede-dev.vercel.app` or GitHub (all 5 projects are real 2026 live deployments; detailed case-study prose frames the verified architecture and engineering problem/solution honestly without invented KPIs or client logos).
  - No portrait photo was bundled into this repo; the About visual uses a hand-drawn Excalidraw system-node avatar/spec card (marked clearly so Obede can swap in a real photo later if desired).
  - Production URL set to `https://obede-dev.vercel.app` (from the user's message).

---

## 2. Concept Card

```
Idea:        Obede Dintala's portfolio is a live Excalidraw system whiteboard where every page is an API route and scrolling dispatches a request across his real engineering stack.
Metaphor:    An infinite architectural whiteboard wired with HTTP endpoints, hand-drawn nodes, selection handles, and live request/response traces.
Signature:   One scroll-and-pointer Request Driver that traces a live packet from hero through selected work, interactive system topology chapters, engineer spec sheet, and POST /contact, paired with scramble-decoded HTTP route transitions between pages.
Emotion:     Sharp, tactile, playful yet unmistakably engineered — the satisfaction of watching a clean system diagram come alive on paper.
Motion verb: Sketch, snap & route (strokes draw in, selection handles lock at corners, packets route along connectors, endpoints scramble-resolve to 200 OK).
Screenshot:  The hero whiteboard frame: crisp dot-grid paper, Obede Dintala inside an indigo Excalidraw selection box with 4 corner handles, hand-drawn arrow pointing to GET /v1/engineer → 200 OK, and live miniature architecture nodes floating around the board.
```

**Why this beats the alternatives:**
- vs. *Git commit graph* (too generic for any dev; ignores Excalidraw).
- vs. *Pure OpenAPI spec sheet* (too dry; steals endpoint syntax & response drawer into this concept instead).
- **Portability score: 2/5** — anchored specifically in Obede's full-stack + REST API + C systems background and Excalidraw's visual language.

---

## 3. Art Direction System (Excalidraw Design System)

### Palette (named by role, AA-verified)

| Role | Token | Value | Contrast / Usage |
|---|---|---|---|
| Canvas Ground | `--c-bg` | `#fbfbfd` | Excalidraw whiteboard paper + subtle 24px dot grid (`#dcdce8`) |
| Elevated Surface | `--c-surface` | `#ffffff` | Toolbar pills, node cards, response inspector |
| Ink | `--c-fg` | `#1b1b1f` | Primary Excalidraw ink (~16.8:1 on `#fbfbfd`) |
| Muted Ink | `--c-muted` | `#525260` | Annotations, secondary text, meta (~7.5:1 on `#fbfbfd`) |
| Hairline / Connector | `--c-line` | `#c8c8d6` | Structural dividers, idle arrows |
| Signature Accent | `--c-accent` | `#5b56d6` | Excalidraw indigo tuned for WCAG AA (~5.1:1 with white ink) |
| Soft Selection Wash | `--c-accent-soft` | `#ececf9` | Active toolbar tool, selection fill, marker highlight |
| Node Blue (Client) | `--n-blue` / `--n-blue-ink` | `#e0edff` / `#1d4ed8` | Frontend / UI nodes |
| Node Violet (API) | `--n-violet` / `--n-violet-ink` | `#ebe9ff` / `#4c47c2` | API / Gateway / NestJS nodes |
| Node Green (Data) | `--n-green` / `--n-green-ink` | `#d3f9d8` / `#166534` | Database / PostgreSQL / MySQL nodes |
| Node Yellow (Systems) | `--n-yellow` / `--n-yellow-ink` | `#fff3bf` / `#854d0e` | C core / caching / foundations nodes |
| Node Coral (404 / Warn) | `--n-coral` / `--n-coral-ink` | `#ffe3e3` / `#a61e1e` | Broken routes, 404 canvas |
| Dark Canvas / Curtain | `--c-curtain` / `--c-dark-bg` | `#121216` | HTTP route transition sheet & dark whiteboard footer (`#f4f4f8` ink) |

### Typography

- **Hand-drawn Whiteboard Voice (`--f-sketch`):** `Excalifont` (official Excalidraw font, self-hosted `woff2` in `public/fonts/`). Used for hand-drawn annotations, arrow labels, node titles, hero sketch callout, and section accents.
- **UI & Editorial Display/Body (`--f-body`):** `General Sans` (Fontshare, self-hosted `woff2` weights 400, 500, 600, 700). Crisp, legible neo-grotesk matching modern product-tool UI with strong display contrast.
- **Endpoints & Specs (`--f-mono`):** `JetBrains Mono` (Google OFL, self-hosted `woff2` weights 400, 500, 600). Used strictly for HTTP methods, API routes, status codes (`200 OK`), latency, JSON payloads, coordinates, and tabular indexes.

Fluid type scale:
- `--t-mega`: `clamp(3.1rem, 1.1rem + 8.5vw, 9rem)` (tight `-0.04em` tracking, `0.94` leading)
- `--t-xl`: `clamp(2.2rem, 1.35rem + 3.4vw, 4.5rem)`
- `--t-l`: `clamp(1.5rem, 1.15rem + 1.4vw, 2.5rem)`
- `--t-m`: `clamp(1.15rem, 1.05rem + 0.5vw, 1.45rem)`
- `--t-body`: `clamp(1rem, 0.96rem + 0.16vw, 1.1rem)` (`line-height: 1.58`, measure `<= 62ch`)
- `--t-s`: `0.875rem` · `--t-xs`: `0.75rem`

### Grid, Rhythm & Shape

- **Grid:** 12-column desktop CSS Grid (`--gutter: clamp(1rem, 0.7rem + 1.4vw, 2.5rem)`), 4 columns on 390px phone.
- **Shape rule:** Excalidraw uses soft-hand-drawn rounded rectangles (`--radius: 10px` on toolbar/cards, `0px` on selection-box resize handles, `999px` only on connector ports/status dots).
- **Fixed Chrome (four corners / Excalidraw UI):**
  - Top center: compact floating **Excalidraw Tool Toolbar** (`1` Home, `2` Work, `3` System, `4` About, `5` Contact) with active lavender state and smooth hide/show on scroll if needed (always accessible, never collides with content).
  - Top left: brand mark `OD` sketch node (returns home).
  - Top right: compact live status pill (`200 OK` / current route indicator) or Mobile `Menu` button.
  - Bottom left: Excalidraw canvas coordinate bar (`x: 0 · y: 0 · zoom 100%`) — steps aside on mobile / dark footer.
  - Bottom right: live scroll route readout (`GET /work · 42%`).

### Micro-Interactions (one treatment per role)

- **Primary buttons / CTAs:** Indigo selection-box snap (4 corner handles appear + fill sweeps smoothly on hover/focus; `:active` scales `0.97`).
- **Toolbar nav links:** Inner label roll + soft lavender tool-slot activation (`aria-current="page"` persists active fill).
- **Project node cards:** Deterministic Rough.js SVG frame; on hover/focus, 4 corner resize handles lock on, sketch offset shadow shifts outward, and cursor follower displays `GET /200`.
- **Inline text links:** Persistent sketch underline rising into soft lavender highlight band on hover/focus.
- **Utility links (footer socials):** Crisp color/underline transition.

### Idle State

- Live data-packet pulse gently travels along the hero hand-drawn connector SVG on `gsap.ticker` (paused off screen and disabled under `prefers-reduced-motion`).
- Crosshair coordinate readout updates softly with pointer movement (or scroll velocity on touch).

### Motion Choreography (Carmelo Bisignano-inspired)

1. **Preloader (`<= 1.8s` real progress):** Minimal whiteboard boot sequence (`HANDSHAKE → MOUNTING CANVAS → 200 OK`) with hand-drawn indigo progress stroke drawing across `000 → 100`.
2. **Hero Sticky Stage (`150svh`):** Strong poster first frame. Scroll gently scales the hero selection box, traces the outgoing SVG connector downward, and dispatches the request packet into the Work board.
3. **Scramble-Decode Route Transitions:** Clicking internal links sweeps the dark `#121216` blueprint curtain over the viewport while scramble-decoding the target endpoint (`GET /work/stock-manager-api → 200 OK`) in parallel with Astro's ClientRouter fetch.
4. **Sticky System Design Topology:** Scrolling through 4 architecture chapters on the left dynamically routes active edges, highlights node clusters, and swaps the live JSON response inspector on the sticky Excalidraw canvas on the right (also clickable/keyboard operable at any time).
5. **Velocity-Linked Stack Marquee:** Hand-drawn tech badges drift continuously and accelerate/reverse subtly with Lenis scroll velocity.
6. **Project View Toggle (Canvas Grid ↔ API Index):** Switch smoothly between asymmetric sketched node cards and OpenAPI-style endpoint rows (`GET /projects/stock-manager-api`) with a cursor-following schematic preview on desktop.

---

## 4. Section Composition Plan (ASCII Wireframes)

```
[HOME /]
+------------------------------------------------------------------+
| [OD]          [1 Home | 2 Work | 3 System | 4 About | 5 Contact] |
|                                                                  |
|  GET /v1/engineer -> 200 OK              [o Client]              |
|  +---------------------------+               |                   |
|  |  Obede                    |---->----------+                   |
|  |  Dintala                  |               v                   |
|  +---------------------------+      [ API Gateway ]              |
|  Software Engineer · Angola               |                      |
|  [Inspect work]  [POST /contact]          v                      |
|                                     [ PostgreSQL ]               |
|  ~ ~ ~ scroll dispatches request packet downward ~ ~ ~           |
+------------------------------------------------------------------+
| SECTION 2: SELECTED WORK (Canvas Grid <-> API Spec Index toggle) |
|  // selected_work[]                    [Canvas] [API Index]      |
|  +-------------------------+   +-----------------------+         |
|  | GET /stock-manager-api  |   | GET /clothing         |         |
|  | [rough arch diagram]    |   | [rough arch diagram]  |         |
|  +-------------------------+   +-----------------------+         |
|         +-----------------------+  +-----------------------+     |
|         | GET /blog             |  | GET /produtech        |     |
|         +-----------------------+  +-----------------------+     |
|  +---------------------------------+                             |
|  | GET /yummy                      |                             |
|  +---------------------------------+                             |
+------------------------------------------------------------------+
| SECTION 3: INTERACTIVE SYSTEM ARCHITECTURE (Sticky Narrative)    |
|  Chapter 01: Client & UI     |  [Sticky Excalidraw Topology]     |
|  Chapter 02: API & Domain    |    Client --> API --> DB          |
|  Chapter 03: Data & Storage  |    Active packet pulses here      |
|  Chapter 04: C Foundations   |  [Live JSON Response Inspector]   |
+------------------------------------------------------------------+
| SECTION 4: TECH STACK VELOCITY MARQUEE                           |
|  [TypeScript] [React] [Next.js] [Astro] [NestJS] [PostgreSQL]... |
+------------------------------------------------------------------+
| SECTION 5: ABOUT SNAPSHOT (Asymmetric Pair)                      |
|  [Sketched Engineer Node]    Bio (real copy from obede-dev)      |
|                              [GET /about -> full spec]           |
+------------------------------------------------------------------+
| FOOTER (Dark Excalidraw Mode #121216) — POST /contact            |
|  HAVE A SYSTEM TO BUILD?                                         |
|  LET'S TALK   [Copy email -> 200 COPIED]   [mailto]              |
|  GitHub · LinkedIn · Instagram · © 2026 Obede Dintala            |
+------------------------------------------------------------------+

[CASE STUDY /work/<slug>]
Hero endpoint bar (GET /projects/<slug> · 200 OK) -> Title & Summary
-> Custom Rough.js System Architecture Diagram for that project
-> Problem / Approach / Architecture Breakdown / Stack
-> Live Demo & GitHub links -> Continuous Next Endpoint card

[ABOUT /about]
Engineer Spec Sheet (JSON/diagram dual view) -> Bio -> Core Stack Matrix
-> Engineering Foundations (42 C projects: libft, ft_printf, get_next_line, push_swap)
-> Direct Contact CTA

[404 /404]
Coral Excalidraw error node: "404 ROUTE_NOT_FOUND"
Broken dashed arrow + hand-drawn note + "GET / -> 200 OK" back home.
```

---

## 5. Genericness Test

- Would a generic model land here? **No:**
  - Removed generic dark neon / purple-blue gradient SaaS hero.
  - Removed identical rounded shadow card grids.
  - Replaced stock placeholder text and fake metrics with Obede's actual Angola location, real projects (`Stock Manager API`, `Clothing`, `Blog`, `Produtech`, `Yummy`), and verified C foundations.
  - Replaced generic `fade-up` scroll animations with an Excalidraw-native **Request Driver** (selection handles, rough SVG sketching, live packet tracing, endpoint scramble transitions, and interactive system topology).
