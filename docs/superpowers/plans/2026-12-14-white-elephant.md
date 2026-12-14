# Virtual White Elephant Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A single host-driven web page for running a white elephant exchange on a screen-shared video call: setup, a wrapped-gift board with classic limited stealing, and a results list.

**Architecture:** A pure rules engine (`game.js`, no DOM, every function returns a new state object) holds all game logic and is unit-tested in Node. A thin UI layer (`app.js`) renders the current phase from state and calls the engine on clicks. `storage.js` saves state, undo history and photos to `localStorage`. Photos are stored apart from game state so undo snapshots stay tiny.

**Tech Stack:** Plain HTML/CSS/JS, no build, no dependencies. Scripts are classic `<script>` tags (not ES modules) so the page also works opened as a file. Tests: `node --test` (Node 24).

**Spec:** `docs/superpowers/specs/2026-12-14-white-elephant-design.md`

## Global Constraints

- Lives at `demos/white-elephant/`. Standalone full-window page: does **not** use the repo's `shell/` side panel.
- Each JS file exposes its API as one global (`WEGame`, `WEStore`, `WEWrap`) and also `module.exports` when `module` exists, so Node tests can `require` it.
- Engine functions never mutate their input state.
- Players and gifts are referenced by `id` everywhere, never by name.
- Giver names never appear on the board during play; only on the results screen.
- Gift numbers on the board are shuffled 1…N, not in player-added order.
- Steals-before-lock default **3**; final swap default **on**.
- Photos resized to max **800px** long side, JPEG quality **0.8**, on upload.
- Undo history capped at **200** snapshots.
- Big, high-contrast type readable on a laptop-sized shared screen; presents drawn in SVG, distinct per gift.

## Review Focus

