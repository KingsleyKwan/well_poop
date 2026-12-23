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
    clogThresholdGrams: 58, // 塞喉門檻：最長一截達呢個克數先塞（0=永遠唔塞）
    randomBreakChance: 0.24,
  },
  pebbles: {
    id: 'pebbles',
    name: '乾硬羊屎粒',
    tag: 'Type 1 · 高阻彈跳',
    emoji: '🌰',
    desc: '又乾又硬似彈珠！秘訣係開闊少少、用最細力度（25–40%）逐粒輕輕落，粒與粒之間可放鬆或夾斷控節奏！',
    color: '#5A3A22',
    highlight: '#7A5234',
    shadow: '#382212',
    viscosity: 0.78,
    minAperture: 0.28,
    extrudeSpeed: 0.78,
    gravityScale: 1.12,
    splashFactor: 1.04,
    cohesion: 0.22,
    pelletMode: true,
    autoPressure: 0.0,
    scatterChance: 0.0,
    baseDensity: 1.35,
    buoyancy: 0.74,
    wipesNeeded: 1,
    minBreakGrams: 8,
    maxBreakGrams: 18,
    clogThresholdGrams: 0, // 塞喉門檻：最長一截達呢個克數先塞（0=永遠唔塞）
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
    clogThresholdGrams: 0, // 軟身唔夠硬，沖水自己斷開過彎，永遠唔塞喉
    randomBreakChance: 0.38,
  },
  spicy: {
    id: 'spicy',
    name: '麻辣噴射',
    tag: 'Type 6 · 失控高壓',
    emoji: '🌶️',
    desc: '爛屎嚟㗎！左手開少少就自己流出嚟，唔使點用力；一俾力就即刻扇形噴射，水花四濺！',
    color: '#9C4A1A',
    highlight: '#C9682C',
    shadow: '#632909',
    viscosity: 0.20,
    minAperture: 0.05,
    extrudeSpeed: 1.30,
    gravityScale: 1.05,
    splashFactor: 1.30,
    cohesion: 0.10,
    pelletMode: false,
    autoPressure: 0.46,
    scatterChance: 0.42,
    baseDensity: 0.80,
    buoyancy: 1.10,
    wipesNeeded: 5,
    minBreakGrams: 7,
    maxBreakGrams: 16,
    clogThresholdGrams: 0, // 塞喉門檻：最長一截達呢個克數先塞（0=永遠唔塞）
    randomBreakChance: 0.85,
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
    clogThresholdGrams: 50, // 巨蟒又粗又硬，門檻低過香蕉，較易塞喉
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

// 凍凍廁板系統：控制桿起始上限與 7 秒線性解凍設定
export const SEAT_TEMPS = {
  normal: {
    id: 'normal',
    name: '常溫',
    shortLabel: '常溫廁板',
    emoji: '🪑',
    startCap: 1.0,
    thawSeconds: 0,
    coldLevel: 0,
  },
  cool: {
    id: 'cool',
    name: '微凍',
    shortLabel: '微凍廁板',
    emoji: '🌬️',
    startCap: 0.60,
    thawSeconds: 7.0,
    coldLevel: 1,
  },
  cold: {
    id: 'cold',
    name: '凍',
    shortLabel: '凍廁板',
    emoji: '❄️',
    startCap: 0.40,
    thawSeconds: 7.0,
    coldLevel: 2,
  },
  freezing: {
    id: 'freezing',
    name: '超凍',
    shortLabel: '超凍廁板',
    emoji: '🥶',
    startCap: 0.20,
    thawSeconds: 7.0,
    coldLevel: 3,
  },
};

export function toiletSupportsColdSeat(toiletId) {
  const toilet = TOILET_DESIGNS[toiletId];
  if (!toilet) return false;
  // 日式智能免治馬桶有暖板功能（恆溫 38°C），永遠唔會有凍凍廁板
  if (toilet.hasBidet) return false;
  // 蹲廁本身冇廁板坐
  if (toilet.posture === 'squat') return false;
  return true;
}

export function resolveSeatTemp(seatTempId, toiletId) {
  if (!toiletSupportsColdSeat(toiletId)) return 'normal';
  return SEAT_TEMPS[seatTempId] ? seatTempId : 'normal';
}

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
    nozzleY: 0.475,
    buttDangerY: 0.505,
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
    desc: '起跑前黑漆漆無水蹲式流動廁所！無燈、無水乾坑、烏蠅飛舞兼門外勁多人排隊催命！',
    posture: 'squat',
    isPortaPotty: true,
    hasDarkInterior: true,
    isDryPit: true,
    rimY: 0.54,
    floorY: 0.91,
    nozzleX: 0.45,
    nozzleY: 0.475,
    buttDangerY: 0.505,
    waterSurfaceY: 0.89,
    basinBottomY: 0.89,
    poolLeftX: 0.27,
    poolRightX: 0.65,
    weirX: 0.28,
    drainX: 0.24,
    splashBounce: 0.0,
    turbulence: 0.0,
    hasShelf: false,
    shelf: null,
    leftWall: [
      { x: 0.28, y: 0.54 },
      { x: 0.26, y: 0.72 },
      { x: 0.25, y: 0.89 },
    ],
    rightWall: [
      { x: 0.66, y: 0.54 },
      { x: 0.68, y: 0.72 },
      { x: 0.69, y: 0.89 },
    ],
    waterColor: 'rgba(0, 0, 0, 0)',
    waterDeepColor: 'rgba(0, 0, 0, 0)',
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
    nozzleY: 0.455,
    buttDangerY: 0.485,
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
    chapter: '第一章 · 第 1 關',
    storyMood: '🌅',
    timePlace: '⏰ 星期一 07:45 · 屋企標準坐廁',
    title: '第一章 第 1 關 · 晨早出門黃金十分鐘',
    subtitle: '出門返工前嘅完美清倉，千祈唔好彈濕褲！',
    storyText: '尋晚準時十一點瞓，食咗碗西蘭花加半條香蕉，腸胃狀態滿分！但仲有 15 分鐘就走車，要喺屋企呢個熟晒路嘅標準坐廁快手清倉，記住唔好彈濕個屁股又要換褲！',
    stool: 'banana',
    toilet: 'classic',
    waterDepth: 'medium',
    targetGrams: 180,
    parTime: 12,
    timeLimit: 45,
    tip: '左手綠區開、右手輕推＝零水花！'
  },
  {
    id: 2,
    chapter: '第一章 · 第 2 關',
    storyMood: '🏢',
    timePlace: '⏰ 星期二 10:30 · 中環寫字樓洗手間',
    title: '第一章 第 2 關 · 中環寫字樓帶薪如廁',
    subtitle: '凍齋啡起效！體驗德式乾平台優雅滑水',
    storyText: '朝早返工隊完杯凍齋啡，一坐埋位即刻有感覺！公司最近裝修換咗德國名牌乾平台坐廁，趁未開會入去享受十五分鐘神聖嘅「帶薪痾屎」，順便優雅滑落水池零水花！',
    stool: 'banana',
    toilet: 'german',
    waterDepth: 'medium',
    targetGrams: 220,
    parTime: 15,
    timeLimit: 50,
    tip: '輕放上陶瓷平台，唔會彈水花！'
  },
  {
    id: 3,
    chapter: '第一章 · 第 3 關',
    storyMood: '🧋',
    timePlace: '⏰ 星期三 13:40 · 尖沙咀大商場洗手間',
    title: '第一章 第 3 關 · 凍奶茶雪糕後商場激戰',
    subtitle: '美式高水位！一唔小心就中「海神之吻」',
    storyText: '晏晝太趕，喺茶記隊完凍奶茶再加杯軟雪糕，行入商場個肚即時咕嚕咕嚕響！衝入格仔見個美式高水位坐廁，池水高到就嚟掂到屁股，今次千祈唔好中「海神之吻」呀！',
    stool: 'softserve',
    toilet: 'american',
    waterDepth: 'deep',
    targetGrams: 210,
    parTime: 14,
    timeLimit: 50,
    tip: '水位極高！左手窄口、右手極輕力！'
  },
  {
    id: 4,
    chapter: '第一章 · 第 4 關',
    storyMood: '💻',
    timePlace: '⏰ 星期四 22:15 · 屋企廁所',
    title: '第一章 第 4 關 · 連日 OT 乾旱羊屎危機',
    subtitle: '外賣少飲水！小心谷到面紅兼變彈珠機',
    storyText: '呢幾日趕 Deadline 連續 OT，淨係食外賣叉燒飯又唔記得飲水，搞到腸道乾過撒哈拉沙漠！返到屋企坐咗五分鐘仲係一粒粒硬掘掘，再亂谷落去真係會變彈珠機㗎！',
    stool: 'pebbles',
    toilet: 'classic',
    waterDepth: 'medium',
    targetGrams: 190,
    parTime: 16,
    timeLimit: 55,
    tip: '左手開闊（50%+），一郁即刻收細力！'
  },
  {
    id: 5,
    chapter: '第一章 · 第 5 關',
    storyMood: '🥬',
    timePlace: '⏰ 星期五 19:20 · 舊區街市公廁蹲廁',
    title: '第一章 第 5 關 · 街市公廁嘅巨蟒試煉',
    subtitle: '忍咗兩日大軍壓境！蹲廁高落差挑戰連貫拉絲',
    storyText: '忍咗足足兩日先捱到星期五放工，去完街市買餸突然覺得「大軍壓境」忍唔到返屋企！唯有硬住頭皮衝入隔離個傳統蹲廁——成條超長巨蟒蓄勢待發，高空落差考驗大脾肌！',
    stool: 'python',
    toilet: 'squat',
    waterDepth: 'shallow',
    targetGrams: 280,
    parTime: 18,
    timeLimit: 60,
    tip: '巨蟒好重！貼水慢慢放落先夾斷！'
  },
  {
    id: 6,
    chapter: '第一章 · 第 6 關',
    storyMood: '✈️',
    timePlace: '⏰ 星期六 01:30 · 飛東京廉航紅眼機艙',
    title: '第一章 第 6 關 · 三萬呎紅眼機麻辣警報',
    subtitle: '上機前食大辣米線！亂流 × 麻辣終極試煉',
    storyText: '難得請假飛日本，上機前同班 Friend 喺機場食咗碗大辣米線，點知飛到三萬呎高空突然腸胃火山爆發！廉航廁所逼到轉身都難，架機仲係咁搖，括約肌嘅終極試煉正式開始！',
    stool: 'spicy',
    toilet: 'airplane',
    waterDepth: 'deep',
    targetGrams: 240,
    parTime: 15,
    timeLimit: 55,
    tip: '麻辣會狂湧！左手似水龍頭收放！'
  },
  {
    id: 7,
    chapter: '第一章 · 第 7 關',
    storyMood: '🏃‍♂️',
    timePlace: '⏰ 星期日 05:50 · 尖沙咀馬拉松起跑區',
    title: '第一章 第 7 關 · 馬拉松起跑前黑暗五分鐘',
    subtitle: '無燈無水蹲式流動廁所 × 門外狂敲門催命！',
    storyText: '報咗渣打香港馬拉松，天未光五點起身食咗兩隻香蕉加能量啫喱，緊張到個人肚仔軟晒！起跑前 10 分鐘排極隊終於入到個無燈又無水嘅蹲式臨時廁所，入面仲有烏蠅飛，門外係咁敲門催命，快手呀！',
    stool: 'softserve',
    toilet: 'marathon',
    waterDepth: 'medium',
    targetGrams: 200,
    parTime: 13,
    timeLimit: 48,
    tip: '無水乾坑唔怕濺！極速清倉去起跑！'
  },
  {
    id: 8,
    chapter: '第一章 · 第 8 關',
    storyMood: '⛺',
    timePlace: '⏰ 紅日 08:15 · 離島海邊木棧道蹲廁',
    title: '第一章 第 8 關 · 離島露營海邊自然解放',
    subtitle: '木棧道直通大海！睇準浪退先落貨！',
    storyText: '難得紅日同班朋友入離島露營呼吸新鮮空氣，朝早食完個營地早餐想去廁所，點知隔離只有個直通大海嘅天然海邊蹲廁！吹住海風睇住下面海浪湧埋嚟，千祈唔好俾鹹水彈中呀！',
    stool: 'banana',
    toilet: 'seaside',
    waterDepth: 'medium',
    targetGrams: 220,
    parTime: 15,
    timeLimit: 55,
    tip: '睇準浪退先放行，唔好俾海浪彈中！'
  },
  {
    id: 9,
    chapter: '第一章 · 第 9 關',
    storyMood: '🇯🇵',
    timePlace: '⏰ 旅程第 2 晚 23:10 · 新宿酒店洗手間',
    title: '第一章 第 9 關 · 東京五星免治嘅救贖',
    subtitle: '宵夜激辛拉麵火燒後欄！溫水洗屁股救命',
    storyText: '嚟到東京點忍得住唔食宵夜？隊完碗激辛地獄拉麵返到酒店即刻火燒後欄！好彩呢間酒店有部日本高科技免治馬桶，恆溫廁板加埋完事自動溫水洗屁股，簡直係人間天堂！',
    stool: 'spicy',
    toilet: 'japanese',
    waterDepth: 'medium',
    targetGrams: 230,
    parTime: 15,
    timeLimit: 52,
    tip: '左手穩住出口，完事有溫水洗屁股！'
  },
  {
    id: 10,
    chapter: '第一章 · 第 10 關',
    storyMood: '🏘️',
    timePlace: '⏰ 星期日 15:30 · 婆婆舊式唐樓廁所',
    title: '第一章 第 10 關 · 婆婆唐樓紅膠桶最終關',
    subtitle: '兩碗老火湯後嘅巨蟒！自己拎紅膠桶倒水沖',
    storyText: '放假返去探婆婆，婆婆煮咗一枱餸又塞咗兩大碗老火湯同生果俾你，飽到上心口！入到間廿幾年歷史、冇水箱要自己拎紅膠桶倒水嘅舊廁所——普通香港人嘅日常，就係咁樸實無華！',
    stool: 'python',
    toilet: 'oldschool',
    waterDepth: 'medium',
    targetGrams: 260,
    parTime: 17,
    timeLimit: 58,
    tip: '慢慢落巨蟒，完事拎紅膠桶倒水沖！'
  },
  // ===== 第二章《旅行唔好痾塞酒店廁所》=====
  // 新規則：屎太長＋太硬會卡住存水彎塞喉，每泵一下扣 400 分。
  // 第一章（id 1-10）完全唔受影響，保障已分享分數公平。
  {
    id: 11,
    unit: 2,
    chapter: '第二章 · 第 1 關',
    storyMood: '🏨',
    timePlace: '⏰ 旅程第 1 晚 22:40 · 大阪酒店房洗手間',
    title: '第二章 第 1 關 · 酒店第一晚唔好塞喉',
    subtitle: '酒店馬桶存水彎好窄，太長一條過會卡住！',
    storyText: '去旅行最驚唔係冇帶護照，係痾塞酒店廁所要打電話叫前台上嚟通渠，成世英名盡喪！記住：酒店馬桶條存水彎係 S 型，屎太長又太硬就轉唔到彎，夾斷分段痾先係王道。',
    stool: 'banana',
    toilet: 'classic',
    waterDepth: 'medium',
    targetGrams: 210,
    parTime: 14,
    timeLimit: 50,
    tip: '夾斷分段痾，唔好一條過塞喉！塞咗每泵一下扣 400 分！'
  },
  {
    id: 12,
    unit: 2,
    chapter: '第二章 · 第 2 關',
    storyMood: '🏡',
    timePlace: '⏰ 旅程第 2 朝 07:30 · 台南民宿共用廁所',
    title: '第二章 第 2 關 · 民宿蹲廁排隊壓力',
    subtitle: '門外有人排隊，但塞咗仲大鑊！',
    storyText: '民宿得一個廁所，門外已經有人敲門。蹲廁條喉一樣有存水彎，趕時間一條過衝落去，卡住咗就真係要同成間民宿道歉。穩住，夾斷分段，慢慢嚟。',
    stool: 'banana',
    toilet: 'squat',
    waterDepth: 'shallow',
    targetGrams: 220,
    parTime: 15,
    timeLimit: 52,
    tip: '淺水蹲廁唔好貪快，夾斷分段先唔塞喉！'
  },
  {
    id: 13,
    unit: 2,
    chapter: '第二章 · 第 3 關',
    storyMood: '♨️',
    timePlace: '⏰ 旅程第 3 晚 21:15 · 箱根溫泉旅館',
    title: '第二章 第 3 關 · 溫泉旅館雪糕放題',
    subtitle: '自助餐雪糕任食，軟屎沖得斷唔怕塞？',
    storyText: '溫泉旅館自助餐雪糕放題，食到肚仔打鼓。好彩軟綿雪糕夠軟身，沖水嗰陣會自己斷開過彎，唔會塞喉——呢關放心痾，專心控制水花就得！',
    stool: 'softserve',
    toilet: 'japanese',
    waterDepth: 'medium',
    targetGrams: 200,
    parTime: 14,
    timeLimit: 50,
    tip: '軟屎沖得斷，唔會塞喉！呢關唔使驚塞，專心控制水花同時間就得。'
  },
  {
    id: 14,
    unit: 2,
    chapter: '第二章 · 第 4 關',
    storyMood: '🚢',
    timePlace: '⏰ 旅程第 4 日 06:50 · 郵輪客房洗手間',
    title: '第二章 第 4 關 · 郵輪巨蟒大考驗',
    subtitle: '郵輪真空廁所喉管更窄，巨蟒一條過必塞！',
    storyText: '郵輪上面嘅廁所用真空抽吸，喉管比酒店更窄。尋晚自助餐食到反艇，今朝條超長巨蟒蓄勢待發——一條過落去，成間房都要叫工程師。分段夾斷，先係海上求生之道。',
    stool: 'python',
    toilet: 'american',
    waterDepth: 'deep',
    targetGrams: 260,
    parTime: 17,
    timeLimit: 58,
    tip: '巨蟒最易塞喉！一定要夾斷分段，唔好一條過！'
  },
  {
    id: 15,
    unit: 2,
    chapter: '第二章 · 第 5 關',
    storyMood: '✈️',
    timePlace: '⏰ 旅程最後一朝 05:40 · 機場酒店',
    title: '第二章 第 5 關 · 趕飛機前最後一痾',
    subtitle: '趕住去機場，塞咗就真係趕唔切！',
    storyText: '最後一朝，機場酒店，仲有兩個鐘起飛。肚入面條巨蟒係成個旅程嘅總結——穩陣分段痾，唔塞喉、唔彈水，瀟灑 check out，唔好留低一個塞咗嘅廁所俾房務姐姐。',
    stool: 'python',
    toilet: 'classic',
    waterDepth: 'medium',
    targetGrams: 280,
    parTime: 18,
    timeLimit: 60,
    tip: '最後一關：夾斷分段、貼水慢落，零塞喉零水花完美收官！'
  },
  // ===== 第三章《偷懶時去痾屎》=====
  // 無時限、唔計時間分；壓水權重提高；確定性塞喉同第二章一樣（由第二章開始）。
  // 唔用德式乾平台／馬拉松乾坑（呢章技術主要喺入水壓水）。
  {
    id: 16,
    unit: 3,
    untimed: true,
    chapter: '第三章 · 第 1 關',
    storyMood: '🛋️',
    timePlace: '⏰ 星期一 09:20 · 屋企標準坐廁',
    title: '第三章 第 1 關 · 裝病唔返工嘅黃金香蕉',
    subtitle: '請咗假，唔使趕，專心練尖頭壓水。',
    storyText: '朝早WhatsApp老闆話「有啲唔舒服」，其實只係想喺屋企煲劇。既然偷懶，就唔好趕時間——慢慢開細口、尖頭入水，睇下今次可唔可以拎到重量級同滿分壓水。',
    stool: 'banana',
    toilet: 'classic',
    waterDepth: 'medium',
    targetGrams: 200,
    parTime: 20,
    timeLimit: 999,
    tip: '無時限！尖頭慢入，試吓一次過攞重量級＋滿分壓水。'
  },
  {
    id: 17,
    unit: 3,
    untimed: true,
    chapter: '第三章 · 第 2 關',
    storyMood: '📺',
    timePlace: '⏰ 星期三 15:05 · 屋企免治馬桶',
    title: '第三章 第 2 關 · 請假煲劇羊屎粒練習',
    subtitle: '羊屎粒要用力先出，但太大力就濺水。',
    storyText: '請病假第三集仲未完，暫停掣一撳入廁所。乾硬羊屎粒開口要闊啲、用力啲先出到——但推太快就會加速撞水花。呢關冇時間追你，慢慢練力控，專攻滿分壓水。',
    stool: 'pebbles',
    toilet: 'japanese',
    waterDepth: 'medium',
    targetGrams: 180,
    parTime: 22,
    timeLimit: 999,
    tip: '羊屎粒：夠力先出到，但唔好加速撞水；專攻滿分壓水。'
  },
  {
    id: 18,
    unit: 3,
    untimed: true,
    chapter: '第三章 · 第 3 關',
    storyMood: '🍦',
    timePlace: '⏰ 星期五 18:40 · 公司美式深水廁',
    title: '第三章 第 3 關 · 放工摸魚雪糕局',
    subtitle: '同事以為你仲OT，其實你躲喺廁所。',
    storyText: '放工前十分鐘衝入廁所「處理啲文件」，順便消化晏晝杯軟雪糕。美式高水位最易彈濕——偷懶就係有時間慢慢控，唔使趕，專心少濺水同靚壓水。',
    stool: 'softserve',
    toilet: 'american',
    waterDepth: 'deep',
    targetGrams: 210,
    parTime: 21,
    timeLimit: 999,
    tip: '深水易濺！慢慢推、尖頭入，壓水分而家好重。'
  },
  {
    id: 19,
    unit: 3,
    untimed: true,
    chapter: '第三章 · 第 4 關',
    storyMood: '🎮',
    timePlace: '⏰ 星期六 02:10 · 公屋凌晨蹲廁',
    title: '第三章 第 4 關 · 通宵打機麻辣夜食',
    subtitle: '打機打到兩點，麻辣外賣開始報到。',
    storyText: 'Rank 打完一場，麻辣米線突然攻陷腸道。公屋走廊蹲廁水淺、噴射難控——好彩而家無時限，可以企定再推，專攻壓水同少濺水，唔好驚老闆打嚟（佢都瞓緊）。',
    stool: 'spicy',
    toilet: 'squat',
    waterDepth: 'shallow',
    targetGrams: 190,
    parTime: 20,
    timeLimit: 999,
    tip: '麻辣噴射易散！開細少少、輕推，有效壓水都計。'
  },
  {
    id: 20,
    unit: 3,
    untimed: true,
    chapter: '第三章 · 第 5 關',
    storyMood: '😴',
    timePlace: '⏰ 星期日 13:30 · 婆婆唐樓紅膠桶廁',
    title: '第三章 第 5 關 · 瞓到晏晝嘅巨蟒午後',
    subtitle: '晏晝先起身，巨蟒都醒咗。',
    storyText: '週日瞓到太陽晒屎忽，婆婆叫你食飯你話「等陣」。入到紅膠桶舊廁，條週末巨蟒慢慢出動——無趕飛機，可以慢慢練壓水；但太長太硬一樣會塞喉，記得夾斷。',
    stool: 'python',
    toilet: 'oldschool',
    waterDepth: 'medium',
    targetGrams: 260,
    parTime: 24,
    timeLimit: 999,
    tip: '巨蟒夠重好易重量級；尖頭慢入攞滿分壓水，太長記得夾斷。'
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

function getHktDateParts(date = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Hong_Kong',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    if (map.year && map.month && map.day) {
      return { y: Number(map.year), m: Number(map.month), d: Number(map.day) };
    }
  } catch (_) {}
  // Guaranteed UTC+8 fallback (Hong Kong observes no DST)
  const hkt = new Date(date.getTime() + 8 * 3600000);
  return {
    y: hkt.getUTCFullYear(),
    m: hkt.getUTCMonth() + 1,
    d: hkt.getUTCDate(),
  };
}

