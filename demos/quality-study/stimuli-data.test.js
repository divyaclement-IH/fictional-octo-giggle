"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const D = require("./stimuli-data.js");

test("bandFor edges", () => {
  assert.equal(D.bandFor(32), "Below average");
  assert.equal(D.bandFor(33), "Average");
  assert.equal(D.bandFor(66), "Average");
  assert.equal(D.bandFor(67), "Above average");
});

test("providers match the spec", () => {
  assert.deepEqual(D.PROVIDERS.map((p) => p.pos), [1, 2, 3, 4, 5]);
  assert.deepEqual(D.PROVIDERS.map((p) => p.percentile), [62, 94, 48, 91, 30]);
  assert.deepEqual(D.PROVIDERS.map((p) => D.bandFor(p.percentile)),
    ["Average", "Above average", "Average", "Above average", "Below average"]);
  assert.deepEqual(D.PROVIDERS.filter((p) => p.highQuality).map((p) => p.pos), [2, 4]);
  assert.equal(D.PROVIDERS[0].highQuality, false);
});

test("position 4 is the farthest", () => {
  const d = D.PROVIDERS.map((p) => parseFloat(p.distance));
  d.forEach((v, i) => { if (i !== 3) assert.ok(d[3] > v); });
});

test("filledCircles", () => {
  assert.deepEqual([62, 94, 48, 91, 30].map(D.filledCircles), [6, 9, 5, 9, 3]);
});

test("bellZ", () => {
  assert.equal(D.bellZ(94), 1.555);
  assert.throws(() => D.bellZ(50));
  assert.deepEqual(D.BAND_EDGES_Z, { low: -0.44, high: 0.412 });
});

test("every provider has a distinct, generic clinic name", () => {
  const names = D.PROVIDERS.map((p) => p.clinic);
  assert.equal(new Set(names).size, 5);
  names.forEach((n) => assert.match(n, / Primary Care$/));
});
