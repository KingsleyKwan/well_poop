/**
 * Well Poop (順暢大師) - Game Data: Stool Types, Zoomed-In Authentic Cross-Section Toilet Designs, Water Depths & Campaign Levels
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
    viscosity: 0.45,
    minAperture: 0.14,
    extrudeSpeed: 1.0,
    gravityScale: 1.0,
    splashFactor: 1.0,
    cohesion: 0.72,
    pelletMode: false,
    autoPressure: 0.0,
    scatterChance: 0.0,
    baseDensity: 1.0,
    buoyancy: 1.04,
    wipesNeeded: 2,
    minBreakGrams: 38,
    maxBreakGrams: 76,
    randomBreakChance: 0.24,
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
    buoyancy: 0.74,
    wipesNeeded: 1,
    minBreakGrams: 8,
    maxBreakGrams: 18,
    randomBreakChance: 0.55,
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
    buoyancy: 1.14,
    wipesNeeded: 4,
    minBreakGrams: 24,
    maxBreakGrams: 52,
    randomBreakChance: 0.38,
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
    buoyancy: 1.10,
    wipesNeeded: 5,
    minBreakGrams: 16,
    maxBreakGrams: 38,
    randomBreakChance: 0.52,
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
    buoyancy: 0.92,
    wipesNeeded: 3,
    minBreakGrams: 75,
    maxBreakGrams: 140,
    randomBreakChance: 0.16,
  }
};

export const WATER_DEPTHS = {
  shallow: {
    id: 'shallow',
    name: '淺水',
    depthOffset: 0.045,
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
    depthOffset: -0.058,
    splashMult: 1.28,
    waveHeightMult: 1.25,
  }
};

/**
 * Zoomed-In Side-View Cutaway Coordinates:
 * Camera zooms closely onto the hips/thighs + full tankless cutaway toilet bowl!
 * Upper torso crops naturally at the top edge so both the toilet & silhouette feel chunky,
 * readable, and match the exact proportions of the reference illustrations.
 */
