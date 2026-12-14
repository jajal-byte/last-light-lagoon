// Gear purchases, selling, and shop display

export function buyUpgrade(g, type){
  const costs = {
    rod: 45,
    line: 35,
    bait: 50
  };
  if (g.coins < costs[type]) return false;
  g.coins -= costs[type];
  if (type === 'rod') g.rod = Math.min(3, g.rod + 1);
  if (type === 'line') g.line = Math.min(3, g.line + 1);
  if (type === 'bait') g.bait = Math.min(3, g.bait + 1);
  return true
}

export function sellAll(g){
  const amount = g.catches.reduce((n, x) => n + x.value, 0);
  g.coins += amount;
  g.catches = [];
  return amount
}

export function drawShop(c, g){
  const x = 230,
  y = 126,
  w = 665,
  h = 340,
  sellValue = g.catches.reduce((sum, fish) => sum + fish.value, 0);
  c.save();
  c.shadowColor = 'rgba(3,20,23,.38)';
  c.shadowBlur = 20;
  c.shadowOffsetY = 8;
  c.fillStyle = 'rgba(13,42,46,.97)';
  c.fillRect(x, y, w, h);
  c.restore();
  c.strokeStyle = '#c69a67';
  c.lineWidth = 2;
  c.strokeRect(x, y, w, h);
  c.fillStyle = '#f4ecd8';
  c.font = 'bold 30px Georgia';
  c.fillText('LAGOON TACKLE', 275, 170);
  c.font = '17px system-ui';
  c.fillText(`PURSE ${g.coins} coins`, 275, 202);
  c.fillStyle = '#dfcb9f';
  c.fillText(`[S] SELL TODAY'S CATCH • ${sellValue} coins`, 275, 240);
  drawGearRow(c, 270, 'Rod', g.rod, 'longer casts', 45, 'R');
  drawGearRow(c, 319, 'Line', g.line, 'slower tension rise', 35, 'L');
  drawGearRow(c, 368, 'Bait', g.bait, 'better rare-fish odds', 50, 'B');
  c.fillStyle = '#c9d8c8';
  c.font = '14px system-ui';
  c.fillText('Tab / Esc close', 275, 454)
}

function drawGearRow(c, y, name, level, effect, cost, key){
  c.fillStyle = '#f0e6d0';
  c.font = 'bold 17px system-ui';
  c.fillText(`[${key}] ${name}`, 275, y);
  for (let i = 0;i < 3;i++){
    c.beginPath();
    c.arc(389 + i * 17, y -6, 5, 0, Math.PI * 2);
    c.fillStyle = i < level ? '#f2c15d': '#56706a';
    c.fill()
  }
  c.font = '15px system-ui';
  c.fillStyle = '#d9d5c2';
  const levelLabel = level >= 3
    ? 'MAX LEVEL'
    : level === 0
      ? `Not bought yet • ${cost} coins`
      : `Level ${level}: ${effect} • ${cost} coins`;
  c.fillText(levelLabel, 455, y)
}