export function getTodayDateKey(date = new Date()) {
  const { y, m, d } = getHktDateParts(date);
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

// 每日挑戰由呢日起：未玩過塞喉限制嘅玩家，只會喺嗰日有機會塞喉時，先睇到同第二章第 1 關一樣嘅塞喉提示。
// 確定性塞喉機制喺每日模式本身一直都有（只有香蕉／巨蟒等硬屎先會塞）；呢個日期只驅動提示同旗標。
export const DAILY_CLOG_START_DATE = '2026-12-15';

// 同 game.js computeClogPumpsNeeded 一樣：軟屎唔塞；海邊、乾坑、臨時廁所唔塞。
export function dailySetupCanClog(stoolId, toiletId) {
  const stool = STOOL_TYPES[stoolId];
  const toilet = TOILET_DESIGNS[toiletId];
  if (!toilet || toilet.isOpenSea || toilet.isDryPit || toilet.isPortaPotty) return false;
  if ((stool?.cohesion ?? 0.7) < 0.30) return false;
  return (stool?.clogThresholdGrams || 0) > 0;
}

// 每日挑戰由呢日起加入「凍凍廁板」系統（使用獨立種子，唔影響既有屎／廁／水深／克數抽出結果；日式暖板同蹲廁免疫）
export const DAILY_COLD_SEAT_START_DATE = '2026-12-24';

// 特別日活動覆蓋：2026-12-24（平安夜）凍凍廁板首發日，改配家居標準坐廁＋超凍廁板俾全球玩家一齊試玩！
const DAILY_SPECIAL_OVERRIDES = {
  '2026-12-24': {
    toilet: 'classic',
    seatTemp: 'freezing',
  },
};

// 香港各月份歷年平均朝早最低氣溫 (°C)，離線或未載入實時氣溫時嘅確定性季節後備值
const HK_MONTHLY_LOW_C = [14.5, 15.0, 17.2, 20.8, 24.1, 26.2, 26.8, 26.6, 25.8, 23.4, 19.6, 15.6];
const HK_TEMP_CACHE_KEY = 'well_poop_hk_temp_v1';

export function estimateHkDailyMinTempC(dateKey) {
  const parts = String(dateKey || '').split('-').map(Number);
  const monthIdx = (parts[1] >= 1 && parts[1] <= 12) ? (parts[1] - 1) : 11;
  const base = HK_MONTHLY_LOW_C[monthIdx] ?? 18;
  const r = mulberry32(hashSeed(`well-poop-hk-clim-${dateKey}`))();
  // Deterministic daily ±3.5°C variation around Hong Kong monthly morning low
  return Math.round((base + (r - 0.5) * 7.0) * 10) / 10;
}

// 根據香港當日氣溫 (°C) 決定「凍凍廁板」出現機率與凍度分級（氣溫越低機率同超凍比例越高；≥22°C 唔會凍）
export function rollColdSeatByHkTemp(toiletId, tempC, randFn) {
  if (!toiletSupportsColdSeat(toiletId)) return 'normal';
  const t = Number(tempC);
  if (!Number.isFinite(t) || t >= 22) return 'normal';
  const r = randFn();
  if (t <= 12) {
    // 寒冷天氣警告級 (≤12°C)：85% 凍板（40% 超凍 / 30% 凍 / 15% 微凍）
    if (r < 0.40) return 'freezing';
    if (r < 0.70) return 'cold';
    if (r < 0.85) return 'cool';
    return 'normal';
  }
  if (t <= 15) {
    // 香港寒冬 (13–15°C)：65% 凍板（20% 超凍 / 27% 凍 / 18% 微凍）
    if (r < 0.20) return 'freezing';
    if (r < 0.47) return 'cold';
    if (r < 0.65) return 'cool';
    return 'normal';
  }
  if (t <= 18) {
    // 涼浸浸 (16–18°C)：42% 凍板（8% 超凍 / 16% 凍 / 18% 微凍）
    if (r < 0.08) return 'freezing';
    if (r < 0.24) return 'cold';
    if (r < 0.42) return 'cool';
    return 'normal';
  }
  // 微涼 (19–21°C)：18% 凍板（0% 超凍 / 5% 凍 / 13% 微凍）
  if (r < 0.05) return 'cold';
  if (r < 0.18) return 'cool';
  return 'normal';
}

function rollSeatTempForRandom(toiletId, randFn) {
  if (!toiletSupportsColdSeat(toiletId)) return 'normal';
  const r = randFn();
  if (r < 0.45) return 'normal';
  if (r < 0.67) return 'cool';
  if (r < 0.87) return 'cold';
  return 'freezing';
}

export function readCachedHkDailyTemp(dateKey) {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(HK_TEMP_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.dateKey === dateKey && Number.isFinite(Number(parsed.tempC))) {
      return { tempC: Number(parsed.tempC), source: String(parsed.source || 'cache') };
    }
  } catch (_) {}
  return null;
}

