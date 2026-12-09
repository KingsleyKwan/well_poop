/**
 * Well Poop (順暢大師) - Game Data: Stool Types, Toilet Designs, Water Depths & Campaign Levels
 */

export const STOOL_TYPES = {
  banana: {
    id: 'banana',
    name: '黃金香蕉',
    tag: 'Type 4 · 完美平衡',
    emoji: '🍌',
    desc: '軟硬適中、成型極佳，最適合練習「流線入水」同「精準夾斷」。',
    color: '#8B5A2B',
    highlight: '#B07943',
    shadow: '#5C3816',
    viscosity: 0.45,       // resistance to pushing (0-1)
    minAperture: 0.14,     // minimum opening to extrude smoothly
    extrudeSpeed: 1.0,     // multiplier on extrusion speed
    gravityScale: 1.0,     // falling gravity multiplier
    splashFactor: 1.0,     // splash intensity multiplier
    cohesion: 0.72,        // how well it stays connected before snapping
    pelletMode: false,     // breaks into small beads naturally
    autoPressure: 0.0,     // involuntary pressure buildup (spicy!)
    scatterChance: 0.0,    // chance to emit small spray droplets when pushed too hard
    baseDensity: 1.0,      // grams per unit volume
  },
  pebbles: {
    id: 'pebbles',
    name: '乾硬羊屎粒',
    tag: 'Type 1 · 高阻彈跳',
    emoji: '🌰',
    desc: '又乾又硬、摩擦力極高！要開闊啲加用力推，但一跌落水就好似彈珠咁狂彈水花！',
    color: '#5A3A22',
    highlight: '#7A5234',
    shadow: '#382212',
    viscosity: 0.82,
    minAperture: 0.30,
    extrudeSpeed: 0.78,
    gravityScale: 1.28,
    splashFactor: 1.38,
    cohesion: 0.22,
    pelletMode: true,
    autoPressure: 0.0,
    scatterChance: 0.0,
    baseDensity: 1.35,
  },
  softserve: {
    id: 'softserve',
    name: '軟綿雪糕',
    tag: 'Type 5 · 絲滑易散',
    emoji: '🍦',
    desc: '阻力極低、一推就滑出嚟，但開太大或太大力好易斷開兼飛濺，要溫柔微調！',
    color: '#A06B38',
    highlight: '#C28B54',
    shadow: '#6E4520',
    viscosity: 0.18,
    minAperture: 0.08,
    extrudeSpeed: 1.38,
    gravityScale: 0.88,
    splashFactor: 0.92,
    cohesion: 0.48,
    pelletMode: false,
    autoPressure: 0.08,
    scatterChance: 0.18,
    baseDensity: 0.88,
  },
  spicy: {
    id: 'spicy',
    name: '麻辣噴射',
    tag: 'Type 6 · 失控高壓',
    emoji: '🌶️',
    desc: '肚痛自帶高壓！唔推都會自己湧出嚟，全靠左手控閘減速，否則即刻爆漿！',
    color: '#9C4A1A',
    highlight: '#C9682C',
    shadow: '#632909',
    viscosity: 0.10,
    minAperture: 0.05,
    extrudeSpeed: 1.65,
    gravityScale: 1.05,
    splashFactor: 1.30,
    cohesion: 0.28,
    pelletMode: false,
    autoPressure: 0.46,
    scatterChance: 0.42,
    baseDensity: 0.80,
  },
  python: {
    id: 'python',
    name: '超長巨蟒',
    tag: 'Type 3 · 沉重巨量',
    emoji: '🐍',
    desc: '又粗又重又長、好難夾斷！善用「貼水緩降」令尾部拉住慢慢浸入水中先唔會大水花！',
    color: '#6E4423',
    highlight: '#8E5E38',
    shadow: '#472911',
    viscosity: 0.62,
    minAperture: 0.24,
    extrudeSpeed: 0.85,
    gravityScale: 1.15,
    splashFactor: 1.22,
    cohesion: 0.96,
    pelletMode: false,
    autoPressure: 0.0,
    scatterChance: 0.0,
    baseDensity: 1.25,
  }
};

export const WATER_DEPTHS = {
  shallow: {
    id: 'shallow',
    name: '淺水',
    depthOffset: 0.06,      // lower water surface (y is larger)
    splashMult: 0.82,
    waveHeightMult: 0.80,
  },
  medium: {
    id: 'medium',
    name: '標準',
    depthOffset: 0.0,
    splashMult: 1.0,
    waveHeightMult: 1.0,
  },
  deep: {
    id: 'deep',
    name: '深水',
    depthOffset: -0.075,    // higher water surface (closer to butt!)
    splashMult: 1.28,
    waveHeightMult: 1.25,
  }
};

