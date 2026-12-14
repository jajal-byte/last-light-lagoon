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
  paintWaterSurface(ctx, sunPosition.x, time, colors[2], game.spot);
  // Surface light belongs beneath every foreground object in the scene.
  drawSunPathReflection(ctx, sunPosition.x, time);
  paintMountainReflection(ctx);
  spotAtmosphere(ctx, game.spot, hour, time);
  if (game.spot === 1) paintReedBank(ctx, time);
  paintDock(ctx);
  drawDockLantern(ctx, hour);
}

// Give every fishing location a large, readable shoreline landmark.
export function spotAtmosphere(ctx, spot, hour, time){
  if (spot === 0) drawBoathouse(ctx);
  if (spot === 1) drawLilyPads(ctx, time);
  if (spot === 2) drawDeepHeadlandAndBuoy(ctx, hour);
}

function drawBoathouse(ctx){
  ctx.fillStyle = '#344c48';
  ctx.fillRect(1020, 326, 94, 48);
  ctx.beginPath();
  ctx.moveTo(1008, 327);
  ctx.lineTo(1067, 289);
  ctx.lineTo(1127, 327);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d0a36e';
  ctx.fillRect(1058, 343, 18, 31);
  ctx.fillStyle = '#93aa9b';
  ctx.fillRect(1032, 337, 16, 13);
  ctx.fillRect(1086, 337, 16, 13);
}

function drawDeepHeadlandAndBuoy(ctx, hour){
  ctx.fillStyle = '#293f45';
  ctx.beginPath();
  ctx.moveTo(1068, 405);
  ctx.lineTo(1100, 373);
  ctx.lineTo(1144, 351);
  ctx.lineTo(1185, 369);
  ctx.lineTo(1235, 341);
  ctx.lineTo(1300, 405);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4e7cf';
  ctx.fillRect(866, 386, 12, 32);
  ctx.fillStyle = '#c64e42';
  ctx.fillRect(866, 386, 12, 10);
  ctx.fillRect(866, 406, 12, 10);
  ctx.fillStyle = '#5b4032';
  ctx.fillRect(861, 417, 22, 4);
}

