# PCP Clinical Quality Visualization Study: Design

Date: 2026-12-08
Status: Draft, awaiting approval
Change log: Removed patient ratings and reviews from stimuli; distance is the only trade-off for position 4. Removed availability (next available slot) from stimuli; card CTAs are "Profile" and "Schedule" (equal widths). Phase 1 cards label quality "Quality of care" (Phase 2 and the rest of this plan keep "clinical quality"). Cards now match the care search card: In-network chip, bookmark icon, and a generic clinic name with the distance to its right. Quality graphics use the green peer-comparison style; the icon array uses 10 person figures instead of circles. (Circle references below are the original v1 design.) Removed the In-network chip from all cards; participants are told all doctors are in network. Cards: initials (no photos), clinic name removed, distance under the specialty as "N miles from you" (green bold); header is "Quality of care" with the band word shown once, in the graphic; quality graphics use tones of brand blue (#0012E7), the same for every tier (no green), with solid markers.

## Intent and why

We need to decide how a primary care provider's (PCP's) clinical quality is shown on the
provider card in search results lists, in both Dot chats and traditional care search. The
business goal is to get more members to pick high-quality PCPs and book through our booking
partner, Ferry.

The study compares a simple representation (a tag) with more complex ones (a peer-position
bar and a measure-family breakdown), against a no-quality baseline. It also tests which tag
wording members understand and trust most.

Past research (HeyMarvin, Alternative Plan Design, Jul–Aug 2026) shows members are skeptical
of bare quality labels from an insurer: they suspect cost-saving motives, want to see the
criteria behind "high quality", and often trust patient reviews more. That is why trust is
measured directly, not just preference.

## What the quality data is (for primary care)

- Match Engine 2.0: 47 clinical quality measures in four families:
  1. Prevention (e.g. colorectal and cervical cancer screening)
  2. Chronic-condition care and medication adherence (diabetes, asthma, statin and
     antihypertensive adherence)
  3. Safe prescribing and appropriate care (opioid and benzodiazepine prescribing, avoidable
     spine imaging or cardiac tests)
  4. Referral quality and patient relationships (cardiology or orthopedic referrals,
     new-patient return rate, length of relationship)
- Measures combine into one clinical score via weights; higher is better. Cost is a separate
  score.
- Measures and weights are not final.

## Goals

1. Learn which representation (V0, V1, V2a–c, V3) leads the most participants to choose a high-quality
   PCP and say they'd book.
2. Learn which representation members trust and understand, and how often each is
   misread. For the peer-position formats, learn whether members understand quality better
   as a shape (bell curve), a count (icon array), or a position (labeled bands).
3. Learn which tag label members understand and trust most, and which makes them most likely
   to book.

## Non-goals

- Personalized quality ("strong in diabetes care, which matters for you"). Decided: peer
  comparison overall only.
- Specialties other than primary care.
- The provider profile page; facilities.
- Cost display or plan tiers.
- Measuring real Ferry bookings (a possible follow-up live A/B test of the winner vs the
  current tag).

## Anti-goals (a failure even if the study runs)

