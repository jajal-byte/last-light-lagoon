// Game orchestration: input, time, fishing states, and the rendered frame.

import { W, H, DAY_START, DAY_END, DAY_SECONDS, clamp } from './config.js';
import { SPOTS, activeSpecies } from './spots.js';
import { SPECIES } from './species.js';
import {
  drawWaterScene,
  drawRipples,
  drawSplash,
  drawAngler,
  drawCreel,
  drawSplashCrown,
  drawWaterlineRipples
} from './water-render.js';
import { drawFish, drawShadow, drawShadowFish } from './fish-render.js';
import { beginCharge, releaseCast, updateCasting, hookFish } from './cast.js';
import { updateFight, releaseReel } from './fight.js';
import { recordCatch, drawLogbook } from './logbook.js';
import {
  drawHud,
  drawCard,
  drawOverlay,
  drawTitleScreen,
  drawDayEnd,
  drawDeepWaterHint
} from './hud.js';
import { buyUpgrade, sellAll, drawShop } from './shop.js';
import { playSound } from './audio.js';
import { stageShot } from './shots.js';

// Create the fixed logical canvas and the shared fishing-day state.
const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const pixelRatio = Math.min(devicePixelRatio || 1, 2);
canvas.width = W * pixelRatio;
canvas.height = H * pixelRatio;
ctx.scale(pixelRatio, pixelRatio);

const search = new URLSearchParams(location.search);
const shotMode = search.get('shot');
const game = {
  mode: 'title',
  day: 1,
  target: 100,
  hour: DAY_START,
  spot: 0,
  catches: [],
  bestCatch: null,
  records: {},
  coins: 35,
  dayValue: 0,
  rod: 0,
  line: 0,
  bait: 0,
  charge: 0,
  aimX: 650,
  aimY: 0,
  charging: false,
  reeling: false,
  bobber: null,
  fishShadow: null,
  fight: null,
  fish: null,
  showShop: false,
  showLog: false,
  showCatch: false,
  paused: false,
  elapsed: 0,
  daySeconds: DAY_SECONDS,
  time: 0,
  seed: Number(search.get('seed')) || 4097,
  message: '',
  newRecord: false
};

game.rng = () => {
  game.seed = (game.seed * 1664525 + 1013904223) >>> 0;
  return game.seed / 4294967296;
};
game.sound = playSound;

if (shotMode) {
  stageShot(game, shotMode, Number(search.get('seed')) || 731);
}

// Keep the 1280 by 800 drawing surface centered and proportional.
function resizeCanvas(){
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
}

addEventListener('resize', resizeCanvas);
resizeCanvas();

// Convert pointer events into game coordinates and pick a spot tab.
function pointerPosition(event){
  const bounds = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - bounds.left) * W / bounds.width,
    y: (event.clientY - bounds.top) * H / bounds.height
  };
}

function selectSpotNear(x){
  return SPOTS.reduce((closest, spot, index) => {
    const distance = Math.abs(spot.x - x);
    const closestDistance = Math.abs(SPOTS[closest].x - x);
    return distance < closestDistance ? index : closest;
  }, 0);
}

// Reset the current day's catch and raise the next day's target.
function startFishingDay(){
  game.mode = 'play';
  game.target = 100 + (game.day - 1) * 100;
  game.hour = DAY_START;
  game.elapsed = 0;
  game.dayValue = 0;
  game.catches = [];
  game.bestCatch = null;
  game.showCatch = false;
  game.bobber = null;
  game.fishShadow = null;
  game.fight = null;
  game.message = '';
  game.frozen = false;
}

