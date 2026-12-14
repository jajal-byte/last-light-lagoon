// Canvas UI for the fishing day, shop-adjacent status, and result screens.

import { hourLabel, clamp } from './config.js';
import { SPOTS } from './spots.js';
import { drawFish } from './fish-render.js';

// Keep day status and spot choice readable against every sky color.
export function drawHud(ctx, game){
  drawDayPanel(ctx, game);
  drawSpotSelector(ctx, game);
  if (!game.showShop && !game.showLog && !game.showCatch){
    drawRecentCatchStrip(ctx, game);
  }
  if (game.fight) drawTensionMeter(ctx, game.fight.tension);
  if (game.charging) drawCastMeter(ctx, game.charge);
}

function drawDayPanel(ctx, game){
  ctx.fillStyle = 'rgba(14,43,46,.88)';
  ctx.fillRect(18, 18, 224, 102);
  ctx.fillStyle = '#f7eedb';
  ctx.font = 'bold 21px system-ui';
  ctx.fillText(`DAY ${game.day}  •  ${hourLabel(game.hour)}`, 32, 45);
  ctx.font = '17px system-ui';
  ctx.fillText(`Caught ${game.catches.length}  ◉ ${game.coins}`, 32, 73);
  ctx.fillStyle = '#d3d6c3';
  ctx.font = '14px system-ui';
  ctx.fillText(`Target ${game.target} by dusk`, 32, 102);
}

// A dark plate carries current spot and the three clickable location tabs.
function drawSpotSelector(ctx, game){
  ctx.fillStyle = 'rgba(14,43,46,.84)';
  ctx.beginPath();
  ctx.roundRect(916, 18, 350, 72, 14);
  ctx.fill();

  ctx.fillStyle = '#f6ead2';
  ctx.font = 'bold 15px system-ui';
  ctx.fillText(`SPOT  ${SPOTS[game.spot].name.toUpperCase()}`, 934, 39);

  const choices = [
    { text: '1 DOCK', x: 930, width: 94 },
    { text: '2 REEDS', x: 1030, width: 102 },
    { text: '3 DEEP', x: 1138, width: 112 }
  ];

  for (let index = 0; index < choices.length; index += 1){
    const choice = choices[index];
    const selected = index === game.spot;
    ctx.fillStyle = selected ? 'rgba(130,164,117,.55)' : 'rgba(255,255,255,.07)';
    ctx.beginPath();
    ctx.roundRect(choice.x, 48, choice.width, 30, 8);
    ctx.fill();

    ctx.fillStyle = selected ? '#fff2d8' : '#c8d8cc';
    ctx.font = selected ? 'bold 15px system-ui' : '14px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(choice.text, choice.x + choice.width / 2, 68);
  }
  ctx.textAlign = 'left';
}

// Recent fish use one compact row each and disappear behind larger panels.
function drawRecentCatchStrip(ctx, game){
  const recent = game.catches.slice(-3).reverse();
  if (recent.length === 0) return;
  const stripY = 92;
  const stripHeight = 38 + recent.length * 25 + 27;

  ctx.fillStyle = 'rgba(8,31,35,.94)';
  ctx.fillRect(1018, stripY, 244, stripHeight);
  ctx.strokeStyle = '#b98855';
  ctx.lineWidth = 1;
  ctx.strokeRect(1018.5, stripY + .5, 243, stripHeight - 1);
  ctx.fillStyle = '#f6ead2';
  ctx.font = 'bold 15px system-ui';
  ctx.fillText('RECENT CATCH', 1030, stripY + 19);

  recent.forEach((catchEntry, index) => {
    ctx.font = '14px system-ui';
    ctx.fillStyle = '#e6d8bd';
    ctx.fillText(
      `${catchEntry.name} ${catchEntry.weight.toFixed(1)}kg · ${catchEntry.value} coins`,
      1030,
      stripY + 40 + index * 25
    );
  });

  ctx.fillStyle = '#c6c5a9';
  ctx.font = 'bold 14px system-ui';
  ctx.fillText(`DAY TOTAL    ${game.dayValue}`, 1030, stripY + stripHeight - 8);
}

