# Virtual White Elephant — Design

## Intent

Run our team's white elephant gift exchange over a video call. One host (Divya) shares their screen and drives the game. Coworkers Slack the host a photo of their gift; the host loads the photos ahead of time. On the board, every gift sits under a drawn present so nobody can tell what it is until it's opened. The point is a fun, easy-to-follow game on a shared screen, and a clear record at the end of who got what and who brought it.

Team size: 10–11 people, and not everyone may play.

## Goals

- Host-only setup: add each player's name, their gift photo, and an optional short gift name.
- Mark who is playing, so people who sit out don't get a turn or a present.
- Shuffle a random turn order, with a reshuffle allowed before the game starts.
- A board showing every gift as a grid: wrapped presents until opened, then the photo.
- Classic stealing with limits, plus Player 1's final swap (rules below).
- Results at the end: who ended up with each gift and who brought it, copyable into Slack.
- Survive an accidental refresh mid-game.

## Non-goals

- No coworker-facing link, logins, or multiple devices. Only the host's browser.
- No turn timer, sound effects, product links, CSV export, or import file.
- No adding a new player once the game has started.

## Anti-goals (would make it a failure even if it works)

- Giving away whose gift is whose before it's opened (giver names stay hidden during play, and the gift numbers on the board are shuffled, not in the order players were added).
- Losing the game state on refresh.
- A board people on the call can't follow: whose turn it is and why must always be obvious, especially mid-steal.

## Approaches considered

1. **Single web page in the host's browser (picked).** Static HTML/CSS/JS, no server, state saved in the browser. Simplest, nothing to host, fits this repo's standalone demos.
2. **Hosted app with a backend.** Coworkers could watch on their own screens or self-submit photos. Rejected: the host is screen-sharing and collecting photos via Slack, so this adds cost and work for nothing.
3. **Slide deck / Figma click-to-reveal.** Rejected: can't track ownership, steal counts, locks, or turn order.

## Game rules (as decided)

- **On your turn:** open a wrapped present, or steal an opened gift.
- **Opening** ends the turn chain; play moves to the next person in order.
- **Stealing:** the person stolen from goes immediately, choosing to open a present or steal a different gift. Chains continue until someone opens.
- **No immediate steal-back:** you can't take back the gift that was just stolen from you.
- **Lock after 3 steals:** a gift locks to its current owner on its 3rd steal and can't be stolen again. (The number is a setting, default 3.)
- **Player 1's final swap:** once every gift is open, Player 1 may swap with any unlocked gift, or keep theirs. Then the game ends.
- You may open the gift you brought (nobody can tell which it is). The steal button doesn't appear on your own current gift.

## Screens

**1. Setup**
- Player list: name, photo upload (downscaled on add so storage stays small), optional gift name, "playing" checkbox, remove.
- Rules: steals-before-lock (default 3), final swap on/off (default on).
- "Shuffle order" shows the numbered order; can reshuffle. "Start game" is enabled once at least 2 playing players each have a photo.

**2. Game board (what's screen-shared)**
- Turn banner: "Sam's turn: open a present or steal". During a chain: "Jordan was robbed! Jordan's turn". Shows who's next.
- Gift grid: wrapped presents numbered Gift 1…N, each with its own paper/bow so they look distinct. Opened gifts show photo, gift name, current owner, steals count (e.g. 2/3), and a Locked badge.
- Clicking a wrapped present plays a short unwrap reveal, shows the photo big, then assigns it.
- Eligible opened gifts show a Steal button; ineligible ones (locked, yours, just-stolen-from-you) don't.
- Turn order sidebar: done / now / waiting.
- Activity line: last few events ("Alex stole the Espresso Maker from Jordan").
- Host controls: Undo (multiple steps), "Skip — move to end" for someone who stepped away, and "Reset game" with confirmation.

**3. Results**
- Table: Player → Gift (photo thumbnail + name) → Brought by.
- "Copy for Slack" puts a plain-text list on the clipboard.

## Look

Festive but high contrast, with big type, readable on a shared Zoom/Meet screen on a laptop. Presents are drawn in the page (CSS/SVG), not edited photos.

## Technical

- Lives at `demos/white-elephant/` (`index.html`, CSS, JS), no build step, matching the other demos. Linked from the repo's `index.html`.
- State in `localStorage`, saved after every action. Photos resized to ~800px on the long side as JPEG on upload so 11+ photos fit comfortably.
- Undo uses a snapshot history of game state.

## Left to the builder

- Exact wrapping designs, colors, and unwrap animation.
- Grid layout and responsive breakpoints for 2–12 gifts.
- Wording of banners and buttons, within the tone above.

## Addendum (2026-12-14): Round 2

Decided with Divya after the first build.

- **Round 1** is unchanged: open or steal, with steal chains and locks.
- **Round 2** starts when every present is open. The app shuffles a **new random order** and shows it.
- On their round 2 turn, each person either **swaps** their gift with any unlocked gift (the other person gets theirs, a straight trade) or **keeps** theirs. **No chains:** one turn per person, then the next person in the round 2 order goes. Round 2 ends after everyone has had one turn, then results.
- **Swaps count as steals** toward the lock (3 by default, across both rounds). A gift locked to you can't be swapped away.
- **No immediate take-back:** if your gift was swapped away on the turn right before yours, you can't take that same gift back.
- **Setup:** a "Second round" checkbox, on by default. While it's on, Player 1's final swap doesn't happen (everyone gets a turn), and the final-swap checkbox is hidden. Turning it off restores the final swap.
- The log labels round 2 moves ("Round 2: Sam swapped Mug for Candle with Priya").

Approaches considered: chains in round 2 (more chaotic, but with no presents left to open nothing ends a chain except someone choosing to keep) — rejected for straight trades.