export const TOILET_DESIGNS = {
  classic: {
    id: 'classic',
    name: '家居標準坐廁',
    emoji: '🚽',
    desc: '經典S型隔氣彎管橫切面，標準水封與陶瓷弧壁。',
    posture: 'sit',
    rimY: 0.36,
    floorY: 0.89,
    nozzleX: 0.49,
    nozzleY: 0.365,
    buttDangerY: 0.405,
    waterSurfaceY: 0.67,
    basinBottomY: 0.795,
    poolLeftX: 0.35,
    poolRightX: 0.69,
    weirX: 0.25,
    drainX: 0.22,
    splashBounce: 1.0,
    turbulence: 0.0,
    hasShelf: false,
    shelf: null,
    leftWall: [
      { x: 0.32, y: 0.36 },
      { x: 0.34, y: 0.51 },
      { x: 0.38, y: 0.67 },
      { x: 0.39, y: 0.795 },
    ],
    rightWall: [
      { x: 0.82, y: 0.36 },
      { x: 0.77, y: 0.51 },
      { x: 0.69, y: 0.67 },
      { x: 0.56, y: 0.795 },
    ],
    waterColor: 'rgba(72, 187, 208, 0.52)',
    waterDeepColor: 'rgba(42, 152, 176, 0.78)',
  },
  american: {
    id: 'american',
    name: '美式深水大池',
    emoji: '🌊',
    desc: '高水封虹吸式美式馬桶！水面超闊且極近屁股，一唔小心就中海神之吻！',
    posture: 'sit',
    rimY: 0.36,
    floorY: 0.89,
    nozzleX: 0.50,
    nozzleY: 0.365,
    buttDangerY: 0.405,
    waterSurfaceY: 0.555,
    basinBottomY: 0.795,
    poolLeftX: 0.33,
    poolRightX: 0.75,
    weirX: 0.24,
    drainX: 0.21,
    splashBounce: 1.32,
    turbulence: 0.0,
    hasShelf: false,
    shelf: null,
    leftWall: [
      { x: 0.31, y: 0.36 },
      { x: 0.33, y: 0.55 },
      { x: 0.37, y: 0.68 },
      { x: 0.38, y: 0.795 },
    ],
    rightWall: [
      { x: 0.83, y: 0.36 },
      { x: 0.78, y: 0.54 },
      { x: 0.72, y: 0.68 },
      { x: 0.60, y: 0.795 },
    ],
    waterColor: 'rgba(34, 172, 224, 0.54)',
    waterDeepColor: 'rgba(14, 128, 186, 0.80)',
  },
  german: {
    id: 'german',
    name: '德式乾爽平台',
    emoji: '🇩🇪',
    desc: '經典德式平沖式橫切面！正下方係微斜陶瓷乾平台，輕放滑入前方水池即可零水花！',
    posture: 'sit',
    rimY: 0.36,
    floorY: 0.89,
    nozzleX: 0.45,
    nozzleY: 0.365,
    buttDangerY: 0.405,
    waterSurfaceY: 0.70,
    basinBottomY: 0.81,
    poolLeftX: 0.56,
    poolRightX: 0.79,
    weirX: 0.31,
    drainX: 0.24,
    splashBounce: 0.88,
    turbulence: 0.0,
    hasShelf: true,
    shelf: {
      x1: 0.30, y1: 0.55,
      x2: 0.58, y2: 0.60,
      friction: 0.88,
    },
    leftWall: [
      { x: 0.30, y: 0.36 },
      { x: 0.30, y: 0.55 },
      { x: 0.57, y: 0.60 },
      { x: 0.56, y: 0.70 },
      { x: 0.56, y: 0.81 },
    ],
    rightWall: [
      { x: 0.83, y: 0.36 },
      { x: 0.81, y: 0.55 },
      { x: 0.79, y: 0.70 },
      { x: 0.70, y: 0.81 },
    ],
    waterColor: 'rgba(72, 187, 208, 0.52)',
    waterDeepColor: 'rgba(42, 152, 176, 0.78)',
  },
  squat: {
    id: 'squat',
    name: '深淵蹲廁',
    emoji: '🕳️',
    desc: '嵌入式蹲廁橫切面！高空自由落體落差極大，拉長貼水先夾斷係王道！',
    posture: 'squat',
    rimY: 0.54,
    floorY: 0.91,
    nozzleX: 0.45,
    nozzleY: 0.41,
    buttDangerY: 0.445,
    waterSurfaceY: 0.77,
    basinBottomY: 0.87,
    poolLeftX: 0.34,
    poolRightX: 0.62,
    weirX: 0.25,
    drainX: 0.20,
    splashBounce: 1.12,
    turbulence: 0.0,
    hasShelf: false,
    shelf: null,
    leftWall: [
      { x: 0.28, y: 0.54 },
      { x: 0.32, y: 0.66 },
      { x: 0.34, y: 0.77 },
      { x: 0.35, y: 0.87 },
    ],
    rightWall: [
      { x: 0.82, y: 0.54 },
      { x: 0.71, y: 0.66 },
      { x: 0.62, y: 0.77 },
      { x: 0.56, y: 0.87 },
    ],
    waterColor: 'rgba(52, 198, 184, 0.52)',
    waterDeepColor: 'rgba(20, 150, 140, 0.78)',
  },
  airplane: {
    id: 'airplane',
    name: '飛機亂流窄廁',
    emoji: '✈️',
    desc: '不鏽鋼真空漏斗橫切面＋藍色機艙消毒水＋氣流晃動！',
    posture: 'sit',
    rimY: 0.36,
    floorY: 0.89,
    nozzleX: 0.49,
    nozzleY: 0.365,
    buttDangerY: 0.405,
    waterSurfaceY: 0.69,
    basinBottomY: 0.81,
    poolLeftX: 0.37,
    poolRightX: 0.64,
    weirX: 0.33,
    drainX: 0.29,
    splashBounce: 1.05,
    turbulence: 1.0,
    hasShelf: false,
    shelf: null,
    leftWall: [
      { x: 0.30, y: 0.36 },
      { x: 0.34, y: 0.53 },
      { x: 0.37, y: 0.69 },
      { x: 0.41, y: 0.81 },
    ],
    rightWall: [
      { x: 0.79, y: 0.36 },
      { x: 0.72, y: 0.53 },
      { x: 0.64, y: 0.69 },
      { x: 0.57, y: 0.81 },
    ],
    waterColor: 'rgba(37, 99, 235, 0.55)',
    waterDeepColor: 'rgba(29, 78, 216, 0.82)',
  },
  marathon: {
    id: 'marathon',
    name: '馬拉松臨時廁所',
    emoji: '🏃‍♂️',
    desc: '起跑前黑漆漆膠流動廁所！無燈、烏蠅飛舞兼門外勁多人排隊催命！',
    posture: 'sit',
    isPortaPotty: true,
    hasDarkInterior: true,
    rimY: 0.36,
    floorY: 0.89,
    nozzleX: 0.49,
    nozzleY: 0.365,
    buttDangerY: 0.405,
    waterSurfaceY: 0.72,
    basinBottomY: 0.86,
    poolLeftX: 0.33,
    poolRightX: 0.72,
    weirX: 0.28,
    drainX: 0.24,
    splashBounce: 1.18,
    turbulence: 0.0,
    hasShelf: false,
    shelf: null,
    leftWall: [
      { x: 0.30, y: 0.36 },
      { x: 0.31, y: 0.56 },
      { x: 0.33, y: 0.72 },
      { x: 0.33, y: 0.86 },
    ],
    rightWall: [
      { x: 0.80, y: 0.36 },
      { x: 0.76, y: 0.56 },
      { x: 0.72, y: 0.72 },
      { x: 0.72, y: 0.86 },
    ],
    waterColor: 'rgba(30, 64, 175, 0.72)',
    waterDeepColor: 'rgba(15, 36, 98, 0.94)',
  },
  seaside: {
    id: 'seaside',
    name: '海邊自然蹲廁',
    emoji: '🌊',
    desc: '木棧道直通大海！回歸自然聽住海浪聲，但大浪打過嚟時落屎極易濺水！',
    posture: 'squat',
    isOpenSea: true,
    rimY: 0.52,
    floorY: 0.91,
    nozzleX: 0.45,
    nozzleY: 0.40,
    buttDangerY: 0.445,
    waterSurfaceY: 0.74,
    basinBottomY: 0.94,
    poolLeftX: 0.02,
    poolRightX: 0.98,
    weirX: 0.02,
    drainX: 0.01,
    splashBounce: 1.20,
    turbulence: 0.0,
    hasShelf: false,
    shelf: null,
    leftWall: [
      { x: 0.01, y: 0.52 },
      { x: 0.01, y: 0.94 },
    ],
    rightWall: [
      { x: 0.99, y: 0.52 },
      { x: 0.99, y: 0.94 },
    ],
    waterColor: 'rgba(14, 165, 233, 0.52)',
    waterDeepColor: 'rgba(3, 105, 161, 0.82)',
  },
  japanese: {
    id: 'japanese',
    name: '日式智能免治馬桶',
    emoji: '🇯🇵',
    desc: '東京五星級免治坐廁！排完之後有專屬「溫水洗屁股」噴嘴程序，超寫意！',
    posture: 'sit',
    hasBidet: true,
    rimY: 0.36,
    floorY: 0.89,
    nozzleX: 0.49,
    nozzleY: 0.365,
    buttDangerY: 0.405,
    waterSurfaceY: 0.66,
    basinBottomY: 0.795,
    poolLeftX: 0.35,
    poolRightX: 0.70,
    weirX: 0.25,
    drainX: 0.22,
    splashBounce: 0.96,
    turbulence: 0.0,
    hasShelf: false,
    shelf: null,
    leftWall: [
      { x: 0.32, y: 0.36 },
      { x: 0.34, y: 0.51 },
      { x: 0.38, y: 0.66 },
      { x: 0.39, y: 0.795 },
    ],
    rightWall: [
      { x: 0.82, y: 0.36 },
      { x: 0.77, y: 0.51 },
      { x: 0.70, y: 0.66 },
      { x: 0.57, y: 0.795 },
    ],
    waterColor: 'rgba(56, 189, 248, 0.48)',
    waterDeepColor: 'rgba(2, 132, 199, 0.75)',
  },
  oldschool: {
    id: 'oldschool',
    name: '舊式紅膠桶廁所',
    emoji: '🪣',
    desc: '懷舊老香港無水箱舊坐廁！完事記得自己拎隔離個「紅膠桶」倒水沖廁！',
    posture: 'sit',
    needsBucketFlush: true,
    rimY: 0.36,
    floorY: 0.89,
    nozzleX: 0.49,
    nozzleY: 0.365,
    buttDangerY: 0.405,
    waterSurfaceY: 0.68,
    basinBottomY: 0.795,
    poolLeftX: 0.35,
    poolRightX: 0.68,
    weirX: 0.25,
    drainX: 0.22,
    splashBounce: 1.06,
    turbulence: 0.0,
    hasShelf: false,
    shelf: null,
    leftWall: [
      { x: 0.32, y: 0.36 },
      { x: 0.34, y: 0.51 },
      { x: 0.38, y: 0.68 },
      { x: 0.39, y: 0.795 },
    ],
    rightWall: [
      { x: 0.81, y: 0.36 },
      { x: 0.76, y: 0.51 },
      { x: 0.68, y: 0.68 },
      { x: 0.56, y: 0.795 },
    ],
    waterColor: 'rgba(101, 163, 13, 0.36)',
    waterDeepColor: 'rgba(63, 98, 18, 0.66)',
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
    parTime: 12,
    timeLimit: 45,
    tip: '左手先窄口塑出「尖頭」垂直入水，即可觸發跳水「壓水花」加分！零水花有大獎，彈濕身體會重扣分！'
  },
  {
    id: 2,
    title: '第二關 · 德式工藝',
    subtitle: '善用陶瓷乾平台，優雅滑落水池',
    stool: 'banana',
    toilet: 'german',
    waterDepth: 'medium',
    targetGrams: 220,
    parTime: 15,
    timeLimit: 50,
    tip: '控制落點輕放上平台，再慢慢借重力滑落前方水池，一滴水花都冇！'
  },
  {
    id: 3,
    title: '第三關 · 海神之吻警告',
    subtitle: '美式高水位！一唔小心就濕晒屁股',
    stool: 'softserve',
    toilet: 'american',
    waterDepth: 'deep',
    targetGrams: 210,
    parTime: 14,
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
    parTime: 16,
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
    parTime: 18,
    timeLimit: 60,
    tip: '巨蟒好重！唔好早斷，盡量一條過慢慢垂落去掂水再夾斷！'
  },
  {
    id: 6,
    title: '第六關 · 三萬呎麻辣危機',
    subtitle: '飛機亂流 × 麻辣高壓！終極括約肌試煉',
    stool: 'spicy',
    toilet: 'airplane',
    waterDepth: 'deep',
    targetGrams: 240,
    parTime: 15,
    timeLimit: 55,
    tip: '麻辣會自己狂湧！左手要似水龍頭咁精準收放，趁亂流停頓先放行！'
  },
  {
    id: 7,
    title: '第七關 · 馬拉松開跑前夕',
    subtitle: '無燈流動廁所 × 門外排隊狂敲門！',
    stool: 'softserve',
    toilet: 'marathon',
    waterDepth: 'medium',
    targetGrams: 200,
    parTime: 13,
    timeLimit: 48,
    tip: '裡面黑漆漆又有烏蠅！快啲安全搞掂，趕住去起跑線呀！'
  },
  {
    id: 8,
    title: '第八關 · 海邊聽浪蹲廁',
    subtitle: '木棧道直通大海！睇準浪退先落屎！',
    stool: 'banana',
    toilet: 'seaside',
    waterDepth: 'medium',
    targetGrams: 220,
    parTime: 15,
    timeLimit: 55,
    tip: '留意海浪湧過嚟嗰陣水位會升高！趁浪退平靜先精準尖頭入海！'
  },
  {
    id: 9,
    title: '第九關 · 東京五星免治',
    subtitle: '日式智能馬桶！完事體驗溫水洗屁股',
    stool: 'spicy',
    toilet: 'japanese',
    waterDepth: 'medium',
    targetGrams: 230,
    parTime: 15,
    timeLimit: 52,
    tip: '麻辣好難搞？唔怕！日式免治馬桶完事會有溫水洗屁股幫你紓緩！'
  },
  {
    id: 10,
    title: '第十關 · 懷舊紅膠桶沖水',
    subtitle: '老香港舊廁所 × 巨蟒！完事自己倒水沖',
    stool: 'python',
    toilet: 'oldschool',
    waterDepth: 'medium',
    targetGrams: 260,
    parTime: 17,
    timeLimit: 58,
    tip: '舊廁所冇水箱！拉完巨蟒記得拎隔離個紅膠桶倒水沖落喉！'
  }
];

