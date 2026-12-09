# Design System — *Militarism's Grip Over Peoples' Resources*

A feminist data story for APWLD. Scrollytelling web piece built in **SvelteKit + Tailwind CSS**, hosted on **Vercel**. This document is the single source of truth for tokens, type, components, motion and accessibility. The build pulls all narrative text from `STORY-DRAFT.md`; this file governs how it *looks and behaves*.

> **Design thesis.** The whole piece is one argument made in two colours. Cold **sage-green** is the militarised, structural register (the charts, the scale, the system). Warm **orange** is care and peace (the human, the alternative, the reversal). The reader should *feel* the argument shift from green to orange before they consciously read it. Restraint is the house style — endorsed references are Kontinentalist (scrollytelling), Visualizing Palestine (motif discipline), Lowy Institute (flow diagrams).

---

## 1. Brand foundations

### 1.1 Core palette

Two brand colours carry the story. Everything else is neutral scaffolding so the two-tone reading stays legible.

| Token | Hex | Role |
|---|---|---|
| `mil` (sage-green) | `#576A5C` | Militarised / structural. Default chart colour, structural UI, Beats 1–4 register. |
| `care` (orange) | `#E68A2E` | Care / peace. Callouts, the reversal in Beat 5, CTA, highlighted data points. |

### 1.2 Tints & shades

Generated around the two brand anchors so gradients, hovers and chart scales stay on-brand. Anchor = step `600` for `mil`, step `500` for `care`.

```
mil   50  #EEF1EF
      100 #D5DDD7
      200 #B0BDB4
      300 #889A8D
      400 #6B7E70
      500 #5E7163
      600 #576A5C   ← brand anchor
      700 #45534A
      800 #353F39
      900 #28302B
      950 #161B18

care  50  #FDF3E7
      100 #FAE2C6
      200 #F4C58D
      300 #EEA858
      400 #EA9740
      500 #E68A2E   ← brand anchor
      600 #CE7416
      700 #A85B12
      800 #804616
      900 #693A16
      950 #38 1C09
```

### 1.3 Neutrals (the "paper" the river runs on)

Warm-tinted greys, never pure black/white — this is a print-aware piece destined for MP rooms.

```
ink      #1C1F1D   body text on light
paper    #F7F5F0   default page background (warm off-white)
paper-dk #11140F   dark-section background (near-black, green-tinted)
mist     #E7E4DC   hairlines, card borders, muted fills
slate    #5B5F58   secondary text, captions, axis labels
```

### 1.4 Section background logic

The river runs darker as resources drain, then lifts at the reversal. Section backgrounds reinforce this without becoming literal:

| Beat | Background | Foreground text |
|---|---|---|
| Opening / Hero | `paper-dk` | `paper` |
| Beat 1 — rising tide | `paper` | `ink` |
| Beat 2 — same hands | `mil-50` | `ink` |
| Beat 3 — trade-off | `paper` | `ink` |
| Beat 4 — who pays | `mil-900` (the dry, dark stretch) | `paper` |
| Beat 5 — reversal | gradient `mil-900` → `care-50` (scroll-driven) | shifts dark→`ink` |
| CTA banner | `care-500` | `mil-950` |

### 1.5 Usage rules

- **Never** put `mil` and `care` at equal weight in the same view before Beat 5 — orange is rationed until the reversal so it *means* something when it floods in.
- Orange is the only colour permitted for the single highlighted data point in any chart (the "callout").
- Gradients are reserved for the river graphic and the Beat 5 transition. UI panels are flat fills.

---

## 2. Typography

### 2.1 Typefaces

| Role | Family | Notes |
|---|---|---|
| Display / headlines | **"Fraunces"** (variable serif) | Editorial, humane, a little warm — counters the cold subject. `opsz` + `wght` axes. |
| Body / UI | **"Inter"** (variable sans) | High legibility at small sizes, excellent for data labels and captions. |
| Data / mono accents | **"IBM Plex Mono"** | Big stat numbers, chart annotations, the count-up figures. |

Self-host via `@fontsource-variable/*` (no external font CDN — keeps the piece fast and offline-print-safe on Vercel). Subset to Latin; provide `font-display: swap`.

### 2.2 Type scale (fluid)

Use `clamp()` so headings breathe on large screens and stay readable on mobile. Tailwind utilities map to these.

| Token | clamp() | Use |
|---|---|---|
| `display` | `clamp(2.5rem, 6vw, 5rem)` | Hero title, the opening line |
| `h1` | `clamp(2rem, 4vw, 3.25rem)` | Beat titles |
| `h2` | `clamp(1.5rem, 2.5vw, 2rem)` | Sub-sections (the Beat 4 cases) |
| `stat` | `clamp(3rem, 8vw, 7rem)` | The big count-up numbers (mono) |
| `lead` | `clamp(1.25rem, 2vw, 1.6rem)` | Opening paragraphs of each beat |
| `body` | `1.125rem / 1.7` | Default reading text |
| `small` | `0.9375rem` | Captions, source lines, chart labels |
| `eyebrow` | `0.8125rem`, tracked `+0.08em`, uppercase | Beat labels ("BEAT 3 — THE TRADE-OFF") |

