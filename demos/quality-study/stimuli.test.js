"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const D = require("./stimuli-data.js");
const S = require("./stimuli.js");

const FORMATS = ["v2a", "v2b", "v2c"];
const count = (s, needle) => s.split(needle).length - 1;

test("every format shows the band word", () => {
  FORMATS.forEach((f) => D.PROVIDERS.forEach((p) => {
    assert.ok(S.renderQuality(f, p).includes("Clinical quality: <b>" + D.bandFor(p.percentile) + "</b>"), f + " pos " + p.pos);
  }));
});

test("v2a and v2c label all three bands", () => {
  ["v2a", "v2c"].forEach((f) => {
    const html = S.renderQuality(f, D.PROVIDERS[1]);
    ["Below average<", ">Average<", "Above average<"].forEach((w) => assert.ok(html.includes(w), f + " " + w));
  });
});

test("v2b fills the right number of circles", () => {
  const html = S.renderQuality("v2b", D.PROVIDERS[2]);
  assert.equal(count(html, 'class="circle is-filled"'), 5);
  assert.equal(count(html, 'class="circle"'), 5);
});

test("no leaks", () => {
  FORMATS.forEach((f) => D.PROVIDERS.forEach((p) => {
    const html = S.renderCard(f, p);
    ["Better than", "Highest quality", "photo-ring", "quality-info", "cost", "(i)"].forEach((bad) =>
      assert.ok(!html.includes(bad), f + " pos " + p.pos + " leaks " + bad));
  }));
});

test("no patient ratings or reviews", () => {
  FORMATS.forEach((f) => D.PROVIDERS.forEach((p) => {
    const html = S.renderCard(f, p);
    assert.ok(!/review|rating|★/i.test(html), f + " pos " + p.pos + " shows a rating or reviews");
  }));
  FORMATS.forEach((f) => assert.ok(!/review|rating|★/i.test(S.renderScreen({ format: f, view: "list" })), f + " list"));
});

test("list shows 5 cards in order", () => {
  const html = S.renderScreen({ format: "v2c", view: "list" });
  const pos = [...html.matchAll(/data-pos="(\d)"/g)].map((m) => Number(m[1]));
  assert.deepEqual(pos, [1, 2, 3, 4, 5]);
});

test("card view shows one card", () => {
  const html = S.renderScreen({ format: "v2b", view: "card", pos: 4 });
  assert.equal(count(html, "data-pos="), 1);
  assert.ok(html.includes('data-pos="4"'));
  assert.ok(!html.includes("screen-header"));
});