1. **Refresh in the middle of a steal chain** must resume with the same active player and the same blocked gift. → Task 2 test `state survives JSON round-trip mid-chain`.
2. **Two players with the same first name** must stay distinct in turns and results. → Task 1 test `duplicate names get distinct ids`.
3. **Unchecking "playing" after shuffling** must not leave that person in the turn order. → Task 1 test `startGame drops non-playing players from a stale order`.
4. **An iPhone HEIC photo** (Chrome can't decode it) must show a readable error, not a broken tile. → Task 4 manual check step.
5. **Final swap when every other gift is locked** must offer only "keep". → Task 2 test `final swap with all others locked`.

---

### Task 1: Engine — setup and starting the game

**Files:**
- Create: `demos/white-elephant/game.js`
- Test: `demos/white-elephant/tests/game.test.js`

**Interfaces:**
- Produces (on `WEGame`):
  - `createState() -> State`
  - `addPlayer(state, {name, giftName?}) -> State` — new player `{id, name, giftName: '', playing: true, hasPhoto: false}`; ids are `'p1'`, `'p2'`, … from a counter `state.nextId`.
  - `updatePlayer(state, id, patch) -> State` — patch may contain `name`, `giftName`, `playing`, `hasPhoto`.
  - `removePlayer(state, id) -> State`
  - `playingPlayers(state) -> Player[]`
  - `shuffleOrder(state, rng = Math.random) -> State` — sets `state.order` to a Fisher–Yates shuffle of playing player ids.
  - `canStart(state) -> boolean` — phase `'setup'`, ≥ 2 playing players, all playing players `hasPhoto`.
  - `startGame(state, rng = Math.random) -> State`
- State shape:
  ```js
  { phase: 'setup'|'playing'|'finalSwap'|'done',
    nextId: 1,
    players: [{ id, name, giftName, playing, hasPhoto }],
    settings: { lockAfter: 3, finalSwap: true },
    order: [],            // player ids in turn order
    gifts: [],            // { id, giverId, number, opened, ownerId, steals, locked }
    turnIndex: 0,         // index in order of the current fresh turn
    activeId: null,       // player acting now
    blockedGiftId: null,  // gift the active player may not steal (just taken from them)
    log: [] }             // newest last, plain strings
  ```
- `startGame`: drops ids not playing from `order`; appends playing players missing from `order` (in random order) — or shuffles fresh if `order` is empty. Creates one gift per playing player (`id: 'g' + giverId`), assigns `number` 1…N in shuffled order, `opened:false, ownerId:null, steals:0, locked:false`. Sets `phase:'playing'`, `turnIndex:0`, `activeId: order[0]`, `blockedGiftId:null`.

- [ ] **Step 1: Write the failing tests** (use `node:test` and `node:assert/strict`; a seeded rng helper `seq(...vals)` that returns the values in turn)

```js
test('duplicate names get distinct ids', () => {
  let s = createState(); s = addPlayer(s, {name:'Sam'}); s = addPlayer(s, {name:'Sam'});
  assert.notEqual(s.players[0].id, s.players[1].id);
});
test('addPlayer does not mutate input', () => {
  const s = createState(); addPlayer(s, {name:'A'}); assert.equal(s.players.length, 0);
});
test('canStart needs 2 playing players with photos', () => {
  let s = twoPlayers();                 // helper: A, B added, no photos
  assert.equal(canStart(s), false);
  s = updatePlayer(s, 'p1', {hasPhoto:true}); s = updatePlayer(s, 'p2', {hasPhoto:true});
  assert.equal(canStart(s), true);
  s = updatePlayer(s, 'p2', {playing:false});
  assert.equal(canStart(s), false);
});
test('non-playing player without photo does not block start', () => {
  let s = threePlayersWithPhotos(); s = updatePlayer(s, 'p3', {playing:false, hasPhoto:false});
  assert.equal(canStart(s), true);
});
test('shuffleOrder only includes playing players', () => {
  let s = threePlayersWithPhotos(); s = updatePlayer(s, 'p2', {playing:false});
  s = shuffleOrder(s);
  assert.deepEqual([...s.order].sort(), ['p1','p3']);
});
test('startGame drops non-playing players from a stale order', () => {
  let s = shuffleOrder(threePlayersWithPhotos());
  s = updatePlayer(s, 'p2', {playing:false});
  s = startGame(s);
  assert.equal(s.order.includes('p2'), false);
  assert.equal(s.gifts.length, 2);
});
test('startGame numbers gifts 1..N and starts with order[0]', () => {
  const s = startGame(shuffleOrder(threePlayersWithPhotos()));
  assert.deepEqual(s.gifts.map(g => g.number).sort(), [1,2,3]);
  assert.equal(s.phase, 'playing');
  assert.equal(s.activeId, s.order[0]);
  assert.ok(s.gifts.every(g => !g.opened && g.ownerId === null && g.steals === 0));
});
```

- [ ] **Step 2: Run to verify failure**

Run: `node --test demos/white-elephant/tests/`
Expected: FAIL (`Cannot find module '../game.js'`).

- [ ] **Step 3: Implement the functions above in `game.js`**, wrapped as `(function (root) { … const api = {…}; if (typeof module !== 'undefined') module.exports = api; else root.WEGame = api; })(this);`. Copy objects/arrays you change (`{...s, players: s.players.map(…)}`).

- [ ] **Step 4: Run to verify pass**

Run: `node --test demos/white-elephant/tests/`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add demos/white-elephant/game.js demos/white-elephant/tests/game.test.js
git commit -m "White elephant: rules engine for setup and start"
```

---

### Task 2: Engine — opening, stealing, final swap, results

**Files:**
- Modify: `demos/white-elephant/game.js`
- Test: `demos/white-elephant/tests/game.test.js`

**Interfaces:**
- Consumes: Task 1's state shape and functions.
- Produces (on `WEGame`):
  - `giftOf(state, playerId) -> Gift|null` — the opened gift that player owns.
  - `openGift(state, giftId) -> State`
  - `canSteal(state, giftId) -> boolean`
  - `stealGift(state, giftId) -> State`
  - `canSkip(state) -> boolean` / `skipPlayer(state) -> State`
  - `swapTargets(state) -> Gift[]` — in `'finalSwap'`: opened, unlocked gifts not owned by `order[0]`.
  - `finalSwap(state, giftId|null) -> State` — `null` keeps; ends with `phase:'done'`.
  - `results(state) -> [{playerId, playerName, giftId, giftName, number, giverName}]` in turn order.
  - `slackText(state) -> string` — lines `"<player> got <giftName or 'Gift #n'> (from <giver>)"`, header line `"White elephant results"`.
- All play functions **throw** `Error` on an illegal move (wrong phase, gift already opened, ineligible steal) and leave nothing changed.

Rules (from spec):
- `openGift`: gift must be unopened. Sets `opened:true, ownerId: activeId`. Clears `blockedGiftId`. Logs `"<name> opened Gift #<n>"`. Then: `turnIndex++`; if `turnIndex < order.length` → `activeId = order[turnIndex]`; else (all opened) → if `settings.finalSwap` and `swapTargets` non-empty → `phase:'finalSwap', activeId: order[0]`; otherwise `phase:'done', activeId:null`.
- `canSteal`: phase `'playing'`, gift opened, `!locked`, `ownerId !== activeId`, `id !== blockedGiftId`.
- `stealGift`: `victim = ownerId`; `ownerId = activeId`; `steals++`; `locked = steals >= settings.lockAfter`; `activeId = victim`; `blockedGiftId = giftId`. Does not change `turnIndex`. Logs `"<thief> stole <giftName or 'Gift #n'> from <victim>"` (append `" — locked!"` when it locks).
- `canSkip`: phase `'playing'`, `blockedGiftId === null`, and at least one player after `turnIndex`. `skipPlayer` moves `order[turnIndex]` to the end of `order` and sets `activeId = order[turnIndex]`.
- Invariant: while `'playing'`, the active player holds no gift and at least one gift is unopened.

- [ ] **Step 1: Write the failing tests** (helper `started(n, settings = {}, giftNames = {})`: adds players named `'A'`, `'B'`, … with `hasPhoto:true` and the given gift names, merges `settings` into `state.settings`, then `startGame(s, () => 0.999999)` — that rng makes Fisher–Yates a no-op, so `order = ['p1'…]` and gift `gpK` has number K)

Notes for the implementer: a gift's display name is its giver's `giftName`, falling back to `"Gift #<number>"`. `swapTargets` computes from gifts regardless of phase.

```js
test('open assigns gift and advances turn', () => {
  let s = started(3); const g = s.gifts[0].id;
  s = openGift(s, g);
  assert.equal(giftOf(s, 'p1').id, g); assert.equal(s.activeId, 'p2');
});
test('cannot open an opened gift', () => {
  let s = openGift(started(3), 'gp1'); assert.throws(() => openGift(s, 'gp1'));
});
test('steal hands turn to victim and blocks steal-back', () => {
  let s = openGift(started(3), 'gp1');       // p1 has gp1, p2 active
  s = stealGift(s, 'gp1');
  assert.equal(giftOf(s, 'p2').id, 'gp1'); assert.equal(s.activeId, 'p1');
  assert.equal(canSteal(s, 'gp1'), false);   // no immediate steal-back
  assert.throws(() => stealGift(s, 'gp1'));
});
test('steal eligibility: own gift and blocked gift', () => {
  let s = openGift(openGift(started(4), 'gp1'), 'gp2'); // p3 active
  assert.equal(canSteal(s, 'gp1'), true);
  s = openGift(s, 'gp3');                     // p4 active
  s = stealGift(s, 'gp3');                    // p4:gp3, p3 active, gp3 blocked
  assert.equal(canSteal(s, 'gp3'), false);
  assert.equal(canSteal(s, 'gp1'), true);
  assert.equal(canSteal({...s, activeId: 'p1', blockedGiftId: null}, 'gp1'), false); // own gift
});
test('gift locks on 3rd steal', () => {
  let s = started(5); s = openGift(s, 'gp1');  // p1:gp1, p2 active
  s = stealGift(s, 'gp1');                     // p2:gp1, p1 active (1)
  s = openGift(s, 'gp2');                      // p1:gp2, p3 active
  s = stealGift(s, 'gp1');                     // p3:gp1, p2 active (2)
  s = openGift(s, 'gp3');                      // p2:gp3, p4 active
  s = stealGift(s, 'gp1');                     // p4:gp1 (3) → locked, p3 active
  const g = s.gifts.find(x => x.id === 'gp1');
  assert.equal(g.steals, 3); assert.equal(g.locked, true);
  assert.equal(canSteal(s, 'gp1'), false);
});
test('lockAfter setting is respected', () => {
  let s = started(3, {lockAfter: 1}); s = openGift(s, 'gp1'); s = stealGift(s, 'gp1');
  assert.equal(s.gifts.find(x => x.id === 'gp1').locked, true);
});
test('state survives JSON round-trip mid-chain', () => {
  let s = openGift(started(3), 'gp1'); s = stealGift(s, 'gp1');
  const r = JSON.parse(JSON.stringify(s));
  assert.equal(r.activeId, 'p1'); assert.equal(canSteal(r, 'gp1'), false);
  const r2 = openGift(r, 'gp2'); assert.equal(r2.activeId, 'p3');
});
test('last open goes to final swap for player 1', () => {
  let s = started(2); s = openGift(s, 'gp1'); s = openGift(s, 'gp2');
  assert.equal(s.phase, 'finalSwap'); assert.equal(s.activeId, 'p1');
  s = finalSwap(s, 'gp2');
  assert.equal(giftOf(s, 'p1').id, 'gp2'); assert.equal(giftOf(s, 'p2').id, 'gp1');
  assert.equal(s.phase, 'done');
});
test('final swap off ends the game', () => {
  let s = started(2, {finalSwap: false}); s = openGift(openGift(s, 'gp1'), 'gp2');
  assert.equal(s.phase, 'done');
});
test('final swap with all others locked', () => {
  let s = started(2, {lockAfter: 1}); s = openGift(s, 'gp1');
  s = stealGift(s, 'gp1');                     // p2:gp1 locked, p1 active
  s = openGift(s, 'gp2');                      // all open
  assert.deepEqual(swapTargets(s), []); assert.equal(s.phase, 'done');
});
test('finalSwap(null) keeps gifts', () => {
  let s = openGift(openGift(started(2), 'gp1'), 'gp2');
  s = finalSwap(s, null); assert.equal(giftOf(s, 'p1').id, 'gp1'); assert.equal(s.phase, 'done');
});
test('skip moves active player to the end', () => {
  let s = skipPlayer(started(3));
  assert.deepEqual(s.order, ['p2','p3','p1']); assert.equal(s.activeId, 'p2');
});
test('cannot skip mid-chain or last player', () => {
  let s = stealGift(openGift(started(3), 'gp1'), 'gp1'); assert.equal(canSkip(s), false);
  let t = openGift(openGift(started(3), 'gp1'), 'gp2'); assert.equal(canSkip(t), false);
});
test('results and slackText name winner, gift and giver', () => {
  let s = started(2, {}, {p1: 'Mug'});
  s = finalSwap(openGift(openGift(s, 'gp1'), 'gp2'), null);
  const r = results(s);
  assert.deepEqual(r[0], {playerId:'p1', playerName:'A', giftId:'gp1', giftName:'Mug', number: r[0].number, giverName:'A'});
  assert.match(slackText(s), /^White elephant results\nA got Mug \(from A\)\nB got Gift #\d \(from B\)$/);
});
```


- [ ] **Step 2: Run to verify failure**

Run: `node --test demos/white-elephant/tests/`
Expected: new tests FAIL (`openGift is not a function`).

- [ ] **Step 3: Implement the functions above in `game.js`.**

- [ ] **Step 4: Run to verify pass**

Run: `node --test demos/white-elephant/tests/`
Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add demos/white-elephant/game.js demos/white-elephant/tests/game.test.js
git commit -m "White elephant: open, steal, lock, final swap, results"
```

---

### Task 3: Present artwork

**Files:**
- Create: `demos/white-elephant/wrap.js`
- Test: `demos/white-elephant/tests/wrap.test.js`

**Interfaces:**
- Produces: `WEWrap.wrapSVG(number: number) -> string` — an `<svg viewBox="0 0 200 200">` present: box with patterned paper, ribbon cross, bow, and the gift number large on a tag. Deterministic per number; at least 6 paper colors × 4 patterns (stripes, dots, stars, plain) and 4 ribbon colors, chosen so neighbors 1…12 don't repeat the same color+pattern. Pattern ids include the number so several SVGs on one page don't clash.

- [ ] **Step 1: Write the failing tests**

```js
test('wrapSVG is deterministic and shows the number', () => {
  assert.equal(wrapSVG(4), wrapSVG(4)); assert.match(wrapSVG(4), /<svg[^>]*viewBox="0 0 200 200"/); assert.match(wrapSVG(4), />4</);
});
test('gifts 1..12 all look different', () => {
  const set = new Set(Array.from({length:12}, (_, i) => wrapSVG(i + 1).replace(/>\d+</, '><').replace(/-\d+/g, '')));
  assert.equal(set.size, 12);
});
```

- [ ] **Step 2: Run** `node --test demos/white-elephant/tests/` — Expected: FAIL.
- [ ] **Step 3: Implement `wrapSVG`.**
- [ ] **Step 4: Run** — Expected: all pass.
- [ ] **Step 5: Commit** `git add demos/white-elephant/wrap.js demos/white-elephant/tests/wrap.test.js && git commit -m "White elephant: drawn present artwork"`

---

### Task 4: Page shell, storage and the setup screen

**Files:**
- Create: `demos/white-elephant/index.html`, `demos/white-elephant/style.css`, `demos/white-elephant/storage.js`, `demos/white-elephant/app.js`
- Modify: `index.html` (repo root) — add `<li><a href="demos/white-elephant/">White elephant</a></li>` to the demo list.

**Interfaces:**
- Consumes: `WEGame` (Tasks 1–2), `WEWrap` (Task 3).
- Produces:
  - `WEStore.load() -> {state, history} | null` / `WEStore.save(state, history)` — key `'we-game'`; on quota error returns `false` and the app shows a banner "Couldn't save — try smaller photos".
  - `WEStore.getPhoto(id) -> string|null` / `WEStore.setPhoto(id, dataUrl) -> boolean` / `WEStore.deletePhoto(id)` — key `'we-photo-' + id`.
  - `WEStore.resizeImage(file, maxSide = 800, quality = 0.8) -> Promise<string>` — loads via `createImageBitmap` (fallback `<img>`), draws to canvas, `toDataURL('image/jpeg', quality)`; rejects if the image can't be decoded.
  - In `app.js`: `commit(nextState)` pushes the current state onto `history` (cap 200), sets state, saves, re-renders. `undo()` pops. `render()` switches on `state.phase`.
- Page: one `<main id="app">`; `index.html` loads `game.js`, `wrap.js`, `storage.js`, `app.js` with plain `<script>` tags at end of body.

Setup screen content (spec "Screens → 1. Setup"):
- Title "White Elephant".
- "Add player" form: name input + Add button (Enter submits).
- Each player row: name (editable), photo drop/choose button showing a thumbnail once set, gift name input (placeholder "Gift name (optional)"), "Playing" checkbox, Remove (confirm).
- Rules: "Gift locks after [3] steals" number input (1–9), "Player 1 gets a final swap" checkbox.
- "Shuffle order" button → numbered list of playing players; button label becomes "Reshuffle".
- "Start game" button, disabled unless `canStart`; a line under it says what's missing ("Mia needs a photo").
- Setup edits do not go into undo history.

- [ ] **Step 1: Build the files above.** Use a festive dark-green / cream / red palette with large type (base 18px, headings 32px+).
- [ ] **Step 2: Verify in the browser.** Start the `demos` preview server (port 8766), open `/demos/white-elephant/`. Add 3 players, attach photos, uncheck one, shuffle, confirm Start enables only when every playing player has a photo. Reload: everything is still there. Check console for errors.
- [ ] **Step 3: HEIC check.** Attach a non-image or undecodable file: the row shows "That photo couldn't be read — save it as JPG or PNG and try again." No broken thumbnail.
- [ ] **Step 4: Commit** `git add demos/white-elephant index.html && git commit -m "White elephant: setup screen and saving"`

---

### Task 5: Game board

**Files:**
- Modify: `demos/white-elephant/app.js`, `demos/white-elephant/style.css`

**Interfaces:**
- Consumes: `WEGame.openGift/stealGift/canSteal/canSkip/skipPlayer/giftOf/swapTargets/finalSwap`, `WEWrap.wrapSVG`, `WEStore.getPhoto`.

Board content (spec "Screens → 2. Game board"):
- **Turn banner**, top, very large: fresh turn → "<name>'s turn — open a present or steal"; mid-chain (`blockedGiftId` set) → "<name> got robbed! Open a present or steal something else"; final swap → "<name>, final swap: trade with any unlocked gift or keep yours". Smaller "Up next: <name>" when there is one.
- **Grid**, gifts sorted by `number`, sized so 12 fit without scrolling at 1280×720. Wrapped: `wrapSVG(number)`, whole tile clickable. Opened: photo, gift name (or "Gift #n"), "<owner>" , "Steals 2/3", a "Locked" badge when locked, and a Steal button only when `canSteal` (in final swap: a "Swap" button on `swapTargets`, plus a "Keep my gift" button in the banner).
- **Reveal:** clicking a wrapped present runs a ~1.2s unwrap (lid lifts / paper tears via CSS), then a full-screen overlay with the large photo, gift name, "<name> opened Gift #n"; click or Space closes and commits `openGift`. Clicking Steal asks "<thief> steals <gift> from <owner>?" then commits.
- **Sidebar:** turn order list — done (has had a fresh turn), now (highlighted), waiting.
- **Activity:** last 3 `state.log` lines under the grid.
- **Host bar:** Undo (disabled with empty history; keyboard Z), "Move to end" (enabled when `canSkip`), "Reset game" (confirm; clears state and photos only after a second confirm "Also delete photos?" — otherwise returns to setup with players kept).

- [ ] **Step 1: Build the board.**
- [ ] **Step 2: Verify in the browser** with 4 players: open, steal, chain, steal-back blocked (no Steal button on that gift), lock on 3rd steal (set lock to 2 to speed up), Move to end, Undo several steps (including undoing an open after the reveal), reload mid-chain and confirm the same banner returns. Screenshot at 1280×720 with 12 gifts to confirm no scrolling. Console clean.
- [ ] **Step 3: Commit** `git add demos/white-elephant && git commit -m "White elephant: game board, reveal, steals, undo"`

---

### Task 6: Results screen

**Files:**
- Modify: `demos/white-elephant/app.js`, `demos/white-elephant/style.css`
- Modify: `README.md` — one bullet under Demos: "`demos/white-elephant/`: host-driven virtual white elephant (setup → board → results). Standalone page, not the demo shell. Tests: `node --test demos/white-elephant/tests/`."

**Interfaces:**
- Consumes: `WEGame.results`, `WEGame.slackText`.

Content (spec "Screens → 3. Results"): heading "Who got what"; table rows in turn order: player · photo thumbnail + gift name · "Brought by <giver>"; "Copy for Slack" (`navigator.clipboard.writeText(slackText(state))`, then button reads "Copied!" for 2s); Undo still available; "New game" (same as Reset).

- [ ] **Step 1: Build it.**
- [ ] **Step 2: Verify in the browser:** finish a 3-player game including a final swap, confirm results match the board, paste the copied text into the console to check it equals `slackText`. Run `node --test demos/white-elephant/tests/` — all pass.
- [ ] **Step 3: Commit** `git add demos/white-elephant README.md && git commit -m "White elephant: results and copy for Slack"`

---

## Addendum: Round 2 (spec addendum 2026-12-14)

### Task 7: Engine — round 2

**Files:** Modify `demos/white-elephant/game.js`, `demos/white-elephant/tests/game.test.js`

**Interfaces:**
- `createState().settings.secondRound = true`. Test helper `started()` defaults `secondRound: false` so existing tests keep testing round 1 + final swap.
- New state fields: `round2Order: []`, `round2Index: 0`, `takeBack: null | { playerId, giftId }` (gift that player may not take back on their turn).
- `openGift(state, giftId, rng = Math.random)`: when the last gift opens and `settings.secondRound`, go to `phase: 'round2'`, `round2Order = shuffle(order, rng)`, `round2Index = 0`, `activeId = round2Order[0]`, log `"Round 2 begins"`. Final swap only when `secondRound` is off.
- `round2Targets(state) -> Gift[]`: opened, unlocked, not the active player's, not `takeBack.giftId` when `takeBack.playerId === activeId`; `[]` if the active player's gift is locked.
- `round2Move(state, giftId | null) -> State`: `null` keeps (log `"Round 2: <name> kept <gift>"`). Otherwise straight trade: target `steals++`, `locked = steals >= lockAfter`, target → active, active's gift → target's owner; `takeBack = { playerId: targetOwner, giftId: target.id }`; log `"Round 2: <name> swapped <mine> for <theirs> with <owner>"` (+ `" — locked!"`). Keep clears `takeBack`. Then `round2Index++`; next `activeId`, or `phase: 'done'` after the last. Throws on wrong phase or a gift not in `round2Targets`.

Tests (RED first): last open enters round 2 with a permutation of `order`; keep advances; swap trades both gifts and counts a steal; lock on swap; locked own gift → no targets; take-back blocked only for the very next turn of the person swapped from; round 2 ends in `done` after everyone; `secondRound` on skips the final swap; JSON round-trip mid round 2.

### Task 8: UI — round 2

**Files:** Modify `demos/white-elephant/app.js`, `demos/white-elephant/style.css`

- Setup rules: "Second round (new order: swap or keep)" checkbox (`data-setting="secondRound"`); final-swap checkbox shown only when it's off.
- Board in `round2`: banner "Round 2 · <name>'s turn" / "Swap with any unlocked gift, or keep yours." + "Keep my gift" button + "Up next"; Swap buttons on `round2Targets`; confirm "<name> swaps <mine> for <theirs> with <owner>?"; sidebar shows the round 2 order (done/now/waiting) under "Round 2 order".
- Verify in the browser: full two-round game, take-back blocked, lock via swap, refresh mid round 2, Undo across the round boundary.
