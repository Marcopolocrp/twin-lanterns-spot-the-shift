// Original vector scenes for Twin Lanterns. Each scene is drawn twice; `changed`
// selects the right-hand picture, where exactly the listed differences appear.
export const PANEL = { width: 560, height: 470 };

export const LEVELS = [
  {
    name: 'Harbor at Dawn', time: 150,
    differences: [
      { x: 92, y: 82, r: 42, label: 'the sun' },
      { x: 452, y: 128, r: 40, label: 'the lighthouse stripes' },
      { x: 452, y: 62, r: 34, label: 'the lighthouse flag' },
      { x: 250, y: 292, r: 48, label: 'the sail' },
      { x: 112, y: 386, r: 38, label: 'the buoy' },
      { x: 356, y: 104, r: 38, label: 'the gulls' },
      { x: 486, y: 318, r: 36, label: 'the cottage window' },
    ],
  },
  {
    name: 'Market at Noon', time: 165,
    differences: [
      { x: 280, y: 92, r: 42, label: 'the clock' },
      { x: 112, y: 214, r: 46, label: 'the left awning' },
      { x: 448, y: 214, r: 46, label: 'the right awning' },
      { x: 176, y: 342, r: 42, label: 'the fruit stall' },
      { x: 386, y: 344, r: 42, label: 'the flower stall' },
      { x: 492, y: 392, r: 38, label: 'the cat' },
      { x: 66, y: 118, r: 36, label: 'the hanging sign' },
    ],
  },
  {
    name: 'Observatory Night', time: 180,
    differences: [
      { x: 86, y: 78, r: 42, label: 'the moon' },
      { x: 438, y: 92, r: 44, label: 'the ringed planet' },
      { x: 318, y: 150, r: 40, label: 'the comet' },
      { x: 250, y: 252, r: 50, label: 'the telescope' },
      { x: 414, y: 300, r: 40, label: 'the dome window' },
      { x: 96, y: 330, r: 42, label: 'the owl' },
      { x: 492, y: 408, r: 36, label: 'the path lamp' },
    ],
  },
];

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
}
function circle(c, x, y, r, fill) {
  c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
function poly(c, pts, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, color, width = 4) {
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function cloud(c, x, y, s, color) {
  c.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 28], [30, -8, 34], [66, 0, 26], [34, 10, 30]]) {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  }
}
function gull(c, x, y, s, color) {
  c.strokeStyle = color; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 13 * s, y, 14 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
  c.beginPath(); c.arc(x + 13 * s, y, 14 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
}

function harbor(c, changed) {
  const sky = c.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, '#7ec8e3'); sky.addColorStop(.55, '#cdeffd'); sky.addColorStop(.56, '#2e7fa8'); sky.addColorStop(1, '#14506e');
  c.fillStyle = sky; c.fillRect(0, 0, 560, 470);
  // Sun: full disc vs ringed eclipse-like disc.
  circle(c, 92, 82, 34, '#ffd84d');
  if (changed) { circle(c, 92, 82, 25, '#7ec8e3'); circle(c, 92, 82, 17, '#fff3b0'); }
  cloud(c, 150, 66, .8, 'rgba(255,255,255,.92)');
  cloud(c, 350, 150, .62, 'rgba(255,255,255,.82)');
  // Gulls: three vs two.
  gull(c, 330, 92, 1, '#31556b'); gull(c, 378, 116, .8, '#31556b');
  if (!changed) gull(c, 356, 78, .7, '#31556b');
  // Distant hills and water sparkle.
  poly(c, [[0, 262], [120, 205], [245, 262]], '#5d9c8a');
  poly(c, [[170, 262], [330, 190], [470, 262]], '#477f76');
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const x = (i * 83) % 530 + 12, y = 292 + ((i * 47) % 150);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 24, y); c.stroke();
  }
  // Lighthouse on rocks.
  poly(c, [[392, 470], [420, 330], [500, 330], [540, 470]], '#52606e');
  poly(c, [[428, 330], [440, 128], [478, 128], [492, 330]], '#f7f3e8');
  c.save(); c.beginPath(); c.moveTo(428, 330); c.lineTo(440, 128); c.lineTo(478, 128); c.lineTo(492, 330); c.closePath(); c.clip();
  c.fillStyle = changed ? '#2a9d8f' : '#e4572e';
  for (const y of [158, 218, 278]) c.fillRect(420, y, 82, 34);
  c.restore();
  rr(c, 434, 96, 50, 36, 6); c.fillStyle = '#263238'; c.fill();
  circle(c, 459, 114, 12, '#ffe66d');
  poly(c, [[428, 98], [459, 72], [490, 98]], '#263238');
  if (!changed) { line(c, 459, 72, 459, 42, '#263238', 4); poly(c, [[459, 42], [492, 52], [459, 64]], '#e4572e'); }
  // Cottage.
  rr(c, 452, 300, 76, 58, 5); c.fillStyle = '#fff1d6'; c.fill();
  poly(c, [[442, 302], [490, 268], [538, 302]], '#8d4b38');
  rr(c, 474, 312, 24, 24, 3); c.fillStyle = changed ? '#29465c' : '#ffd84d'; c.fill();
  line(c, 486, 312, 486, 336, '#6b4a35', 3); line(c, 474, 324, 498, 324, '#6b4a35', 3);
  // Sailboat.
  line(c, 250, 205, 250, 352, '#5b3a29', 6);
  poly(c, [[258, 218], [258, 338], [332, 338]], changed ? '#7b2cbf' : '#ffffff');
  poly(c, [[242, 238], [242, 338], [188, 338]], '#ffe8a3');
  poly(c, [[176, 352], [342, 352], [310, 392], [208, 392]], '#9c4a2f');
  c.fillStyle = '#f4a261'; c.fillRect(176, 352, 166, 10);
  circle(c, 250, 372, 9, '#fff3b0');
  // Buoy: red/white vs teal/yellow.
  poly(c, [[88, 414], [112, 362], [136, 414]], changed ? '#2a9d8f' : '#e4572e');
  c.fillStyle = changed ? '#ffd84d' : '#ffffff'; c.fillRect(99, 390, 26, 12);
  circle(c, 112, 360, 8, '#263238');
  // Crates on a dock.
  c.fillStyle = '#7a5230'; c.fillRect(0, 430, 210, 16);
  for (const x of [18, 72, 126, 180]) c.fillRect(x, 430, 12, 40);
  rr(c, 28, 392, 44, 40, 4); c.fillStyle = '#c98a4b'; c.fill();
  rr(c, 78, 400, 38, 32, 4); c.fillStyle = '#a9713d'; c.fill();
}