// Choose the catch from fish active in the selected spot at the bite hour.
function landCatch(){
  const availableNames = activeSpecies(SPOTS[game.spot], game.hour, SPECIES);
  const eligibleNames = availableNames.filter(name => {
    return game.bait === 0 || game.rng() < .9 || name === 'Old Boot';
  });
  const fishPool = eligibleNames
    .map(name => SPECIES.find(species => species.name === name))
    .filter(Boolean);

  game.fish = fishPool[Math.floor(game.rng() * fishPool.length)] || SPECIES[0];
  game.weight = game.fish.min + game.rng() * (game.fish.max - game.fish.min);
  game.lastValue = recordCatch(game, game.fish, game.weight);
  game.mode = 'catch';
  game.showCatch = true;
  game.bobber = null;
  game.fishShadow = null;
}

// Close the catch panel and return to fishing or the day result.
function closeCatchCard(){
  if (!game.showCatch) return;

  game.showCatch = false;
  if (game.fish?.name === 'Lagoon Sturgeon' || game.hour >= DAY_END){
    game.mode = 'end';
    return;
  }

  game.mode = 'play';
  game.bobber = null;
  game.fishShadow = null;
  game.fight = null;
}

// Handle clicks on the shop, fishing water, and spot selector.
function handlePointerDown(event){
  const point = pointerPosition(event);
  game.aimX = point.x;

  if (game.mode === 'title'){
    startFishingDay();
    return;
  }
  if (game.mode === 'end'){
    advanceToTomorrow();
    return;
  }
  if (game.paused){
    game.paused = false;
    return;
  }
  if (game.showCatch){
    closeCatchCard();
    return;
  }
  if (game.showShop){
    handleShopClick(point);
    return;
  }
  if (game.mode === 'bite'){
    hookFish(game);
    return;
  }
  if (game.mode === 'fight'){
    game.reeling = true;
    playSound('reel');
    return;
  }
  if (point.y >= 48 && point.y <= 80 && point.x >= 930 && point.x < 1250){
    game.spot = point.x < 1025 ? 0 : point.x < 1135 ? 1 : 2;
    return;
  }
  if (game.mode === 'play' && !game.bobber){
    beginCharge(game);
  }
}

function handleShopClick(point){
  if (point.x < 220 || point.x > 820) return;

  if (point.y > 222 && point.y < 255){
    sellAll(game);
    playSound('coin');
  }
  else if (point.y > 255 && point.y < 301) buyUpgrade(game, 'rod');
  else if (point.y < 350) buyUpgrade(game, 'line');
  else if (point.y < 405) buyUpgrade(game, 'bait');
}

function handlePointerUp(){
  if (game.mode === 'fight'){
    releaseReel(game);
    return;
  }
  if (game.charging) releaseCast(game);
}

function advanceToTomorrow(){
  game.day += 1;
  game.coins += 15;
  startFishingDay();
}

canvas.addEventListener('pointerdown', event => {
  canvas.setPointerCapture(event.pointerId);
  handlePointerDown(event);
});
canvas.addEventListener('pointermove', event => {
  game.aimX = pointerPosition(event).x;
});
canvas.addEventListener('pointerup', handlePointerUp);

// Keyboard controls support spot choice, reeling, shops, and restart.
addEventListener('keydown', event => {
  if (event.repeat) return;

  if (event.key === 'Escape' || event.key === 'p' || event.key === 'P'){
    game.paused = !game.paused;
    return;
  }
  if (event.key === 'Tab'){
    event.preventDefault();
    game.showShop = !game.showShop;
    game.showLog = game.showShop;
    return;
  }
  if (game.showShop){
    handleShopKey(event.key);
    return;
  }
  if (event.key === 'r' || event.key === 'R'){
    game.mode = 'title';
    game.paused = false;
    game.frozen = false;
    game.catches = [];
    game.bestCatch = null;
    game.dayValue = 0;
    return;
  }
  if (game.showCatch){
    closeCatchCard();
    return;
  }
  if (event.key === '1' || event.key === '2' || event.key === '3'){
    game.spot = Number(event.key) - 1;
    return;
  }
  if (event.code === 'Space') handleSpaceDown(event);
});

function handleShopKey(key){
  const command = key.toLowerCase();
  if (command === 's'){
    sellAll(game);
    playSound('coin');
  }
  if (command === 'r') buyUpgrade(game, 'rod');
  if (command === 'l') buyUpgrade(game, 'line');
  if (command === 'b') buyUpgrade(game, 'bait');
}

