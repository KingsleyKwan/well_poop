/**
 * Well Poop (順暢大師) — 廁所豆知識開場頁 (Startup Poop & Toilet Trivia Modal)
 * Shows a fresh, illustrated poop/toilet trivia fact on every game open,
 * with a one-tap Share (illustrated 1080x1080 PNG + trivia text + Well Poop link)
 * and Close button. Supports zh-HK, ja, and en via the shared i18n singleton.
 */
import { getLocale, onLocaleChange } from './i18n.js?v=20261231v1149b1';
import { TRIVIA_BANK } from './trivia-data.js?v=20261218v194';

const GAME_URL_BASE = 'https://well-poop.sley.workers.dev/';
const SEEN_STORAGE_KEY = 'well_poop_trivia_seen_v1';

const UI_STRINGS = {
  'zh-HK': {
    badge: '💡 廁所豆知識',
    nextBtn: '🎲 換一條',
    nextTitle: '睇另一條豆知識',
    shareBtn: '📤 分享豆知識',
    closeBtn: '關閉',
    closeAria: '關閉豆知識',
    modalAria: '廁所豆知識',
    artAlt: '廁所豆知識插畫',
    cardBrand: '順暢大師 Well Poop',
    cardSub: '邊睇豆知識 · 邊玩零水花如廁挑戰！',
    cardFooterUrl: 'well-poop.sley.workers.dev',
    cardHeaderTag: '廁所豆知識',
    shareTitle: '順暢大師 Well Poop · 廁所豆知識',
    shareInvite: '順手玩返局《順暢大師 Well Poop》挑戰零水花：',
    sharePrefix: '【廁所豆知識】',
    sharedBoth: '✅ 已開啟分享（圖片＋文字＋遊戲連結）！',
    sharedImgOnly: '✅ 已分享豆知識圖片！',
    sharedImgCopied: '✅ 已分享圖片！（豆知識文字同網址已複製，可直接貼上）',
    copiedText: '✅ 已複製豆知識文字＋遊戲連結！',
    copiedImg: '✅ 已複製豆知識圖片！可以直接貼上分享',
    savedImg: '✅ 已儲存豆知識圖片（PNG）！',
    copyFailed: '未能自動複製，請手動長按複製',
    altIntroFailed: '分享選單未能開啟，你可以用以下方式分享：',
    altIntroDesktop: '呢個瀏覽器未能直接傳圖去其他 App，你可以複製文字或圖片分享：',
    altBtnCopyText: '📋 複製文字＋網址',
    altBtnCopyImg: '🖼️ 複製圖片',
    altBtnShareText: '🔗 分享文字連結',
    altBtnSaveImg: '⬇️ 儲存圖片',
    altHintTouch: '或者長按上面張預覽圖儲存／分享',
    altHintMouse: '亦可以喺上面張預覽圖撳右鍵複製圖片',
    cmBadge: '📺 廣告時間',
    cmShareBtn: '📤 分享',
    cmSaveBtn: '⬇️ 存圖',
    cmCopied: '✅ 已複製文字＋網址',
    cmHint: '按任意處關電視（或撳分享）',
    cats: {
      science: { label: '🔬 科學冷知識', bg: '#DCF4EE', fg: '#196B61', accent: '#21897D' },
      history: { label: '🏛️ 廁所歷史', bg: '#FEF3C7', fg: '#B45309', accent: '#D97706' },
      animal: { label: '🐾 動物奇觀', bg: '#DCFCE7', fg: '#15803D', accent: '#16A34A' },
      health: { label: '💡 如廁健康', bg: '#FCE7F3', fg: '#BE185D', accent: '#DB2777' },
    },
  },
  ja: {
    badge: '💡 トイレ豆知識',
    nextBtn: '🎲 もう1つ',
    nextTitle: '別の豆知識を見る',
    shareBtn: '📤 豆知識をシェア',
    closeBtn: '閉じる',
    closeAria: '豆知識を閉じる',
    modalAria: 'トイレ豆知識',
    artAlt: 'トイレ豆知識イラスト',
    cardBrand: '快腸マスター Well Poop',
    cardSub: '豆知識を読んで、水しぶきゼロに挑戦！',
    cardFooterUrl: 'well-poop.sley.workers.dev',
    cardHeaderTag: 'トイレ豆知識',
    shareTitle: '快腸マスター Well Poop・トイレ豆知識',
    shareInvite: 'ついでに『快腸マスター Well Poop』で水しぶきゼロに挑戦：',
    sharePrefix: '【トイレ豆知識】',
    sharedBoth: '✅ シェア画面を開きました（画像＋テキスト＋URL）！',
    sharedImgOnly: '✅ 豆知識画像をシェアしました！',
    sharedImgCopied: '✅ 画像をシェアしました！（文章とURLもコピー済み）',
    copiedText: '✅ 豆知識テキストとURLをコピーしました！',
    copiedImg: '✅ 豆知識画像をコピーしました！貼り付けてシェアできます',
    savedImg: '✅ 豆知識画像（PNG）を保存しました！',
    copyFailed: 'コピーに失敗しました。手動でコピーしてください',
    altIntroFailed: 'シェア画面を開けませんでした。下のボタンからシェアできます：',
    altIntroDesktop: 'このブラウザは画像の直接シェア非対応です。下のボタンからどうぞ：',
    altBtnCopyText: '📋 文章＋URLをコピー',
    altBtnCopyImg: '🖼️ 画像をコピー',
    altBtnShareText: '🔗 テキストをシェア',
    altBtnSaveImg: '⬇️ 画像を保存',
    altHintTouch: '上のプレビュー画像を長押しして保存・シェアもできます',
    altHintMouse: '上のプレビュー画像を右クリックしてコピーもできます',
    cmBadge: '📺 CMタイム',
    cmShareBtn: '📤 シェア',
    cmSaveBtn: '⬇️ 保存',
    cmCopied: '✅ 文章＋URLコピー済',
    cmHint: 'タップでテレビを消す（またはシェア）',
    cats: {
      science: { label: '🔬 科学トリビア', bg: '#DCF4EE', fg: '#196B61', accent: '#21897D' },
      history: { label: '🏛️ トイレの歴史', bg: '#FEF3C7', fg: '#B45309', accent: '#D97706' },
      animal: { label: '🐾 どうぶつ雑学', bg: '#DCFCE7', fg: '#15803D', accent: '#16A34A' },
      health: { label: '💡 快腸のコツ', bg: '#FCE7F3', fg: '#BE185D', accent: '#DB2777' },
    },
  },
  en: {
    badge: '💡 Toilet Trivia',
    nextBtn: '🎲 Another',
    nextTitle: 'Show another fact',
    shareBtn: '📤 Share Fact',
    closeBtn: 'Close',
    closeAria: 'Close trivia',
    modalAria: 'Toilet Trivia',
    artAlt: 'Toilet trivia illustration',
    cardBrand: 'Well Poop',
    cardSub: 'Learn a fun fact, then try the zero-splash challenge!',
    cardFooterUrl: 'well-poop.sley.workers.dev',
    cardHeaderTag: 'TOILET TRIVIA',
    shareTitle: 'Well Poop · Toilet Trivia',
    shareInvite: 'Play Well Poop and try the zero-splash toilet challenge:',
    sharePrefix: '[Toilet Trivia] ',
    sharedBoth: '✅ Share sheet opened with image, fact & link!',
    sharedImgOnly: '✅ Trivia card image shared!',
    sharedImgCopied: '✅ Image shared! (Fact text & game URL also copied)',
    copiedText: '✅ Fact text & game URL copied!',
    copiedImg: '✅ Trivia card image copied! Ready to paste',
    savedImg: '✅ Saved trivia card image (PNG)!',
    copyFailed: 'Could not copy automatically. Please copy manually.',
    altIntroFailed: 'Share sheet could not open. Use an option below:',
    altIntroDesktop: 'This browser cannot share image files directly. Share using the buttons below:',
    altBtnCopyText: '📋 Copy Text & Link',
    altBtnCopyImg: '🖼️ Copy Image',
    altBtnShareText: '🔗 Share Text',
    altBtnSaveImg: '⬇️ Save PNG',
    altHintTouch: 'Or long-press the card preview above to save or share.',
    altHintMouse: 'Or right-click the card preview above to copy the image.',
    cmBadge: '📺 AD BREAK',
    cmShareBtn: '📤 Share',
    cmSaveBtn: '⬇️ PNG',
    cmCopied: '✅ Text & URL copied',
    cmHint: 'Tap anywhere to turn off TV (or Share)',
    cats: {
      science: { label: '🔬 Poop Science', bg: '#DCF4EE', fg: '#196B61', accent: '#21897D' },
      history: { label: '🏛️ Toilet History', bg: '#FEF3C7', fg: '#B45309', accent: '#D97706' },
      animal: { label: '🐾 Wild Animals', bg: '#DCFCE7', fg: '#15803D', accent: '#16A34A' },
      health: { label: '💡 Gut Health', bg: '#FCE7F3', fg: '#BE185D', accent: '#DB2777' },
    },
  },
};

// ---- Helpers ----

function locKey() {
  const l = getLocale();
  return UI_STRINGS[l] ? l : 'zh-HK';
}

function ui() {
  return UI_STRINGS[locKey()];
}

function getGameShareUrl() {
  const loc = locKey();
  if (loc === 'zh-HK') return GAME_URL_BASE;
  return `${GAME_URL_BASE}?lang=${encodeURIComponent(loc)}`;
}

export function isBlockedAutoOpenContext() {
  try {
    const path = String(window.location.pathname || '');
    const search = String(window.location.search || '');
    const hash = String(window.location.hash || '');
    // Skip on Cloudflare Worker shared challenge/card pages
    if (/\/(?:c|p)\/[A-Za-z0-9_-]+/.test(path)) return true;
    if (window.__WELL_POOP_SHARE__) return true;
    const params = new URLSearchParams(search);
    // Skip on legacy friend challenge links (?s=...&t=...)
    if (params.get('s') && params.get('t')) return true;
    // Skip on OAuth / Magic Link auth callbacks so login flow isn't interrupted
    if (params.get('code') || params.get('error_description')) return true;
    if (/(?:access_token|refresh_token|type=magiclink|type=recovery)=/i.test(hash)) return true;
  } catch (_) {}
  return false;
}

const DAILY_REVIEW_SEEN_KEY = 'well_poop_daily_review_seen_v1';

function hktTodayKey() {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Hong_Kong',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch (_) {
    const d = new Date(Date.now() + 8 * 3600 * 1000);
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  }
}

function willDailyReviewRun() {
  try {
    const tvRoot = document.getElementById('daily-review-tv');
    if (!tvRoot || !tvRoot.querySelector('.tv-stage')) return false;
    const params = new URLSearchParams(window.location.search || '');
    if (params.get('dailyReview') === '1' || params.get('tv') === '1') return true;
    if (isBlockedAutoOpenContext()) return false;
    return localStorage.getItem(DAILY_REVIEW_SEEN_KEY) !== hktTodayKey();
  } catch (_) {
    return false;
  }
}

