// Canvas painting for the lagoon, its dock, and the fishing-day atmosphere.

import { W, H, clamp, lerp } from './config.js';

// Parse only the small color formats used by the sky palette.
function readColorChannels(color){
  if (typeof color !== 'string') return null;

  if (color.startsWith('#') && color.length === 7){
    const channels = [1, 3, 5].map(start => parseInt(color.slice(start, start + 2), 16));
    return channels.every(Number.isFinite) ? channels : null;
  }

  if (color.startsWith('rgb(') && color.endsWith(')')){
    const channels = color.slice(4, -1).split(',').map(part => Number(part.trim()));
    if (channels.length !== 3 || !channels.every(Number.isFinite)) return null;
    return channels.map(channel => clamp(channel, 0, 255));
  }

  return null;
}

// Blend colors without reparsing a generated color as though it were hex.
export function mix(startColor, endColor, factor){
  const start = readColorChannels(startColor) || [145, 197, 220];
  const end = readColorChannels(endColor) || start;
  const amount = Number.isFinite(factor) ? clamp(factor, 0, 1) : 0;
  const blended = start.map((channel, index) => {
    return Math.round(lerp(channel, end[index], amount));
  });

  return `rgb(${blended.join(',')})`;
}

function blendForTime(baseColor, morningColor, eveningColor, morningWeight, eveningWeight){
  const morningBlend = mix(baseColor, morningColor, morningWeight);
  return mix(morningBlend, eveningColor, eveningWeight);
}

// Return valid CSS colors for any hour, including malformed external input.
export function skyColorsAtHour(inputHour){
  const hour = Number.isFinite(inputHour) ? clamp(inputHour, 6, 19) : 12;
  const morning = clamp(1 - Math.abs(hour - 6.5) / 2.6, 0, 1);
  const evening = clamp((hour - 16) / 3, 0, 1);

  return [
    blendForTime('#91c5dc', '#dc8b86', '#24344b', morning, evening),
    blendForTime('#c5e4e9', '#edb07d', '#e07842', morning, evening),
    blendForTime('#e8eee0', '#f1ce9a', '#bb5660', morning, evening)
  ];
}

// Add a canonical safe color so a malformed value cannot break a gradient.
export function addSafeColorStop(gradient, offset, color, fallback){
  const parsed = readColorChannels(color);
  const chosen = parsed
    ? `rgb(${parsed.map(Math.round).join(',')})`
    : fallback;
  gradient.addColorStop(offset, chosen);
}

