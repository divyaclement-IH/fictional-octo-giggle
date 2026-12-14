"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const D = require("./stimuli-data.js");
const S = require("./stimuli.js");

const FORMATS = ["v2a", "v2b", "v2c"];
const count = (s, needle) => s.split(needle).length - 1;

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

test("cards have View profile and Schedule, nothing else", () => {
  FORMATS.forEach((f) => D.PROVIDERS.forEach((p) => {
    const labels = [...S.renderCard(f, p).matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map((m) => m[1]);
    assert.deepEqual(labels, ["View profile", "Schedule"], f + " pos " + p.pos);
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

test("header is just 'Quality of care'; the band word appears once, in the visual", () => {
  FORMATS.forEach((f) => D.PROVIDERS.forEach((p) => {
    const html = S.renderQuality(f, p);
    assert.ok(html.includes('<p class="quality-heading">Quality of care</p>'), f + " pos " + p.pos + " heading");
    const active = [...html.matchAll(/class="band-label is-active"[^>]*>([^<]+)</g)].map((m) => m[1]);
    assert.deepEqual(active, [D.bandFor(p.percentile)], f + " pos " + p.pos + " active label");
  }));
});

test("quality graphics have no green and use one neutral color for every tier", () => {
  FORMATS.forEach((f) => D.PROVIDERS.forEach((p) => {
    const html = S.renderQuality(f, p);
    assert.ok(!/green/i.test(html), f + " pos " + p.pos + " has green");
    assert.ok(html.includes("var(--q-strong)"), f + " pos " + p.pos + " missing the neutral color");
  }));
});

test("markers are solid indicators, not hollow handles", () => {
  D.PROVIDERS.forEach((p) => {
    assert.ok(!S.renderQuality("v2a", p).includes('fill="var(--card)"'), "v2a pos " + p.pos + " hollow");
    const v2c = S.renderQuality("v2c", p);
    assert.ok(!v2c.includes("<circle"), "v2c pos " + p.pos + " still a circle");
    assert.ok(v2c.includes('class="band-caret"'), "v2c pos " + p.pos + " caret");
  });
});

test("distance sits under the specialty as 'N miles'; no clinic name", () => {
  FORMATS.forEach((f) => D.PROVIDERS.forEach((p) => {
    const html = S.renderCard(f, p);
    const miles = parseFloat(p.distance) + " miles";
    assert.ok(!html.includes("from you"), f + " pos " + p.pos + " still says from you");
    assert.ok(new RegExp('<p class="card-specialty">' + p.specialty + '</p><p class="card-distance">' + miles + "</p>").test(html), f + " pos " + p.pos);
    assert.ok(!html.includes("clinic") && !html.includes("Primary Care"), f + " pos " + p.pos + " clinic");
    assert.ok(!/\d mi</.test(html), "old distance format");
  }));
});

test("card order: header (with distance), divider, quality, buttons", () => {
  const html = S.renderCard("v2b", D.PROVIDERS[1]);
  const order = ['class="card-header"', 'class="card-distance"', 'class="card-divider"', 'class="quality ', 'class="card-actions"'].map((x) => html.indexOf(x));
  order.forEach((i) => assert.ok(i >= 0));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
});
