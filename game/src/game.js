import { LEVELS, PANEL, drawScene } from './scenes.js';

const W = 1280, H = 720;
const PANELS = [{ x: 42, y: 142 }, { x: 678, y: 142 }];
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  level: 0, found: new Set(), score: 0, streak: 0, mistakes: 0,
  time: LEVELS[0].time, hints: 3, mode: 'play', message: 'Click a difference in either picture.',
  hintUntil: 0, hintIndex: -1, wrong: null, cursor: { x: 640, y: 380 }, sound: true,
  completed: [false, false, false], last: performance.now(),
};

function reset(level, keepScore = true) {
  state.level = level;
  state.found = new Set();
  state.time = LEVELS[level].time;
  state.hints = 3; state.streak = 0; state.mistakes = 0;
  state.mode = 'play'; state.hintIndex = -1; state.wrong = null;
  if (!keepScore) { state.score = 0; state.completed = [false, false, false]; }
  state.message = `${LEVELS[level].name}: find ${LEVELS[level].differences.length} differences.`;
  announce(state.message);
}
function announce(text) { status.textContent = text; }
function remaining() { return LEVELS[state.level].differences.length - state.found.size; }

let audio = null;
function beep(freq, dur = .12, type = 'sine', gain = .05) {
  if (!state.sound) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}
function chime() { beep(740, .14); setTimeout(() => beep(1108, .2), 90); }

function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(value, x, y, size, color = '#f4f1de', align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}
function button(x, y, w, label, active = false) {
  rr(x, y, w, 42, 21);
  ctx.fillStyle = active ? '#ffd84d' : 'rgba(255,255,255,.1)'; ctx.fill();
  ctx.strokeStyle = active ? '#ffd84d' : 'rgba(255,255,255,.28)'; ctx.lineWidth = 2; ctx.stroke();
  text(label, x + w / 2, y + 22, 19, active ? '#263238' : '#f4f1de', 'center');
  return { x, y, w, h: 42, label };
}
let buttons = [];

function drawHeader() {
  text('TWIN LANTERNS', 42, 42, 34, '#ffd84d', 'left', 900);
  text('Spot the Shift', 42, 82, 21, '#b8c4d8', 'left', 600);
  const lvl = LEVELS[state.level];
  text(lvl.name, 640, 40, 30, '#ffffff', 'center', 850);
  text(`${state.found.size} found  •  ${remaining()} remaining`, 640, 80, 22, remaining() ? '#b8c4d8' : '#7bf1a8', 'center', 700);
  const mins = Math.max(0, Math.floor(state.time / 60));
  const secs = Math.max(0, Math.floor(state.time % 60)).toString().padStart(2, '0');
  text(`◷ ${mins}:${secs}`, 1050, 42, 30, state.time < 30 ? '#ff8fa3' : '#ffffff', 'center', 850);
  text(`Score ${state.score}`, 1050, 82, 21, '#b8c4d8', 'center', 700);
  // Progress pips.
  lvl.differences.forEach((_, i) => {
    ctx.beginPath(); ctx.arc(548 + i * 31, 112, 10, 0, Math.PI * 2);
    ctx.fillStyle = state.found.has(i) ? '#2a9d8f' : 'rgba(255,255,255,.18)'; ctx.fill();
    ctx.strokeStyle = state.found.has(i) ? '#7bf1a8' : 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.stroke();
    if (state.found.has(i)) text('✓', 548 + i * 31, 113, 14, '#ffffff', 'center', 900);
  });
}

function drawPanel(panel, changed, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  rr(panel.x - 6, panel.y - 6, PANEL.width + 12, PANEL.height + 12, 22);
  ctx.fillStyle = '#f4f1de'; ctx.fill();
  ctx.restore();
  ctx.save();
  rr(panel.x, panel.y, PANEL.width, PANEL.height, 16); ctx.clip();
  ctx.translate(panel.x, panel.y);
  drawScene(ctx, state.level, changed);
  // Found markers on both pictures.
  for (const i of state.found) {
    const d = LEVELS[state.level].differences[i];
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.strokeStyle = '#00c853'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 7, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x + d.r * .72, d.y - d.r * .72, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#00c853'; ctx.fill();
    text('✓', d.x + d.r * .72, d.y - d.r * .72 + 1, 19, '#ffffff', 'center', 900);
  }
  if (state.hintIndex >= 0 && performance.now() < state.hintUntil) {
    const d = LEVELS[state.level].differences[state.hintIndex];
    const pulse = 1 + Math.sin(performance.now() / 130) * .12;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 1.55 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 6; ctx.setLineDash([12, 9]); ctx.stroke(); ctx.setLineDash([]);
  }
  if (state.wrong && performance.now() - state.wrong.at < 650 && state.wrong.panel === changed) {
    const { x, y } = state.wrong;
    ctx.strokeStyle = '#ff3355'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 20, y - 20); ctx.lineTo(x + 20, y + 20);
    ctx.moveTo(x + 20, y - 20); ctx.lineTo(x - 20, y + 20); ctx.stroke();
  }
  ctx.restore();
  rr(panel.x + 14, panel.y + 12, 104, 30, 15); ctx.fillStyle = 'rgba(13,16,32,.72)'; ctx.fill();
  text(label, panel.x + 66, panel.y + 28, 15, '#ffffff', 'center', 800);
}

