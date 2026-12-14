// Twin Lanterns — five hand-drawn canvas scenes.
// Each scene is painted twice: once plain (left) and once with a set of
// difference ids switched on (right). A difference is therefore never a
// pasted-over patch; the right picture is genuinely re-drawn without /
// with / recoloured, so edges and shading stay consistent.
export const PW = 580, PH = 500;

const TAU = Math.PI * 2;
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); }
function ell(c, x, y, rx, ry, fill, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill(); }
function rr(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, col, w = 3) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function grad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function cloud(c, x, y, s, col = 'rgba(255,255,255,.92)') {
  ell(c, x, y, 42 * s, 17 * s, col); ell(c, x - 30 * s, y + 5 * s, 28 * s, 13 * s, col);
  ell(c, x + 32 * s, y + 5 * s, 30 * s, 14 * s, col); ell(c, x + 2 * s, y - 12 * s, 26 * s, 15 * s, col);
}
function bird(c, x, y, s, col = '#33415e') {
  c.beginPath(); c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = col; c.lineWidth = 2.6 * s; c.lineCap = 'round'; c.stroke();
}
function star(c, x, y, r, fill, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function heart(c, x, y, s, fill) {
  c.beginPath(); c.moveTo(x, y + 12 * s);
  c.bezierCurveTo(x - 18 * s, y - 2 * s, x - 10 * s, y - 16 * s, x, y - 6 * s);
  c.bezierCurveTo(x + 10 * s, y - 16 * s, x + 18 * s, y - 2 * s, x, y + 12 * s);
  c.fillStyle = fill; c.fill();
}
function lantern(c, x, y, s, col, glow = true) {
  if (glow) { const g = c.createRadialGradient(x, y, 2, x, y, 34 * s);
    g.addColorStop(0, 'rgba(255,214,120,.55)'); g.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = g; c.fillRect(x - 36 * s, y - 36 * s, 72 * s, 72 * s); }
  ell(c, x, y, 13 * s, 16 * s, col);
  c.strokeStyle = 'rgba(90,40,20,.45)'; c.lineWidth = 1.4;
  for (const dx of [-8, 0, 8]) { c.beginPath(); c.ellipse(x, y, Math.abs(dx) * s + 2, 16 * s, 0, 0, TAU); c.stroke(); }
  rr(c, x - 7 * s, y - 20 * s, 14 * s, 5 * s, 2, '#7a4a21');
  rr(c, x - 7 * s, y + 15 * s, 14 * s, 5 * s, 2, '#7a4a21');
  line(c, x, y + 20 * s, x, y + 30 * s, '#e8b64c', 2);
}
function pine(c, x, y, s, col = '#1e5c46', trunk = '#6b4423') {
  rr(c, x - 5 * s, y - 18 * s, 10 * s, 20 * s, 3, trunk);
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 10) * s, top = y - (58 + i * 34) * s;
    poly(c, [[x - w, y - (14 + i * 30) * s], [x + w, y - (14 + i * 30) * s], [x, top]], col);
  }
}
function flower(c, x, y, s, petal, centre = '#ffd166') {
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU - Math.PI / 2;
    ell(c, x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s, 6 * s, 4.4 * s, petal, a);
  }
  circ(c, x, y, 4 * s, centre);
}
function cat(c, x, y, s, col, tailUp = true) {
  ell(c, x, y, 30 * s, 17 * s, col);                       // body
  circ(c, x + 28 * s, y - 14 * s, 15 * s, col);            // head
  poly(c, [[x + 17 * s, y - 24 * s], [x + 21 * s, y - 38 * s], [x + 28 * s, y - 26 * s]], col);
  poly(c, [[x + 32 * s, y - 27 * s], [x + 40 * s, y - 38 * s], [x + 42 * s, y - 22 * s]], col);
  c.beginPath();                                            // tail
  if (tailUp) { c.moveTo(x - 28 * s, y - 4 * s); c.quadraticCurveTo(x - 46 * s, y - 26 * s, x - 38 * s, y - 44 * s); }
  else { c.moveTo(x - 28 * s, y + 6 * s); c.quadraticCurveTo(x - 48 * s, y + 14 * s, x - 54 * s, y + 2 * s); }
  c.strokeStyle = col; c.lineWidth = 7 * s; c.lineCap = 'round'; c.stroke();
  circ(c, x + 33 * s, y - 16 * s, 2.2 * s, '#20242e');     // eye
  ell(c, x - 14 * s, y + 16 * s, 10 * s, 5 * s, col);
  ell(c, x + 18 * s, y + 16 * s, 10 * s, 5 * s, col);
}
function waves(c, y, col, n = 9, amp = 5) {
  c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = 24 + i * 62 + ((i * 37) % 23);
    c.beginPath(); c.arc(x, y + (i % 3) * 16, 15, Math.PI * 1.08, Math.PI * 1.72); c.stroke();
    c.beginPath(); c.arc(x + 26, y + (i % 3) * 16, 15, Math.PI * 1.08, Math.PI * 1.72); c.stroke();
  }
  void amp;
}