function handleSpaceDown(event){
  event.preventDefault();
  if (game.mode === 'bite') hookFish(game);
  else if (game.mode === 'fight') game.reeling = true;
  else if (game.mode === 'play' && !game.bobber) beginCharge(game);
  else if (game.mode === 'title') startFishingDay();
  else if (game.mode === 'end') advanceToTomorrow();
}

addEventListener('keyup', event => {
  if (event.code !== 'Space') return;
  if (game.mode === 'fight') releaseReel(game);
  else handlePointerUp();
});

// Advance the day clock and fishing states with a capped frame delta.
function updateGame(deltaSeconds){
  game.time += deltaSeconds;
  if (game.frozen || game.paused || game.mode === 'title' || game.mode === 'end' || game.showShop) return;

  if (['play', 'cast', 'bite', 'fight'].includes(game.mode)){
    game.elapsed += deltaSeconds;
    game.hour = DAY_START + game.elapsed / game.daySeconds * (DAY_END - DAY_START);
    if (game.hour >= DAY_END){
      game.hour = DAY_END;
      game.mode = 'end';
      game.bobber = null;
      return;
    }
  }

  const modeBeforeCastUpdate = game.mode;
  updateCasting(game, deltaSeconds);
  if (modeBeforeCastUpdate !== 'bite' && game.mode === 'bite') chooseHookFish();
  if (game.mode === 'fight') updateFight(game, deltaSeconds);
  if (game.mode === 'catch' && !game.showCatch) landCatch();
}

function chooseHookFish(){
  const names = activeSpecies(SPOTS[game.spot], game.hour, SPECIES);
  const fishPool = names.map(name => SPECIES.find(species => species.name === name)).filter(Boolean);
  game.fish = fishPool[Math.floor(game.rng() * fishPool.length)] || SPECIES[0];
}

// Render the scene, the active fishing line, and the HUD layers.
function drawFrame(timestamp){
  ctx.clearRect(0, 0, W, H);
  drawWaterScene(ctx, game, timestamp);

  const rodTip = drawAngler(ctx, game.fight?.tension || 0, game.charging);
  drawCreel(ctx, game.catches.length);
  drawApproachingFish();

  if (game.coverStaging && game.fish) drawStagedPike(rodTip);
  else if (game.mode === 'fight' && game.fish) drawFightingFish(rodTip);
  else if (game.bobber) drawBobberAndLine(rodTip);

  drawAimMarker();
  drawHud(ctx, game);
  if (game.showLog) drawLogbook(ctx, game);
  if (game.showShop) drawShop(ctx, game);
  drawDeepWaterHint(ctx, game);
  drawCard(ctx, game);

  if (game.mode === 'title') drawTitleScreen(ctx);
  if (game.mode === 'end') drawDayEnd(ctx, game);
  if (game.paused) drawOverlay(ctx, 'PAUSED', 'P or Esc to return');
  if (game.message && !game.showCatch) drawMessage(game.message);

  requestAnimationFrame(drawFrame);
}

function drawApproachingFish(){
  if (game.fishShadows){
    for (const shadow of game.fishShadows){
      drawShadowFish(ctx, shadow.x, shadow.y, shadow.scale, shadow.phase);
    }
  }
  if (!game.fishShadow || !game.bobber) return;

  drawShadow(ctx, game.fishShadow.x, game.fishShadow.y);
  if (game.mode === 'fight' || game.mode === 'bite'){
    drawFish(ctx, game.fishShadow.x, game.fishShadow.y - 14, game.fish, .6, game.time * 5);
  }
}