/**
 * Coordinates in normalized playfield space:
 * x: 0 (left) to 1 (right), center is 0.5
 * y: 0 (top) to 1 (bottom)
 * Butt / Exit nozzle sits at (0.5, 0.21)
 * Splash danger zone (butt skin): y <= 0.275, x in [0.35, 0.65]
 */
export const TOILET_DESIGNS = {
  classic: {
    id: 'classic',
    name: '家居標準坐廁',
    emoji: '🚽',
    desc: '標準水深與斜壁設計，落差適中，最經典嘅考驗。',
    waterSurfaceY: 0.72,    // base normalized Y of water surface
    basinBottomY: 0.90,
    poolLeftX: 0.29,
    poolRightX: 0.71,
    rimY: 0.34,
    splashBounce: 1.0,
    turbulence: 0.0,
    hasShelf: false,
    shelf: null,
    // Left and right inner ceramic wall profiles (normalized x, y)
    leftWall: [
      { x: 0.14, y: 0.34 },
      { x: 0.17, y: 0.54 },
      { x: 0.27, y: 0.72 },
      { x: 0.34, y: 0.90 },
    ],
    rightWall: [
      { x: 0.86, y: 0.34 },
      { x: 0.83, y: 0.54 },
      { x: 0.73, y: 0.72 },
      { x: 0.66, y: 0.90 },
    ],
    waterColor: 'rgba(56, 189, 248, 0.42)',
    waterDeepColor: 'rgba(14, 165, 233, 0.65)',
  },
  american: {
    id: 'american',
    name: '美式深水大池',
    emoji: '🌊',
    desc: '水位極高、水池超闊！距離屁股好近，稍為太粗或太快就中「海神之吻」！',
    waterSurfaceY: 0.56,
    basinBottomY: 0.90,
    poolLeftX: 0.21,
    poolRightX: 0.79,
    rimY: 0.34,
    splashBounce: 1.32,
    turbulence: 0.0,
    hasShelf: false,
    shelf: null,
    leftWall: [
      { x: 0.13, y: 0.34 },
      { x: 0.18, y: 0.56 },
      { x: 0.24, y: 0.78 },
      { x: 0.32, y: 0.90 },
    ],
    rightWall: [
      { x: 0.87, y: 0.34 },
      { x: 0.82, y: 0.56 },
      { x: 0.76, y: 0.78 },
      { x: 0.68, y: 0.90 },
    ],
    waterColor: 'rgba(14, 165, 233, 0.45)',
    waterDeepColor: 'rgba(2, 132, 199, 0.72)',
  },
  german: {
    id: 'german',
    name: '德式乾爽平台',
    emoji: '🇩🇪',
    desc: '正下方設有微斜陶瓷「緩衝平台」！輕放上平台再緩緩滑落右側水池，可以實現零水花！',
    waterSurfaceY: 0.77,
    basinBottomY: 0.91,
    poolLeftX: 0.55,
    poolRightX: 0.80,
    rimY: 0.34,
    splashBounce: 0.88,
    turbulence: 0.0,
    hasShelf: true,
    // Shelf segment: slopes gently from left-center down toward the right water pool
    shelf: {
      x1: 0.20, y1: 0.56,
      x2: 0.56, y2: 0.64,
      friction: 0.88,
    },
    leftWall: [
      { x: 0.14, y: 0.34 },
      { x: 0.18, y: 0.56 },
      { x: 0.56, y: 0.64 },
      { x: 0.55, y: 0.77 },
      { x: 0.57, y: 0.91 },
    ],
    rightWall: [
      { x: 0.86, y: 0.34 },
      { x: 0.84, y: 0.58 },
      { x: 0.80, y: 0.77 },
      { x: 0.74, y: 0.91 },
    ],
    waterColor: 'rgba(56, 189, 248, 0.42)',
    waterDeepColor: 'rgba(14, 165, 233, 0.64)',
  },
  squat: {
    id: 'squat',
    name: '深淵蹲廁',
    emoji: '🕳️',
    desc: '極高落差 + 窄長淺池！自由落體加速勁，拉長到接近水面先夾斷係致勝關鍵！',
    waterSurfaceY: 0.82,
    basinBottomY: 0.93,
    poolLeftX: 0.35,
    poolRightX: 0.65,
    rimY: 0.44,
    splashBounce: 1.12,
    turbulence: 0.0,
    hasShelf: false,
    shelf: null,
    leftWall: [
      { x: 0.18, y: 0.44 },
      { x: 0.25, y: 0.66 },
      { x: 0.34, y: 0.82 },
      { x: 0.38, y: 0.93 },
    ],
    rightWall: [
      { x: 0.82, y: 0.44 },
      { x: 0.75, y: 0.66 },
      { x: 0.66, y: 0.82 },
      { x: 0.62, y: 0.93 },
    ],
    waterColor: 'rgba(45, 212, 191, 0.42)',
    waterDeepColor: 'rgba(13, 148, 136, 0.66)',
  },
  airplane: {
    id: 'airplane',
    name: '飛機亂流窄廁',
    emoji: '✈️',
    desc: '金屬漏斗窄池 + 機身輕微氣流晃動！水池淺藍消毒水，要趁平穩時快速精準落水！',
    waterSurfaceY: 0.75,
    basinBottomY: 0.91,
    poolLeftX: 0.34,
    poolRightX: 0.66,
    rimY: 0.35,
    splashBounce: 1.05,
    turbulence: 1.0,
    hasShelf: false,
    shelf: null,
    leftWall: [
      { x: 0.20, y: 0.35 },
      { x: 0.26, y: 0.56 },
      { x: 0.34, y: 0.75 },
      { x: 0.40, y: 0.91 },
    ],
    rightWall: [
      { x: 0.80, y: 0.35 },
      { x: 0.74, y: 0.56 },
      { x: 0.66, y: 0.75 },
      { x: 0.60, y: 0.91 },
    ],
    waterColor: 'rgba(37, 99, 235, 0.48)',
    waterDeepColor: 'rgba(29, 78, 216, 0.75)',
  }
};

