"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const D = require("./stimuli-data.js");
const S = require("./stimuli.js");

const FORMATS = ["v2a", "v2b", "v2c"];
const count = (s, needle) => s.split(needle).length - 1;

test("every format shows the band word", () => {
  FORMATS.forEach((f) => D.PROVIDERS.forEach((p) => {
    assert.ok(S.renderQuality(f, p).includes("Quality of care: <b>" + D.bandFor(p.percentile) + "</b>"), f + " pos " + p.pos);
  }));
});

test("v2a and v2c label all three bands", () => {
  ["v2a", "v2c"].forEach((f) => {
    const html = S.renderQuality(f, D.PROVIDERS[1]);
    ["Below average<", ">Average<", "Above average<"].forEach((w) => assert.ok(html.includes(w), f + " " + w));
  });
});

test("v2b fills the right number of person figures", () => {
  const html = S.renderQuality("v2b", D.PROVIDERS[2]);
  assert.equal(count(html, 'class="person is-filled"'), 5);
  assert.equal(count(html, 'class="person"'), 5);
  assert.ok(!html.includes('class="circle'));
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

test("no availability on any card", () => {
  FORMATS.forEach((f) => D.PROVIDERS.forEach((p) => {
    const html = S.renderCard(f, p);
    ["Next available", "available", "card-slot", "AM", "PM"].forEach((bad) =>
      assert.ok(!html.includes(bad), f + " pos " + p.pos + " shows " + bad));
  }));
  D.PROVIDERS.forEach((p) => assert.ok(!("nextSlot" in p), "pos " + p.pos + " still has nextSlot"));
});

test("cards have Profile and Schedule, nothing else", () => {
  FORMATS.forEach((f) => D.PROVIDERS.forEach((p) => {
    const labels = [...S.renderCard(f, p).matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map((m) => m[1]);
    assert.deepEqual(labels, ["Profile", "Schedule"], f + " pos " + p.pos);
  }));
});

test("no card says clinical quality", () => {
  FORMATS.forEach((f) => D.PROVIDERS.forEach((p) => {
    assert.ok(!/clinical quality/i.test(S.renderCard(f, p)), f + " pos " + p.pos);
  }));
});

test("both buttons share one class so they get equal widths", () => {
  const html = S.renderCard("v2a", D.PROVIDERS[0]);
  const classes = [...html.matchAll(/<button class="([^"]*)"/g)].map((m) => m[1].split(" "));
  assert.equal(classes.length, 2);
  classes.forEach((c) => assert.ok(c.includes("card-btn"), c.join(" ")));
});

test("card matches the care search card: chip, clinic line, bookmark", () => {
  FORMATS.forEach((f) => D.PROVIDERS.forEach((p) => {
    const html = S.renderCard(f, p);
    assert.ok(html.includes('class="chip chip-network"') && html.includes("In-network"), f + " pos " + p.pos + " chip");
    assert.ok(html.includes('class="bookmark"'), f + " pos " + p.pos + " bookmark");
    const clinic = html.match(/<div class="clinic"><p class="clinic-name">([^<]+)<\/p><p class="clinic-distance">([^<]+)<\/p><\/div>/);
    assert.ok(clinic, f + " pos " + p.pos + " clinic line");
    assert.deepEqual([clinic[1], clinic[2]], [p.clinic, p.distance]);
    assert.equal(html.split(p.distance).length - 1, 1, "distance appears once");
  }));
});

test("card order: header, chip, quality, divider, clinic, buttons", () => {
  const html = S.renderCard("v2b", D.PROVIDERS[1]);
  const at = (s) => html.indexOf(s);
  const order = ['class="card-header"', 'class="chip chip-network"', 'class="quality ', 'class="card-divider"', 'class="clinic"', 'class="card-actions"'].map(at);
  order.forEach((i) => assert.ok(i >= 0));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
});

test("graphics use the green peer-comparison palette, not brand blue", () => {
  FORMATS.forEach((f) => D.PROVIDERS.forEach((p) => {
    const html = S.renderQuality(f, p);
    assert.ok(!/#0012e7/i.test(html), f + " pos " + p.pos + " still brand blue");
    assert.ok(html.includes("var(--green)"), f + " pos " + p.pos + " not green");
  }));
});

test("v2c highlights only the doctor's band", () => {
  D.PROVIDERS.forEach((p) => {
    const html = S.renderQuality("v2c", p);
    assert.equal(count(html, "is-active"), 2, "pos " + p.pos + ": one band and one label");
    assert.match(html, new RegExp('class="band-label is-active"[^>]*>' + D.bandFor(p.percentile) + "<"));
  });
});

test("v2a gradient ids are unique per card", () => {
  const html = S.renderScreen({ format: "v2a", view: "list" });
  const ids = [...html.matchAll(/<linearGradient id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, 5);
  assert.equal(new Set(ids).size, 5);
});
