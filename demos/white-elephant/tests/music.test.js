const test = require('node:test');
const assert = require('node:assert/strict');
const { SONGS, noteFreq, parseBars, compile } = require('../music.js');

test('noteFreq knows concert A and sharps', () => {
  assert.equal(noteFreq('A4'), 440);
  assert.ok(Math.abs(noteFreq('C5') - 523.25) < 0.01);
  assert.ok(Math.abs(noteFreq('F#5') - 739.99) < 0.01);
  assert.equal(noteFreq('R'), 0);
});

test('there are at least three public-domain carols', () => {
  assert.ok(SONGS.length >= 3);
  SONGS.forEach(s => assert.ok(s.title && s.bpm > 0 && s.beatsPerBar > 0));
});

for (const song of SONGS) {
  test(song.title + ': every bar has the right number of beats', () => {
    parseBars(song.melody).forEach((bar, i) => {
      const beats = bar.reduce((sum, n) => sum + n.beats, 0);
      const want = i === 0 && song.pickup ? song.pickup : song.beatsPerBar;
      assert.equal(beats, want, 'bar ' + (i + 1));
    });
  });

  test(song.title + ': one chord per bar, all notes readable', () => {
    const bars = parseBars(song.melody).length - (song.pickup ? 1 : 0);
    assert.equal(song.chords.trim().split(/\s+/).length, bars);
    parseBars(song.melody).flat().forEach(n => assert.ok(Number.isFinite(n.freq)));
  });

  test(song.title + ': compiles to timed notes for every part', () => {
    const { events, length } = compile(song);
    assert.ok(length > 0);
    ['bell', 'bass', 'stab', 'shaker'].forEach(kind =>
      assert.ok(events.some(e => e.kind === kind), kind));
    events.forEach(e => {
      assert.ok(e.time >= 0 && e.time < length, 'time in range');
    });
  });
}