function writeCachedHkDailyTemp(dateKey, tempC, source) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(HK_TEMP_CACHE_KEY, JSON.stringify({ dateKey, tempC, source }));
  } catch (_) {}
}

// 取得香港天文台 / 實時香港當日最低氣溫 (°C)，按 HKT 日期鎖定快取以確保同日玩家一致
export async function fetchHongKongDailyTemp(dateKey = getTodayDateKey()) {
  const cached = readCachedHkDailyTemp(dateKey);
  if (cached && cached.source !== 'clim') return cached;

  const ymdCompact = String(dateKey).replace(/-/g, '');
  const fetchWithTimeout = async (url, ms = 3500) => {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), ms) : null;
    try {
      const res = await fetch(url, { signal: ctrl?.signal, headers: { Accept: 'application/json' } });
      if (!res.ok) return null;
      return await res.json();
    } catch (_) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  // 1. Same-origin Cloudflare Worker edge-cached endpoint (when running on workers.dev)
  if (typeof window !== 'undefined' && window.location?.hostname?.endsWith('workers.dev')) {
    const edgeData = await fetchWithTimeout(`/api/hk-temp?day=${encodeURIComponent(dateKey)}`, 2800);
    if (edgeData && Number.isFinite(Number(edgeData.tempC))) {
      const tempC = Math.round(Number(edgeData.tempC) * 10) / 10;
      const source = edgeData.source || 'hko';
      writeCachedHkDailyTemp(dateKey, tempC, source);
      return { tempC, source };
    }
  }

  // 2. Hong Kong Observatory (香港天文台) Official 9-Day Forecast Open Data API (exact HKT date minimum temp)
  const hkoFnd = await fetchWithTimeout('https://data.weather.gov.hk/weatherAPI/opendata/weather.php?dataType=fnd&lang=tc', 3800);
  if (hkoFnd && Array.isArray(hkoFnd.weatherForecast)) {
    const match = hkoFnd.weatherForecast.find((d) => String(d.forecastDate) === ymdCompact);
    const minVal = Number(match?.forecastMintemp?.value);
    if (Number.isFinite(minVal)) {
      const tempC = Math.round(minVal * 10) / 10;
      writeCachedHkDailyTemp(dateKey, tempC, 'hko');
      return { tempC, source: 'hko' };
    }
  }

  // 3. Open-Meteo Hong Kong Observatory coordinates (22.302°N, 114.174°E) daily minimum temp in Asia/Hong_Kong
  const om = await fetchWithTimeout(
    'https://api.open-meteo.com/v1/forecast?latitude=22.302&longitude=114.174&daily=temperature_2m_min&timezone=Asia%2FHong_Kong&forecast_days=2',
    3800
  );
  if (om?.daily && Array.isArray(om.daily.time) && Array.isArray(om.daily.temperature_2m_min)) {
    const idx = om.daily.time.indexOf(dateKey);
    const minVal = Number(idx >= 0 ? om.daily.temperature_2m_min[idx] : om.daily.temperature_2m_min[0]);
    if (Number.isFinite(minVal)) {
      const tempC = Math.round(minVal * 10) / 10;
      writeCachedHkDailyTemp(dateKey, tempC, 'open-meteo');
      return { tempC, source: 'open-meteo' };
    }
  }

  // 4. Hong Kong Observatory Current Weather Report (HKO headquarters station)
  const hkoNow = await fetchWithTimeout('https://data.weather.gov.hk/weatherAPI/opendata/weather.php?dataType=rhrread&lang=tc', 3200);
  if (hkoNow?.temperature && Array.isArray(hkoNow.temperature.data)) {
    const st = hkoNow.temperature.data.find((x) => /香港天文台|Hong Kong Observatory/i.test(String(x.place || ''))) || hkoNow.temperature.data[0];
    const curVal = Number(st?.value);
    if (Number.isFinite(curVal)) {
      const tempC = Math.round(curVal * 10) / 10;
      writeCachedHkDailyTemp(dateKey, tempC, 'hko-now');
      return { tempC, source: 'hko-now' };
    }
  }

  // 5. Deterministic offline Hong Kong seasonal climatology fallback
  return { tempC: estimateHkDailyMinTempC(dateKey), source: 'clim' };
}

