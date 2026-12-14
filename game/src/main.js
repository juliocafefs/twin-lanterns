// Twin Lanterns — a spot-the-difference game.
// Two near-identical pictures side by side; click (or move the mirrored
// crosshair and press Enter) wherever they differ. Found differences are
// ringed on BOTH pictures, the counter always says how many remain, and
// wrong guesses cost time — so careful eyes beat frantic clicking.
import { LEVELS, PW, PH } from './scenes.js';

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const W = 1280, H = 720;
const PANEL_Y = 104, LEFT_X = 34, RIGHT_X = W - 34 - PW;
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const FONT = '"Avenir Next", "Segoe UI", system-ui, sans-serif';
let screen = 'title';            // title | play | complete | timeup
let levelIdx = 0;
let found = new Set();
let score = 0, campaign = 0, mistakes = 0, clicks = 0, hints = 3, streak = 0;
let timeLeft = 0, lastTick = 0, elapsed = 0;
let particles = [], floaters = [], wrongMarks = [];
let hintId = null, hintUntil = 0;
let cursor = { x: PW / 2, y: PH / 2, show: false };
let hover = null;                // {x,y,side}
let muted = false, paused = false;
let best = Number(localStorage.getItem('twin-lanterns-best') || 0);
let unlocked = Number(localStorage.getItem('twin-lanterns-unlocked') || 0);
let message = '', messageUntil = 0;
let buttons = [];

const level = () => LEVELS[levelIdx];
const remaining = () => level().diffs.length - found.size;

/* ---------- tiny WebAudio synth (no assets) ---------- */
let AC = null;
function tone(freq, dur = .14, type = 'sine', vol = .16, when = 0) {
  if (muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = AC.currentTime + when;
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + dur + .02);
  } catch { /* audio is decoration */ }
}
const sfx = {
  found() { tone(880, .16, 'sine', .18); tone(1318, .22, 'sine', .14, .07); },
  wrong() { tone(196, .2, 'triangle', .16); tone(147, .24, 'triangle', .12, .05); },
  hint() { tone(1568, .3, 'sine', .1); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .34, 'sine', .16, i * .11)); },
  click() { tone(660, .07, 'triangle', .08); },
};

/* ---------- flow ---------- */
function startLevel(i, keepCampaign = false) {
  levelIdx = Math.max(0, Math.min(LEVELS.length - 1, i));
  found = new Set(); mistakes = 0; clicks = 0; hints = 3; streak = 0;
  score = 0; if (!keepCampaign) campaign = 0;
  timeLeft = level().time; elapsed = 0; paused = false;
  particles = []; floaters = []; wrongMarks = []; hintId = null;
  screen = 'play';
  say(`${level().name} — find ${level().diffs.length} differences!`);
}
function say(text, secs = 2.6) { message = text; messageUntil = performance.now() / 1000 + secs; }
function finishLevel() {
  const timeBonus = Math.round(timeLeft) * 5;
  const accBonus = clicks ? Math.round(found.size / clicks * 300) : 0;
  score += timeBonus + accBonus;
  campaign += score;
  unlocked = Math.max(unlocked, Math.min(LEVELS.length - 1, levelIdx + 1));
  localStorage.setItem('twin-lanterns-unlocked', String(unlocked));
  if (campaign > best) { best = campaign; localStorage.setItem('twin-lanterns-best', String(best)); }
  screen = 'complete'; sfx.win();
  finishLevel.bonus = { timeBonus, accBonus };
}
function stars() {
  if (mistakes === 0 && hints === 3) return 3;
  if (mistakes <= 3) return 2;
  return 1;
}