// Compose sky, distant land, water depth, surface movement, and the dock.
export function drawWaterScene(ctx, game, time = 0){
  const hour = Number.isFinite(game.hour) ? clamp(game.hour, 6, 19) : 12;
  const daylight = (hour - 6) / 13;
  const sunPosition = {
    x: 130 + daylight * 1030,
    y: lerp(178, 325, Math.abs(daylight - .5) * 1.8)
  };
  const sky = ctx.createLinearGradient(0, 0, 0, 430);
  const colors = skyColorsAtHour(hour);

  addSafeColorStop(sky, 0, colors[0], '#91c5dc');
  addSafeColorStop(sky, .58, colors[1], '#c5e4e9');
  addSafeColorStop(sky, 1, colors[2], '#e8eee0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  paintSun(ctx, sunPosition.x, sunPosition.y);
  paintMountainLayers(ctx);
  paintMorningMist(ctx);
  paintWaterSurface(ctx, sunPosition.x, time);

  if (game.spot === 1) paintReedBank(ctx, time);
  paintDock(ctx);
}

// Paint the sun as a disc with soft atmospheric glow.
function paintSun(ctx, x, y){
  const halo = ctx.createRadialGradient(x, y, 9, x, y, 100);
  halo.addColorStop(0, 'rgba(255,239,193,.4)');
  halo.addColorStop(1, 'rgba(255,231,183,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - 100, y - 100, 200, 200);

  ctx.fillStyle = '#fff0cf';
  ctx.beginPath();
  ctx.arc(x, y, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,248,222,.7)';
  ctx.beginPath();
  ctx.arc(x - 5, y - 6, 17, 0, Math.PI * 2);
  ctx.fill();
}

// Layer distant mountain ridges behind the lagoon.
function paintMountainLayers(ctx){
  ctx.fillStyle = '#52696a';
  ctx.beginPath();
  ctx.moveTo(0, 350);
  for (let x = 0; x <= W; x += 90){
    ctx.lineTo(x, 280 + Math.sin(x * .013) * 35);
  }
  ctx.lineTo(W, 430);
  ctx.lineTo(0, 430);
  ctx.fill();

  ctx.fillStyle = '#405c55';
  ctx.beginPath();
  ctx.moveTo(0, 390);
  for (let x = 0; x <= W; x += 36){
    ctx.lineTo(x, 330 + Math.sin(x * .032) * 17);
  }
  ctx.lineTo(W, 450);
  ctx.lineTo(0, 450);
  ctx.fill();
}

// Thin horizontal haze sits between land and water.
function paintMorningMist(ctx){
  for (let band = 0; band < 4; band += 1){
    ctx.fillStyle = `rgba(247,239,212,${.1 - band * .015})`;
    ctx.fillRect(0, 370 + band * 22, W, 10);
  }
}

// Paint water depth, glints, wave bands, and the sun's reflection.
function paintWaterSurface(ctx, sunX, time){
  const surface = ctx.createLinearGradient(0, 405, 0, H);
  surface.addColorStop(0, '#348486');
  surface.addColorStop(.18, '#1e666d');
  surface.addColorStop(.55, '#15545a');
  surface.addColorStop(1, '#0a303d');
  ctx.fillStyle = surface;
  ctx.fillRect(0, 405, W, H - 405);

  const depth = ctx.createLinearGradient(0, 405, 0, H);
  depth.addColorStop(0, 'rgba(11,56,65,0)');
  depth.addColorStop(.35, 'rgba(8,43,53,.12)');
  depth.addColorStop(1, 'rgba(3,24,36,.47)');
  ctx.fillStyle = depth;
  ctx.fillRect(0, 405, W, H - 405);

  paintSunPath(ctx, sunX, time);
  paintWaveBands(ctx, time);
  paintSurfaceGlints(ctx, sunX, time);
}

function paintSunPath(ctx, sunX, time){
  const reflection = ctx.createLinearGradient(0, 405, 0, 640);
  reflection.addColorStop(0, 'rgba(255,231,180,.26)');
  reflection.addColorStop(1, 'rgba(255,231,180,0)');
  ctx.fillStyle = reflection;

  for (let streak = 0; streak < 15; streak += 1){
    const width = 34 + (streak % 4) * 21;
    const drift = Math.sin(streak * 3 + time * .001) * 38;
    ctx.fillRect(sunX - width / 2 + drift, 414 + streak * 14, width, 2 + streak % 3);
  }
}

function paintWaveBands(ctx, time){
  for (let band = 0; band < 8; band += 1){
    const y = 431 + band * 42;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= W; x += 40){
      const ripple = Math.sin(x * .018 + time * .001 + band) * 5;
      ctx.lineTo(x, y + ripple);
    }
    ctx.strokeStyle = `rgba(122,201,189,${.12 - band * .008})`;
    ctx.lineWidth = band % 3 === 0 ? 3 : 1.4;
    ctx.stroke();
  }
}

function paintSurfaceGlints(ctx, sunX, time){
  for (let glint = 0; glint < 90; glint += 1){
    const x = (glint * 197 + Math.sin(time * .0005 + glint) * 26) % W;
    const y = 430 + (glint * 83) % 350;
    const sunBrightness = Math.max(0, 1 - Math.abs(x - sunX) / 230);
    const red = Math.round(173 + 75 * sunBrightness);
    const green = Math.round(221 + 22 * sunBrightness);
    const blue = Math.round(207 - 45 * sunBrightness);
    const opacity = .13 + (glint % 4) * .028 + sunBrightness * .3;

    ctx.strokeStyle = `rgba(${red},${green},${blue},${opacity})`;
    ctx.lineWidth = 1 + (glint % 3) * .4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 12 + (glint % 7) * 3 + sunBrightness * 10, y);
    ctx.stroke();
  }
}

