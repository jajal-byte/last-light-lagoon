// HUD, catch card, and end-state overlays

import {
  hourLabel,
  clamp
} from './config.js';
import {
  SPOTS
} from './spots.js';
import {
  drawFish
} from './fish-render.js';

export function drawHud(c, g){
  c.fillStyle = 'rgba(14,43,46,.88)';
  c.fillRect(18, 18, 270, 102);
  c.fillStyle = '#f7eedb';
  c.font = 'bold 21px system-ui';
  c.fillText(`DAY ${g.day}  •  ${hourLabel(g.hour)}`, 34, 45);
  c.font = '17px system-ui';
  c.fillText(`Caught ${g.catches.length}     ◉ ${g.coins}`, 34, 73);
  c.fillStyle = '#d3d6c3';
  c.font = '14px system-ui';
  c.fillText(`Target ${g.target} by dusk`, 34, 102);

  // Spot selector sits on a dark plate for sky contrast.
  c.fillStyle = 'rgba(14,43,46,.84)';
  c.beginPath();
  c.roundRect(916, 18, 350, 72, 14);
  c.fill();
  c.fillStyle = '#f6ead2';
  c.font = 'bold 13px system-ui';
  c.fillText(`SPOT  ${SPOTS[g.spot].name.toUpperCase()}`, 934, 39);
  const tabs = [
    { label: '1 DOCK', x: 930, width: 94 },
    { label: '2 REEDS', x: 1030, width: 102 },
    { label: '3 DEEP', x: 1138, width: 112 }
  ];
  tabs.forEach((tab, index) => {
    c.fillStyle = index === g.spot ? 'rgba(130,164,117,.55)' : 'rgba(255,255,255,.07)';
    c.beginPath();
    c.roundRect(tab.x, 48, tab.width, 30, 8);
    c.fill();
    c.fillStyle = index === g.spot ? '#fff2d8' : '#c8d8cc';
    c.font = index === g.spot ? 'bold 14px system-ui' : '13px system-ui';
    c.textAlign = 'center';
    c.fillText(tab.label, tab.x + tab.width / 2, 68);
  });
  c.textAlign = 'left';
  if (!g.showShop && !g.showLog && !g.showCatch){
    const recent = g.catches.slice( -3).reverse(),
    stripH = 38 + recent.length * 25 + 27,
    stripY = 92;
    c.fillStyle = 'rgba(12,42,46,.56)';
    c.fillRect(1018, stripY, 244, stripH);
    c.fillStyle = '#f6ead2';
    c.font = 'bold 13px system-ui';
    c.fillText('RECENT CATCH', 1030, stripY + 19);
    recent.forEach((f, i) => {
      c.font = '13px system-ui';c.fillStyle = '#e6d8bd';c.fillText(`${f.name} ${f.weight.toFixed(1)}kg · ${f.value} coins`, 1030, stripY + 40 + i * 25)
    }
    );
    c.fillStyle = '#c6c5a9';
    c.font = 'bold 13px system-ui';
    c.fillText(`DAY TOTAL    ${g.dayValue}`, 1030, stripY + stripH -8)
  }
  if (g.fight){
    const x = 415,
    y = 53,
    w = 390,
    barX = x + 4,
    barY = y + 4,
    barW = w -8;
    c.fillStyle = 'rgba(13,43,47,.9)';
    c.fillRect(x, y, w, 32);
    c.fillStyle = '#d4d1bd';
    c.fillRect(barX, barY, barW * .2, 24);
    c.fillStyle = '#477f64';
    c.fillRect(barX + barW * .2, barY, barW * .52, 24);
    c.fillStyle = '#b85d46';
    c.fillRect(barX + barW * .72, barY, barW * .28, 24);
    const marker = barX + barW * g.fight.tension;
    c.fillStyle = g.fight.tension > .72 ? '#ffc05b': '#f8efd9';
    c.fillRect(marker -3, barY -3, 6, 30);
    c.strokeStyle = '#f8ead0';
    c.strokeRect(x, y, w, 32);
    c.fillStyle = '#fff';
    c.font = '14px system-ui';
    c.fillText('LINE TENSION  •  hold to reel, release to ease', x, y -8)
  }
  if (g.charging){
    c.fillStyle = 'rgba(12,39,44,.9)';
    c.fillRect(470, 658, 330, 34);
    c.fillStyle = '#f0e6cd';
    c.fillText('CAST POWER', 481, 651);
    c.fillStyle = '#d8c79d';
    c.fillRect(480, 666, 310, 12);
    c.fillStyle = '#4d887e';
    c.fillRect(480, 666, 310 * clamp(g.charge, 0, 1), 12)
  }
}

