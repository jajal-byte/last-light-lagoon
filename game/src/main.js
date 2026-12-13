// Game input, state updates, and scene rendering

import {
  W,
  H,
  DAY_START,
  DAY_END,
  DAY_SECONDS,
  clamp
} from './config.js';
import {
  SPOTS,
  activeSpecies
} from './spots.js';
import {
  SPECIES
} from './species.js';
import {
  drawWaterScene,
  drawRipples,
  drawSplash,
  drawAngler,
  drawCreel,
  drawSplashCrown,
  drawWaterlineRipples
} from './water-render.js';
import {
  drawFish,
  drawShadow,
  drawShadowFish
} from './fish-render.js';
import {
  beginCharge,
  releaseCast,
  updateCasting,
  hookFish
} from './cast.js';
import {
  updateFight,
  releaseReel
} from './fight.js';
import {
  recordCatch,
  drawLogbook
} from './logbook.js';
import {
  drawHud,
  drawCard,
  drawOverlay,
  drawTitleScreen,
  drawDayEnd,
  drawDeepWaterHint
} from './hud.js';
import {
  buyUpgrade,
  sellAll,
  drawShop
} from './shop.js';
import {
  playSound
} from './audio.js';
import {
  stageShot
} from './shots.js';
// Canvas setup and shared game state
const canvas = document.querySelector('#game'),
ctx = canvas.getContext('2d');
let dpr = Math.min(devicePixelRatio || 1, 2);
canvas.width = W * dpr;
canvas.height = H * dpr;
ctx.scale(dpr, dpr);
const query = new URLSearchParams(location.search),
shot = query.get('shot');
const g = {
  mode: 'title',
  day: 1,
  target: 100,
  hour: 6,
  spot: 0,
  catches: [],
  bestCatch: null,
  records: {
  },
  coins: 35,
  dayValue: 0,
  rod: 0,
  line: 0,
  bait: 0,
  charge: 0,
  aimX: 650,
  charging: false,
  reeling: false,
  bobber: null,
  fishShadow: null,
  fight: null,
  showShop: false,
  showLog: false,
  showCatch: false,
  paused: false,
  elapsed: 0,
  daySeconds: DAY_SECONDS,
  time: 0,
  seed: Number(query.get('seed')) || 4097,
  message: '',
  newRecord: false
};
g.rng = () => {
  g.seed = (g.seed * 1664525 + 1013904223) >>> 0;
  return g.seed / 4294967296
};
g.sound = playSound;
if (shot) stageShot(g, shot, Number(query.get('seed')) || 731);

// Resize the logical canvas without changing its coordinates
function fit(){
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = `${W*scale}px`;
  canvas.style.height = `${H*scale}px`
}
addEventListener('resize', fit);
fit();

// Pointer coordinates and spot selection
function pointer(e){
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX -r.left) * W / r.width,
    y: (e.clientY -r.top) * H / r.height
  }
}

function spotAt(x){
  return SPOTS.reduce((best, s, i) => Math.abs(s.x -x) < Math.abs(SPOTS[best].x -x) ? i: best, 0)
}

// Day lifecycle and landed-catch processing
function startDay(){
  g.mode = 'play';
  g.target = 100 + (g.day -1) * 100;
  g.hour = DAY_START;
  g.elapsed = 0;
  g.dayValue = 0;
  g.catches = [];
  g.bestCatch = null;
  g.showCatch = false;
  g.bobber = null;
  g.message = '';
  g.frozen = false
}

function finishFish(){
  const pool = activeSpecies(SPOTS[g.spot], g.hour, SPECIES).filter(n => g.bait === 0 || g.rng() < .9 || n === 'Old Boot');
  const list = pool.map(n => SPECIES.find(f => f.name === n)).filter(Boolean);
  g.fish = list[Math.floor(g.rng() * list.length)] || SPECIES[0];
  g.weight = g.fish.min + g.rng() * (g.fish.max -g.fish.min);
  g.lastValue = recordCatch(g, g.fish, g.weight);
  g.mode = 'catch';
  g.showCatch = true;
  g.bobber = null;
  g.fishShadow = null
}

function dismissCard(){
  if (!g.showCatch) return;
  g.showCatch = false;
  if (g.fish?.name === 'Lagoon Sturgeon' || g.hour >= DAY_END){
    g.mode = 'end';
    return
  }
  g.mode = 'play';
  g.bobber = null;
  g.fishShadow = null;
  g.fight = null
}

