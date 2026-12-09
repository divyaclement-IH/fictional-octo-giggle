/* PCP quality study: the 5 fictional providers and the quality helpers.
   Values are fixed by the research plan (Research/2026-12-08-pcp-quality-
   visualization-research-plan.md, "The results list"). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.QualityStudyData = factory();
})(this, function () {
  "use strict";

  var PROVIDERS = [
    { pos: 1, name: "Dr. Sarah Patel, MD", initials: "SP", specialty: "Family Medicine", distance: "1.2 mi", rating: 4.6, reviews: 184, nextSlot: "Tue, 9:00 AM", percentile: 62, highQuality: false },
    { pos: 2, name: "Dr. Maya Chen, MD", initials: "MC", specialty: "Family Medicine", distance: "2.1 mi", rating: 4.7, reviews: 212, nextSlot: "Wed, 10:40 AM", percentile: 94, highQuality: true },
    { pos: 3, name: "Dr. James Ortiz, MD", initials: "JO", specialty: "Internal Medicine", distance: "1.8 mi", rating: 4.6, reviews: 167, nextSlot: "Tue, 2:15 PM", percentile: 48, highQuality: false },
    { pos: 4, name: "Dr. Priya Raman, DO", initials: "PR", specialty: "Internal Medicine", distance: "6.9 mi", rating: 4.7, reviews: 198, nextSlot: "Thu, 8:30 AM", percentile: 91, highQuality: true },
    { pos: 5, name: "Dr. Kevin Brooks, MD", initials: "KB", specialty: "Family Medicine", distance: "2.4 mi", rating: 4.5, reviews: 153, nextSlot: "Wed, 3:00 PM", percentile: 30, highQuality: false },
  ];

  // z-scores for the study's fixed percentiles (standard normal).
  var Z = { 62: 0.305, 94: 1.555, 48: -0.05, 91: 1.341, 30: -0.524 };
  var BAND_EDGES_Z = { low: -0.44, high: 0.412 }; // 33rd and 66th percentiles

  // Below average under the 33rd; Average 33rd–66th inclusive; Above over the 66th.
  function bandFor(percentile) {
    if (percentile < 33) return "Below average";
    if (percentile <= 66) return "Average";
    return "Above average";
  }

  function filledCircles(percentile) {
    return Math.round(percentile / 10);
  }

  function bellZ(percentile) {
    if (!(percentile in Z)) throw new Error("No z-score for percentile " + percentile);
    return Z[percentile];
  }

  return { PROVIDERS: PROVIDERS, BAND_EDGES_Z: BAND_EDGES_Z, bandFor: bandFor, filledCircles: filledCircles, bellZ: bellZ };
});