/* ---------------- Level 1 · Harbor Dawn ---------------- */
function harbor(c, D, t) {
  c.fillStyle = grad(c, 0, 320, [[0, '#7ec8e3'], [.55, '#cdeffd'], [1, '#ffe3b3']]);
  c.fillRect(0, 0, PW, 330);
  // sun (diff: smaller, pink, no rays)
  const sx = 472, sy = 88;
  if (!D.has('sun')) {
    c.strokeStyle = 'rgba(255,190,80,.85)'; c.lineWidth = 5; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * .05;
      line(c, sx + Math.cos(a) * 44, sy + Math.sin(a) * 44, sx + Math.cos(a) * 58, sy + Math.sin(a) * 58, 'rgba(255,190,80,.85)', 5); }
    circ(c, sx, sy, 36, '#ffd166'); circ(c, sx, sy, 30, '#ffe29a');
  } else { circ(c, sx, sy, 25, '#ff9fb2'); circ(c, sx, sy, 19, '#ffc2d1'); }
  if (!D.has('cloud')) cloud(c, 168, 74, 1);
  cloud(c, 330, 52, .72); cloud(c, 88, 138, .6, 'rgba(255,255,255,.8)');
  bird(c, 262, 118, 1); bird(c, 306, 140, .75);
  if (!D.has('bird')) bird(c, 392, 128, .9);
  // distant hills + sea
  poly(c, [[0, 300], [130, 238], [270, 300]], '#8fb8a8');
  poly(c, [[210, 300], [380, 248], [540, 300]], '#7aa894');
  c.fillStyle = grad(c, 292, 500, [[0, '#3d9db8'], [1, '#16697f']]); c.fillRect(0, 292, PW, 208);
  ell(c, sx, 330, 46, 7, 'rgba(255,220,150,.5)');
  waves(c, 352, 'rgba(255,255,255,.55)');
  waves(c, 430, 'rgba(255,255,255,.35)', 8);
  // lighthouse on rocks (diff: stripe colour)
  poly(c, [[18, 430], [58, 372], [128, 372], [162, 430]], '#5d6b7a');
  poly(c, [[40, 430], [78, 392], [120, 430]], '#6e7f8f');
  const stripe = D.has('lighthouse') ? '#2a9d8f' : '#e4572e';
  poly(c, [[72, 378], [80, 238], [104, 238], [112, 378]], '#f7f3e8');
  poly(c, [[76, 330], [108, 330], [110, 358], [74, 358]], stripe);
  poly(c, [[79, 272], [105, 272], [106, 298], [78, 298]], stripe);
  rr(c, 74, 222, 36, 18, 3, '#33415e'); circ(c, 92, 231, 7, '#ffe29a');
  poly(c, [[68, 224], [116, 224], [92, 198]], '#33415e');
  rr(c, 86, 342, 12, 22, 5, '#33415e');
  // big sailboat (diff: sail colour)
  const bx = 318, by = 356;
  line(c, bx, by - 96, bx, by + 6, '#6b4423', 5);
  poly(c, [[bx + 6, by - 92], [bx + 6, by - 8], [bx + 62, by - 8]], D.has('sail') ? '#7b5ea7' : '#f4f1de');
  poly(c, [[bx - 6, by - 80], [bx - 6, by - 8], [bx - 46, by - 8]], '#e4572e');
  poly(c, [[bx - 58, by], [bx + 72, by], [bx + 48, by + 26], [bx - 36, by + 26]], '#8a5a33');
  rr(c, bx - 58, by - 4, 130, 8, 3, '#6b4423');
  if (D.has('flag')) poly(c, [[bx, by - 98], [bx + 26, by - 90], [bx, by - 82]], '#ffd166');
  // small boat
  poly(c, [[452, 408], [516, 408], [500, 428], [466, 428]], '#2a9d8f');
  line(c, 484, 408, 484, 362, '#6b4423', 4);
  poly(c, [[488, 366], [488, 404], [512, 404]], '#f4f1de');
  // buoy (diff: colour)
  circ(c, 428, 452, 13, D.has('buoy') ? '#ffd166' : '#e4572e');
  rr(c, 416, 446, 24, 7, 3, '#f7f3e8'); circ(c, 428, 436, 5, '#33415e');
  // pier foreground
  c.fillStyle = '#7a5230'; c.fillRect(0, 452, PW, 48);
  c.fillStyle = '#8a5f38'; c.fillRect(0, 452, PW, 10);
  for (let x = 8; x < PW; x += 46) line(c, x, 454, x, 498, 'rgba(70,42,18,.5)', 3);
  for (const x of [36, 210, 392, 540]) rr(c, x, 428, 12, 34, 3, '#5d3d20');
  // crates (diff: painted symbol)
  rr(c, 150, 404, 52, 48, 4, '#b07d4f'); rr(c, 150, 404, 52, 10, 4, '#96683e');
  line(c, 150, 404, 202, 452, 'rgba(90,58,28,.55)', 4); line(c, 202, 404, 150, 452, 'rgba(90,58,28,.55)', 4);
  if (D.has('crate')) heart(c, 176, 430, 1, '#e4572e'); else star(c, 176, 428, 13, '#ffd166');
  rr(c, 204, 420, 40, 32, 4, '#a06a3c'); circ(c, 224, 436, 8, '#7ec8e3');
  // lantern post (diff: lantern missing)
  line(c, 528, 452, 528, 382, '#33415e', 6); line(c, 528, 386, 500, 386, '#33415e', 5);
  if (!D.has('lantern')) lantern(c, 496, 408, .95, '#ffb703');
  cat(c, 268, 438, .8, '#33415e');
  // bunting
  c.beginPath(); c.moveTo(120, 300); c.quadraticCurveTo(220, 336, 318, 306);
  c.strokeStyle = 'rgba(51,65,94,.6)'; c.lineWidth = 2; c.stroke();
  const bunt = ['#e4572e', '#ffd166', '#2a9d8f', '#7b5ea7', '#ff9fb2'];
  for (let i = 0; i < 7; i++) { const x = 140 + i * 26, y = 310 + Math.sin(i / 6 * Math.PI) * 14;
    poly(c, [[x, y], [x + 16, y + 2], [x + 8, y + 18]], bunt[i % 5]); }
}