export const CAMPAIGN_LEVELS = [
  {
    id: 1,
    title: '第一關 · 晨早舒暢',
    subtitle: '熟習雙手拉桿，試吓零水花入水！',
    stool: 'banana',
    toilet: 'classic',
    waterDepth: 'medium',
    targetGrams: 180,
    parTime: 16,
    timeLimit: 45,
    tip: '左手開細少少 + 右手溫柔推，拉長貼近水面再收緊左手夾斷！'
  },
  {
    id: 2,
    title: '第二關 · 德式工藝',
    subtitle: '善用陶瓷乾平台，優雅滑落水池',
    stool: 'banana',
    toilet: 'german',
    waterDepth: 'medium',
    targetGrams: 220,
    parTime: 20,
    timeLimit: 50,
    tip: '控制落點輕放上平台，再慢慢借重力滑落水池，一滴水花都冇！'
  },
  {
    id: 3,
    title: '第三關 · 海神之吻警告',
    subtitle: '美式高水位！一唔小心就濕晒屁股',
    stool: 'softserve',
    toilet: 'american',
    waterDepth: 'deep',
    targetGrams: 210,
    parTime: 19,
    timeLimit: 50,
    tip: '水面極近！保持左手窄口（20-35%），輕輕慢慢流線入水。'
  },
  {
    id: 4,
    title: '第四關 · 乾旱羊屎陣',
    subtitle: '超高阻力！小心谷到面紅兼變彈珠機',
    stool: 'pebbles',
    toilet: 'classic',
    waterDepth: 'medium',
    targetGrams: 190,
    parTime: 24,
    timeLimit: 55,
    tip: '左手要開夠闊（50%+）先推得郁，但一推郁即刻減力，避免高速飛彈！'
  },
  {
    id: 5,
    title: '第五關 · 巨蟒降臨深淵',
    subtitle: '蹲廁高落差 × 超長巨蟒，挑戰連貫拉絲',
    stool: 'python',
    toilet: 'squat',
    waterDepth: 'shallow',
    targetGrams: 280,
    parTime: 26,
    timeLimit: 60,
    tip: '巨蟒好重！唔好早斷，盡量一條過慢慢垂落去掂水再夾斷！'
  },
  {
    id: 6,
    title: '最終關 · 三萬呎麻辣危機',
    subtitle: '飛機亂流 × 麻辣高壓！終極括約肌試煉',
    stool: 'spicy',
    toilet: 'airplane',
    waterDepth: 'deep',
    targetGrams: 240,
    parTime: 22,
    timeLimit: 55,
    tip: '麻辣會自己狂湧！左手要似水龍頭咁精準收放，趁亂流停頓先放行！'
  }
];