function guess(x, y) {
  if (screen !== 'play' || paused) return;
  clicks++;
  const hit = level().diffs.find(d => !found.has(d.id) &&
    Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) {
    found.add(hit.id); streak++;
    const pts = 100 + Math.min(100, streak * 15);
    score += pts;
    burst(hit.x, hit.y);
    floaters.push({ x: hit.x, y: hit.y - 34, text: `+${pts}`, born: performance.now() / 1000, col: '#ffe29a' });
    say(hit.label + `  ·  ${remaining()} to go`, 2.2);
    sfx.found();
    if (hintId === hit.id) hintId = null;
    if (remaining() === 0) setTimeout(finishLevel, 650);
  } else {
    mistakes++; streak = 0;
    timeLeft = Math.max(0, timeLeft - 5);
    wrongMarks.push({ x, y, born: performance.now() / 1000 });
    floaters.push({ x, y: y - 26, text: '−5s', born: performance.now() / 1000, col: '#ff9fb2' });
    say('No difference there — 5 seconds gone.', 1.8);
    sfx.wrong();
  }
}
function burst(x, y) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 130;
    particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      born: performance.now() / 1000, life: .7 + Math.random() * .5,
      col: ['#ffd166', '#ffe29a', '#2ec4b6', '#ff9fb2'][i % 4], r: 2.5 + Math.random() * 3.5 });
  }
}
function useHint() {
  if (screen !== 'play' || paused || hints <= 0) return;
  const left = level().diffs.filter(d => !found.has(d.id));
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  hintId = d.id; hintUntil = performance.now() / 1000 + 2.4;
  hints--; score = Math.max(0, score - 40); sfx.hint();
  say('A lantern glows near one difference… (−40)', 2);
}

