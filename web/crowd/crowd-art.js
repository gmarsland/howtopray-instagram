// The gold line drawings for "Where are you in the crowd?". Every picture is drawn here, in code.
// Nobody has a face, and Jesus is never drawn: He is the light in the doorway.
window.CrowdArt = (function () {
  'use strict';
  var GOLD = 'url(#foil)', NAVY = '#13233f', PANEL = '#1a2b49', DEEP = '#0d1a30';
  var DEFS = '<defs><clipPath id="fr"><path d="' + arch(180, 352, 320, 344) + '"/></clipPath>' +
    '<linearGradient id="foil" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="390" y2="420"><stop offset="0" stop-color="#f3e2ae"/><stop offset=".35" stop-color="#d6b668"/><stop offset=".6" stop-color="#e9d195"/><stop offset="1" stop-color="#b8923f"/></linearGradient>' +
    '<radialGradient id="glow"><stop offset="0" stop-color="#fff3cf" stop-opacity=".95"/><stop offset=".25" stop-color="#f3d891" stop-opacity=".55"/><stop offset=".6" stop-color="#d6b668" stop-opacity=".16"/><stop offset="1" stop-color="#d6b668" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#e9c877"/></linearGradient>' +
    '</defs>';
  function g(t, inner, extra) { return '<g transform="' + t + '"' + (extra ? ' ' + extra : '') + '>' + inner + '</g>'; }
  function at(x, y, s, inner, flip, extra) { return g('translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')', inner, extra); }
  // body: a filled shape with the gold outline; ln: a gold line
  function body(d, fill, w) { return '<path d="' + d + '" fill="' + (fill || PANEL) + '" stroke="' + GOLD + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function ln(d, w, o) { return '<path d="' + d + '" fill="none" stroke="' + GOLD + '" stroke-width="' + (w || 1.1) + '" stroke-linecap="round" stroke-linejoin="round"' + (o ? ' opacity="' + o + '"' : '') + '/>'; }
  function glow(x, y, r, o) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#glow)"' + (o ? ' opacity="' + o + '"' : '') + '/>'; }

  // ---- people, seen from behind or from the side. Feet at 0,0. A grown person is about 100 tall. ----
  var P = {
    man: function () { return body('M-17 0C-20-24-21-48-17-64C-14-74-7-78 0-78C7-78 14-74 17-64C21-48 20-24 17 0C10 3-10 3-17 0Z') +
      ln('M-16-60C-4-52 8-40 19-34') + ln('M-12-3C-13-22-10-34-12-46M-5-1C-5-20-3-30-5-46M3-1C4-16 2-26 4-38M10-2C12-14 9-22 11-32', .9, .8) +
      body('M-8-86C-8-95-4-99 0-99C5-99 8-95 8-86C8-80 5-76 0-76C-5-76-8-80-8-86Z') + ln('M-5-79C-5-86-3-92-1-97M0-77C1-84 1-91 2-97M5-80C5-86 5-91 4-95', .8, .8); },
    woman: function () { return body('M-20 0C-23-22-21-40-18-54C-15-68-11-74-10-84C-9-94-5-99 0-99C5-99 9-94 10-84C11-74 15-68 18-54C21-40 23-22 20 0C12 3-12 3-20 0Z') +
      ln('M-14-3C-16-26-10-44-8-62C-6-74-6-84-3-94M-5-1C-6-24-3-42-2-60M4-1C5-24 3-44 3-64M13-2C15-22 11-40 9-56C7-70 6-82 4-93', .9, .8) + ln('M-18-52C-8-45 8-45 18-52', 1); },
    child: function () { return body('M-12 0C-14-16-13-34-10-42C-7-48 7-48 10-42C13-34 14-16 12 0C6 2-6 2-12 0Z') + ln('M-6-2C-6-14-4-22-5-34M4-1C5-14 3-22 4-32', .9, .8) + body('M-7-54C-7-62-3-65 0-65C4-65 7-62 7-54C7-49 4-46 0-46C-4-46-7-49-7-54Z') + ln('M-3-49C-3-55-2-60 0-63M3-49C3-55 3-59 2-62', .8, .8); },
    // on both knees, facing right, hands reaching forward and up
    kneel: function (arm) { return body('M-30 0C-34-6-26-12-16-12C-20-26-18-40-10-50C-4-57 6-56 11-49C17-39 18-24 16-10C22-8 24-3 22 0Z') +
      ln('M-14-12C-6-10 4-12 12-10M-13-30C-6-26 2-26 8-30M-10-42C-4-38 2-38 7-41M-2-12C-2-18 0-22-1-26', .9, .8) +
      (arm === 'low' ? body('M6-46C16-44 26-38 36-32C38-30 37-27 34-27C24-30 14-34 5-36Z') : arm === 'none' ? '' : body('M5-46C14-50 22-58 29-67C32-69 35-67 34-64C28-52 18-40 7-36Z')) +
      body('M-3-64C-4-73 2-79 9-78C16-77 19-71 17-64C15-57 10-54 5-55C0-56-3-59-3-64Z') + ln('M0-61C-1-67 2-73 7-76M3-58C2-64 5-70 10-75', .8, .8); },
    // walking, seen from the side, facing right, with a mantle
    walk: function () { return body('M-20 0C-18-20-16-40-14-58C-12-70-6-77 1-77C8-77 13-70 14-58C16-40 17-22 21-3L8 0L2-14L-6 0Z') +
      ln('M-13-54C-4-44 6-30 17-20M-10-4C-9-20-8-30-9-42M12-6C10-18 9-26 7-34', .9, .8) +
      body('M-6-86C-7-95-1-100 5-99C11-98 14-93 13-86C12-80 8-76 3-76C-2-77-5-81-6-86Z') + ln('M-3-82C-3-89 0-94 5-97M1-79C1-86 3-92 7-96', .8, .8); },
    // sitting on the ground, tired, facing right
    sit: function () { return body('M-26 0C-28-14-24-34-14-46C-8-53 2-53 7-46C10-40 10-34 9-30C18-30 27-22 30-12C32-5 32 0 30 0Z') +
      ln('M-20-4C-20-18-16-30-9-38M9-30C2-26-2-18-4-6M10-2C12-10 18-18 24-22', .9, .8) +
      body('M-3-60C-3-69 3-73 9-71C16-69 18-63 15-56C13-50 7-48 2-50C-2-52-3-56-3-60Z') + ln('M0-56C0-62 3-67 8-69M4-52C4-58 7-64 11-67', .8, .8); }
  };
  function person(kind, x, y, s, flip, extra) { return at(x, y, s, P[kind](extra && extra.arm), flip); }
  function mat(x, y, s) { return at(x, y, s, body('M-44-6L44-6L46 0L-46 0Z') + body('M-36-6C-38-14-30-17-18-15C0-13 18-14 34-10C38-9 38-6 36-6Z') + body('M-42-10C-44-17-38-21-33-19C-28-17-28-10-32-7C-36-5-41-6-42-10Z') + ln('M-22-14C-20-11-20-9-21-6M-6-13C-4-11-4-9-5-6M12-12C14-10 14-8 13-6', .9, .8)); }

  function rays(x, y, r1, r2, n, w, o, from, to) { var s = '', a0 = from == null ? 0 : from, a1 = to == null ? 360 : to;
    for (var i = 0; i <= n; i++) { if (i === n && a1 - a0 === 360) break; var a = (a0 + (a1 - a0) * i / n) * Math.PI / 180, long = i % 2 ? .82 : 1; s += 'M' + (x + r1 * Math.cos(a)).toFixed(1) + ' ' + (y + r1 * Math.sin(a)).toFixed(1) + 'L' + (x + r2 * long * Math.cos(a)).toFixed(1) + ' ' + (y + r2 * long * Math.sin(a)).toFixed(1); }
    return ln(s, w || 1, o); }
  function stars(seed, n, w, h) { var s = '', v = seed; function r() { v = (v * 16807) % 2147483647; return v / 2147483647; }
    for (var i = 0; i < n; i++) s += '<circle cx="' + (r() * w).toFixed(1) + '" cy="' + (r() * h).toFixed(1) + '" r="' + (.5 + r() * .9).toFixed(2) + '" fill="#f5f0e4" opacity="' + (.25 + r() * .6).toFixed(2) + '"/>'; return s; }
  function arch(x, y, w, h) { var r = w / 2; return 'M' + (x - r) + ' ' + y + 'V' + (y - h + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + (y - h + r) + 'V' + y + 'Z'; }
  function house(x, y, w, h, win) { // a flat-roofed house, feet at y
    var s = body('M' + x + ' ' + y + 'V' + (y - h) + 'H' + (x + w) + 'V' + y + 'Z', PANEL) + body('M' + (x - 3) + ' ' + (y - h) + 'h' + (w + 6) + 'v-7h-' + (w + 6) + 'Z', PANEL);
    (win || []).forEach(function (p) { s += '<path d="' + arch(x + p[0], y - p[1], 9, 14) + '" fill="' + (p[2] ? '#e9c877' : DEEP) + '" stroke="' + GOLD + '" stroke-width="1.1"/>'; });
    return s + ln('M' + (x + w * .2) + ' ' + (y - h * .82) + 'h8m6 0h5M' + (x + w * .62) + ' ' + (y - h * .24) + 'h9m5 0h4', .8, .5); }
  function palm(x, y, s) { return at(x, y, s, ln('M0 0C3-20 1-44 5-66M4 0C6-20 5-44 8-66', 1.2) + ln('M6-66C-6-78-20-76-27-64M6-66C-2-84-14-92-26-88M6-66C6-84 12-94 22-97M6-66C18-80 32-78 38-66M6-66C18-70 28-62 31-50M6-66C-4-68-13-60-16-50', 1.4) + ln('M2-10h5M2-20h5M3-30h5M3-40h4M4-50h4', .8, .7)); }
  // The gradients live once, in a drawing that is never hidden: browsers drop a gradient whose drawing is hidden.
  var host = document.createElement('div'); host.innerHTML = '<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true">' + DEFS + '</svg>'; document.body.insertBefore(host, document.body.firstChild);
  function svg(w, h, inner, label, cls) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="' + (cls || '') + '" ' + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"') + '>' + inner + '</svg>'; }

  // ---- the seven moments ----
  var S = {};
  S.street = function () { return svg(390, 400,
    stars(7, 60, 390, 170) +
    ln('M0 176C50 150 92 170 130 156C190 134 240 160 300 142C340 132 370 144 390 138', 1, .55) +
    house(-20, 250, 84, 74, [[34, 40, 1], [58, 40]]) + house(318, 250, 96, 88, [[24, 52], [48, 52, 1]]) + palm(300, 250, 1.05) + palm(82, 250, .8) +
    glow(195, 224, 150) + rays(195, 226, 62, 116, 26, 1, .5, 180, 360) +
    house(112, 262, 166, 104, [[26, 58, 1], [140, 58, 1]]) +
    ln('M278 262l0-12h12v-13h12v-13h12v-13h10', 1.3) +
    '<path d="' + arch(195, 262, 50, 78) + '" fill="url(#door)" stroke="' + GOLD + '" stroke-width="2"/>' + ln(arch(195, 262, 60, 84).replace('Z', ''), 1.2) + glow(195, 232, 62) +
    // the crowd, back rows first
    person('woman', 146, 276, .42) + person('man', 160, 280, .44) + person('man', 233, 278, .45) + person('woman', 249, 282, .43) + person('child', 174, 282, .5) + person('man', 219, 284, .44) +
    person('woman', 126, 294, .52) + person('man', 144, 300, .55) + person('man', 166, 302, .54) + person('woman', 272, 296, .52) + person('man', 254, 304, .56) + person('woman', 232, 306, .54) +
    person('man', 302, 306, .6) + person('woman', 96, 308, .6) + person('child', 112, 312, .62) +
    // the one who is low down and close
    at(204, 312, .5, P.kneel(), false) +
    // carrying someone
    mat(96, 347, .8) + person('man', 58, 372, .72) + person('man', 134, 370, .72) +
    // at the back, watching
    person('man', 256, 362, .74) +
    // still on the road
    ln('M390 336C360 344 336 360 318 400M390 372C376 378 366 386 360 400', 1, .5) + person('sit', 344, 390, .62, true),
    'Evening in Capernaum. A house with light in its doorway, and a crowd outside it.'); };
  S.streetSpots = { back: [256, 322], low: [212, 283], carry: [96, 318], door: [195, 240], road: [340, 360] };

  function lamp(x, id) { return '<path d="' + arch(x, 236, 124, 196) + '" fill="' + DEEP + '" stroke="' + GOLD + '" stroke-width="1.6"/>' + ln(arch(x, 236, 134, 201).replace('Z', ''), .9, .6) +
    '<circle class="lglow" id="' + id + '-glow" cx="' + x + '" cy="138" r="92" fill="url(#glow)"/>' +
    g('translate(' + x + ' 150)', '<g class="flame" id="' + id + '-flame"><path d="M0 0C-11-8-10-22-3-32C-2-40 0-46 1-54C7-42 13-30 11-16C10-6 6-1 0 0Z" fill="#f3d891" stroke="#fff3cf" stroke-width="1.2"/><path d="M0-2C-5-7-4-15 0-22C4-15 6-8 0-2Z" fill="#fffaf0"/></g>') +
    at(x, 200, 1, body('M-44-22C-40-38-20-44 2-44C10-44 14-48 20-50C24-50 24-46 21-42C32-36 38-28 38-22C36-8 18 0-4 0C-26 0-42-8-44-22Z') + body('M-10-46C-10-52 10-52 10-46C10-42-10-42-10-46Z', DEEP) + ln('M-40-22C-24-14 14-14 35-22M-28-9C-14-4 8-4 20-9', 1, .8) + ln('M-43-24C-56-30-58-14-42-14', 1.6) + body('M-14 0h22l5 9h-32Z')) +
    ln('M' + (x - 62) + ' 210h124', 1.6); }
  S.lamps = function () { return svg(390, 250, lamp(104, 'l1') + lamp(286, 'l2') + ln('M0 60h26M182 40h28M366 78h24M0 120h20M370 150h20M188 100h16M0 190h24M184 180h20', .8, .35), 'Two clay lamps, each in its own small arch in the wall'); };

  S.sea = function (n) { var sun = 158 + n * 7; return svg(390, 300,
    stars(23, Math.max(8, 46 - n * 5), 390, 130) + glow(262, sun, 120 + n * 4) + '<circle cx="262" cy="' + sun + '" r="26" fill="#f3d891" opacity=".9"/>' + rays(262, sun, 34, 60, 22, 1, .7, 180, 360) +
    '<path d="M0 190H390V300H0Z" fill="' + NAVY + '"/>' + ln('M0 190H390', 1.5) +
    ln('M214 200h96M226 208h70M196 216h40M250 217h64M236 226h50M206 236h30M262 238h44M240 250h40', 1.3, .85) +
    ln('M20 206c8-5 14 5 22 0s14 5 22 0M320 214c8-5 14 5 22 0s14 5 22 0M120 224c8-5 14 5 22 0s14 5 22 0M330 246c8-5 14 5 22 0M150 252c8-5 14 5 22 0s14 5 22 0M300 268c8-5 14 5 22 0s14 5 22 0', 1, .55) +
    (n >= 7 ? '<g class="cloud">' + body('M300 176C292 176 288 168 294 163C292 155 300 152 303 157C303 146 311 145 313 154C314 142 323 143 323 154C326 146 334 149 332 158C339 156 342 163 337 168C338 174 334 176 328 176Z', '#24395f', 1.8) + ln('M303 160v7M313 157v9M323 157v9M331 162v6', 1, .8) + '</g>' : '') +
    body('M-4 300V236C20 232 34 240 58 238C84 236 96 250 112 262C124 272 130 288 134 300Z') + ln('M10 252c14-3 26 3 40 1M30 268c16-3 30 5 46 5M60 284c14 0 26 4 40 6M4 282c10-2 18 2 28 2', .9, .6) +
    person('man', 64, 244, .74),
    'A person on a headland, looking out to sea'); };

  S.night = function () { return svg(390, 250, '<g id="nstars">' + stars(41, 110, 390, 200) + '</g>' +
    '<g id="namestar"></g>' + house(-10, 250, 90, 34, [[30, 12]]) + house(250, 250, 70, 28, [[36, 9]]) + house(316, 250, 90, 46, [[30, 22, 1]]) + house(92, 250, 60, 22) + palm(236, 250, .62) + ln('M80 250H390', 1.2), 'A sky full of stars above the roofs of the town'); };

  S.bed = function () { return svg(390, 210, glow(300, 92, 120, .9) + ln('M0 190H390', 1.4) +
    body('M70 190v-34h206v34h-10v-14h-186v14Z') + body('M84 156C82 140 92 134 112 138C150 132 200 130 250 144C262 146 268 150 268 156Z') + ln('M130 137c4 6 4 12 2 18M164 134c4 7 4 14 2 21M200 136c4 6 4 12 2 19M232 141c3 5 3 9 2 14', .9, .8) +
    body('M78 142C78 132 88 126 97 129C105 132 107 141 101 147C95 153 80 152 78 142Z') + body('M66 156C66 148 76 146 104 150V156Z') +
    // the one who prays: sitting beside, one hand on the shoulder
    body('M182 200C178 176 178 148 184 124C189 110 203 104 215 110C226 116 232 134 234 156C236 174 238 188 238 200Z') + body('M190 122C172 122 150 128 132 136C128 138 129 143 133 143C152 142 174 140 194 138Z') + ln('M190 196c-2-20 2-36 0-52M204 198c0-24 4-40 0-58M222 196c0-16-2-28-6-38M184 126c10 10 30 18 48 22', .9, .8) +
    body('M194 96C194 85 202 79 211 81C220 83 223 92 220 100C217 108 209 111 203 109C197 107 194 102 194 96Z') + ln('M197 99c0-7 4-12 10-15M202 104c0-8 4-13 11-17', .8, .8) +
    at(312, 130, .62, body('M-44-22C-40-38-20-44 2-44C10-44 14-48 20-50C24-50 24-46 21-42C32-36 38-28 38-22C36-8 18 0-4 0C-26 0-42-8-44-22Z') + ln('M-40-22C-24-14 14-14 35-22', 1, .8)) +
    '<path class="flick" d="M325 100C319 95 320 87 324 81C326 76 327 74 327 70C331 77 335 84 333 92C332 97 329 100 325 100Z" fill="#f3d891" stroke="#fff3cf" stroke-width="1"/>' + body('M282 190v-60h64v60', PANEL) + ln('M290 146h48M290 160h48', .9, .5),
    'A bedside at night. One person lies in bed. Another sits close, with a hand on their shoulder.'); };

  S.waterStops = [[92, 176], [164, 196], [236, 206], [308, 196]];
  S.water = function (i) { var st = S.waterStops, s = svg(390, 270,
    stars(77, 40, 390, 70) + glow(330, 112, 130) + '<circle cx="330" cy="112" r="24" fill="#f3d891" opacity=".92"/>' + rays(330, 112, 31, 54, 20, 1, .7, 180, 360) +
    '<path d="M0 116H390V270H0Z" fill="' + NAVY + '"/>' + ln('M0 116H390', 1.4) +
    ln('M286 126h84M300 134h60M276 143h50M306 152h52M250 164h40', 1.2, .8) +
    ln('M150 134c8-5 14 5 22 0s14 5 22 0M210 152c8-5 14 5 22 0M14 142c8-5 14 5 22 0M130 236c8-5 14 5 22 0s14 5 22 0M250 246c8-5 14 5 22 0s14 5 22 0M340 232c8-5 14 5 22 0M20 252c8-5 14 5 22 0s14 5 22 0', 1, .55) +
    // the boat
    ln('M58 178V74', 2.4) + body('M62 78C92 96 104 126 100 158L62 160Z') + ln('M62 100c14 4 26 12 34 22M62 124c14 2 26 8 36 16M62 146c14 0 26 2 38 6', .9, .7) + body('M54 86C40 104 32 132 30 156L54 158Z') +
    body('M8 170C40 180 90 180 126 164C124 190 108 208 84 210H40C22 206 12 190 8 170Z') + ln('M14 184c30 8 74 8 106-6M22 196c26 6 62 6 90-4', 1, .8) +
    st.map(function (p, k) { return k === 0 ? '' : '<ellipse class="stop" cx="' + p[0] + '" cy="' + p[1] + '" rx="24" ry="6" fill="' + (k <= i ? '#d6b668' : 'none') + '" fill-opacity=".35" stroke="' + GOLD + '" stroke-width="1.2" stroke-dasharray="' + (k <= i ? '0' : '3 4') + '"/>'; }).join('') +
    (i >= 2 ? person('woman', 352, 204, .84, true) : person('woman', 360, 204, .84, true)) +
    '<g class="mover" style="transform:translate(' + st[i][0] + 'px,' + st[i][1] + 'px)">' + glow(0, -30, 46, .8) + at(0, 0, .78, P.walk()) + '</g>',
    'A boat on the water at dawn, with places of light to step on, and a woman standing at the far side'); return s; };

  S.doorway = function () { return svg(390, 420, stars(11, 40, 390, 110) + glow(195, 250, 230) + rays(195, 230, 128, 196, 44, 1, .6, 150, 390) +
    body('M30 420V74H360V420') + body('M22 74h346v-14H22Z') + ln('M52 110h26m8 0h14M300 104h20m8 0h16M46 180h18M322 210h22M44 270h26M328 300h16M50 350h16M326 360h20', .9, .5) +
    '<path d="' + arch(195, 420, 168, 290) + '" fill="url(#door)" stroke="' + GOLD + '" stroke-width="2.6"/>' + ln(arch(195, 420, 186, 300).replace('Z', ''), 1.4) + ln(arch(195, 420, 204, 310).replace('Z', ''), 1, .7) +
    glow(195, 290, 170) + person('man', 70, 424, 1.7) + person('woman', 326, 424, 1.66) + person('child', 118, 424, 1.5),
    'The open doorway, full of light'); };

  // ---- the eight people. Each picture is 360 by 360. ----
  function frame(inner) { return '<path d="' + arch(180, 352, 320, 344) + '" fill="' + DEEP + '"/>' + '<g clip-path="url(#fr)">' + inner + '</g>' + ln(arch(180, 352, 320, 344), 2.2) + ln(arch(180, 346, 306, 331), 1, .7); }
  var ground = ln('M10 312C80 306 140 316 200 310C260 304 310 314 350 308', 1.2);
  function hand(x, y, s, flip) { // an open hand and sleeve, coming down from the upper right
    return at(x, y, s, body('M86-70C62-58 44-40 34-22L54-6C66-22 84-34 108-42Z') + ln('M84-60C68-50 56-36 48-20M96-56C80-46 68-34 58-20', .9, .7) +
      body('M36-20C26-16 14-8 4 4C1 8 4 12 8 10C4 16-2 22-4 28C-5 32-1 34 2 31C2 36 0 40 1 44C2 47 6 46 7 43C8 45 10 46 12 44C15 38 18 32 20 26C22 30 24 34 28 34C31 33 31 30 30 26C30 18 36 8 50-6Z') + ln('M8 10C12 6 16 4 20 2M2 31C6 24 10 18 14 14M7 43C10 34 14 26 18 20', .9, .8), flip); }
  var R = {
    willing: function () { return glow(196, 150, 150) + stars(5, 24, 360, 150) + ln('M10 262C70 240 110 252 150 244C220 230 290 246 350 236', 1, .5) + rays(204, 140, 40, 82, 24, 1, .5) + hand(196, 124, 1.25) + person('kneel', 134, 312, 1.75) + ground + body('M286 312C284 270 292 236 306 226C318 232 324 270 324 312Z') + ln('M296 300c2-18 0-34 6-54M312 304c0-20 2-34-2-48', .9, .6) + ln('M40 312c6-8 16-8 22 0M60 312c4-6 12-6 16 0', 1.1); },
    both: function () { return glow(150, 150, 150) + stars(9, 22, 360, 130) + rays(66, 96, 26, 60, 20, 1, .55) + '<circle cx="66" cy="96" r="18" fill="#f3d891" opacity=".9"/>' + ln('M10 250C80 220 130 246 190 232C250 218 300 240 350 226', 1, .5) + person('man', 178, 314, 2.05) + person('child', 236, 314, 1.85) + body('M206 178C228 184 246 196 256 214C258 220 252 224 247 220C236 208 220 202 202 200Z') + ln('M210 186c14 4 28 12 38 24', .9, .8) + ground + palm(306, 310, 1.25); },
    touch: function () { return glow(214, 214, 140) + ln('M186 8C182 90 170 190 158 288', 1.8) + body('M186 0C180 100 170 200 154 286C196 300 262 300 312 284C304 190 300 90 300 0Z') + ln('M206 6C200 100 192 200 184 288M228 4C226 100 222 200 218 292M252 4C254 100 254 200 256 290M278 4C282 100 286 190 290 284', 1.1, .75) + ln('M155 276C196 290 262 290 311 274', 1.3) + ln('M158 287l-2 16M166 289l-1 16M174 291l-1 16M182 292l0 16M202 295l0 15M222 296l0 15M242 296l1 15M262 295l1 15M282 292l2 15M300 288l3 15', 1.3) +
      ln('M196 306c4 8 18 10 26 4M240 308c6 8 20 8 26 0', 1.4) + rays(150, 288, 16, 40, 14, 1.1, .9, 110, 290) + at(84, 314, 1.6, P.kneel('low')) + ground; },
    carry: function () { return glow(180, 268, 170) + stars(13, 26, 360, 90) + body('M-6 150H120L136 162H-6Z') + body('M366 150H240L224 162H366Z') + ln('M-6 162V352M366 162V352', 1) + ln('M10 176h24M20 200h20M316 180h26M322 214h18M12 250h20M330 260h18', .9, .5) + rays(180, 300, 66, 122, 18, 1, .45, 200, 340) +
      person('kneel', 84, 150, 1.02, false, { arm: 'low' }) + person('kneel', 276, 150, 1.02, true, { arm: 'low' }) + person('man', 40, 150, .96) + person('man', 320, 150, .96) +
      ln('M118 122C122 170 118 210 116 240M242 122C238 170 242 210 244 240M124 122C132 170 134 206 136 236M236 122C228 170 226 206 224 236', 1.3) + mat(180, 246, 1.55) +
      person('woman', 70, 372, 1.0) + person('man', 112, 380, 1.02) + person('man', 292, 374, 1.02) + person('woman', 250, 382, 1.0); },
    evennow: function () { return glow(262, 226, 150) + stars(3, 20, 360, 110) + ln('M10 236C80 206 130 226 170 214', 1, .5) + body('M190 316C186 220 200 160 262 146C322 156 352 220 350 316Z') + ln('M206 250c10-3 16 2 26 0M212 210c10-3 14 1 22-1M318 240c8-2 12 1 20 0M310 196c8-2 12 1 18 0', 1, .6) + '<path d="' + arch(268, 314, 76, 112) + '" fill="url(#door)" stroke="' + GOLD + '" stroke-width="2"/>' + glow(268, 262, 80) + '<circle cx="208" cy="284" r="33" fill="' + PANEL + '" stroke="' + GOLD + '" stroke-width="1.8"/>' + ln('M188 268c10-8 26-8 36 0M184 288c4 14 16 20 28 18', 1, .7) + person('woman', 108, 318, 1.95) + ground; },
    word: function () { return glow(180, 120, 130) + stars(17, 40, 360, 180) + ln('M10 250C70 226 130 244 180 230C240 216 300 236 350 224', 1, .5) + house(268, 296, 70, 48, [[36, 22, 1]]) + ln('M144 176C190 130 254 150 300 252', 1.4) + ln('M156 172C200 140 250 160 290 250', .9, .6) + '<circle cx="222" cy="150" r="4" fill="#fff3cf"/><circle cx="262" cy="180" r="3" fill="#fff3cf"/><circle cx="288" cy="222" r="2.5" fill="#fff3cf"/>' + glow(304, 262, 44) +
      person('man', 112, 316, 2.05) + body('M94 116C93 98 101 90 112 90C124 90 131 98 130 116C124 124 100 124 94 116Z') + body('M106 92C102 78 106 66 112 62C119 66 122 78 118 92Z') + ln('M110 90c-2-9 0-17 2-24M114 90c2-9 1-17 0-24M95 112c12 6 24 6 34 0', .9, .8) + ln('M62 316V96M62 96l-5-14l5-12l5 12Z', 1.8) + ground; },
    sent: function () { return stars(29, 34, 360, 120) + body('M-6 352V96H112V352') + body('M-10 96h126v-10h-126Z') + body('M366 352V70H214V352') + body('M210 70h160v-10h-160Z') + '<path d="' + arch(290, 316, 78, 150) + '" fill="' + DEEP + '" stroke="' + GOLD + '" stroke-width="2"/>' + ln(arch(290, 316, 90, 157).replace('Z', ''), 1.1, .7) + ln('M264 316V196M282 316V176M300 316V176M318 316V198M252 240h76M252 290h76', 1, .7) + '<circle cx="320" cy="262" r="3.5" fill="#f3d891"/>' + ln('M112 316C140 300 180 298 214 306M112 352C150 330 190 326 214 330', 1, .5) + ln('M14 130h26M60 170h22M20 230h20M330 110h20M230 130h18M340 340h16', .9, .5) +
      glow(226, 196, 92) + person('walk', 174, 322, 1.95) + body('M184 184C200 186 214 192 224 202C227 206 222 211 217 208C206 202 194 200 182 200Z') + at(228, 200, .38, body('M-44-22C-40-38-20-44 2-44C10-44 14-48 20-50C24-50 24-46 21-42C32-36 38-28 38-22C36-8 18 0-4 0C-26 0-42-8-44-22Z', PANEL, 2.6)) + '<path class="flick" d="M236 180C230 175 231 167 235 161C237 156 238 154 238 150C242 157 246 164 244 172C243 177 240 180 236 180Z" fill="#f3d891" stroke="#fff3cf" stroke-width="1"/>' + ln('M112 316C180 308 260 320 350 314', 1.2); },
    gate: function () { return glow(196, 156, 170) + rays(196, 150, 112, 160, 34, 1, .5, 180, 360) + '<path d="' + arch(196, 316, 200, 262) + '" fill="none" stroke="' + GOLD + '" stroke-width="2"/>' + ln(arch(196, 316, 220, 272).replace('Z', ''), 1.2) + ln(arch(196, 316, 180, 252).replace('Z', ''), 1, .7) + ln('M106 100v216M286 100v216M100 176h12M280 176h12', 1, .6) +
      person('man', 146, 314, 1.95) + at(250, 316, 1.7, body('M-22 0C-24-14-20-22-10-24C-14-36-12-50-4-58C2-64 12-62 16-55C21-45 20-30 16-20C24-16 26-6 24 0Z') + ln('M-8-24C-2-20 6-20 14-20M-8-40C-2-36 6-36 12-40', .9, .8) + body('M-1-72C-2-81 4-86 10-85C17-84 20-78 18-71C16-64 11-62 6-63C1-64-1-67-1-72Z') + ln('M2-69C2-75 5-80 10-83', .8, .8), true) +
      body('M170 196C186 200 200 206 212 216C216 220 212 226 207 224C194 218 182 214 166 214Z') + body('M244 236C234 232 224 226 214 216C210 213 206 218 208 222C216 234 228 246 240 252Z') + rays(211, 220, 14, 32, 14, 1.2, .9, 200, 340) + ground; }
  };
  function result(k) { return frame(R[k]()); }
  return { scenes: S, result: function (k, label) { return svg(360, 360, result(k), label, 'plate'); }, resultInner: result, DEFS: DEFS, keys: Object.keys(R), glow: glow, person: person };
})();
