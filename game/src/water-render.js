// Sky, water, dock, and angler rendering

import {
  W,
  H,
  clamp,
  lerp
} from './config.js';

// Time-shifted sky, distant shore, and layered water
export function drawWaterScene(ctx, game, t = 0){
  const hour = Number.isFinite(game.hour) ? clamp(game.hour, 6, 19): 12;
  const day = clamp((hour -6) / 13, 0, 1);
  const dawn = clamp(1 -Math.abs(hour -6.5) / 2.6, 0, 1);
  const dusk = clamp((hour -16) / 3, 0, 1);
  const sunX = 130 + day * 1030;
  const sunY = lerp(178, 325, Math.abs(day -.5) * 1.8);
  const sky = ctx.createLinearGradient(0, 0, 0, 430);
  const colors = skyColorsAtHour(hour);
  addSafeColorStop(sky, 0, colors[0], '#91c5dc');
  addSafeColorStop(sky, .58, colors[1], '#c5e4e9');
  addSafeColorStop(sky, 1, colors[2], '#e8eee0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  drawSun(ctx, sunX, sunY);
  ctx.fillStyle = '#52696a';
  ctx.beginPath();
  ctx.moveTo(0, 350);
  for (let x = 0;x <= W;x += 90) ctx.lineTo(x, 280 + Math.sin(x * .013) * 35);
  ctx.lineTo(W, 430);
  ctx.lineTo(0, 430);
  ctx.fill();
  ctx.fillStyle = '#405c55';
  ctx.beginPath();
  ctx.moveTo(0, 390);
  for (let x = 0;x <= W;x += 36) ctx.lineTo(x, 330 + Math.sin(x * .032) * 17);
  ctx.lineTo(W, 450);
  ctx.lineTo(0, 450);
  ctx.fill();
  for (let i = 0;i < 4;i++){
    ctx.fillStyle = `rgba(247,239,212,${.1-i*.015})`;
    ctx.fillRect(0, 370 + i * 22, W, 10)
  }
  const water = ctx.createLinearGradient(0, 405, 0, H);
  water.addColorStop(0, '#348486');
  water.addColorStop(.18, '#1e666d');
  water.addColorStop(.55, '#15545a');
  water.addColorStop(1, '#0a303d');
  ctx.fillStyle = water;
  ctx.fillRect(0, 405, W, H -405);
  const depth = ctx.createLinearGradient(0, 405, 0, H);
  depth.addColorStop(0, 'rgba(11,56,65,0)');
  depth.addColorStop(.35, 'rgba(8,43,53,.12)');
  depth.addColorStop(1, 'rgba(3,24,36,.47)');
  ctx.fillStyle = depth;
  ctx.fillRect(0, 405, W, H -405);
  drawSunReflection(ctx, sunX, t);
  for (let band = 0;band < 8;band++){
    const y = 431 + band * 42;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0;x <= W;x += 40) ctx.lineTo(x, y + Math.sin(x * .018 + t * .001 + band) * 5);
    ctx.strokeStyle = `rgba(122,201,189,${.12-band*.008})`;
    ctx.lineWidth = band % 3 === 0 ? 3: 1.4;
    ctx.stroke()
  }
  for (let i = 0;i < 90;i++){
    let x = (i * 197 + Math.sin(t * .0005 + i) * 26) % W,
    y = 430 + (i * 83) % 350,
    near = Math.max(0, 1 -Math.abs(x -sunX) / 230);
    ctx.strokeStyle = `rgba(${Math.round(173+75*near)},${Math.round(221+22*near)},${Math.round(207-45*near)},${.13+(i%4)*.028+near*.3})`;
    ctx.lineWidth = 1 + (i % 3) * .4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 12 + (i % 7) * 3 + near * 10, y);
    ctx.stroke()
  }
  if (game.spot === 1) drawReeds(ctx, t);
  drawDock(ctx, game.spot);
}