/* ---------------- Level 2 · Night Market ---------------- */
function market(c, D, t) {
  c.fillStyle = grad(c, 0, 500, [[0, '#1d2440'], [.6, '#2c3560'], [1, '#3d3468']]);
  c.fillRect(0, 0, PW, PH);
  for (let i = 0; i < 46; i++) { const x = (i * 137) % PW, y = (i * 61) % 210;
    circ(c, x, y, i % 5 ? 1.6 : 2.6, `rgba(255,244,200,${.45 + (i % 4) * .14})`); }
  // moon (diff: full vs crescent)
  if (D.has('moon')) { circ(c, 498, 72, 30, '#f6ead2'); circ(c, 488, 62, 6, '#e3d3ae'); circ(c, 508, 84, 4.5, '#e3d3ae'); }
  else { circ(c, 498, 72, 30, '#f6ead2'); circ(c, 514, 62, 26, '#232a4a'); }
  // rooftops
  poly(c, [[0, 210], [90, 150], [190, 210]], '#252c4e'); poly(c, [[330, 205], [450, 138], [580, 205]], '#252c4e');
  for (const [x, y] of [[60, 196], [118, 184], [408, 190], [478, 176]]) rr(c, x, y, 16, 20, 2, '#ffd166');
  // lantern strings (diff: one lantern colour; diff: extra star lantern)
  const cols = ['#ff6b6b', '#ffb703', '#2ec4b6', '#ff9fb2', '#ffd166'];
  for (let row = 0; row < 2; row++) {
    const y0 = 96 + row * 62;
    c.beginPath(); c.moveTo(-6, y0); c.quadraticCurveTo(PW / 2, y0 + 52, PW + 6, y0 - 8);
    c.strokeStyle = 'rgba(10,12,26,.8)'; c.lineWidth = 2.4; c.stroke();
    for (let i = 0; i < 7; i++) {
      const x = 44 + i * 82, y = y0 + Math.sin(i / 6 * Math.PI) * 26 + 18;
      let col = cols[(i + row * 2) % 5];
      if (row === 0 && i === 2 && D.has('lanterncol')) col = '#4cc9f0';
      lantern(c, x, y, .92, col);
    }
  }
  if (D.has('starlamp')) star(c, 366, 196, 17, '#ffd166');
  // ground
  c.fillStyle = '#4a3f63'; c.fillRect(0, 418, PW, 82);
  c.fillStyle = '#574a73'; c.fillRect(0, 418, PW, 8);
  for (let i = 0; i < 12; i++) ell(c, 26 + i * 48, 452 + (i % 2) * 24, 20, 6, 'rgba(255,255,255,.07)');
  // left stall (diff: awning pattern)
  rr(c, 42, 300, 176, 122, 6, '#6d4c41'); rr(c, 56, 330, 148, 66, 4, '#54382e');
  for (let i = 0; i < 6; i++) {
    const col = D.has('awning') ? (i % 2 ? '#2ec4b6' : '#f4f1de') : (i % 2 ? '#e4572e' : '#f4f1de');
    poly(c, [[30 + i * 34, 302], [64 + i * 34, 302], [56 + i * 34, 262], [40 + i * 34, 262]], col);
  }
  // fruit piles (diff: oranges -> plums)
  for (let pile = 0; pile < 3; pile++) {
    const px = 82 + pile * 52;
    poly(c, [[px - 24, 396], [px + 24, 396], [px + 16, 414], [px - 16, 414]], '#8a5a33');
    const fruit = pile === 1 && D.has('fruit') ? '#7b5ea7' : ['#ff8c42', '#ffb703', '#e4572e'][pile];
    for (const [dx, dy] of [[-13, 388], [0, 384], [13, 388], [-6, 374], [7, 374], [0, 363]])
      circ(c, px + dx, dy, 9, fruit);
  }
  // sign (diff: symbol)
  rr(c, 66, 206, 74, 44, 8, '#f4f1de'); rr(c, 66, 206, 74, 44, 8, 'rgba(0,0,0,0)');
  c.strokeStyle = '#b07d4f'; c.lineWidth = 4; c.beginPath(); c.roundRect(66, 206, 74, 44, 8); c.stroke();
  if (D.has('sign')) heart(c, 103, 230, 1.15, '#e4572e'); else star(c, 103, 228, 15, '#ffb703');
  // right stall with jars (diff: jar pattern)
  rr(c, 372, 306, 168, 116, 6, '#5d4037');
  for (let i = 0; i < 5; i++) poly(c, [[360 + i * 38, 308], [398 + i * 38, 308], [390 + i * 38, 268], [370 + i * 38, 268]],
    i % 2 ? '#7b5ea7' : '#f4f1de');
  rr(c, 384, 356, 144, 10, 3, '#8a5a33'); rr(c, 384, 398, 144, 10, 3, '#8a5a33');
  const jarCols = ['#2ec4b6', '#ff9fb2', '#ffd166', '#4cc9f0'];
  for (let i = 0; i < 4; i++) {
    const jx = 404 + i * 36;
    rr(c, jx - 13, 322, 26, 34, 8, jarCols[i]); rr(c, jx - 9, 315, 18, 9, 3, '#6b4423');
    if (i === 1) { if (D.has('jar')) star(c, jx, 339, 8, '#fff3d6'); else circ(c, jx, 339, 7, '#fff3d6'); }
  }
  for (let i = 0; i < 4; i++) { const jx = 404 + i * 36;
    rr(c, jx - 11, 368, 22, 30, 7, jarCols[(i + 2) % 4]); rr(c, jx - 8, 362, 16, 8, 3, '#6b4423'); }
  // centre table + teapot, cat (diff: cat colour)
  rr(c, 238, 392, 108, 12, 4, '#8a5a33'); rr(c, 250, 404, 10, 34, 3, '#6b4423'); rr(c, 324, 404, 10, 34, 3, '#6b4423');
  ell(c, 292, 376, 26, 18, '#2ec4b6'); circ(c, 292, 356, 7, '#2ec4b6');
  poly(c, [[266, 372], [244, 360], [264, 386]], '#25a99b');
  c.beginPath(); c.arc(320, 374, 13, -1.1, 1.1); c.strokeStyle = '#25a99b'; c.lineWidth = 6; c.stroke();
  circ(c, 256, 388, 8, '#f4f1de'); circ(c, 330, 388, 8, '#f4f1de');
  cat(c, 452, 452, .95, D.has('cat') ? '#f2f2f2' : '#2b2f3a');
  lantern(c, 292, 300, 1.05, '#ffb703');
  line(c, 292, 268, 292, 282, '#141830', 3);
  void t;
}

