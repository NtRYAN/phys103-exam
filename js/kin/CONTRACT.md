# PHYS 103 Kin-OS Living Redesign — Shared Architectural Contract

> **Owner:** `@chief-engineer` (Supervising Chief Engineer)
> **Project Root:** `C:\Users\wrl51\.gemini\antigravity\scratch\phys103-exam-sim`
> **Rule #0 (Zero File Conflicts):** Every worker edits **ONLY** its explicitly assigned file(s). Any cross-module mismatch must be raised on the swarm board before editing.

---

## 1. Visual Architecture & Three-Act Kin-OS Experience

Modeled after the living Kin OS reference (`f_00.jpg`–`f_09.jpg`), adapted faithfully to **PHYS 103 (Arabic RTL + authentic LTR physics/math)** with **Albert Einstein** (`assets/einstein-hero.png`) as the living particle intelligence:

1. **Floating Dynamic-Island Header (`.app-header.kin-island-header` / `.kin-island-bar`)**
   - Centered dark obsidian frosted pill (`rgba(14, 15, 22, 0.84)`, `backdrop-filter: blur(26px) saturate(180%)`).
   - Left-to-right (in RTL flow) elements: Einstein avatar (`#brandHomeBtn`), live `HH:MM:SS` monospace clock (`#islandClock`), breathing indicator dot (`#islandLiveDot`) + live telemetry label (`#islandStatusText`), minimalist nav pills (`[data-hnav]`), **signature acid-lime CTA** (`.hnav-btn.hnav-glow` → `#d9ff3f` with `#090a0f` ink), and glass quick tools (`#openFormulasBtn`, `#openCalcBtn`, `#themeToggleBtn`).
   - Elevates cleanly over Act II's gallery-white backdrop via `body.kin-over-light`.
2. **Act I — Living Obsidian Particle Hero (`section.kin-act1#kinAct1`)**
   - Full-viewport pitch-obsidian (`#07070b`).
   - **Layer 1 (behind portrait):** Giant edge-to-edge display typography (`#kinKineticHeadline`, `dir="ltr"` for `HELLO · PHYS 103`, Arabic display subtitle below) whose center glyphs intersecting Einstein's silhouette dynamically morph into crisp pixelated monospace texture (`[data-pixel="true"]`).
   - **Layer 2 (center foreground):** Living 3D Einstein particle portrait (`canvas#kinHeroCanvas.kin-hero-canvas`) with lavender-white core (`#f5f3ff` / `#a78bfa`), warm acid-lime lower-shoulder rim (`#d9ff3f`), 3D cursor head-tracking (`±12°`), breathing drift, and spring-damped pointer repulsion.
   - **Layer 3 (floating corner editorial cluster):** Dark glass badge (`• KSU · PHYS 103 OS`), Arabic manifesto, acid-lime CTA (`#heroGoStudioBtn`), obsidian glass CTA (`#heroGoExamsBtn`), live count telemetry, and scroll cue (`#kinScrollDownBtn`).
3. **Act II — Gallery-White Floating Spatial OS Stage (`section.kin-act2#kinAct2`)**
   - Full-bleed gallery-white stage (`--kin-paper: #f3f4f8`).
   - Centered floating dark-obsidian OS screen (`.kin-os-frame`) with `• PHYS 103 OS` pill, headline (`كل ما تحتاجه للتفوق، في مكان واحد هادئ.`), mini live Einstein portrait (`canvas#kinMiniCanvas.kin-mini-canvas`), and inside-frame quick chips (`[data-kin-action="formulas|sabr|quick-final"]`).
   - **5 Orbiting 3D Frosted-Glass Floating Widgets** with `[data-parallax]` depths:
     1. Top-Right Photo Card (`[data-hub-go="exams"]`)
     2. Middle-Right Pill (`#heroOpenCasioBtn`)
     3. Bottom-Right Visual Card (`[data-hub-go="sabr"]`)
     4. Top-Left 7-Bar Analytics Card (`[data-hub-go="history"]`) — 6 lavender `#a78bfa` + final acid-lime `#d9ff3f` bar from `telemetryData.miniBars`
     5. Bottom-Left Status Toast Pill (`#heroQuickSimBtn`)
   - **Bottom Floating Command / Smart Search Dock** (`.kin-cmd-dock`) overlapping `.kin-os-frame`: `#kinCmdInput`, `#kinCmdResults`, `#kinCmdGoBtn`, and quick action chips (`formulas`, `casio`, `studio`).
