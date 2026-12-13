// Procedural fish silhouettes and patterns

// Species-specific silhouettes, fins, and markings
export function drawFish(c, x, y, fish, scale = 1, phase = 0){
  const name = fish?.name || '',
  color = fish?.color || '#91a678',
  belly = fish?.belly || '#d6cfad';
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  if (name === 'Old Boot'){
    drawBoot(c, color);
    c.restore();
    return
  }
  if (name === 'Bluegill') drawBody(c, [[ -43, -10], [ -35, -25], [ -12, -31], [15, -27], [37, -15], [47, 0], [36, 17], [10, 29], [ -18, 28], [ -39, 14]], color);
  else if (name === 'Pike') drawBody(c, [[ -55, -4], [ -39, -13], [ -11, -15], [17, -13], [38, -10], [51, -6], [64, -3], [51, 1], [35, 7], [11, 12], [ -18, 11], [ -42, 7]], color);
  else if (name === 'Catfish') drawBody(c, [[ -45, -7], [ -34, -22], [ -8, -27], [20, -24], [40, -17], [50, -8], [56, -2], [48, 6], [34, 20], [7, 25], [ -20, 22], [ -40, 12]], color);
  else if (name === 'Trout') drawBody(c, [[ -53, -4], [ -38, -15], [ -13, -19], [18, -16], [39, -10], [53, -4], [43, 3], [22, 13], [ -8, 16], [ -34, 10]], color);
  else if (name === 'Perch') drawBody(c, [[ -47, -8], [ -37, -20], [ -17, -25], [9, -24], [31, -17], [46, -8], [51, -2], [44, 8], [24, 20], [ -1, 24], [ -26, 18], [ -42, 8]], color);
  else if (name === 'Golden Koi') drawBody(c, [[ -50, -5], [ -36, -16], [ -10, -19], [19, -15], [39, -8], [51, -1], [42, 8], [22, 15], [ -9, 17], [ -35, 10]], color);
  else if (name === 'Lagoon Sturgeon') drawBody(c, [[ -54, -5], [ -43, -14], [ -21, -18], [10, -17], [34, -13], [48, -7], [57, -3], [48, 2], [34, 11], [8, 16], [ -22, 14], [ -44, 6]], color);
  else drawBody(c, [[ -44, -10], [ -30, -22], [0, -24], [30, -15], [48, 0], [30, 18], [0, 25], [ -30, 18]], color);
  c.fillStyle = belly;
  c.beginPath();
  c.ellipse(4, 8, name === 'Bluegill' ? 29: 34, name === 'Bluegill' ? 12: 6, 0, 0, Math.PI);
  c.fill();
  drawTailAndFins(c, name, color, phase);
  drawPattern(c, name);
  if (name === 'Catfish') drawWhiskers(c);
  if (name === 'Lagoon Sturgeon') drawArmor(c);
  if (name === 'Golden Koi') drawFlowingFins(c, phase);
  c.fillStyle = '#f6e9c7';
  c.beginPath();
  c.arc(name === 'Pike' ? 47: 32, -5, 4, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#162e31';
  c.beginPath();
  c.arc(name === 'Pike' ? 48: 33, -5, 2, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#453e34';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(name === 'Pike' ? 61: 44, 2);
  c.lineTo(name === 'Pike' ? 66: 49, 4);
  c.stroke();
  c.restore()
}

// Shared shape details used by the species forms
function drawBody(c, points, color){
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(points[0][0], points[0][1]);
  for (let i = 1;i < points.length;i++) c.lineTo(points[i][0], points[i][1]);
  c.closePath();
  c.fill()
}

function drawTailAndFins(c, name, color, phase){
  c.fillStyle = color;
  c.beginPath();
  if (name === 'Lagoon Sturgeon'){
    c.moveTo( -43, 0);
    c.quadraticCurveTo( -60, -18, -61, -34);
    c.quadraticCurveTo( -46, -22, -39, -7);
    c.lineTo( -38, 5);
    c.quadraticCurveTo( -49, 20, -55, 28);
    c.quadraticCurveTo( -53, 10, -43, 0)
  }
  else if (name === 'Golden Koi'){
    c.moveTo( -43, 0);
    c.quadraticCurveTo( -58, -20, -67, -28 + Math.sin(phase) * 4);
    c.quadraticCurveTo( -61, -7, -49, 0);
    c.quadraticCurveTo( -62, 11, -68, 28 + Math.sin(phase) * 4);
    c.quadraticCurveTo( -53, 18, -42, 6)
  }
  else{
    c.moveTo( -39, 0);
    c.lineTo( -58, Math.sin(phase) * 6 -12);
    c.lineTo( -51, 0);
    c.lineTo( -58, Math.sin(phase) * 6 + 12)
  }
  c.closePath();
  c.fill();
  c.beginPath();
  c.moveTo( -8, -14);
  c.lineTo(name === 'Pike' ? 4: -2, -(name === 'Bluegill' ? 38: 27));
  c.lineTo(16, -13);
  c.fill();
  c.beginPath();
  c.moveTo(6, 12);
  c.lineTo(19, 24);
  c.lineTo(26, 11);
  c.fill();
  if (name === 'Pike'){
    c.beginPath();
    c.moveTo(23, 8);
    c.lineTo(39, 18);
    c.lineTo(34, 6);
    c.fill();
    c.beginPath();
    c.moveTo( -27, -9);
    c.lineTo( -38, -20);
    c.lineTo( -20, -12);
    c.fill()
  }
}

function drawPattern(c, name){
  c.lineWidth = 2;
  c.strokeStyle = 'rgba(31,59,48,.72)';
  if (name === 'Perch'){
    for (let x = -29;x <= 29;x += 12){
      c.beginPath();
      c.moveTo(x, -20);
      c.lineTo(x + 4, 17);
      c.stroke()
    }
  }
  if (name === 'Pike'){
    for (let x = -30;x < 30;x += 14){
      c.beginPath();
      c.moveTo(x, -12);
      c.lineTo(x + 9, 9);
      c.stroke()
    }
  }
  if (name === 'Trout' || name === 'Bluegill'){
    c.fillStyle = name === 'Trout' ? '#e4d4b0': '#345d56';
    for (let i = 0;i < (name === 'Trout' ? 16: 8);i++){
      const px = -32 + (i * 17) % 65,
      py = -13 + (i * 11) % 22;
      c.beginPath();
      c.arc(px, py, name === 'Trout' ? 1.8: 2.5, 0, 7);
      c.fill()
    }
  }
  if (name === 'Golden Koi'){
    c.fillStyle = 'rgba(255,241,194,.7)';
    for (let x = -25;x < 30;x += 12) for (let y = -9;y < 11;y += 10){
      c.beginPath();
      c.arc(x, y, 2.2, 0, 7);
      c.fill()
    }
  }
}

function drawWhiskers(c){
  c.strokeStyle = '#d6c4aa';
  c.lineWidth = 1.5;
  for (const a of [ -1, 1]){
    c.beginPath();
    c.moveTo(48, 2);
    c.quadraticCurveTo(60, 5 + a * 3, 69, 12 * a);
    c.stroke()
  }
}

function drawArmor(c){
  c.strokeStyle = 'rgba(60,67,53,.7)';
  c.lineWidth = 2;
  for (let x = -34;x < 40;x += 13){
    c.beginPath();
    c.moveTo(x, -13);
    c.lineTo(x + 3, 13);
    c.stroke()
  }
  for (let x = -32;x < 35;x += 14){
    c.beginPath();
    c.moveTo(x, -11);
    c.lineTo(x + 8, -14);
    c.moveTo(x, -11);
    c.lineTo(x + 8, 12);
    c.stroke()
  }
}

function drawFlowingFins(c, phase){
  c.fillStyle = 'rgba(255,220,153,.9)';
  c.beginPath();
  c.moveTo( -5, -15);
  c.quadraticCurveTo(5, -39 + Math.sin(phase) * 4, 20, -43 + Math.sin(phase) * 4);
  c.quadraticCurveTo(13, -26, 17, -14);
  c.fill();
  c.beginPath();
  c.moveTo(4, 13);
  c.quadraticCurveTo(19, 32 + Math.sin(phase) * 4, 33, 34 + Math.sin(phase) * 4);
  c.quadraticCurveTo(18, 17, 13, 12);
  c.fill();
  c.strokeStyle = '#fff0c1';
  c.lineWidth = 1;
  for (let i = 0;i < 3;i++){
    c.beginPath();
    c.moveTo(5 + i * 3, -15);
    c.quadraticCurveTo(12 + i * 3, -31, 18 + i * 2, -39);
    c.stroke()
  }
}

// Joke catch silhouette
function drawBoot(c, color){
  c.fillStyle = color;
  c.beginPath();
  c.moveTo( -22, -25);
  c.lineTo(8, -25);
  c.lineTo(10, 9);
  c.quadraticCurveTo(11, 18, 24, 19);
  c.lineTo(43, 23);
  c.quadraticCurveTo(49, 31, 38, 34);
  c.lineTo( -18, 33);
  c.quadraticCurveTo( -31, 30, -26, 18);
  c.lineTo( -17, 5);
  c.closePath();
  c.fill();
  c.fillStyle = '#c29a72';
  c.fillRect( -19, -24, 23, 5);
  c.strokeStyle = '#d8c4a3';
  c.lineWidth = 2;
  for (let y = -15;y < 3;y += 7){
    c.beginPath();
    c.moveTo( -13, y);
    c.lineTo(5, y + 3);
    c.stroke()
  }
}

// Underwater approach silhouettes
export function drawShadow(c, x, y, r = 38){
  c.fillStyle = 'rgba(9,39,45,.22)';
  c.beginPath();
  c.ellipse(x, y, r, r * .3, 0, 0, Math.PI * 2);
  c.fill()
}

export function drawShadowFish(c, x, y, scale = 1, phase = 0){
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.fillStyle = 'rgba(5,35,42,.38)';
  c.beginPath();
  c.ellipse(0, 0, 35, 11, 0, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.moveTo( -28, 0);
  c.lineTo( -48, Math.sin(phase) * 5);
  c.lineTo( -43, 0);
  c.lineTo( -48, -Math.sin(phase) * 5);
  c.closePath();
  c.fill();
  c.beginPath();
  c.moveTo(22, -4);
  c.lineTo(37, 0);
  c.lineTo(22, 5);
  c.closePath();
  c.fill();
  c.restore()
}