/* ---------------- Level 3 · Forest Cottage ---------------- */
function forest(c, D) {
  c.fillStyle = grad(c, 0, 500, [[0, '#a8dadc'], [.55, '#d8f3dc'], [1, '#b7e4c7']]);
  c.fillRect(0, 0, PW, PH);
  circ(c, 84, 76, 30, '#ffd166'); circ(c, 84, 76, 24, '#ffe29a');
  cloud(c, 300, 66, .9); cloud(c, 492, 108, .66);
  bird(c, 408, 74, .85, '#2d6a4f'); bird(c, 448, 96, .65, '#2d6a4f');
  // back pines
  for (const [x, s] of [[36, 1.15], [112, .9], [486, 1.05], [548, .85], [430, .7]])
    pine(c, x, 330, s, '#2d6a4f');
  c.fillStyle = '#74c69d'; c.fillRect(0, 322, PW, 178);
  ell(c, 290, 500, 380, 90, '#95d5b2');
  // path
  poly(c, [[252, 500], [300, 500], [288, 398], [268, 398]], '#e9d8a6');
  for (let i = 0; i < 4; i++) ell(c, 276 + (i % 2) * 8, 486 - i * 24, 15 - i * 2, 6, '#d9c48f');
  // cottage (diff: roof colour; diff: window shape)
  rr(c, 196, 300, 168, 104, 6, '#f4f1de');
  poly(c, [[182, 306], [378, 306], [330, 238], [230, 238]], D.has('roof') ? '#2a9d8f' : '#bc4749');
  rr(c, 322, 246, 24, 44, 3, '#9c6644');
  if (!D.has('smoke')) { circ(c, 340, 232, 9, 'rgba(255,255,255,.85)'); circ(c, 352, 214, 12, 'rgba(255,255,255,.75)');
    circ(c, 368, 194, 15, 'rgba(255,255,255,.6)'); }
  rr(c, 262, 336, 38, 68, 14, '#7f5539'); circ(c, 292, 372, 4, '#ffd166');
  for (const wx of [216, 322]) {
    if (wx === 322 && D.has('window')) { circ(c, wx + 13, 342, 16, '#ffe29a');
      c.strokeStyle = '#7f5539'; c.lineWidth = 4; c.beginPath(); c.arc(wx + 13, 342, 16, 0, TAU); c.stroke();
      line(c, wx - 3, 342, wx + 29, 342, '#7f5539', 3); line(c, wx + 13, 326, wx + 13, 358, '#7f5539', 3); }
    else { rr(c, wx, 326, 28, 32, 4, '#ffe29a'); c.strokeStyle = '#7f5539'; c.lineWidth = 4;
      c.beginPath(); c.roundRect(wx, 326, 28, 32, 4); c.stroke();
      line(c, wx + 14, 326, wx + 14, 358, '#7f5539', 3); }
    rr(c, wx - 3, 358, 34, 9, 3, '#bc4749');
    flower(c, wx + 4, 354, .55, '#ff9fb2'); flower(c, wx + 16, 352, .55, '#ffd166'); flower(c, wx + 27, 354, .55, '#c77dff');
  }
  // big tree with owl + swing (diff: owl missing; diff: swing seat)
  rr(c, 96, 300, 20, 130, 8, '#7f5539');
  for (const [x, y, r] of [[106, 238, 62], [62, 276, 44], [152, 276, 46], [106, 196, 42]])
    circ(c, x, y, r, '#40916c');
  for (const [x, y, r] of [[84, 224, 30], [132, 252, 28], [106, 282, 26]]) circ(c, x, y, r, '#52b788');
  for (const [x, y] of [[70, 250], [128, 214], [150, 282], [92, 292]]) circ(c, x, y, 7, '#e4572e');
  if (!D.has('owl')) {
    ell(c, 150, 238, 15, 19, '#9c6644'); circ(c, 144, 232, 6.5, '#fff'); circ(c, 156, 232, 6.5, '#fff');
    circ(c, 144, 232, 3, '#20242e'); circ(c, 156, 232, 3, '#20242e');
    poly(c, [[146, 240], [154, 240], [150, 247]], '#ffb703');
    ell(c, 150, 250, 9, 10, '#e9d8a6');
  }
  line(c, 150, 300, 150, 368, '#7f5539', 3); line(c, 186, 292, 186, 368, '#7f5539', 3);
  if (D.has('swing')) rr(c, 140, 368, 56, 12, 5, '#e4572e'); else rr(c, 140, 368, 56, 9, 4, '#b07d4f');
  // fence + mushrooms (diff: mushroom count) + flowers (diff: colour)
  for (let x = 396; x < 566; x += 34) { rr(c, x, 392, 9, 44, 3, '#b07d4f'); poly(c, [[x, 392], [x + 9, 392], [x + 4.5, 382]], '#b07d4f'); }
  rr(c, 392, 404, 178, 8, 3, '#96683e'); rr(c, 392, 424, 178, 8, 3, '#96683e');
  const shroom = (x, y, s) => { rr(c, x - 5 * s, y - 14 * s, 10 * s, 16 * s, 4, '#f4f1de');
    c.beginPath(); c.arc(x, y - 12 * s, 17 * s, Math.PI, 0); c.fillStyle = '#e4572e'; c.fill();
    circ(c, x - 7 * s, y - 20 * s, 3.4 * s, '#fff'); circ(c, x + 6 * s, y - 24 * s, 2.8 * s, '#fff'); };
  shroom(452, 470, 1.15); shroom(492, 478, .8);
  if (!D.has('shroom')) shroom(416, 480, .65);
  for (let i = 0; i < 14; i++) {
    const x = 26 + (i * 41) % 540, y = 448 + (i * 23) % 40;
    if (x > 240 && x < 316) continue;
    flower(c, x, y, .8, i === 5 && D.has('flower') ? '#4cc9f0' : ['#ff9fb2', '#ffd166', '#c77dff', '#ff8c42'][i % 4]);
  }
  // deer silhouette right (diff: antler / missing scarf)
  ell(c, 500, 344, 34, 20, '#b07d4f'); circ(c, 538, 318, 14, '#b07d4f');
  poly(c, [[528, 306], [522, 288], [534, 300]], '#b07d4f');
  poly(c, [[544, 305], [546, 286], [552, 301]], '#b07d4f');
  for (const dx of [-22, -10, 16, 26]) rr(c, 500 + dx - 3, 356, 7, 40, 3, '#96683e');
  circ(c, 543, 316, 2.6, '#20242e'); ell(c, 492, 338, 7, 5, '#f4f1de'); ell(c, 512, 350, 6, 4, '#f4f1de');
  if (!D.has('scarf')) { rr(c, 520, 328, 22, 9, 4, '#bc4749'); rr(c, 526, 334, 8, 20, 3, '#bc4749'); }
  cat(c, 356, 452, .75, '#e8e3d8');
}