// Title instructions and spot timing guide.
export function drawTitleScreen(c){
  c.fillStyle = 'rgba(10,31,35,.72)';
  c.fillRect(0, 0, 1280, 800);
  c.textAlign = 'center';
  c.fillStyle = '#f5ebd5';
  c.font = 'bold 58px Georgia';
  c.fillText('LAST LIGHT LAGOON', 640, 278);
  c.font = '20px system-ui';
  c.fillText('Hold to cast • click or press Space on the bite • reel in short pulls', 640, 327);
  c.fillStyle = '#d8d9c7';
  c.font = '17px system-ui';
  c.fillText('DOCK  ·  Dawn, 06:00–12:00', 640, 390);
  c.fillText('REED BEDS  ·  Morning to afternoon, 07:00–16:00', 640, 424);
  c.fillText('DEEP WATER  ·  Late day, 14:00–19:00', 640, 458);
  c.fillStyle = '#f1d8a8';
  c.font = 'bold 20px system-ui';
  c.fillText('Click or press Space to start', 640, 532);
  c.textAlign = 'left';
}

// Daily score, best catch, and tomorrow's rising target.
export function drawDayEnd(c, g){
  const best = g.bestCatch || g.catches.reduce((top, fish) => !top || fish.value > top.value ? fish : top, null);
  const bestText = best ? `${best.name}  ·  ${best.weight.toFixed(2)} kg` : 'No catch today';
  const stars = g.dayValue >= g.target * 2 ? '★★★' : g.dayValue >= g.target ? '★★☆' : '★☆☆';
  c.fillStyle = 'rgba(10,31,35,.78)';
  c.fillRect(0, 0, 1280, 800);
  c.textAlign = 'center';
  c.fillStyle = '#f5ebd5';
  c.font = 'bold 48px Georgia';
  c.fillText(`DAY ${g.day} COMPLETE`, 640, 326);
  c.font = '23px system-ui';
  c.fillText(`Day value: ${g.dayValue} coins`, 640, 375);
  c.fillText(`Best catch: ${bestText}`, 640, 416);
  c.fillStyle = '#f1d8a8';
  c.font = 'bold 25px system-ui';
  c.fillText(stars, 640, 462);
  c.fillStyle = '#e6e0cd';
  c.font = '18px system-ui';
  c.fillText(`Tomorrow's target: ${g.target + 100} coins`, 640, 504);
  c.fillText('Press Space to fish another day', 640, 552);
  c.textAlign = 'left';
}

// Dusk hint appears only at the deep-water legendary window.
export function drawDeepWaterHint(c, g){
  if (g.spot !== 2 || g.hour < 17.5 || g.hour > 19 || g.mode === 'title' || g.mode === 'end') return;
  c.fillStyle = 'rgba(10,36,41,.62)';
  c.beginPath();
  c.roundRect(374, 744, 532, 36, 18);
  c.fill();
  c.fillStyle = '#dce7d7';
  c.font = '15px system-ui';
  c.textAlign = 'center';
  c.fillText('Something large moves in the deep...', 640, 768);
  c.textAlign = 'left';
}

export function drawCard(c, g){
  if (!g.showCatch) return;
  c.save();
  c.shadowColor = 'rgba(5,20,24,.48)';
  c.shadowBlur = 28;
  c.shadowOffsetY = 12;
  c.fillStyle = '#f5ecd7';
  c.fillRect(330, 248, 620, 300);
  c.restore();
  c.strokeStyle = '#8e7656';
  c.lineWidth = 2;
  c.strokeRect(330, 248, 620, 300);
  c.fillStyle = '#263c36';
  c.font = 'bold 31px Georgia';
  c.fillText(g.fish.name, 365, 302);
  c.font = '21px system-ui';
  c.fillText(`${g.weight.toFixed(2)} kg`, 365, 347);
  c.fillText(`${g.lastValue} coins`, 365, 382);
  if (g.newRecord){
    c.fillStyle = '#f1d8a8';
    c.beginPath();
    c.roundRect(365, 405, 158, 34, 17);
    c.fill();
    c.fillStyle = '#684b2e';
    c.font = 'bold 15px system-ui';
    c.fillText('NEW RECORD', 381, 428)
  }
  drawFish(c, 785, 400, g.fish, 1.45, 0);
  c.fillStyle = '#756046';
  c.font = '15px system-ui';
  c.fillText('Space / click to continue', 365, 515)
}

export function drawOverlay(c, title, sub){
  c.fillStyle = 'rgba(10,31,35,.72)';
  c.fillRect(0, 0, 1280, 800);
  c.textAlign = 'center';
  c.fillStyle = '#f5ebd5';
  c.font = 'bold 54px Georgia';
  c.fillText(title, 640, 360);
  c.font = '20px system-ui';
  c.fillText(sub, 640, 410);
  c.textAlign = 'left'
}