4. **Act III — Deep-Obsidian Macro Relief + Study Telemetry + 4-Portal Deck (`section.kin-act3#kinAct3`)**
   - Sticky full-viewport backdrop `canvas#kinMacroCanvas.kin-macro-canvas` rendering macro architectural pixel-block Einstein relief sliding horizontally with scroll progress `p ∈ [0..1]`:
     - **Beat 1 (`p ≈ 0`, `.kin-beat-1`):** Macro Einstein anchored on physical **LEFT**; floating glass memory editorial panel + 4 dark frosted square pills (`[data-hub-go]`) on physical **RIGHT**.
     - **Beat 1.5 (`p ≈ 0.45`):** Dramatic full-bleed center pixel dissolution (`f_05.jpg`).
     - **Beat 2 (`p ≥ 0.80`, `.kin-beat-2`):** Macro Einstein anchored on physical **RIGHT**; floating obsidian telemetry cards on physical **LEFT** — Card 1: 10-column CH1–CH10 lavender + acid-lime segmented stacked bar chart (`telemetryData.chapterBars`); Card 2: Readiness KPI (`telemetryData.readinessPct%`) + mistake count badge.
     - **Beat 3 (`.kin-beat-3`):** 4-Portal Launch Deck (`.kin-portals-grid`, `.kin-portal-card`) linking to `exams`, `sabr`, `studio`, `history`.
   - **RTL Physical Placement Guard:** Because `<html dir="rtl">`, `.kin-beat-1` and `.kin-beat-2` layout grids MUST explicitly place Beat 1's card on the physical RIGHT and Beat 2's card on the physical LEFT (e.g. `direction: ltr` on the 2-column track wrapper + `direction: rtl` inside cards, or explicit `margin-left: auto` / `margin-right: auto`) so cards NEVER overlap the macro Einstein relief!

---

## 2. Design Tokens & CSS Load Order