function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getTodayDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyChallenge(date = new Date()) {
  const dateKey = getTodayDateKey(date);
  const rand = mulberry32(hashSeed(`well-poop-daily-${dateKey}`));
  const stoolKeys = Object.keys(STOOL_TYPES);
  const toiletKeys = Object.keys(TOILET_DESIGNS);
  const depthKeys = Object.keys(WATER_DEPTHS);

  const stool = stoolKeys[Math.floor(rand() * stoolKeys.length)];
  const toilet = toiletKeys[Math.floor(rand() * toiletKeys.length)];
  const waterDepth = depthKeys[Math.floor(rand() * depthKeys.length)];
  const targetGrams = 170 + Math.floor(rand() * 11) * 10; // 170g..270g
  const parTime = Math.round(10 + (targetGrams - 160) * 0.06);
  const timeLimit = parTime + 32;

  return {
    dateKey,
    displayDate: `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`,
    stool,
    toilet,
    waterDepth,
    targetGrams,
    parTime,
    timeLimit,
  };
}

export function getRandomChallenge() {
  const stoolKeys = Object.keys(STOOL_TYPES);
  const toiletKeys = Object.keys(TOILET_DESIGNS);
  const depthKeys = Object.keys(WATER_DEPTHS);

  const stool = stoolKeys[Math.floor(Math.random() * stoolKeys.length)];
  const toilet = toiletKeys[Math.floor(Math.random() * toiletKeys.length)];
  const waterDepth = depthKeys[Math.floor(Math.random() * depthKeys.length)];
  const targetGrams = 170 + Math.floor(Math.random() * 11) * 10;
  const parTime = Math.round(10 + (targetGrams - 160) * 0.06);
  const timeLimit = parTime + 32;

  return { stool, toilet, waterDepth, targetGrams, parTime, timeLimit };
}