/* ---------------- Level 4 · Snow Village ---------------- */
function snow(c, D) {
  c.fillStyle = grad(c, 0, 500, [[0, '#35507a'], [.55, '#7fb2d9'], [1, '#dceefb']]);
  c.fillRect(0, 0, PW, PH);
  for (let i = 0; i < 60; i++) circ(c, (i * 97) % PW, (i * 53) % 300, i % 4 ? 2 : 3.2, 'rgba(255,255,255,.85)');
  circ(c, 88, 74, 27, '#f6ead2'); circ(c, 100, 66, 23, '#3d5c86');
  cloud(c, 300, 70, .85, 'rgba(240,248,255,.9)'); cloud(c, 488, 122, .62, 'rgba(240,248,255,.85)');
  // hills
  ell(c, 90, 520, 330, 190, '#eef6fd'); ell(c, 520, 530, 340, 200, '#e2effa');
  c.fillStyle = '#f4fafe'; c.fillRect(0, 408, PW, 92);
  const house = (x, y, w, h, wall, roofCol, winDiff) => {
    rr(c, x, y, w, h, 5, wall);
    poly(c, [[x - 10, y + 4], [x + w + 10, y + 4], [x + w / 2, y - 46]], roofCol);
    poly(c, [[x - 10, y + 4], [x + w + 10, y + 4], [x + w / 2, y - 46]], 'rgba(255,255,255,.0)');
    c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + w / 2, y - 42); c.lineTo(x + w + 6, y);
    c.strokeStyle = '#ffffff'; c.lineWidth = 9; c.lineCap = 'round'; c.stroke();
    rr(c, x + w / 2 - 13, y + h - 48, 26, 48, 11, '#6b4423'); circ(c, x + w / 2 + 7, y + h - 24, 3, '#ffd166');
    for (const dx of [16, w - 40]) {
      rr(c, x + dx, y + 26, 24, 26, 4, winDiff && dx > 20 ? '#35507a' : '#ffd166');
      line(c, x + dx + 12, y + 26, x + dx + 12, y + 52, '#6b4423', 3);
    }
  };
  house(48, 300, 132, 116, '#a26769', '#6d3b47', false);
  house(396, 292, 140, 124, '#5e7a8a', D.has('roof') ? '#2a9d8f' : '#35507a', D.has('window'));
  house(226, 330, 118, 92, '#c9a86a', '#8a5a33', false);
  // string lights between houses (diff: bulb colour)
  c.beginPath(); c.moveTo(180, 316); c.quadraticCurveTo(288, 362, 396, 310);
  c.strokeStyle = 'rgba(30,40,60,.7)'; c.lineWidth = 2.4; c.stroke();
  const bulbCols = ['#ff6b6b', '#ffd166', '#2ec4b6', '#ff9fb2'];
  for (let i = 0; i < 9; i++) {
    const x = 196 + i * 23, y = 330 + Math.sin(i / 8 * Math.PI) * 18;
    circ(c, x, y, 6, i === 4 && D.has('bulb') ? '#4cc9f0' : bulbCols[i % 4]);
  }
  // pines with snow (diff: star on tree)
  pine(c, 206, 452, 1.25, '#1e5c46'); pine(c, 548, 448, 1.05, '#1e5c46'); pine(c, 28, 458, .9, '#256b52');
  for (const [x, y] of [[206, 392], [188, 420], [226, 424], [548, 398], [532, 424]])
    ell(c, x, y, 17, 6, 'rgba(255,255,255,.9)');
  if (D.has('star')) star(c, 206, 336, 14, '#ffd166');
  for (const [x, y, col] of [[190, 404, '#ff6b6b'], [222, 398, '#ffd166'], [204, 432, '#4cc9f0'], [548, 416, '#ff9fb2']])
    circ(c, x, y, 6, col);
  // snowman (diff: scarf colour; diff: carrot direction / buttons)
  circ(c, 330, 448, 34, '#ffffff'); circ(c, 330, 398, 24, '#ffffff'); circ(c, 330, 362, 17, '#ffffff');
  circ(c, 324, 358, 2.6, '#20242e'); circ(c, 336, 358, 2.6, '#20242e');
  poly(c, [[330, 364], [330, 370], D.has('carrot') ? [306, 368] : [354, 368]], '#ff8c42');
  rr(c, 312, 376, 36, 10, 5, D.has('scarf') ? '#2ec4b6' : '#e4572e');
  rr(c, 338, 384, 10, 26, 4, D.has('scarf') ? '#2ec4b6' : '#e4572e');
  line(c, 310, 402, 276, 378, '#6b4423', 5); line(c, 350, 402, 384, 384, '#6b4423', 5);
  circ(c, 330, 398, 3.4, '#20242e'); circ(c, 330, 414, 3.4, '#20242e');
  if (!D.has('button')) circ(c, 330, 444, 4, '#20242e');
  // sled + gifts (diff: gift ribbon)
  rr(c, 92, 452, 76, 10, 5, '#bc4749'); line(c, 96, 470, 172, 470, '#8a5a33', 5);
  line(c, 104, 462, 104, 470, '#8a5a33', 4); line(c, 156, 462, 156, 470, '#8a5a33', 4);
  rr(c, 108, 420, 34, 32, 4, '#2a9d8f');
  rr(c, 122, 420, 6, 32, 2, D.has('gift') ? '#ffd166' : '#e4572e');
  rr(c, 108, 432, 34, 6, 2, D.has('gift') ? '#ffd166' : '#e4572e');
  rr(c, 448, 440, 30, 28, 4, '#7b5ea7'); rr(c, 460, 440, 6, 28, 2, '#ffd166');
  lantern(c, 500, 452, .9, '#ffb703');
  // footprints
  for (let i = 0; i < 5; i++) ell(c, 250 + i * 22, 472 + (i % 2) * 10, 7, 4, 'rgba(140,175,205,.55)', .5);
}