function stall(c, x, awningA, awningB, goods) {
  c.fillStyle = '#7a5230'; c.fillRect(x, 238, 150, 150);
  c.fillStyle = '#5b3a29'; c.fillRect(x + 10, 330, 130, 58);
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? awningB : awningA;
    poly(c, [[x - 8 + i * 28, 238], [x + 8 + i * 28, 190], [x + 36 + i * 28, 190], [x + 20 + i * 28, 238]], c.fillStyle);
  }
  goods(c, x);
}
function market(c, changed) {
  const sky = c.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, '#8ed0ff'); sky.addColorStop(.62, '#e8f7ff'); sky.addColorStop(.63, '#d9b382'); sky.addColorStop(1, '#b98a5e');
  c.fillStyle = sky; c.fillRect(0, 0, 560, 470);
  circle(c, 505, 58, 28, '#ffd84d');
  cloud(c, 96, 54, .65, 'rgba(255,255,255,.9)');
  // Buildings.
  for (const [x, w, h, col] of [[0, 150, 300, '#f2c6a0'], [150, 260, 340, '#f7e3c3'], [410, 150, 300, '#eebd9d']]) {
    c.fillStyle = col; c.fillRect(x, 470 - h - 70, w, h);
    poly(c, [[x - 8, 470 - h - 70], [x + w / 2, 470 - h - 122], [x + w + 8, 470 - h - 70]], '#a85751');
  }
  for (let i = 0; i < 12; i++) {
    const x = 28 + (i % 6) * 88, y = 150 + Math.floor(i / 6) * 74;
    if (x > 220 && x < 340 && y < 180) continue;
    rr(c, x, y, 38, 48, 5); c.fillStyle = i % 3 ? '#31556b' : '#ffe8a3'; c.fill();
    c.strokeStyle = '#fff8ec'; c.lineWidth = 4; c.stroke();
  }
  // Clock tower clock: hands differ.
  circle(c, 280, 92, 40, '#fff8ec');
  c.strokeStyle = '#5b3a29'; c.lineWidth = 7; c.beginPath(); c.arc(280, 92, 40, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(c, 280 + Math.sin(a) * 31, 92 - Math.cos(a) * 31, 280 + Math.sin(a) * 36, 92 - Math.cos(a) * 36, '#5b3a29', 3);
  }
  line(c, 280, 92, 280, 66, '#263238', 6);
  if (changed) line(c, 280, 92, 306, 104, '#e4572e', 6); else line(c, 280, 92, 258, 108, '#e4572e', 6);
  circle(c, 280, 92, 6, '#263238');
  // Hanging sign: star vs moon.
  line(c, 66, 74, 66, 92, '#5b3a29', 5);
  rr(c, 34, 92, 64, 54, 9); c.fillStyle = '#31556b'; c.fill();
  if (changed) { circle(c, 66, 119, 17, '#ffd84d'); circle(c, 76, 112, 15, '#31556b'); }
  else {
    c.fillStyle = '#ffd84d'; c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8 : 19;
      const x = 66 + Math.cos(a) * r, y = 119 + Math.sin(a) * r;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath(); c.fill();
  }
  // Stalls.
  stall(c, 37, changed ? '#2a9d8f' : '#e4572e', '#fff8ec', (g, x) => {
    const cols = changed ? ['#7b2cbf', '#9d4edd', '#5a189a'] : ['#e63946', '#f77f00', '#fcbf49'];
    for (let i = 0; i < 15; i++) circle(g, x + 24 + (i % 5) * 26, 318 + Math.floor(i / 5) * 24, 12, cols[i % 3]);
  });
  stall(c, 373, changed ? '#4361ee' : '#ef476f', '#fff8ec', (g, x) => {
    const cols = changed ? ['#ffd166', '#f4a261', '#e76f51'] : ['#ef476f', '#ffd166', '#06d6a0'];
    for (let i = 0; i < 12; i++) {
      const fx = x + 24 + (i % 4) * 34, fy = 312 + Math.floor(i / 4) * 28;
      line(g, fx, fy + 8, fx, fy + 24, '#2d6a4f', 4);
      for (let p = 0; p < 5; p++) circle(g, fx + Math.cos(p * 1.256) * 8, fy + Math.sin(p * 1.256) * 8, 7, cols[i % 3]);
      circle(g, fx, fy, 5, '#fff3b0');
    }
  });
  // Centre fountain.
  c.fillStyle = '#8ecae6'; c.beginPath(); c.ellipse(280, 402, 72, 24, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#5b8eaa'; c.lineWidth = 8; c.beginPath(); c.ellipse(280, 402, 72, 24, 0, 0, Math.PI * 2); c.stroke();
  line(c, 280, 402, 280, 330, '#5b8eaa', 10);
  circle(c, 280, 322, 14, '#8ecae6');
  for (const dx of [-42, -20, 20, 42]) {
    c.strokeStyle = 'rgba(70,150,200,.75)'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(280, 330); c.quadraticCurveTo(280 + dx, 350, 280 + dx * 1.35, 396); c.stroke();
  }
  // Cat: orange sitting vs grey standing silhouette shape.
  const cat = changed ? '#6c757d' : '#f4a261';
  c.fillStyle = cat;
  c.beginPath(); c.ellipse(492, 410, 30, 20, 0, 0, Math.PI * 2); c.fill();
  circle(c, 466, 392, 17, cat);
  poly(c, [[454, 382], [458, 364], [468, 380]], cat);
  poly(c, [[470, 380], [480, 364], [482, 384]], cat);
  c.strokeStyle = cat; c.lineWidth = 9; c.beginPath(); c.moveTo(518, 404); c.quadraticCurveTo(542, 382, 532, 356); c.stroke();
  circle(c, 461, 390, 3, '#263238'); circle(c, 472, 390, 3, '#263238');
  // Bunting.
  for (let i = 0; i < 9; i++) {
    const x = 36 + i * 58, y = 164 + Math.sin(i) * 8;
    poly(c, [[x, y], [x + 30, y + 4], [x + 15, y + 34]], ['#e4572e', '#ffd84d', '#2a9d8f', '#4361ee'][i % 4]);
  }
}

