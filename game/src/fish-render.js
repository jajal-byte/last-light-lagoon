// Procedural silhouettes keep each lagoon species recognizable without assets.

// Draw one fish facing right; callers may rotate or mirror the whole figure.
export function drawFish(ctx, x, y, species, scale = 1, tailPhase = 0){
  const kind = species?.name || '';
  const bodyColor = species?.color || '#91a678';
  const bellyColor = species?.belly || '#d6cfad';

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (kind === 'Old Boot'){
    drawBootCatch(ctx, bodyColor);
    ctx.restore();
    return;
  }

  drawTailBehindBody(ctx, kind, bodyColor, tailPhase);
  drawSpeciesBody(ctx, kind, bodyColor);
  drawPaleBelly(ctx, kind, bellyColor);
  drawSpeciesMarkings(ctx, kind);
  if (kind === 'Catfish') drawCatfishWhiskers(ctx);
  if (kind === 'Lagoon Sturgeon') drawSturgeonArmor(ctx);
  if (kind === 'Golden Koi') drawKoiFins(ctx, tailPhase);
  drawEyeAndMouth(ctx, kind);

  ctx.restore();
}

// Make the body profile distinct before applying color or surface details.
function drawSpeciesBody(ctx, kind, color){
  switch (kind){
    case 'Pike':
      fillShape(ctx, color, [
        [-55, -4], [-39, -13], [-11, -15], [17, -13], [38, -10],
        [51, -6], [64, -3], [51, 1], [35, 7], [11, 12], [-18, 11], [-42, 7]
      ]);
      break;
    case 'Catfish':
      fillShape(ctx, color, [
        [-45, -7], [-34, -22], [-8, -27], [20, -24], [40, -17],
        [50, -8], [56, -2], [48, 6], [34, 20], [7, 25], [-20, 22], [-40, 12]
      ]);
      break;
    case 'Trout':
      fillShape(ctx, color, [
        [-53, -4], [-38, -15], [-13, -19], [18, -16], [39, -10],
        [53, -4], [43, 3], [22, 13], [-8, 16], [-34, 10]
      ]);
      break;
    case 'Bluegill':
      fillShape(ctx, color, [
        [-43, -10], [-35, -25], [-12, -31], [15, -27], [37, -15],
        [47, 0], [36, 17], [10, 29], [-18, 28], [-39, 14]
      ]);
      break;
    case 'Perch':
      fillShape(ctx, color, [
        [-47, -8], [-37, -20], [-17, -25], [9, -24], [31, -17],
        [46, -8], [51, -2], [44, 8], [24, 20], [-1, 24], [-26, 18], [-42, 8]
      ]);
      break;
    case 'Golden Koi':
      fillShape(ctx, color, [
        [-50, -5], [-36, -16], [-10, -19], [19, -15], [39, -8],
        [51, -1], [42, 8], [22, 15], [-9, 17], [-35, 10]
      ]);
      break;
    case 'Lagoon Sturgeon':
      fillShape(ctx, color, [
        [-54, -5], [-43, -14], [-21, -18], [10, -17], [34, -13],
        [48, -7], [57, -3], [48, 2], [34, 11], [8, 16], [-22, 14], [-44, 6]
      ]);
      break;
    default:
      fillShape(ctx, color, [
        [-44, -10], [-30, -22], [0, -24], [30, -15], [48, 0],
        [30, 18], [0, 25], [-30, 18]
      ]);
  }
}

function fillShape(ctx, color, points){
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1){
    ctx.lineTo(points[index][0], points[index][1]);
  }
  ctx.closePath();
  ctx.fill();
}

// A low, curved belly separates the fish body from its markings.
function drawPaleBelly(ctx, kind, color){
  ctx.fillStyle = color;
  ctx.beginPath();
  const deepFish = kind === 'Bluegill';
  ctx.ellipse(4, 8, deepFish ? 29 : 34, deepFish ? 12 : 6, 0, 0, Math.PI);
  ctx.fill();
}

