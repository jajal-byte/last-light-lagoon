// Cast charging, bobber travel, and hook timing

import {
  clamp
} from './config.js';
import {
  SPOTS
} from './spots.js';

export function beginCharge(g){
  if (g.mode === 'play' && !g.paused) g.charging = true
}

export function releaseCast(g){
  if (!g.charging) return;
  g.charging = false;
  g.castPower = clamp(g.charge, .18, 1);
  const reach = SPOTS[g.spot].cast * (.62 + g.castPower * .38) * (1 + g.rod * .12);
  g.bobber = {
    x: clamp(210 + (g.aimX -210) * reach, 250, 1030),
    y: 505 + (1 -g.castPower) * 155,
    age: 0
  };
  g.mode = 'cast';
  g.biteTimer = 5 + g.rng() * 9;
  g.fishShadow = {
    x: g.bobber.x + 140,
    y: g.bobber.y + 35,
    phase: 0
  };
  g.sound?.('cast')
}

export function updateCasting(g, dt){
  if (g.charging) g.charge = (g.charge + dt * .75) % 1;
  if (g.bobber){
    g.bobber.age += dt;
    g.bobber.y = 505 + (1 -g.castPower) * 155 + Math.sin(g.time * 4) * 3;
    if (g.fishShadow){
      g.fishShadow.phase += dt;
      g.fishShadow.x += (g.bobber.x -g.fishShadow.x) * dt * .035;
      g.fishShadow.y += (g.bobber.y + 24 -g.fishShadow.y) * dt * .025
    }
    if (g.mode === 'cast'){
      g.biteTimer -= dt;
      if (g.biteTimer <= 0){
        g.mode = 'bite';
        g.biteTimer = 1.45;
        g.sound?.('bite')
      }
    }
    else if (g.mode === 'bite'){
      g.biteTimer -= dt;
      if (g.biteTimer <= 0){
        g.mode = 'play';
        g.bobber = null;
        g.fishShadow = null;
        g.message = 'The fish lost interest';
        g.biteTimer = 3
      }
    }
  }
}

export function hookFish(g){
  if (g.mode !== 'bite') return false;
  g.mode = 'fight';
  g.fight = {
    tension: .24,
    distance: 1,
    slack: 0,
    run: 0,
    runDir: 1
  };
  g.biteTimer = 0;
  g.sound?.('hook');
  return true
}
