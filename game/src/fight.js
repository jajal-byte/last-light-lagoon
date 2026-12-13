// Fish runs, line tension, and fight outcomes

import {
  clamp
} from './config.js';

export function updateFight(g, dt){
  const f = g.fight;
  if (!f) return;
  f.run -= dt;
  if (f.run <= 0){
    f.run = 1.1 + g.rng() * 1.5;
    f.runDir = g.rng() < .5 ?  -1: 1;
    f.deep = g.rng() < .35
  }
  if (g.reeling){
    f.tension += dt * (.26 + (g.fish.strength || .4) * .23) / (1 + g.line * .22);
    f.distance -= dt * (.095 + (g.rod -1) * .025)
  }
  else{
    f.tension -= dt * .19;
    f.slack += dt;
    f.distance += dt * (f.slack > 3?.08: .012)
  }
  if (f.run > 0 && g.reeling) f.tension += dt * .12 / (1 + g.line * .22);
  f.tension = clamp(f.tension, 0, 1);
  f.distance = clamp(f.distance, 0, 1);
  if (f.tension >= 1){
    g.message = 'The line snapped';
    g.mode = 'play';
    g.fight = null;
    g.bobber = null;
    g.fishShadow = null;
    g.sound?.('snap')
  }
  else if (f.slack > 5){
    g.message = 'The fish slipped away';
    g.mode = 'play';
    g.fight = null;
    g.bobber = null;
    g.fishShadow = null
  }
  else if (f.distance <= 0){
    g.mode = 'catch';
    g.showCatch = false;
    g.fight = null;
    g.sound?.('splash')
  }
}

export function releaseReel(g){
  g.reeling = false
}
