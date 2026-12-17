// White elephant UI: renders the current phase and turns clicks into engine calls.
(function () {
  'use strict';

  const G = window.WEGame;
  const Store = window.WEStore;
  const Wrap = window.WEWrap;
  const HISTORY_CAP = 200;

  const app = document.getElementById('app');
  const overlay = document.getElementById('overlay');

  const saved = Store.load();
  let state = (saved && saved.state) || G.createState();
  // Games saved before a setting existed get its default.
  state = { ...G.createState(), ...state, settings: { ...G.createState().settings, ...state.settings } };
  let history = (saved && saved.history) || [];
  let saveFailed = false;
  const photoErrors = {}; // playerId -> message (not saved)
  let busy = false;        // true while the unwrap animation runs

  // ---------- state helpers ----------

  function persist() {
    saveFailed = !Store.save(state, history);
  }

  // Game moves: undoable.
  function commit(next) {
    history = history.concat([state]).slice(-HISTORY_CAP);
    state = next;
    persist();
    render();
  }

  // Setup edits: not undoable.
  function setState(next) {
    state = next;
    persist();
    render();
  }

  function undo() {
    if (!history.length || busy) return;
    state = history[history.length - 1];
    history = history.slice(0, -1);
    closeOverlay();
    persist();
    render();
  }

  function esc(text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function nameOf(id) {
    const p = state.players.find(x => x.id === id);
    return p ? p.name : '';
  }

  // The design team, with illustrated avatars where we have one (others show their initial).
  const TEAM = [
    ['Stephen', 'stephen.png'], ['Harold', 'harold.png'], ['Jenn', 'jenn.png'], ['John', 'john.png'],
    ['David M', 'david-m.png'], ['Preethi', 'preethi.png'], ['Mahad', 'mahad.png'], ['Divya', 'divya.png'],
    ['Anni', 'anni.png'], ['Laurie', 'laurie.png'], ['Jourdyn', 'jourdyn.png'],
  ];

  // The team entry a player's name refers to, by full name or a unique first name.
  function teamMember(name) {
    const n = (name || '').trim().toLowerCase();
    if (!n) return null;
    const exact = TEAM.find(t => t[0].toLowerCase() === n);
    if (exact) return exact;
    const first = n.split(/\s+/)[0];
    const byFirst = TEAM.filter(t => t[0].toLowerCase().split(/\s+/)[0] === first);
    return byFirst.length === 1 ? byFirst[0] : null;
  }

  function avatarFile(name) {
    const t = teamMember(name);
    return t ? t[1] : '';
  }

  // A round avatar for a player: their illustration, or their first initial.
  function avatarHtml(name, size) {
    const file = avatarFile(name);
    const cls = 'avatar' + (size ? ' ' + size : '');
    return file
      ? '<img class="' + cls + '" src="avatars/' + file + '" alt="">'
      : '<span class="' + cls + ' initial" aria-hidden="true">' + esc((name || '?').trim().charAt(0).toUpperCase()) + '</span>';
  }

  // Team members not already in the player list.
  function teamToAdd() {
    const have = state.players.map(p => teamMember(p.name)).filter(Boolean);
    return TEAM.filter(t => have.indexOf(t) < 0).map(t => t[0]);
  }

  function avatarOf(id, size) {
    return avatarHtml(nameOf(id), size);
  }

  // A gift can have up to two photos: the giver's id holds the first, id + '-2' the second.
  function photosOf(playerId) {
    return [Store.getPhoto(playerId), Store.getPhoto(playerId + '-2')].filter(Boolean);
  }

  function photoImgs(gift) {
    return photosOf(gift.giverId).map(src => '<img src="' + src + '" alt="">').join('');
  }

  function photoBox(gift, extra) {
    const n = photosOf(gift.giverId).length;
    return '<div class="photo' + (n > 1 ? ' two' : '') + (extra ? ' ' + extra : '') + '"><div class="pics">' + photoImgs(gift) + '</div>';
  }

  // ---------- render ----------

  function render() {
    document.body.dataset.phase = state.phase;
    let html = '';
    if (state.phase === 'setup') html = renderSetup();
    else if (state.phase === 'done') html = renderResults();
    else html = renderBoard();
    if (saveFailed) {
      html = '<div class="save-warning">Couldn\'t save. Try smaller photos.</div>' + html;
    }
    app.innerHTML = html;
  }

  // ----- setup -----

  function missingText() {
    const playing = G.playingPlayers(state);
    if (playing.length < 2) return 'Add at least 2 players.';
    const noPhoto = playing.filter(p => !p.hasPhoto).map(p => p.name);
    if (noPhoto.length === 1) return noPhoto[0] + ' needs a photo.';
    if (noPhoto.length > 1) return noPhoto.slice(0, -1).join(', ') + ' and ' + noPhoto.at(-1) + ' need photos.';
    return '';
  }

  function renderPlayerRow(p) {
    const photo = p.hasPhoto ? Store.getPhoto(p.id) : '';
    const photo2 = photo ? Store.getPhoto(p.id + '-2') : '';
    const err = photoErrors[p.id];
    const second = !photo ? '' :
      '<div class="photo-slot">' +
        '<label class="photo-drop second' + (photo2 ? ' has-photo' : '') + '" data-slot="2" title="Choose or drop a second photo">' +
          (photo2 ? '<img src="' + photo2 + '" alt="">' : '<span>+ 2nd photo</span>') +
          '<input type="file" accept="image/*" data-action="photo" data-slot="2" hidden>' +
        '</label>' +
        (photo2 ? '<button class="remove-photo" data-action="remove-photo2" title="Remove second photo" aria-label="Remove second photo">×</button>' : '') +
      '</div>';
    return '<li class="player' + (p.playing ? '' : ' sitting-out') + '" data-id="' + p.id + '">' +
      '<div class="photos">' +
        '<label class="photo-drop' + (photo ? ' has-photo' : '') + '" title="Choose or drop up to 2 photos">' +
          (photo ? '<img src="' + photo + '" alt="">' : '<span>+ Photo</span>') +
          '<input type="file" accept="image/*" data-action="photo" multiple hidden>' +
        '</label>' + second +
      '</div>' +
      '<div class="fields">' +
        '<div class="name-row">' + avatarHtml(p.name) +
          '<input class="name-input" type="text" value="' + esc(p.name) + '" data-field="name" aria-label="Name"></div>' +
        '<input class="gift-input" type="text" value="' + esc(p.giftName) + '" data-field="giftName" placeholder="Gift name (optional)" aria-label="Gift name">' +
        (err ? '<p class="row-error">' + esc(err) + '</p>' : '') +
      '</div>' +
      '<label class="playing"><input type="checkbox" data-field="playing"' + (p.playing ? ' checked' : '') + '> Playing</label>' +
      '<button class="link-btn" data-action="remove">Remove</button>' +
    '</li>';
  }

  function renderSetup() {
    const ready = G.canStart(state);
    const missing = missingText();
    const playing = G.playingPlayers(state);
    const orderNames = state.order.map(nameOf);
    return '<div class="setup">' +
      '<header class="setup-head"><h1>White Elephant</h1><p>Add everyone\'s name and gift photo (up to 2), then shuffle and start.</p></header>' +
      '<section class="card players-card">' +
        '<h2>Players <span class="count">' + playing.length + ' playing</span></h2>' +
        '<form id="add-form" class="add-form" autocomplete="off">' +
          '<input name="name" type="text" placeholder="Name" aria-label="New player name">' +
          '<button class="btn" type="submit">Add</button>' +
          (teamToAdd().length ? '<button class="btn secondary" type="button" data-action="add-team">Add the team</button>' : '') +
        '</form>' +
        (state.players.length
          ? '<ul class="player-list">' + state.players.map(renderPlayerRow).join('') + '</ul>'
          : '<p class="empty">No players yet.</p>') +
      '</section>' +
      '<section class="card side-card">' +
        '<h2>Rules</h2>' +
        '<label class="rule">Gift locks after <input type="number" min="1" max="9" value="' + state.settings.lockAfter + '" data-setting="lockAfter"> steals</label>' +
        '<label class="rule"><input type="checkbox" data-setting="secondRound"' + (state.settings.secondRound ? ' checked' : '') + '> Second round (new order: swap or keep)</label>' +
        (state.settings.secondRound ? '' :
          '<label class="rule"><input type="checkbox" data-setting="finalSwap"' + (state.settings.finalSwap ? ' checked' : '') + '> Player 1 gets a final swap</label>') +
        '<h2>Turn order</h2>' +
        (orderNames.length
          ? '<ol class="order-list">' + orderNames.map(n => '<li>' + avatarHtml(n, 'sm') + '<span class="n">' + esc(n) + '</span></li>').join('') + '</ol>'
          : '<p class="empty">Not shuffled yet. Start will shuffle for you.</p>') +
        '<button class="btn secondary" data-action="shuffle"' + (playing.length < 2 ? ' disabled' : '') + '>' + (orderNames.length ? 'Reshuffle' : 'Shuffle order') + '</button>' +
        '<button class="btn primary big" data-action="start"' + (ready ? '' : ' disabled') + '>Start game</button>' +
        (missing ? '<p class="hint">' + esc(missing) + '</p>' : '') +
        testGiftControls() +
      '</section>' +
    '</div>';
  }

  // ----- board -----

  function bannerHtml() {
    const name = esc(nameOf(state.activeId));
    if (state.phase === 'round2') {
      const nextId = state.round2Order[state.round2Index + 1];
      const hasTargets = G.round2Targets(state).length > 0;
      return '<div class="turn">' + avatarOf(state.activeId, 'lg') + '<span class="round-tag">Round 2</span> ' + name + '\'s turn</div>' +
        '<div class="sub">' + (hasTargets ? 'Swap with any unlocked gift, or keep yours.' : 'Nothing to swap for. Keep your gift.') + '</div>' +
        '<div class="banner-actions">' +
          (nextId ? '<div class="next">Up next: ' + esc(nameOf(nextId)) + '</div>' : '') +
          '<button class="btn primary" data-action="keep2">Keep my gift</button>' +
        '</div>';
    }
    if (state.phase === 'finalSwap') {
      return '<div class="turn">' + avatarOf(state.activeId, 'lg') + name + ', final swap!</div>' +
        '<div class="sub">Trade with any unlocked gift, or keep yours.</div>' +
        '<button class="btn primary" data-action="keep">Keep my gift</button>';
    }
    let turn, sub;
    if (state.blockedGiftId) {
      turn = name + ' got robbed!';
      sub = 'Open a present or steal something else.';
    } else {
      turn = name + '\'s turn';
      sub = 'Open a present or steal one.';
    }
    // The next fresh turn, whether or not a steal chain is running now.
    const nextId = state.order[state.turnIndex + 1];
    const upNext = nextId && nextId !== state.activeId ? '<div class="next">Up next: ' + esc(nameOf(nextId)) + '</div>' : '';
    return '<div class="turn">' + avatarOf(state.activeId, 'lg') + turn + '</div><div class="sub">' + sub + '</div>' + upNext;
  }

  function tileHtml(g) {
    if (!g.opened) {
      return '<button class="tile wrapped" data-action="open" data-gift="' + g.id + '" aria-label="Open Gift ' + g.number + '">' +
        Wrap.wrapSVG(g.number) + '</button>';
    }
    let action = '';
    if (state.phase === 'playing' && G.canSteal(state, g.id)) {
      action = '<button class="btn steal" data-action="steal" data-gift="' + g.id + '">Steal</button>';
    } else if (state.phase === 'finalSwap' && G.swapTargets(state).some(t => t.id === g.id)) {
      action = '<button class="btn steal" data-action="swap" data-gift="' + g.id + '">Swap</button>';
    } else if (state.phase === 'round2' && G.round2Targets(state).some(t => t.id === g.id)) {
      action = '<button class="btn steal" data-action="swap2" data-gift="' + g.id + '">Swap</button>';
    }
    const mine = g.ownerId === state.activeId;
    return '<div class="tile opened' + (g.locked ? ' locked' : '') + (mine ? ' mine' : '') + '">' +
      photoBox(g) +
        (g.locked ? '<span class="badge lock">Locked</span>' : '') +
        '<span class="badge num">#' + g.number + '</span></div>' +
      '<div class="meta">' +
        '<div class="gift-name">' + esc(G.giftLabel(state, g)) + '</div>' +
        '<div class="owner">' + avatarOf(g.ownerId, 'sm') + '<span>' + esc(nameOf(g.ownerId)) + '</span></div>' +
        '<div class="steals">Steals ' + g.steals + '/' + state.settings.lockAfter + '</div>' +
      '</div>' + action +
    '</div>';
  }

  function renderBoard() {
    const gifts = state.gifts.slice().sort((a, b) => a.number - b.number);
    const n = gifts.length;
    const cols = n <= 5 ? n : Math.ceil(n / 2);
    const inRound2 = state.phase === 'round2';
    const listOrder = inRound2 ? state.round2Order : state.order;
    const order = listOrder.map((id, i) => {
      let cls = 'waiting';
      if (id === state.activeId) cls = 'now';
      else if (inRound2 ? i < state.round2Index : (i <= state.turnIndex || state.phase !== 'playing')) cls = 'done';
      const g = G.giftOf(state, id);
      return '<li class="' + cls + '"><span class="pos">' + (i + 1) + '</span>' + avatarOf(id, 'sm') + '<span class="who">' + esc(nameOf(id)) + '</span>' +
        (g ? '<span class="has">#' + g.number + '</span>' : '') + '</li>';
    }).join('');
    const log = state.log.slice(-3).reverse().map(l => '<li>' + esc(l) + '</li>').join('');
    return '<div class="board">' +
      '<header class="banner">' + bannerHtml() + '</header>' +
      '<div class="board-main">' +
        '<div class="grid" style="--cols:' + cols + '">' + gifts.map(tileHtml).join('') + '</div>' +
        '<aside class="sidebar">' +
          '<h3>' + (inRound2 ? 'Round 2 order' : 'Turn order') + '</h3><ol class="turns">' + order + '</ol>' +
          (log ? '<h3>What happened</h3><ul class="log">' + log + '</ul>' : '') +
        '</aside>' +
      '</div>' +
      hostBar() +
    '</div>';
  }

  function hostBar() {
    return '<footer class="hostbar">' +
      '<button class="btn small" data-action="undo"' + (history.length ? '' : ' disabled') + '>Undo</button>' +
      (state.phase === 'playing'
        ? '<button class="btn small" data-action="skip"' + (G.canSkip(state) ? '' : ' disabled') + '>Move ' + esc(nameOf(state.activeId)) + ' to end</button>'
        : '') +
      '<span class="spacer"></span>' +
      '<button class="btn small ghost" data-action="reset">' + (state.phase === 'done' ? 'New game' : 'Reset game') + '</button>' +
    '</footer>';
  }

  // ----- results -----

  function renderResults() {
    const rows = G.results(state).map(r => {
      const g = state.gifts.find(x => x.id === r.giftId);
      return '<tr><td class="who"><span class="who-cell">' + avatarHtml(r.playerName) + '<span>' + esc(r.playerName) + '</span></span></td>' +
        '<td class="gift"><span class="thumbs">' + (g ? photoImgs(g) : '') + '</span><span>' + esc(r.giftName) + '</span></td>' +
        '<td class="giver">Brought by ' + esc(r.giverName) + '</td></tr>';
    }).join('');
    return '<div class="results">' +
      '<header class="banner"><div class="turn">Who got what</div>' +
        '<button class="btn primary big" data-action="copy">Copy for Slack</button></header>' +
      '<div class="results-body card">' +
        '<table class="results-table"><tbody>' + rows + '</tbody></table>' +
      '</div>' +
      hostBar() +
    '</div>';
  }

  // ---------- overlay (reveal + confirm) ----------

  function showOverlay(html) {
    overlay.innerHTML = '<div class="overlay-card">' + html + '</div>';
    overlay.hidden = false;
    const focus = overlay.querySelector('[data-autofocus]') || overlay.querySelector('button');
    if (focus) focus.focus();
  }

  // Ignore board clicks briefly after an overlay closes, so the second click
  // of a double-click can't open or steal whatever sat under the button.
  let clickGuardUntil = 0;

  function closeOverlay() {
    if (!overlay.hidden) clickGuardUntil = Date.now() + 400;
    overlay.hidden = true;
    overlay.innerHTML = '';
  }

  function confirmBox(message, okLabel, onOk, extra) {
    showOverlay('<p class="confirm-text">' + message + '</p>' +
      '<div class="confirm-actions">' +
        '<button class="btn ghost" data-overlay="cancel">Cancel</button>' +
        (extra ? '<button class="btn secondary" data-overlay="extra">' + esc(extra.label) + '</button>' : '') +
        '<button class="btn primary" data-overlay="ok" data-autofocus>' + esc(okLabel) + '</button>' +
      '</div>');
    overlay.onclick = e => {
      const b = e.target.closest('[data-overlay]');
      if (!b && e.target !== overlay) return;
      const which = b ? b.dataset.overlay : 'cancel';
      overlay.onclick = null;
      closeOverlay();
      if (which === 'ok') onOk();
      if (which === 'extra') extra.onClick();
    };
  }

  function reveal(giftId) {
    const tile = app.querySelector('[data-gift="' + giftId + '"].wrapped');
    if (!tile || busy) return;
    busy = true;
    const opener = nameOf(state.activeId);
    tile.classList.add('unwrapping');
    setTimeout(() => {
      busy = false;
      const g = state.gifts.find(x => x.id === giftId);
      commit(G.openGift(state, giftId));
      showOverlay('<div class="reveal">' +
        '<p class="reveal-who">' + esc(opener) + ' opened Gift #' + g.number + '</p>' +
        photoBox(g, 'reveal-photos') + '</div>' +
        '<p class="reveal-name">' + esc(G.giftLabel(state, g)) + '</p>' +
        '<button class="btn primary" data-overlay="ok" data-autofocus>Nice!</button>' +
      '</div>');
      overlay.onclick = () => { overlay.onclick = null; closeOverlay(); };
    }, 1200);
  }

  // ---------- events ----------

  app.addEventListener('submit', e => {
    if (e.target.id !== 'add-form') return;
    e.preventDefault();
    const input = e.target.elements.name;
    const name = input.value.trim();
    if (!name) return;
    setState({ ...G.addPlayer(state, { name: name }), order: [] });
    const again = app.querySelector('#add-form input');
    if (again) again.focus();
  });

  app.addEventListener('change', e => {
    const t = e.target;
    const row = t.closest('.player');
    if (t.dataset.action === 'photo' && row) {
      if (t.files && t.files.length) addPhotos(row.dataset.id, t.files, t.dataset.slot === '2' ? 2 : 1);
      return;
    }
    if (t.dataset.field && row) {
      const id = row.dataset.id;
      if (t.dataset.field === 'playing') {
        setState({ ...G.updatePlayer(state, id, { playing: t.checked }), order: [] });
      } else {
        const value = t.value.trim();
        if (t.dataset.field === 'name' && !value) {
          t.value = nameOf(id);
          return;
        }
        // Save without re-rendering: rebuilding the page here would drop focus
        // and swallow the click that caused this change.
        state = G.updatePlayer(state, id, { [t.dataset.field]: value });
        persist();
        refreshSetupText();
      }
      return;
    }
    if (t.dataset.setting === 'lockAfter') {
      const v = Math.max(1, Math.min(9, parseInt(t.value, 10) || 3));
      setState({ ...state, settings: { ...state.settings, lockAfter: v } });
    } else if (t.dataset.setting === 'finalSwap' || t.dataset.setting === 'secondRound') {
      setState({ ...state, settings: { ...state.settings, [t.dataset.setting]: t.checked } });
    }
  });

  // Update the names shown in the turn order and the "needs a photo" hint in place.
  function refreshSetupText() {
    app.querySelectorAll('.order-list li').forEach((li, i) => {
      li.innerHTML = avatarHtml(nameOf(state.order[i]), 'sm') + '<span class="n">' + esc(nameOf(state.order[i])) + '</span>';
    });
    app.querySelectorAll('.player').forEach(row => {
      const av = row.querySelector('.name-row .avatar');
      if (av) av.outerHTML = avatarHtml(nameOf(row.dataset.id));
    });
    const hint = app.querySelector('.hint');
    if (hint) hint.textContent = missingText();
  }

  // Save photos starting at the given slot (1 or 2). Choosing two files at once fills both slots.
  function addPhotos(id, fileList, slot) {
    const files = Array.from(fileList).slice(0, slot === 2 ? 1 : 2);
    Promise.all(files.map(f => Store.resizeImage(f))).then(urls => {
      for (let i = 0; i < urls.length; i++) {
        const key = slot + i === 1 ? id : id + '-2';
        if (!Store.setPhoto(key, urls[i])) {
          photoErrors[id] = 'Out of space for photos. Try a smaller one.';
          setState(state);
          return;
        }
        if (key === id) state = G.updatePlayer(state, id, { hasPhoto: true });
      }
      delete photoErrors[id];
      if (slot === 1) { const all = testGifts(); if (id in all) { delete all[id]; saveTestGifts(all); } }
      setState(state);
    }).catch(() => {
      photoErrors[id] = 'That photo couldn\'t be read. Save it as JPG or PNG and try again.';
      render();
    });
  }

  app.addEventListener('dragover', e => {
    const drop = e.target.closest('.photo-drop');
    if (drop) { e.preventDefault(); drop.classList.add('drag'); }
  });
  app.addEventListener('dragleave', e => {
    const drop = e.target.closest('.photo-drop');
    if (drop) drop.classList.remove('drag');
  });
  app.addEventListener('drop', e => {
    const drop = e.target.closest('.photo-drop');
    if (!drop) return;
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files && files.length) addPhotos(drop.closest('.player').dataset.id, files, drop.dataset.slot === '2' ? 2 : 1);
  });

  app.addEventListener('click', e => {
    const b = e.target.closest('[data-action]');
    if (!b || b.disabled || busy || !overlay.hidden || Date.now() < clickGuardUntil) return;
    const action = b.dataset.action;
    const giftId = b.dataset.gift;

    if (action === 'remove') {
      const id = b.closest('.player').dataset.id;
      confirmBox('Remove ' + esc(nameOf(id)) + '?', 'Remove', () => {
        Store.deletePhoto(id);
        Store.deletePhoto(id + '-2');
        setState(G.removePlayer({ ...state, order: [] }, id));
      });
    } else if (action === 'add-team') {
      let next = state;
      teamToAdd().forEach(name => { next = G.addPlayer(next, { name: name }); });
      setState({ ...next, order: [] });
    } else if (action === 'fill-test') {
      fillTestGifts();
    } else if (action === 'clear-test') {
      clearTestGifts();
    } else if (action === 'remove-photo2') {
      Store.deletePhoto(b.closest('.player').dataset.id + '-2');
      render();
    } else if (action === 'shuffle') {
      setState(G.shuffleOrder(state));
    } else if (action === 'start') {
      if (G.canStart(state)) commit(G.startGame(state));
    } else if (action === 'open') {
      reveal(giftId);
    } else if (action === 'steal') {
      const g = state.gifts.find(x => x.id === giftId);
      confirmBox(esc(nameOf(state.activeId)) + ' steals <b>' + esc(G.giftLabel(state, g)) + '</b> from ' + esc(nameOf(g.ownerId)) + '?',
        'Steal it', () => commit(G.stealGift(state, giftId)));
    } else if (action === 'swap') {
      const g = state.gifts.find(x => x.id === giftId);
      confirmBox(esc(nameOf(state.activeId)) + ' swaps for <b>' + esc(G.giftLabel(state, g)) + '</b> with ' + esc(nameOf(g.ownerId)) + '?',
        'Swap', () => commit(G.finalSwap(state, giftId)));
    } else if (action === 'keep') {
      commit(G.finalSwap(state, null));
    } else if (action === 'swap2') {
      const g = state.gifts.find(x => x.id === giftId);
      const mine = G.giftOf(state, state.activeId);
      confirmBox(esc(nameOf(state.activeId)) + ' swaps <b>' + esc(mine ? G.giftLabel(state, mine) : 'nothing') + '</b> for <b>' +
        esc(G.giftLabel(state, g)) + '</b> with ' + esc(nameOf(g.ownerId)) + '?',
        'Swap', () => commit(G.round2Move(state, giftId)));
    } else if (action === 'keep2') {
      commit(G.round2Move(state, null));
    } else if (action === 'undo') {
      undo();
    } else if (action === 'skip') {
      commit(G.skipPlayer(state));
    } else if (action === 'reset') {
      confirmBox('Start over? Players and photos stay; the game goes back to setup.', 'Start over', resetGame,
        { label: 'Delete everything', onClick: () => confirmBox('Delete all players and photos?', 'Delete', deleteAll) });
    } else if (action === 'copy') {
      copyText(G.slackText(state), b);
    }
  });

  function resetGame() {
    history = [];
    setState({ ...state, phase: 'setup', order: [], gifts: [], turnIndex: 0, activeId: null, blockedGiftId: null, round2Order: [], round2Index: 0, takeBack: null, log: [] });
  }

  // ----- placeholder gifts for trying the game out -----

  const TEST_KEY = 'we-test-gifts';
  const TEST_GIFTS = [
    ['🧦', 'Cozy socks', '#c0392b'], ['☕', 'Coffee mug', '#2c6e8f'], ['🕯️', 'Scented candle', '#b9770e'],
    ['🧩', 'Puzzle', '#6c3483'], ['🪴', 'Desk plant', '#1e8449'], ['🌶️', 'Hot sauce set', '#a93226'],
    ['🎲', 'Board game', '#1f618d'], ['📖', 'Cookbook', '#7d6608'], ['🔊', 'Tiny speaker', '#283747'],
    ['🧣', 'Fuzzy scarf', '#943126'], ['🍫', 'Chocolate box', '#6e2c00'], ['💡', 'Mini lamp', '#b7950b'],
    ['🧸', 'Teddy bear', '#a04000'], ['🎧', 'Headphones', '#1b4f72'], ['🍪', 'Cookie tin', '#7e5109'],
  ];

  // Players whose photo is a placeholder: { playerId: giftName set by us, or '' }.
  function testGifts() {
    try {
      const all = JSON.parse(localStorage.getItem(TEST_KEY) || '{}');
      Object.keys(all).forEach(id => { if (!state.players.some(p => p.id === id)) delete all[id]; });
      return all;
    } catch (e) { return {}; }
  }

  function saveTestGifts(all) {
    if (Object.keys(all).length) localStorage.setItem(TEST_KEY, JSON.stringify(all));
    else localStorage.removeItem(TEST_KEY);
  }

  function testGiftControls() {
    const needPhoto = state.players.some(p => !p.hasPhoto);
    const haveTest = Object.keys(testGifts()).length > 0;
    if (!needPhoto && !haveTest) return '';
    return '<div class="test-gifts">' +
      '<span>Just trying it out?</span>' +
      (needPhoto ? '<button class="link-btn" data-action="fill-test">Fill in placeholder gifts</button>' : '') +
      (haveTest ? '<button class="link-btn" data-action="clear-test">Remove placeholders</button>' : '') +
    '</div>';
  }

  function placeholderPhoto(emoji, label, color) {
    const c = document.createElement('canvas');
    c.width = 600; c.height = 450;
    const x = c.getContext('2d');
    x.fillStyle = color; x.fillRect(0, 0, 600, 450);
    x.fillStyle = 'rgba(255,255,255,0.12)';
    for (let i = -450; i < 600; i += 60) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 450, 450); x.lineTo(i + 480, 450); x.lineTo(i + 30, 0); x.fill(); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
    x.font = '170px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    x.fillText(emoji, 300, 190);
    x.fillStyle = '#fff'; x.font = 'bold 44px system-ui, sans-serif';
    x.fillText(label, 300, 360);
    x.font = 'bold 22px system-ui, sans-serif'; x.fillStyle = 'rgba(255,255,255,0.75)';
    x.fillText('PLACEHOLDER', 300, 410);
    return c.toDataURL('image/jpeg', 0.8);
  }

  // Give every player without a photo a placeholder gift (and a gift name if they have none).
  function fillTestGifts() {
    const all = testGifts();
    let next = state, k = Object.keys(all).length;
    for (const p of state.players) {
      if (p.hasPhoto) continue;
      const [emoji, label, color] = TEST_GIFTS[k++ % TEST_GIFTS.length];
      if (!Store.setPhoto(p.id, placeholderPhoto(p.giftName ? '🎁' : emoji, p.giftName || label, color))) {
        photoErrors[p.id] = 'Out of space for photos.';
        break;
      }
      all[p.id] = p.giftName ? '' : label;
      next = G.updatePlayer(next, p.id, { hasPhoto: true, giftName: p.giftName || label });
    }
    saveTestGifts(all);
    setState(next);
  }

  // Take the placeholders back out, leaving any real photos and names alone.
  function clearTestGifts() {
    const all = testGifts();
    let next = { ...state, order: state.order };
    Object.keys(all).forEach(id => {
      const p = next.players.find(x => x.id === id);
      Store.deletePhoto(id);
      Store.deletePhoto(id + '-2');
      const patch = { hasPhoto: false };
      if (all[id] && p.giftName === all[id]) patch.giftName = '';
      next = G.updatePlayer(next, id, patch);
    });
    saveTestGifts({});
    setState(next);
  }

  function deleteAll() {
    localStorage.removeItem(TEST_KEY);
    Store.clearAll();
    history = [];
    setState(G.createState());
  }

  function copyText(text, button) {
    const done = () => {
      button.textContent = 'Copied!';
      setTimeout(() => { button.textContent = 'Copy for Slack'; }, 2000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    done();
  }

  document.addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName);
    if (!overlay.hidden) {
      if (e.key === 'Escape') { overlay.onclick = null; closeOverlay(); }
      return;
    }
    if (!typing && (e.key === 'z' || e.key === 'Z') && (e.metaKey || e.ctrlKey) && !e.shiftKey && state.phase !== 'setup') {
      e.preventDefault();
      undo();
    }
  });

  render();
})();
