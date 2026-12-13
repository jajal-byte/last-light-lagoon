// Fishing spot definitions and activity rules

export const SPOTS = [
{
  id: 'dock',
  name: 'Dock',
  x: 210,
  cast: 0.72,
  fish: ['Bluegill',
  'Perch',
  'Old Boot',
  'Golden Koi'],
  hours: [6,
  19]
},
{
  id: 'reeds',
  name: 'Reed Beds',
  x: 620,
  cast: 0.9,
  fish: ['Bluegill',
  'Perch',
  'Trout',
  'Pike',
  'Golden Koi'],
  hours: [6,
  19]
},
{
  id: 'deep',
  name: 'Deep Water',
  x: 1010,
  cast: 1,
  fish: ['Trout',
  'Catfish',
  'Pike',
  'Lagoon Sturgeon'],
  hours: [10,
  19]
}
];

export function activeSpecies(spot, hour, species){
  return spot.fish.filter(name => {
    const s = species.find(x => x.name === name);return s && hour >= s.active[0] && hour <= s.active[1]
  }
  )
}