/* ---------- drawing helpers ---------- */
function rr(x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}
function text(str, x, y, size, col = '#f4f1de', align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col;
  ctx.fillText(str, x, y);
}
function button(id, x, y, w, h, label, opts = {}) {
  const hot = hover && hover.bx >= x && hover.bx <= x + w && hover.by >= y && hover.by <= y + h;
  rr(x, y, w, h, h / 2, opts.primary ? (hot ? '#ffb703' : '#f4a259') : (hot ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.12)'));
  if (!opts.primary) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.stroke(); }
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 17,
    opts.primary ? '#33230a' : '#f4f1de', 'center', 800);
  buttons.push({ id, x, y, w, h });
}
function backdrop(now, lanterns = false) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#141a30'); g.addColorStop(.6, '#1d2440'); g.addColorStop(1, '#2c2750');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 89) % H;
    ctx.globalAlpha = .25 + .35 * Math.abs(Math.sin(now * .7 + i));
    ctx.beginPath(); ctx.arc(x, y, i % 5 ? 1.4 : 2.4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe9b8'; ctx.fill();
  }
  ctx.globalAlpha = 1;
  // hanging lanterns along the top edge (title/end screens only, so the HUD stays clean)
  for (let i = 0; lanterns && i < 9; i++) {
    const x = 80 + i * 140, sway = Math.sin(now * 1.1 + i * 1.7) * 5;
    ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + sway, 30); ctx.stroke();
    const cols = ['#ff6b6b', '#ffb703', '#2ec4b6', '#ff9fb2'];
    const gl = ctx.createRadialGradient(x + sway, 44, 2, x + sway, 44, 30);
    gl.addColorStop(0, 'rgba(255,214,120,.4)'); gl.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = gl; ctx.fillRect(x + sway - 32, 12, 64, 64);
    ctx.beginPath(); ctx.ellipse(x + sway, 44, 12, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = cols[i % 4]; ctx.fill();
    rr(x + sway - 6, 26, 12, 5, 2, '#7a4a21'); rr(x + sway - 6, 58, 12, 5, 2, '#7a4a21');
  }
}
function panel(px, variant, now) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  rr(px - 6, PANEL_Y - 6, PW + 12, PH + 12, 18, '#f4ecd8');
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(px, PANEL_Y, PW, PH, 12); ctx.clip();
  ctx.translate(px, PANEL_Y);
  level().draw(ctx, variant ? new Set(level().diffs.map(d => d.id)) : new Set(), now);
  // found rings on both pictures
  for (const d of level().diffs) {
    if (!found.has(d.id)) continue;
    const pulse = 1 + Math.sin(now * 4 + d.x) * .05;
    ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(d.r, 44) * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(d.r, 44) * pulse + 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(51,35,10,.55)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x + Math.min(d.r, 44) * .72, d.y - Math.min(d.r, 44) * .72, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#2a9d8f'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    const cx = d.x + Math.min(d.r, 44) * .72, cy = d.y - Math.min(d.r, 44) * .72;
    ctx.beginPath(); ctx.moveTo(cx - 5.5, cy); ctx.lineTo(cx - 1.5, cy + 4.5); ctx.lineTo(cx + 6, cy - 4.5); ctx.stroke();
  }
  // hint glow
  if (hintId && now < hintUntil) {
    const d = level().diffs.find(v => v.id === hintId);
    if (d) {
      const a = .5 + .5 * Math.sin(now * 9);
      const gl = ctx.createRadialGradient(d.x, d.y, 4, d.x, d.y, 74);
      gl.addColorStop(0, `rgba(255,214,120,${.55 * a})`); gl.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = gl; ctx.fillRect(d.x - 76, d.y - 76, 152, 152);
      ctx.beginPath(); ctx.arc(d.x, d.y, 54 + Math.sin(now * 9) * 8, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,183,3,${.75 * a})`; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // wrong marks
  for (const m of wrongMarks) {
    const age = now - m.born; if (age > .9) continue;
    ctx.globalAlpha = 1 - age / .9;
    ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13);
    ctx.stroke(); ctx.globalAlpha = 1;
  }
  // mirrored keyboard crosshair
  if (cursor.show && screen === 'play') {
    ctx.strokeStyle = 'rgba(255,209,102,.95)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cursor.x, cursor.y, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cursor.x - 26, cursor.y); ctx.lineTo(cursor.x - 9, cursor.y);
    ctx.moveTo(cursor.x + 9, cursor.y); ctx.lineTo(cursor.x + 26, cursor.y);
    ctx.moveTo(cursor.x, cursor.y - 26); ctx.lineTo(cursor.x, cursor.y - 9);
    ctx.moveTo(cursor.x, cursor.y + 9); ctx.lineTo(cursor.x, cursor.y + 26);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(cursor.x, cursor.y, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166'; ctx.fill();
  }
  ctx.restore();
}
function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function hud(now) {
  text('Twin Lanterns', 34, 46, 27, '#ffe9b8', 'left', 900);
  text(`${levelIdx + 1}. ${level().name}`, 34, 76, 16, 'rgba(244,241,222,.75)', 'left', 600);
  // counter pill — the heart of the genre, always visible
  const label = `${found.size} found · ${remaining()} remain`;
  rr(W / 2 - 168, 26, 336, 46, 23, 'rgba(255,209,102,.16)');
  ctx.strokeStyle = 'rgba(255,209,102,.6)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(W / 2 - 168, 26, 336, 46, 23); ctx.stroke();
  text(label, W / 2, 50, 23, '#ffd166', 'center', 900);
  // progress dots
  const n = level().diffs.length, x0 = W / 2 - (n - 1) * 17;
  level().diffs.forEach((d, i) => {
    ctx.beginPath(); ctx.arc(x0 + i * 34, 88, 8, 0, Math.PI * 2);
    ctx.fillStyle = found.has(d.id) ? '#2ec4b6' : 'rgba(255,255,255,.22)'; ctx.fill();
    if (found.has(d.id)) text('✓', x0 + i * 34, 89, 11, '#0d2b26', 'center', 900);
  });
  // timer + score
  const urgent = timeLeft <= 20 && screen === 'play';
  text(`⏱ ${fmtTime(timeLeft)}`, W - 34, 44, 27, urgent ? '#ff8fa3' : '#f4f1de', 'right', 900);
  text(`Score ${score + campaign}${streak >= 3 ? `  ·  🔥 ${streak} streak` : ''}`,
    W - 34, 76, 16, 'rgba(244,241,222,.8)', 'right', 700);
  // timer bar
  rr(LEFT_X, PANEL_Y + PH + 22, W - 68, 10, 5, 'rgba(255,255,255,.14)');
  const frac = Math.max(0, timeLeft / level().time);
  rr(LEFT_X, PANEL_Y + PH + 22, (W - 68) * frac, 10, 5, urgent ? '#e4572e' : '#2ec4b6');
  // footer controls
  button('hint', LEFT_X, H - 56, 168, 40, `💡 Hint (${hints})`, { size: 16 });
  button('pause', LEFT_X + 182, H - 56, 128, 40, paused ? '▶ Resume' : '⏸ Pause', { size: 16 });
  button('restart', LEFT_X + 324, H - 56, 138, 40, '↻ Restart', { size: 16 });
  button('menu', W - 34 - 128, H - 56, 128, 40, '☰ Scenes', { size: 16 });
  button('mute', W - 34 - 262, H - 56, 120, 40, muted ? '🔇 Sound' : '🔊 Sound', { size: 16 });
  if (message && now < messageUntil)
    text(message, W / 2, H - 72, 17, '#ffe9b8', 'center', 700);
  else
    text('Click either picture where they differ · Arrows + Enter also work · H hint · P pause',
      W / 2, H - 72, 14.5, 'rgba(244,241,222,.55)', 'center', 600);
  if (paused) {
    ctx.fillStyle = 'rgba(10,13,26,.62)'; ctx.fillRect(0, 0, W, H);
    text('Paused', W / 2, H / 2 - 16, 52, '#ffe9b8', 'center', 900);
    text('The lanterns wait for you. Press P or Resume.', W / 2, H / 2 + 30, 18, 'rgba(244,241,222,.85)', 'center', 600);
  }
}
function fx(now) {
  particles = particles.filter(p => now - p.born < p.life);
  for (const p of particles) {
    const age = now - p.born;
    for (const px of [LEFT_X, RIGHT_X]) {
      ctx.globalAlpha = 1 - age / p.life;
      ctx.beginPath();
      ctx.arc(px + p.x + p.vx * age, PANEL_Y + p.y + p.vy * age + 90 * age * age, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.col; ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  floaters = floaters.filter(f => now - f.born < 1.25);
  for (const f of floaters) {
    const age = now - f.born;
    ctx.globalAlpha = 1 - age / 1.25;
    text(f.text, LEFT_X + f.x, PANEL_Y + f.y - age * 42, 24, f.col, 'center', 900);
    text(f.text, RIGHT_X + f.x, PANEL_Y + f.y - age * 42, 24, f.col, 'center', 900);
  }
  ctx.globalAlpha = 1;
  wrongMarks = wrongMarks.filter(m => now - m.born < .95);
}
function titleScreen(now) {
  panel(LEFT_X, false, now); panel(RIGHT_X, true, now);
  ctx.fillStyle = 'rgba(12,15,30,.68)'; ctx.fillRect(0, 0, W, H);
  text('🏮 TWIN LANTERNS 🏮', W / 2, 118, 58, '#ffe9b8', 'center', 900);
  text('Two pictures. A handful of sneaky differences. One sharp pair of eyes.',
    W / 2, 162, 20, 'rgba(244,241,222,.9)', 'center', 600);
  text('Click either picture where they differ — found spots are ringed on both.',
    W / 2, 190, 17, 'rgba(244,241,222,.7)', 'center', 600);
  text('Wrong guesses cost 5 seconds. Hints glow, but cost points. Finish fast for bonuses.',
    W / 2, 214, 17, 'rgba(244,241,222,.7)', 'center', 600);
  // scene cards
  LEVELS.forEach((lv, i) => {
    const x = 90 + i * 224, y = 258, w = 200, h = 218;
    const locked = i > unlocked && !shot;
    const hot = hover && hover.bx >= x && hover.bx <= x + w && hover.by >= y && hover.by <= y + h;
    rr(x, y, w, h, 18, hot && !locked ? 'rgba(255,209,102,.24)' : 'rgba(255,255,255,.10)');
    ctx.strokeStyle = hot && !locked ? '#ffd166' : 'rgba(255,255,255,.3)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.stroke();
    // mini preview: draw the scene scaled into the card
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x + 12, y + 12, w - 24, 118, 10); ctx.clip();
    ctx.translate(x + 12, y + 12); ctx.scale((w - 24) / PW, 118 / PH);
    lv.draw(ctx, new Set(), now);
    ctx.restore();
    text(`${i + 1}. ${lv.name}`, x + w / 2, y + 152, lv.name.length > 14 ? 15 : 18, '#ffe9b8', 'center', 900);
    text(lv.sub, x + w / 2, y + 176, 12.5, 'rgba(244,241,222,.72)', 'center', 600);
    text(locked ? '🔒 finish the scene before' : `${lv.diffs.length} differences · ${fmtTime(lv.time)}`,
      x + w / 2, y + 198, 13.5, locked ? 'rgba(244,241,222,.5)' : '#2ec4b6', 'center', 800);
    if (!locked) buttons.push({ id: 'level' + i, x, y, w, h });
  });
  button('play', W / 2 - 150, 516, 300, 58, '▶  Start — Harbor Dawn', { primary: true, size: 20 });
  text(best ? `Best campaign score: ${best}` : 'Five scenes, from a dawn harbor to an underwater garden.',
    W / 2, 606, 16, 'rgba(244,241,222,.75)', 'center', 600);
  text('Mouse or keyboard: arrows move the mirrored crosshair, Enter marks a spot · H hint · M mute',
    W / 2, 636, 14.5, 'rgba(244,241,222,.55)', 'center', 600);
}
function endScreen(now, won) {
  panel(LEFT_X, false, now); panel(RIGHT_X, true, now);
  ctx.fillStyle = 'rgba(12,15,30,.66)'; ctx.fillRect(0, 0, W, H);
  rr(W / 2 - 320, 150, 640, 420, 26, 'rgba(29,36,64,.96)');
  ctx.strokeStyle = 'rgba(255,209,102,.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(W / 2 - 320, 150, 640, 420, 26); ctx.stroke();
  if (won) {
    text('🎉 Scene complete!', W / 2, 202, 42, '#ffe9b8', 'center', 900);
    text(`${level().name} — every difference found`, W / 2, 240, 18, 'rgba(244,241,222,.85)', 'center', 600);
    const st = stars();
    text('★★★'.slice(0, st) + '☆☆☆'.slice(0, 3 - st), W / 2, 288, 46, '#ffd166', 'center', 900);
    const b = finishLevel.bonus || { timeBonus: 0, accBonus: 0 };
    const acc = clicks ? Math.round(found.size / clicks * 100) : 100;
    text(`Time left ${fmtTime(timeLeft)}  ·  bonus +${b.timeBonus}`, W / 2, 336, 18, '#f4f1de', 'center', 700);
    text(`Accuracy ${acc}% (${mistakes} wrong)  ·  bonus +${b.accBonus}`, W / 2, 366, 18, '#f4f1de', 'center', 700);
    text(`Scene score ${score}   ·   Campaign ${campaign}${best ? `   ·   Best ${best}` : ''}`,
      W / 2, 404, 19, '#2ec4b6', 'center', 900);
    if (levelIdx < LEVELS.length - 1)
      button('next', W / 2 - 260, 448, 248, 54, `▶ Next: ${LEVELS[levelIdx + 1].name}`, { primary: true, size: 17 });
    else
      text('🏆 You finished every scene — true lantern eyes!', W / 2, 474, 19, '#ffd166', 'center', 900);
    button('again', W / 2 + 12, 448, 248, 54, '↻ Play this scene again', { size: 16 });
    button('menu', W / 2 - 110, 516, 220, 44, '☰ All scenes', { size: 16 });
  } else {
    text('⏰ Out of time', W / 2, 214, 42, '#ff9fb2', 'center', 900);
    text(`${level().name} — ${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding`,
      W / 2, 258, 19, 'rgba(244,241,222,.9)', 'center', 600);
    text('The rings show what you found. The rest stay secret… this time.',
      W / 2, 292, 16, 'rgba(244,241,222,.7)', 'center', 600);
    text(`Found ${found.size} of ${level().diffs.length}  ·  Score ${score}`,
      W / 2, 340, 20, '#2ec4b6', 'center', 900);
    button('again', W / 2 - 260, 396, 248, 54, '↻ Try again', { primary: true, size: 18 });
    button('menu', W / 2 + 12, 396, 248, 54, '☰ All scenes', { size: 17 });
    button('hint-retry', W / 2 - 140, 466, 280, 44, '💡 Retry with +30s', { size: 16 });
  }
}

function draw(now) {
  buttons = [];
  backdrop(now, screen !== 'play');
  if (screen === 'title') titleScreen(now);
  else if (screen === 'play') {
    panel(LEFT_X, false, now); panel(RIGHT_X, true, now);
    // VS badge between panels
    ctx.beginPath(); ctx.arc(W / 2, PANEL_Y + PH / 2, 27, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166'; ctx.fill();
    ctx.strokeStyle = '#33230a'; ctx.lineWidth = 3; ctx.stroke();
    text('≠', W / 2, PANEL_Y + PH / 2 + 1, 30, '#33230a', 'center', 900);
    hud(now); fx(now);
  } else endScreen(now, screen === 'complete');
}

/* ---------- input ---------- */
function toGame(e) {
  const r = cv.getBoundingClientRect();
  return { bx: (e.clientX - r.left) / r.width * W, by: (e.clientY - r.top) / r.height * H };
}
cv.addEventListener('pointermove', e => { hover = toGame(e); cursor.show = false; });
cv.addEventListener('pointerdown', e => {
  cv.focus();
  const p = toGame(e); hover = p;
  for (const b of buttons) {
    if (p.bx >= b.x && p.bx <= b.x + b.w && p.by >= b.y && p.by <= b.y + b.h) {
      sfx.click(); act(b.id); return;
    }
  }
  if (screen !== 'play' || paused) return;
  for (const px of [LEFT_X, RIGHT_X]) {
    const x = p.bx - px, y = p.by - PANEL_Y;
    if (x >= 0 && x <= PW && y >= 0 && y <= PH) { guess(x, y); return; }
  }
});
function act(id) {
  if (id === 'play') startLevel(0);
  else if (id.startsWith('level')) startLevel(Number(id.slice(5)));
  else if (id === 'next') startLevel(levelIdx + 1, true);
  else if (id === 'again') startLevel(levelIdx, screen === 'complete');
  else if (id === 'hint-retry') { startLevel(levelIdx); timeLeft += 30; }
  else if (id === 'hint') useHint();
  else if (id === 'pause') paused = !paused;
  else if (id === 'restart') startLevel(levelIdx, true);
  else if (id === 'menu') { screen = 'title'; paused = false; }
  else if (id === 'mute') muted = !muted;
}
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === 'm') { muted = !muted; return; }
  if (screen === 'title' && (k === 'enter' || k === ' ')) { startLevel(0); return; }
  if ((screen === 'complete' || screen === 'timeup') && k === 'enter') {
    act(screen === 'complete' && levelIdx < LEVELS.length - 1 ? 'next' : 'again'); return;
  }
  if (screen !== 'play') return;
  if (k === 'p' || k === 'escape') { paused = !paused; return; }
  if (k === 'h') { useHint(); return; }
  if (k === 'r') { startLevel(levelIdx, true); return; }
  const step = e.shiftKey ? 42 : 16;
  if (k.startsWith('arrow')) {
    cursor.show = true;
    if (k === 'arrowleft') cursor.x -= step;
    if (k === 'arrowright') cursor.x += step;
    if (k === 'arrowup') cursor.y -= step;
    if (k === 'arrowdown') cursor.y += step;
    cursor.x = Math.max(8, Math.min(PW - 8, cursor.x));
    cursor.y = Math.max(8, Math.min(PH - 8, cursor.y));
  }
  if ((k === 'enter' || k === ' ') && cursor.show) guess(cursor.x, cursor.y);
});

/* ---------- loop ---------- */
function frame(ts) {
  const now = ts / 1000;
  if (lastTick && screen === 'play' && !paused && !shot) {
    const dt = Math.min(.1, now - lastTick);
    timeLeft -= dt; elapsed += dt;
    if (timeLeft <= 0) { timeLeft = 0; screen = 'timeup'; sfx.wrong(); }
  }
  lastTick = now;
  draw(now);
  requestAnimationFrame(frame);
}

/* ---------- screenshot poses (real game states, seeded by URL) ---------- */
if (shot === 'start') { screen = 'title'; levelIdx = 0; }
else if (shot === 'play') {
  startLevel(0);
  ['lighthouse', 'sail', 'crate'].forEach(id => found.add(id));
  score = 345; streak = 3; timeLeft = 104; clicks = 3;
  cursor = { x: 392, y: 128, show: true };
  say('Lighthouse stripes changed colour  ·  6 to go', 999);
}
else if (shot === 'market') {
  startLevel(1);
  ['moon', 'cat', 'fruit'].forEach(id => found.add(id));
  score = 330; timeLeft = 96; clicks = 4; mistakes = 1;
  hintId = 'jar'; hintUntil = performance.now() / 1000 + 999;
  say('A lantern glows near one difference… (−40)', 999);
}
else if (shot === 'sea') {
  startLevel(4);
  ['turtle', 'coral', 'starfish', 'gem'].forEach(id => found.add(id));
  score = 520; streak = 4; timeLeft = 71; clicks = 4;
  say("The turtle's shell pattern changed  ·  4 to go", 999);
}
else if (shot === 'complete') {
  startLevel(2);
  level().diffs.forEach(d => found.add(d.id));
  score = 940; timeLeft = 58; clicks = 9; mistakes = 1;
  finishLevel();
}
cv.focus();
requestAnimationFrame(frame);
