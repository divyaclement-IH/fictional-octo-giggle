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

  function photoFor(gift) {
    return Store.getPhoto(gift.giverId) || '';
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
    const err = photoErrors[p.id];
    return '<li class="player' + (p.playing ? '' : ' sitting-out') + '" data-id="' + p.id + '">' +
      '<label class="photo-drop' + (photo ? ' has-photo' : '') + '" title="Choose or drop a photo">' +
        (photo ? '<img src="' + photo + '" alt="">' : '<span>+ Photo</span>') +
        '<input type="file" accept="image/*" data-action="photo" hidden>' +
      '</label>' +
      '<div class="fields">' +
        '<input class="name-input" type="text" value="' + esc(p.name) + '" data-field="name" aria-label="Name">' +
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
      '<header class="setup-head"><h1>White Elephant</h1><p>Add everyone\'s name and gift photo, then shuffle and start.</p></header>' +
      '<section class="card players-card">' +
        '<h2>Players <span class="count">' + playing.length + ' playing</span></h2>' +
        '<form id="add-form" class="add-form" autocomplete="off">' +
          '<input name="name" type="text" placeholder="Name" aria-label="New player name">' +
          '<button class="btn" type="submit">Add</button>' +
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
          ? '<ol class="order-list">' + orderNames.map(n => '<li>' + esc(n) + '</li>').join('') + '</ol>'
          : '<p class="empty">Not shuffled yet. Start will shuffle for you.</p>') +
        '<button class="btn secondary" data-action="shuffle"' + (playing.length < 2 ? ' disabled' : '') + '>' + (orderNames.length ? 'Reshuffle' : 'Shuffle order') + '</button>' +
        '<button class="btn primary big" data-action="start"' + (ready ? '' : ' disabled') + '>Start game</button>' +
        (missing ? '<p class="hint">' + esc(missing) + '</p>' : '') +
      '</section>' +
    '</div>';
  }

  // ----- board -----

  function bannerHtml() {
    const name = esc(nameOf(state.activeId));
    if (state.phase === 'round2') {
      const nextId = state.round2Order[state.round2Index + 1];
      const hasTargets = G.round2Targets(state).length > 0;
      return '<div class="turn"><span class="round-tag">Round 2</span> ' + name + '\'s turn</div>' +
        '<div class="sub">' + (hasTargets ? 'Swap with any unlocked gift, or keep yours.' : 'Nothing to swap for. Keep your gift.') + '</div>' +
        '<div class="banner-actions">' +
          (nextId ? '<div class="next">Up next: ' + esc(nameOf(nextId)) + '</div>' : '') +
          '<button class="btn primary" data-action="keep2">Keep my gift</button>' +
        '</div>';
    }
    if (state.phase === 'finalSwap') {
      return '<div class="turn">' + name + ', final swap!</div>' +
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
    return '<div class="turn">' + turn + '</div><div class="sub">' + sub + '</div>' + upNext;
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
      '<div class="photo"><img src="' + photoFor(g) + '" alt="">' +
        (g.locked ? '<span class="badge lock">Locked</span>' : '') +
        '<span class="badge num">#' + g.number + '</span></div>' +
      '<div class="meta">' +
        '<div class="gift-name">' + esc(G.giftLabel(state, g)) + '</div>' +
        '<div class="owner">' + esc(nameOf(g.ownerId)) + '</div>' +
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
      return '<li class="' + cls + '"><span class="pos">' + (i + 1) + '</span><span class="who">' + esc(nameOf(id)) + '</span>' +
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
      return '<tr><td class="who">' + esc(r.playerName) + '</td>' +
        '<td class="gift"><img src="' + (g ? photoFor(g) : '') + '" alt=""><span>' + esc(r.giftName) + '</span></td>' +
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
        '<img src="' + photoFor(g) + '" alt="">' +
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
      if (t.files && t.files[0]) addPhoto(row.dataset.id, t.files[0]);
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
    app.querySelectorAll('.order-list li').forEach((li, i) => { li.textContent = nameOf(state.order[i]); });
    const hint = app.querySelector('.hint');
    if (hint) hint.textContent = missingText();
  }

  function addPhoto(id, file) {
    Store.resizeImage(file).then(dataUrl => {
      if (!Store.setPhoto(id, dataUrl)) {
        photoErrors[id] = 'Out of space for photos. Try a smaller one.';
        render();
        return;
      }
      delete photoErrors[id];
      setState(G.updatePlayer(state, id, { hasPhoto: true }));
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
    const file = e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) addPhoto(drop.closest('.player').dataset.id, file);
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
        setState(G.removePlayer({ ...state, order: [] }, id));
      });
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

  function deleteAll() {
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