// Sun disc, reflection, and shoreline plants
function drawSun(c, x, y){
  const glow = c.createRadialGradient(x, y, 9, x, y, 100);
  glow.addColorStop(0, 'rgba(255,239,193,.4)');
  glow.addColorStop(1, 'rgba(255,231,183,0)');
  c.fillStyle = glow;
  c.fillRect(x -100, y -100, 200, 200);
  c.fillStyle = '#fff0cf';
  c.beginPath();
  c.arc(x, y, 25, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(255,248,222,.7)';
  c.beginPath();
  c.arc(x -5, y -6, 17, 0, Math.PI * 2);
  c.fill()
}

function drawSunReflection(c, x, t){
  const rg = c.createLinearGradient(0, 405, 0, 640);
  rg.addColorStop(0, 'rgba(255,231,180,.26)');
  rg.addColorStop(1, 'rgba(255,231,180,0)');
  c.fillStyle = rg;
  for (let i = 0;i < 15;i++){
    const width = 34 + (i % 4) * 21,
    offset = Math.sin(i * 3 + t * .001) * 38;
    c.fillRect(x -width / 2 + offset, 414 + i * 14, width, 2 + (i % 3))
  }
}

function drawReeds(c, t){
  for (const base of [428, 475, 530, 1050, 1110, 1175]) for (let i = 0;i < 5;i++){
    const x = base + i * 7,
    y = 436 + (i % 3) * 5,
    sway = Math.sin(t * .001 + base + i) * 5;
    c.strokeStyle = i % 2 ? '#577653': '#687d54';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x, y + 45);
    c.quadraticCurveTo(x + sway, y + 15, x + sway * 1.5, y -12 -(i % 3) * 5);
    c.stroke();
    c.fillStyle = '#81905b';
    c.beginPath();
    c.ellipse(x + sway * 1.5, y -13 -(i % 3) * 5, 3, 9, -.2, 0, Math.PI * 2);
    c.fill()
  }
}

function parseColor(color){
  if (typeof color !== 'string') return null;
  if (color[0] === '#' && color.length === 7){
    const channels = [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16));
    return channels.every(Number.isFinite) ? channels: null;
  }
  if (color.startsWith('rgb(') && color.endsWith(')')){
    const channels = color.slice(4, -1).split(',').map(part => Number(part.trim()));
    return channels.length === 3 && channels.every(Number.isFinite)
       ? channels.map(channel => clamp(channel, 0, 255))
      : null;
  }
  return null;
}

export function mix(firstColor, secondColor, amount){
  const first = parseColor(firstColor) || [145, 197, 220];
  const second = parseColor(secondColor) || first;
  const t = Number.isFinite(amount) ? clamp(amount, 0, 1): 0;
  const channels = first.map((value, index) => Math.round(lerp(value, second[index], t)));
  return 'rgb(' + channels.join(',') + ')';
}

function dayColor(base, dawnColor, duskColor, dawnAmount, duskAmount){
  return mix(mix(base, dawnColor, dawnAmount), duskColor, duskAmount);
}

export function skyColorsAtHour(value){
  const hour = Number.isFinite(value) ? clamp(value, 6, 19): 12;
  const dawn = clamp(1 -Math.abs(hour -6.5) / 2.6, 0, 1);
  const dusk = clamp((hour -16) / 3, 0, 1);
  return [
    dayColor('#91c5dc', '#dc8b86', '#24344b', dawn, dusk),
    dayColor('#c5e4e9', '#edb07d', '#e07842', dawn, dusk),
    dayColor('#e8eee0', '#f1ce9a', '#bb5660', dawn, dusk)
  ];
}

export function addSafeColorStop(gradient, offset, color, fallback){
  const channels = parseColor(color);
  const safe = channels ? 'rgb(' + channels.map(Math.round).join(',') + ')': fallback;
  gradient.addColorStop(offset, safe);
}

// Dock planks, angler, creel, and water effects
function drawDock(c, spot){
  c.fillStyle = '#765039';
  c.beginPath();
  c.moveTo(0, 535);
  c.lineTo(310, 535);
  c.lineTo(366, 594);
  c.lineTo(0, 594);
  c.fill();
  c.strokeStyle = '#b88353';
  for (let y = 546;y < 590;y += 14){
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(340 -(y -535), y);
    c.stroke()
  }
  c.fillStyle = '#553b2e';
  for (let x of [40, 280]) c.fillRect(x, 590, 14, 114);
  c.fillStyle = '#9d7049';
  c.fillRect(0, 530, 320, 12);
}

