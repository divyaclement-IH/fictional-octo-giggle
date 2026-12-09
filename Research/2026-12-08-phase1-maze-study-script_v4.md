# Phase 1 Maze Study Script: Format Comprehension (v4)

> **Update (2026-12-08):** Quality graphics use the green peer-comparison style; the icon array uses 10 person figures instead of circles. The V2b misreading question now asks about "filled-in figures." Removed the In-network chip from all cards; participants are told all doctors are in network. Cards: initials (no photos), clinic name removed, distance under the specialty as "N miles from you" (green bold); header is "Quality of care" with the band word shown once, in the graphic; quality graphics use tones of brand blue (#0012E7), the same for every tier (no green), with solid markers.

Date: 2026-12-08 · Status: Draft for review · Plan: `2026-12-08-pcp-quality-visualization-research-plan.md` (v3.1), "Phase 1: Format comprehension study"

This is the exact content for the Maze draft: every block in order, with its type, copy, options, and image. Nothing is created in Maze until you approve this.

**What changed from v3:**
- One study with a random split instead of three studies.
- The five-second test uses Dr. Patel (position 1).
- The open misreading question now comes before the comparison questions.
- The order of Dr. Chen and Dr. Ortiz is randomized.
- Added an attention check, a minimum time, and a rule for unusable answers, all decided before launch.
- Added a pilot.
- Dr. Ortiz is now the main comparison, with confident-and-wrong answers and "Not sure" reported separately.
- The side-by-side order is randomized.
- Added two new codes and a pre-launch QA checklist.

## Setup

| Item | Value |
|---|---|
| Study type | Unmoderated (Maze), **one study**: "PCP Quality · Phase 1 · Format comprehension" |
| Random split | A Maze **variant comparison** block, set so each participant sees only one variant. There are **6 variants**: 3 formats × 2 question orders. That gives ~30 per variant and **~60 per format**. No one can see two formats, and all formats run at the same time, to the same audience. |
| Second split | A second variant comparison (3 variants) randomizes the order of the side-by-side images. It's independent of the first split. |
| Fallback | If the Maze draft tool can't build variant comparisons with nested blocks, I'll stop and tell you before drafting. The fallback is three studies launched at the same moment with identical targeting. |
| Pilot | ~18 participants (about 3 per variant) before full launch. Pilot data is excluded from analysis. See "Pilot" below. |
| Participants | ~180 usable completes after exclusions, from the Maze panel. Recruiting continues until each format has 60 usable completes. |
| Device | Mobile and desktop both allowed. Images are mobile screens. Device is recorded per session and reported. |
| Excluded from Phase 2 | Everyone who takes Phase 1, including the pilot |
| Images | `Research/stimuli/phase1/<format>/`: `list.png`, `card-1.png` … `card-5.png`; side-by-side composites `side-abc.png`, `side-bca.png`, `side-cab.png` (still to build) |

**Doctors referenced** (the same in all formats; the image files are generated from the same data file, `demos/quality-study/stimuli-data.js`, so the names, images and script can't drift apart):

| Pos | Doctor | Percentile | Band | V2b filled figures | Used in |
|---|---|---|---|---|---|
| 1 | Dr. Sarah Patel | 62 | Average | 6 | Five-second test, misreading check |
| 2 | Dr. Maya Chen | 94 | Above average | 9 | Comprehension (sanity check), side-by-side |
| 3 | Dr. James Ortiz | 48 | Average | 5 | Comprehension (**main comparison**) |

**Figure rule:** filled figures = percentile ÷ 10, rounded to the nearest whole number (48 → 5, 62 → 6, 91 → 9, 94 → 9, 30 → 3).

## Screener

| # | Question | Type | Options (✓ = qualifies) |
|---|---|---|---|
| S1 | What is your age? | Single choice | Under 18 ✗ · 18–34 ✓ · 35–49 ✓ · 50–64 ✓ · 65+ ✓ |
| S2 | Where do you live? | Single choice | United States ✓ · Outside the United States ✗ |
| S3 | How do you get your health insurance? | Single choice | Through my or a family member's employer ✓ · Medicare or Medicaid ✗ · I buy it myself ✗ · I don't have health insurance ✗ · Other ✗ |
| S4 | Which best describes you? | Single choice | I have a primary care provider ✓ · I looked for a primary care provider in the last 2 years ✓ · Neither ✗ |
| S5 | Do you or anyone in your household work in any of these fields? (Select all) | Multiple choice | Healthcare or health insurance ✗ · UX, user research, or market research ✗ · Advertising or marketing ✗ · None of these ✓ |

My call: S5 is stricter than the plan, which excludes only the participant's own work in healthcare or UX research. Phase 2 must use the same screener.

Quotas (my call): a soft mix across the S1 age bands, with no band over 40%. Gender and region are mixed by panel default.

## Blocks

### Block 1 · Welcome (Context screen)

> Thanks for helping. You'll look at a few screens from a service that helps people find a doctor, and answer some short questions. There are no right or wrong answers. We want to know how you read the screens.

### Block 2 · Framing (Context screen)

> Your employer gives you Included Health, a service that helps you find and book care. You've just moved and need a new primary care provider. All the doctors you'll see are in your plan's network.
>
> First, you'll see one of the doctors for a few seconds.

The first three sentences are the plan's Phase 2 scenario, word for word. The third tells participants that every doctor is in network, since the cards don't show it. Its last sentence opens Block 4, where the list appears.

### Variant comparison A · Format × order (each participant sees one variant)

| Variant | Format | Order of Blocks 6 and 7 |
|---|---|---|
| A1 | V2a Bell curve | Chen, then Ortiz |
| A2 | V2a Bell curve | Ortiz, then Chen |
| A3 | V2b Icon array | Chen, then Ortiz |
| A4 | V2b Icon array | Ortiz, then Chen |
| A5 | V2c Labeled bands | Chen, then Ortiz |
| A6 | V2c Labeled bands | Ortiz, then Chen |

Every variant contains Blocks 3 to 7, using that variant's format images:

#### Block 3 · Five-second test

- **Image:** `<format>/card-1.png` (Dr. Sarah Patel, Average)
- **Exposure:** 5 seconds
- **Follow-up (open text):** What did you learn about this doctor's quality?

#### Block 4 · The results list (Context screen with image)

- **Image:** `<format>/list.png`
- **Copy:** Here are Included Health's results for PCPs near you. Take a look, then continue.

#### Block 5 · Misreading check (open text)

This comes before any question that calls the graphic a comparison, so answers aren't steered toward the right reading.

- **Image:** `<format>/card-1.png` (Dr. Sarah Patel)
- **Question, by format:**
  - V2a: What does the shaded area mean?
  - V2b: What do the filled-in figures stand for?
  - V2c: What does it mean that the marker is in this band?

#### Block 6 · Comprehension: Dr. Maya Chen (position 2)

- **Image:** `<format>/card-2.png`
- **6a (single choice):** Is this doctor better than most doctors like them, about the same, or not as good?
  - Better · About the same · Not as good · Not sure (fixed order)
- **6b (opinion scale 1–5):** How sure are you?
  - 1 = Not at all sure · 5 = Completely sure

#### Block 7 · Comprehension: Dr. James Ortiz (position 3)

- **Image:** `<format>/card-3.png`
- **7a (single choice):** Is this doctor better than most doctors like them, about the same, or not as good?
  - Better · About the same · Not as good · Not sure (fixed order)
- **7b (opinion scale 1–5):** How sure are you?
  - 1 = Not at all sure · 5 = Completely sure

*(In A2, A4, and A6, Block 7 comes before Block 6.)*

### Block 8 · Attention check (single choice)

> To show you're reading carefully, please select "Somewhat" below.

- Options: Not at all · A little · Somewhat · Very

Anyone who doesn't select "Somewhat" is excluded.

### Variant comparison B · Side-by-side order (each participant sees one variant)

| Variant | Image | Option A / B / C shows |
|---|---|---|
| B1 | `side-abc.png` | Bell curve / Icon array / Labeled bands |
| B2 | `side-bca.png` | Icon array / Labeled bands / Bell curve |
| B3 | `side-cab.png` | Labeled bands / Bell curve / Icon array |

Each composite shows Dr. Maya Chen's card in all three formats, stacked and labeled "Option A", "Option B", "Option C". Every format appears once in each position across the three variants.

#### Block 9 · Side-by-side (single choice on the image, plus open text)

- **9a:** Which is easiest to understand? Option A · Option B · Option C
- **9b (open text):** Why?

Maze has no separate preference-test block, so this is a multiple-choice question on the composite image. At analysis, the letter is mapped back to the format by variant.

### Block 10 · Thank you

> That's everything. Thank you for your help.

## Data quality rules (set before launch)

1. **Attention check:** anyone who fails Block 8 is excluded.
2. **Minimum time:** anyone whose total session time is under the cutoff is excluded. The cutoff is set from the pilot as **one-third of the pilot's median completion time**, rounded to the nearest 10 seconds, and written here before launch: `____ seconds`.
3. **Unusable open answers:** an open answer (Blocks 3, 5, 9b) is unusable if it is any of the following:
   - empty
   - random characters
   - a copy of the question
   - off-topic (not about the screen or the doctor)
   - a single word that doesn't answer the question ("ok", "yes", "good")

   "I don't know" or "not sure" is **usable**, since it's coded as Don't know. A participant with **2 or more** unusable open answers is excluded. One coder applies this rule *before* any comprehension results are looked at.
4. Excluded participants are replaced until each format has 60 usable completes. The exclusion count, broken down by rule and format, is reported.

**Time on the list screen (Block 4):** Maze's results data has total session time but no per-screen time, so we can't measure how long people looked at the list. If the pilot shows people speeding through, add the line "Look at all five doctors before you continue" to Block 4.

## Pilot

Run ~18 participants (about 3 per variant) before the full launch. Then:

- Set the minimum time (rule 2).
- Check on a phone that the five-second exposure shows the whole card and that the cards are legible at phone size.
- Check that both variant splits assign evenly, and that the letter-to-format mapping comes through in the data.
- Read the open answers to confirm the questions are understood.

Pilot participants are excluded from analysis and from Phase 2. If the pilot leads to any change in copy or images, run a fresh pilot.

## QA checklist (before the pilot)

- [ ] Every card has the header "Quality of care" (no band word in it), and the doctor's band word appears exactly once, in bold, in the graphic. V2a and V2c show all three band words; V2b shows only the doctor's.
- [ ] Quality graphics use tones of brand blue (#0012E7), the same for every tier (no green), and markers are solid (dot on the bell curve, caret above the bands).
- [ ] V2b has no "Better than N in 10" sentence anywhere.
- [ ] V2a shades the area *left* of the marker (the share of doctors this one is better than), matching the coding guide's "correct" code.
- [ ] Filled figures follow the figure rule (Patel 6, Chen 9, Ortiz 5), and the empty figures are clearly visible.
- [ ] No photo ring, no (i) icon, no quality tag, no clinic name, no availability, nothing about cost on any card. Distance reads "N miles from you".
- [ ] Every image in Maze is the file named in this script; the variant images match their format.
- [ ] `export.py` printed `OK 18 files` after the last change to the stimuli.

## Analysis

| Measure | Role |
|---|---|
| **Dr. Ortiz accuracy** ("About the same") and **misreading rate** (Block 5) | **Primary.** The formats are expected to differ most on whether an average doctor reads as average. |
| Dr. Chen accuracy ("Better") | Sanity check. Most people should get this right in every format. A format below ~85% here has a basic problem. |
| **Confident and wrong:** a wrong answer (not "Not sure") with certainty 4–5, per doctor and format | **Key secondary.** These people won't double-check in real use. Breaks ties before preference does. |
| "Not sure" rate, per doctor and format | Reported separately: a lot of "Not sure" means the format is *unclear*, while a lot of confident wrong answers means it's *misleading*. They need different fixes. |
| Five-second recall | Did a quality level come through at a glance; correct level = **Average** |
| Order effect | Dr. Ortiz accuracy for Chen-first vs. Ortiz-first. If they differ by more than ~15 points, report both orders. |
| Side-by-side preference | Split by assigned format, because people tend to prefer the format they've studied. |

## Appendix: Coding guide

**Correct answers:**
- Dr. Patel (five-second recall): **Average**
- Dr. Chen: **Better**
- Dr. Ortiz: **About the same**

"Not sure" counts as not correct, but isn't coded as a misreading.

**Misreading check codes** (Block 5, about Dr. Patel; open text; two coders on a 20% overlap sample):

| Code | Applies to | Meaning |
|---|---|---|
| Correct | all | Reads the graphic as this doctor's quality of care compared with other local doctors |
| Correct: shaded = doctors this one is better than | V2a | The share of doctors with lower scores. This is the intended reading. |
| Misreading: shaded = this doctor's score or "how good" | V2a | Reads the area as an amount, not a comparison |
| Misreading: 6 of 10 read as above average | V2b | Dr. Patel's 6 filled figures read as better than most (open text). Also measured in Block 7: a V2b participant who answers **Better** for Dr. Ortiz (5 filled figures, Average). |
| Misreading: figures = star rating, reviews, or number of patients | V2b | Confuses quality with patient ratings |
| Misreading: band = a score range | V2c | Reads the bands as score ranges (e.g. "scored 30–60") rather than a comparison with other doctors |
| Misreading: band = rank among the 5 listed | all | Thinks the comparison is with the doctors on screen |
| Misreading: quality of care = service or bedside manner | all | Reads "quality of care" as how the doctor treats patients (friendliness, wait times, communication) rather than health results. Checks whether the Phase 1 wording is read too broadly. |
| Misreading: "Average" read as negative | all | Reads Average as bad or as a warning ("not good enough", "mediocre, avoid"). Worth knowing before Phase 2's tier tags. |
| Misreading: about cost or price | all | Reads quality as cost (an anti-goal; flag it) |
| Misreading: from patient reviews | all | Thinks the rating comes from reviews |
| Don't know / no answer | all | |

**Five-second test codes:**
- mentions a quality level (correct level = Average / incorrect level)
- mentions a comparison with other doctors
- mentions only non-quality details (name, specialty, distance)
- nothing recalled

## Appendix: Decision rule and gate

- **Decision rule** (updated from plan v3.1, which weighted both doctors equally):
  1. Highest Dr. Ortiz accuracy and lowest misreading rate wins.
  2. Ties go to the lowest confident-and-wrong rate.
  3. Then to the format that fits the 335px card best.
  4. Preference only breaks a remaining tie.

  Dr. Chen accuracy is a sanity check, not a decider.
- **What 60 per arm can do:** it can separate formats that differ by about 25 points in accuracy. Two close formats may tie, and then the tiebreakers apply.
- **Gate:** if all three formats fall below ~70% accuracy on the Dr. Ortiz question, revise and rerun before Phase 2.