function drawStagedPike(rodTip){
  const fishCenter = { x: 780, y: 429 };
  const rotation = .34;
  const fishScale = 2;
  const snout = { x: 64, y: 2 };
  const mouth = {
    x: fishCenter.x - fishScale * snout.x * Math.cos(rotation) - fishScale * snout.y * Math.sin(rotation),
    y: fishCenter.y - fishScale * snout.x * Math.sin(rotation) + fishScale * snout.y * Math.cos(rotation)
  };

  drawSplashCrown(ctx, fishCenter.x, 406);
  drawWaterlineRipples(ctx, fishCenter.x, 457);
  drawTautLine(rodTip, mouth, 520, 311, 2.5);

  ctx.save();
  ctx.translate(fishCenter.x, fishCenter.y);
  ctx.rotate(rotation);
  ctx.scale(-fishScale, fishScale);
  drawFish(ctx, 0, 0, game.fish, 1, game.time * 7);
  ctx.restore();

  drawLure(mouth);
}

function drawFightingFish(rodTip){
  const fishX = (game.bobber?.x ?? 650)
    + (1 - (game.fight?.distance ?? .5)) * 170
    + (game.fight?.runDir || 1) * 12;
  const fishY = game.fight?.deep ? 476 : 433;
  const fishScale = 1.2;
  const mouth = { x: fishX + 64 * fishScale, y: fishY + 2 };

  drawTautLine(rodTip, mouth, (rodTip.x + mouth.x) / 2, rodTip.y - 90);
  drawFish(ctx, fishX, fishY, game.fish, fishScale, game.time * 7);
  if (game.fight?.run < .25) drawSplash(ctx, fishX, fishY - 8, 1.5);
}

function drawBobberAndLine(rodTip){
  const bobber = game.bobber;
  drawRipples(ctx, bobber.x, bobber.y + 8, 18 + Math.sin(game.time * 3) * 3, .6);
  drawTautLine(rodTip, bobber, (rodTip.x + bobber.x) / 2, rodTip.y - 20);

  ctx.fillStyle = game.mode === 'bite' ? '#ffc05b' : '#e7ead5';
  ctx.beginPath();
  ctx.ellipse(bobber.x, bobber.y, 8, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#db6850';
  ctx.fillRect(bobber.x - 2, bobber.y - 14, 4, 10);

  if (game.mode === 'bite'){
    ctx.fillStyle = '#ffc05b';
    ctx.font = 'bold 40px system-ui';
    ctx.fillText('!', bobber.x + 19, bobber.y - 24);
  }
}

function drawTautLine(rodTip, endpoint, controlX, controlY, width = 2){
  ctx.strokeStyle = '#f3ead7';
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(rodTip.x, rodTip.y);
  ctx.quadraticCurveTo(controlX, controlY, endpoint.x, endpoint.y);
  ctx.stroke();
}

function drawLure(mouth){
  ctx.strokeStyle = '#9b5935';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(mouth.x + 3, mouth.y + 2, 5, .2, Math.PI * 1.6);
  ctx.stroke();
  ctx.fillStyle = '#d68f4a';
  ctx.beginPath();
  ctx.arc(mouth.x, mouth.y, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawAimMarker(){
  if (!game.aimY) return;
  ctx.strokeStyle = 'rgba(238,241,216,.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(game.aimX, game.aimY, 13, 0, Math.PI * 2);
  ctx.moveTo(game.aimX - 20, game.aimY);
  ctx.lineTo(game.aimX + 20, game.aimY);
  ctx.moveTo(game.aimX, game.aimY - 20);
  ctx.lineTo(game.aimX, game.aimY + 20);
  ctx.stroke();
}

function drawMessage(message){
  ctx.fillStyle = '#f7ead1';
  ctx.font = '17px system-ui';
  ctx.fillText(message, 470, 740);
}

// Run simulation and rendering on separate animation callbacks.
let previousFrame = performance.now();
function animationTick(now){
  const deltaSeconds = Math.min(.05, (now - previousFrame) / 1000);
  previousFrame = now;
  updateGame(deltaSeconds);
  requestAnimationFrame(animationTick);
}

requestAnimationFrame(animationTick);
requestAnimationFrame(drawFrame);
