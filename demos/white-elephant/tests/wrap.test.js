const test = require('node:test');
const assert = require('node:assert/strict');
const { wrapSVG } = require('../wrap.js');

test('wrapSVG is deterministic and shows the number', () => {
  assert.equal(wrapSVG(4), wrapSVG(4));
  assert.match(wrapSVG(4), /<svg[^>]*viewBox="0 0 200 200"/);
  assert.match(wrapSVG(4), />4</);
});
test('gifts 1..12 all look different', () => {
  const set = new Set(Array.from({ length: 12 }, (_, i) =>
    wrapSVG(i + 1).replace(/>\d+</g, '><').replace(/-\d+/g, '')));
  assert.equal(set.size, 12);
});