/* ---------------- Level 5 · Underwater Garden ---------------- */
function sea(c, D, t) {
  c.fillStyle = grad(c, 0, 500, [[0, '#48cae4'], [.5, '#0096c7'], [1, '#023e8a']]);
  c.fillRect(0, 0, PW, PH);
  c.fillStyle = 'rgba(255,255,255,.13)';
  for (let i = 0; i < 4; i++) poly(c, [[70 + i * 130, 0], [120 + i * 130, 0], [70 + i * 130, 330], [10 + i * 130, 330]], 'rgba(255,255,255,.10)');
  // sand
  ell(c, 290, 545, 420, 110, '#f4e3b2'); ell(c, 90, 520, 200, 60, '#ecd49b');
  const fish = (x, y, s, col, flip = 1, stripe = null) => {
    ell(c, x, y, 26 * s, 14 * s, col);
    poly(c, [[x - 24 * s * flip, y], [x - 42 * s * flip, y - 14 * s], [x - 42 * s * flip, y + 14 * s]], col);
    if (stripe) { c.save(); c.beginPath(); c.ellipse(x, y, 26 * s, 14 * s, 0, 0, TAU); c.clip();
      c.fillStyle = stripe; c.fillRect(x - 6 * s, y - 15 * s, 10 * s, 30 * s); c.restore(); }
    circ(c, x + 14 * s * flip, y - 3 * s, 3.2 * s, '#10243e');
    ell(c, x + 2 * s, y + 8 * s, 10 * s, 5 * s, 'rgba(255,255,255,.35)', .5 * flip);
  };
  fish(150, 120, 1, '#ffb703', 1, '#e4572e');
  fish(430, 92, .85, D.has('fishcol') ? '#c77dff' : '#ff8c42', -1, '#fff3d6');
  fish(330, 176, .7, '#2ec4b6', 1);
  if (!D.has('fishgone')) fish(96, 214, .62, '#ff9fb2', 1, '#e4572e');
  fish(512, 196, .66, '#ffd166', -1, '#2a9d8f');
  // turtle (diff: shell pattern)
  ell(c, 300, 300, 52, 34, '#40916c');
  ell(c, 300, 296, 40, 25, '#2d6a4f');
  if (D.has('turtle')) star(c, 300, 296, 16, '#95d5b2');
  else { circ(c, 282, 288, 9, '#74c69d'); circ(c, 312, 300, 10, '#74c69d'); circ(c, 300, 282, 7, '#74c69d'); }
  circ(c, 362, 288, 15, '#74c69d'); circ(c, 367, 284, 3, '#10243e');
  ell(c, 262, 330, 20, 9, '#74c69d', .6); ell(c, 340, 330, 20, 9, '#74c69d', -.6);
  ell(c, 252, 278, 16, 8, '#74c69d', -.7);
  // coral + anemone (diff: coral colour)
  const coral = (x, y, s, col) => {
    c.strokeStyle = col; c.lineCap = 'round';
    for (const [dx, h, w] of [[0, 62, 13], [-24, 44, 10], [24, 50, 11], [-40, 28, 8], [42, 30, 8]]) {
      c.lineWidth = w * s; c.beginPath(); c.moveTo(x, y);
      c.quadraticCurveTo(x + dx * s, y - h * s * .6, x + dx * 1.25 * s, y - h * s); c.stroke();
      circ(c, x + dx * 1.25 * s, y - h * s, w * .42 * s, col);
    }
  };
  coral(84, 470, 1.1, D.has('coral') ? '#c77dff' : '#ff6b6b');
  coral(510, 476, .95, '#ff8c42');
  coral(196, 486, .7, '#ff9fb2');
  // seaweed (diff: extra strand)
  const weed = (x, h, col = '#2d6a4f') => {
    c.beginPath(); c.moveTo(x, 492);
    c.bezierCurveTo(x - 16, 492 - h * .35, x + 16, 492 - h * .65, x - 4, 492 - h);
    c.strokeStyle = col; c.lineWidth = 11; c.lineCap = 'round'; c.stroke();
  };
  weed(150, 130); weed(176, 96, '#40916c'); weed(448, 118); weed(472, 84, '#40916c');
  if (D.has('weed')) weed(404, 104, '#52b788');
  // treasure chest (diff: gem)
  rr(c, 238, 428, 104, 52, 8, '#7f5539');
  c.beginPath(); c.arc(290, 430, 52, Math.PI, 0); c.fillStyle = '#96683e'; c.fill();
  rr(c, 238, 424, 104, 12, 5, '#5d3d20'); rr(c, 280, 420, 20, 30, 5, '#ffd166');
  circ(c, 290, 438, 6, '#8a5a33');
  for (const [x, y] of [[252, 424], [272, 414], [312, 414], [330, 424]]) circ(c, x, y, 9, '#ffd166');
  if (D.has('gem')) poly(c, [[290, 388], [306, 404], [290, 424], [274, 404]], '#4cc9f0');
  // starfish + shells (diff: starfish colour)
  star(c, 140, 452, 24, D.has('starfish') ? '#2ec4b6' : '#ff8c42', .4);
  for (const [x, y] of [[132, 446], [148, 456], [140, 440]]) circ(c, x, y, 3, 'rgba(255,255,255,.8)');
  ell(c, 392, 468, 20, 14, '#ffc2d1'); ell(c, 392, 468, 12, 8, '#ff9fb2');
  ell(c, 64, 420, 16, 11, '#f4f1de');
  // bubbles (diff: bubble cluster missing)
  const bubble = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU);
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.stroke();
    circ(c, x - r * .35, y - r * .35, r * .22, 'rgba(255,255,255,.9)'); };
  bubble(368, 240, 9); bubble(382, 214, 6); bubble(360, 196, 5);
  if (!D.has('bubbles')) { bubble(120, 300, 11); bubble(142, 268, 7); bubble(112, 242, 6); }
  bubble(520, 300, 8); bubble(506, 272, 5);
  // jellyfish
  const jx = 478, jy = 108 + Math.sin(t * 1.4) * 5;
  c.beginPath(); c.arc(jx, jy, 26, Math.PI, 0); c.fillStyle = 'rgba(255,158,199,.85)'; c.fill();
  for (let i = 0; i < 5; i++) { c.beginPath(); const x = jx - 18 + i * 9;
    c.moveTo(x, jy); c.quadraticCurveTo(x + 7, jy + 22, x - 3, jy + 44);
    c.strokeStyle = 'rgba(255,158,199,.8)'; c.lineWidth = 4; c.lineCap = 'round'; c.stroke(); }
  circ(c, jx - 8, jy - 12, 3, '#7a2e5a'); circ(c, jx + 8, jy - 12, 3, '#7a2e5a');
}