export function drawAngler(c, tension = 0, pulled = false){
  const x = 183,
  ground = 529;
  c.fillStyle = 'rgba(13,30,31,.25)';
  c.beginPath();
  c.ellipse(x, ground + 5, 39, 7, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#263d3a';
  c.lineWidth = 12;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x -8, ground -4);
  c.lineTo(x -15, ground -43);
  c.moveTo(x + 8, ground -4);
  c.lineTo(x + 15, ground -43);
  c.stroke();
  c.fillStyle = '#567267';
  c.beginPath();
  c.moveTo(x -25, ground -98);
  c.lineTo(x + 24, ground -98);
  c.lineTo(x + 30, ground -48);
  c.lineTo(x -26, ground -48);
  c.closePath();
  c.fill();
  c.strokeStyle = '#d2ad80';
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(x + 13, ground -84);
  c.lineTo(x + 35, ground -67);
  c.lineTo(x + 50, ground -78);
  c.stroke();
  c.fillStyle = '#c99365';
  c.beginPath();
  c.arc(x, ground -113, 15, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#354e49';
  c.beginPath();
  c.ellipse(x, ground -122, 22, 7, 0, 0, Math.PI * 2);
  c.fill();
  c.fillRect(x -12, ground -137, 24, 14);
  c.strokeStyle = '#683f2c';
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(x + 40, ground -75);
  const tipX = pulled ? x + 79: x + 238,
  tipY = pulled ? ground -161: ground -174 + Math.min(tension, 1) * 56;
  c.quadraticCurveTo(x + 116, ground -166 + Math.min(tension, 1) * 45, tipX, tipY);
  c.stroke();
  c.lineCap = 'butt';
  return {
    x: tipX,
    y: tipY
  }
}

export function drawCreel(c, count = 0){
  const x = 242,
  y = 515;
  c.fillStyle = '#76573b';
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + 43, y);
  c.lineTo(x + 38, y + 24);
  c.lineTo(x + 5, y + 24);
  c.closePath();
  c.fill();
  c.strokeStyle = '#c29a69';
  c.lineWidth = 2;
  c.stroke();
  c.strokeStyle = 'rgba(225,192,144,.7)';
  for (let i = 0;i < 4;i++){
    c.beginPath();
    c.moveTo(x + 5 + i * 9, y + 3);
    c.lineTo(x + 8 + i * 8, y + 21);
    c.stroke()
  }
  c.strokeStyle = '#67452f';
  c.beginPath();
  c.ellipse(x + 21, y, 22, 5, 0, Math.PI, Math.PI * 2);
  c.stroke();
  const colors = ['#78a982',
  '#9ca455',
  '#71979b',
  '#d1a94d',
  '#b87953',
  '#7790a5'];
  for (let i = 0;i < Math.min(count, 6);i++){
    const px = x + 8 + i * 5,
    py = y -3 -(i % 2) * 6;
    c.fillStyle = colors[i];
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px -5, py -11);
    c.lineTo(px + 1, py -8);
    c.lineTo(px + 5, py -15);
    c.lineTo(px + 4, py -3);
    c.closePath();
    c.fill()
  }
}

export function drawRipples(c, x, y, r, alpha = 1){
  c.strokeStyle = `rgba(205,239,220,${alpha})`;
  c.lineWidth = 2;
  c.beginPath();
  c.ellipse(x, y, r, r * .28, 0, 0, Math.PI * 2);
  c.stroke()
}

export function drawSplash(c, x, y, power = 1){
  for (let i = 0;i < 8;i++){
    const a = i * Math.PI / 4;
    c.fillStyle = '#d7ead7';
    c.beginPath();
    c.arc(x + Math.cos(a) * power * 14, y + Math.sin(a) * power * 9, 2.5, 0, Math.PI * 2);
    c.fill()
  }
}

export function drawSplashCrown(c, x, y){
  c.strokeStyle = '#d7eee0';
  c.lineWidth = 3;
  for (const side of [ -1, 1]){
    c.beginPath();
    c.moveTo(x + side * 104, y + 18);
    c.quadraticCurveTo(x + side * 81, y + 13, x + side * 68, y -10);
    c.quadraticCurveTo(x + side * 55, y -34, x + side * 42, y -13);
    c.quadraticCurveTo(x + side * 29, y + 3, x + side * 12, y + 13);
    c.stroke()
  }
  c.fillStyle = '#e7f1dc';
  for (const [dx, dy, r] of [[ -58, -48, 3], [ -82, -35, 2.5], [57, -47, 3], [83, -32, 2.5]]){
    c.beginPath();
    c.arc(x + dx, y + dy, r, 0, Math.PI * 2);
    c.fill()
  }
}

export function drawWaterlineRipples(c, x, y){
  c.strokeStyle = 'rgba(211,239,222,.65)';
  c.lineWidth = 2;
  for (const [w, h, a] of [[62, 10, .75], [91, 15, .47], [124, 18, .28]]){
    c.globalAlpha = a;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, Math.PI, Math.PI * 2);
    c.stroke()
  }
  c.globalAlpha = 1
}