// Mouse and keyboard controls
function inputDown(e){
  const p = pointer(e);
  g.aimX = p.x;
  if (g.mode === 'title'){
    startDay();
    return
  }
  if (g.mode === 'end'){
    g.day++;
    g.coins += 15;
    startDay();
    return
  }
  if (g.paused){
    g.paused = false;
    return
  }
  if (g.showCatch){
    dismissCard();
    return
  }
  if (g.showShop){
    if (p.x > 220 && p.x < 820){
      if (p.y > 222 && p.y < 255){
        sellAll(g);
        playSound('coin')
      }
      else if (p.y > 255 && p.y < 301) buyUpgrade(g, 'rod');
      else if (p.y < 350) buyUpgrade(g, 'line');
      else if (p.y < 405) buyUpgrade(g, 'bait')
    }
    return
  }
  if (g.mode === 'bite'){
    hookFish(g);
    return
  }
  if (g.mode === 'fight'){
    g.reeling = true;
    playSound('reel');
    return
  }
  if (p.y >= 48 && p.y <= 80 && p.x >= 930 && p.x < 1250){
    g.spot = p.x < 1025 ? 0 : p.x < 1135 ? 1 : 2;
    return
  }
  if (g.mode === 'play' && g.bobber){
    return
  }
  if (g.mode === 'play') beginCharge(g)
}

function inputUp(){
  if (g.mode === 'fight'){
    releaseReel(g);
    return
  }
  if (g.charging) releaseCast(g)
}
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId);inputDown(e)
}
);
canvas.addEventListener('pointermove', e => {
  g.aimX = pointer(e).x
}
);
canvas.addEventListener('pointerup', inputUp);
addEventListener('keydown', e => {
  if (e.repeat) return;if (e.key === 'Escape' || e.key === 'p' || e.key === 'P'){
    g.paused = !g.paused;return
  }
  if (e.key === 'Tab'){
    e.preventDefault();g.showShop = !g.showShop;g.showLog = g.showShop;return
  }
  if (g.showShop){
    if (e.key.toLowerCase() === 's'){
      sellAll(g);playSound('coin')
    }
    if (e.key.toLowerCase() === 'r') buyUpgrade(g, 'rod');if (e.key.toLowerCase() === 'l') buyUpgrade(g, 'line');if (e.key.toLowerCase() === 'b') buyUpgrade(g, 'bait');return
  }
  if (e.key === 'r' || e.key === 'R'){
    g.mode = 'title';g.paused = false;g.frozen = false;g.catches = [];g.dayValue = 0;return
  }
  if (g.showCatch){
    dismissCard();return
  }
  if (e.key === '1' || e.key === '2' || e.key === '3'){
    g.spot = Number(e.key) -1;return
  }
  if (e.code === 'Space'){
    e.preventDefault();if (g.mode === 'bite') hookFish(g);else if (g.mode === 'fight') g.reeling = true;else if (g.mode === 'play' && !g.bobber) beginCharge(g);else if (g.mode === 'title') startDay();else if (g.mode === 'end'){
      g.day++;startDay()
    }
  }
}
);
addEventListener('keyup', e => {
  if (e.code === 'Space'){
    if (g.mode === 'fight') releaseReel(g);else inputUp()
  }
}
);

// Clock and fishing simulation updates
function update(dt){
  g.time += dt;
  if (g.frozen || g.paused || g.mode === 'title' || g.mode === 'end' || g.showShop) return;
  if (g.mode === 'play' || g.mode === 'cast' || g.mode === 'bite' || g.mode === 'fight'){
    g.elapsed += dt;
    g.hour = DAY_START + g.elapsed / g.daySeconds * (DAY_END -DAY_START);
    if (g.hour >= DAY_END){
      g.hour = DAY_END;
      g.mode = 'end';
      g.bobber = null;
      return
    }
  }
  const before = g.mode;
  updateCasting(g, dt);
  if (before !== 'bite' && g.mode === 'bite'){
    const pool = activeSpecies(SPOTS[g.spot], g.hour, SPECIES).map(n => SPECIES.find(f => f.name === n)).filter(Boolean);
    g.fish = pool[Math.floor(g.rng() * pool.length)] || SPECIES[0]
  }
  if (g.mode === 'fight') updateFight(g, dt);
  if (g.mode === 'catch' && !g.showCatch) finishFish()
}