// Tail silhouettes and dorsal/ventral fins sit behind the body color.
function drawTailBehindBody(ctx, kind, color, phase){
  ctx.fillStyle = color;
  ctx.beginPath();

  if (kind === 'Lagoon Sturgeon'){
    ctx.moveTo(-43, 0);
    ctx.quadraticCurveTo(-60, -18, -61, -34);
    ctx.quadraticCurveTo(-46, -22, -39, -7);
    ctx.lineTo(-38, 5);
    ctx.quadraticCurveTo(-49, 20, -55, 28);
    ctx.quadraticCurveTo(-53, 10, -43, 0);
  }
  else if (kind === 'Golden Koi'){
    const wave = Math.sin(phase) * 4;
    ctx.moveTo(-43, 0);
    ctx.quadraticCurveTo(-58, -20, -67, -28 + wave);
    ctx.quadraticCurveTo(-61, -7, -49, 0);
    ctx.quadraticCurveTo(-62, 11, -68, 28 + wave);
    ctx.quadraticCurveTo(-53, 18, -42, 6);
  }
  else{
    const wave = Math.sin(phase) * 6;
    ctx.moveTo(-39, 0);
    ctx.lineTo(-58, wave - 12);
    ctx.lineTo(-51, 0);
    ctx.lineTo(-58, wave + 12);
  }

  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.lineTo(kind === 'Pike' ? 4 : -2, -(kind === 'Bluegill' ? 38 : 27));
  ctx.lineTo(16, -13);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, 12);
  ctx.lineTo(19, 24);
  ctx.lineTo(26, 11);
  ctx.fill();

  if (kind === 'Pike'){
    fillShape(ctx, color, [[23, 8], [39, 18], [34, 6]]);
    fillShape(ctx, color, [[-27, -9], [-38, -20], [-20, -12]]);
  }
}

// Pattern details distinguish perch bars, trout speckles, and koi scales.
function drawSpeciesMarkings(ctx, kind){
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(31,59,48,.72)';

  if (kind === 'Perch'){
    for (let stripeX = -29; stripeX <= 29; stripeX += 12){
      ctx.beginPath();
      ctx.moveTo(stripeX, -20);
      ctx.lineTo(stripeX + 4, 17);
      ctx.stroke();
    }
  }
  if (kind === 'Pike'){
    for (let barX = -30; barX < 30; barX += 14){
      ctx.beginPath();
      ctx.moveTo(barX, -12);
      ctx.lineTo(barX + 9, 9);
      ctx.stroke();
    }
  }
  if (kind === 'Trout' || kind === 'Bluegill') drawSpeckles(ctx, kind);
  if (kind === 'Golden Koi') drawKoiScales(ctx);
}