function observatory(c, changed) {
  const sky = c.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, '#0b1026'); sky.addColorStop(.68, '#1d2a52'); sky.addColorStop(.69, '#16251f'); sky.addColorStop(1, '#0d1a15');
  c.fillStyle = sky; c.fillRect(0, 0, 560, 470);
  for (let i = 0; i < 90; i++) {
    const x = (i * 67) % 550 + 5, y = (i * 41) % 300 + 8;
    circle(c, x, y, i % 7 === 0 ? 2.6 : 1.4, i % 5 ? '#ffffff' : '#ffe8a3');
  }
  // Moon: crescent vs full.
  circle(c, 86, 78, 34, '#f4f1de');
  if (!changed) circle(c, 104, 68, 30, '#0e1530');
  else { circle(c, 74, 66, 7, '#d8d2bd'); circle(c, 96, 92, 9, '#d8d2bd'); }
  // Ringed planet colour.
  circle(c, 438, 92, 30, changed ? '#ef476f' : '#f4a261');
  c.strokeStyle = changed ? '#ffd166' : '#ffe8a3'; c.lineWidth = 8;
  c.beginPath(); c.ellipse(438, 98, 58, 17, -.28, 0, Math.PI * 2); c.stroke();
  circle(c, 438, 92, 30, changed ? '#ef476f' : '#f4a261');
  c.beginPath(); c.ellipse(438, 98, 58, 17, -.28, Math.PI * .05, Math.PI * .95); c.stroke();
  // Comet present vs absent (small star cluster instead).
  if (!changed) {
    const grad = c.createLinearGradient(286, 176, 356, 126);
    grad.addColorStop(0, 'rgba(142,202,230,0)'); grad.addColorStop(1, 'rgba(255,255,255,.95)');
    c.strokeStyle = grad; c.lineWidth = 13; c.lineCap = 'round';
    c.beginPath(); c.moveTo(286, 176); c.lineTo(350, 132); c.stroke();
    circle(c, 356, 128, 13, '#ffffff');
  } else {
    circle(c, 318, 150, 4, '#ffffff'); circle(c, 342, 132, 3, '#ffe8a3'); circle(c, 296, 166, 3, '#ffffff');
  }
  // Hills, pines.
  poly(c, [[0, 356], [150, 292], [320, 356], [560, 310], [560, 470], [0, 470]], '#1d3a2a');
  for (const [x, y, s] of [[34, 356, 1], [76, 382, .8], [500, 350, 1], [532, 384, .75], [150, 398, .7]]) {
    poly(c, [[x, y - 72 * s], [x - 28 * s, y], [x + 28 * s, y]], '#2d6a4f');
    poly(c, [[x, y - 96 * s], [x - 21 * s, y - 38 * s], [x + 21 * s, y - 38 * s]], '#40916c');
    c.fillStyle = '#5b3a29'; c.fillRect(x - 5 * s, y, 10 * s, 24 * s);
  }
  // Owl on branch: eyes open vs sleeping / colour.
  line(c, 54, 356, 140, 344, '#5b3a29', 9);
  c.fillStyle = changed ? '#6c757d' : '#9c6644';
  c.beginPath(); c.ellipse(96, 322, 27, 34, 0, 0, Math.PI * 2); c.fill();
  circle(c, 96, 292, 23, changed ? '#6c757d' : '#9c6644');
  poly(c, [[78, 278], [84, 258], [94, 276]], changed ? '#6c757d' : '#9c6644');
  poly(c, [[100, 276], [112, 258], [116, 280]], changed ? '#6c757d' : '#9c6644');
  circle(c, 87, 292, 9, '#fff8ec'); circle(c, 105, 292, 9, '#fff8ec');
  if (changed) { line(c, 81, 292, 93, 292, '#263238', 3); line(c, 99, 292, 111, 292, '#263238', 3); }
  else { circle(c, 87, 292, 4, '#263238'); circle(c, 105, 292, 4, '#263238'); }
  poly(c, [[91, 302], [101, 302], [96, 310]], '#ffd84d');
  // Observatory building and dome.
  rr(c, 300, 300, 190, 132, 10); c.fillStyle = '#e9e4d8'; c.fill();
  c.fillStyle = '#c9c2b4'; c.fillRect(300, 386, 190, 46);
  c.fillStyle = '#8ecae6';
  c.beginPath(); c.arc(395, 302, 104, Math.PI, 0); c.closePath(); c.fill();
  c.strokeStyle = '#5b8eaa'; c.lineWidth = 6; c.beginPath(); c.arc(395, 302, 104, Math.PI, 0); c.stroke();
  poly(c, [[382, 302], [410, 198], [438, 302]], '#29465c');
  // Dome window lit vs dark.
  rr(c, 398, 282, 32, 36, 14); c.fillStyle = changed ? '#29465c' : '#ffd84d'; c.fill();
  c.strokeStyle = '#5b8eaa'; c.lineWidth = 4; c.stroke();
  rr(c, 332, 348, 38, 84, 16); c.fillStyle = '#5b3a29'; c.fill();
  circle(c, 360, 392, 5, '#ffd84d');
  rr(c, 438, 344, 34, 42, 6); c.fillStyle = '#ffe8a3'; c.fill();
  // Telescope: brass pointing up-left vs teal pointing up-right.
  c.save(); c.translate(250, 300); c.rotate(changed ? .62 : -.62);
  rr(c, -28, -92, 56, 112, 18); c.fillStyle = changed ? '#2a9d8f' : '#e9c46a'; c.fill();
  rr(c, -34, -108, 68, 24, 10); c.fillStyle = '#263238'; c.fill();
  rr(c, -14, 18, 28, 34, 8); c.fillStyle = '#8d6e63'; c.fill();
  c.restore();
  line(c, 250, 330, 205, 430, '#8d6e63', 10);
  line(c, 250, 330, 298, 430, '#8d6e63', 10);
  line(c, 250, 330, 250, 434, '#6d4c41', 9);
  circle(c, 250, 326, 15, '#263238');
  // Path and lamp.
  poly(c, [[356, 470], [386, 420], [430, 420], [492, 470]], '#cbb59a');
  line(c, 492, 438, 492, 382, '#263238', 7);
  circle(c, 492, 372, 17, changed ? '#495057' : '#ffd84d');
  if (!changed) { circle(c, 492, 372, 30, 'rgba(255,216,77,.22)'); circle(c, 492, 372, 15, '#ffd84d'); }
  poly(c, [[472, 360], [492, 340], [512, 360]], '#263238');
}

export function drawScene(c, level, changed) {
  c.save();
  c.beginPath(); c.rect(0, 0, PANEL.width, PANEL.height); c.clip();
  if (level === 0) harbor(c, changed);
  else if (level === 1) market(c, changed);
  else observatory(c, changed);
  c.restore();
}
