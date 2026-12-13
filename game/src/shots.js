// Deterministic staged screenshot scenes

export function stageShot(g, shot, seed){
  g.seed = seed || 731;
  g.rng = () => {
    g.seed = (g.seed * 1664525 + 1013904223) >>> 0;
    return g.seed / 4294967296
  };
  g.mode = 'play';
  g.day = 1;
  g.hour = shot === 'cover' ? 18.2: shot === 'cast' ? 7.5: 12;
  g.spot = shot === 'cover' ? 1: shot === 'cast' ? 0: 2;
  g.catches = [];
  g.dayValue = 0;
  g.coins = 140;
  g.fish = null;
  g.fight = null;
  g.showShop = false;
  g.showLog = false;
  g.showCatch = false;
  if (shot === 'cover'){
    g.mode = 'fight';
    g.coverStaging = true;
    g.fish = {
      name: 'Pike',
      color: '#9b9c53',
      belly: '#d1c989',
      pattern: 'bars',
      strength: .78
    };
    g.bobber = null;
    g.fight = {
      tension: .42,
      distance: .55,
      slack: 0,
      run: 1.2,
      runDir: -1,
      deep: false
    };
    g.catches = [{
      name: 'Perch',
      weight: .42,
      value: 8
    }
    ,
    {
      name: 'Trout',
      weight: 1.2,
      value: 22
    }
    ,
    {
      name: 'Bluegill',
      weight: .31,
      value: 6
    }
    ];
    g.dayValue = 36
  }
  else if (shot === 'cast'){
    g.charging = true;
    g.charge = .92;
    g.aimX = 790;
    g.aimY = 500;
    g.bobber = null;
    g.castPower = .92;
    g.fishShadows = [{
      x: 735,
      y: 526,
      phase: .5,
      scale: 1.25
    }
    ,
    {
      x: 825,
      y: 549,
      phase: 2,
      scale: .8
    }
    ];
    g.mode = 'play'
  }
  else if (shot === 'shop'){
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
    g.showCatch = true;
    g.fish = {
      name: 'Golden Koi',
      color: '#ffc05b',
      belly: '#fff0c1',
      pattern: 'scales',
      rare: true
    };
    g.weight = 2.1;
    g.lastValue = 58;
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
      weight: 2.1,
      value: 58
    }
    ];
    g.dayValue = 100
  }
  g.frozen = true
}
