const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../game.js');
const { createState, addPlayer, updatePlayer, removePlayer, playingPlayers,
  shuffleOrder, canStart, startGame } = G;

const NO_SHUFFLE = () => 0.999999;

function twoPlayers() {
  let s = createState();
  s = addPlayer(s, { name: 'A' });
  s = addPlayer(s, { name: 'B' });
  return s;
}
function threePlayersWithPhotos() {
  let s = createState();
  for (const n of ['A', 'B', 'C']) s = addPlayer(s, { name: n });
  for (const p of s.players) s = updatePlayer(s, p.id, { hasPhoto: true });
  return s;
}
function started(n, settings = {}, giftNames = {}) {
  let s = createState();
  for (let i = 0; i < n; i++) s = addPlayer(s, { name: String.fromCharCode(65 + i) });
  for (const p of s.players) s = updatePlayer(s, p.id, { hasPhoto: true, giftName: giftNames[p.id] || '' });
  s = { ...s, settings: { ...s.settings, secondRound: false, ...settings } };
  return startGame(s, NO_SHUFFLE);
}
module.exports = { started };

test('duplicate names get distinct ids', () => {
  let s = createState(); s = addPlayer(s, { name: 'Sam' }); s = addPlayer(s, { name: 'Sam' });
  assert.notEqual(s.players[0].id, s.players[1].id);
});
test('addPlayer does not mutate input', () => {
  const s = createState(); addPlayer(s, { name: 'A' }); assert.equal(s.players.length, 0);
});
test('removePlayer and playingPlayers', () => {
  let s = twoPlayers(); s = removePlayer(s, 'p1');
  assert.deepEqual(s.players.map(p => p.id), ['p2']);
  s = updatePlayer(s, 'p2', { playing: false });
  assert.deepEqual(playingPlayers(s), []);
});
test('canStart needs 2 playing players with photos', () => {
  let s = twoPlayers();
  assert.equal(canStart(s), false);
  s = updatePlayer(s, 'p1', { hasPhoto: true }); s = updatePlayer(s, 'p2', { hasPhoto: true });
  assert.equal(canStart(s), true);
  s = updatePlayer(s, 'p2', { playing: false });
  assert.equal(canStart(s), false);
});
test('non-playing player without photo does not block start', () => {
  let s = threePlayersWithPhotos(); s = updatePlayer(s, 'p3', { playing: false, hasPhoto: false });
  assert.equal(canStart(s), true);
});
test('shuffleOrder only includes playing players', () => {
  let s = threePlayersWithPhotos(); s = updatePlayer(s, 'p2', { playing: false });
  s = shuffleOrder(s);
  assert.deepEqual([...s.order].sort(), ['p1', 'p3']);
});
test('startGame drops non-playing players from a stale order', () => {
  let s = shuffleOrder(threePlayersWithPhotos());
  s = updatePlayer(s, 'p2', { playing: false });
  s = startGame(s);
  assert.equal(s.order.includes('p2'), false);
  assert.equal(s.gifts.length, 2);
});
test('startGame adds playing players missing from a stale order', () => {
  let s = twoPlayers();
  for (const p of s.players) s = updatePlayer(s, p.id, { hasPhoto: true });
  s = shuffleOrder(s);
  s = addPlayer(s, { name: 'C' }); s = updatePlayer(s, 'p3', { hasPhoto: true });
  s = startGame(s);
  assert.deepEqual([...s.order].sort(), ['p1', 'p2', 'p3']);
});
test('startGame numbers gifts 1..N and starts with order[0]', () => {
  const s = startGame(shuffleOrder(threePlayersWithPhotos()));
  assert.deepEqual(s.gifts.map(g => g.number).sort(), [1, 2, 3]);
  assert.equal(s.phase, 'playing');
  assert.equal(s.activeId, s.order[0]);
  assert.ok(s.gifts.every(g => !g.opened && g.ownerId === null && g.steals === 0));
});