### 2.3 Reading measure & rhythm

- Body copy column: **max 62ch**, centred in the scroll column.
- Line-height: `1.7` body, `1.1` display, `1.3` h2.
- Generous vertical rhythm between scroll steps — each "step" needs whitespace so the sticky graphic has time to change. Min `60vh` of text per pinned-graphic step.

---

## 3. Layout

### 3.1 The scroll column

A single centred reading column (`max-w-prose`, ~680px) for narrative text, with **full-bleed breakouts** for sticky graphics, charts and illustrations.

```
┌─────────────────────────────┐
│        full-bleed hero       │
├──────────┬──────────────────┤
│  reading │  (whitespace)     │  ← narrative column, left/centre
│  column  │                   │
├──────────┴──────────────────┤
│   sticky graphic (full-bleed) ← pins while text steps
├─────────────────────────────┤
│        reading column         │
└─────────────────────────────┘
```

### 3.2 Sticky-graphic scrollytelling layout

Two patterns, both standard:

1. **Sticky-side** (desktop ≥1024px): graphic pinned to one half (`position: sticky; top: 0; height: 100vh`), text steps scroll past in the other half. Used for charts in Beats 1, 2, 5.
2. **Sticky-behind** (all breakpoints): full-bleed graphic pinned behind, text steps as translucent cards float over it. Used for the river spine and the Beat 4 case scenes.

On mobile, sticky-side collapses to sticky-behind (graphic on top, text below, or graphic pinned behind cards). Never side-by-side below 768px.

### 3.3 Spacing scale

Tailwind default 4px base, with named section rhythm:

- `--space-section`: `clamp(4rem, 10vh, 9rem)` between beats.
- `--space-step`: `clamp(3rem, 8vh, 6rem)` between scroll steps.
- Card padding: `clamp(1.25rem, 3vw, 2.5rem)`.

### 3.4 Breakpoints

Tailwind defaults; design targets:
- `sm` 640 — single column, graphics stack.
- `md` 768 — comfortable mobile-reading.
- `lg` 1024 — sticky-side scrollytelling activates.
- `xl` 1280 — max chart width; reading column stays fixed, margins grow.

---

## 4. Components

Svelte components, Tailwind-styled. Each maps to a structure in `STORY-DRAFT.md`.

| Component | Purpose | Key props |
|---|---|---|
| `<Hero>` | Full-bleed opening with the cover illustration + opening lines | `image`, `title` |
| `<Beat>` | Section wrapper; sets background register + eyebrow label | `id`, `label`, `bg` |
| `<Prose>` | Renders a narrative block from the markdown | `html` |
| `<Scrolly>` | Generic sticky-graphic + stepped-text controller | `steps[]`, `layout` |
| `<Step>` | One scroll step; emits `active` when in view | `index` |
| `<RiverSpine>` | The persistent morphing river (canvas/SVG), driven by global scroll progress 0→1 | `progress` |
| `<Chart>` | Datawrapper embed (responsive iframe) or native SVG chart | `id` / `src`, `title`, `static` (print PNG) |
| `<StatCard>` | Big count-up figure + label (Beat 4) | `value`, `label`, `suffix` |
| `<CountUp>` | Scroll-triggered number animation | `to`, `duration` |
| `<SwapIcon>` | Beat 3 icon-swap (missile↔grain etc.) | `from`, `to`, `active` |
| `<CasePanel>` | Beat 4 full-height grassroots scene | `image`, `place`, `children` |
| `<Figure>` | Illustration with caption + B&W print fallback | `src`, `srcPrint`, `caption`, `alt` |
| `<Callout>` | Pull-quote / sourced quote (e.g. the junta quote) | `cite` |
| `<CTABanner>` | Closing call to action | `links[]` |
| `<SourceList>` | Footer sources block | `html` |

---

## 5. Charts

### 5.1 Embedding strategy

The five **published Datawrapper charts** (`rah8W`, `RSLzC`, `eTfQM`, `ULGAS`, `gSs9Y`) embed via responsive iframe (`datawrapper.dwcdn.net/{id}/`). The five **to-build** charts (arms-flow map, jobs-per-billion, "what X% could buy", stat cards, top-producers) are built **natively in Svelte (SVG + d3-scale)** so they can participate in scroll-driven reveals and respect the colour tokens.

> Decision point for the build plan: native charts give scrollytelling control + token consistency but cost more to build; Datawrapper embeds are instant but harder to animate on scroll. Recommendation: keep the 5 published as embeds for v1, build the 5 new ones natively.

### 5.2 Chart styling rules

- Base series colour: `mil-600`. Single callout point: `care-500`. No other hues.
- Direct-label series where possible (Visualizing-Palestine discipline) — minimise legends.
- All charts must read in greyscale: differentiate by value/position, not hue alone; the callout also gets weight/annotation, not just colour.
- Axis labels `slate`, hairlines `mist`, type in Inter `small`.

---

## 6. Motion & scrollytelling

### 6.1 Principles

