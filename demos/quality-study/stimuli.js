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
  var BRAND = "#0012E7";

  function heading(p) {
    return '<p class="quality-heading">Quality of care: <b>' + D.bandFor(p.percentile) + "</b></p>";
  }

  function graphic(p, inner) {
    return '<div class="quality-graphic" role="img" aria-label="Quality of care: ' + D.bandFor(p.percentile) + '">' + inner + "</div>";
  }

  // Labels sit centered under each band region; x values are in px of W.
  function bandLabels(centers) {
    var words = ["Below average", "Average", "Above average"];
    return '<div class="band-labels">' + words.map(function (w, i) {
      return '<span class="band-label" style="left:' + centers[i].toFixed(1) + 'px">' + w + "</span>";
    }).join("") + "</div>";
  }

  // V2a: normal curve over z −2.5…2.5, area left of the doctor shaded.
  var Z_MIN = -2.5, Z_MAX = 2.5, CURVE_H = 44, BASE_Y = 46;
  function xOfZ(z) { return ((z - Z_MIN) / (Z_MAX - Z_MIN)) * W; }
  function yOfZ(z) { return BASE_Y - CURVE_H * Math.exp(-(z * z) / 2); }
  function bellCurve(p) {
    var z = D.bellZ(p.percentile), pts = [], shade = [], i, zi;
    for (i = 0; i <= 60; i++) {
      zi = Z_MIN + ((Z_MAX - Z_MIN) * i) / 60;
      pts.push(xOfZ(zi).toFixed(1) + "," + yOfZ(zi).toFixed(1));
      if (zi <= z) shade.push(xOfZ(zi).toFixed(1) + "," + yOfZ(zi).toFixed(1));
    }
    shade.push(xOfZ(z).toFixed(1) + "," + yOfZ(z).toFixed(1));
    var mx = xOfZ(z).toFixed(1), my = yOfZ(z).toFixed(1);
    var lo = xOfZ(D.BAND_EDGES_Z.low), hi = xOfZ(D.BAND_EDGES_Z.high);
    var svg =
      '<svg class="bell" width="' + W + '" height="48" viewBox="0 0 ' + W + ' 48" aria-hidden="true">' +
      '<polygon points="0,' + BASE_Y + " " + shade.join(" ") + " " + mx + "," + BASE_Y + '" fill="' + BRAND + '" fill-opacity="0.25"/>' +
      '<polyline points="' + pts.join(" ") + '" fill="none" stroke="#6b6b6b" stroke-width="1.5"/>' +
      '<line x1="0" y1="' + BASE_Y + '" x2="' + W + '" y2="' + BASE_Y + '" stroke="#c6c6c6"/>' +
      '<line class="band-edge" x1="' + lo.toFixed(1) + '" y1="' + (BASE_Y - 8) + '" x2="' + lo.toFixed(1) + '" y2="' + (BASE_Y + 2) + '" stroke="#8a8a8a"/>' +
      '<line class="band-edge" x1="' + hi.toFixed(1) + '" y1="' + (BASE_Y - 8) + '" x2="' + hi.toFixed(1) + '" y2="' + (BASE_Y + 2) + '" stroke="#8a8a8a"/>' +
      '<line x1="' + mx + '" y1="' + my + '" x2="' + mx + '" y2="' + BASE_Y + '" stroke="' + BRAND + '" stroke-width="2"/>' +
      '<circle cx="' + mx + '" cy="' + my + '" r="4" fill="' + BRAND + '"/>' +
      "</svg>";
    return graphic(p, svg + bandLabels([lo / 2, (lo + hi) / 2, (hi + W) / 2]));
  }

  // V2b: 10 circles, N filled. No sentence (it can contradict the band word).
  function iconArray(p) {
    var n = D.filledCircles(p.percentile), out = "", i;
    for (i = 0; i < 10; i++) out += '<span class="' + (i < n ? "circle is-filled" : "circle") + '"></span>';
    return graphic(p, '<div class="icon-array">' + out + "</div>");
  }

  // V2c: three equal bands on a percentile scale, marker at p%.
  function labeledBands(p) {
    var seg = W / 3, mx = (p.percentile / 100) * W;
    var bar =
      '<div class="bands">' +
      '<span class="band"></span><span class="band"></span><span class="band"></span>' +
      '<span class="band-marker" style="left:' + mx.toFixed(1) + 'px"></span></div>';
    return graphic(p, bar + bandLabels([seg / 2, seg * 1.5, seg * 2.5]));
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