Load order in `index.html` (strictly AFTER `styles.css`):
1. `styles.css` (preserved base stylesheet — DO NOT delete existing rules)
2. `css/kin-tokens.css` (Builder #10 `@css-tokens`)
3. `css/kin-island.css` (Builder #11 `@css-island`)
4. `css/kin-acts.css` (Builder #12 `@css-acts`)
5. `css/kin-views.css` (Builder #13 `@css-views`)
6. `css/kin-casio-ve.css` (Builder #18 `@casio-theme`)
7. `css/kin-motion.css` (Builder #14 `@css-motion`)

### Mandatory CSS Custom Properties (`css/kin-tokens.css`)
Define BOTH canonical names and aliases so every stylesheet resolves cleanly:
```css
:root {
  --kin-obsidian: #07070b;
  --kin-bg: var(--kin-obsidian);          /* Alias required across modules */
  --kin-obsidian-2: #0f1018;
  --kin-surface: rgba(18, 19, 27, 0.78);
  --kin-paper: #f3f4f8;
  --kin-lavender: #a78bfa;
  --kin-lavender-soft: rgba(167, 139, 250, 0.16);
  --kin-lime: #d9ff3f;
  --kin-lime-hover: #e5ff6b;
  --kin-lime-ink: #090a0f;
  --kin-border: rgba(255, 255, 255, 0.12);
  --kin-border-strong: rgba(255, 255, 255, 0.22);

  /* Z-Index Hierarchy (Modals ALWAYS above FAB and Dynamic-Island!) */
  --kin-z-canvas: 1;
  --kin-z-content: 10;
  --kin-z-dock: 30;
  --kin-z-island: 60;
  --kin-z-fab: 90;
  --kin-z-modal: 1000;
}
```
- **Default Theme:** `data-theme="dark"` (Obsidian + Lavender + Acid-Lime). Light theme (`data-theme="light"`) remains 100% supported via `#themeToggleBtn` with crisp gallery-paper tokens.
- **Home vs Inner Views Body Classes:**
  - `body.kin-home-active`: Added whenever `state.view === 'dashboard' && state.mainSection === 'home'`. Makes `.app-main` full-bleed (`max-width: 100%; padding: 0;`) and hides `.ambient-bg`.
  - When `body.kin-home-active` is absent (Past Exams, Sabr, Studio, History, Exam, Results): `.app-main` keeps `max-width: 1260px` and `padding-top: 5.5rem` to clear the floating Dynamic-Island header.
  - `body.kin-over-light`: Toggled by `islandHeader.setLightBackdrop(isLight)` when scrolling over Act II's gallery-white stage.
- **KaTeX Isolation:** `.katex { direction: ltr; unicode-bidi: isolate; }` enforced globally.
- **Z-Index Safety:** `.app-header` MUST stay `<= 60`, `.floating-casio-fab` at `90`, and `.modal-backdrop` at `>= 100` (recommended `var(--kin-z-modal)` = `1000`) so the Dynamic-Island header NEVER overlaps Casio 991, Formula Sheet, Review Slides, Manim Video Explainer, or Confirm modals.

---

## 3. ES Module Ownership & Exact Export Contracts

| # | File | Owner | Exact Exports & Signatures |
|---|------|-------|----------------------------|
| 1 | `js/kin/particleSampler.js` | `@particle-sampler` | `export async function samplePortraitParticles(imgSrc = 'assets/einstein-hero.png', opts = {})`<br>Opts: `{ sampleSize, maxParticles, gridCols, gridRows }`<br>Returns: `{ particles, width, height, gridCells, gridCols, gridRows }`<br>• `particles[]`: `{ nx, ny, nz, lum, edge, rim, size, phase, tint }` (`nx, ny ∈ [-0.5, 0.5]`)<br>• `gridCells[]`: `{ col, row, lum, edge, rim, glyph }`<br>• Must cache by `(imgSrc, maxParticles, gridCols, gridRows)` and wrap `getImageData()` in `try/catch` with synthetic bust fallback (so `file://` or load errors NEVER yield a blank canvas). |
| 2 | `js/kin/particleCanvas.js` | `@particle-renderer` | `export function mountParticlePortrait(canvasEl, options = {})`<br>Opts: `{ imgSrc?, mode: 'hero' \| 'mini', maxParticles?, maxDpr?, reducedMotion? }`<br>Returns: `{ destroy(), setPaused(bool), setScrollProgress(p) }` |
| 3 | `js/kin/macroReliefCanvas.js` | `@macro-relief` | `export function mountMacroRelief(canvasEl, options = {})`<br>Opts: `{ imgSrc?, gridCols?, gridRows?, maxDpr?, reducedMotion? }`<br>Returns: `{ destroy(), setPaused(bool), setFocusSide(side), setScrollProgress(p) }` |
| 4 | `js/kin/kineticTypography.js` | `@kinetic-type` | `export function mountKineticHeadline(containerEl, options = {})` → `{ destroy(), setMouse(nx, ny), setScroll(p) }`<br>`export function animateCounters(rootEl)` (animates `[data-kin-count]`) |
| 5 | `js/kin/islandHeader.js` | `@island-nav` | `export function initIslandHeader(options = {})` → `{ syncState(view, mainSection, theme, activeMeta?), setLightBackdrop(isLight), destroy() }`<br>• `setLightBackdrop(isLight)` MUST toggle `body.kin-over-light`. |
| 6 | `js/kin/act1Hero.js` | `@home-act1` | `export function renderAct1HeroHtml(stats)` → HTML string for `section.kin-act1#kinAct1` |
| 7 | `js/kin/act2Spatial.js` | `@home-act2` | `export function renderAct2SpatialHtml(stats, telemetryData)` → HTML string for `section.kin-act2#kinAct2` |
| 8 | `js/kin/act3Macro.js` | `@home-act3` | `export function renderAct3MacroHtml(stats, telemetryData)` → HTML string for `section.kin-act3#kinAct3` |
| 9 | `js/kin/scrollDirector.js` | `@scroll-director` | `export function mountScrollDirector(rootEl, hooks = {})` → `{ destroy(), scrollToAct2() }`<br>Hooks: `{ onAct1Progress(p), onAct2InView(isInView), onAct3Progress(p), onVisibilityChange({ act1, act2, act3 }) }` |
| 10 | `js/kin/commandSearch.js` | `@cmd-search` | `export function mountCommandDock(rootEl, ctx)` → `{ destroy() }`<br>`ctx`: `{ exams, sections, chapters, launchExam(examId), openSabrChapter(chNum), navigate(section), openCalc(), openFormulas() }` |
| 11 | `js/kin/telemetry.js` | `@telemetry-engine` | `export function computeKinTelemetry({ history, wrongIds, sabrQuestions, allExams, chapters })` → `telemetryData` (schema below) |
| 12 | `js/kin/perfGuard.js` | `@perf-guard` | `export function getAdaptivePerfProfile()` → `{ reducedMotion, isMobile, heroParticles, miniParticles, macroCols, macroRows, maxDpr }`<br>`export function observeCanvasVisibility(entries)` → `{ destroy() }` (`entries`: `[{ el, onVisibleChange }]`) |
| 13 | `js/kin/homeOrchestrator.js` | Wave-2 Integrator | `export function mountKinHome(appRoot, context)` → `{ unmount() }` (composes Acts I–III, mounts canvases, typography, scrollDirector, perfGuard, commandDock, and binds `[data-kin-action]` + `#kinScrollDownBtn`; cleans up completely on `unmount()`). |

---

## 4. Shared Data Object Schemas

### `stats` (passed to `renderAct1HeroHtml`, `renderAct2SpatialHtml`, `renderAct3MacroHtml`)
```js
{
  examsCount: number,       // 51 (ALL_EXAMS.length)
  sabrCount: number,        // 606 (SABR_BANK.questions.length)
  sectionsCount: number,    // 42 (SABR_BANK.sections.length)
  reviewSlidesCount: number,// 65 (total review slides across SABR_BANK.reviews)
  detailedCount: number,    // 777 (total questions with detailed Arabic solutions)
  totalPool: number,        // 720 (UNIFIED_POOL.length)
  manimCount: number,       // 26 (silent Manim visual explainer types)
  wrongCount: number,       // active wrongIds present in QUESTION_BY_ID
  totalAttempts: number,    // state.history.length
  avgPct: number            // integer 0..100
}
```

### `telemetryData` (returned by `computeKinTelemetry`, passed to Act II & Act III)
```js
{
  miniBars: [               // 7 bars for Act II top-left widget
    { label: string, pct: number, isLime: boolean }
  ],
  chapterBars: [            // 10 bars (CH1..CH10) for Act III Beat 2 stacked chart
    {
      ch: number,           // 1..10
      label: string,        // 'CH1'..'CH10'
      qCount: number,
      wrongInCh: number,
      heightPct: number,    // 18..100
      segments: number,     // discrete stacked blocks (e.g. 2..8)
      isLime: boolean       // highlights highest-priority chapter in #d9ff3f
    }
  ],
  readinessPct: number,     // integer 0..100
  totalAttempts: number,
  wrongCount: number,
  avgPct: number,
  statusLine: string        // concise Arabic summary
}
```
> **Defensive Rendering Rule:** `act2Spatial.js` and `act3Macro.js` MUST guard against missing/partial `stats` or `telemetryData` fields with sensible fallbacks so no `undefined` or `NaN` ever renders in the DOM.

---

## 5. Required DOM IDs & Data-Attributes

### Preserved Legacy IDs (MUST NOT be removed or renamed)
- **Header:** `#brandHomeBtn`, `#headerNav`, `#hnavHomeBtn`, `#hnavHomeIcon`, `#hnavHomeLabel`, `[data-hnav="home|exams|sabr|studio|history"]`, `#openFormulasBtn`, `#openCalcBtn`, `#themeToggleBtn`, `#themeIcon`
- **Main & FAB:** `#appRoot`, `#floatingCalcFab`
- **Home Action Triggers:** `#heroGoStudioBtn`, `#heroGoExamsBtn`, `#heroQuickSimBtn`, `#heroOpenCasioBtn`, `[data-hub-go="exams|sabr|studio|history"]`
- **Modals:** `#formulaModal`, `#formulaSearchInput`, `#formulaModalBody`, `#closeFormulaModal`, `#calcModal`, `#closeCalcModal`, `#reviewSlidesModal`, `#reviewSlidesTitle`, `#reviewSlidesSub`, `#reviewSlidesBody`, `#closeReviewSlidesModal`, `#videoExplainerModal`, `#closeVideoExplainerModal`, `#confirmModal`, `#confirmTitle`, `#confirmBody`, `#confirmCancelBtn`, `#confirmOkBtn`, `#closeConfirmModal`

### New Kin-OS IDs & Data-Attributes
- **Header Island:** `#islandClock`, `#islandLiveDot`, `#islandStatusText`
- **Act I:** `#kinAct1`, `#kinKineticHeadline`, `#kinHeroCanvas`, `#kinScrollDownBtn`
- **Act II:** `#kinAct2`, `#kinMiniCanvas`, `#kinCmdInput`, `#kinCmdResults`, `#kinCmdGoBtn`, `[data-parallax]`, `[data-kin-action="formulas|sabr|quick-final|casio"]`
- **Act III:** `#kinAct3`, `#kinMacroCanvas`, `[data-kin-count]`
- **Motion:** `.kin-reveal` → `.kin-reveal.is-visible`, `[data-pixel="true"]`

---

## 6. Strict Zero-Regression Checklist

Every release and audit round MUST verify 100% preservation of ALL existing PHYS 103 features:
1. **51 Past Exams** (`ALL_EXAMS`: 9 hand-verified detailed exams + 42 Sabr-reconstructed exams) with Exam & Practice modes, search, and category tabs.
2. **606 Sabr Questions + 42 Abu Al-Reesh Sections + 65 Review Slides** (`SABR_BANK`, CH1–CH10 explorer + `#reviewSlidesModal`).
3. **777 Detailed Arabic Solutions** (`PAST_EXPLAINER_PACK` + Sabr) rendered cleanly with KaTeX LTR isolation.
4. **26 Manim Silent Visual Explainers** (`js/videoExplainer.js`) — **STRICTLY SILENT VISUAL MODE (NO audio playback / NO MP3 hooks; `audioSrc: null`, `stepCues: null`)**.
5. **Procedural «اصنع محاكيك» Studio** (`js/generator.js`) + **18 Dynamic Engineering SVGs** (`js/diagrams.js`).
6. **Casio `fx-991EX` CLASSWIZ** (`js/casio991.js`) accessible from header `#openCalcBtn`, floating `#floatingCalcFab`, Act II `#heroOpenCasioBtn`, and command dock.
7. **Formula Sheet** (`js/formulas.js`) accessible from header `#openFormulasBtn`, Act II quick chips, and command dock.
8. **Albert Einstein Identity** (`assets/einstein-hero.png`) featured in header avatar, living 3D particle portraits (Act I & II), macro pixel relief (Act III), and footer.
9. **Footer Attribution:** `جميع الحقوق محفوظة © Rayan` intact and clearly legible.
10. **Memory & Performance Hygiene:** Switching away from Home MUST invoke `unmount()` to cancel all `requestAnimationFrame` loops, `ResizeObserver`, `IntersectionObserver`, and window listeners; off-screen canvases MUST pause automatically; `prefers-reduced-motion: reduce` MUST be respected; zero console errors and zero horizontal overflow on desktop & mobile.