- Visuals that imply more precision than the data has: no weights, no per-measure numbers.
- Anything that makes quality look like cost, or cost look like quality.
- Questions that lead participants toward the quality info (e.g. "Did the quality badge help
  you?" before they've chosen).
- Variants that differ in anything other than the quality element.

## Approaches considered

- **A. Unmoderated choice test in Maze (chosen).** Each participant sees one variant in a
  realistic list, picks a PCP, and rates booking intent and trust. Measures whether the
  visual shifts choice, with enough people to see differences. Trade-off: the "why" comes
  only from short typed answers, and booking intent is self-reported.
- **B. AI-moderated interviews in Maze.** Richer "why", but everyone sees every variant and
  the sample is small, so it shows preference, not effect on choice.
- **C. Live A/B in production.** Strongest evidence (real Ferry bookings), but needs
  engineering, real data, and traffic. Kept as a follow-up.

Tag labels, considered two ways:

- **Label block at the end (chosen).** Every participant rates all labels on the same card,
  in random order. No added participants, and each label gets the full sample.
- **Each label as its own group.** Shows effect on choice, but adds about 100–120
  participants, and small wording differences rarely show up in choice at that size.

## Decisions

### Variants (between-subjects; each participant sees exactly one in the main task)

| Variant | Quality element | Shown on |
|---|---|---|
| V0 · Baseline | None | — |
| V1 · Tag | "Highest quality provider" (decided: the current label, so V2 and V3 are compared against what ships today; prototype's brand blue style, tag only) | The 2 high-quality PCPs only |
| V2a · Bell curve (control) | Single score as a marker on a bell curve of local PCPs | Every card |
| V2b · Icon array | Single score as 10 circles, N filled, with "Better than N in 10 local primary care doctors" | Every card |
| V2c · Labeled bands | Single score as a marker on a bar split into three bands labeled with V3's words: Below average / Average / Above average (decided) | Every card |
| V3 · Breakdown | The four families, each rated vs. local PCPs on a 3-level scale (Above avg / Average / Below avg), under a "Clinical quality vs. local PCPs" heading | Every card |

V3 family names (plain-language rewrites, my call):
Preventive screenings · Ongoing conditions · Safe prescribing · Referrals & continuity.

The same wording, "clinical quality", is used wherever a variant names it.

### The results list (same in every variant)

- Mobile layout, one results list of 5 fictional PCPs. Each card shows: initials avatar (no photos, so gender, race, and attractiveness can't sway choice), name, specialty, distance under the specialty ("1.8 miles from you", green bold), a bookmark icon, a divider, a "Quality of care" header, the quality graphic (tones of brand blue, the same for every tier; the doctor's band word appears once, in bold, in the graphic), and two equal-width buttons: "Profile" and "Schedule" (for Ferry booking).
- 2 of the 5 are high quality. Neither is in position 1. Proposed: positions 2 and 4.
- One of the two high-quality PCPs (position 4, Dr. Priya Raman) has a trade-off: distance.
  She is 6.9 mi away; the others are 1.2–2.4 mi. So choosing her is a real decision.
- List order, names, photos, and all non-quality attributes are identical across variants.
- Static screens, no taps, so each variant is judged only on what's visible in the list.
- **Context: traditional care search's vertical mobile list** (my call). Dot shows cards in
  a 3-per-page carousel and adds a chat message explaining the tag. That would hide position
  4 and give V1 extra explanation the other variants lack. Testing both contexts would double
  the groups. The card findings carry over to Dot, because both use the same card.
- **No extras on any variant** (my call): no photo ring, no info (i) icon, no explainer
  text. V1 is the tag text and icon only. The ring and icon would add pull or imply an
  explanation for some variants but not others. (The prototype's "Highest quality provider"
  explainer also mentions cost efficiency, which conflicts with the anti-goals, so it stays
  out.)

Proposed quality values (consistent across V1–V3):

| Position | High quality? | V2 percentile | V3 ratings (Prev / Ongoing / Prescribing / Referrals) |
|---|---|---|---|
| 1 | No | 62 | Avg / Avg / Above / Avg |
| 2 | Yes | 94 | Above / Above / Avg / Above |
| 3 | No | 48 | Avg / Below / Avg / Avg |
| 4 | Yes (with a trade-off) | 91 | Above / Above / Above / Avg |
| 5 | No | 30 | Below / Avg / Below / Avg |

Percentiles of 90 or higher match the V1 tag and the "Top 10%" label.

V2c band cutoffs (study-only, my call; ME 2.0 doesn't define bands): Below average under the
33rd percentile, Average 33rd–66th, Above average over the 66th. With the values above,
positions 2 and 4 are Above average, 1 and 3 are Average, and 5 is Below average. Because
V2c and V3 share the same words, differences between them come from the format, not the
wording.

### Study flow (one Maze unmoderated study)

1. Screener (see Participants).
2. Short scenario, framed as an Included Health benefit (decided): "Your employer gives you
   Included Health, a service that helps you find and book care. You've just moved and need a
   new primary care provider. Here are Included Health's results for PCPs near you." Screens
   carry Included Health branding, and the quality rating is presented as Included Health's.
   The trust results are about trusting an Included Health rating, which is the point.
3. **Choice:** the participant's assigned variant; "Which provider would you book?" (click
   on the card).
4. **Ratings:** likelihood to book the chosen provider (1–7); "Why did you choose them?"
   (open text). For V1–V3: trust in the quality information (1–7).
5. **Comprehension (V1, V2a–c, V3; decided, applied to all quality variants as my call):**
   asked about two doctors, position 2 (94th percentile; correct answer "better") and
   position 3 (48th percentile; correct answer "about the same"), so we catch people who read
   every mark as good:
   - "Is this doctor better than most doctors like them, about the same, or not as good?"
   - "How sure are you?" (1–5)

   Then one misreading check per variant (open text, coded as correct or as a named
   misreading):
   - V1: "What does this tag tell you about this doctor?"
   - V2a: "What does the shaded area mean?"
   - V2b: "What do the filled circles stand for?"
   - V2c: "What does it mean that the marker is in this band?"
   - V3: "What does 'Average' mean here?"

   In V1, position 3 has no tag, so "about the same" or "not sure" are both counted;
   saying "not as good" is noted as a misreading (absence of a tag read as bad).
6. **Side-by-side:** V1, V2a, V2b, V2c, and V3 shown together (random order) for the same provider;
   "Which would most help you choose a provider?" and "Why?" Every participant, including
   V0, sees this.
7. **Label block:** the same card shown seven times, each with a different tag label, in
   random order. Labels (decided), with the question each is meant to answer:

   | Bucket | Label | What we want to learn |
   |---|---|---|
   | Ratings / reputation | "Top rated doctor near you" | Control: how many assume it comes from patient reviews |
   | Outcomes | "Strong track record keeping patients healthy" | Most honest match to the measure; expected best on accuracy, weaker on punch |
   | Generic quality | "A top doctor in your area" | Plain wording and a local reference point, vs. superlatives |
   | Ranked / numeric | "Top 10% of local primary care doctors" | Whether a number and "local" clarify the comparison |
   | Endorsement | "Recommended" | Whether people read it as personalized or vouched for by a person (a signal to avoid it) |
   | Format | "Top Doctor" badge + tooltip | Whether a two-layer badge lets us be scannable and careful |
   | Current (my call) | "Highest quality provider" | Benchmark: every new label is compared against what ships today |

   For each label (my call, kept short because seven labels add up):
   - "Where do you think this comes from?" (single choice, random order: patient reviews and
     ratings / health results of the doctor's patients / what it costs the health plan /
     picked for me personally / recommended by a person / not sure)
   - Trust (1–7)
   - Likelihood to book (1–7)

   **"Top Doctor" + tooltip** is shown in two steps (my call, since screens are static):
   first the badge alone, answering the three questions; then the same card with the tooltip
   open ("Patients tend to have better health results than with most local doctors"),
   answering them again. The change shows what the second layer adds.

   Then: "Which label would most help you choose a doctor?" and "Why?" (open text).

   The ratings-based label's "where does it come from" result is the control: it tells us
   how often people default to "patient reviews" for any label.

8. Closing questions (current PCP status, how they usually pick a provider).

Order of steps 3 to 8 is fixed, so the main choice is never influenced by later blocks.

### Measures

- **Primary:** % of participants who choose a high-quality PCP (position 2 or 4), by variant.
- **Key secondary:** comprehension accuracy and misreading rate, by variant. Misreadings
  count for more than preference, since people often prefer the chart they understand least.
- **Secondary:** booking likelihood; trust in quality info; confidence;
  side-by-side preference; per label: perceived source (accuracy = choosing "health results"
  for outcome-based labels), trust, and booking likelihood.
- Open-text answers are coded for themes (especially skepticism, "what does this mean", and
  references to reviews or distance).

### Sample

About 60 completes per variant, 6 variants: 360 for the main task (decided: all V2
formats in the main test, not a separate study). Every participant does the label
block. This size can detect large differences in choice (on the order of 20–25 percentage
points). It is a directional study, not a precise one.

### Participants (my calls)

- US adults 18+ with employer-sponsored health insurance.
- Have a PCP or have looked for one in the last 2 years.
- Mix of ages, genders, and regions; exclude people who work in healthcare or UX research.
- Source: the Maze participant panel with a screener. Rally's member panel could be used
  instead if it can supply about 360 people.

## Constraints

- Quality is shown only at the overall score or family level. Weights and measures aren't
  final, so nothing on screen should depend on them.
- Mobile card width (335px in the prototype). V3 is the tallest card, and V2b's 10 circles
  and V2c's band labels must fit the width legibly.
- Booking intent is self-reported.

## Left to the builder

- Visual design of V2a–c and V3, within the content above. Base the cards on
  `demos/quality-badging/` (Dot and traditional share the mobile card), using the
  prototype's brand blue quality style.
- Fictional provider names, photos, and non-quality details, as long as they're identical
  across variants and the trade-off on position 4 is clear but not extreme.
- How random assignment to the 6 variants is set up in Maze (a variant split within one
  study, or six studies sharing one screener).
- Exact screener wording and closing questions.
- Confirm with the ME 2.0 team that "Top 10%" matches the real badge threshold before
  launch; if the threshold differs, change the number to match it.
- Analysis method (e.g. chi-square on choice share, comparison of rating means).