// Fixed slack, safe, and danger fields stay visible beneath the needle.
function drawTensionMeter(ctx, tension){
  const frame = { x: 415, y: 53, width: 390, height: 32 };
  const track = { x: frame.x + 4, y: frame.y + 4, width: frame.width - 8, height: 24 };

  ctx.fillStyle = 'rgba(13,43,47,.9)';
  ctx.fillRect(frame.x, frame.y, frame.width, frame.height);
  ctx.fillStyle = '#d4d1bd';
  ctx.fillRect(track.x, track.y, track.width * .2, track.height);
  ctx.fillStyle = '#477f64';
  ctx.fillRect(track.x + track.width * .2, track.y, track.width * .52, track.height);
  ctx.fillStyle = '#b85d46';
  ctx.fillRect(track.x + track.width * .72, track.y, track.width * .28, track.height);

  const boundedTension = clamp(tension, 0, 1);
  const markerX = track.x + track.width * boundedTension;
  ctx.fillStyle = boundedTension > .72 ? '#ffc05b' : '#f8efd9';
  ctx.fillRect(markerX - 3, track.y - 3, 6, track.height + 6);
  ctx.strokeStyle = '#f8ead0';
  ctx.strokeRect(frame.x, frame.y, frame.width, frame.height);
  ctx.fillStyle = '#fff';
  ctx.font = '14px system-ui';
  ctx.fillText('LINE TENSION  •  hold to reel, release to ease', frame.x, frame.y - 8);
  if (boundedTension > .65) drawFightDramaBanner(ctx);
}

// Put cast charge in the same sky slot as tension, away from the water.
function drawCastMeter(ctx, charge){
  const amount = clamp(charge, 0, 1);
  const x = 415;
  const y = 53;
  ctx.fillStyle = 'rgba(12,39,44,.9)';
  ctx.fillRect(x, y, 390, 32);
  ctx.fillStyle = '#f0e6cd';
  ctx.font = 'bold 15px system-ui';
  ctx.fillText('CAST POWER', x, y - 8);
  ctx.fillStyle = '#d8c79d';
  ctx.fillRect(x + 4, y + 10, 382, 16);
  ctx.fillStyle = '#4d887e';
  ctx.fillRect(x + 4, y + 10, 382 * amount, 16);
}

function drawFightDramaBanner(ctx){
  ctx.fillStyle = 'rgba(111,43,34,.94)';
  ctx.beginPath();
  ctx.roundRect(482, 101, 256, 38, 19);
  ctx.fill();
  ctx.strokeStyle = '#f1b65f';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#fff0cf';
  ctx.font = 'bold 18px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('SURGING — EASE OFF!', 610, 127);
  ctx.textAlign = 'left';
}

// A real bite state gets a high contrast prompt beside the plunged bobber.
export function drawBiteCue(ctx, x, y){
  const left = clamp(x - 115, 280, 890);
  const top = clamp(y - 56, 350, 435);
  ctx.fillStyle = 'rgba(125,54,27,.96)';
  ctx.beginPath();
  ctx.roundRect(left, top, 230, 42, 20);
  ctx.fill();
  ctx.strokeStyle = '#ffd06c';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff2d1';
  ctx.font = 'bold 20px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('BITE! CLICK / SPACE', left + 115, top + 28);
  ctx.textAlign = 'left';
}

// Opening screen explains the controls and the day's three fishing windows.
export function drawTitleScreen(ctx){
  ctx.fillStyle = 'rgba(10,31,35,.72)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5ebd5';
  ctx.font = 'bold 58px Georgia';
  ctx.fillText('LAST LIGHT LAGOON', 640, 278);
  ctx.font = '20px system-ui';
  ctx.fillText('Hold to cast • click or press Space on the bite • reel in short pulls', 640, 327);
  ctx.fillStyle = '#d8d9c7';
  ctx.font = '17px system-ui';
  ctx.fillText('DOCK  ·  Dawn, 06:00–12:00', 640, 390);
  ctx.fillText('REED BEDS  ·  Morning to afternoon, 07:00–16:00', 640, 424);
  ctx.fillText('DEEP WATER  ·  Late day, 14:00–19:00', 640, 458);
  ctx.fillStyle = '#f1d8a8';
  ctx.font = 'bold 20px system-ui';
  ctx.fillText('Click or press Space to start', 640, 532);
  ctx.textAlign = 'left';
}

