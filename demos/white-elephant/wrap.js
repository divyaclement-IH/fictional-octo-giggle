// Drawn presents. wrapSVG(number) returns an SVG string, the same every time for a number.
(function (root) {
  'use strict';

  const PAPERS = [
    { base: '#c8102e', ink: '#f6d7a7' }, // red
    { base: '#1f6f4a', ink: '#f2e8cf' }, // green
    { base: '#1d4e89', ink: '#cfe3ff' }, // blue
    { base: '#d4a017', ink: '#7a1f1f' }, // gold
    { base: '#6a2c70', ink: '#f9c5d1' }, // plum
    { base: '#f2e8cf', ink: '#c8102e' }, // cream
  ];
  const PATTERNS = ['stripes', 'dots', 'stars', 'plain'];
  const RIBBONS = ['#f5c542', '#ffffff', '#e63946', '#2a9d8f'];
  // Box shapes: [x, y, width, height] of the body; lid sits on top.
  const SHAPES = [
    [30, 92, 140, 92],
    [45, 78, 110, 106],
    [55, 66, 90, 118],
  ];

  function pattern(kind, id, ink) {
    if (kind === 'stripes') {
      return '<pattern id="' + id + '" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
        '<rect width="7" height="18" fill="' + ink + '" opacity="0.55"/></pattern>';
    }
    if (kind === 'dots') {
      return '<pattern id="' + id + '" width="20" height="20" patternUnits="userSpaceOnUse">' +
        '<circle cx="5" cy="5" r="3.2" fill="' + ink + '" opacity="0.7"/>' +
        '<circle cx="15" cy="15" r="3.2" fill="' + ink + '" opacity="0.7"/></pattern>';
    }
    if (kind === 'stars') {
      return '<pattern id="' + id + '" width="28" height="28" patternUnits="userSpaceOnUse">' +
        '<path d="M8 2 L10 7 L15 7 L11 10 L12.5 15 L8 12 L3.5 15 L5 10 L1 7 L6 7 Z" fill="' + ink + '" opacity="0.7"/>' +
        '<path d="M22 16 L23.3 19 L26.5 19 L24 21 L25 24 L22 22 L19 24 L20 21 L17.5 19 L20.7 19 Z" fill="' + ink + '" opacity="0.5"/></pattern>';
    }
    return '';
  }

  function wrapSVG(number) {
    const i = Math.max(0, number - 1);
    const paper = PAPERS[i % PAPERS.length];
    const kind = PATTERNS[i % PATTERNS.length];
    const ribbon = RIBBONS[Math.floor(i / 3) % RIBBONS.length];
    const [x, y, w, h] = SHAPES[i % SHAPES.length];
    const id = 'we-pat-' + number;
    const fill = kind === 'plain' ? paper.base : 'url(#' + id + ')';
    const lidH = 22, lidX = x - 8, lidW = w + 16, lidY = y - lidH;
    const cx = x + w / 2;

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="Wrapped present ' + number + '">' +
      '<defs>' + pattern(kind, id, paper.ink) + '</defs>' +
      '<ellipse cx="100" cy="188" rx="78" ry="7" fill="#000" opacity="0.18"/>' +
      // body
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="' + paper.base + '"/>' +
      (kind === 'plain' ? '' : '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="' + fill + '"/>') +
      // lid
      '<rect x="' + lidX + '" y="' + lidY + '" width="' + lidW + '" height="' + lidH + '" rx="4" fill="' + paper.base + '"/>' +
      (kind === 'plain' ? '' : '<rect x="' + lidX + '" y="' + lidY + '" width="' + lidW + '" height="' + lidH + '" rx="4" fill="' + fill + '"/>') +
      '<rect x="' + lidX + '" y="' + (y - 3) + '" width="' + lidW + '" height="3" fill="#000" opacity="0.15"/>' +
      // ribbons
      '<rect x="' + (cx - 9) + '" y="' + lidY + '" width="18" height="' + (h + lidH) + '" fill="' + ribbon + '"/>' +
      '<rect x="' + x + '" y="' + (y + h / 2 - 8) + '" width="' + w + '" height="16" fill="' + ribbon + '"/>' +
      // bow
      '<ellipse cx="' + (cx - 20) + '" cy="' + (lidY - 10) + '" rx="22" ry="12" transform="rotate(-20 ' + (cx - 20) + ' ' + (lidY - 10) + ')" fill="none" stroke="' + ribbon + '" stroke-width="8"/>' +
      '<ellipse cx="' + (cx + 20) + '" cy="' + (lidY - 10) + '" rx="22" ry="12" transform="rotate(20 ' + (cx + 20) + ' ' + (lidY - 10) + ')" fill="none" stroke="' + ribbon + '" stroke-width="8"/>' +
      '<circle cx="' + cx + '" cy="' + (lidY - 4) + '" r="9" fill="' + ribbon + '"/>' +
      // number tag
      '<circle cx="' + cx + '" cy="' + (y + h / 2) + '" r="21" fill="#fffaf0" stroke="#1b1b1b" stroke-width="2"/>' +
      '<text x="' + cx + '" y="' + (y + h / 2 + 9) + '" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="26" fill="#1b1b1b">' + number + '</text>' +
      '</svg>';
  }

  const api = { wrapSVG };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.WEWrap = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