function drawFooter() {
  buttons = [];
  LEVELS.forEach((lvl, i) => {
    buttons.push({ ...button(42 + i * 150, 656, 136, `${i + 1}. ${lvl.name.split(' ')[0]}${state.completed[i] ? ' ✓' : ''}`, i === state.level), action: () => reset(i) });
  });
  buttons.push({ ...button(520, 656, 150, `💡 Hint (${state.hints})`), action: useHint });
  buttons.push({ ...button(686, 656, 130, state.mode === 'paused' ? '▶ Resume' : 'Ⅱ Pause'), action: togglePause });
  buttons.push({ ...button(832, 656, 130, '↻ Restart'), action: () => reset(state.level) });
  buttons.push({ ...button(978, 656, 130, state.sound ? '♪ Sound on' : '♪ Muted'), action: () => { state.sound = !state.sound; } });
  text(state.message, 640, 638, 20, '#dbe7f5', 'center', 650);
}

function drawOverlay() {
  if (state.mode === 'play') return;
  ctx.fillStyle = 'rgba(8,10,20,.68)'; ctx.fillRect(0, 0, W, H);
  rr(390, 218, 500, 270, 28); ctx.fillStyle = '#1d2a52'; ctx.fill();
  ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 3; ctx.stroke();
  if (state.mode === 'paused') {
    text('Paused', 640, 292, 52, '#ffffff', 'center', 900);
    text('The pictures are waiting for you.', 640, 350, 23, '#b8c4d8', 'center', 600);
    text('Press P or Resume to continue', 640, 414, 21, '#ffd84d', 'center', 750);
  } else if (state.mode === 'won') {
    text('✦ Scene complete! ✦', 640, 282, 46, '#ffd84d', 'center', 900);
    text(`Score ${state.score}   •   Mistakes ${state.mistakes}`, 640, 344, 25, '#ffffff', 'center', 750);
    text(state.level < 2 ? 'Press Enter for the next scene' : 'You found every shift. Press Enter to play again', 640, 408, 21, '#b8c4d8', 'center', 650);
  } else {
    text('Time is up', 640, 292, 52, '#ff8fa3', 'center', 900);
    text(`${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding.`, 640, 350, 24, '#ffffff', 'center', 700);
    text('Press Enter to try this scene again', 640, 414, 21, '#ffd84d', 'center', 750);
  }
}

function drawCursor() {
  if (shot) return;
  const { x, y } = state.cursor;
  ctx.strokeStyle = 'rgba(255,216,77,.95)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 26, y); ctx.lineTo(x - 8, y); ctx.moveTo(x + 8, y); ctx.lineTo(x + 26, y);
  ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 8); ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 26); ctx.stroke();
}

function draw() {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#141a30'); bg.addColorStop(1, '#0d1020');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    ctx.beginPath(); ctx.arc((i * 173) % W, (i * 97) % H, i % 9 === 0 ? 2 : 1.1, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
  }
  drawHeader();
  drawPanel(PANELS[0], false, 'ORIGINAL');
  drawPanel(PANELS[1], true, 'SHIFTED');
  // Centre divider lantern.
  ctx.beginPath(); ctx.arc(640, 377, 30, 0, Math.PI * 2); ctx.fillStyle = '#ffd84d'; ctx.fill();
  text('≠', 640, 379, 34, '#263238', 'center', 900);
  drawFooter();
  drawOverlay();
  drawCursor();
}

