---
title: "PCP Clinical Quality Visualization: Research & Testing Plan (v3)"
---

**Date:** 2026-12-08 · **Status:** Draft v3.1, awaiting approval · **Replaces:** v3 · Removed patient ratings and reviews from stimuli; distance is the only trade-off for position 4. Removed availability (next available slot) from stimuli; card CTAs are "Profile" and "Schedule" (equal widths). Phase 1 cards label quality "Quality of care" (Phase 2 and the rest of this plan keep "clinical quality"). Cards now match the care search card: In-network chip, bookmark icon, and a generic clinic name with the distance to its right. Quality graphics use the green peer-comparison style; the icon array uses 10 person figures instead of circles. Removed the In-network chip from all cards; participants are told all doctors are in network. Cards: initials (no photos), clinic name removed, distance under the specialty as "N miles from you" (green bold); header is "Quality of care" with the band word shown once, in the graphic; quality graphics use tones of brand blue (#0012E7), the same for every tier (no green), with solid markers.

## How to read this plan

Every activity is tagged with what kind of evidence it produces:

**[USER RESEARCH]** Simulated or self-reported. Tells us **why**, what people **understand**, and what they **trust**. Good for picking which version is worth testing live. Can't show a real increase in booking.

**[A/B TEST]** Live production traffic. Tells us **what members actually do**. The only way to show quality info **increases intent to book**.

**[SPRIG SURVEY]** Short in-product intercepts on live traffic. Connects the **why** to **real behavior**, tagged by A/B arm.

## What changed from v2.1 (TL;DR)

1. **Lift is now the primary goal**, defined as an *increase* in intent to book. Steering is secondary; Ferry adoption is third.
2. **Two live questions, in order:** (A) Does showing quality at all increase intent? (B) Do better visuals increase intent over today's tag?
3. **Live Test A starts now**, in parallel with research: no quality info vs. today's tag. Almost no engineering, no sign-off needed.
4. **Research measures the *drivers* of lift** (confidence, ease, trust) and adds a "what would you do next?" question, since a forced-choice study can't show a real increase.
5. **Sign-off for showing below-average ratings starts now**, not before Phase 4, because the likely research winner shows a rating on every card.
6. **Phase 1 fixes:** band words on all three formats (matching Phase 2), five-second recall moved first, 60 per arm.
7. **One definition of intent:** Book tap or Ferry start, everywhere. Profile views tracked separately.
8. **Corrected numbers:** Phase 2 detects about 20–21-point differences (not 18).
9. *(v3.1)* **Build week 0** added; Phase 2 fields weeks 4–5. **"I wouldn't book any of these" gets its own branch** in Phase 2. **Icon array drops the "Better than N in 10" sentence.** The **harm check is a veto** over the gate.

## Intent and why

We need to decide how a PCP's clinical quality is shown on the provider card in search results, in both Dot chats and traditional care search. The business goal is to get more members to book, ideally with high-quality PCPs and through Ferry.

Past research (HeyMarvin, Alternative Plan Design, Jul–Aug 2026) shows members are skeptical of bare quality labels from an insurer: they suspect cost-saving motives, want to see the criteria behind "high quality," and often trust patient reviews more. So trust is measured directly.

### Goals, in priority order

| | Goal | Live metric | Research signal |
|---|---|---|---|
| **A** | **Lift (primary):** showing quality increases intent to book | **Intent rate:** sessions with a Book tap or Ferry start ÷ sessions that viewed results | Confidence, ease, trust; "what would you do next?" (directional only) |
| **B** | **Steering (secondary):** visuals help members pick high-quality providers | Share of intent going to high-quality providers | % choosing a high-quality PCP |
| **C** | **Ferry adoption (third)** | Ferry start rate | % preferring "Have Included Health call for me" |

**Intent** means a Book tap or a Ferry start, in every metric. Profile views are tracked separately as engagement, since they could go up while bookings go down.

### The two live questions

1. **Does showing quality at all increase intent?** → Live Test A (no quality vs. today's tag), then confirmed in Live Test B's holdout.
2. **Do better visuals increase intent over what we ship now?** → Live Test B (today's tag vs. the research winner).

## What the quality data is (primary care)

Match Engine 2.0: 47 clinical quality measures in four families: (1) Prevention, (2) Chronic-condition care and medication adherence, (3) Safe prescribing and appropriate care, (4) Referral quality and patient relationships. Measures combine into one clinical score via weights; higher is better. Cost is a separate score. **Measures and weights are not final.**

## Hypotheses

| # | Hypothesis | Tested in |
|---|---|---|
| H1 | Showing quality at all increases intent to book vs. no quality info. | Live Test A → Test B holdout |
| H2 | A better visual increases intent over today's top-only tag. | Phase 2 (drivers) → Live Test B |
| H3 | Quality visuals lift intent by raising **confidence** and **trust** and lowering decision **effort**. | Phase 2, Sprig |
| H4 | Quality info raises the share choosing high-quality PCPs (steering). | Phase 2 → Live Tests |
| H5 | A rating on every card builds more trust than top-only, without making members leave the list. | Phase 2 (V1 vs. V1-all) → later live test |
| H6 | At equal coverage, a visual adds trust and comprehension over a plain tag. | Phase 2 (V1-all vs. V2) |
| H7 | The four-family breakdown is wanted as detail, so it belongs on the profile. | Phase 2 side-by-side → profile study |
| H8 | Labeled bands are misread least of the three peer-position formats. | Phase 1 |
| H9 | Outcome-based wording is read as health results; "Top rated" is read as patient reviews. | Phase 2 label block |
| H10 | Members define a good doctor differently than ME 2.0 measures. | Phase 2 closing, Sprig |

## Non-goals

- Personalized quality ("strong in diabetes care, which matters for you"). Decided: peer comparison overall only.
- Specialties other than primary care. PCP choice is lower-stakes, so effects here may **understate** what quality info does for specialists.
- The provider profile page (beyond the side-by-side signal); facilities.
- Cost display or plan tiers.

## Anti-goals (a failure even if the study runs)

- Visuals that imply more precision than the data has: no weights, no per-measure numbers.
- Anything that makes quality look like cost, or cost look like quality.
- Questions that lead participants toward the quality info before they've chosen.
- Variants that differ in anything other than the quality element and, where intended, its coverage.
- Copy implying the four families explain the whole match ranking. They make up the **clinical quality score**, one input to ME 2.0 alongside cost and personalization. Always say "clinical quality."
- Steering copy that implies clinical certainty.

## The program at a glance

| Track | Type | Answers | Size | Timing |
|---|---|---|---|---|
| **Live Test A** | **[A/B TEST]** + **[SPRIG SURVEY]** | Does showing quality at all increase intent? | Power calc | Wks 1–6+ |
| **Sign-off** | Stakeholders | Can we show below-average ratings live? | — | Start wk 1 |
| **Phase 1: Format comprehension** | **[USER RESEARCH]** Maze | Which peer-position format is understood best? | ~180 | Build wk 0, field wks 1–2 |
| **Phase 2: Choice test** | **[USER RESEARCH]** Maze | Which version most raises confidence and trust, and steers? Which wording works? | ~360 | Build wks 1–3, field wks 4–5, analyze wk 6 |
| **Live Test B** | **[A/B TEST]** + **[SPRIG SURVEY]** | Do better visuals increase intent over today's tag? | Power calc | After Phase 2 |
| **Follow-ups** | Mixed | Profile breakdown, show-all, Ferry call list, specialists | TBD | Later |

**Week 0 is a build week:** design and build the three Phase 1 formats, start engineering for Live Test A, and start the sign-off conversation. Only the V2 arm of Phase 2 depends on Phase 1; the other arms are built during Phase 1, and V2 is built in week 3 after Phase 1's analysis. Phase 2 fields in weeks 4–5.

## Live Test A: Does showing quality at all increase intent?

**[A/B TEST]** Production traffic in traditional care search. Engineering in week 0; live from week 1.

| Arm | What members see |
|---|---|
| Control | Today's "Highest quality provider" tag on top providers |
| Holdout | No quality tag at all |

- **Why now:** It needs only hiding the tag for a random half of members. No new design, and no below-average ratings, so no sign-off is needed.
- **Primary metric:** intent rate. **Secondary:** share of intent going to high-quality providers; Ferry start rate. **Validation:** completed Ferry bookings and confirmed appointments.
- **Bonus:** gives the real baseline intent rate and its variability, which Live Test B's power calculation needs.
- **Business cost:** the holdout loses whatever steering the tag provides. Agree on the holdout size with product leadership.
- **How to read a null result:** if the tag shows no lift, that doesn't mean quality info can't lift intent; the tag is a weak form. Keep a no-quality holdout in Test B.
- Randomize by member, run at least 2 full weeks, and freeze ME 2.0 ranking logic during the window.

## Phase 1: Format comprehension study

**[USER RESEARCH]** Unmoderated Maze study.

**Label wording:** Phase 1 cards have a "Quality of care" header, and the band word (Above average / Average / Below average) appears once, in the graphic. Everything else in this plan keeps "clinical quality."

**Why first:** Comprehension tests are cheap and kill bad encodings early. People often *prefer* the chart they understand *least*, so we pick on misreading rate, not preference.

| Arm | Format (all use the band words Below average / Average / Above average) | n |
|---|---|---|
| V2a | Bell curve of local PCPs, with band labels | ~60 |
| V2b | Icon array: 10 person figures, N filled, with band label. No "Better than N in 10" sentence (it can contradict the band word) | ~60 |
| V2c | Bar split into three labeled bands, with a marker | ~60 |

All three formats carry the band words because Phase 2 uses them; Phase 1 tests exactly what Phase 2 will show.

**Flow:**

1. Screener (same as Phase 2).
2. **Five-second recall** (first, so it measures a true first glance): card shown briefly, then "What did you learn about this doctor's quality?"
3. The assigned format on the same 5-card list used in Phase 2.
4. Comprehension for position 2 (94th percentile; correct: "better") and position 3 (48th; correct: "about the same"): "Is this doctor better than most doctors like them, about the same, or not as good?" + "How sure are you?" (1–5).
5. Misreading check (open text): V2a "What does the shaded area mean?"; V2b "What do the filled-in figures stand for?"; V2c "What does it mean that the marker is in this band?"
6. Side-by-side of all three for the same provider: "Which is easiest to understand?" and "Why?"

**Icon array edge cases:** a 62nd-percentile doctor shows 6 filled figures and "Average"; a 48th-percentile doctor shows 5. Scores stay as they are, because real doctors sit near band edges and this tension will exist in production. Code "5 or 6 of 10 read as above average" as a named misreading, so we can see how much of V2b's misreading comes from it.

**Decision rule** *(v3.2)*: highest accuracy on the **position 3 ("about the same")** doctor and lowest misreading rate wins; position 2 is a sanity check. Ties go to the lowest confident-and-wrong rate (wrong answer with certainty 4–5), then to the format that fits the 335px card best; preference only breaks a remaining tie. Full flow, data-quality rules, and pilot: `2026-12-08-phase1-maze-study-script_v4.md`.

**What 60 per arm can do:** separate formats that differ by about 25 points in accuracy. Enough to pick between a decent and a weaker format; two close formats may tie, in which case the tiebreakers apply.

**Gate:** if all three fall below ~70% accuracy on the position-3 question, revise and rerun before Phase 2.

## Phase 2: Choice test

**[USER RESEARCH]** Unmoderated Maze study. Each participant sees exactly one variant in the main task.

**What it can and can't tell us:** A forced-choice study can't show a real increase in booking, because nearly everyone picks someone. It measures the **drivers** of lift (confidence, ease, trust), catches variants that push people away, measures steering, and picks which version goes to Live Test B.

### Variants

| Variant | Quality element | Shown on | Isolates |
|---|---|---|---|
| **V0 · Baseline** | None | — | Effect of any quality info |
| **V1 · Top tag** (current) | "Highest quality provider," brand blue, tag only | 2 high-quality PCPs | Benchmark: today |
| **V1-all · Tier tag** | "Above average / Average / Below average clinical quality" | Every card | V1 vs. V1-all = top-only vs. show-all |
| **V2 · Peer position** | Phase 1 winner, exactly as tested in Phase 1 | Every card | V1-all vs. V2 = tag vs. visual |

The four-category breakdown is not a main-task arm (it's headed for the profile). It appears only in the side-by-side (step 8).

### The results list (same in every variant)

- Mobile layout, 5 fictional PCPs. Each card: initials avatar (no photos, so gender, race, and attractiveness can't sway choice), name, specialty, distance under the specialty ("1.8 miles from you", green bold), a bookmark icon, a divider, a "Quality of care" header, the quality graphic (tones of brand blue, the same for every tier; the doctor's band word appears once, in bold, in the graphic), and two equal-width buttons: "Profile" and "Schedule".
- High-quality PCPs at positions 2 and 4 (never 1). Position 4 (Dr. Priya Raman) has one trade-off, distance: 6.9 mi, while the others are 1.2–2.4 mi.
- Order and all non-quality attributes identical across variants. Static screens; traditional search's vertical list; no extras (no ring, no (i) icon, no explainer).

| Position | High quality? | Percentile | Band | Breakdown, side-by-side only (Prev / Ongoing / Prescribing / Referrals) |
|---|---|---|---|---|
| 1 | No | 62 | Average | Avg / Avg / Above / Avg |
| 2 | Yes | 94 | Above average | Above / Above / Avg / Above |
| 3 | No | 48 | Average | Avg / Below / Avg / Avg |
| 4 | Yes (trade-off) | 91 | Above average | Above / Above / Above / Avg |
| 5 | No | 30 | Below average | Below / Avg / Below / Avg |

Band cutoffs (study-only): Below average under the 33rd percentile, Average 33rd–66th, Above average over the 66th.

### Study flow

Steps 3–10 are in fixed order so the main choice is never influenced by later blocks.

1. **Screener** (see Participants).
2. **Scenario:** "Your employer gives you Included Health, a service that helps you find and book care. You've just moved and need a new primary care provider. All the doctors you'll see are in your plan's network. Here are Included Health's results for PCPs near you."
3. **Choice:** "Which provider would you book?" Click a card, or "I wouldn't book any of these."
    - **If "I wouldn't book any of these":** one open question, "What would you need to see to book one of these?", then skip to step 7. This group is the harm signal, so their answers get coded first.
4. **Next action** (lift signal): "What would you do next?" Book this doctor now / Save them and keep looking / Look somewhere else.
5. **Lift drivers:**
    - "How confident are you in this choice?" (1–7)
    - "How easy was it to choose?" (1–7)
    - Likelihood to book the chosen provider (1–7)
    - "Why did you choose them?" (open text)
    - For V1, V1-all, V2: trust in the quality information (1–7)
6. **Booking method:** "How would you most like to book?" Call the office myself / Book online myself / Have Included Health call the office and book for me / Not sure.
7. **Comprehension** (quality variants): positions 2 and 3, as in Phase 1, plus one misreading check (V1: "What does this tag tell you about this doctor?"; V1-all and V2: "What does it mean that this doctor is 'Average'?"). In V1, position 3 has no tag: "about the same" or "not sure" count; "not as good" is a misreading.
8. **Low-rating reaction** (V1-all, V2): show position 5. "How do you feel about Included Health showing this rating?" (open) and "Seeing this makes me trust Included Health's results… more / about the same / less."
9. **Side-by-side** (everyone, including V0):
    - **Shown:** one scrolling screen with the position 2 doctor rendered four ways, labeled Option A–D, randomized order: the current tag; the tier tag; the peer-position visual; the four-category breakdown under "Clinical quality vs. local PCPs."
    - **Asked:** "Which would most help you choose a doctor?" · "Why?" · "Which is easiest to understand at a glance?"
    - **Next screen:** "Should Included Health show a quality rating for every doctor, or only for the best ones?" + "Why?"
10. **Label block:** the same card with seven tag labels in random order. For each: "Where do you think this comes from?", trust (1–7), likelihood to book (1–7). "Top Doctor" + tooltip shown in two steps. Then "Which label would most help you choose?" and "Why?"

| Bucket | Label | What we want to learn |
|---|---|---|
| Ratings / reputation | "Top rated doctor near you" | Control: how many assume patient reviews |
| Outcomes | "Strong track record keeping patients healthy" | Most honest match; likely best on accuracy |
| Generic quality | "A top doctor in your area" | Plain wording and local reference vs. superlatives |
| Ranked / numeric | "Top 10% of local primary care doctors" | Whether a number and "local" clarify |
| Endorsement | "Recommended" | Read as personalized or vouched for (a signal to avoid it) |
| Format | "Top Doctor" badge + tooltip | Whether two layers can be scannable and careful |
| Current | "Highest quality provider" | Benchmark against today |

11. **Closing:** current PCP status, how they usually pick a provider, and "In your own words, what makes a primary care doctor good?" (asked last).

### Measures

- **Lift drivers (primary in research):** confidence, ease, and trust by variant; % choosing "Book now" vs. "Keep looking" vs. "Look somewhere else." Treat as directional; real lift is measured only in Live Test B.
- **Harm check (veto):** a variant that raises "Look somewhere else" or "I wouldn't book any of these" by more than ~10 points vs. V0 is not shipped, even if it beats V1 on trust or confidence. Read the "What would you need to see?" answers to learn why.
- **Steering (secondary):** % choosing a high-quality PCP (position 2 or 4), among everyone and among those who chose.
- **Comprehension:** accuracy and misreading rate. Misreadings count for more than preference.
- **Also:** booking-method preference (Ferry); low-rating reaction; side-by-side and show-all preference; per label: perceived source, trust, booking likelihood.
- **Reading the side-by-side:** preference isn't comprehension (people pick the most detailed option); a gap between "most helpful" and "easiest" suggests detail belongs on the profile; split by assigned group to control for familiarity (V0 is cleanest); code "why" answers for "want to know what it's based on."
- **Open text:** skepticism or cost suspicion, confusion, reassurance ("I feel better knowing…"), references to reviews or distance, low-rating reactions, definitions of a good doctor.

### Sample

About **90 per variant × 4 = 360**. With about 40% choosing a high-quality PCP by chance, this detects choice differences of about **20–21 points**, a bit more after accounting for several comparisons. Rating scales (confidence, trust) are more sensitive than choice. Directional, not precise.

### Participants

US adults 18+ with employer-sponsored insurance who have a PCP or looked for one in the last 2 years. Mix of ages, genders, regions; exclude healthcare and UX research workers. Maze panel with screener, or Rally's member panel if it can supply ~540 across Phases 1 and 2. Phase 1 participants are excluded from Phase 2.

### Gate to Live Test B

Pick **one** treatment. It must beat V1 on confidence or trust, pass the harm check vs. V0, and be understood at least as well as V1. Steering breaks ties. **If the comparisons disagree, the harm check vs. V0 wins:** it's a veto, because lift is the primary goal.

## Live Test B: Do better visuals increase intent over today's tag?

**[A/B TEST]** Production traffic in traditional care search (Dot to follow).

| Arm | What members see |
|---|---|
| Control | Today's top-only tag |
| Treatment | Phase 2 winner |
| No-quality holdout | No quality info. Small, if traffic allows; **required** if Live Test A showed no lift |

**If the winner shows a rating on every card** (V1-all or V2, which is likely): it can only go live with sign-off from legal, network, and provider relations. That's why sign-off starts in week 1. If sign-off is refused or not ready:

- **Fallback 1:** a top-only version of the winner (rating shown only on high-quality providers).
- **Fallback 2, to discuss with legal:** show "Above average" and "Average" but hide "Below average." Easier to approve, but a missing rating may be read as bad.

### Metrics (same definitions as Test A)

| Role | Metric |
|---|---|
| **Primary (lift)** | Intent rate: sessions with a Book tap or Ferry start ÷ sessions that viewed results |
| **Secondary (steering)** | Share of intent going to high-quality providers |
| **Third** | Ferry start rate |
| **Engagement** | Profile views (tracked separately, not part of intent) |
| **Validation** | Completed Ferry bookings and confirmed appointments |

**Validate the proxy:** check that intent moves with completed bookings, so we're not optimizing curiosity.

### Controlling for rank position

ME 2.0 already ranks high-quality providers higher. Compare **arms**, not tiers within an arm; log rank position for every impression; freeze ranking logic during the test.

### Instrumentation (both live tests)

Per card impression: member ID, arm, provider ID, quality tier/percentile shown, rank position, surface, scrolled into view. Per event: profile view, Book tap, Ferry start, Ferry completion, appointment confirmed.

### Sizing and duration

Use Test A's baseline intent rate for the power calculation. Increases in a low rate need a lot of traffic, so check volume early. Run at least 2 full weeks; check for novelty effects. Segments (new vs. returning, client, surface) are hypothesis-generating only.

Before launch, confirm with the ME 2.0 team that thresholds ("Top 10%," band cutoffs) match the real model.

## Sprig surveys

**[SPRIG SURVEY]** Runs during **both** live tests, in all arms, tagged by arm. 2–3 questions each.

| Survey | Trigger | Questions |
|---|---|---|
| **S1 · Chose** | After a Book tap or Ferry start | "What made you choose this doctor?" (open) · "How confident are you in this choice?" (1–5) |
| **S2 · Didn't choose** | Leaving results with no intent, after ≥ 20 seconds | "What would have helped you choose a doctor today?" (open) · "Was anything on this page confusing?" (open) |
| **S3 · Quality comprehension** | Small random sample of results views (arms with quality info) | "What does the [label or visual] on these cards mean to you?" (open) · "How much do you trust it?" (1–7) |

S1 and S2 don't mention quality, so we learn whether members bring it up unprompted. S1's confidence question lets us check H3 (confidence drives lift) on real behavior.

## Follow-ups

- **Profile breakdown study** **[USER RESEARCH]** The four categories on the provider profile; focus on comprehension and trust, shaped by the side-by-side "why" answers.
- **Show-all live** **[A/B TEST]** If not already covered by Test B.
- **Ferry "call list"** **[USER RESEARCH]** then **[A/B TEST]** "Have Included Health call the top-rated doctors for you." Could lift intent, steering, and Ferry at once.
- **Specialists** **[USER RESEARCH]** e.g. orthopedic surgery, where quality likely matters more.
- **Dot context** **[USER RESEARCH]** Carousel layout plus chat explanation.

## Learning loop

Keep one shared log; after each test or phase, update evidence and the decision it led to.

| # | Hypothesis | Evidence so far | Confidence | Decision / next step |
|---|---|---|---|---|
| H1 | Quality at all lifts intent | — | — | — |
| H2 | Better visual lifts intent over today's tag | — | — | — |
| H3 | Lift comes from confidence, trust, ease | — | — | — |
| H4 | Steering toward high quality | — | — | — |
| H5 | Show-all builds trust without loss | — | — | — |
| H6 | Visual > tag on trust | — | — | — |
| H7 | Breakdown belongs on profile | — | — | — |
| H8 | Bands misread least | — | — | — |
| H9 | Outcome label most accurate | — | — | — |
| H10 | Member vs. model definition gap | — | — | — |

Share H10 themes with the ME 2.0 team.

## Constraints

- Quality shown only at overall-score or family level; weights and measures aren't final.
- Mobile card width 335px; formats and tier tags must fit legibly.
- In research, booking intent is self-reported. Real lift comes only from the live tests.

## Decisions needed

1. **Live Test A holdout size**, agreed with product leadership (the holdout loses the tag's steering for the test period).
2. **Sign-off owner** to start the legal / network / provider-relations conversation in week 1, and whether Fallback 2 is acceptable.
3. **Phase 1 at 60 per arm** (+60 participants vs. v2.1). *Alternative:* keep 40 and treat Phase 1 as a screen for bad formats only.
4. **Phase 1 as a separate study** (reverses v1's decision). *Alternative:* all formats in Phase 2 (6 arms of 60, detecting only differences of about 25 points).
5. **Breakdown out of the main task.** Reconsider if it might appear on Dot cards or in the compare view.
6. **Harm threshold** (proposed: flag if "look somewhere else" or "wouldn't book any" rises more than 10 points vs. V0).
7. **Live test owners:** engineering capacity, instrumentation data owner, and who runs the power calculations.

## Left to the builder

- Visual design of V2a–c (all with band words; V2b without the "Better than N in 10" sentence), V1-all, and the breakdown card (side-by-side only), based on demos/quality-badging/ with the prototype's brand blue quality style. Lower tiers use neutral styling, not alarm colors.
- Fictional provider details, identical across variants.
- Random assignment setup in Maze.
- Exact screener wording and closing questions.
- Analysis: chi-square on choice and next-action shares vs. V0 and V1; comparison of rating means; open-text coding with two coders on a 20% overlap sample.
