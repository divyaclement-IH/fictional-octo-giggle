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
  s = { ...s, settings: { ...s.settings, ...settings } };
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