export function getDailyChallenge(date = new Date(), opts = {}) {
  const { y, m, d } = getHktDateParts(date);
  const dateKey = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const rand = mulberry32(hashSeed(`well-poop-daily-${dateKey}`));
  const stoolKeys = Object.keys(STOOL_TYPES);
  const toiletKeys = Object.keys(TOILET_DESIGNS);
  const depthKeys = Object.keys(WATER_DEPTHS);

  const stool = stoolKeys[Math.floor(rand() * stoolKeys.length)];
  let toilet = toiletKeys[Math.floor(rand() * toiletKeys.length)];
  const waterDepth = depthKeys[Math.floor(rand() * depthKeys.length)];
  const targetGrams = 170 + Math.floor(rand() * 11) * 10; // 170g..270g
  const parTime = Math.round(10 + (targetGrams - 160) * 0.06);
  const timeLimit = parTime + 32;

  const special = DAILY_SPECIAL_OVERRIDES[dateKey] || null;
  if (special?.toilet && TOILET_DESIGNS[special.toilet]) {
    toilet = special.toilet;
  }

  // 只加旗標，唔改呢日抽中嘅屎／廁／水深／克數／時間。
  // 提示只喺呢日真係有機會塞喉先開。
  const clogRestriction = dateKey >= DAILY_CLOG_START_DATE && dailySetupCanClog(stool, toilet);

  // 香港氣溫連動：優先用實時／快取香港氣溫，無則用香港季節確定性估計
  const cachedWeather = Number.isFinite(Number(opts?.hkTempC))
    ? { tempC: Number(opts.hkTempC), source: opts.hkTempSource || 'live' }
    : (readCachedHkDailyTemp(dateKey) || { tempC: estimateHkDailyMinTempC(dateKey), source: 'clim' });
  const hkTempC = cachedWeather.tempC;
  const hkTempSource = cachedWeather.source;

  let seatTemp = 'normal';
  if (special?.seatTemp) {
    seatTemp = resolveSeatTemp(special.seatTemp, toilet);
  } else if (dateKey >= DAILY_COLD_SEAT_START_DATE) {
    const coldRand = mulberry32(hashSeed(`well-poop-cold-${dateKey}`));
    seatTemp = rollColdSeatByHkTemp(toilet, hkTempC, coldRand);
  }

  return {
    dateKey,
    displayDate: `${y}年${m}月${d}日`,
    stool,
    toilet,
    waterDepth,
    seatTemp,
    hkTempC,
    hkTempSource,
    isColdSeatSpecial: Boolean(special?.seatTemp),
    targetGrams,
    parTime,
    timeLimit,
    clogRestriction,
  };
}

