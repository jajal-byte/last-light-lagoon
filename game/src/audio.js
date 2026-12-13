// Procedural sound effects with Web Audio

let ctx;

export function playSound(name){
  try{
    ctx ??= new AudioContext();
    const osc = ctx.createOscillator(),
    gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;
    const notes = {
      cast: [180,
      90],
      plop: [420,
      120],
      bite: [880,
      1320],
      hook: [330,
      500],
      reel: [240,
      300],
      splash: [160,
      90],
      coin: [620,
      980],
      snap: [190,
      60]
    };
    const [a,
    b] = notes[name] || [300,
    420];
    osc.type = name === 'bite' ? 'sine': 'triangle';
    osc.frequency.setValueAtTime(a, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, b), now + .16);
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(.06, now + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, now + .22);
    osc.start(now);
    osc.stop(now + .23)
  }
  catch{
  }
}