// End-of-day report pairs the score with the best fish and next target.
export function drawDayEnd(ctx, game){
  const bestCatch = game.bestCatch || game.catches.reduce((best, entry) => {
    return !best || entry.value > best.value ? entry : best;
  }, null);
  const bestLabel = bestCatch
    ? `${bestCatch.name}  ·  ${bestCatch.weight.toFixed(2)} kg`
    : 'No catch today';
  const stars = game.dayValue >= game.target * 2
    ? '★★★'
    : game.dayValue >= game.target ? '★★☆' : '★☆☆';

  ctx.fillStyle = 'rgba(10,31,35,.78)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5ebd5';
  ctx.font = 'bold 48px Georgia';
  ctx.fillText(`DAY ${game.day} COMPLETE`, 640, 326);
  ctx.font = '23px system-ui';
  ctx.fillText(`Day value: ${game.dayValue} coins`, 640, 375);
  ctx.fillText(`Best catch: ${bestLabel}`, 640, 416);
  ctx.fillStyle = '#f1d8a8';
  ctx.font = 'bold 25px system-ui';
  ctx.fillText(stars, 640, 462);
  ctx.fillStyle = '#e6e0cd';
  ctx.font = '18px system-ui';
  ctx.fillText(`Tomorrow's target: ${game.target + 100} coins`, 640, 504);
  ctx.fillText('Press Space to fish another day', 640, 552);
  ctx.textAlign = 'left';
}

// Hint text appears only at Deep Water during the sturgeon window.
export function drawDeepWaterHint(ctx, game){
  const duskWindow = game.hour >= 17.5 && game.hour <= 19;
  const activeFishingDay = game.mode !== 'title' && game.mode !== 'end';
  if (game.spot !== 2 || !duskWindow || !activeFishingDay) return;

  ctx.fillStyle = 'rgba(10,36,41,.62)';
  ctx.beginPath();
  ctx.roundRect(374, 744, 532, 36, 18);
  ctx.fill();
  ctx.fillStyle = '#dce7d7';
  ctx.font = '15px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('Something large moves in the deep...', 640, 768);
  ctx.textAlign = 'left';
}

// Catch card pairs species art with its weight, coin value, and record status.
export function drawCard(ctx, game){
  if (!game.showCatch) return;

  ctx.save();
  ctx.shadowColor = 'rgba(5,20,24,.48)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#f5ecd7';
  ctx.fillRect(330, 248, 620, 322);
  ctx.restore();

  ctx.strokeStyle = '#8e7656';
  ctx.lineWidth = 2;
  ctx.strokeRect(330, 248, 620, 322);
  ctx.fillStyle = '#263c36';
  ctx.font = 'bold 31px Georgia';
  ctx.fillText(game.fish.name, 365, 302);
  ctx.font = '21px system-ui';
  ctx.fillText(`${game.weight.toFixed(2)} kg`, 365, 347);
  ctx.fillText(`${game.lastValue} coins`, 365, 382);
  const habitat = SPOTS[game.spot]?.name || 'Lagoon';
  const timeName = game.hour >= 16.5 ? 'Golden Hour' : game.hour < 10 ? 'Morning' : 'Midday';
  ctx.fillStyle = '#756046';
  ctx.font = 'bold 15px system-ui';
  ctx.fillText(`${habitat} · ${timeName}`, 365, 410);

  if (game.newRecord) drawRecordBadge(ctx);
  drawFish(ctx, 785, 400, game.fish, 1.45, 0);
  ctx.fillStyle = '#756046';
  ctx.font = '16px system-ui';
  ctx.fillText('Space / click to continue', 365, 535);
}

function drawRecordBadge(ctx){
  ctx.fillStyle = '#f1d8a8';
  ctx.beginPath();
  ctx.roundRect(365, 427, 142, 32, 16);
  ctx.fill();
  ctx.fillStyle = '#684b2e';
  ctx.font = 'bold 14px system-ui';
  ctx.fillText('NEW RECORD', 379, 448);
}

// Reusable pause overlay for a short centered label and supporting line.
export function drawOverlay(ctx, title, subtitle){
  ctx.fillStyle = 'rgba(10,31,35,.72)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5ebd5';
  ctx.font = 'bold 54px Georgia';
  ctx.fillText(title, 640, 360);
  ctx.font = '20px system-ui';
  ctx.fillText(subtitle, 640, 410);
  ctx.textAlign = 'left';
}
