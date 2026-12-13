// Daily catch records and logbook display

export function recordCatch(g, fish, weight){
  const value = Math.round(fish.value * weight / (fish.max || 1));
  const old = g.records[fish.name];
  const entry = { name: fish.name, weight, value };
  g.catches.push(entry);
  if (!g.bestCatch || value > g.bestCatch.value) g.bestCatch = entry;
  g.dayValue += value;
  if (!old || weight > old){
    g.records[fish.name] = weight;
    g.newRecord = true
  }
  else g.newRecord = false;
  return value
}

export function drawLogbook(c, g){
  const rows = g.catches.slice( -12).reverse(),
  height = 122 + rows.length * 25;
  c.fillStyle = 'rgba(13,43,47,.94)';
  c.fillRect(880, 86, 375, height);
  c.strokeStyle = '#b98959';
  c.strokeRect(880, 86, 375, height);
  c.fillStyle = '#f8efd9';
  c.font = 'bold 25px Georgia';
  c.fillText('DAILY LOG', 908, 126);
  c.font = '16px system-ui';
  c.fillStyle = '#d6c7a8';
  c.fillText('SPECIES', 908, 164);
  c.fillText('KG', 1097, 164);
  c.fillText('COINS', 1180, 164);
  rows.forEach((f, i) => {
    const y = 193 + i * 25;c.fillStyle = i % 2 ? '#c7dcc8': '#f2e8ce';c.fillText(f.name, 908, y);c.fillText(f.weight.toFixed(2), 1097, y);c.fillText(String(f.value), 1180, y)
  }
  );
  const ruleY = 176 + rows.length * 25;
  c.strokeStyle = '#b98959';
  c.beginPath();
  c.moveTo(908, ruleY);
  c.lineTo(1227, ruleY);
  c.stroke();
  c.fillStyle = '#f3dba8';
  c.font = 'bold 19px system-ui';
  c.fillText(`DAY TOTAL ${g.dayValue} coins`, 908, ruleY + 26)
}