function drawLilyPads(ctx, time){
  const pads = [[530, 472], [575, 495], [655, 463], [711, 490]];
  pads.forEach(([x, y], index) => {
    ctx.fillStyle = 'rgba(70,132,99,.9)';
    ctx.beginPath();
    ctx.ellipse(x, y, 19, 7, Math.sin(time * .0004 + index) * .05, .2, Math.PI * 1.92);
    ctx.lineTo(x, y);
    ctx.fill();
    if (index === 1 || index === 3){
      ctx.fillStyle = '#fff0d4';
      ctx.beginPath();
      ctx.arc(x + 5, y - 5, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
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
  for (let x = 0; x <= W + 100; x += 90){
    ctx.lineTo(x, 280 + Math.sin(x * .013) * 35);
  }
  ctx.lineTo(W + 100, 430);
  ctx.lineTo(0, 430);
  ctx.fill();

  ctx.fillStyle = '#405c55';
  ctx.beginPath();
  ctx.moveTo(0, 390);
  for (let x = 0; x <= W + 100; x += 36){
    ctx.lineTo(x, 330 + Math.sin(x * .032) * 17);
  }
  ctx.lineTo(W + 100, 450);
  ctx.lineTo(0, 450);
  ctx.fill();
}

// Thin horizontal haze sits between land and water.
function paintMorningMist(ctx){
  const mist = ctx.createLinearGradient(0, 370, 0, 430);
  mist.addColorStop(0, 'rgba(247,239,212,0)');
  mist.addColorStop(.45, 'rgba(247,239,212,.18)');
  mist.addColorStop(1, 'rgba(247,239,212,0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 370, W, 60);
}

// Paint water depth, glints, wave bands, and the sun's reflection.
function paintWaterSurface(ctx, sunX, time, horizonColor, spot){
  const surface = ctx.createLinearGradient(0, 405, 0, H);
  const upperWater = mix('#348486', horizonColor, .48);
  const middleWater = spot === 2 ? '#174b58' : '#1e666d';
  const deepWater = spot === 2 ? '#071e35' : '#0a303d';
  surface.addColorStop(0, upperWater);
  surface.addColorStop(.34, middleWater);
  surface.addColorStop(.62, spot === 2 ? '#103c4c' : '#15545a');
  surface.addColorStop(1, deepWater);
  ctx.fillStyle = surface;
  ctx.fillRect(0, 405, W, H - 405);

  const depth = ctx.createLinearGradient(0, 405, 0, H);
  depth.addColorStop(0, 'rgba(11,56,65,0)');
  depth.addColorStop(.35, 'rgba(8,43,53,.12)');
  depth.addColorStop(1, 'rgba(3,24,36,.47)');
  ctx.fillStyle = depth;
  ctx.fillRect(0, 405, W, H - 405);

  paintWaveBands(ctx, time);
  paintSurfaceGlints(ctx, sunX, time);
}

// Twenty-two tapering strokes carry the sun's color into the water.
export function drawSunPathReflection(ctx, sunX, time){
  const reflection = ctx.createLinearGradient(0, 405, 0, 640);
  reflection.addColorStop(0, 'rgba(255,209,126,.62)');
  reflection.addColorStop(1, 'rgba(255,231,180,0)');
  ctx.fillStyle = reflection;

  for (let streak = 0; streak < 22; streak += 1){
    const taper = 1 - streak / 26;
    const width = (48 + (streak % 5) * 21) * taper;
    const drift = Math.sin(streak * 3 + time * .001) * (12 + streak * .7);
    ctx.globalAlpha = .82 - streak * .018;
    ctx.fillRect(sunX - width / 2 + drift, 414 + streak * 11, width, 2 + streak % 3);
  }
  ctx.globalAlpha = 1;
}

// Break a faint inverted ridge reflection into the surface texture.
function paintMountainReflection(ctx){
  ctx.save();
  ctx.globalAlpha = .15;
  ctx.fillStyle = '#c0b39a';
  ctx.beginPath();
  ctx.moveTo(0, 406);
  for (let x = 0; x <= W + 100; x += 90) ctx.lineTo(x, 420 - Math.sin(x * .013) * 18);
  ctx.lineTo(W + 100, 435);
  ctx.lineTo(0, 435);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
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
  for (const [x, y] of [[1050, 712], [1100, 735], [1160, 700]]){
    ctx.strokeStyle = '#425c45';
    ctx.lineWidth = 5;
    for (let stem = 0; stem < 3; stem += 1){
      ctx.beginPath();
      ctx.moveTo(x + stem * 8, 800);
      ctx.quadraticCurveTo(x + stem * 8 - 8, 750, x + stem * 8 - 6, y);
      ctx.stroke();
      ctx.fillStyle = '#70543b';
      ctx.fillRect(x + stem * 8 - 8, y - 15, 6, 21);
    }
  }
}

// The warm timber dock anchors the angler above the water plane.
function paintDock(ctx){
  ctx.fillStyle = '#765039';
  ctx.fillRect(0, 535, 334, 59);

  ctx.strokeStyle = '#b88353';
  for (let plankY = 546; plankY < 590; plankY += 14){
    ctx.beginPath();
    ctx.moveTo(0, plankY);
    ctx.lineTo(330, plankY);
    ctx.stroke();
  }

  ctx.fillStyle = '#553b2e';
  for (const postX of [40, 280]) ctx.fillRect(postX, 590, 14, 114);
  ctx.fillStyle = '#9d7049';
  ctx.fillRect(0, 530, 334, 12);
}

// A lantern warms the dock and the water directly beneath its post.
export function drawDockLantern(ctx, hour){
  const strength = hour < 8 || hour > 16.5 ? .88 : .2;
  const glow = ctx.createRadialGradient(307, 500, 3, 307, 500, 100);
  glow.addColorStop(0, `rgba(255,185,81,${.34 * strength})`);
  glow.addColorStop(1, 'rgba(255,185,81,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(205, 397, 205, 190);
  ctx.fillStyle = '#493c32';
  ctx.fillRect(296, 464, 7, 67);
  ctx.fillRect(287, 463, 25, 4);
  ctx.fillRect(290, 480, 19, 4);
  ctx.fillStyle = '#f7c466';
  ctx.fillRect(292, 467, 15, 13);
  ctx.strokeStyle = '#6b4c32';
  ctx.lineWidth = 2;
  ctx.strokeRect(292, 467, 15, 13);
  ctx.fillStyle = `rgba(255,204,111,${.22 * strength})`;
  ctx.fillRect(289, 594, 22, 48);
  ctx.strokeStyle = `rgba(246,223,176,${.25 * strength})`;
  for (let ring = 0; ring < 3; ring += 1){
    ctx.beginPath();
    ctx.ellipse(300, 617 + ring * 8, 20 + ring * 12, 3 + ring, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// Draw the angler and return the point where the fishing line begins.
export function drawAngler(ctx, tension = 0, pulledBack = false){
  const feetY = 529;
  const bodyX = 183;
  const effort = clamp(tension, 0, 1);
  const lean = effort * 9;

  ctx.fillStyle = 'rgba(13,30,31,.25)';
  ctx.beginPath();
  ctx.ellipse(bodyX, feetY + 5, 39, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#263d3a';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bodyX - 8, feetY - 4);
  ctx.lineTo(bodyX - 13 - lean, feetY - 42);
  ctx.moveTo(bodyX + 8, feetY - 4);
  ctx.lineTo(bodyX + 13 - lean, feetY - 42);
  ctx.stroke();

  ctx.fillStyle = '#4d6b61';
  ctx.beginPath();
  ctx.moveTo(bodyX - 27 - lean, feetY - 98);
  ctx.lineTo(bodyX + 22 - lean, feetY - 96);
  ctx.lineTo(bodyX + 30 - lean, feetY - 48);
  ctx.lineTo(bodyX - 27 - lean, feetY - 48);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#d2ad80';
  ctx.fillRect(bodyX - 6 - lean, feetY - 102, 12, 8);
  ctx.strokeStyle = '#d2ad80';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(bodyX + 13 - lean, feetY - 84);
  ctx.lineTo(bodyX + 35 - lean, feetY - 67);
  ctx.lineTo(bodyX + 50, feetY - 78);
  ctx.moveTo(bodyX - 19 - lean, feetY - 85);
  ctx.lineTo(bodyX + 2, feetY - 70);
  ctx.lineTo(bodyX + 50, feetY - 78);
  ctx.stroke();

  ctx.fillStyle = '#c99365';
  ctx.beginPath();
  ctx.arc(bodyX - lean, feetY - 113, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9b27f';
  ctx.fillRect(bodyX - 11 - lean, feetY - 103, 22, 7);
  ctx.fillStyle = '#354e49';
  ctx.beginPath();
  ctx.ellipse(bodyX - lean, feetY - 124, 23, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#775139';
  ctx.fillRect(bodyX - 13 - lean, feetY - 139, 26, 15);
  ctx.fillStyle = '#cfaa74';
  ctx.fillRect(bodyX - 13 - lean, feetY - 128, 26, 3);

  ctx.strokeStyle = '#683f2c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bodyX + 40, feetY - 75);
  const tipX = pulledBack ? bodyX + 79 : bodyX + 238;
  const tipY = pulledBack ? feetY - 161 : feetY - 174 + effort * 56;
  ctx.quadraticCurveTo(bodyX + 100, feetY - 171 + effort * 58, tipX, tipY);
  ctx.stroke();
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.quadraticCurveTo(tipX + 8, tipY + 2, tipX + 16, tipY + 5);
  ctx.stroke();
  ctx.fillStyle = '#b87647';
  ctx.beginPath();
  ctx.arc(bodyX + 48, feetY - 80, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e5c18d';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(bodyX + 48, feetY - 80, 4, 0, Math.PI * 2);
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

// A deterministic breach package makes the jump read against the waterline.
export function drawBreachSplash(ctx, x, y, time = 0){
  const pulse = 1 + Math.sin(time * .004) * .025;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,239,207,.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y, 60 * pulse, 14 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  const rings = [[90, 17, .63], [125, 21, .34]];
  for (const [rx, ry, alpha] of rings){
    ctx.strokeStyle = `rgba(213,239,222,${alpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y + 3, rx, ry, 0, .08, Math.PI - .08);
    ctx.stroke();
  }

  ctx.strokeStyle = '#f5f1dc';
  ctx.lineWidth = 4;
  const plumes = [[-55, -17], [-40, -24], [-25, -31], [-9, -26], [12, -32], [30, -28], [46, -23], [59, -16]];
  for (const [offsetX, height] of plumes){
    ctx.beginPath();
    ctx.moveTo(x + offsetX, y + 2);
    ctx.quadraticCurveTo(x + offsetX * 1.15, y + height, x + offsetX * 1.3, y + height - 4);
    ctx.stroke();
  }

  const spray = [
    [-84,-31,2],[-72,-45,3],[-58,-39,2],[-46,-52,3],[-31,-42,2],[-19,-58,3],
    [-5,-48,2],[10,-55,3],[25,-41,2],[39,-53,3],[54,-42,2],[69,-47,3],
    [83,-34,2],[96,-41,2],[-91,-18,2],[88,-22,3],[-38,-63,2],[47,-64,2],
    [-67,-57,2],[66,-59,2],[-12,-68,2],[19,-66,2]
  ];
  ctx.fillStyle = '#fff4d9';
  for (const [dx, dy, radius] of spray){
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
