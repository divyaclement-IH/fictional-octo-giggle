# Phase 1 Stimuli and Maze Draft Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the week 0 deliverables for Phase 1 (format comprehension): static mobile screens of the 5-PCP results list in three peer-position formats (V2a bell curve, V2b icon array, V2c labeled bands), exported as PNGs, plus a Phase 1 Maze study drafted for the user to review before anything is created.

**Architecture:** A new standalone stimulus page, `demos/quality-study/`, renders one 375px mobile screen from URL params (`format`, `view`, `pos`). It does not use the demo shell's side panel, so screenshots contain only the screen. Data and pure helpers live in a small module that is tested with Node's built-in test runner. A Playwright script screenshots every needed view into `Research/stimuli/phase1/`. The Maze study is written out as a script for review first, then drafted through the Maze MCP. It is created only on the user's go-ahead.

**Tech Stack:** Plain HTML/CSS/ES5-style JS (matching the repo), `node --test` (Node 24), Python Playwright via `uv run --with playwright` (Chromium is already installed for md-to-pdf), Maze MCP (`maze-connect`).

**Spec:** `Research/2026-12-08-pcp-quality-visualization-research-plan.md` (v3.1, approved): sections "Phase 1: Format comprehension study", "The results list", "Participants".

## Global Constraints

- Card width 335px inside a 375px mobile screen. Export at device scale factor 2.
- Fixed list order and values. Positions 2 and 4 are the high-quality PCPs (never position 1). Position 4 has a trade-off: it's farther away.
  | Pos | Percentile | Band |
  |---|---|---|
  | 1 | 62 | Average |
  | 2 | 94 | Above average |
  | 3 | 48 | Average |
  | 4 | 91 | Above average |
  | 5 | 30 | Below average |
- Band cutoffs: Below average if percentile < 33; Average for 33–66 inclusive; Above average if > 66.
- Band words, exactly: `Below average`, `Average`, `Above average`. All three formats show them.
- Heading wording: `Clinical quality` (never "quality score", "why we ranked", or anything about cost).
- V2b: 10 circles, `Math.round(percentile / 10)` filled, and **no** "Better than N in 10" sentence anywhere.
- No extras on any card: no photo ring, no (i) icon, no explainer text, no quality tag.
- Brand blue `#0012E7` for the quality graphics. Lower bands use the same neutral text color as higher bands; no red, orange, or alarm colors.
- Branding: Included Health. The screen header uses `demos/provider-search/assets/logo-wordmark.svg`.
- Nothing is created in Maze until the user has reviewed the draft and said go ahead.

## Review Focus

1. **Band edges:** percentile exactly 33 or 66 must be `Average`, and 67 must be `Above average`. A reader of the spec expects the inclusive middle band. Pinned in Task 1.
2. **Labels too wide for the bell curve's middle band:** on a bell curve the Average band is narrow (z −0.44 to 0.41), and the word "Average" can collide with its neighbors at 335px. Expect the labels to stay legible and not overlap. Pinned in Task 2's visual check, with a minimum-gap assertion in the export check (Task 3).
3. **Webfont not loaded at screenshot time:** Figtree must be applied, or the PNGs fall back to a system font and the formats differ in text width. Pinned in Task 3: the export waits for `document.fonts.ready`, and the check asserts that `document.fonts.check('16px Figtree')` is true.
4. **Leaks from the badging prototype:** the ring, the (i) icon, the "Highest quality provider" tag, or the "Better than N in 10" sentence showing up in any format. Pinned in Task 2's string-absence tests.
5. **A missing or stale PNG:** Maze would get an incomplete set. Pinned in Task 3: the check asserts all 18 files exist, are exactly 750px wide, and are newer than `stimuli.js`.

---

## File Structure

| File | Responsibility |
|---|---|
| `demos/quality-study/stimuli-data.js` | The 5 providers and the pure helpers (`bandFor`, `filledCircles`, `bellZ`). UMD-style export, so both the browser and Node can load it. |
| `demos/quality-study/stimuli-data.test.js` | Node tests for the data and helpers. |
| `demos/quality-study/stimuli.js` | Renders the card, the three format graphics, the list view, and the single-card view. Reads URL params. Exports render functions for Node tests. |
| `demos/quality-study/stimuli.test.js` | Node tests on the rendered HTML strings. |
| `demos/quality-study/stimuli.css` | Screen, header, card, and format styles. Self-contained apart from `shell/fonts.css`. |
| `demos/quality-study/index.html` | Loads the fonts, CSS, and both scripts. |
| `demos/quality-study/export.py` | Playwright script that writes the 18 PNGs and runs the export checks. |
| `Research/stimuli/phase1/{v2a,v2b,v2c}/{list,card-1..card-5}.png` | Exported stimuli (committed). |
| `Research/2026-12-08-phase1-maze-study-script.md` | The exact Maze blocks, copy, and assets, for user review. |
| `README.md` | Add one bullet for `demos/quality-study/` to the demo list. |

