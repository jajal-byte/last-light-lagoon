// Deterministic staged screenshot scenes

export function stageShot(g, shot, seed){
  g.seed = seed || 731;
  g.rng = () => {
    g.seed = (g.seed * 1664525 + 1013904223) >>> 0;
    return g.seed / 4294967296
  };
  g.mode = 'play';
  g.day = 1;
  g.hour = shot === 'cover' ? 18.333: shot === 'cast' ? 7.25: shot === 'shop' ? 13.25 : 16.75;
  g.spot = shot === 'cover' ? 1: shot === 'cast' ? 0: 2;
  g.catches = [];
  g.dayValue = 0;
  g.coins = 0;
  g.fish = null;
  g.fight = null;
  g.showShop = false;
  g.showLog = false;
  g.showCatch = false;
  if (shot === 'cover'){
    g.mode = 'fight';
    g.target = 100;
    g.coins = 78;
    g.fish = {
      name: 'Pike',
      color: '#9b9c53',
      belly: '#d1c989',
      pattern: 'bars',
      strength: .78
    };
    g.bobber = null;
    g.fight = {
      tension: .74,
      distance: .55,
      slack: 0,
      run: 1.2,
      runDir: -1,
      deep: false
    };
    g.catches = [{
      name: 'Perch',
      weight: .42,
      value: 14
    }
    ,
    {
      name: 'Trout',
      weight: 1.2,
      value: 28
    }
    ,
    {
      name: 'Catfish',
      weight: 2.1,
      value: 36
    }
    ];
    g.dayValue = 78
  }
  else if (shot === 'cast'){
    g.target = 100;
    g.mode = 'bite';
    g.charging = false;
    g.charge = 0;
    g.aimX = 790;
    g.aimY = 0;
    g.bobber = { x: 790, y: 421, age: 1.2 };
    g.fish = { name: 'Perch', color: '#73948a', belly: '#d5c9a2', pattern: 'bars' };
    g.fishShadow = { x: 783, y: 456 };
    g.fight = null;
    g.fishShadows = [{
      x: 735,
      y: 466,
      phase: .5,
      scale: 1.25
    }
    ,
    {
      x: 825,
      y: 481,
      phase: 2,
      scale: .8
    }
    ];
    g.dayValue = 0;
    g.coins = 22;
  }
  else if (shot === 'shop'){
    g.target = 100;
    g.rod = 2;
    g.line = 2;
    g.coins = 115;
    g.showShop = true;
    g.showLog = true;
    g.catches = [{
      name: 'Bluegill',
      weight: .3,
      value: 6
    }
    ,
    {
      name: 'Perch',
      weight: .8,
      value: 10
    }
    ,
    {
      name: 'Trout',
      weight: 1.4,
      value: 26
    }
    ,
    {
      name: 'Golden Koi',
      weight: 2.1,
      value: 58
    }
    ];
    g.dayValue = 100
  }
  else if (shot === 'catch'){
    g.target = 100;
    g.coins = 106;
    g.showCatch = true;
    g.fish = {
      name: 'Golden Koi',
      color: '#ffc05b',
      belly: '#fff0c1',
      pattern: 'scales',
      rare: true
    };
    g.weight = 2.4;
    g.lastValue = 64;
    g.newRecord = true;
    g.catches = [{
      name: 'Bluegill',
      weight: .3,
      value: 6
    }
    ,
    {
      name: 'Perch',
      weight: .8,
      value: 10
    }
    ,
    {
      name: 'Trout',
      weight: 1.4,
      value: 26
    }
    ,
    {
      name: 'Golden Koi',
      weight: 2.4,
      value: 64
    }
    ];
    g.dayValue = 106
  }
  g.frozen = true
}