function loadSeenIds() {
  try {
    const raw = localStorage.getItem(SEEN_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function saveSeenIds(ids) {
  try {
    localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(ids.slice(-TRIVIA_BANK.length)));
  } catch (_) {}
}

function pickNextTrivia(excludeId = null) {
  let seen = loadSeenIds();
  let pool = TRIVIA_BANK.filter((item) => !seen.includes(item.id) && item.id !== excludeId);
  if (!pool.length) {
    // Completed a full cycle — reset history while avoiding immediate repeat
    seen = excludeId ? [excludeId] : [];
    pool = TRIVIA_BANK.filter((item) => item.id !== excludeId);
  }
  const picked = pool[Math.floor(Math.random() * pool.length)] || TRIVIA_BANK[0];
  seen.push(picked.id);
  saveSeenIds(seen);
  return picked;
}

// ---- Mascot Icon Preload ----
let mascotImg = null;
let mascotReady = false;
function preloadMascot(onReady) {
  if (mascotImg) return;
  try {
    mascotImg = new Image();
    mascotImg.decoding = 'async';
    mascotImg.onload = () => {
      mascotReady = true;
      if (typeof onReady === 'function') onReady();
    };
    mascotImg.onerror = () => { mascotReady = false; };
    mascotImg.src = './assets/icon-192.png';
  } catch (_) {}
}

// ---- Canvas Drawing Helpers ----

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawCutePoop(ctx, cx, cy, size, opts = {}) {
  const color = opts.color || '#8B5A2B';
  const hi = opts.highlight || '#B67C46';
  const stroke = opts.stroke || '#4A2C11';
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Bottom tier
  ctx.fillStyle = color;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(2.2, size * 0.055);
  ctx.beginPath();
  ctx.ellipse(0, size * 0.28, size * 0.52, size * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Middle tier
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.4, size * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Top swirl
  ctx.beginPath();
  ctx.moveTo(-size * 0.22, -size * 0.14);
  ctx.quadraticCurveTo(-size * 0.08, -size * 0.56, size * 0.1, -size * 0.42);
  ctx.quadraticCurveTo(size * 0.26, -size * 0.28, size * 0.22, -size * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gloss highlight
  ctx.fillStyle = hi;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.ellipse(-size * 0.14, -size * 0.02, size * 0.08, size * 0.04, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Cute eyes & smile
  if (!opts.noFace) {
    ctx.fillStyle = '#291708';
    ctx.beginPath();
    ctx.arc(-size * 0.13, size * 0.06, size * 0.055, 0, Math.PI * 2);
    ctx.arc(size * 0.13, size * 0.06, size * 0.055, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-size * 0.145, size * 0.042, size * 0.02, 0, Math.PI * 2);
    ctx.arc(size * 0.115, size * 0.042, size * 0.02, 0, Math.PI * 2);
    ctx.fill();
    // Rosy cheeks
    ctx.fillStyle = 'rgba(244, 114, 182, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-size * 0.24, size * 0.13, size * 0.065, size * 0.038, 0, 0, Math.PI * 2);
    ctx.ellipse(size * 0.24, size * 0.13, size * 0.065, size * 0.038, 0, 0, Math.PI * 2);
    ctx.fill();
    // Smile
    ctx.strokeStyle = '#291708';
    ctx.lineWidth = Math.max(2, size * 0.045);
    ctx.beginPath();
    ctx.arc(0, size * 0.11, size * 0.1, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMiniToilet(ctx, cx, cy, s, opts = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#57534E';
  ctx.lineWidth = Math.max(2, s * 0.045);
  ctx.lineJoin = 'round';
  // Tank
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, -s * 0.48, -s * 0.55, s * 0.3, s * 0.62, s * 0.06);
  ctx.fill();
  ctx.stroke();
  // Tank lid
  roundRectPath(ctx, -s * 0.52, -s * 0.6, s * 0.38, s * 0.09, s * 0.04);
  ctx.fill();
  ctx.stroke();
  // Bowl pedestal
  ctx.beginPath();
  ctx.moveTo(-s * 0.22, s * 0.05);
  ctx.lineTo(s * 0.42, s * 0.05);
  ctx.quadraticCurveTo(s * 0.38, s * 0.38, s * 0.16, s * 0.42);
  ctx.lineTo(s * 0.24, s * 0.62);
  ctx.lineTo(-s * 0.28, s * 0.62);
  ctx.lineTo(-s * 0.22, s * 0.36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Rim
  ctx.fillStyle = opts.seatColor || '#F5F5F4';
  roundRectPath(ctx, -s * 0.24, -s * 0.03, s * 0.7, s * 0.1, s * 0.05);
  ctx.fill();
  ctx.stroke();
  // Open lid (optional)
  if (opts.lidOpen !== false) {
    ctx.fillStyle = '#FFFDF9';
    roundRectPath(ctx, -s * 0.19, -s * 0.48, s * 0.1, s * 0.46, s * 0.04);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawSparkle(ctx, x, y, r, color = '#FBBF24') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
  ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
  ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
  ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
  ctx.fill();
  ctx.restore();
}

function drawCubePoop(ctx, cx, cy, sz) {
  ctx.save();
  ctx.translate(cx, cy);
  const dx = sz * 0.34;
  const dy = sz * 0.2;
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(2, sz * 0.07);
  ctx.strokeStyle = '#4A2C11';
  // Top face
  ctx.fillStyle = '#A66D3B';
  ctx.beginPath();
  ctx.moveTo(0, -sz * 0.5);
  ctx.lineTo(dx + sz * 0.28, -sz * 0.5 + dy);
  ctx.lineTo(sz * 0.28 - dx, -sz * 0.5 + dy * 2);
  ctx.lineTo(-sz * 0.34, -sz * 0.5 + dy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Left face
  ctx.fillStyle = '#7C4A1F';
  ctx.beginPath();
  ctx.moveTo(-sz * 0.34, -sz * 0.5 + dy);
  ctx.lineTo(sz * 0.28 - dx, -sz * 0.5 + dy * 2);
  ctx.lineTo(sz * 0.28 - dx, sz * 0.4);
  ctx.lineTo(-sz * 0.34, sz * 0.4 - dy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Right face
  ctx.fillStyle = '#925B2A';
  ctx.beginPath();
  ctx.moveTo(sz * 0.28 - dx, -sz * 0.5 + dy * 2);
  ctx.lineTo(dx + sz * 0.28, -sz * 0.5 + dy);
  ctx.lineTo(dx + sz * 0.28, sz * 0.4 - dy);
  ctx.lineTo(sz * 0.28 - dx, sz * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws the custom editorial illustration for each trivia topic into rect (x, y, w, h).
 */
function drawTriviaScene(ctx, x, y, w, h, item) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, Math.round(h * 0.07));
  ctx.clip();

  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const sc = item.scene;

  // Soft themed background gradient
  const palMap = {
    wombat: ['#FEF3C7', '#D9F99D'],
    vortex: ['#E0F2FE', '#BAE6FD'],
    squat: ['#ECFDF5', '#D1FAE5'],
    coffee: ['#FEF3C7', '#FDE68A'],
    water_75: ['#E0F2FE', '#CCFBF1'],
    lid_plume: ['#FFF1F2', '#FFE4E6'],
    science_brown: ['#FEF3C7', '#FFEDD5'],
    float_sink: ['#E0F2FE', '#DBEAFE'],
    food_corn: ['#FEF9C3', '#FDE68A'],
    food_enoki: ['#FEF3C7', '#ECFCCB'],
    food_dragonfruit: ['#FCE7F3', '#FBCFE8'],
    bristol: ['#FFFBEB', '#FEF3C7'],
    space: ['#0F172A', '#1E3A8A'],
    roman: ['#FEF3C7', '#E7E5E4'],
    tp_patent: ['#1E3A8A', '#1D4ED8'],
    s_trap: ['#F0F9FF', '#E0F2FE'],
    airplane: ['#DBEAFE', '#BAE6FD'],
    phone_time: ['#FEF2F2', '#FEE2E2'],
    clock_33: ['#ECFDF5', '#FEF9C3'],
    viking: ['#292524', '#44403C'],
    parrotfish: ['#CFFAFE', '#A5F3FC'],
    sloth: ['#DCFCE7', '#BBF7D0'],
    washlet: ['#FDF2F8', '#E0F2FE'],
    world_day: ['#DBEAFE', '#DCFCE7'],
    gold_toilet: ['#FEF3C7', '#FDE047'],
    castle: ['#E7E5E4', '#CBD5E1'],
    everest: ['#DBEAFE', '#F8FAFC'],
    poo_bus: ['#DCFCE7', '#FEF9C3'],
    seawater_hk: ['#BAE6FD', '#7DD3FC'],
    submarine: ['#0F172A', '#1E3A8A'],
    moon_bags: ['#090D1F', '#1E293B'],
    brain_gut: ['#FCE7F3', '#EDE9FE'],
    chili_fire: ['#FEE2E2', '#FED7AA'],
  };
  const isDark = sc === 'space' || sc === 'viking' || sc === 'tp_patent' || sc === 'submarine' || sc === 'moon_bags' || Boolean(item.art && item.art.dark);
  const [bg1, bg2] = (item.art && item.art.pal) || palMap[sc] || ['#FEF3C7', '#FFEDD5'];
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, bg1);
  grad.addColorStop(1, bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Subtle decorative background circles
  ctx.fillStyle = isDark
    ? 'rgba(255,255,255,0.07)'
    : 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.arc(x + w * 0.14, y + h * 0.22, h * 0.24, 0, Math.PI * 2);
  ctx.arc(x + w * 0.86, y + h * 0.78, h * 0.28, 0, Math.PI * 2);
  ctx.fill();

  const u = Math.min(w, h); // base unit

  switch (sc) {
    case 'wombat': {
      // Grassy hill & rock
      ctx.fillStyle = '#86EFAC';
      ctx.beginPath();
      ctx.ellipse(cx, y + h * 1.02, w * 0.65, h * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#A8A29E';
      ctx.strokeStyle = '#57534E';
      ctx.lineWidth = u * 0.015;
      roundRectPath(ctx, cx + u * 0.08, cy + u * 0.16, u * 0.62, u * 0.24, u * 0.08);
      ctx.fill();
      ctx.stroke();
      // Cute wombat on left
      const wx = cx - u * 0.42;
      const wy = cy + u * 0.08;
      ctx.fillStyle = '#92735B';
      ctx.strokeStyle = '#443326';
      ctx.lineWidth = u * 0.018;
      ctx.beginPath();
      ctx.ellipse(wx, wy, u * 0.3, u * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Wombat head & ears
      ctx.beginPath();
      ctx.arc(wx - u * 0.16, wy - u * 0.16, u * 0.075, 0, Math.PI * 2);
      ctx.arc(wx - u * 0.01, wy - u * 0.18, u * 0.075, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(wx - u * 0.12, wy - u * 0.05, u * 0.19, u * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Nose & eyes
      ctx.fillStyle = '#291D14';
      ctx.beginPath();
      ctx.ellipse(wx - u * 0.22, wy - u * 0.02, u * 0.05, u * 0.036, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(wx - u * 0.15, wy - u * 0.09, u * 0.022, 0, Math.PI * 2);
      ctx.fill();
      // Stacked cube poops on rock
      drawCubePoop(ctx, cx + u * 0.25, cy + u * 0.06, u * 0.2);
      drawCubePoop(ctx, cx + u * 0.48, cy + u * 0.06, u * 0.2);
      drawCubePoop(ctx, cx + u * 0.36, cy - u * 0.14, u * 0.2);
      drawSparkle(ctx, cx + u * 0.62, cy - u * 0.22, u * 0.06, '#F59E0B');
      break;
    }

    case 'vortex': {
      // Top-down porcelain bowl
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = u * 0.02;
      ctx.beginPath();
      ctx.ellipse(cx, cy, u * 0.44, u * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.ellipse(cx, cy, u * 0.33, u * 0.27, 0, 0, Math.PI * 2);
      ctx.fill();
      // Swirl arcs
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = u * 0.026;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const a0 = i * (Math.PI * 2 / 3);
        ctx.beginPath();
        ctx.arc(cx, cy, u * 0.19, a0, a0 + 1.15);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, u * 0.1, a0 + 0.6, a0 + 1.5);
        ctx.stroke();
      }
      // Small globe on left with cross
      const gx = cx - u * 0.62;
      const gy = cy - u * 0.05;
      ctx.fillStyle = '#60A5FA';
      ctx.strokeStyle = '#1E40AF';
      ctx.lineWidth = u * 0.016;
      ctx.beginPath();
      ctx.arc(gx, gy, u * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.ellipse(gx - u * 0.04, gy - u * 0.04, u * 0.07, u * 0.05, 0.3, 0, Math.PI * 2);
      ctx.ellipse(gx + u * 0.05, gy + u * 0.05, u * 0.06, u * 0.05, -0.4, 0, Math.PI * 2);
      ctx.fill();
      // Rim jet arrow on right
      ctx.fillStyle = '#0284C7';
      ctx.font = `900 ${Math.round(u * 0.12)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('JET ↻', cx + u * 0.64, cy + u * 0.04);
      break;
    }

    case 'squat': {
      // Left box: 90° vs Right box: 35°
      const drawBadge = (bx, angleText, good) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = good ? '#16A34A' : '#EF4444';
        ctx.lineWidth = u * 0.02;
        roundRectPath(ctx, bx - u * 0.34, cy - u * 0.34, u * 0.68, u * 0.68, u * 0.09);
        ctx.fill();
        ctx.stroke();
        // Stick figure posture
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = u * 0.036;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        // Head
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.arc(bx - u * 0.08 + (good ? u * 0.06 : 0), cy - u * 0.18, u * 0.065, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        if (good) {
          // Leaning forward 35° with raised knees
          ctx.moveTo(bx - u * 0.02, cy - u * 0.11);
          ctx.lineTo(bx - u * 0.1, cy + u * 0.08);
          ctx.lineTo(bx + u * 0.08, cy - u * 0.02);
          ctx.lineTo(bx + u * 0.14, cy + u * 0.17);
        } else {
          // Upright 90°
          ctx.moveTo(bx - u * 0.08, cy - u * 0.1);
          ctx.lineTo(bx - u * 0.08, cy + u * 0.08);
          ctx.lineTo(bx + u * 0.1, cy + u * 0.08);
          ctx.lineTo(bx + u * 0.1, cy + u * 0.24);
        }
        ctx.stroke();
        if (good) {
          // Foot stool
          ctx.fillStyle = '#F59E0B';
          roundRectPath(ctx, bx + u * 0.06, cy + u * 0.17, u * 0.18, u * 0.08, u * 0.02);
          ctx.fill();
        }
        ctx.fillStyle = good ? '#15803D' : '#DC2626';
        ctx.font = `900 ${Math.round(u * 0.125)}px "Noto Sans TC", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(angleText, bx, cy + u * 0.31);
      };
      drawBadge(cx - u * 0.42, '90° ✕', false);
      drawBadge(cx + u * 0.42, '35° ✓', true);
      // Center arrow
      ctx.fillStyle = '#059669';
      ctx.font = `900 ${Math.round(u * 0.16)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('→', cx, cy + u * 0.04);
      break;
    }

    case 'coffee': {
      // Coffee mug
      const mx = cx - u * 0.34;
      const my = cy + u * 0.06;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = u * 0.022;
      // Handle
      ctx.beginPath();
      ctx.arc(mx + u * 0.2, my, u * 0.11, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      // Cup body
      roundRectPath(ctx, mx - u * 0.22, my - u * 0.18, u * 0.44, u * 0.38, u * 0.08);
      ctx.fill();
      ctx.stroke();
      // Coffee top
      ctx.fillStyle = '#78350F';
      ctx.beginPath();
      ctx.ellipse(mx, my - u * 0.14, u * 0.19, u * 0.055, 0, 0, Math.PI * 2);
      ctx.fill();
      // Steam waves
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = u * 0.018;
      ctx.lineCap = 'round';
      for (const ox of [-0.09, 0, 0.09]) {
        ctx.beginPath();
        ctx.moveTo(mx + u * ox, my - u * 0.24);
        ctx.quadraticCurveTo(mx + u * (ox - 0.04), my - u * 0.33, mx + u * ox, my - u * 0.4);
        ctx.stroke();
      }
      // Lightning arrow -> happy poop
      ctx.fillStyle = '#EA580C';
      ctx.font = `900 ${Math.round(u * 0.17)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('⚡', cx + u * 0.09, cy + u * 0.06);
      drawCutePoop(ctx, cx + u * 0.44, cy + u * 0.04, u * 0.48);
      break;
    }

    case 'water_75': {
      // Big water droplet (75%) + poop (25%)
      const r = u * 0.33;
      // Pie chart circle
      ctx.save();
      ctx.translate(cx - u * 0.3, cy);
      // 75% water slice
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = u * 0.018;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, -Math.PI / 2, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 25% brown slice
      ctx.fillStyle = '#925B2A';
      ctx.strokeStyle = '#4A2C11';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, Math.PI, Math.PI * 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 75% label
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(u * 0.14)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('75%', u * 0.07, u * 0.12);
      ctx.restore();

      // Right side water drop + cute poop
      ctx.fillStyle = '#0284C7';
      ctx.font = `900 ${Math.round(u * 0.13)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('💧 H₂O', cx + u * 0.38, cy - u * 0.18);
      drawCutePoop(ctx, cx + u * 0.38, cy + u * 0.12, u * 0.42);
      break;
    }

    case 'lid_plume': {
      drawMiniToilet(ctx, cx - u * 0.16, cy + u * 0.14, u * 0.56);
      // Aerosol spray dots shooting up
      const sprayColors = ['#38BDF8', '#FB7185', '#F43F5E', '#7DD3FC'];
      for (let i = 0; i < 24; i++) {
        const ang = -Math.PI * 0.5 + (Math.sin(i * 2.1) * 0.42);
        const dist = u * (0.12 + ((i * 37) % 100) / 100 * 0.44);
        const px = cx - u * 0.08 + Math.cos(ang) * dist;
        const py = cy + u * 0.06 + Math.sin(ang) * dist;
        ctx.fillStyle = sprayColors[i % sprayColors.length];
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.arc(px, py, u * (0.016 + (i % 3) * 0.008), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Height gauge 1.5m!
      const gx = cx + u * 0.46;
      ctx.strokeStyle = '#E11D48';
      ctx.lineWidth = u * 0.022;
      ctx.beginPath();
      ctx.moveTo(gx, cy - u * 0.34);
      ctx.lineTo(gx, cy + u * 0.36);
      ctx.moveTo(gx - u * 0.06, cy - u * 0.34);
      ctx.lineTo(gx + u * 0.06, cy - u * 0.34);
      ctx.moveTo(gx - u * 0.06, cy + u * 0.36);
      ctx.lineTo(gx + u * 0.06, cy + u * 0.36);
      ctx.stroke();
      ctx.fillStyle = '#BE123C';
      ctx.font = `900 ${Math.round(u * 0.135)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('1.5m!', gx, cy - u * 0.02);
      break;
    }

    case 'science_brown': {
      // Red blood cell -> Arrow -> Cute brown poop
      const rx = cx - u * 0.42;
      ctx.fillStyle = '#EF4444';
      ctx.strokeStyle = '#991B1B';
      ctx.lineWidth = u * 0.02;
      ctx.beginPath();
      ctx.ellipse(rx, cy, u * 0.24, u * 0.19, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.ellipse(rx, cy, u * 0.11, u * 0.08, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Chemical arrow
      ctx.fillStyle = '#D97706';
      ctx.font = `900 ${Math.round(u * 0.16)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('🧪 →', cx - u * 0.02, cy + u * 0.06);

      drawCutePoop(ctx, cx + u * 0.42, cy + u * 0.02, u * 0.56);
      drawSparkle(ctx, cx + u * 0.68, cy - u * 0.22, u * 0.06, '#F59E0B');
      break;
    }

    case 'float_sink': {
      // Water tank
      const tx = cx - u * 0.64;
      const ty = cy - u * 0.26;
      const tw = u * 1.28;
      const th = u * 0.62;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = u * 0.018;
      roundRectPath(ctx, tx, ty, tw, th, u * 0.07);
      ctx.fill();
      ctx.stroke();
      // Wavy surface
      ctx.strokeStyle = '#0EA5E9';
      ctx.lineWidth = u * 0.02;
      ctx.beginPath();
      ctx.moveTo(tx + u * 0.04, ty + u * 0.12);
      ctx.quadraticCurveTo(cx - u * 0.3, ty + u * 0.06, cx, ty + u * 0.12);
      ctx.quadraticCurveTo(cx + u * 0.3, ty + u * 0.18, tx + tw - u * 0.04, ty + u * 0.12);
      ctx.stroke();
      // Left: Floating poop with bubbles
      drawCutePoop(ctx, cx - u * 0.3, ty + u * 0.14, u * 0.36);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = u * 0.012;
      for (const [bx, by, br] of [[-0.48, -0.02, 0.03], [-0.14, -0.06, 0.025], [-0.3, -0.1, 0.02]]) {
        ctx.beginPath();
        ctx.arc(cx + u * bx, cy + u * by, u * br, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Right: Sinking poop at bottom
      drawCutePoop(ctx, cx + u * 0.3, ty + th - u * 0.15, u * 0.36);
      break;
    }

    case 'food_corn':
    case 'food_enoki':
    case 'food_dragonfruit': {
      const isPink = sc === 'food_dragonfruit';
      drawCutePoop(ctx, cx, cy + u * 0.03, u * 0.66, isPink
        ? { color: '#DB2777', highlight: '#F472B6', stroke: '#831843' }
        : {});
      if (sc === 'food_corn') {
        // Golden corn kernels studded on & around poop
        const pts = [[-0.16, 0.16], [0.16, 0.18], [0.02, -0.16], [-0.24, 0.02], [0.22, -0.02]];
        for (const [ox, oy] of pts) {
          ctx.fillStyle = '#FACC15';
          ctx.strokeStyle = '#A16207';
          ctx.lineWidth = u * 0.012;
          ctx.beginPath();
          ctx.ellipse(cx + u * ox, cy + u * oy, u * 0.055, u * 0.042, 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        drawSparkle(ctx, cx - u * 0.48, cy - u * 0.2, u * 0.07, '#EAB308');
        drawSparkle(ctx, cx + u * 0.5, cy - u * 0.14, u * 0.06, '#EAB308');
      } else if (sc === 'food_enoki') {
        // Cute enoki mushrooms popping out the sides
        for (const dir of [-1, 1]) {
          for (let i = 0; i < 3; i++) {
            const sx = cx + dir * u * (0.34 + i * 0.08);
            const sy = cy + u * (0.14 - i * 0.08);
            ctx.strokeStyle = '#FEFCE8';
            ctx.lineWidth = u * 0.026;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx + dir * u * 0.2, cy + u * 0.16);
            ctx.quadraticCurveTo(sx, sy + u * 0.06, sx + dir * u * 0.05, sy - u * 0.18);
            ctx.stroke();
            ctx.fillStyle = '#FEF9C3';
            ctx.strokeStyle = '#CA8A04';
            ctx.lineWidth = u * 0.014;
            ctx.beginPath();
            ctx.arc(sx + dir * u * 0.05, sy - u * 0.19, u * 0.048, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
      } else {
        // Dragonfruit halves on left & right
        for (const ox of [-0.52, 0.52]) {
          ctx.fillStyle = '#EC4899';
          ctx.strokeStyle = '#831843';
          ctx.lineWidth = u * 0.018;
          ctx.beginPath();
          ctx.arc(cx + u * ox, cy + u * 0.06, u * 0.16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#BE185D';
          ctx.beginPath();
          ctx.arc(cx + u * ox, cy + u * 0.06, u * 0.125, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1F2937';
          for (let s = 0; s < 6; s++) {
            const a = s * 1.05;
            ctx.beginPath();
            ctx.arc(cx + u * ox + Math.cos(a) * u * 0.06, cy + u * 0.06 + Math.sin(a) * u * 0.06, u * 0.011, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      break;
    }

    case 'bristol': {
      // 7-stage Bristol mini cards across the banner, highlighting #4
      const cardW = (w * 0.86) / 7;
      const startX = x + w * 0.07;
      for (let i = 0; i < 7; i++) {
        const bx = startX + i * cardW + cardW * 0.06;
        const bw = cardW * 0.88;
        const isBest = i === 3;
        const by = isBest ? cy - u * 0.3 : cy - u * 0.22;
        const bh = isBest ? u * 0.62 : u * 0.48;
        ctx.fillStyle = isBest ? '#FEF08A' : '#FFFFFF';
        ctx.strokeStyle = isBest ? '#D97706' : '#D6D3D1';
        ctx.lineWidth = isBest ? u * 0.022 : u * 0.014;
        roundRectPath(ctx, bx, by, bw, bh, u * 0.045);
        ctx.fill();
        ctx.stroke();
        const midX = bx + bw / 2;
        const midY = by + bh * 0.45;
        ctx.fillStyle = '#8B5A2B';
        if (i === 0) {
          for (const [px, py] of [[-0.03, -0.04], [0.03, 0], [-0.02, 0.05]]) {
            ctx.beginPath();
            ctx.arc(midX + u * px, midY + u * py, u * 0.025, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (i === 3) {
          // Golden smooth banana!
          ctx.strokeStyle = '#8B5A2B';
          ctx.lineWidth = u * 0.065;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(midX - u * 0.03, midY - u * 0.11);
          ctx.quadraticCurveTo(midX + u * 0.04, midY, midX - u * 0.02, midY + u * 0.11);
          ctx.stroke();
          ctx.fillStyle = '#D97706';
          ctx.font = `${Math.round(u * 0.1)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText('👑', midX, by - u * 0.02);
        } else if (i === 6) {
          // Liquid splash
          ctx.fillStyle = '#A16207';
          ctx.beginPath();
          ctx.ellipse(midX, midY + u * 0.03, u * 0.055, u * 0.03, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(midX - u * 0.04, midY - u * 0.04, u * 0.016, 0, Math.PI * 2);
          ctx.arc(midX + u * 0.04, midY - u * 0.03, u * 0.014, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = i < 3 ? '#78350F' : '#A16207';
          ctx.lineWidth = u * (0.048 - Math.abs(i - 3) * 0.005);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(midX, midY - u * 0.07);
          ctx.lineTo(midX, midY + u * 0.07);
          ctx.stroke();
        }
        ctx.fillStyle = isBest ? '#B45309' : '#78716C';
        ctx.font = `900 ${Math.round(u * 0.095)}px "Noto Sans TC", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(String(i + 1), midX, by + bh - u * 0.04);
      }
      break;
    }

    case 'space': {
      // Stars
      ctx.fillStyle = '#F8FAFC';
      for (let i = 0; i < 26; i++) {
        const sx = x + ((i * 97) % 100) / 100 * w;
        const sy = y + ((i * 53) % 100) / 100 * h;
        ctx.globalAlpha = 0.45 + (i % 3) * 0.2;
        ctx.beginPath();
        ctx.arc(sx, sy, u * (0.007 + (i % 2) * 0.006), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Earth in corner
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(x + w * 0.16, y + h * 0.24, u * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.ellipse(x + w * 0.14, y + h * 0.22, u * 0.08, u * 0.05, 0.3, 0, Math.PI * 2);
      ctx.fill();
      // Floating astronaut poop with helmet!
      drawCutePoop(ctx, cx - u * 0.16, cy + u * 0.02, u * 0.44);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = u * 0.02;
      ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
      ctx.beginPath();
      ctx.arc(cx - u * 0.16, cy - u * 0.02, u * 0.31, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Vacuum suction hose on right
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = u * 0.06;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + u * 0.65, cy + u * 0.28);
      ctx.quadraticCurveTo(cx + u * 0.46, cy + u * 0.05, cx + u * 0.28, cy + u * 0.05);
      ctx.stroke();
      // Suction swoosh lines
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = u * 0.018;
      for (const oy of [-0.06, 0, 0.06]) {
        ctx.beginPath();
        ctx.moveTo(cx + u * 0.16, cy + u * (0.05 + oy));
        ctx.lineTo(cx + u * 0.25, cy + u * (0.05 + oy * 0.5));
        ctx.stroke();
      }
      break;
    }

    case 'roman': {
      // Marble pillars & stone bench
      ctx.fillStyle = '#F5F5F4';
      ctx.strokeStyle = '#A8A29E';
      ctx.lineWidth = u * 0.016;
      for (const px of [x + w * 0.12, x + w * 0.82]) {
        roundRectPath(ctx, px, y + h * 0.08, u * 0.14, h * 0.84, u * 0.02);
        ctx.fill();
        ctx.stroke();
      }
      // Stone bench
      ctx.fillStyle = '#E7E5E4';
      roundRectPath(ctx, cx - u * 0.45, cy + u * 0.08, u * 0.9, u * 0.24, u * 0.04);
      ctx.fill();
      ctx.stroke();
      // Water channel
      ctx.fillStyle = '#7DD3FC';
      ctx.fillRect(cx - u * 0.45, cy + u * 0.28, u * 0.9, u * 0.09);
      // Sponge on a stick!
      ctx.save();
      ctx.translate(cx, cy - u * 0.05);
      ctx.rotate(-0.45);
      ctx.fillStyle = '#B45309';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = u * 0.016;
      roundRectPath(ctx, -u * 0.035, -u * 0.08, u * 0.07, u * 0.46, u * 0.03);
      ctx.fill();
      ctx.stroke();
      // Sea sponge head
      ctx.fillStyle = '#FCD34D';
      ctx.strokeStyle = '#B45309';
      ctx.beginPath();
      ctx.ellipse(0, -u * 0.14, u * 0.15, u * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D97706';
      for (const [hx, hy] of [[-0.06, -0.15], [0.05, -0.18], [0.02, -0.1], [-0.04, -0.1]]) {
        ctx.beginPath();
        ctx.arc(u * hx, u * hy, u * 0.018, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'tp_patent': {
      // Blueprint grid
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      const step = u * 0.11;
      for (let gx = x; gx < x + w; gx += step) {
        ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke();
      }
      for (let gy = y; gy < y + h; gy += step) {
        ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke();
      }
      // 1891 Patent stamp
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = `900 ${Math.round(u * 0.085)}px monospace`;
      ctx.textAlign = 'left';
      ctx.fillText('PATENT 1891', x + u * 0.08, y + u * 0.14);
      // Side-view toilet paper roll (OVER!)
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#93C5FD';
      ctx.lineWidth = u * 0.02;
      ctx.beginPath();
      ctx.arc(cx - u * 0.08, cy - u * 0.04, u * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Inner cardboard tube
      ctx.fillStyle = '#1E3A8A';
      ctx.beginPath();
      ctx.arc(cx - u * 0.08, cy - u * 0.04, u * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Sheet hanging OVER the right front
      ctx.fillStyle = '#FFFFFF';
      roundRectPath(ctx, cx + u * 0.1, cy - u * 0.04, u * 0.08, u * 0.36, u * 0.02);
      ctx.fill();
      ctx.stroke();
      // Green check badge
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.arc(cx + u * 0.38, cy - u * 0.1, u * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(u * 0.14)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('✓', cx + u * 0.38, cy - u * 0.05);
      break;
    }

    case 's_trap': {
      // Cutaway S-bend pipe with blue water seal blocking green stink lines!
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Pipe outer wall
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = u * 0.22;
      ctx.beginPath();
      ctx.moveTo(cx - u * 0.42, cy - u * 0.26);
      ctx.lineTo(cx - u * 0.42, cy + u * 0.16);
      ctx.bezierCurveTo(cx - u * 0.42, cy + u * 0.34, cx - u * 0.02, cy + u * 0.34, cx - u * 0.02, cy + u * 0.02);
      ctx.bezierCurveTo(cx - u * 0.02, cy - u * 0.24, cx + u * 0.38, cy - u * 0.24, cx + u * 0.38, cy + u * 0.1);
      ctx.lineTo(cx + u * 0.38, cy + u * 0.32);
      ctx.stroke();
      // Inner cavity
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = u * 0.15;
      ctx.stroke();
      // Blue water plug in the lower U bend!
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = u * 0.145;
      ctx.beginPath();
      ctx.moveTo(cx - u * 0.42, cy + u * 0.06);
      ctx.lineTo(cx - u * 0.42, cy + u * 0.16);
      ctx.bezierCurveTo(cx - u * 0.42, cy + u * 0.34, cx - u * 0.02, cy + u * 0.34, cx - u * 0.02, cy + u * 0.02);
      ctx.stroke();
      // Green stink waves blocked on the right
      ctx.strokeStyle = '#22C55E';
      ctx.lineWidth = u * 0.02;
      for (const ox of [0.33, 0.43]) {
        ctx.beginPath();
        ctx.moveTo(cx + u * ox, cy + u * 0.32);
        ctx.quadraticCurveTo(cx + u * (ox - 0.04), cy + u * 0.2, cx + u * ox, cy + u * 0.1);
        ctx.stroke();
      }
      ctx.fillStyle = '#0369A1';
      ctx.font = `900 ${Math.round(u * 0.095)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('1775 S-TRAP', cx - u * 0.02, cy - u * 0.26);
      break;
    }

    case 'airplane': {
      // Cabin window with clouds
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = u * 0.03;
      roundRectPath(ctx, cx - u * 0.62, cy - u * 0.28, u * 0.36, u * 0.48, u * 0.16);
      ctx.fill();
      ctx.stroke();
      // Cloud inside window
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx - u * 0.48, cy + u * 0.02, u * 0.07, 0, Math.PI * 2);
      ctx.arc(cx - u * 0.4, cy + u * 0.02, u * 0.08, 0, Math.PI * 2);
      ctx.fill();
      // Metallic vacuum toilet + 200 km/h swoosh
      drawMiniToilet(ctx, cx + u * 0.14, cy + u * 0.06, u * 0.58, { seatColor: '#CBD5E1' });
      ctx.fillStyle = '#0369A1';
      ctx.font = `900 ${Math.round(u * 0.11)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('💨 200km/h', cx + u * 0.42, cy - u * 0.24);
      break;
    }

    case 'phone_time': {
      // Glowing smartphone + 5 min alarm clock
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = u * 0.02;
      roundRectPath(ctx, cx - u * 0.46, cy - u * 0.32, u * 0.36, u * 0.64, u * 0.06);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      roundRectPath(ctx, cx - u * 0.42, cy - u * 0.25, u * 0.28, u * 0.48, u * 0.03);
      ctx.fill();
      drawCutePoop(ctx, cx - u * 0.28, cy - u * 0.01, u * 0.2);

      // Alarm clock on right
      const ax = cx + u * 0.3;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = u * 0.028;
      ctx.beginPath();
      ctx.arc(ax, cy + u * 0.02, u * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Clock bells
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(ax - u * 0.2, cy - u * 0.2, u * 0.075, 0, Math.PI * 2);
      ctx.arc(ax + u * 0.2, cy - u * 0.2, u * 0.075, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#DC2626';
      ctx.font = `900 ${Math.round(u * 0.125)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('≤5m', ax, cy + u * 0.07);
      break;
    }

    case 'clock_33': {
      // Balanced scale: 3x/day  <->  1x/3d
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = u * 0.026;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - u * 0.5, cy + u * 0.06);
      ctx.lineTo(cx + u * 0.5, cy + u * 0.06);
      ctx.moveTo(cx, cy + u * 0.06);
      ctx.lineTo(cx, cy + u * 0.34);
      ctx.moveTo(cx - u * 0.16, cy + u * 0.34);
      ctx.lineTo(cx + u * 0.16, cy + u * 0.34);
      ctx.stroke();
      for (const [bx, label] of [[cx - u * 0.44, '3×/1d'], [cx + u * 0.44, '1×/3d']]) {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = u * 0.02;
        roundRectPath(ctx, bx - u * 0.24, cy - u * 0.24, u * 0.48, u * 0.28, u * 0.06);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#047857';
        ctx.font = `900 ${Math.round(u * 0.11)}px "Noto Sans TC", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(label, bx, cy - u * 0.06);
      }
      ctx.fillStyle = '#16A34A';
      ctx.font = `900 ${Math.round(u * 0.14)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('OK!', cx, cy - u * 0.08);
      break;
    }

    case 'viking': {
      // Museum spotlight beam
      const beam = ctx.createLinearGradient(cx, y, cx, y + h);
      beam.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
      beam.addColorStop(1, 'rgba(253, 224, 71, 0.02)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(cx - u * 0.18, y);
      ctx.lineTo(cx + u * 0.18, y);
      ctx.lineTo(cx + u * 0.62, y + h);
      ctx.lineTo(cx - u * 0.62, y + h);
      ctx.closePath();
      ctx.fill();
      // Museum pedestal & velvet pillow
      ctx.fillStyle = '#78716C';
      roundRectPath(ctx, cx - u * 0.44, cy + u * 0.18, u * 0.88, u * 0.24, u * 0.03);
      ctx.fill();
      ctx.fillStyle = '#B91C1C';
      ctx.beginPath();
      ctx.ellipse(cx, cy + u * 0.16, u * 0.38, u * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();
      // Giant 20cm ancient fossil log
      ctx.fillStyle = '#A16207';
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = u * 0.02;
      roundRectPath(ctx, cx - u * 0.34, cy - u * 0.04, u * 0.68, u * 0.18, u * 0.09);
      ctx.fill();
      ctx.stroke();
      // Glass dome
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = u * 0.018;
      ctx.beginPath();
      ctx.arc(cx, cy + u * 0.16, u * 0.44, Math.PI, 0);
      ctx.stroke();
      // Brass plaque
      ctx.fillStyle = '#FBBF24';
      ctx.font = `900 ${Math.round(u * 0.1)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('20 cm · 900 AD', cx, cy + u * 0.34);
      break;
    }

    case 'parrotfish': {
      // White sandy island bottom right
      ctx.fillStyle = '#FEF9C3';
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = u * 0.015;
      ctx.beginPath();
      ctx.ellipse(cx + u * 0.46, y + h * 0.92, u * 0.56, u * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Colorful parrotfish on left
      const fx = cx - u * 0.24;
      const fy = cy - u * 0.04;
      ctx.fillStyle = '#06B6D4';
      ctx.strokeStyle = '#0E7490';
      ctx.lineWidth = u * 0.02;
      ctx.beginPath();
      ctx.ellipse(fx, fy, u * 0.3, u * 0.19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tail
      ctx.fillStyle = '#F472B6';
      ctx.beginPath();
      ctx.moveTo(fx + u * 0.26, fy);
      ctx.lineTo(fx + u * 0.42, fy - u * 0.14);
      ctx.lineTo(fx + u * 0.42, fy + u * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Eye & beak
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(fx - u * 0.14, fy - u * 0.04, u * 0.048, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(fx - u * 0.15, fy - u * 0.04, u * 0.024, 0, Math.PI * 2);
      ctx.fill();
      // White sand trail!
      ctx.fillStyle = '#FFFFFF';
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.arc(fx + u * (0.44 + i * 0.04), fy + u * (0.04 + i * 0.022 + Math.sin(i * 2) * 0.03), u * 0.018, 0, Math.PI * 2);
        ctx.fill();
      }
      drawSparkle(ctx, cx + u * 0.56, cy + u * 0.12, u * 0.06, '#F59E0B');
      break;
    }

    case 'sloth': {
      // Tree trunk on left
      ctx.fillStyle = '#92400E';
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = u * 0.018;
      roundRectPath(ctx, cx - u * 0.54, y - u * 0.05, u * 0.22, h + u * 0.1, u * 0.04);
      ctx.fill();
      ctx.stroke();
      // Cute sloth clinging to trunk
      const sx = cx - u * 0.24;
      const sy = cy - u * 0.04;
      ctx.fillStyle = '#A8A29E';
      ctx.strokeStyle = '#44403C';
      ctx.beginPath();
      ctx.ellipse(sx, sy + u * 0.06, u * 0.19, u * 0.24, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Face mask
      ctx.fillStyle = '#F5F5F4';
      ctx.beginPath();
      ctx.arc(sx + u * 0.02, sy - u * 0.14, u * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#57534E';
      ctx.beginPath();
      ctx.ellipse(sx - u * 0.03, sy - u * 0.14, u * 0.04, u * 0.025, 0.2, 0, Math.PI * 2);
      ctx.ellipse(sx + u * 0.07, sy - u * 0.14, u * 0.04, u * 0.025, -0.2, 0, Math.PI * 2);
      ctx.fill();
      // -30% badge on right
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#16A34A';
      ctx.lineWidth = u * 0.022;
      roundRectPath(ctx, cx + u * 0.12, cy - u * 0.22, u * 0.54, u * 0.44, u * 0.09);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#15803D';
      ctx.font = `900 ${Math.round(u * 0.15)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('-30%', cx + u * 0.39, cy + u * 0.02);
      ctx.fillStyle = '#78716C';
      ctx.font = `800 ${Math.round(u * 0.085)}px "Noto Sans TC", sans-serif`;
      ctx.fillText('1× / WEEK', cx + u * 0.39, cy + u * 0.15);
      break;
    }

    case 'washlet': {
      drawMiniToilet(ctx, cx - u * 0.14, cy + u * 0.08, u * 0.62);
      // Warm sparkling water arc
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = u * 0.026;
      ctx.lineCap = 'round';
      ctx.setLineDash([u * 0.04, u * 0.03]);
      ctx.beginPath();
      ctx.moveTo(cx - u * 0.16, cy + u * 0.05);
      ctx.quadraticCurveTo(cx + u * 0.02, cy - u * 0.26, cx + u * 0.14, cy - u * 0.06);
      ctx.stroke();
      ctx.setLineDash([]);
      // Washlet side control panel
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = u * 0.016;
      roundRectPath(ctx, cx + u * 0.32, cy - u * 0.16, u * 0.3, u * 0.34, u * 0.05);
      ctx.fill();
      ctx.stroke();
      const btnCols = ['#F43F5E', '#38BDF8', '#EC4899', '#22C55E'];
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = btnCols[i];
        ctx.beginPath();
        ctx.arc(cx + u * (0.4 + (i % 2) * 0.14), cy - u * 0.05 + Math.floor(i / 2) * u * 0.13, u * 0.042, 0, Math.PI * 2);
        ctx.fill();
      }
      drawSparkle(ctx, cx + u * 0.05, cy - u * 0.26, u * 0.065, '#F472B6');
      break;
    }

    case 'gold_toilet': {
      // Shimmering 24K solid-gold toilet with crown & sparkles (Hong Kong!)
      ctx.save();
      ctx.translate(cx - u * 0.04, cy + u * 0.04);
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = u * 0.022;
      ctx.lineJoin = 'round';
      const goldG = ctx.createLinearGradient(-u * 0.3, -u * 0.3, u * 0.3, u * 0.3);
      goldG.addColorStop(0, '#FEF08A');
      goldG.addColorStop(0.5, '#FACC15');
      goldG.addColorStop(1, '#D97706');
      ctx.fillStyle = goldG;
      // Tank
      roundRectPath(ctx, -u * 0.36, -u * 0.36, u * 0.22, u * 0.42, u * 0.05);
      ctx.fill(); ctx.stroke();
      // Bowl
      ctx.beginPath();
      ctx.moveTo(-u * 0.16, u * 0.04);
      ctx.lineTo(u * 0.34, u * 0.04);
      ctx.quadraticCurveTo(u * 0.28, u * 0.28, u * 0.1, u * 0.3);
      ctx.lineTo(u * 0.16, u * 0.44);
      ctx.lineTo(-u * 0.22, u * 0.44);
      ctx.lineTo(-u * 0.16, u * 0.26);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Seat
      roundRectPath(ctx, -u * 0.18, -u * 0.02, u * 0.56, u * 0.08, u * 0.04);
      ctx.fill(); ctx.stroke();
      ctx.restore();
      // 24K HK ribbon badge
      ctx.fillStyle = '#92400E';
      roundRectPath(ctx, cx + u * 0.26, cy - u * 0.3, u * 0.48, u * 0.18, u * 0.09);
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.font = `900 ${Math.round(u * 0.09)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('24K · HK', cx + u * 0.5, cy - u * 0.21);
      drawSparkle(ctx, cx - u * 0.46, cy - u * 0.2, u * 0.075, '#FFFFFF');
      drawSparkle(ctx, cx + u * 0.44, cy + u * 0.12, u * 0.065, '#FFFFFF');
      drawSparkle(ctx, cx - u * 0.12, cy - u * 0.36, u * 0.055, '#F59E0B');
      break;
    }

    case 'castle': {
      // Medieval stone castle wall with overhanging garderobe turret & blue moat below
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(x, y + h * 0.78, w, h * 0.22);
      // Stone wall on left
      ctx.fillStyle = '#94A3B8';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = u * 0.018;
      ctx.fillRect(x, y + h * 0.08, w * 0.44, h * 0.74);
      ctx.strokeRect(x, y + h * 0.08, w * 0.44, h * 0.74);
      // Battlements
      for (let bx = x; bx + u * 0.12 <= x + w * 0.44 + 1; bx += u * 0.2) {
        ctx.fillRect(bx, y + h * 0.02, u * 0.12, h * 0.08);
        ctx.strokeRect(bx, y + h * 0.02, u * 0.12, h * 0.08);
      }
      // Overhanging garderobe box
      ctx.fillStyle = '#CBD5E1';
      roundRectPath(ctx, x + w * 0.42, cy - u * 0.24, u * 0.32, u * 0.32, u * 0.03);
      ctx.fill(); ctx.stroke();
      // Roof
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.4, cy - u * 0.24);
      ctx.lineTo(x + w * 0.42 + u * 0.16, cy - u * 0.38);
      ctx.lineTo(x + w * 0.42 + u * 0.34, cy - u * 0.24);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Dashed drop trail + cute poop splashing down
      ctx.strokeStyle = '#64748B';
      ctx.setLineDash([u * 0.03, u * 0.03]);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.42 + u * 0.16, cy + u * 0.1);
      ctx.lineTo(x + w * 0.42 + u * 0.16, y + h * 0.72);
      ctx.stroke();
      ctx.setLineDash([]);
      drawCutePoop(ctx, x + w * 0.42 + u * 0.16, cy + u * 0.26, u * 0.24);
      break;
    }

    case 'everest': {
      // Snowy Mount Everest peak + carry-out bag badge
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.08, y + h);
      ctx.lineTo(cx - u * 0.2, y + h * 0.14);
      ctx.lineTo(cx + u * 0.28, y + h);
      ctx.closePath();
      ctx.fill();
      // Snow cap
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(cx - u * 0.2, y + h * 0.14);
      ctx.lineTo(cx - u * 0.36, y + h * 0.46);
      ctx.lineTo(cx - u * 0.24, y + h * 0.4);
      ctx.lineTo(cx - u * 0.12, y + h * 0.48);
      ctx.lineTo(cx - u * 0.02, y + h * 0.44);
      ctx.closePath();
      ctx.fill();
      // Flag at summit
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = u * 0.018;
      ctx.beginPath();
      ctx.moveTo(cx - u * 0.2, y + h * 0.14);
      ctx.lineTo(cx - u * 0.2, y + h * 0.05);
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.moveTo(cx - u * 0.2, y + h * 0.05);
      ctx.lineTo(cx - u * 0.06, y + h * 0.09);
      ctx.lineTo(cx - u * 0.2, y + h * 0.12);
      ctx.fill();
      // Carry-out badge on right
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = u * 0.02;
      roundRectPath(ctx, cx + u * 0.14, cy - u * 0.22, u * 0.56, u * 0.46, u * 0.08);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0369A1';
      ctx.font = `900 ${Math.round(u * 0.105)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('8,848m', cx + u * 0.42, cy - u * 0.06);
      ctx.font = `${Math.round(u * 0.16)}px sans-serif`;
      ctx.fillText('🎒💩', cx + u * 0.42, cy + u * 0.14);
      break;
    }

    case 'poo_bus': {
      // Road
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(x, y + h * 0.76, w, h * 0.24);
      // Cute green eco Bio-Bus!
      const bx = cx - u * 0.54;
      const by = cy - u * 0.22;
      const bw = u * 1.08;
      const bh = u * 0.48;
      ctx.fillStyle = '#22C55E';
      ctx.strokeStyle = '#14532D';
      ctx.lineWidth = u * 0.02;
      roundRectPath(ctx, bx, by, bw, bh, u * 0.09);
      ctx.fill(); ctx.stroke();
      // Bus windows
      ctx.fillStyle = '#E0F2FE';
      for (let i = 0; i < 4; i++) {
        roundRectPath(ctx, bx + u * (0.08 + i * 0.24), by + u * 0.08, u * 0.19, u * 0.16, u * 0.03);
        ctx.fill(); ctx.stroke();
      }
      // Wheels
      ctx.fillStyle = '#1E293B';
      for (const wx of [bx + u * 0.24, bx + bw - u * 0.24]) {
        ctx.beginPath();
        ctx.arc(wx, by + bh, u * 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E2E8F0';
        ctx.beginPath();
        ctx.arc(wx, by + bh, u * 0.045, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1E293B';
      }
      // Label on bus side
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(u * 0.095)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('BIO-BUS · 300km', cx, by + u * 0.36);
      drawCutePoop(ctx, cx + u * 0.58, cy - u * 0.22, u * 0.26);
      break;
    }

    case 'seawater_hk': {
      // Sparkling blue harbour waves + HK skyline silhouettes + toilet!
      ctx.fillStyle = '#0284C7';
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.68);
      for (let wx = x; wx <= x + w + 40; wx += u * 0.26) {
        ctx.quadraticCurveTo(wx + u * 0.13, y + h * 0.6, wx + u * 0.26, y + h * 0.68);
      }
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();
      // Skyline blocks on left
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      const towers = [[0.08, 0.26, 0.14], [0.22, 0.18, 0.13], [0.35, 0.32, 0.12]];
      for (const [tx, ty, tw] of towers) {
        roundRectPath(ctx, x + w * tx, y + h * ty, w * tw, h * (0.68 - ty), 4);
        ctx.fill();
      }
      drawMiniToilet(ctx, cx + u * 0.16, cy + u * 0.04, u * 0.58);
      // HK 1958 badge
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = u * 0.02;
      roundRectPath(ctx, x + u * 0.1, y + u * 0.1, u * 0.56, u * 0.2, u * 0.1);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0369A1';
      ctx.font = `900 ${Math.round(u * 0.095)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🌊 HK 1958', x + u * 0.38, y + u * 0.2);
      break;
    }

    case 'submarine': {
      // Deep sea bubbles
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
      ctx.lineWidth = u * 0.014;
      for (const [bx, by, br] of [[0.18, 0.25, 0.035], [0.82, 0.3, 0.04], [0.75, 0.72, 0.03], [0.25, 0.78, 0.025]]) {
        ctx.beginPath();
        ctx.arc(x + w * bx, y + h * by, u * br, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Submarine hull
      ctx.fillStyle = '#64748B';
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = u * 0.022;
      ctx.beginPath();
      ctx.ellipse(cx, cy + u * 0.08, u * 0.58, u * 0.22, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Conning tower & periscope
      roundRectPath(ctx, cx - u * 0.14, cy - u * 0.26, u * 0.28, u * 0.2, u * 0.05);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - u * 0.26);
      ctx.lineTo(cx, cy - u * 0.38);
      ctx.lineTo(cx + u * 0.08, cy - u * 0.38);
      ctx.stroke();
      // Portholes
      ctx.fillStyle = '#FEF08A';
      for (const ox of [-0.26, 0, 0.26]) {
        ctx.beginPath();
        ctx.arc(cx + u * ox, cy + u * 0.08, u * 0.065, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#F8FAFC';
      ctx.font = `900 ${Math.round(u * 0.095)}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('U-1206 · 1945', cx, cy + u * 0.39);
      break;
    }

    case 'moon_bags': {
      // Starfield
      ctx.fillStyle = '#FFFFFF';
      for (let i = 0; i < 24; i++) {
        ctx.globalAlpha = 0.4 + (i % 3) * 0.25;
        ctx.beginPath();
        ctx.arc(x + ((i * 83) % 100) / 100 * w, y + ((i * 47) % 100) / 100 * h * 0.65, u * 0.009, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Curved lunar surface with craters
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.ellipse(cx, y + h * 1.18, w * 0.72, h * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath();
      ctx.ellipse(cx - u * 0.48, y + h * 0.84, u * 0.14, u * 0.05, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + u * 0.5, y + h * 0.88, u * 0.12, u * 0.045, 0, 0, Math.PI * 2);
      ctx.fill();
      // White lunar bag + "96 BAGS" badge
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = u * 0.02;
      roundRectPath(ctx, cx - u * 0.24, cy - u * 0.14, u * 0.48, u * 0.42, u * 0.08);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.font = `900 ${Math.round(u * 0.13)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('96', cx, cy + u * 0.05);
      ctx.font = `800 ${Math.round(u * 0.075)}px sans-serif`;
      ctx.fillStyle = '#475569';
      ctx.fillText('APOLLO BAGS', cx, cy + u * 0.18);
      drawSparkle(ctx, cx + u * 0.36, cy - u * 0.24, u * 0.06, '#FDE047');
      break;
    }

    case 'brain_gut': {
      // Glowing brain <-> gut connection line!
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = u * 0.032;
      ctx.setLineDash([u * 0.04, u * 0.035]);
      ctx.beginPath();
      ctx.moveTo(cx - u * 0.24, cy);
      ctx.lineTo(cx + u * 0.24, cy);
      ctx.stroke();
      ctx.setLineDash([]);
      // Left circle: Brain
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = u * 0.022;
      ctx.beginPath();
      ctx.arc(cx - u * 0.42, cy, u * 0.26, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.font = `${Math.round(u * 0.26)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🧠', cx - u * 0.42, cy + u * 0.02);
      // Right circle: Cute Gut Poop
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#8B5CF6';
      ctx.beginPath();
      ctx.arc(cx + u * 0.42, cy, u * 0.26, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      drawCutePoop(ctx, cx + u * 0.42, cy + u * 0.01, u * 0.32);
      // Signal lightning in center
      ctx.fillStyle = '#7C3AED';
      ctx.font = `900 ${Math.round(u * 0.12)}px sans-serif`;
      ctx.fillText('⚡100M⚡', cx, cy - u * 0.16);
      break;
    }

    case 'chili_fire': {
      // Fiery ring + chili + cute sweating spicy poop!
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.arc(cx, cy + u * 0.04, u * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.arc(cx, cy + u * 0.04, u * 0.28, 0, Math.PI * 2);
      ctx.fill();
      drawCutePoop(ctx, cx, cy + u * 0.04, u * 0.42, { color: '#DC2626', highlight: '#F87171', stroke: '#7F1D1D' });
      ctx.font = `${Math.round(u * 0.2)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🌶️', cx - u * 0.54, cy - u * 0.06);
      ctx.fillText('🔥', cx + u * 0.54, cy - u * 0.06);
      ctx.fillStyle = '#B91C1C';
      ctx.font = `900 ${Math.round(u * 0.09)}px monospace`;
      ctx.fillText('TRPV1', cx, cy - u * 0.35);
      break;
    }

    case 'diorama': {
      // Rich layered editorial diorama card using item.art metadata
      const a = item.art || {};
      const accent = a.accent || '#D97706';
      const dark = Boolean(a.dark);

      if (dark) {
        // Starry sparkles for night/space/deep scenes
        ctx.fillStyle = '#FFFFFF';
        for (let i = 0; i < 18; i++) {
          ctx.globalAlpha = 0.25 + (i % 4) * 0.18;
          ctx.beginPath();
          ctx.arc(x + ((i * 71 + 13) % 100) / 100 * w, y + ((i * 43 + 9) % 100) / 100 * h, u * 0.008, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      if (a.motif === 'wave') {
        ctx.fillStyle = 'rgba(2, 132, 199, 0.16)';
        ctx.beginPath();
        ctx.moveTo(x, y + h * 0.74);
        ctx.quadraticCurveTo(cx - w * 0.25, y + h * 0.62, cx, y + h * 0.74);
        ctx.quadraticCurveTo(cx + w * 0.25, y + h * 0.86, x + w, y + h * 0.72);
        ctx.lineTo(x + w, y + h);
        ctx.lineTo(x, y + h);
        ctx.closePath();
        ctx.fill();
      }

      // Soft central stage card
      ctx.fillStyle = dark ? 'rgba(255,255,255,0.11)' : 'rgba(255,255,255,0.78)';
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.06)';
      ctx.lineWidth = u * 0.015;
      roundRectPath(ctx, cx - u * 0.68, cy - u * 0.32, u * 1.36, u * 0.64, u * 0.12);
      ctx.fill();
      ctx.stroke();

      // Main Hero Medallion (left)
      const lx = cx - u * 0.32;
      const rx = cx + u * 0.32;
      ctx.fillStyle = dark ? 'rgba(255,255,255,0.16)' : '#FFFFFF';
      ctx.strokeStyle = accent;
      ctx.lineWidth = u * 0.022;
      ctx.beginPath();
      ctx.arc(lx, cy - u * 0.02, u * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `${Math.round(u * 0.24)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.fillText(a.icon || '💡', lx, cy);

      // Right Hero Medallion (either custom cute poop motif or second icon)
      ctx.fillStyle = dark ? 'rgba(255,255,255,0.16)' : '#FFFFFF';
      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.arc(rx, cy - u * 0.02, u * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (a.motif === 'poop') {
        drawCutePoop(ctx, rx, cy - u * 0.01, u * 0.29);
      } else if (a.motif === 'poop_green') {
        drawCutePoop(ctx, rx, cy - u * 0.01, u * 0.29, { color: '#16A34A', highlight: '#86EFAC', stroke: '#14532D' });
      } else {
        ctx.fillText(a.icon2 || '✨', rx, cy);
      }

      // Connector dots between medallions
      ctx.fillStyle = accent;
      for (const dx of [-0.05, 0, 0.05]) {
        ctx.beginPath();
        ctx.arc(cx + u * dx, cy - u * 0.02, u * 0.016, 0, Math.PI * 2);
        ctx.fill();
      }

      // Highlight Pill Tag along bottom center
      if (a.tag) {
        ctx.font = `900 ${Math.round(u * 0.095)}px "Noto Sans TC", "Noto Sans", sans-serif`;
        const tagW = Math.min(u * 1.1, Math.max(u * 0.56, ctx.measureText(a.tag).width + u * 0.2));
        const tagH = u * 0.16;
        ctx.fillStyle = accent;
        roundRectPath(ctx, cx - tagW / 2, cy + u * 0.24, tagW, tagH, tagH / 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(a.tag, cx, cy + u * 0.24 + tagH / 2 + 1);
      }

      drawSparkle(ctx, cx - u * 0.62, cy - u * 0.26, u * 0.055, dark ? '#FDE047' : accent);
      drawSparkle(ctx, cx + u * 0.62, cy + u * 0.22, u * 0.05, dark ? '#38BDF8' : '#F59E0B');
      break;
    }

    case 'world_day':
    default: {
      // Happy Earth globe + NOV 19 badge
      const gx = cx - u * 0.22;
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = u * 0.022;
      ctx.beginPath();
      ctx.arc(gx, cy + u * 0.02, u * 0.31, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.ellipse(gx - u * 0.1, cy - u * 0.08, u * 0.13, u * 0.08, 0.3, 0, Math.PI * 2);
      ctx.ellipse(gx + u * 0.1, cy + u * 0.1, u * 0.12, u * 0.09, -0.4, 0, Math.PI * 2);
      ctx.fill();
      // Calendar tile NOV 19
      const kx = cx + u * 0.22;
      const ky = cy - u * 0.24;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = u * 0.02;
      roundRectPath(ctx, kx, ky, u * 0.44, u * 0.48, u * 0.06);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0284C7';
      roundRectPath(ctx, kx, ky, u * 0.44, u * 0.16, u * 0.05);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(u * 0.09)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('NOV', kx + u * 0.22, ky + u * 0.115);
      ctx.fillStyle = '#0F172A';
      ctx.font = `900 ${Math.round(u * 0.2)}px sans-serif`;
      ctx.fillText('19', kx + u * 0.22, ky + u * 0.38);
      drawSparkle(ctx, gx + u * 0.26, cy - u * 0.24, u * 0.06, '#F59E0B');
      break;
    }
  }

  // Subtle glossy inner frame border
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  ctx.lineWidth = Math.max(2, u * 0.012);
  roundRectPath(ctx, x + 1, y + 1, w - 2, h - 2, Math.round(h * 0.07));
  ctx.stroke();
  ctx.restore();
}

// ---- Canvas Text Wrapping (CJK + Latin friendly) ----

function wrapCanvasText(ctx, text, maxWidth, maxLines) {
  const str = String(text || '').trim();
  if (!str) return [];
  const isLatinSpacey = /[A-Za-z]{4,}/.test(str) && str.includes(' ');
  const tokens = isLatinSpacey ? str.split(/(\s+)/) : Array.from(str);
  const lines = [];
  let current = '';

  for (const tok of tokens) {
    const candidate = current + tok;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current.trim()) lines.push(current.trim());
      current = tok.trimStart();
      if (maxLines && lines.length >= maxLines - 1) {
        // Fit remaining onto last line cleanly
        continue;
      }
    }
  }
  if (current.trim()) lines.push(current.trim());
  if (maxLines && lines.length > maxLines) {
    const trimmed = lines.slice(0, maxLines);
    let last = trimmed[maxLines - 1];
    while (last.length > 2 && ctx.measureText(last + '…').width > maxWidth) {
      last = last.slice(0, -1);
    }
    trimmed[maxLines - 1] = last + '…';
    return trimmed;
  }
  return lines;
}

// ---- Build Banner Preview (for Modal) & Full 1080x1080 Share Card ----

function buildArtBannerDataUrl(item, width = 760, height = 380) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawTriviaScene(ctx, 0, 0, width, height, item);
  return canvas.toDataURL('image/png');
}

function buildShareCardCanvas(item) {
  const S = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  const u = ui();
  const loc = locKey();
  const content = item[loc] || item['zh-HK'];
  const catStyle = u.cats[item.cat] || u.cats.science;
  const fontFamily = loc === 'en'
    ? '"Noto Sans", system-ui, -apple-system, "Noto Sans TC", sans-serif'
    : loc === 'ja'
      ? '"Noto Sans JP", "Noto Sans", system-ui, -apple-system, sans-serif'
      : '"Noto Sans TC", "Noto Sans", system-ui, -apple-system, sans-serif';

  // Ceci Varsity Mint porcelain backdrop
  const bg = ctx.createLinearGradient(0, 0, S, S);
  bg.addColorStop(0, '#F1FAF7');
  bg.addColorStop(1, '#DDF0EA');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  // Subtle mint & star-gold accents in corners
  ctx.fillStyle = 'rgba(59, 180, 164, 0.09)';
  ctx.beginPath();
  ctx.arc(90, 90, 170, 0, Math.PI * 2);
  ctx.arc(S - 80, S - 90, 210, 0, Math.PI * 2);
  ctx.fill();

  // Outer card frame
  const pad = 42;
  ctx.save();
  ctx.shadowColor = 'rgba(26, 51, 48, 0.10)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, pad, pad, S - pad * 2, S - pad * 2, 42);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#C2E3DA';
  ctx.lineWidth = 3;
  roundRectPath(ctx, pad, pad, S - pad * 2, S - pad * 2, 42);
  ctx.stroke();

  const innerX = pad + 44;
  const innerW = S - innerX * 2;

  // Top Header Strip: Badge + Category Pill + Issue #
  const topY = pad + 38;
  ctx.fillStyle = '#FFF7D6';
  roundRectPath(ctx, innerX, topY, 270, 52, 26);
  ctx.fill();
  ctx.fillStyle = '#8C5332';
  ctx.font = `900 26px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`💡 ${u.cardHeaderTag}`, innerX + 135, topY + 27);

  // Category Pill
  ctx.font = `800 25px ${fontFamily}`;
  const catW = Math.min(320, Math.max(190, ctx.measureText(catStyle.label).width + 44));
  ctx.fillStyle = catStyle.bg;
  roundRectPath(ctx, innerX + 286, topY, catW, 52, 26);
  ctx.fill();
  ctx.fillStyle = catStyle.fg;
  ctx.fillText(catStyle.label, innerX + 286 + catW / 2, topY + 27);

  // Fact number on right
  ctx.fillStyle = '#52706C';
  ctx.font = `900 26px ${fontFamily}`;
  ctx.textAlign = 'right';
  ctx.fillText(`#${String(item.num).padStart(2, '0')} / ${TRIVIA_BANK.length}`, innerX + innerW, topY + 27);

  // Hero Custom Illustration Box
  const artY = topY + 76;
  const artH = 384;
  drawTriviaScene(ctx, innerX, artY, innerW, artH, item);

  // Headline
  let curY = artY + artH + 46;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#1A3330';
  const titleFontSize = loc === 'en' ? 38 : 42;
  ctx.font = `900 ${titleFontSize}px ${fontFamily}`;
  const titleLines = wrapCanvasText(ctx, content.title, innerW, 2);
  const titleLineH = Math.round(titleFontSize * 1.32);
  for (const line of titleLines) {
    ctx.fillText(line, innerX, curY);
    curY += titleLineH;
  }

  // Divider accent bar
  curY += 12;
  ctx.fillStyle = catStyle.accent;
  roundRectPath(ctx, innerX, curY, 84, 7, 4);
  ctx.fill();
  curY += 24;

  // Body Text
  ctx.fillStyle = '#365853';
  const bodyFontSize = loc === 'en' ? 28 : 30;
  ctx.font = `600 ${bodyFontSize}px ${fontFamily}`;
  const bodyLines = wrapCanvasText(ctx, content.body, innerW, 4);
  const bodyLineH = Math.round(bodyFontSize * 1.48);
  for (const line of bodyLines) {
    ctx.fillText(line, innerX, curY);
    curY += bodyLineH;
  }

  // Bottom Branding & Call-To-Action Strip
  const footH = 122;
  const footY = S - pad - footH - 22;
  ctx.fillStyle = '#EFF9F6';
  ctx.strokeStyle = '#C2E3DA';
  ctx.lineWidth = 2.5;
  roundRectPath(ctx, innerX, footY, innerW, footH, 26);
  ctx.fill();
  ctx.stroke();

  // Mascot Icon
  const iconSz = 82;
  const iconX = innerX + 20;
  const iconY = footY + (footH - iconSz) / 2;
  if (mascotReady && mascotImg) {
    ctx.save();
    roundRectPath(ctx, iconX, iconY, iconSz, iconSz, 18);
    ctx.clip();
    ctx.drawImage(mascotImg, iconX, iconY, iconSz, iconSz);
    ctx.restore();
  } else {
    ctx.fillStyle = '#FFF7D6';
    roundRectPath(ctx, iconX, iconY, iconSz, iconSz, 18);
    ctx.fill();
    drawCutePoop(ctx, iconX + iconSz / 2, iconY + iconSz / 2 + 4, iconSz * 0.72);
  }

  // Brand + Invite + URL
  const textX = iconX + iconSz + 22;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1A3330';
  ctx.font = `900 30px ${fontFamily}`;
  ctx.fillText(u.cardBrand, textX, footY + 18);

  ctx.fillStyle = '#52706C';
  ctx.font = `700 22px ${fontFamily}`;
  ctx.fillText(u.cardSub, textX, footY + 56);

  ctx.fillStyle = '#21897D';
  ctx.font = `800 22px ${fontFamily}`;
  ctx.fillText(u.cardFooterUrl, textX, footY + 86);

  return canvas;
}

function canvasToPngFileSync(canvas, fileName) {
  const dataUrl = canvas.toDataURL('image/png');
  const b64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { file: new File([bytes], fileName, { type: 'image/png' }), dataUrl };
}

// ---- Controller ----

class TriviaController {
  constructor() {
    this.currentItem = null;
    this.cachedFile = null;
    this.cachedPreviewUrl = null;
    this.cachedKey = null;
    this.probeFile = null;

    this.modal = document.getElementById('trivia-modal');
    if (!this.modal) return;

    this.elBadge = document.getElementById('trivia-badge');
    this.elCat = document.getElementById('trivia-cat-pill');
    this.elNextBtn = document.getElementById('trivia-next-btn');
    this.elXBtn = document.getElementById('trivia-x-btn');
    this.elArtImg = document.getElementById('trivia-art-img');
    this.elTitle = document.getElementById('trivia-title');
    this.elBody = document.getElementById('trivia-body');
    this.elShareBtn = document.getElementById('trivia-share-btn');
    this.elCloseBtn = document.getElementById('trivia-close-btn');
    this.elStatus = document.getElementById('trivia-share-status');
    this.elAlt = document.getElementById('trivia-share-alt');

    preloadMascot(() => {
      // Refresh cached share card once mascot icon finishes decoding
      if (this.currentItem) {
        this.cachedKey = null;
        this.prepareShareAsset();
      }
    });

    this.bindEvents();
    onLocaleChange(() => {
      if (this.currentItem && !this.modal.classList.contains('hidden')) {
        this.renderCurrent();
      }
    });

    // Show standalone trivia modal on normal opens when Daily Review TV is not airing
    // (when TV airs, trivia plays inside the TV as an ad break right before sign-off!)
    if (!isBlockedAutoOpenContext() && !willDailyReviewRun()) {
      // Wait for Beta confirmation gate (if shown) and let initial locale & layout settle cleanly
      const waitGate = window.__wpBetaGateReady || Promise.resolve();
      waitGate.then(() => {
        setTimeout(() => this.open(), 40);
      });
    }
  }

  bindEvents() {
    const closeHandler = () => this.close();
    if (this.elCloseBtn) this.elCloseBtn.addEventListener('click', closeHandler);
    if (this.elXBtn) this.elXBtn.addEventListener('click', closeHandler);
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) this.close();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.modal.classList.contains('hidden')) {
        this.close();
      }
    });

    if (this.elNextBtn) {
      this.elNextBtn.addEventListener('click', () => this.next());
    }
    if (this.elShareBtn) {
      this.elShareBtn.addEventListener('click', () => this.shareCurrent());
    }
  }

  open(specificItem = null) {
    if (!this.modal) return;
    this.currentItem = specificItem || pickNextTrivia(this.currentItem ? this.currentItem.id : null);
    this.renderCurrent();
    this.modal.classList.remove('hidden');
  }

  close() {
    if (!this.modal) return;
    this.modal.classList.add('hidden');
    this.hideAlt();
    this.hideStatus();
  }

  next() {
    this.currentItem = pickNextTrivia(this.currentItem ? this.currentItem.id : null);
    this.renderCurrent();
  }

  renderCurrent() {
    if (!this.currentItem) return;
    const u = ui();
    const loc = locKey();
    const content = this.currentItem[loc] || this.currentItem['zh-HK'];
    const catStyle = u.cats[this.currentItem.cat] || u.cats.science;

    this.modal.setAttribute('aria-label', u.modalAria);
    if (this.elBadge) this.elBadge.textContent = `${u.badge} #${String(this.currentItem.num).padStart(2, '0')}/${TRIVIA_BANK.length}`;
    if (this.elCat) {
      this.elCat.textContent = catStyle.label;
      this.elCat.style.background = catStyle.bg;
      this.elCat.style.color = catStyle.fg;
    }
    if (this.elNextBtn) {
      this.elNextBtn.textContent = u.nextBtn;
      this.elNextBtn.title = u.nextTitle;
    }
    if (this.elXBtn) this.elXBtn.setAttribute('aria-label', u.closeAria);
    if (this.elTitle) this.elTitle.textContent = content.title;
    if (this.elBody) this.elBody.textContent = content.body;
    if (this.elShareBtn) this.elShareBtn.textContent = u.shareBtn;
    if (this.elCloseBtn) this.elCloseBtn.textContent = u.closeBtn;

    if (this.elArtImg) {
      this.elArtImg.alt = `${u.artAlt}: ${content.title}`;
      this.elArtImg.src = buildArtBannerDataUrl(this.currentItem);
    }

    this.hideAlt();
    this.hideStatus();

    // Pre-build 1080x1080 PNG ahead of tap so navigator.share keeps click activation
    this.cachedKey = null;
    setTimeout(() => this.prepareShareAsset(), 30);
  }

  buildShareText() {
    if (!this.currentItem) return '';
    const u = ui();
    const loc = locKey();
    const content = this.currentItem[loc] || this.currentItem['zh-HK'];
    return `${u.sharePrefix}${content.title}\n${content.body}\n\n${u.shareInvite}\n${getGameShareUrl()}`;
  }

  prepareShareAsset() {
    if (!this.currentItem) return null;
    const key = `${this.currentItem.id}|${locKey()}|${mascotReady ? 'm1' : 'm0'}`;
    if (this.cachedFile && this.cachedKey === key) {
      return { file: this.cachedFile, previewUrl: this.cachedPreviewUrl };
    }
    try {
      const canvas = buildShareCardCanvas(this.currentItem);
      const fileName = `well-poop-trivia-${this.currentItem.id}.png`;
      const { file, dataUrl } = canvasToPngFileSync(canvas, fileName);
      this.cachedFile = file;
      this.cachedPreviewUrl = dataUrl;
      this.cachedKey = key;
      return { file, previewUrl: dataUrl };
    } catch (_) {
      return null;
    }
  }

  canShareImageFiles() {
    try {
      if (typeof navigator.share !== 'function') return false;
      if (typeof navigator.canShare !== 'function') return false;
      if (!this.probeFile) {
        this.probeFile = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], 'trivia.png', { type: 'image/png' });
      }
      return Boolean(navigator.canShare({ files: [this.probeFile] }));
    } catch (_) {
      return false;
    }
  }

  canCopyImageToClipboard() {
    try {
      return Boolean(
        navigator.clipboard && typeof navigator.clipboard.write === 'function' &&
        typeof window.ClipboardItem === 'function' && window.isSecureContext !== false
      );
    } catch (_) {
      return false;
    }
  }

  async copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  }

  showStatus(msg) {
    if (!this.elStatus) return;
    this.elStatus.textContent = msg;
    this.elStatus.classList.remove('hidden');
  }

  hideStatus() {
    if (!this.elStatus) return;
    this.elStatus.classList.add('hidden');
    this.elStatus.textContent = '';
  }

  hideAlt() {
    if (!this.elAlt) return;
    this.elAlt.classList.add('hidden');
    this.elAlt.textContent = '';
  }

  shareCurrent() {
    if (!this.currentItem) return;
    const u = ui();
    const shareText = this.buildShareText();
    this.hideAlt();
    this.hideStatus();

    const asset = this.prepareShareAsset();
    const file = asset ? asset.file : null;
    const previewUrl = asset ? asset.previewUrl : null;

    // Synchronous call to navigator.share() inside the click gesture
    if (file && this.canShareImageFiles()) {
      let withText = false;
      try {
        withText = Boolean(shareText) && navigator.canShare({ files: [file], text: shareText });
      } catch (_) {
        withText = false;
      }
      const payload = withText
        ? { files: [file], title: u.shareTitle, text: shareText }
        : { files: [file], title: u.shareTitle };
      let sharePromise;
      try {
        sharePromise = navigator.share(payload);
      } catch (err) {
        sharePromise = Promise.reject(err);
      }
      sharePromise.then(() => {
        if (withText) {
          this.showStatus(u.sharedBoth);
        } else {
          this.showStatus(u.sharedImgOnly);
          this.copyText(shareText).then((copied) => {
            if (copied) this.showStatus(u.sharedImgCopied);
          });
        }
      }).catch((err) => {
        if (err && err.name === 'AbortError') return;
        this.showAlt({ file, previewUrl, shareText, failed: true });
      });
      return;
    }

    // Fallback panel (desktop or browsers without file-share support)
    this.showAlt({ file, previewUrl, shareText, failed: false });
  }

  showAlt({ file, previewUrl, shareText, failed }) {
    if (!this.elAlt) return;
    const u = ui();
    const coarse = (() => { try { return window.matchMedia('(pointer: coarse)').matches; } catch (_) { return false; } })();
    const canCopyImg = Boolean(file) && this.canCopyImageToClipboard();
    const canTextShare = typeof navigator.share === 'function';

    this.elAlt.textContent = '';

    if (previewUrl) {
      const img = document.createElement('img');
      img.className = 'trivia-alt-preview';
      img.src = previewUrl;
      img.alt = u.shareTitle;
      this.elAlt.appendChild(img);
    }

    const p = document.createElement('p');
    p.className = 'share-alt-text';
    p.textContent = failed ? u.altIntroFailed : u.altIntroDesktop;
    this.elAlt.appendChild(p);

    const actions = document.createElement('div');
    actions.className = 'share-alt-actions';
    const mkBtn = (label, cls, fn) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'share-alt-btn' + (cls ? ' ' + cls : '');
      b.textContent = label;
      b.addEventListener('click', fn);
      actions.appendChild(b);
      return b;
    };

    mkBtn(u.altBtnCopyText, 'share-alt-primary', async () => {
      const ok = await this.copyText(shareText);
      this.showStatus(ok ? u.copiedText : u.copyFailed);
    });

    if (canCopyImg) {
      mkBtn(u.altBtnCopyImg, '', async () => {
        try {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': Promise.resolve(file) })]);
          this.showStatus(u.copiedImg);
        } catch (_) {
          this.showStatus(u.copyFailed);
        }
      });
    }

    if (canTextShare) {
      mkBtn(u.altBtnShareText, '', async () => {
        try {
          await navigator.share({ title: u.shareTitle, text: shareText });
          this.showStatus(u.sharedBoth);
        } catch (err) {
          if (err && err.name === 'AbortError') return;
          const ok = await this.copyText(shareText);
          this.showStatus(ok ? u.copiedText : u.copyFailed);
        }
      });
    }

    if (file) {
      mkBtn(u.altBtnSaveImg, 'share-alt-minor', () => {
        try {
          const url = URL.createObjectURL(file);
          const a = document.createElement('a');
          a.href = url;
          a.download = file.name || 'well-poop-trivia.png';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          this.showStatus(u.savedImg);
        } catch (_) {}
      });
    }

    this.elAlt.appendChild(actions);

    const hint = document.createElement('p');
    hint.className = 'trivia-alt-hint';
    hint.textContent = coarse ? u.altHintTouch : u.altHintMouse;
    this.elAlt.appendChild(hint);

    this.elAlt.classList.remove('hidden');
    try { this.elAlt.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (_) {}
  }
}

// ---- TV Commercial Break Exports (for daily-review.js) ----

let _tvShareCache = { key: null, file: null, dataUrl: null };
let _tvProbeFile = null;

export function pickTriviaForTv() {
  try {
    const q = new URLSearchParams(window.location.search || '');
    const forcedNum = Number(q.get('tvTrivia'));
    if (Number.isInteger(forcedNum) && forcedNum >= 1 && forcedNum <= TRIVIA_BANK.length) {
      const exact = TRIVIA_BANK.find((item) => item.num === forcedNum);
      if (exact) return exact;
    }
  } catch (_) {}
  return pickNextTrivia(null);
}

export function getTriviaTvData(item) {
  if (!item) return null;
  const u = ui();
  const loc = locKey();
  const content = item[loc] || item['zh-HK'];
  const catStyle = u.cats[item.cat] || u.cats.science;
  // Pre-build 1080x1080 share PNG ahead of tap so navigator.share() keeps click activation
  setTimeout(() => {
    try { prepareTvShareAsset(item); } catch (_) {}
  }, 30);
  return {
    num: item.num,
    total: TRIVIA_BANK.length,
    numLabel: `#${String(item.num).padStart(2, '0')}/${TRIVIA_BANK.length}`,
    cmBadge: u.cmBadge,
    badge: u.badge,
    catLabel: catStyle.label,
    catBg: catStyle.bg,
    catFg: catStyle.fg,
    catAccent: catStyle.accent,
    title: content.title,
    body: content.body,
    artUrl: buildArtBannerDataUrl(item, 920, 310),
    shareBtn: u.cmShareBtn,
    saveBtn: u.cmSaveBtn,
    hint: u.cmHint,
  };
}

function buildItemShareText(item) {
  if (!item) return '';
  const u = ui();
  const loc = locKey();
  const content = item[loc] || item['zh-HK'];
  return `${u.sharePrefix}${content.title}\n${content.body}\n\n${u.shareInvite}\n${getGameShareUrl()}`;
}

function prepareTvShareAsset(item) {
  if (!item) return null;
  const key = `${item.id}|${locKey()}|${mascotReady ? 'm1' : 'm0'}`;
  if (_tvShareCache.file && _tvShareCache.key === key) return _tvShareCache;
  try {
    const canvas = buildShareCardCanvas(item);
    const { file, dataUrl } = canvasToPngFileSync(canvas, `well-poop-trivia-${item.id}.png`);
    _tvShareCache = { key, file, dataUrl };
    return _tvShareCache;
  } catch (_) {
    return null;
  }
}

function copyTextFallback(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
    }
  } catch (_) {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return Promise.resolve(Boolean(ok));
  } catch (_) {
    return Promise.resolve(false);
  }
}

export function downloadTriviaPng(item) {
  const asset = prepareTvShareAsset(item);
  if (!asset || !asset.file) return false;
  try {
    const url = URL.createObjectURL(asset.file);
    const a = document.createElement('a');
    a.href = url;
    a.download = asset.file.name || 'well-poop-trivia.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  } catch (_) {
    return false;
  }
}

export function shareTriviaFromTv(item, { onStatus, onFallback } = {}) {
  if (!item) return;
  const u = ui();
  const shareText = buildItemShareText(item);
  const asset = prepareTvShareAsset(item);
  const file = asset ? asset.file : null;
  const report = (msg) => { try { if (typeof onStatus === 'function') onStatus(msg); } catch (_) {} };
  const fallback = () => {
    copyTextFallback(shareText).then((ok) => {
      report(ok ? u.cmCopied : u.copyFailed);
      try { if (typeof onFallback === 'function') onFallback(); } catch (_) {}
    });
  };

  let canFiles = false;
  try {
    if (file && typeof navigator.share === 'function' && typeof navigator.canShare === 'function') {
      if (!_tvProbeFile) {
        _tvProbeFile = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], 'trivia.png', { type: 'image/png' });
      }
      canFiles = Boolean(navigator.canShare({ files: [_tvProbeFile] }));
    }
  } catch (_) {
    canFiles = false;
  }

  if (canFiles && file) {
    let withText = false;
    try { withText = Boolean(shareText) && navigator.canShare({ files: [file], text: shareText }); } catch (_) { withText = false; }
    const payload = withText
      ? { files: [file], title: u.shareTitle, text: shareText }
      : { files: [file], title: u.shareTitle };
    let p;
    try { p = navigator.share(payload); } catch (err) { p = Promise.reject(err); }
    p.then(() => {
      if (withText) {
        report(u.sharedBoth);
      } else {
        report(u.sharedImgOnly);
        copyTextFallback(shareText).then((copied) => {
          if (copied) report(u.sharedImgCopied);
        });
      }
    }).catch((err) => {
      if (err && err.name === 'AbortError') return;
      fallback();
    });
    return;
  }

  fallback();
}

function initTrivia() {
  const ctrl = new TriviaController();
  window.WellPoopTrivia = {
    open: (item) => ctrl.open(item),
    close: () => ctrl.close(),
    next: () => ctrl.next(),
    getCurrent: () => ctrl.currentItem,
    getBank: () => TRIVIA_BANK,
    getShareText: () => ctrl.buildShareText(),
    buildPreviewCard: () => (ctrl.currentItem ? buildShareCardCanvas(ctrl.currentItem).toDataURL('image/png') : null),
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTrivia, { once: true });
} else {
  initTrivia();
}