export function getRandomChallenge() {
  const stoolKeys = Object.keys(STOOL_TYPES);
  const toiletKeys = Object.keys(TOILET_DESIGNS);
  const depthKeys = Object.keys(WATER_DEPTHS);

  const stool = stoolKeys[Math.floor(Math.random() * stoolKeys.length)];
  const toilet = toiletKeys[Math.floor(Math.random() * toiletKeys.length)];
  const waterDepth = depthKeys[Math.floor(Math.random() * depthKeys.length)];
  const seatTemp = rollSeatTempForRandom(toilet, Math.random);
  const targetGrams = 170 + Math.floor(Math.random() * 11) * 10;
  const parTime = Math.round(10 + (targetGrams - 160) * 0.06);
  const timeLimit = parTime + 32;

  return { stool, toilet, waterDepth, seatTemp, targetGrams, parTime, timeLimit };
}

export const TITLE_CATALOG = [
  // ---- Legend Tier ----
  { id: 'king_of_poop', emoji: '👑', name: '屎王之王', tier: 'legend', hint: '以 S+ 零水花、≥98% 排清兼高分壓水登頂！' },
  { id: 'speed_king', emoji: '⚡', name: '秒速痾屎王', tier: 'legend', hint: '零水花排清 ≥95%，仲要比達標快至少 2.8 秒！' },
  { id: 'poop_alchemist', emoji: '⚗️', name: '屎之煉金術師', tier: 'legend', hint: '喺「自由配搭」零水花排清，或打出 2 次重量級 9.2+ 壓水！' },
  { id: 'poop_artist', emoji: '🎨', name: '屎之藝術家', tier: 'legend', hint: '零水花兼壓水分 ≥320、加權入水 ≥8.6/10！' },
  { id: 'story_complete', emoji: '📖', name: '香港如廁生活大師', tier: 'legend', hint: '完成《普通香港人嘅如廁日常》故事模式全部 10 關！' },

  // ---- Master Tier ----
  { id: 'poop_pillar', emoji: '🗼', name: '屎柱', tier: 'master', hint: '一氣呵成拉出一條過佔總量 ≥56%（≥110g）嘅巨柱！' },
  { id: 'high_altitude_work', emoji: '🪂', name: '高空作業', tier: 'master', hint: '喺「飛機亂流窄廁」零水花排清 ≥90%！' },
  { id: 'squat_master', emoji: '🦵', name: '深蹲大師', tier: 'master', hint: '喺「深淵蹲廁」零水花排清 ≥90%！' },
  { id: 'german_engineer', emoji: '🇩🇪', name: '德式滑梯建築師', tier: 'master', hint: '喺「德式乾爽平台」零水花排清 ≥90%！' },
  { id: 'marathon_runner', emoji: '🏃‍♂️', name: '馬拉松起跑衝刺手', tier: 'master', hint: '喺「馬拉松臨時廁所」零水花排清 ≥90%！' },
  { id: 'seaside_surfer', emoji: '🌊', name: '聽浪自然大師', tier: 'master', hint: '喺「海邊自然蹲廁」避過海浪零水花排清 ≥90%！' },
  { id: 'washlet_noble', emoji: '🇯🇵', name: '免治貴族', tier: 'master', hint: '喺「日式智能免治馬桶」零水花排清 ≥90%！' },
  { id: 'bucket_master', emoji: '🪣', name: '紅膠桶倒水王', tier: 'master', hint: '喺「舊式紅膠桶廁所」零水花排清 ≥90%！' },
  { id: 'force_master', emoji: '💪', name: '痾屎力度達人', tier: 'master', hint: '零水花排清 ≥95%，全程溫柔控力（腹壓唔過 55%）！' },
  { id: 'poop_pro', emoji: '🏅', name: '痾屎達人', tier: 'master', hint: '零水花排清 ≥95% 且綜合評分達 A 級以上！' },

  // ---- Style & Stool Signature Tier ----
  { id: 'sheep_pellet_lord', emoji: '🐑', name: '羊屎君', tier: 'style', hint: '駕馭「乾硬羊屎粒」排清 ≥90% 且最多彈中 1 次水花！' },
  { id: 'spicy_jet', emoji: '🌶️', name: '噴射火龍果', tier: 'style', hint: '鎮住「麻辣噴射」零水花排清 ≥90%！' },
  { id: 'python_tamer', emoji: '🐍', name: '巨蟒馴獸師', tier: 'style', hint: '降服「超長巨蟒」零水花排清 ≥95%！' },
  { id: 'poop_bun', emoji: '🥟', name: '屎仔包', tier: 'style', hint: '用「軟綿雪糕」盤出完美包形，或只排出可愛小份（20-65%）就沖走！' },
  { id: 'poop_drop_plus', emoji: '💧', name: '屎滴加', tier: 'style', hint: '排清 ≥85% 但僅僅彈中 1–2 滴水花，功虧一簣！' },
  { id: 'phone_scroller', emoji: '🐢', name: '帶電話入廁所', tier: 'style', hint: '慢慢嘆超過達標 12 秒以上，但依然穩陣排清！' },
  { id: 'dry_god', emoji: '✨', name: '乾爽之神', tier: 'style', hint: '零水花完成排便（≥85%）！' },
  { id: 'steady_pooper', emoji: '🧘', name: '穩陣如廁家', tier: 'style', hint: '平穩完成一局如廁挑戰。' },

  // ---- Funny & Disaster Tier ----
  { id: 'pants_accident', emoji: '👖', name: '賴屎大王', tier: 'funny', hint: 'READY 仲除緊褲就搶跑偷步，一嘢痾咗落條褲度！' },
  { id: 'seat_painter', emoji: '🎨', name: '廁板彩繪師', tier: 'funny', hint: '仲未坐穩就急住開波，完美塗鴉落廁板／坑邊！' },
  { id: 'negative_legend', emoji: '📉', name: '負分傳說', tier: 'funny', hint: '因偷步搶跑重扣到總分變負數（< 0 分），突破下限！' },
  { id: 'brain_poop', emoji: '🧠', name: '腦裝屎', tier: 'funny', hint: '綜合評分跌到近乎歸零，或坐足幾秒幾乎冇排就沖廁…' },
  { id: 'air_crash_poop', emoji: '✈️', name: '空中浩劫（屎）', tier: 'funny', hint: '喺「飛機亂流窄廁」彈中水花或谷爆氣失控！' },
  { id: 'poop_water_lover', emoji: '🌊', name: '愛玩（屎）水嘅人', tier: 'funny', hint: '單局彈中身體 ≥4 次，或者水花重罰倒扣 ≥350 分！' },
  { id: 'spicy_disaster', emoji: '🔥', name: '菊花殘・滿地傷', tier: 'funny', hint: '遇上「麻辣噴射」兼彈中 ≥3 次水花！' },
  { id: 'poseidon_victim', emoji: '🔱', name: '海神之吻受害者', tier: 'funny', hint: '喺「美式深水大池」連中 ≥3 次海神之吻！' },
  { id: 'scissor_hands', emoji: '✂️', name: '括約肌剪刀手', tier: 'funny', hint: '狂夾切出 ≥5 粒細碎粒，或單局手動夾斷 ≥10 次！' },
  { id: 'overstrain_warrior', emoji: '🥵', name: '爆氣谷屎戰士', tier: 'funny', hint: '單局谷爆氣／抽筋 ≥2 次！' },
  { id: 'rush_meeting', emoji: '⏱️', name: '急住開會', tier: 'funny', hint: '7 秒內未排夠 40% 就急急腳沖廁走人！' },

  // ---- Hidden Easter Egg Tier ----
  { id: 'turbulence_survivor', emoji: '✈️🌩️', name: '三萬呎亂流求生者', tier: 'egg', hint: '隱藏彩蛋：喺「飛機亂流窄廁」突遇劇烈氣流扣安全帶警報！' },
  { id: 'dragonfruit_victim', emoji: '🐉', name: '紅肉火龍果受害者', tier: 'egg', hint: '隱藏彩蛋：嚇死以為大出血，原來尋晚食咗紅肉火龍果！' },
  { id: 'blackout_agent', emoji: '🔦', name: '摸黑痾屎特務', tier: 'egg', hint: '隱藏彩蛋：痾到一半全場突然停電，靠電話電筒頂硬上！' },
  { id: 'door_kick_master', emoji: '🦵', name: '神腿頂門大師', tier: 'egg', hint: '隱藏彩蛋：有人突然開門，極速伸腳一嘢頂住度門！' },
  { id: 'knock_immune', emoji: '✊', name: '門外催命唔驚王', tier: 'egg', hint: '隱藏彩蛋：門外係咁瘋狂敲門催促都面不改容！' },
  { id: 'quake_survivor', emoji: '🌋', name: '地震都唔起身硬漢', tier: 'egg', hint: '隱藏彩蛋：突發地震搖到甩肺，依然堅持痾埋先算！' },
  { id: 'plunger_hero', emoji: '🪠', name: '緊急通渠救星', tier: 'egg', hint: '隱藏彩蛋：沖廁竟然塞渠！狂泵通渠泵成功通返晒！' },
  { id: 'no_water_survivor', emoji: '🚱', name: '停水求生水桶王', tier: 'egg', hint: '隱藏彩蛋：沖廁先發現停水冇廁所水，臨危應變！' },
  { id: 'enoki_witness', emoji: '🍄', name: '金菇「聽日見」見證者', tier: 'egg', hint: '隱藏彩蛋：喺健康香蕉屎入面偶遇原條消化唔到嘅金菇！' },
  { id: 'corn_collector', emoji: '🌽', name: '黃金粟米收藏家', tier: 'egg', hint: '隱藏彩蛋：發現尋晚食落肚、原粒完好無缺嘅黃金粟米！' },
  { id: 'phone_catcher', emoji: '📱', name: '凌空救機神手', tier: 'egg', hint: '隱藏彩蛋：電話差啲跌落屎坑嗰刻，神速凌空救返部機！' },
  { id: 'roach_slayer', emoji: '🩴', name: '拖鞋滅蟑神手', tier: 'egg', hint: '隱藏彩蛋：廁所小強彈出「?!」嗰刻極速拍／踩中一嘢 KO！' },
  { id: 'roach_balance_fail', emoji: '😵', name: '拍蟑失平衡大師', tier: 'egg', hint: '隱藏彩蛋：拍小強慢咗半拍打唔中，仲失埋平衡喺馬桶搖到甩肺！' },
  { id: 'roach_roommate', emoji: '🪳', name: '廁所小強室友', tier: 'egg', hint: '隱藏彩蛋：去廁所期間偶遇路過打招呼嘅廁所小強！' },
  { id: 'sock_survivor', emoji: '🧦', name: '斷襪求生傳奇', tier: 'egg', hint: '隱藏彩蛋：遇上無廁紙絕境，忍痛犧牲左腳隻襪！' },
  { id: 'stall_rescue', emoji: '🆘', name: '隔離格救命恩人', tier: 'egg', hint: '隱藏彩蛋：無廁紙時成功召喚隔離格拋卷新紙！' },
  { id: 'no_paper_yolo', emoji: '💨', name: '無紙硬漢', tier: 'egg', hint: '隱藏彩蛋：冇廁紙都唔怕，當冇事企起身硬沖！' },
  { id: 'chosen_one', emoji: '👑🍄', name: '金菇配無紙・天選之人', tier: 'egg', hint: '極罕見奇蹟：同一局同時遇見金菇同無廁紙！' },

  // ---- Cold Toilet Seat Tier (Appended to keep existing /p/ title indices 0..51 intact!) ----
  { id: 'ice_speedrunner', emoji: '🧊', name: '結冰搶閘王', tier: 'legend', hint: '喺「凍」或「超凍」廁板克服 7 秒結冰限制，依然喺達標時間內零水花排清 ≥95%！' },
  { id: 'frozen_butt_master', emoji: '🥶', name: '鐵屁股破冰王', tier: 'master', hint: '喺「超凍廁板」（起始 0–20%）下零水花排清 ≥90%，用體溫溶化寒冰！' },
  { id: 'winter_seat_warrior', emoji: '❄️', name: '寒冬暖板戰士', tier: 'style', hint: '頂住「凍」或「超凍」廁板寒氣，平穩排清 ≥85%（最多彈中 1 次）！' },
  { id: 'cold_seat_shiver', emoji: '🐧', name: '凍到縮埋一舊', tier: 'funny', hint: '坐中「凍凍廁板」凍到僵晒，彈中 ≥2 次水花或未排清就急急腳彈起身！' },
];

export function getTitleById(id) {
  return TITLE_CATALOG.find((t) => t.id === id) || null;
}