export const TITLE_CATALOG = [
  // ---- Legend Tier ----
  { id: 'king_of_poop', emoji: '👑', name: '屎王之王', tier: 'legend', hint: '以 S+ 零水花、≥98% 排清兼高分壓水登頂！' },
  { id: 'speed_king', emoji: '⚡', name: '秒速痾屎王', tier: 'legend', hint: '零水花排清 ≥95%，仲要比達標快至少 2.8 秒！' },
  { id: 'poop_alchemist', emoji: '⚗️', name: '屎之鍊金術師', tier: 'legend', hint: '於「自由實驗」零水花排清，或打出 2 次重量級 9.2+ 壓水！' },
  { id: 'poop_artist', emoji: '🎨', name: '屎之藝術家', tier: 'legend', hint: '零水花兼壓水分 ≥320、加權入水 ≥8.6/10！' },

  // ---- Master Tier ----
  { id: 'poop_pillar', emoji: '🗼', name: '屎柱', tier: 'master', hint: '一氣呵成拉出一條過佔總量 ≥56%（≥110g）嘅巨柱！' },
  { id: 'high_altitude_work', emoji: '🪂', name: '高空作業', tier: 'master', hint: '喺「飛機亂流窄廁」零水花排清 ≥90%！' },
  { id: 'squat_master', emoji: '🦵', name: '深蹲大師', tier: 'master', hint: '喺「深淵蹲廁」零水花排清 ≥90%！' },
  { id: 'german_engineer', emoji: '🇩🇪', name: '德式滑梯建築師', tier: 'master', hint: '喺「德式乾爽平台」零水花排清 ≥90%！' },
  { id: 'marathon_runner', emoji: '🏃‍♂️', name: '馬拉松起跑衝刺手', tier: 'master', hint: '喺「馬拉松臨時廁所」零水花排清 ≥90%！' },
  { id: 'seaside_surfer', emoji: '🌊', name: '聽浪自然大師', tier: 'master', hint: '喺「海邊自然蹲廁」避過海浪零水花排清 ≥90%！' },
  { id: 'washlet_noble', emoji: '🇯🇵', name: '免治貴族', tier: 'master', hint: '喺「日式智能免治馬桶」零水花排清 ≥90%！' },
  { id: 'bucket_master', emoji: '🪣', name: '紅膠桶倒水王', tier: 'master', hint: '喺「舊式紅膠桶廁所」零水花排清 ≥90%！' },
  { id: 'force_master', emoji: '💪', name: '痾屎力度達人', tier: 'master', hint: '零水花排清 ≥95%，全程溫柔控力（耐力條唔過 55%）！' },
  { id: 'poop_pro', emoji: '🏅', name: '痾屎達人', tier: 'master', hint: '零水花排清 ≥95% 且綜合評分達 A 級以上！' },

  // ---- Style & Stool Signature Tier ----
  { id: 'sheep_pellet_lord', emoji: '🐑', name: '羊屎君', tier: 'style', hint: '駕馭「羊屎粒」排清 ≥90% 且最多彈中 1 次水花！' },
  { id: 'spicy_jet', emoji: '🌶️', name: '噴射火龍果', tier: 'style', hint: '鎮住「麻辣噴射」零水花排清 ≥90%！' },
  { id: 'python_tamer', emoji: '🐍', name: '巨蟒馴獸師', tier: 'style', hint: '降服「巨型大蟒蛇」零水花排清 ≥95%！' },
  { id: 'poop_bun', emoji: '🥟', name: '屎仔包', tier: 'style', hint: '用「軟雪糕」盤出完美包形，或只排出可愛小份（20-65%）就沖走！' },
  { id: 'poop_drop_plus', emoji: '💧', name: '屎滴加', tier: 'style', hint: '排清 ≥85% 但僅僅彈中 1–2 滴水花，功虧一簣！' },
  { id: 'phone_scroller', emoji: '🐢', name: '帶電話入廁所', tier: 'style', hint: '慢慢嘆超過達標 12 秒以上，但依然穩陣排清！' },
  { id: 'dry_god', emoji: '✨', name: '乾爽之神', tier: 'style', hint: '零水花完成排便（≥85%）！' },
  { id: 'steady_pooper', emoji: '🧘', name: '穩陣如廁家', tier: 'style', hint: '平穩完成一局如廁挑戰。' },

  // ---- Funny & Disaster Tier ----
  { id: 'brain_poop', emoji: '🧠', name: '腦裝屎', tier: 'funny', hint: '綜合評分倒扣到變負分，或坐足幾秒幾乎冇排就沖廁…' },
  { id: 'air_crash_poop', emoji: '✈️', name: '空中浩劫（屎）', tier: 'funny', hint: '喺「飛機亂流窄廁」彈中水花或谷爆氣失控！' },
  { id: 'poop_water_lover', emoji: '🌊', name: '愛玩（屎）水的人', tier: 'funny', hint: '單局彈中身體 ≥4 次，或者水花重罰倒扣 ≥350 分！' },
  { id: 'spicy_disaster', emoji: '🔥', name: '菊花殘・滿地傷', tier: 'funny', hint: '遇上「麻辣噴射」兼彈中 ≥3 次水花！' },
  { id: 'poseidon_victim', emoji: '🔱', name: '海神之吻受害者', tier: 'funny', hint: '喺「美式深水大池」連中 ≥3 次海神之吻！' },
  { id: 'scissor_hands', emoji: '✂️', name: '括約肌剪刀手', tier: 'funny', hint: '狂夾切出 ≥5 粒細碎粒，或單局手動夾斷 ≥10 次！' },
  { id: 'overstrain_warrior', emoji: '🥵', name: '爆氣谷屎戰士', tier: 'funny', hint: '單局谷爆氣／抽筋 ≥2 次！' },
  { id: 'rush_meeting', emoji: '⏱️', name: '急住開會', tier: 'funny', hint: '7 秒內未排夠 40% 就急急腳沖廁走人！' },

  // ---- Hidden Easter Egg Tier ----
  { id: 'turbulence_survivor', emoji: '✈️🌩️', name: '三萬呎亂流求生者', tier: 'egg', hint: '隱藏彩蛋：喺「飛機亂流窄廁」突遇劇烈氣流扣安全帶警報！' },
  { id: 'dragonfruit_victim', emoji: '🐉', name: '紅肉火龍果受害者', tier: 'egg', hint: '隱藏彩蛋：嚇死以為大出血，原來昨晚食咗紅肉火龍果！' },
  { id: 'blackout_agent', emoji: '🔦', name: '摸黑痾屎特務', tier: 'egg', hint: '隱藏彩蛋：痾到一半全場突然停電，靠電話電筒頂硬上！' },
  { id: 'door_kick_master', emoji: '🦵', name: '神腿頂門大師', tier: 'egg', hint: '隱藏彩蛋：有人突然開門，極速伸腳一嘢頂住度門！' },
  { id: 'knock_immune', emoji: '✊', name: '門外催命唔驚王', tier: 'egg', hint: '隱藏彩蛋：門外係咁瘋狂敲門催促都面不改容！' },
  { id: 'quake_survivor', emoji: '🌋', name: '地震都唔起身硬漢', tier: 'egg', hint: '隱藏彩蛋：突發地震搖到甩肺，依然堅持痾埋先算！' },
  { id: 'plunger_hero', emoji: '🪠', name: '緊急通渠救星', tier: 'egg', hint: '隱藏彩蛋：沖廁竟然塞渠！狂泵通渠泵成功通返晒！' },
  { id: 'no_water_survivor', emoji: '🚱', name: '停水求生水桶王', tier: 'egg', hint: '隱藏彩蛋：沖廁先發現停水冇廁所水，臨危應變！' },
  { id: 'enoki_witness', emoji: '🍄', name: '金菇「聽日見」見證者', tier: 'egg', hint: '隱藏彩蛋：喺健康香蕉屎入面偶遇原條消化唔到嘅金菇！' },
  { id: 'corn_collector', emoji: '🌽', name: '黃金粟米收藏家', tier: 'egg', hint: '隱藏彩蛋：發現昨晚食落肚、原粒完好無缺嘅黃金粟米！' },
  { id: 'phone_catcher', emoji: '📱', name: '凌空救機神手', tier: 'egg', hint: '隱藏彩蛋：電話差啲跌落屎坑嗰刻，神速凌空救返部機！' },
  { id: 'roach_slayer', emoji: '🩴', name: '拖鞋滅蟑神手', tier: 'egg', hint: '隱藏彩蛋：廁所小強彈出「?!」嗰刻極速拍／踩中一嘢 KO！' },
  { id: 'roach_balance_fail', emoji: '😵', name: '拍蟑失平衡大師', tier: 'egg', hint: '隱藏彩蛋：拍小強慢咗半拍打唔中，仲失埋平衡喺馬桶搖到甩肺！' },
  { id: 'roach_roommate', emoji: '🪳', name: '廁所小強室友', tier: 'egg', hint: '隱藏彩蛋：去廁所期間偶遇路過打招呼嘅廁所小強！' },
  { id: 'sock_survivor', emoji: '🧦', name: '斷襪求生傳奇', tier: 'egg', hint: '隱藏彩蛋：遇上無廁紙絕境，忍痛犧牲左腳隻襪！' },
  { id: 'stall_rescue', emoji: '🆘', name: '隔離格救命恩人', tier: 'egg', hint: '隱藏彩蛋：無廁紙時成功召喚隔離格拋卷新紙！' },
  { id: 'no_paper_yolo', emoji: '💨', name: '無紙硬漢', tier: 'egg', hint: '隱藏彩蛋：冇廁紙都唔怕，當冇事企起身硬沖！' },
  { id: 'chosen_one', emoji: '👑🍄', name: '金菇配無紙・天選之人', tier: 'egg', hint: '極罕見奇蹟：同一局同時遇見金菇同無廁紙！' },
];

export function getTitleById(id) {
  return TITLE_CATALOG.find((t) => t.id === id) || null;
}


