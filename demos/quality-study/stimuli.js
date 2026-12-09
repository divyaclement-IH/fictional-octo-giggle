/* PCP quality study, Phase 1 stimuli: one static 375px mobile screen.
   ?format=v2a|v2b|v2c (bell curve, icon array, labeled bands)
   &view=list|card  &pos=1-5 (card view only). No side panel, so a
   screenshot holds only the screen. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./stimuli-data.js"));
  else root.QualityStudy = factory(root.QualityStudyData);
})(this, function (D) {
  "use strict";

  var A = "../provider-search/assets/";
  var W = 303; // graphic width: 335px card minus 16px padding each side

  function heading(p) {
    return '<p class="quality-heading">Quality of care: <b>' + D.bandFor(p.percentile) + "</b></p>";
  }

  function graphic(p, inner) {
    return '<div class="quality-graphic" role="img" aria-label="Quality of care: ' + D.bandFor(p.percentile) + '">' + inner + "</div>";
  }

  // Labels sit centered under each band region; x values are in px of W.
  // Labels sit centered under each band region; x values are in px of W.
  // active: the doctor's band word, shown in bold green (V2c only).
  function bandLabels(centers, active) {
    var words = ["Below average", "Average", "Above average"];
    return '<div class="band-labels">' + words.map(function (w, i) {
      return '<span class="band-label' + (w === active ? " is-active" : "") + '" style="left:' + centers[i].toFixed(1) + 'px">' + w + "</span>";
    }).join("") + "</div>";
  }

  // Visual style follows the peer-comparison alternatives (green palette,
  // hollow markers, soft fills). Colors are CSS variables in stimuli.css.

  // V2a: normal curve over z −2.5…2.5; gradient fill up to the doctor,
  // dashed line at the peer average (z = 0).
  var Z_MIN = -2.5, Z_MAX = 2.5, BELL_H = 58, TOP = 8, BASE_Y = 54;
  function xOfZ(z) { return ((z - Z_MIN) / (Z_MAX - Z_MIN)) * W; }
  function yOfZ(z) { return BASE_Y - (BASE_Y - TOP) * Math.exp(-(z * z) / 2); }
  function pt(z) { return xOfZ(z).toFixed(1) + " " + yOfZ(z).toFixed(1); }
  function bellCurve(p) {
    var z = D.bellZ(p.percentile), line = [], area = [], i, zi, id = "bellfill-" + p.pos;
    for (i = 0; i <= 60; i++) {
      zi = Z_MIN + ((Z_MAX - Z_MIN) * i) / 60;
      line.push(pt(zi));
      if (zi <= z) area.push(pt(zi));
    }
    area.push(pt(z));
    var mx = xOfZ(z).toFixed(1), my = yOfZ(z).toFixed(1), x0 = xOfZ(0).toFixed(1);
    var lo = xOfZ(D.BAND_EDGES_Z.low), hi = xOfZ(D.BAND_EDGES_Z.high);
    var tick = function (x) {
      return '<line class="band-edge" x1="' + x.toFixed(1) + '" y1="' + (BASE_Y - 6) + '" x2="' + x.toFixed(1) + '" y2="' + (BASE_Y + 3) + '" stroke="var(--muted)"/>';
    };
    var svg =
      '<svg class="bell" width="' + W + '" height="' + BELL_H + '" viewBox="0 0 ' + W + " " + BELL_H + '" aria-hidden="true">' +
      '<defs><linearGradient id="' + id + '" x1="0" x2="1" y1="0" y2="0">' +
      '<stop offset="0" stop-color="var(--green-faint)"/><stop offset="1" stop-color="var(--green-mid)"/></linearGradient></defs>' +
      '<path d="M0 ' + BASE_Y + " L" + area.join(" L") + " L" + mx + " " + BASE_Y + ' Z" fill="url(#' + id + ')" opacity="0.85"/>' +
      '<path d="M' + line.join(" L") + '" fill="none" stroke="var(--green)" stroke-width="2"/>' +
      '<line x1="' + x0 + '" x2="' + x0 + '" y1="' + yOfZ(0).toFixed(1) + '" y2="' + BASE_Y + '" stroke="var(--muted)" stroke-dasharray="3 3"/>' +
      '<line x1="0" x2="' + W + '" y1="' + BASE_Y + '" y2="' + BASE_Y + '" stroke="var(--line)"/>' +
      tick(lo) + tick(hi) +
      '<line x1="' + mx + '" x2="' + mx + '" y1="' + my + '" y2="' + (BASE_Y + 2) + '" stroke="var(--green)" stroke-width="2"/>' +
      '<circle cx="' + mx + '" cy="' + my + '" r="6" fill="var(--card)" stroke="var(--green)" stroke-width="2.5"/>' +
      "</svg>";
    return graphic(p, svg + bandLabels([lo / 2, (lo + hi) / 2, (hi + W) / 2]));
  }

  // V2b: 10 person figures, N filled. No sentence (it can contradict the band word).
  function person(x, filled) {
    return '<g class="' + (filled ? "person is-filled" : "person") + '" transform="translate(' + x.toFixed(1) + ',0) scale(1.1)">' +
      '<circle cx="10" cy="6" r="5" fill="var(' + (filled ? "--green" : "--green-soft") + ')"/>' +
      '<path d="M1 28 Q1 14 10 14 Q19 14 19 28 Z" fill="var(' + (filled ? "--green" : "--green-soft") + ')"/></g>';
  }
  function iconArray(p) {
    var n = D.filledCircles(p.percentile), out = "", i, step = W / 10;
    for (i = 0; i < 10; i++) out += person(i * step + (step - 22) / 2, i < n);
    return graphic(p, '<svg class="icon-array" width="' + W + '" height="32" viewBox="0 0 ' + W + ' 32" aria-hidden="true">' + out + "</svg>");
  }

  // V2c: three bands on a percentile scale (cutoffs 33 and 66), the doctor's
  // band in a stronger green, hollow marker at p%.
  function labeledBands(p) {
    var band = D.bandFor(p.percentile), X = function (v) { return (v / 100) * W; };
    var edges = [0, 33, 66, 100], words = ["Below average", "Average", "Above average"], segs = "", centers = [], i;
    for (i = 0; i < 3; i++) {
      var on = words[i] === band;
      segs += '<rect class="band' + (on ? " is-active" : "") + '" x="' + (X(edges[i]) + 1).toFixed(1) + '" y="5" width="' + (X(edges[i + 1]) - X(edges[i]) - 2).toFixed(1) +
        '" height="10" rx="3" fill="var(' + (on ? "--green-soft" : "--green-faint") + ')"/>';
      centers.push((X(edges[i]) + X(edges[i + 1])) / 2);
    }
    var svg = '<svg class="bands" width="' + W + '" height="20" viewBox="0 0 ' + W + ' 20" aria-hidden="true">' + segs +
      '<circle cx="' + X(p.percentile).toFixed(1) + '" cy="10" r="8" fill="var(--card)" stroke="var(--green)" stroke-width="2.5"/></svg>';
    return graphic(p, svg + bandLabels(centers, band));
  }

  var FORMATS = { v2a: bellCurve, v2b: iconArray, v2c: labeledBands };

  function renderQuality(format, p) {
    return '<div class="quality is-' + format + '">' + heading(p) + FORMATS[format](p) + "</div>";
  }

  function renderCard(format, p) {
    return (
      '<article class="study-card" data-pos="' + p.pos + '">' +
      '<div class="card-header">' +
      '<span class="avatar"><img src="' + A + 'avatar-initials-bg.svg" width="48" height="48" alt="">' +
      '<span class="avatar-initials" aria-hidden="true">' + p.initials + "</span></span>" +
      '<div class="card-title"><p class="card-name">' + p.name + "</p>" +
      '<p class="card-specialty">' + p.specialty + "</p></div>" +
      '<img class="bookmark" src="' + A + 'bookmark.svg" width="24" height="24" alt=""></div>' +
      '<div class="chips"><span class="chip chip-network"><img src="' + A + 'check-circle.svg" width="12" height="12" alt="">In-network</span></div>' +
      renderQuality(format, p) +
      '<hr class="card-divider">' +
      '<div class="clinic"><p class="clinic-name">' + p.clinic + '</p><p class="clinic-distance">' + p.distance + "</p></div>" +
      '<div class="card-actions">' +
      '<button class="card-btn is-outline" type="button">Profile</button>' +
      '<button class="card-btn is-solid" type="button">Schedule</button>' +
      "</div>" +
      "</article>"
    );
  }

  function renderScreen(opts) {
    var format = FORMATS[opts.format] ? opts.format : "v2a";
    if (opts.view === "card") {
      var pos = Number(opts.pos) || 2;
      var p = D.PROVIDERS.filter(function (x) { return x.pos === pos; })[0] || D.PROVIDERS[1];
      return '<main class="screen is-card">' + renderCard(format, p) + "</main>";
    }
    return (
      '<main class="screen is-list">' +
      '<header class="screen-header"><img class="wordmark" src="' + A + 'logo-wordmark.svg" height="20" alt="Included Health">' +
      '<h1 class="screen-title">Primary care near you</h1>' +
      '<p class="screen-subtitle">5 providers · In-network</p></header>' +
      '<div class="card-list">' + D.PROVIDERS.map(function (x) { return renderCard(format, x); }).join("") + "</div>" +
      "</main>"
    );
  }

  if (typeof document !== "undefined") {
    var q = new URLSearchParams(location.search);
    document.body.innerHTML = renderScreen({ format: q.get("format"), view: q.get("view"), pos: q.get("pos") });
    document.fonts.ready.then(function () { document.body.dataset.ready = "1"; });
  }

  return { renderQuality: renderQuality, renderCard: renderCard, renderScreen: renderScreen };
});
