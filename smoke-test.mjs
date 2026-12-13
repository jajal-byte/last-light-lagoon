import assert from 'node:assert/strict';
import { clamp } from './game/src/config.js';
import { SPOTS, activeSpecies } from './game/src/spots.js';
import { SPECIES } from './game/src/species.js';
import { beginCharge, releaseCast } from './game/src/cast.js';
import { updateFight } from './game/src/fight.js';
import { recordCatch } from './game/src/logbook.js';
import { buyUpgrade } from './game/src/shop.js';
import { addSafeColorStop, mix, skyColorsAtHour } from './game/src/water-render.js';

let failed = false;

function check(name, condition) {
  try {
    assert.ok(condition, name);
    console.log(`PASS ${name}`);
  } catch (error) {
    failed = true;
    console.error(`FAIL ${name}: ${error.message}`);
  }
}

function makeFightState(overrides = {}) {
  return {
    mode: 'fight',
    reeling: true,
    fish: { strength: 0.1 },
    fight: { tension: 0.2, distance: 0.05, slack: 0, run: 5, runDir: 1 },
    line: 3,
    rod: 1,
    rng: () => 0.5,
    sound: () => {},
    ...overrides
  };
}

// Check every hourly sky palette and print its output for review.
let everySkyColorIsFinite = true;
for (let hour = 6; hour <= 19; hour += 1) {
  const dawn = Math.max(0, Math.min(1, 1 - Math.abs(hour - 6.5) / 2.6));
  const dusk = Math.max(0, Math.min(1, (hour - 16) / 3));
  const mixedTopColor = mix(mix('#91c5dc', '#dc8b86', dawn), '#24344b', dusk);
  const colors = skyColorsAtHour(hour);
  console.log(`${String(hour).padStart(2, '0')}:00 ${mixedTopColor} | ${colors.slice(1).join(' | ')}`);
  if ([mixedTopColor, ...colors].some(color => color.includes('NaN') || !color.startsWith('rgb('))) {
    everySkyColorIsFinite = false;
  }
}
check('sky interpolation stays valid from 06:00 through 19:00', everySkyColorIsFinite);
check('hex and RGB colors mix without invalid channels', !mix('#ffffff', 'rgb(0,0,0)', 0.5).includes('NaN'));
const safeStops = [];
addSafeColorStop({ addColorStop: (offset, color) => safeStops.push([offset, color]) }, 0.5, 'rgb(NaN,NaN,73)', '#abcdef');
check('invalid gradient colors fall back to a valid stop', safeStops[0]?.[1] === '#abcdef');

// Spot selection and hour gating should produce different fish pools.
const dockAtDawn = activeSpecies(SPOTS[0], 6, SPECIES);
const deepAtDawn = activeSpecies(SPOTS[2], 6, SPECIES);
const deepAtDusk = activeSpecies(SPOTS[2], 18, SPECIES);
check('species activity differs by spot and hour',
  dockAtDawn.includes('Bluegill') && !deepAtDawn.includes('Bluegill') && deepAtDusk.includes('Lagoon Sturgeon'));

const caster = {
  mode: 'play',
  paused: false,
  charge: 0.75,
  aimX: 700,
  spot: 0,
  rod: 0,
  rng: () => 0.5,
  sound: () => {}
};
beginCharge(caster);
releaseCast(caster);
check('cast module charges and releases a DOM-free cast',
  caster.charging === false && caster.mode === 'cast' && caster.bobber.x > 210);

// Reeling close to shore wins; excessive tension snaps.
const landed = makeFightState();
updateFight(landed, 1);
check('a careful fight can land the fish', landed.mode === 'catch');

const snapped = makeFightState({
  fish: { strength: 1 },
  line: 0,
  fight: { tension: 0.99, distance: 0.7, slack: 0, run: 5, runDir: 1 }
});
updateFight(snapped, 1);
check('high tension can snap the line', snapped.mode === 'play' && snapped.message === 'The line snapped');

// Catch records update the trip total; upgrades require enough coins.
const ledger = { catches: [], dayValue: 0, records: {} };
const value = recordCatch(ledger, SPECIES.find(fish => fish.name === 'Perch'), 0.8);
check('recordCatch updates the catch list and day total',
  ledger.catches.length === 1 && ledger.dayValue === value && ledger.records.Perch === 0.8);

const poorAngler = { coins: 10, rod: 0, line: 0, bait: 0 };
const richAngler = { coins: 100, rod: 0, line: 0, bait: 0 };
const rejected = buyUpgrade(poorAngler, 'rod');
const purchased = buyUpgrade(richAngler, 'rod');
check('buyUpgrade rejects unaffordable gear and charges affordable gear',
  rejected === false && poorAngler.rod === 0 && purchased === true && richAngler.rod === 1 && richAngler.coins === 55);

// Keep the imported clamp exercised as a DOM-free config smoke check.
check('shared clamp helper returns finite bounded values', clamp(4, 0, 1) === 1);

if (failed) process.exitCode = 1;