// Lagoon scene and interface rendering
function draw(t){
  ctx.clearRect(0, 0, W, H);
  drawWaterScene(ctx, g, t);
  const tip = drawAngler(ctx, g.fight?.tension || 0, g.charging);
  drawCreel(ctx, g.catches.length);
  if (g.fishShadows) for (const shadow of g.fishShadows) drawShadowFish(ctx, shadow.x, shadow.y, shadow.scale, shadow.phase);
  if (g.fishShadow && g.bobber){
    drawShadow(ctx, g.fishShadow.x, g.fishShadow.y);
    if (g.mode === 'fight' || g.mode === 'bite') drawFish(ctx, g.fishShadow.x, g.fishShadow.y -14, g.fish, .6, g.time * 5)
  }
  if (g.coverStaging && g.fish){
    const fx = 780,
    fy = 429,
    scale = 2,
    angle = .34,
    localX = 64,
    localY = 2;
    const mouthX = fx -scale * localX * Math.cos(angle) -scale * localY * Math.sin(angle),
    mouthY = fy -scale * localX * Math.sin(angle) + scale * localY * Math.cos(angle);
    drawSplashCrown(ctx, fx, 406);
    drawWaterlineRipples(ctx, fx, 457);
    ctx.strokeStyle = '#f3ead7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(520, 311, mouthX, mouthY);
    ctx.stroke();
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(angle);
    ctx.scale( -scale, scale);
    drawFish(ctx, 0, 0, g.fish, 1, g.time * 7);
    ctx.restore();
    ctx.strokeStyle = '#9b5935';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mouthX + 3, mouthY + 2, 5, .2, Math.PI * 1.6);
    ctx.stroke();
    ctx.fillStyle = '#d68f4a';
    ctx.beginPath();
    ctx.arc(mouthX, mouthY, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  else if (g.mode === 'fight' && g.fish){
    const fx = (g.bobber?.x ?? 650) + (1 -(g.fight?.distance ?? .5)) * 170 + (g.fight?.runDir || 1) * 12,
    fy = g.fight?.deep ? 476: 433,
    scale = 1.2,
    mouthX = fx + 64 * scale,
    mouthY = fy + 2;
    ctx.strokeStyle = '#f3ead7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + mouthX) / 2, tip.y -90, mouthX, mouthY);
    ctx.stroke();
    drawFish(ctx, fx, fy, g.fish, scale, g.time * 7);
    if (g.fight?.run < .25) drawSplash(ctx, fx, fy -8, 1.5)
  }
  else if (g.bobber){
    drawRipples(ctx, g.bobber.x, g.bobber.y + 8, 18 + Math.sin(g.time * 3) * 3, .6);
    ctx.strokeStyle = '#f3ead7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + g.bobber.x) / 2, tip.y -20 + (g.fight?.tension || 0) * 80, g.bobber.x, g.bobber.y);
    ctx.stroke();
    ctx.fillStyle = g.mode === 'bite' ? '#ffc05b': '#e7ead5';
    ctx.beginPath();
    ctx.ellipse(g.bobber.x, g.bobber.y, 8, 13, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#db6850';
    ctx.fillRect(g.bobber.x -2, g.bobber.y -14, 4, 10);
    if (g.mode === 'bite'){
      ctx.fillStyle = '#ffc05b';
      ctx.font = 'bold 40px system-ui';
      ctx.fillText('!', g.bobber.x + 19, g.bobber.y -24)
    }
  }
  if (g.aimY){
    ctx.strokeStyle = 'rgba(238,241,216,.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(g.aimX, g.aimY, 13, 0, Math.PI * 2);
    ctx.moveTo(g.aimX -20, g.aimY);
    ctx.lineTo(g.aimX + 20, g.aimY);
    ctx.moveTo(g.aimX, g.aimY -20);
    ctx.lineTo(g.aimX, g.aimY + 20);
    ctx.stroke()
  }
  drawHud(ctx, g);
  if (g.showLog) drawLogbook(ctx, g);
  if (g.showShop) drawShop(ctx, g);
  drawDeepWaterHint(ctx, g);
  drawCard(ctx, g);
  if (g.mode === 'title') drawTitleScreen(ctx);
  if (g.mode === 'end') drawDayEnd(ctx, g);
  if (g.paused) drawOverlay(ctx, 'PAUSED', 'P or Esc to return');
  if (g.message && !g.showCatch){
    ctx.fillStyle = '#f7ead1';
    ctx.font = '17px system-ui';
    ctx.fillText(g.message, 470, 740)
  }
  requestAnimationFrame(draw)
}
let last = performance.now();

function loop(now){
  const dt = Math.min(.05, (now -last) / 1000);
  last = now;
  update(dt);
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop);
requestAnimationFrame(draw);
