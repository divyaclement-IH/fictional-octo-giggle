# Phase 1 Maze Study Script: Format Comprehension

Date: 2026-12-08 · Status: Draft for review · Plan: `2026-12-08-pcp-quality-visualization-research-plan.md` (v3.1), "Phase 1: Format comprehension study"

This is the exact content for the Maze drafts: every block in order, with its type, copy, options, and image. Nothing is created in Maze until you approve this.

## Setup

| Item | Value |
|---|---|
| Study type | Unmoderated (Maze) |
| Studies | **Three, one per format** (my call): "PCP Quality · Phase 1 · V2a Bell curve", "… V2b Icon array", "… V2c Labeled bands". The copy is identical; only the images differ. If Maze supports a variant split within one study, I'll use that instead and tell you before drafting. |
| Participants | ~60 completes per study (180 total), Maze panel |
| Device | Mobile and desktop both allowed. Images are mobile screens. |
| Exclusion | Each participant can take only one of the three studies (how to enforce this in Maze is settled when drafting). Phase 1 participants are excluded from Phase 2. |
| Images | `Research/stimuli/phase1/<format>/`: `list.png` and `card-1.png` … `card-5.png` |

**Doctors referenced** (the same in all formats): position 2 is **Dr. Maya Chen** (94th percentile, Above average). Position 3 is **Dr. James Ortiz** (48th percentile, Average).

## Screener (shared by all three studies)

| # | Question | Type | Options (✓ = qualifies) |
|---|---|---|---|
| S1 | What is your age? | Single choice | Under 18 ✗ · 18–34 ✓ · 35–49 ✓ · 50–64 ✓ · 65+ ✓ |
| S2 | Where do you live? | Single choice | United States ✓ · Outside the United States ✗ |
| S3 | How do you get your health insurance? | Single choice | Through my or a family member's employer ✓ · Medicare or Medicaid ✗ · I buy it myself ✗ · I don't have health insurance ✗ · Other ✗ |
| S4 | Which best describes you? | Single choice | I have a primary care provider ✓ · I looked for a primary care provider in the last 2 years ✓ · Neither ✗ |
| S5 | Do you or anyone in your household work in any of these fields? (Select all) | Multiple choice | Healthcare or health insurance ✗ · UX, user research, or market research ✗ · Advertising or marketing ✗ · None of these ✓ |

Quotas (my call): a soft mix across the S1 age bands, with no band over 40%. Gender and region are mixed by panel default.

## Blocks

### Block 1 · Welcome (Context screen)

> Thanks for helping. You'll look at a few screens from a service that helps people find a doctor, and answer some short questions. There are no right or wrong answers. We want to know how you read the screens.

### Block 2 · Framing (Context screen)

> Your employer gives you Included Health, a service that helps you find and book care. You've just moved and need a new primary care provider.
>
> First, you'll see one of the doctors for a few seconds.

The first two sentences are the plan's Phase 2 scenario, word for word. Its last sentence opens Block 4, where the list appears.

### Block 3 · Five-second test

- **Image:** `<format>/card-2.png` (Dr. Maya Chen)
- **Exposure:** 5 seconds
- **Follow-up (open text):** What did you learn about this doctor's quality?

### Block 4 · The results list (Context screen with image)

- **Image:** `<format>/list.png`
- **Copy:** Here are Included Health's results for PCPs near you. Take a look, then continue.

### Block 5 · Comprehension: Dr. Maya Chen (position 2)

- **Image:** `<format>/card-2.png`
- **5a (single choice):** Is this doctor better than most doctors like them, about the same, or not as good?
  - Better · About the same · Not as good · Not sure
- **5b (opinion scale 1–5):** How sure are you?
  - 1 = Not at all sure · 5 = Completely sure

### Block 6 · Comprehension: Dr. James Ortiz (position 3)

- **Image:** `<format>/card-3.png`
- **6a (single choice):** Is this doctor better than most doctors like them, about the same, or not as good?
  - Better · About the same · Not as good · Not sure
- **6b (opinion scale 1–5):** How sure are you?
  - 1 = Not at all sure · 5 = Completely sure

### Block 7 · Misreading check (open text)

- **Image:** `<format>/card-2.png`
- **Question, by study:**
  - V2a: What does the shaded area mean?
  - V2b: What do the filled circles stand for?
  - V2c: What does it mean that the marker is in this band?

### Block 8 · Side-by-side (Preference test)

- **Images**, in random order and labeled A, B, C: `v2a/card-2.png`, `v2b/card-2.png`, `v2c/card-2.png`
- **8a (preference):** Which is easiest to understand?
- **8b (open text):** Why?

### Block 9 · Thank you

> That's everything. Thank you for your help.

## Appendix: Coding guide

**Correct answers:** for Dr. Maya Chen, **Better**; for Dr. James Ortiz, **About the same**. "Not sure" counts as not correct but isn't coded as a misreading.

**Misreading check codes** (open text; two coders on a 20% overlap sample):

| Code | Applies to | Meaning |
|---|---|---|
| Correct | all | Reads the graphic as this doctor's clinical quality compared with other local doctors |
| Correct: shaded = doctors this one is better than | V2a | The share of doctors with lower scores. This is the intended reading. |
| Misreading: shaded = this doctor's score or "how good" | V2a | Reads the area as an amount, not a comparison |
| Misreading: 5 or 6 of 10 read as above average | V2b | Measured in Block 6, not from open text: a V2b participant who answers **Better** for Dr. James Ortiz in Block 6 (5 of 10 circles, Average). Compare the rate with V2a and V2c to see how much of V2b's misreading comes from it. |
| Misreading: circles = star rating or reviews | V2b | Confuses quality with patient ratings |
| Misreading: band = rank among the 5 listed | all | Thinks the comparison is with the doctors on screen |
| Misreading: about cost or price | all | Reads quality as cost (an anti-goal; flag it) |
| Misreading: from patient reviews | all | Thinks the rating comes from reviews |
| Don't know / no answer | all | |

**Five-second test codes:** mentions a quality level (correct / incorrect level), mentions comparison with other doctors, mentions only non-quality details (name, distance, stars), or nothing recalled.

## Appendix: Decision rule and gate (from the plan)

- **Decision rule:** the highest accuracy on *both* doctors and the lowest misreading rate wins. Ties go to the format that fits the 335px card best. Preference only breaks a remaining tie.
- **What 60 per arm can do:** it can separate formats that differ by about 25 points in accuracy. Two close formats may tie, and then the tiebreakers apply.
- **Gate:** if all three formats fall below ~70% accuracy on the Dr. Ortiz (position 3) question, revise and rerun before Phase 2.
