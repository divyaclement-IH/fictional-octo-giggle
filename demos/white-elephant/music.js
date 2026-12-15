// Background holiday music, synthesized in the browser: public-domain carols played
// on a soft bell with oom-pah bass, light chords and sleigh bells. No audio files.
(function (root) {
  'use strict';

  // Melodies: "Note:beats" separated by spaces, bars separated by "|". R is a rest.
  // One chord per bar (a pickup bar, if any, gets none).
  const SONGS = [
    {
      title: 'Jingle Bells',
      bpm: 152, beatsPerBar: 4, repeat: 1,
      melody:
        'G4:1 E5:1 D5:1 C5:1 | G4:3 G4:0.5 G4:0.5 | G4:1 E5:1 D5:1 C5:1 | A4:4 |' +
        'A4:1 F5:1 E5:1 D5:1 | B4:4 | G5:1 G5:1 F5:1 D5:1 | E5:4 |' +
        'G4:1 E5:1 D5:1 C5:1 | G4:4 | G4:1 E5:1 D5:1 C5:1 | A4:3 A4:1 |' +
        'A4:1 F5:1 E5:1 D5:1 | G5:1 G5:1 G5:1 G5:1 | A5:1 G5:1 F5:1 D5:1 | C5:4 |' +
        'E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:0.5 | E5:4 |' +
        'F5:1 F5:1 F5:1.5 F5:0.5 | F5:1 E5:1 E5:1 E5:0.5 E5:0.5 | E5:1 D5:1 D5:1 E5:1 | D5:2 G5:2 |' +
        'E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:0.5 | E5:4 |' +
        'F5:1 F5:1 F5:1 F5:1 | F5:1 E5:1 E5:1 E5:0.5 E5:0.5 | G5:1 G5:1 F5:1 D5:1 | C5:4',
      chords:
        'C C C F F G G C  C C C F F G G C  C C C C F C D G  C C C C F C G C',
    },
    {
      title: 'Deck the Halls',
      bpm: 132, beatsPerBar: 4, repeat: 2,
      melody:
        'G5:1.5 F5:0.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | D5:0.5 E5:0.5 F5:0.5 D5:0.5 E5:1.5 D5:0.5 | C5:1 B4:1 C5:2 |' +
        'G5:1.5 F5:0.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | D5:0.5 E5:0.5 F5:0.5 D5:0.5 E5:1.5 D5:0.5 | C5:1 B4:1 C5:2 |' +
        'D5:1.5 E5:0.5 F5:1 D5:1 | E5:1.5 F5:0.5 G5:1 D5:1 | E5:0.5 F#5:0.5 G5:1 A5:0.5 B5:0.5 C6:1 | B5:1 A5:1 G5:2 |' +
        'G5:1.5 F5:0.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | A5:0.5 A5:0.5 A5:0.5 A5:0.5 G5:1.5 F5:0.5 | E5:1 D5:1 C5:2',
      chords: 'C C G C  C C G C  G C D G  C C F C',
    },
    {
      title: 'We Wish You a Merry Christmas',
      bpm: 168, beatsPerBar: 3, repeat: 4, pickup: 1,
      melody:
        'G4:1 | C5:1 C5:0.5 D5:0.5 C5:0.5 B4:0.5 | A4:1 A4:1 A4:1 | D5:1 D5:0.5 E5:0.5 D5:0.5 C5:0.5 | B4:1 G4:1 G4:1 |' +
        'E5:1 E5:0.5 F5:0.5 E5:0.5 D5:0.5 | C5:1 A4:1 G4:0.5 G4:0.5 | A4:1 D5:1 B4:1 | C5:2 G4:1',
      chords: 'C F D G C F G C',
    },
  ];

  const CHORDS = {
    C: ['C', 'E', 'G'], F: ['F', 'A', 'C'], G: ['G', 'B', 'D'], D: ['D', 'F#', 'A'],
    Am: ['A', 'C', 'E'], Dm: ['D', 'F', 'A'], E: ['E', 'G#', 'B'],
  };
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function noteFreq(note) {
    if (note === 'R') return 0;
    const m = /^([A-G])(#|b)?(\d)$/.exec(note);
    if (!m) return NaN;
    const midi = 12 * (Number(m[3]) + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return Math.round(440 * Math.pow(2, (midi - 69) / 12) * 100) / 100;
  }

  function parseBars(melody) {
    return melody.split('|').map(bar => bar.trim().split(/\s+/).filter(Boolean).map(tok => {
      const [note, beats] = tok.split(':');
      return { note: note, freq: noteFreq(note), beats: Number(beats) };
    }));
  }

  // Turn a song into timed events (seconds from the start) for each instrument.
  function compile(song) {
    const spb = 60 / song.bpm;
    const bars = parseBars(song.melody);
    const pickupBar = song.pickup ? bars.shift() : null;
    const chords = song.chords.trim().split(/\s+/);
    const events = [];
    let beat = 0;

    if (pickupBar) {
      pickupBar.forEach(n => { if (n.freq) events.push({ kind: 'bell', time: 0, freq: n.freq, dur: n.beats * spb }); beat += n.beats; });
    }
    for (let r = 0; r < (song.repeat || 1); r++) {
      bars.forEach((bar, i) => {
        const start = beat;
        bar.forEach(n => {
          if (n.freq) events.push({ kind: 'bell', time: beat * spb, freq: n.freq, dur: n.beats * spb });
          beat += n.beats;
        });
        const chord = CHORDS[chords[i]] || CHORDS.C;
        const bpb = song.beatsPerBar;
        events.push({ kind: 'bass', time: start * spb, freq: noteFreq(chord[0] + '2') });
        if (bpb === 4) events.push({ kind: 'bass', time: (start + 2) * spb, freq: noteFreq(chord[2] + '2') });
        const stabBeats = bpb === 4 ? [1, 3] : [1, 2];
        stabBeats.forEach(b => events.push({ kind: 'stab', time: (start + b) * spb, freqs: chord.map(c => noteFreq(c + '4')) }));
        for (let e = 0; e < bpb * 2; e++) {
          events.push({ kind: 'shaker', time: (start + e / 2) * spb, accent: e % 2 === 0 && stabBeats.indexOf(e / 2) >= 0 });
        }
      });
    }
    // A bar of quiet before the next song.
    const length = (beat + song.beatsPerBar) * spb;
    events.sort((a, b) => a.time - b.time);
    return { events: events, length: length };
  }

  // ---------- browser player ----------

  function createPlayer() {
    const Ctx = root.AudioContext || root.webkitAudioContext;
    let ctx = null, master = null, noise = null;
    let songIndex = 0, songGain = null, songStart = 0, queue = [], qi = 0, songLength = 0;
    let timer = null, playing = false;
    let volume = Number(localStorage.getItem('we-music-volume') || 0.35);
    const listeners = [];

    function emit() { listeners.forEach(fn => fn()); }

    function setup() {
      ctx = new Ctx();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 5500;
      master = ctx.createGain();
      master.gain.value = gainFor(volume);
      master.connect(lp); lp.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }

    function gainFor(v) { return v * v * 0.6; }

    function env(g, t, peak, decay) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    }

    function tone(type, freq, t, peak, decay, out) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = freq;
      env(g, t, peak, decay);
      o.connect(g); g.connect(out);
      o.start(t); o.stop(t + decay + 0.05);
    }

    function play(e, t, out) {
      if (e.kind === 'bell') {
        const decay = Math.min(1.6, Math.max(0.45, e.dur * 1.3));
        tone('sine', e.freq, t, 0.22, decay, out);
        tone('sine', e.freq * 2, t, 0.06, decay * 0.5, out);
        tone('triangle', e.freq * 3, t, 0.015, decay * 0.25, out);
      } else if (e.kind === 'bass') {
        tone('triangle', e.freq, t, 0.26, 0.38, out);
      } else if (e.kind === 'stab') {
        e.freqs.forEach(f => tone('triangle', f, t, 0.035, 0.2, out));
      } else if (e.kind === 'shaker') {
        const src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
        src.buffer = noise; hp.type = 'highpass'; hp.frequency.value = 7500;
        env(g, t, e.accent ? 0.07 : 0.035, 0.07);
        src.connect(hp); hp.connect(g); g.connect(out);
        src.start(t); src.stop(t + 0.1);
      }
    }

    function startSong(i, at) {
      songIndex = (i + SONGS.length) % SONGS.length;
      const c = compile(SONGS[songIndex]);
      queue = c.events; qi = 0; songLength = c.length; songStart = at;
      songGain = ctx.createGain(); songGain.connect(master);
      emit();
    }

    function tick() {
      const ahead = ctx.currentTime + 0.15;
      while (qi < queue.length && songStart + queue[qi].time < ahead) {
        play(queue[qi], Math.max(ctx.currentTime, songStart + queue[qi].time), songGain);
        qi++;
      }
      if (qi >= queue.length && songStart + songLength < ahead) startSong(songIndex + 1, songStart + songLength);
    }

    function toggle() {
      if (!Ctx) return;
      if (!ctx) { setup(); startSong(songIndex, ctx.currentTime + 0.1); }
      if (playing) {
        playing = false; clearInterval(timer); ctx.suspend();
      } else {
        playing = true; ctx.resume(); timer = setInterval(tick, 30); tick();
      }
      emit();
    }

    function next() {
      if (!ctx) { songIndex = (songIndex + 1) % SONGS.length; emit(); return; }
      const old = songGain, now = ctx.currentTime;
      old.gain.setValueAtTime(old.gain.value, now);
      old.gain.linearRampToValueAtTime(0, now + 0.15);
      setTimeout(() => old.disconnect(), 400);
      startSong(songIndex + 1, now + 0.25);
    }

    function setVolume(v) {
      volume = Math.max(0, Math.min(1, v));
      localStorage.setItem('we-music-volume', String(volume));
      if (master) master.gain.setTargetAtTime(gainFor(volume), ctx.currentTime, 0.05);
    }

    return {
      toggle, next, setVolume,
      get playing() { return playing; },
      get title() { return SONGS[songIndex].title; },
      get volume() { return volume; },
      supported: !!Ctx,
      onChange(fn) { listeners.push(fn); },
    };
  }

  function mount(player) {
    if (!player.supported) return;
    const el = document.createElement('div');
    el.className = 'music';
    el.innerHTML =
      '<button class="music-play" data-music="toggle"></button>' +
      '<span class="music-title"></span>' +
      '<button class="music-next" data-music="next" title="Next song" aria-label="Next song">⏭</button>' +
      '<input class="music-vol" type="range" min="0" max="1" step="0.05" aria-label="Music volume">';
    document.body.appendChild(el);
    const btn = el.querySelector('.music-play'), title = el.querySelector('.music-title'), vol = el.querySelector('.music-vol');
    vol.value = player.volume;
    function refresh() {
      btn.textContent = player.playing ? '❚❚' : '▶';
      btn.title = player.playing ? 'Pause music' : 'Play holiday music';
      btn.setAttribute('aria-label', btn.title);
      title.textContent = player.playing ? '♪ ' + player.title : 'Holiday music';
      el.classList.toggle('on', player.playing);
    }
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-music]');
      if (!b) return;
      if (b.dataset.music === 'toggle') player.toggle(); else player.next();
      b.blur();
    });
    vol.addEventListener('input', () => player.setVolume(Number(vol.value)));
    player.onChange(refresh);
    refresh();
  }

  const api = { SONGS, noteFreq, parseBars, compile };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WEMusic = api;
  if (typeof document !== 'undefined' && document.body) {
    api.player = createPlayer();
    mount(api.player);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