// ---- Task 2: play ----
const gift = (s, id) => s.gifts.find(g => g.id === id);

test('open assigns gift and advances turn', () => {
  let s = started(3);
  s = G.openGift(s, 'gp1');
  assert.equal(G.giftOf(s, 'p1').id, 'gp1'); assert.equal(s.activeId, 'p2');
  assert.match(s.log.at(-1), /A opened Gift #1/);
});
test('cannot open an opened gift', () => {
  const s = G.openGift(started(3), 'gp1'); assert.throws(() => G.openGift(s, 'gp1'));
});
test('steal hands turn to victim and blocks steal-back', () => {
  let s = G.openGift(started(3), 'gp1');
  s = G.stealGift(s, 'gp1');
  assert.equal(G.giftOf(s, 'p2').id, 'gp1'); assert.equal(s.activeId, 'p1');
  assert.equal(G.giftOf(s, 'p1'), null);
  assert.equal(G.canSteal(s, 'gp1'), false);
  assert.throws(() => G.stealGift(s, 'gp1'));
  assert.match(s.log.at(-1), /B stole Gift #1 from A/);
});
test('steal eligibility: own gift and blocked gift', () => {
  let s = G.openGift(G.openGift(started(4), 'gp1'), 'gp2');
  assert.equal(G.canSteal(s, 'gp1'), true);
  assert.equal(G.canSteal(s, 'gp3'), false); // unopened
  s = G.openGift(s, 'gp3');
  s = G.stealGift(s, 'gp3');
  assert.equal(G.canSteal(s, 'gp3'), false);
  assert.equal(G.canSteal(s, 'gp1'), true);
  assert.equal(G.canSteal({ ...s, activeId: 'p1', blockedGiftId: null }, 'gp1'), false);
});
test('gift locks on 3rd steal', () => {
  let s = started(5); s = G.openGift(s, 'gp1');
  s = G.stealGift(s, 'gp1');
  s = G.openGift(s, 'gp2');
  s = G.stealGift(s, 'gp1');
  s = G.openGift(s, 'gp3');
  s = G.stealGift(s, 'gp1');
  assert.equal(gift(s, 'gp1').steals, 3); assert.equal(gift(s, 'gp1').locked, true);
  assert.equal(s.activeId, 'p3');
  assert.equal(G.canSteal(s, 'gp1'), false);
  assert.match(s.log.at(-1), /locked/);
});
test('lockAfter setting is respected', () => {
  let s = started(3, { lockAfter: 1 }); s = G.openGift(s, 'gp1'); s = G.stealGift(s, 'gp1');
  assert.equal(gift(s, 'gp1').locked, true);
});
test('state survives JSON round-trip mid-chain', () => {
  let s = G.openGift(started(3), 'gp1'); s = G.stealGift(s, 'gp1');
  const r = JSON.parse(JSON.stringify(s));
  assert.equal(r.activeId, 'p1'); assert.equal(G.canSteal(r, 'gp1'), false);
  const r2 = G.openGift(r, 'gp2'); assert.equal(r2.activeId, 'p3');
});
test('last open goes to final swap for player 1', () => {
  let s = started(2); s = G.openGift(s, 'gp1'); s = G.openGift(s, 'gp2');
  assert.equal(s.phase, 'finalSwap'); assert.equal(s.activeId, 'p1');
  assert.deepEqual(G.swapTargets(s).map(g => g.id), ['gp2']);
  s = G.finalSwap(s, 'gp2');
  assert.equal(G.giftOf(s, 'p1').id, 'gp2'); assert.equal(G.giftOf(s, 'p2').id, 'gp1');
  assert.equal(s.phase, 'done');
});
test('cannot steal or open during final swap', () => {
  const s = G.openGift(G.openGift(started(2), 'gp1'), 'gp2');
  assert.equal(G.canSteal(s, 'gp2'), false);
  assert.throws(() => G.stealGift(s, 'gp2'));
});
test('final swap off ends the game', () => {
  const s = G.openGift(G.openGift(started(2, { finalSwap: false }), 'gp1'), 'gp2');
  assert.equal(s.phase, 'done');
});
test('final swap with all others locked', () => {
  let s = started(2, { lockAfter: 1 }); s = G.openGift(s, 'gp1');
  s = G.stealGift(s, 'gp1');
  s = G.openGift(s, 'gp2');
  assert.deepEqual(G.swapTargets(s), []); assert.equal(s.phase, 'done');
});
test('final swap rejects a locked gift', () => {
  let s = started(3, { lockAfter: 1 }); s = G.openGift(s, 'gp1');
  s = G.stealGift(s, 'gp1');            // p2:gp1 locked, p1 active
  s = G.openGift(s, 'gp2');             // p1:gp2, p3 active
  s = G.openGift(s, 'gp3');             // final swap
  assert.equal(s.phase, 'finalSwap');
  assert.throws(() => G.finalSwap(s, 'gp1'));
});
test('finalSwap(null) keeps gifts', () => {
  let s = G.openGift(G.openGift(started(2), 'gp1'), 'gp2');
  s = G.finalSwap(s, null); assert.equal(G.giftOf(s, 'p1').id, 'gp1'); assert.equal(s.phase, 'done');
});
test('skip moves active player to the end', () => {
  const s = G.skipPlayer(started(3));
  assert.deepEqual(s.order, ['p2', 'p3', 'p1']); assert.equal(s.activeId, 'p2');
});
test('cannot skip mid-chain or last player', () => {
  const s = G.stealGift(G.openGift(started(3), 'gp1'), 'gp1'); assert.equal(G.canSkip(s), false);
  const t = G.openGift(G.openGift(started(3), 'gp1'), 'gp2'); assert.equal(G.canSkip(t), false);
  assert.throws(() => G.skipPlayer(t));
});
test('results and slackText name winner, gift and giver', () => {
  let s = started(2, {}, { p1: 'Mug' });
  s = G.finalSwap(G.openGift(G.openGift(s, 'gp1'), 'gp2'), null);
  const r = G.results(s);
  assert.deepEqual(r[0], { playerId: 'p1', playerName: 'A', giftId: 'gp1', giftName: 'Mug', number: 1, giverName: 'A' });
  assert.equal(G.slackText(s), 'White elephant results\nA got Mug (from A)\nB got Gift #2 (from B)');
});

// ---- Final review fixes ----
test('player 1 cannot swap away a gift locked to them', () => {
  let s = started(3, { lockAfter: 1 });
  s = G.openGift(s, 'gp1');             // p1:gp1, p2 active
  s = G.openGift(s, 'gp2');             // p2:gp2, p3 active
  s = G.stealGift(s, 'gp1');            // p3:gp1 locked, p1 active
  s = G.stealGift(s, 'gp2');            // p1:gp2 locked, p2 active
  s = G.openGift(s, 'gp3');             // all open; p1 holds locked gp2
  assert.deepEqual(G.swapTargets(s), []);
  assert.equal(s.phase, 'done');
});
test('skipped final swap explains itself in the log', () => {
  let s = started(2, { lockAfter: 1 }); s = G.openGift(s, 'gp1');
  s = G.stealGift(s, 'gp1'); s = G.openGift(s, 'gp2');
  assert.equal(s.phase, 'done');
  assert.match(s.log.at(-1), /No gifts left to swap — A keeps theirs/);
});

// ---- Round 2 ----
const R2 = { secondRound: true };
// Open all gifts in order with no steals: pK holds gpK. Round 2 order is reversed by the rng below.
const REVERSE = () => 0;  // Fisher–Yates with rng 0 always swaps i with 0 → deterministic permutation
function round2(n, settings = {}) {
  let s = started(n, { ...R2, ...settings });
  for (let k = 1; k <= n; k++) s = G.openGift(s, 'gp' + k, REVERSE);
  return s;
}

test('secondRound defaults on in a new game', () => {
  assert.equal(createState().settings.secondRound, true);
});
test('last open enters round 2 with a new order of the same players', () => {
  const s = round2(4);
  assert.equal(s.phase, 'round2');
  assert.deepEqual([...s.round2Order].sort(), ['p1', 'p2', 'p3', 'p4']);
  assert.notDeepEqual(s.round2Order, s.order);
  assert.equal(s.activeId, s.round2Order[0]);
  assert.equal(s.round2Index, 0);
  assert.match(s.log.at(-1), /Round 2 begins/);
});
test('second round replaces the final swap', () => {
  const s = round2(2, { finalSwap: true });
  assert.equal(s.phase, 'round2');
});
test('round 2 keep advances to the next player', () => {
  let s = round2(3); const first = s.activeId;
  s = G.round2Move(s, null);
  assert.equal(s.activeId, s.round2Order[1]);
  assert.equal(G.giftOf(s, first).id, 'g' + first);
  assert.match(s.log.at(-1), new RegExp('Round 2: .* kept'));
});
test('round 2 swap is a straight trade and counts as a steal', () => {
  let s = round2(3); const me = s.activeId;
  const target = G.round2Targets(s)[0]; const other = target.ownerId;
  s = G.round2Move(s, target.id);
  assert.equal(G.giftOf(s, me).id, target.id);
  assert.equal(G.giftOf(s, other).id, 'g' + me);
  assert.equal(s.gifts.find(g => g.id === target.id).steals, 1);
  assert.equal(s.activeId, s.round2Order[1]);
  assert.match(s.log.at(-1), /Round 2: .* swapped .* for .* with /);
});
test('round 2 swap can lock a gift', () => {
  let s = round2(3, { lockAfter: 1 });
  const target = G.round2Targets(s)[0];
  s = G.round2Move(s, target.id);
  assert.equal(s.gifts.find(g => g.id === target.id).locked, true);
  assert.equal(G.round2Targets(s).some(g => g.id === target.id), false);
});
test('a gift locked to you cannot be swapped away in round 2', () => {
  let s = round2(3, { lockAfter: 1 });
  const target = G.round2Targets(s)[0];
  s = G.round2Move(s, target.id);           // first player now holds a locked gift
  const forced = { ...s, activeId: s.round2Order[0] };
  assert.deepEqual(G.round2Targets(forced), []);
});
test('no immediate take-back on the next turn only', () => {
  let s = round2(3);
  const order = s.round2Order;
  // first player swaps with the second player in round 2 order
  const victim = order[1];
  const taken = G.giftOf(s, victim).id;
  s = G.round2Move(s, taken);
  assert.equal(s.activeId, victim);
  assert.equal(G.round2Targets(s).some(g => g.id === taken), false);
  assert.throws(() => G.round2Move(s, taken));
  s = G.round2Move(s, null);                 // victim keeps; take-back cleared
  assert.equal(s.takeBack, null);
});
test('round 2 ends in done after everyone has a turn', () => {
  let s = round2(3);
  for (let i = 0; i < 3; i++) s = G.round2Move(s, null);
  assert.equal(s.phase, 'done');
  assert.equal(s.activeId, null);
  assert.throws(() => G.round2Move(s, null));
});
test('round 2 state survives JSON round-trip', () => {
  let s = round2(3); const victim = s.round2Order[1]; const taken = G.giftOf(s, victim).id;
  s = G.round2Move(s, taken);
  const r = JSON.parse(JSON.stringify(s));
  assert.equal(r.activeId, victim);
  assert.equal(G.round2Targets(r).some(g => g.id === taken), false);
});
test('cannot use round 2 moves during round 1', () => {
  assert.throws(() => G.round2Move(started(3, R2), null));
});