export const LEVELS = [
  { name: 'Harbor Dawn', sub: 'Boats, bunting & a cat', time: 150, draw: harbor,
    diffs: [
      { id: 'sun', x: 472, y: 88, r: 52, label: 'The sun shrank and blushed' },
      { id: 'cloud', x: 168, y: 74, r: 52, label: 'A cloud drifted away' },
      { id: 'bird', x: 392, y: 128, r: 34, label: 'One bird flew off' },
      { id: 'lighthouse', x: 92, y: 316, r: 48, label: 'Lighthouse stripes changed colour' },
      { id: 'sail', x: 350, y: 312, r: 52, label: 'The big sail turned purple' },
      { id: 'flag', x: 332, y: 266, r: 34, label: 'A golden flag appeared' },
      { id: 'buoy', x: 428, y: 448, r: 34, label: 'The buoy changed colour' },
      { id: 'crate', x: 176, y: 428, r: 40, label: 'Star became a heart' },
      { id: 'lantern', x: 496, y: 408, r: 40, label: 'The pier lantern vanished' },
    ] },
  { name: 'Night Market', sub: 'Lanterns, jars & market cats', time: 140, draw: market,
    diffs: [
      { id: 'moon', x: 498, y: 72, r: 46, label: 'The moon filled in' },
      { id: 'lanterncol', x: 208, y: 140, r: 42, label: 'A lantern turned blue' },
      { id: 'starlamp', x: 366, y: 196, r: 36, label: 'A star lamp appeared' },
      { id: 'sign', x: 103, y: 228, r: 42, label: 'The sign changed its symbol' },
      { id: 'awning', x: 130, y: 284, r: 58, label: 'The awning changed colour' },
      { id: 'fruit', x: 134, y: 380, r: 44, label: 'Oranges became plums' },
      { id: 'jar', x: 440, y: 339, r: 36, label: 'A jar gained a star' },
      { id: 'cat', x: 452, y: 448, r: 52, label: 'The cat turned white' },
    ] },
  { name: 'Forest Cottage', sub: 'Owl, swing & scarfed deer', time: 135, draw: forest,
    diffs: [
      { id: 'smoke', x: 352, y: 214, r: 44, label: 'The chimney smoke cleared' },
      { id: 'roof', x: 280, y: 272, r: 58, label: 'The roof changed colour' },
      { id: 'window', x: 335, y: 342, r: 36, label: 'A window turned round' },
      { id: 'owl', x: 150, y: 240, r: 38, label: 'The owl flew away' },
      { id: 'swing', x: 168, y: 372, r: 42, label: 'The swing seat changed' },
      { id: 'scarf', x: 530, y: 340, r: 42, label: 'The deer lost its scarf' },
      { id: 'shroom', x: 416, y: 468, r: 36, label: 'A mushroom disappeared' },
      { id: 'flower', x: 231, y: 483, r: 36, label: 'One flower turned blue' },
    ] },
  { name: 'Snow Village', sub: 'Lights & a proud snowman', time: 130, draw: snow,
    diffs: [
      { id: 'roof', x: 466, y: 270, r: 56, label: 'A snowy roof changed colour' },
      { id: 'window', x: 492, y: 331, r: 36, label: 'A window went dark' },
      { id: 'bulb', x: 288, y: 348, r: 36, label: 'One bulb turned blue' },
      { id: 'star', x: 206, y: 336, r: 36, label: 'A star topped the pine' },
      { id: 'carrot', x: 330, y: 366, r: 38, label: 'The carrot flipped sides' },
      { id: 'scarf', x: 330, y: 390, r: 40, label: "The snowman's scarf changed" },
      { id: 'button', x: 330, y: 444, r: 34, label: 'A button went missing' },
      { id: 'gift', x: 125, y: 436, r: 38, label: 'The gift ribbon changed' },
    ] },
  { name: 'Underwater Garden', sub: 'Coral, treasure & turtle', time: 125, draw: sea,
    diffs: [
      { id: 'fishcol', x: 430, y: 92, r: 48, label: 'A fish turned purple' },
      { id: 'fishgone', x: 96, y: 214, r: 44, label: 'A pink fish swam away' },
      { id: 'turtle', x: 300, y: 296, r: 54, label: "The turtle's shell pattern changed" },
      { id: 'coral', x: 84, y: 424, r: 56, label: 'The coral turned purple' },
      { id: 'weed', x: 404, y: 440, r: 46, label: 'Extra seaweed grew' },
      { id: 'gem', x: 290, y: 404, r: 40, label: 'A gem rose from the chest' },
      { id: 'starfish', x: 140, y: 452, r: 40, label: 'The starfish changed colour' },
      { id: 'bubbles', x: 126, y: 272, r: 46, label: 'A bubble cluster popped' },
    ] },
];