function drawSpeckles(ctx, kind){
  ctx.fillStyle = kind === 'Trout' ? '#e4d4b0' : '#345d56';
  const count = kind === 'Trout' ? 16 : 8;
  for (let dot = 0; dot < count; dot += 1){
    const dotX = -32 + (dot * 17) % 65;
    const dotY = -13 + (dot * 11) % 22;
    const radius = kind === 'Trout' ? 1.8 : 2.5;
    ctx.beginPath();
    ctx.arc(dotX, dotY, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawKoiScales(ctx){
  ctx.fillStyle = 'rgba(255,241,194,.7)';
  for (let scaleX = -25; scaleX < 30; scaleX += 12){
    for (let scaleY = -9; scaleY < 11; scaleY += 10){
      ctx.beginPath();
      ctx.arc(scaleX, scaleY, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Catfish barbels and sturgeon armor are defining silhouette details.
function drawCatfishWhiskers(ctx){
  ctx.strokeStyle = '#d6c4aa';
  ctx.lineWidth = 1.5;
  for (const side of [-1, 1]){
    ctx.beginPath();
    ctx.moveTo(48, 2);
    ctx.quadraticCurveTo(60, 5 + side * 3, 69, 12 * side);
    ctx.stroke();
  }
}

function drawSturgeonArmor(ctx){
  ctx.strokeStyle = 'rgba(60,67,53,.7)';
  ctx.lineWidth = 2;
  for (let plateX = -34; plateX < 40; plateX += 13){
    ctx.beginPath();
    ctx.moveTo(plateX, -13);
    ctx.lineTo(plateX + 3, 13);
    ctx.stroke();
  }
  for (let plateX = -32; plateX < 35; plateX += 14){
    ctx.beginPath();
    ctx.moveTo(plateX, -11);
    ctx.lineTo(plateX + 8, -14);
    ctx.moveTo(plateX, -11);
    ctx.lineTo(plateX + 8, 12);
    ctx.stroke();
  }
}

function drawKoiFins(ctx, phase){
  const flow = Math.sin(phase) * 4;
  ctx.fillStyle = 'rgba(255,220,153,.9)';
  ctx.beginPath();
  ctx.moveTo(-5, -15);
  ctx.quadraticCurveTo(5, -39 + flow, 20, -43 + flow);
  ctx.quadraticCurveTo(13, -26, 17, -14);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(4, 13);
  ctx.quadraticCurveTo(19, 32 + flow, 33, 34 + flow);
  ctx.quadraticCurveTo(18, 17, 13, 12);
  ctx.fill();

  ctx.strokeStyle = '#fff0c1';
  ctx.lineWidth = 1;
  for (let ray = 0; ray < 3; ray += 1){
    ctx.beginPath();
    ctx.moveTo(5 + ray * 3, -15);
    ctx.quadraticCurveTo(12 + ray * 3, -31, 18 + ray * 2, -39);
    ctx.stroke();
  }
}

// The Pike's snout coordinate is also the fishing-line attachment point.
function drawEyeAndMouth(ctx, kind){
  const eyeX = kind === 'Pike' ? 47 : 32;
  ctx.fillStyle = '#f6e9c7';
  ctx.beginPath();
  ctx.arc(eyeX, -5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#162e31';
  ctx.beginPath();
  ctx.arc(eyeX + 1, -5, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#453e34';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(kind === 'Pike' ? 61 : 44, 2);
  ctx.lineTo(kind === 'Pike' ? 66 : 49, 4);
  ctx.stroke();
}

// Old Boot is a gag silhouette, not another rounded fish body.
function drawBootCatch(ctx, leather){
  ctx.fillStyle = leather;
  ctx.beginPath();
  ctx.moveTo(-22, -25);
  ctx.lineTo(8, -25);
  ctx.lineTo(10, 9);
  ctx.quadraticCurveTo(11, 18, 24, 19);
  ctx.lineTo(43, 23);
  ctx.quadraticCurveTo(49, 31, 38, 34);
  ctx.lineTo(-18, 33);
  ctx.quadraticCurveTo(-31, 30, -26, 18);
  ctx.lineTo(-17, 5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#c29a72';
  ctx.fillRect(-19, -24, 23, 5);
  ctx.strokeStyle = '#d8c4a3';
  ctx.lineWidth = 2;
  for (let laceY = -15; laceY < 3; laceY += 7){
    ctx.beginPath();
    ctx.moveTo(-13, laceY);
    ctx.lineTo(5, laceY + 3);
    ctx.stroke();
  }
}

// Broad shadow ellipses show depth beneath the fishing float.
export function drawShadow(ctx, x, y, radius = 38){
  ctx.fillStyle = 'rgba(9,39,45,.22)';
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius * .3, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Silhouette with fins and a tail makes approaching fish read as fish.
export function drawShadowFish(ctx, x, y, scale = 1, tailPhase = 0){
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(5,35,42,.38)';

  ctx.beginPath();
  ctx.ellipse(0, 0, 35, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.lineTo(-48, Math.sin(tailPhase) * 5);
  ctx.lineTo(-43, 0);
  ctx.lineTo(-48, -Math.sin(tailPhase) * 5);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(22, -4);
  ctx.lineTo(37, 0);
  ctx.lineTo(22, 5);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}