- **Motion serves the data, not decoration.** Animate Beats 1, 3, 5 (where the number *is* the point). Keep Beats 2 and 4 slow and still — they carry moral weight.
- **One change per step.** A scroll step swaps one icon, draws one line, lights one node. Never several at once.
- **Scroll-linked, not autoplay.** The reader controls the timeline by scrolling; nothing moves on its own.

### 6.2 Signature motions

| Motion | Where | Trigger |
|---|---|---|
| River morph (width/colour/direction) | Global spine | Continuous, whole-page scroll progress |
| Colour reversal (green→orange) | Beat 5 | Scroll progress within Beat 5 |
| Line-draw | Beat 1 & 5 charts | Step enters viewport |
| Count-up | `$2.7tn`, `+9.4%`, Beat 3 %, Beat 4 stat cards | Stat enters viewport, fires once |
| Icon swap | Beat 3 swap-set | Per scroll step |
| Flow draw (suppliers one by one) | Beat 2 map | Per scroll step |
| Annotation reveal (war events) | Beat 5 stock chart | Line passes the dated event |

### 6.3 Implementation notes

- Use the **IntersectionObserver** pattern (Svelte action) for step activation; reserve scroll-progress math (river, Beat 5 gradient) for a single rAF-throttled scroll listener.
- Prefer CSS transitions for state changes; reserve JS for value interpolation (count-ups, river path).
- Recommended libs: `svelte/transition`, a lightweight scrolly action (or `@sveltejs/svelte-scroller` pattern), `d3-scale` + `d3-shape` for native charts. Avoid heavy animation frameworks.

### 6.4 `prefers-reduced-motion` (required)

Every motion above has a static end-state fallback:
- River: render the final per-beat state immediately, no morph.
- Count-ups: show the final number.
- Line-draws / flow-draws: render complete.
- Icon swaps: show the "after" (care) icon.

No information may exist *only* in motion.

---

## 7. Accessibility & print

Non-negotiable — some assets print to black & white for MP rooms.

- **Colour-contrast:** all text ≥ WCAG AA (4.5:1 body, 3:1 large). Verify `care-500` on `paper` (use `care-700` for orange text on light if it fails; orange is safest as a fill, not text).
- **Colour-blind safe:** never encode meaning in green-vs-orange alone — pair with position, label, weight, or icon. The two brand colours are already a safe hue pair, but the green/orange reversal must also read as a *brightness/position* shift.
- **Black-&-white legible:** design every chart and illustration to survive greyscale; ship a `srcPrint` B&W variant for key illustrations.
- **Semantics:** real heading hierarchy (`h1`→`h2`), landmark regions, `alt` text on every illustration (describe the scene *and* its meaning).
- **Keyboard & SR:** the piece must be fully readable with no JS / no scroll effects — scrollytelling is progressive enhancement over a clean, linear document.
- **Motion:** honour `prefers-reduced-motion` (§6.4).
- **Focus:** visible focus rings (`care-500`, 2px offset) on all interactive elements (CTA, source links).

---

## 8. Tailwind token mapping

Target shape for `tailwind.config` `theme.extend` (full config lands in the build step):

```js
colors: {
  mil:  { 50:'#EEF1EF', 100:'#D5DDD7', 200:'#B0BDB4', 300:'#889A8D',
          400:'#6B7E70', 500:'#5E7163', 600:'#576A5C', 700:'#45534A',
          800:'#353F39', 900:'#28302B', 950:'#161B18' },
  care: { 50:'#FDF3E7', 100:'#FAE2C6', 200:'#F4C58D', 300:'#EEA858',
          400:'#EA9740', 500:'#E68A2E', 600:'#CE7416', 700:'#A85B12',
          800:'#804616', 900:'#693A16', 950:'#381C09' },
  ink:'#1C1F1D', paper:'#F7F5F0', 'paper-dk':'#11140F',
  mist:'#E7E4DC', slate:'#5B5F58',
},
fontFamily: {
  display: ['"Fraunces Variable"', 'serif'],
  sans:    ['"Inter Variable"', 'system-ui', 'sans-serif'],
  mono:    ['"IBM Plex Mono"', 'monospace'],
},
fontSize: { /* display, h1, h2, stat, lead via clamp() — see §2.2 */ },
maxWidth: { prose: '62ch' },
spacing:  { section:'clamp(4rem,10vh,9rem)', step:'clamp(3rem,8vh,6rem)' },
```

---

## 9. Content pipeline (text from `STORY-DRAFT.md`)

The narrative is authored once in `STORY-DRAFT.md` and consumed by the build — never re-typed into components.

- Parse `STORY-DRAFT.md` at build time into structured beats/steps (markdown → HTML).
- The `[CHART]`, `[ILLUSTRATION]`, `[SCROLL]` markers in the draft become component slots, not rendered text — they map to `<Chart>`, `<Figure>`, `<Scrolly>`/`<Step>`.
- Editors update prose in the markdown; the site rebuilds. (Exact parsing approach — `mdsvex` vs a custom remark step — is decided in the build plan.)

---

*End of design system. Next: the SvelteKit build plan (project structure, content-pipeline implementation, component build order, Vercel deploy config) — references these tokens and components directly.*
