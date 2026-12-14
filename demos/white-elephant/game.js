// White elephant rules engine. Pure functions: every call returns a new state.
(function (root) {
  'use strict';

  function createState() {
    return {
      phase: 'setup',
      nextId: 1,
      players: [],
      settings: { lockAfter: 3, finalSwap: true, secondRound: true },
      order: [],
      gifts: [],
      turnIndex: 0,
      activeId: null,
      blockedGiftId: null,
      round2Order: [],
      round2Index: 0,
      takeBack: null, // { playerId, giftId }: gift that player may not take back on their round 2 turn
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
      turnIndex: 0, activeId: order[0], blockedGiftId: null,
      round2Order: [], round2Index: 0, takeBack: null, log: [],
    };
  }

  // ---- Play ----

  function player(s, id) { return s.players.find(p => p.id === id); }
  function nameOf(s, id) { const p = player(s, id); return p ? p.name : '?'; }
  function findGift(s, id) { return s.gifts.find(g => g.id === id); }

  function giftLabel(s, g) {
    const giver = player(s, g.giverId);
    return (giver && giver.giftName && giver.giftName.trim()) || 'Gift #' + g.number;
  }

  function giftOf(s, playerId) {
    return s.gifts.find(g => g.opened && g.ownerId === playerId) || null;
  }

  function withGift(s, id, patch) {
    return s.gifts.map(g => (g.id === id ? { ...g, ...patch } : g));
  }

  function swapTargets(s) {
    const first = s.order[0];
    const mine = giftOf(s, first);
    if (mine && mine.locked) return []; // a locked gift stays with its owner
    return s.gifts.filter(g => g.opened && !g.locked && g.ownerId !== first);
  }

  function openGift(s, giftId, rng = Math.random) {
    const g = findGift(s, giftId);
    if (s.phase !== 'playing') throw new Error('Not playing');
    if (!g || g.opened) throw new Error('That present is already open');
    let next = {
      ...s,
      gifts: withGift(s, giftId, { opened: true, ownerId: s.activeId }),
      blockedGiftId: null,
      log: [...s.log, nameOf(s, s.activeId) + ' opened Gift #' + g.number],
      turnIndex: s.turnIndex + 1,
    };
    if (next.turnIndex < next.order.length) {
      next.activeId = next.order[next.turnIndex];
    } else if (next.settings.secondRound) {
      const round2Order = shuffled(next.order, rng);
      next.phase = 'round2';
      next.round2Order = round2Order;
      next.round2Index = 0;
      next.takeBack = null;
      next.activeId = round2Order[0];
      next.log = [...next.log, 'Round 2 begins — new order'];
    } else if (next.settings.finalSwap && swapTargets(next).length > 0) {
      next.phase = 'finalSwap';
      next.activeId = next.order[0];
    } else {
      if (next.settings.finalSwap) {
        next.log = [...next.log, 'No gifts left to swap — ' + nameOf(s, next.order[0]) + ' keeps theirs'];
      }
      next.phase = 'done';
      next.activeId = null;
    }
    return next;
  }

  function canSteal(s, giftId) {
    const g = findGift(s, giftId);
    return !!(s.phase === 'playing' && g && g.opened && !g.locked &&
      g.ownerId !== s.activeId && g.id !== s.blockedGiftId);
  }

  function stealGift(s, giftId) {
    if (!canSteal(s, giftId)) throw new Error("That gift can't be stolen right now");
    const g = findGift(s, giftId);
    const victim = g.ownerId;
    const steals = g.steals + 1;
    const locked = steals >= s.settings.lockAfter;
    const line = nameOf(s, s.activeId) + ' stole ' + giftLabel(s, g) + ' from ' + nameOf(s, victim) +
      (locked ? ' — locked!' : '');
    return {
      ...s,
      gifts: withGift(s, giftId, { ownerId: s.activeId, steals: steals, locked: locked }),
      activeId: victim,
      blockedGiftId: giftId,
      log: [...s.log, line],
    };
  }

  function canSkip(s) {
    return s.phase === 'playing' && s.blockedGiftId === null && s.turnIndex < s.order.length - 1;
  }

  function skipPlayer(s) {
    if (!canSkip(s)) throw new Error("Can't move this player right now");
    const order = s.order.slice();
    const [moved] = order.splice(s.turnIndex, 1);
    order.push(moved);
    return {
      ...s, order: order, activeId: order[s.turnIndex],
      log: [...s.log, nameOf(s, moved) + ' moved to the end'],
    };
  }

  function finalSwap(s, giftId) {
    if (s.phase !== 'finalSwap') throw new Error('No final swap now');
    const first = s.order[0];
    if (giftId === null) {
      return { ...s, phase: 'done', activeId: null, log: [...s.log, nameOf(s, first) + ' kept their gift'] };
    }
    const target = findGift(s, giftId);
    if (!swapTargets(s).includes(target)) throw new Error("Can't swap for that gift");
    const mine = giftOf(s, first);
    const other = target.ownerId;
    const gifts = s.gifts.map(g => {
      if (g.id === target.id) return { ...g, ownerId: first };
      if (mine && g.id === mine.id) return { ...g, ownerId: other };
      return g;
    });
    return {
      ...s, gifts: gifts, phase: 'done', activeId: null,
      log: [...s.log, nameOf(s, first) + ' swapped for ' + giftLabel(s, target) + ' with ' + nameOf(s, other)],
    };
  }

  // ---- Round 2: one straight trade or keep per person, in a new order ----

  function round2Targets(s) {
    if (s.phase !== 'round2') return [];
    const mine = giftOf(s, s.activeId);
    if (mine && mine.locked) return [];
    const blocked = s.takeBack && s.takeBack.playerId === s.activeId ? s.takeBack.giftId : null;
    return s.gifts.filter(g => g.opened && !g.locked && g.ownerId !== s.activeId && g.id !== blocked);
  }

  function round2Move(s, giftId) {
    if (s.phase !== 'round2') throw new Error('Not in round 2');
    const me = s.activeId;
    const mine = giftOf(s, me);
    let gifts = s.gifts;
    let takeBack = null;
    let line;
    if (giftId === null) {
      line = 'Round 2: ' + nameOf(s, me) + ' kept ' + (mine ? giftLabel(s, mine) : 'nothing');
    } else {
      const target = findGift(s, giftId);
      if (!round2Targets(s).includes(target)) throw new Error("Can't swap for that gift");
      const other = target.ownerId;
      const steals = target.steals + 1;
      const locked = steals >= s.settings.lockAfter;
      gifts = s.gifts.map(g => {
        if (g.id === target.id) return { ...g, ownerId: me, steals: steals, locked: locked };
        if (mine && g.id === mine.id) return { ...g, ownerId: other };
        return g;
      });
      takeBack = { playerId: other, giftId: target.id };
      line = 'Round 2: ' + nameOf(s, me) + ' swapped ' + (mine ? giftLabel(s, mine) : 'nothing') +
        ' for ' + giftLabel(s, target) + ' with ' + nameOf(s, other) + (locked ? ' — locked!' : '');
    }
    const round2Index = s.round2Index + 1;
    const finished = round2Index >= s.round2Order.length;
    return {
      ...s, gifts: gifts, takeBack: finished ? null : takeBack,
      round2Index: round2Index,
      phase: finished ? 'done' : 'round2',
      activeId: finished ? null : s.round2Order[round2Index],
      log: [...s.log, line],
    };
  }

  function results(s) {
    return s.order.map(pid => {
      const g = giftOf(s, pid);
      return {
        playerId: pid, playerName: nameOf(s, pid),
        giftId: g ? g.id : null, giftName: g ? giftLabel(s, g) : '',
        number: g ? g.number : null, giverName: g ? nameOf(s, g.giverId) : '',
      };
    });
  }

  function slackText(s) {
    return ['White elephant results']
      .concat(results(s).map(r => r.playerName + ' got ' + r.giftName + ' (from ' + r.giverName + ')'))
      .join('\n');
  }

  const api = {
    createState, addPlayer, updatePlayer, removePlayer, playingPlayers,
    shuffleOrder, canStart, startGame,
    giftOf, giftLabel, openGift, canSteal, stealGift, canSkip, skipPlayer,
    swapTargets, finalSwap, round2Targets, round2Move, results, slackText,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.WEGame = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