---

### Task 1: Provider data and quality helpers

**Files:**
- Create: `demos/quality-study/stimuli-data.js`
- Test: `demos/quality-study/stimuli-data.test.js`

**Interfaces:**
- Produces (global `QualityStudyData` in the browser, `module.exports` in Node):
  - `PROVIDERS: Array<{ pos: number, name: string, initials: string, specialty: string, distance: string, rating: number, reviews: number, nextSlot: string, percentile: number, highQuality: boolean }>`, ordered by `pos` 1–5
  - `bandFor(percentile: number) -> "Below average" | "Average" | "Above average"`
  - `filledCircles(percentile: number) -> number` (0–10)
  - `bellZ(percentile: number) -> number`: the z-score for the percentile. Use the hardcoded table below; throw for any other percentile (YAGNI: the study has fixed values).
  - `BAND_EDGES_Z: { low: -0.440, high: 0.412 }` (z at the 33rd and 66th percentiles)

Provider values (my call: initials avatars instead of photos, so faces can't sway choice; ratings close together so stars don't swamp quality):

> **Update (2026-12-08):** Removed patient ratings and reviews from stimuli; distance is the only trade-off for position 4. The `rating` and `reviews` columns below are no longer on the cards. They're kept here as the original plan.
>
> **Update (2026-12-08):** Removed availability (`nextSlot`) from stimuli. Card CTAs are "Profile" and "Schedule" (equal widths); no divider above them. The heading is `Quality of care: <b>{band}</b>` (and the aria-label to match) instead of `Clinical quality`, for Phase 1 only. The wording rule and Task 2 test text below show the original plan.
>
> **Update (2026-12-08):** Cards now match the care search card: In-network chip, bookmark icon, and a generic clinic name with the distance to its right. Card order: header (initials, name, specialty, bookmark) → chip → quality → divider → clinic name + distance → buttons. Clinics: Lakeside, Hillcrest, Maple Street, Riverside, Parkview (each "… Primary Care").
>
> **Update (2026-12-08):** Quality graphics use the green peer-comparison style; the icon array uses 10 person figures instead of circles. Colors from `peer-comparison-alternatives.html`: green #157a58, mid #4fa483, soft #d6ede3, faint #eef7f3, muted #66726d, line #dfe5e2. V2a: green curve, gradient fill up to the doctor, dashed line at the peer average, hollow green marker. V2b: filled figures green, empty figures soft green (faint was nearly invisible on white). V2c: faint bands, the doctor's band soft green with its label bold green, hollow marker. Replaces the brand-blue rule in Global Constraints.
>
> **Update (2026-12-08):** Removed the In-network chip from all cards; participants are told all doctors are in network. The list header still says `5 providers · In-network`; the framing screen and Phase 2 scenario add "All the doctors you'll see are in your plan's network."
>
> **Update (2026-12-08):** Cards: initials (no photos), clinic name removed, distance under the specialty as "N miles from you" (green bold); header is "Quality of care" with the band word shown once, in the graphic; quality graphics use tones of brand blue (#0012E7), the same for every tier (no green), with solid markers. Brand-blue tones: strong #0012E7, mid #8C93F3, soft #CCD0FA, faint #EEF0FE; inactive labels muted gray #6B6F72. Replaces the green palette above and the clinic row.

| pos | name | specialty | distance | rating | reviews | nextSlot | percentile | z |
|---|---|---|---|---|---|---|---|---|
| 1 | Dr. Sarah Patel, MD | Family Medicine | 1.2 mi | 4.6 | 184 | Tue, 9:00 AM | 62 | 0.305 |
| 2 | Dr. Maya Chen, MD | Family Medicine | 2.1 mi | 4.7 | 212 | Wed, 10:40 AM | 94 | 1.555 |
| 3 | Dr. James Ortiz, MD | Internal Medicine | 1.8 mi | 4.6 | 167 | Tue, 2:15 PM | 48 | -0.050 |
| 4 | Dr. Priya Raman, DO | Internal Medicine | 6.9 mi | 4.7 | 198 | Thu, 8:30 AM | 91 | 1.341 |
| 5 | Dr. Kevin Brooks, MD | Family Medicine | 2.4 mi | 4.5 | 153 | Wed, 3:00 PM | 30 | -0.524 |

- [ ] **Step 1: Write the failing tests** in `stimuli-data.test.js` (`node:test` + `node:assert/strict`):
  - `bandFor edges`: `bandFor(32) === "Below average"`, `bandFor(33) === "Average"`, `bandFor(66) === "Average"`, `bandFor(67) === "Above average"`
  - `providers match the spec`: percentiles by pos are `[62, 94, 48, 91, 30]`; bands are `["Average","Above average","Average","Above average","Below average"]`; `highQuality` is true only for pos 2 and 4; pos 1 is not high quality
  - `position 4 is the farthest`: `parseFloat(PROVIDERS[3].distance)` is greater than every other provider's distance
  - `filledCircles`: `[62,94,48,91,30].map(filledCircles)` deep-equals `[6,9,5,9,3]`
  - `bellZ`: `bellZ(94) === 1.555`; `bellZ(50)` throws
- [ ] **Step 2: Run** `node --test demos/quality-study/` and confirm it fails with a module-not-found error.
- [ ] **Step 3: Implement `stimuli-data.js`** using the wrapper `(function (root, factory) { if (typeof module === "object") module.exports = factory(); else root.QualityStudyData = factory(); })(this, function () { ... })`.
- [ ] **Step 4: Run** `node --test demos/quality-study/`. Expected: all tests pass.
- [ ] **Step 5: Commit**
  ```bash
  git add demos/quality-study/stimuli-data.js demos/quality-study/stimuli-data.test.js
  git commit -m "Quality study: provider data and band helpers for Phase 1 stimuli"
  ```

### Task 2: Card and format renderers, and the stimulus page

**Files:**
- Create: `demos/quality-study/stimuli.js`, `demos/quality-study/stimuli.css`, `demos/quality-study/index.html`
- Test: `demos/quality-study/stimuli.test.js`
- Modify: `README.md` (add a bullet after the `demos/quality-badging/` entry)

**Interfaces:**
- Consumes: everything in Task 1.
- Produces (global `QualityStudy` in the browser, `module.exports` in Node):
  - `renderQuality(format: "v2a"|"v2b"|"v2c", provider) -> string` (HTML)
  - `renderCard(format, provider) -> string`: `<article class="study-card" data-pos="N">`
  - `renderScreen({ format, view: "list"|"card", pos?: number }) -> string`: the full 375px screen. `list` = header plus all 5 cards; `card` = just the card for `pos`, with 20px padding.
  - The URL params `?format=&view=&pos=` (defaults: `v2a`, `list`, `2`). On load, the page renders into `document.body` and sets `document.body.dataset.ready = "1"` after `document.fonts.ready`.

**What each piece shows:**
- **Screen header (list view only):** IH wordmark, then the title `Primary care near you` and the subtitle `5 providers · In-network`. No map, filters, or plan card.
- **Card**, top to bottom:
  - initials avatar (48px, `avatar-initials-bg.svg`), name (16/24 bold), specialty (14/20)
  - a row with `★ 4.7 (212 reviews)` and the distance
  - the quality block
  - `Next available: Wed, 10:40 AM`
  - one full-width solid `Book` button

  Base the look on `.provider-card` in `demos/quality-badging-traditional/demo.css`: 16px padding, 24px radius, inset 1px border, 16px gap.
- **Quality block, shared:** the heading row `Clinical quality: <b>{band}</b>`, then the graphic. The graphic is `role="img"` with `aria-label="Clinical quality: {band}"`.
  - **V2a bell curve:** an inline SVG, 303×56. A normal curve over z −2.5…2.5. The area under the curve left of the marker is filled with brand blue at 25% opacity (the "shaded area"), with a vertical marker line plus a dot at `bellZ(p)`. Thin dividers sit at `BAND_EDGES_Z`, and the three band labels go below in 11/16 text, each centered in its region.
  - **V2b icon array:** 10 circles in one row, 16px each with a 6px gap. The first `filledCircles(p)` are solid brand blue; the rest have a 1.5px neutral outline. No sentence.
  - **V2c labeled bands:** a 303×12 bar in three equal segments (neutral fills with 2px gaps). A brand-blue marker (triangle plus line) sits at `p%` of the width. The three band labels go below, centered under each segment.

- [ ] **Step 1: Write the failing tests** in `stimuli.test.js`:
  - `every format shows the band word`: for each format and provider, `renderQuality(f, p)` includes `"Clinical quality: <b>" + bandFor(p.percentile) + "</b>"`
  - `v2a and v2c label all three bands`: their output includes `Below average`, `>Average<`, and `Above average`
  - `v2b fills the right number of circles`: for pos 3, the count of `class="circle is-filled"` is 5 and of `class="circle"` (unfilled) is 5
  - `no leaks`: for every format × provider, `renderCard` output contains none of `Better than`, `Highest quality`, `photo-ring`, `quality-info`, `cost`, `(i)`
  - `list shows 5 cards in order`: `renderScreen({format:"v2c", view:"list"})` has 5 `data-pos` values in order 1–5
  - `card view shows one card`: `renderScreen({format:"v2b", view:"card", pos:4})` has exactly one `data-pos="4"` and no header
- [ ] **Step 2: Run** `node --test demos/quality-study/` and confirm the new tests fail.
- [ ] **Step 3: Implement `stimuli.js`, `stimuli.css`, and `index.html`** using the same UMD wrapper as Task 1. Compute curve points from the normal PDF at 61 samples. Position band labels with absolute positioning from the region centers.
- [ ] **Step 4: Run** `node --test demos/quality-study/`. Expected: all tests pass.
- [ ] **Step 5: Visual check.** Serve the repo (`python3 -m http.server 8765` from the repo root) and screenshot `?format=v2a&view=list` and `?format=v2a&view=card&pos=3` with a quick Playwright call. Read the PNGs and confirm:
  - the "Average" label on the bell curve doesn't touch its neighbors
  - the text renders in Figtree
  - cards are 335px wide
  - nothing is clipped

  Adjust the CSS until all four hold.
- [ ] **Step 6: Add the README bullet**: "`demos/quality-study/`: static stimuli for the PCP quality visualization study (Phase 1: bell curve, icon array, labeled bands). No side panel; `?format=v2a|v2b|v2c&view=list|card&pos=1-5`. Export with `uv run --with playwright python demos/quality-study/export.py`."
- [ ] **Step 7: Commit**
  ```bash
  git add demos/quality-study/stimuli.js demos/quality-study/stimuli.css demos/quality-study/index.html demos/quality-study/stimuli.test.js README.md
  git commit -m "Quality study: Phase 1 stimulus page with bell curve, icon array, and labeled bands"
  ```

### Task 3: Export the PNGs

**Files:**
- Create: `demos/quality-study/export.py`
- Create (output): `Research/stimuli/phase1/{v2a,v2b,v2c}/list.png`, `card-1.png` … `card-5.png`

**Interfaces:**
- Consumes: the page and URL params from Task 2.
- Produces: 18 PNGs that Task 4 and Task 5 reference by path. `card-2.png` is the five-second-test and side-by-side image for each format; `list.png` is the main list.

- [ ] **Step 1: Write `export.py`.** Start `http.server` on port 8765 in a background thread, rooted at the repo root. Launch Chromium with viewport 375×812 and `device_scale_factor=2`. For each URL, wait for `body[data-ready="1"]`. Take a full-page screenshot of `.screen` and save it to the output path. Then run the checks below, exit non-zero on any failure, and print `OK 18 files`. Use `python -I`-safe imports only (no local module names like `json.py` in the folder).
- [ ] **Step 2: Add the checks in `export.py`:**
  - all 18 files exist
  - every PNG is exactly 750px wide (read the IHDR bytes 16–24; no Pillow)
  - every file's mtime is newer than `stimuli.js`'s
  - `document.fonts.check('16px Figtree')` was true on every page
  - in the V2a pages, the three band label boxes don't overlap: each label's right edge plus 4px is at most the next label's left edge, via `getBoundingClientRect`
- [ ] **Step 3: Run** `uv run --with playwright python -I demos/quality-study/export.py`. Expected: `OK 18 files`.
- [ ] **Step 4: Visual check.** Read `v2a/list.png`, `v2b/card-3.png`, and `v2c/card-5.png` and confirm they match Task 2's description. Pos 5 must read as `Below average` in neutral styling, not alarm colors.
- [ ] **Step 5: Commit**
  ```bash
  git add demos/quality-study/export.py Research/stimuli/phase1
  git commit -m "Quality study: export Phase 1 stimuli"
  ```

### Task 4: Phase 1 Maze study script (user review gate)

**Files:**
- Create: `Research/2026-12-08-phase1-maze-study-script.md`

**Interfaces:**
- Consumes: the PNG paths from Task 3.
- Produces: the block-by-block script that Task 5 drafts from, verbatim.

The script lists every block in order, with block type, exact copy, answer options, image paths, and logic. Content comes from the spec's Phase 1 flow, plus these calls (each marked "my call" in the script):
- **Assignment:** three Maze studies, one per format, each with a quota of 60, sharing one screener and the same copy. That way each participant sees one format. Task 5 first checks `maze://catalog/study-types` and the block types; if Maze supports a variant split within one study, use that instead and say so in the script.
- **Screener:**
  - US adults 18+
  - employer-sponsored health insurance
  - has a PCP or looked for one in the last 2 years
  - does not work in healthcare or UX/market research
- **Framing** (the Phase 2 scenario wording): "Your employer gives you Included Health, a service that helps you find and book care. You've just moved and need a new primary care provider. Here are Included Health's results for PCPs near you."
- **Blocks, in order:**
  1. Screener
  2. Welcome and framing
  3. Five-second test on `card-2.png`, then "What did you learn about this doctor's quality?" (open)
  4. `list.png` shown for context
  5. For pos 2 (`card-2.png`) and then pos 3 (`card-3.png`), two questions:
     - "Is this doctor better than most doctors like them, about the same, or not as good?" (Better / About the same / Not as good / Not sure)
     - "How sure are you?" (1–5)
  6. The format's misreading check (open text), exact copy from the spec:
     - V2a: "What does the shaded area mean?"
     - V2b: "What do the filled circles stand for?"
     - V2c: "What does it mean that the marker is in this band?"
  7. Preference test with all three formats' `card-2.png`, in random order: "Which is easiest to understand?", then "Why?" (open)
  8. Thank you
- **Coding guide** in the script's appendix:
  - correct answers: pos 2 = Better; pos 3 = About the same
  - the named misreadings: "5 or 6 of 10 read as above average" (V2b); "shaded area = share of doctors that are worse" counts as **correct** for V2a; "band = this doctor's rank among the 5 listed"
- **Decision rule and gate**, copied from the spec.

- [ ] **Step 1: Write the script.**
- [ ] **Step 2: Check it against the spec's Phase 1 flow.** Every step from 1 to 6 should map to a block, and the copy should be identical to the spec's wording.
- [ ] **Step 3: Commit** with `git add Research/2026-12-08-phase1-maze-study-script.md && git commit -m "Quality study: Phase 1 Maze study script"`.
- [ ] **Step 4: Stop and ask the user to review the script.** Show the block list and the "my call" items. Don't start Task 5 until they approve or edit it.

### Task 5: Draft the Maze study (no creation)

**Files:** none in the repo. The work happens in Maze, as a server-side draft.

**Interfaces:**
- Consumes: the approved script (Task 4) and the PNGs (Task 3).

- [ ] **Step 1:** Read `maze://catalog/block-types` and `maze://catalog/study-types` to confirm the five-second test, preference test, open question, and multiple-choice blocks, and whether a within-study variant split exists. If something in the script isn't supported, stop and tell the user which block and what the closest supported option is.
- [ ] **Step 2:** Call `get_user_details` to resolve the user's team. Then call `draft_unmoderated_study` with the V2a version of the script, and upload images with `create_study_attachment_upload` as the draft asks for them.
- [ ] **Step 3:** Call `get_study_draft` and compare the draft block by block with the script: same order, copy, options, and images. Fix any mismatches in the draft conversation.
- [ ] **Step 4:** Repeat Steps 2–3 for V2b and V2c (or add the variants, if Step 1 found a within-study split).
- [ ] **Step 5:** Show the user each draft (blocks, copy, image per block, screener, quota) and ask whether to create the studies. Call `create_unmoderated_study` only after an explicit yes. Never publish; publishing and recruiting stay with the user.
