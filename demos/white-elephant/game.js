// White elephant rules engine. Pure functions: every call returns a new state.
(function (root) {
  'use strict';

  function createState() {
    return {
      phase: 'setup',
      nextId: 1,
      players: [],
      settings: { lockAfter: 3, finalSwap: true },
      order: [],
      gifts: [],
      turnIndex: 0,
      activeId: null,
      blockedGiftId: null,
      log: [],
    };
  }

  function addPlayer(s, { name, giftName = '' }) {
    const player = { id: 'p' + s.nextId, name: name, giftName: giftName, playing: true, hasPhoto: false };
    return { ...s, nextId: s.nextId + 1, players: [...s.players, player] };
  }

  function updatePlayer(s, id, patch) {
    return { ...s, players: s.players.map(p => (p.id === id ? { ...p, ...patch } : p)) };
  }

  function removePlayer(s, id) {
    return { ...s, players: s.players.filter(p => p.id !== id), order: s.order.filter(x => x !== id) };
  }

  function playingPlayers(s) {
    return s.players.filter(p => p.playing);
  }

  function shuffled(list, rng) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function shuffleOrder(s, rng = Math.random) {
    return { ...s, order: shuffled(playingPlayers(s).map(p => p.id), rng) };
  }

  function canStart(s) {
    const playing = playingPlayers(s);
    return s.phase === 'setup' && playing.length >= 2 && playing.every(p => p.hasPhoto);
  }

  function startGame(s, rng = Math.random) {
    const ids = playingPlayers(s).map(p => p.id);
    const kept = s.order.filter(id => ids.includes(id));
    const missing = shuffled(ids.filter(id => !kept.includes(id)), rng);
    const order = kept.concat(missing);
    const numbers = shuffled(ids.map((_, i) => i + 1), rng);
    const gifts = ids.map((giverId, i) => ({
      id: 'g' + giverId, giverId: giverId, number: numbers[i],
      opened: false, ownerId: null, steals: 0, locked: false,
    }));
    return {
      ...s, phase: 'playing', order: order, gifts: gifts,
      turnIndex: 0, activeId: order[0], blockedGiftId: null, log: [],
    };
  }

  const api = {
    createState, addPlayer, updatePlayer, removePlayer, playingPlayers,
    shuffleOrder, canStart, startGame,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.WEGame = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