function useHint() {
  if (state.mode !== 'play' || state.hints <= 0) return;
  const left = LEVELS[state.level].differences.map((_, i) => i).filter(i => !state.found.has(i));
  if (!left.length) return;
  state.hintIndex = left[Math.floor(Math.random() * left.length)];
  state.hintUntil = performance.now() + 2600;
  state.hints--; state.score = Math.max(0, state.score - 40); state.streak = 0;
  state.message = `Hint: look near ${LEVELS[state.level].differences[state.hintIndex].label}.`;
  beep(520, .15, 'triangle');
  announce(state.message);
}
function togglePause() {
  if (state.mode === 'play') state.mode = 'paused';
  else if (state.mode === 'paused') state.mode = 'play';
}
function win() {
  state.mode = 'won';
  state.completed[state.level] = true;
  const bonus = Math.round(state.time) * 5;
  state.score += bonus;
  state.message = `All differences found. Time bonus +${bonus}.`;
  chime(); setTimeout(chime, 220);
  announce(state.message);
}
function pick(x, y) {
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.action(); return; }
  }
  if (state.mode !== 'play') return;
  for (let p = 0; p < 2; p++) {
    const panel = PANELS[p];
    const lx = x - panel.x, ly = y - panel.y;
    if (lx < 0 || ly < 0 || lx > PANEL.width || ly > PANEL.height) continue;
    const diffs = LEVELS[state.level].differences;
    let best = -1, bestDist = Infinity;
    diffs.forEach((d, i) => {
      if (state.found.has(i)) return;
      const dist = Math.hypot(lx - d.x, ly - d.y);
      if (dist < d.r + 12 && dist < bestDist) { best = i; bestDist = dist; }
    });
    if (best >= 0) {
      state.found.add(best); state.streak++;
      const gained = 100 + (state.streak - 1) * 25;
      state.score += gained;
      state.message = `Found ${diffs[best].label}! +${gained}  •  ${remaining()} remaining`;
      if (state.hintIndex === best) state.hintIndex = -1;
      chime(); announce(state.message);
      if (!remaining()) win();
    } else {
      state.mistakes++; state.streak = 0; state.time = Math.max(0, state.time - 5);
      state.score = Math.max(0, state.score - 25);
      state.wrong = { x: lx, y: ly, panel: p === 1, at: performance.now() };
      state.message = 'Not there — minus 5 seconds. Keep looking.';
      beep(170, .18, 'sawtooth', .035); announce(state.message);
      if (state.time <= 0) state.mode = 'lost';
    }
    return;
  }
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2, oy = (rect.height - H * scale) / 2;
  return { x: (event.clientX - rect.left - ox) / scale, y: (event.clientY - rect.top - oy) / scale };
}
function resize() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(innerWidth * ratio);
  canvas.height = Math.round(innerHeight * ratio);
}
function frame(now) {
  const dt = Math.min(.05, (now - state.last) / 1000);
  state.last = now;
  if (state.mode === 'play' && !shot) {
    state.time -= dt;
    if (state.time <= 0) { state.time = 0; state.mode = 'lost'; beep(140, .4, 'sawtooth', .04); }
  }
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  draw();
  requestAnimationFrame(frame);
}

canvas.addEventListener('pointermove', e => { state.cursor = toLogical(e); });
canvas.addEventListener('pointerdown', e => { const p = toLogical(e); state.cursor = p; pick(p.x, p.y); });
window.addEventListener('resize', resize);
window.addEventListener('keydown', e => {
  const step = e.shiftKey ? 28 : 12;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') state.cursor.x -= step;
  else if (e.code === 'ArrowRight' || e.code === 'KeyD') state.cursor.x += step;
  else if (e.code === 'ArrowUp' || e.code === 'KeyW') state.cursor.y -= step;
  else if (e.code === 'ArrowDown' || e.code === 'KeyS') state.cursor.y += step;
  else if (e.code === 'Space') pick(state.cursor.x, state.cursor.y);
  else if (e.code === 'KeyH') useHint();
  else if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
  else if (e.code === 'KeyR') reset(state.level);
  else if (e.code === 'Digit1') reset(0);
  else if (e.code === 'Digit2') reset(1);
  else if (e.code === 'Digit3') reset(2);
  else if (e.code === 'Enter') {
    if (state.mode === 'won') reset(state.level < 2 ? state.level + 1 : 0, state.level < 2);
    else if (state.mode === 'lost') reset(state.level);
  } else return;
  state.cursor.x = Math.max(0, Math.min(W, state.cursor.x));
  state.cursor.y = Math.max(0, Math.min(H, state.cursor.y));
  e.preventDefault();
});

// Deterministic screenshot staging: real gameplay states with several found and several left.
if (shot) {
  const level = Math.max(0, Math.min(2, Number(shot) - 1 || 0));
  reset(level, false);
  const staged = [[0, 3, 5], [1, 2, 6], [0, 3, 4]][level];
  staged.forEach(i => state.found.add(i));
  state.score = [375, 350, 425][level];
  state.time = [112, 128, 141][level];
  state.hints = 2;
  state.message = `${remaining()} differences still hiding — click one in either picture.`;
}
resize();
requestAnimationFrame(frame);