// Add wind-bent reed clusters only while fishing the Reed Beds.
function paintReedBank(ctx, time){
  const patches = [428, 475, 530, 1050, 1110, 1175];
  for (const patchX of patches){
    for (let reed = 0; reed < 5; reed += 1){
      const baseY = 436 + (reed % 3) * 5;
      const sway = Math.sin(time * .001 + patchX + reed) * 5;
      const tipX = patchX + reed * 7 + sway * 1.5;
      const tipY = baseY - 12 - (reed % 3) * 5;

      ctx.strokeStyle = reed % 2 ? '#577653' : '#687d54';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(patchX + reed * 7, baseY + 45);
      ctx.quadraticCurveTo(patchX + reed * 7 + sway, baseY + 15, tipX, tipY);
      ctx.stroke();
      ctx.fillStyle = '#81905b';
      ctx.beginPath();
      ctx.ellipse(tipX, tipY - 1, 3, 9, -.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// The warm timber dock anchors the angler above the water plane.
function paintDock(ctx){
  ctx.fillStyle = '#765039';
  ctx.beginPath();
  ctx.moveTo(0, 535);
  ctx.lineTo(310, 535);
  ctx.lineTo(366, 594);
  ctx.lineTo(0, 594);
  ctx.fill();

  ctx.strokeStyle = '#b88353';
  for (let plankY = 546; plankY < 590; plankY += 14){
    ctx.beginPath();
    ctx.moveTo(0, plankY);
    ctx.lineTo(340 - (plankY - 535), plankY);
    ctx.stroke();
  }

  ctx.fillStyle = '#553b2e';
  for (const postX of [40, 280]) ctx.fillRect(postX, 590, 14, 114);
  ctx.fillStyle = '#9d7049';
  ctx.fillRect(0, 530, 320, 12);
}

// Draw the angler and return the point where the fishing line begins.
export function drawAngler(ctx, tension = 0, pulledBack = false){
  const feetY = 529;
  const bodyX = 183;
  const bend = Math.min(tension, 1);

  ctx.fillStyle = 'rgba(13,30,31,.25)';
  ctx.beginPath();
  ctx.ellipse(bodyX, feetY + 5, 39, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#263d3a';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bodyX - 8, feetY - 4);
  ctx.lineTo(bodyX - 15, feetY - 43);
  ctx.moveTo(bodyX + 8, feetY - 4);
  ctx.lineTo(bodyX + 15, feetY - 43);
  ctx.stroke();

  ctx.fillStyle = '#567267';
  ctx.beginPath();
  ctx.moveTo(bodyX - 25, feetY - 98);
  ctx.lineTo(bodyX + 24, feetY - 98);
  ctx.lineTo(bodyX + 30, feetY - 48);
  ctx.lineTo(bodyX - 26, feetY - 48);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#d2ad80';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(bodyX + 13, feetY - 84);
  ctx.lineTo(bodyX + 35, feetY - 67);
  ctx.lineTo(bodyX + 50, feetY - 78);
  ctx.stroke();

  ctx.fillStyle = '#c99365';
  ctx.beginPath();
  ctx.arc(bodyX, feetY - 113, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#354e49';
  ctx.beginPath();
  ctx.ellipse(bodyX, feetY - 122, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(bodyX - 12, feetY - 137, 24, 14);

  ctx.strokeStyle = '#683f2c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(bodyX + 40, feetY - 75);
  const tipX = pulledBack ? bodyX + 79 : bodyX + 238;
  const tipY = pulledBack ? feetY - 161 : feetY - 174 + bend * 56;
  ctx.quadraticCurveTo(bodyX + 116, feetY - 166 + bend * 45, tipX, tipY);
  ctx.stroke();
  ctx.lineCap = 'butt';
  return { x: tipX, y: tipY };
}

// Show a small woven creel that fills with the day's catch tails.
export function drawCreel(ctx, catchCount = 0){
  const left = 242;
  const rimY = 515;
  ctx.fillStyle = '#76573b';
  ctx.beginPath();
  ctx.moveTo(left, rimY);
  ctx.lineTo(left + 43, rimY);
  ctx.lineTo(left + 38, rimY + 24);
  ctx.lineTo(left + 5, rimY + 24);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#c29a69';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(225,192,144,.7)';
  for (let weave = 0; weave < 4; weave += 1){
    ctx.beginPath();
    ctx.moveTo(left + 5 + weave * 9, rimY + 3);
    ctx.lineTo(left + 8 + weave * 8, rimY + 21);
    ctx.stroke();
  }

  ctx.strokeStyle = '#67452f';
  ctx.beginPath();
  ctx.ellipse(left + 21, rimY, 22, 5, 0, Math.PI, Math.PI * 2);
  ctx.stroke();

  const tailColors = ['#78a982', '#9ca455', '#71979b', '#d1a94d', '#b87953', '#7790a5'];
  const visibleTails = Math.min(catchCount, tailColors.length);
  for (let index = 0; index < visibleTails; index += 1){
    const tailX = left + 8 + index * 5;
    const tailY = rimY - 3 - (index % 2) * 6;
    ctx.fillStyle = tailColors[index];
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(tailX - 5, tailY - 11);
    ctx.lineTo(tailX + 1, tailY - 8);
    ctx.lineTo(tailX + 5, tailY - 15);
    ctx.lineTo(tailX + 4, tailY - 3);
    ctx.closePath();
    ctx.fill();
  }
}

// Surface rings make a bobber landing and fish movement easy to read.
export function drawRipples(ctx, x, y, radius, opacity = 1){
  ctx.strokeStyle = `rgba(205,239,220,${opacity})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius * .28, 0, 0, Math.PI * 2);
  ctx.stroke();
}

// Short radial beads mark splashes from a fish run.
export function drawSplash(ctx, x, y, scale = 1){
  ctx.fillStyle = '#d7ead7';
  for (let bead = 0; bead < 8; bead += 1){
    const angle = bead * Math.PI / 4;
    const beadX = x + Math.cos(angle) * scale * 14;
    const beadY = y + Math.sin(angle) * scale * 9;
    ctx.beginPath();
    ctx.arc(beadX, beadY, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// A breaking-water crown with droplets and expanding rings for the cover.
export function drawSplashCrown(ctx, x, y){
  ctx.strokeStyle = '#d7eee0';
  ctx.lineWidth = 3;
  for (const side of [-1, 1]){
    ctx.beginPath();
    ctx.moveTo(x + side * 104, y + 18);
    ctx.quadraticCurveTo(x + side * 81, y + 13, x + side * 68, y - 10);
    ctx.quadraticCurveTo(x + side * 55, y - 34, x + side * 42, y - 13);
    ctx.quadraticCurveTo(x + side * 29, y + 3, x + side * 12, y + 13);
    ctx.stroke();
  }

  ctx.fillStyle = '#e7f1dc';
  const droplets = [[-58, -48, 3], [-82, -35, 2.5], [57, -47, 3], [83, -32, 2.5]];
  for (const [offsetX, offsetY, radius] of droplets){
    ctx.beginPath();
    ctx.arc(x + offsetX, y + offsetY, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawWaterlineRipples(ctx, x, y){
  ctx.strokeStyle = 'rgba(211,239,222,.65)';
  ctx.lineWidth = 2;
  const rings = [[62, 10, .75], [91, 15, .47], [124, 18, .28]];
  for (const [width, height, opacity] of rings){
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.ellipse(x, y, width, height, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
