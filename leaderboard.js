import { t, tr, getLocale, onLocaleChange } from './i18n.js?v=20261223v1130b1';
/**
 * Well Poop (順暢大師) - 每日挑戰排行榜 (Daily Challenge Leaderboard)
 * Top 10 by score for each HKT day's daily challenge. One row per player per
 * day (best score kept). Rows live in Supabase `well_poop_daily_leaderboard`
 * (see supabase-setup.sql §7). Only the player's chosen display name and
 * score are public. All rendering uses textContent — names are user input.
 */

import { CLOUD_CONFIG } from './cloud-config.js';

const VOTER_ID_KEY = 'well_poop_poll_voter_id';
const AUTH_STORAGE_KEY = 'well_poop_supabase_auth';
const SAVE_KEY = 'well_poop_save_v1';
const AUTO_NAME_KEY = 'well_poop_auto_name_v1';

const RANDOM_NICK_BANKS = {
  'zh-HK': {
    adj: ['順暢', '零水花', '黃金', '極速', '深蹲', '佛系', '淡定', '偷懶', '帶薪', '絲滑', '秘技', '壓水', '清脆', '閃電'],
    noun: ['俠', '大師', '戰士', '高手', '神人', '達人', '勇士', '貓', '薯仔', '香蕉', '特工', '隊長'],
  },
  ja: {
    adj: ['快腸', '無水滴', '黄金', '爆速', '和式', '悟り', '余裕', 'サボり', '有給', '優雅', '伝説'],
    noun: ['職人', '番長', '侍', '猫', '達人', '王', '忍者', '隊長', '先生'],
  },
  en: {
    adj: ['Smooth', 'Golden', 'Turbo', 'Zen', 'Swift', 'Calm', 'Pro', 'Lucky', 'Hyper', 'Epic'],
    noun: ['Cat', 'Ninja', 'Boss', 'Hero', 'Ace', 'King', 'Star', 'Pro', 'Fox'],
  },
};

let sessionAutoName = null;
let sessionGuestKey = null;

function generateRandomNickname() {
  const loc = (() => { try { return getLocale(); } catch (_) { return 'zh-HK'; } })();
  const bank = RANDOM_NICK_BANKS[loc] || RANDOM_NICK_BANKS['zh-HK'];
  const a = bank.adj[Math.floor(Math.random() * bank.adj.length)];
  const n = bank.noun[Math.floor(Math.random() * bank.noun.length)];
  return `${a}${n}`.slice(0, 12);
}

function getAutoName() {
  try {
    const stored = (localStorage.getItem(AUTO_NAME_KEY) || '').trim().slice(0, 12);
    if (stored) return stored;
    const fresh = generateRandomNickname();
    localStorage.setItem(AUTO_NAME_KEY, fresh);
    return fresh;
  } catch (_) {
    if (!sessionAutoName) sessionAutoName = generateRandomNickname();
    return sessionAutoName;
  }
}

function hasCustomName() {
  try {
    const save = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    return (save.playerName || '').trim().length > 0;
  } catch (_) {
    return false;
  }
}

function hktTodayString(offsetDays = 0) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(Date.now() + offsetDays * 86400000));
  return parts;
}

async function sha256Hex(text) {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
  } catch (_) {
    return null;
  }
}

async function getPlayerKey() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const userId =
        parsed?.user?.id || parsed?.currentSession?.user?.id || parsed?.session?.user?.id || null;
      if (userId) {
        const hashed = await sha256Hex(`well-poop-poll:${userId}`);
        if (hashed) return `u:${hashed}`;
      }
    }
  } catch (_) {}
  try {
    let id = localStorage.getItem(VOTER_ID_KEY);
    if (!id) {
      id =
        typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `g-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(VOTER_ID_KEY, id);
    }
    return `g:${id}`;
  } catch (_) {
    if (!sessionGuestKey) {
      const id =
        typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
      sessionGuestKey = `g:${id}`;
    }
    return sessionGuestKey;
  }
}

function restHeaders(extra = {}) {
  return {
    apikey: CLOUD_CONFIG.supabaseAnonKey,
    Authorization: `Bearer ${CLOUD_CONFIG.supabaseAnonKey}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

function restBase() {
  return `${CLOUD_CONFIG.supabaseUrl}/rest/v1/well_poop_daily_leaderboard`;
}

function currentDisplayName() {
  try {
    const save = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    const name = (save.playerName || '').trim().slice(0, 12);
    if (name) return name;
  } catch (_) {}
  return getAutoName();
}

let myKeyCache = null;
async function myKey() {
  if (!myKeyCache) myKeyCache = await getPlayerKey();
  return myKeyCache;
}

let breakdownColAvailable = true;

const BREAKDOWN_NUM_KEYS = [
  'total', 'elapsedCs', 'parCs', 'savedCs', 'baseTimePts', 'speedBonusPts',
  'volRatio', 'volPts', 'outputGrams', 'targetGrams', 'splashHits', 'splashPts',
  'ripPts', 'techBonusPts', 'perfectDryBonus', 'eggBonusPts',
  'clogPenalty', 'clogPumpsDone', 'falseStartPenalty',
];

function compactBreakdown(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const out = {};
  for (const k of BREAKDOWN_NUM_KEYS) {
    const v = Number(raw[k]);
    if (Number.isFinite(v)) out[k] = v;
  }
  if (typeof raw.rank === 'string' && ['S+', 'S', 'A', 'B', 'C', 'D', 'F'].includes(raw.rank)) {
    out.rank = raw.rank;
  }
  if (raw.untimed) out.untimed = true;
  if (raw.isDryPit) out.isDryPit = true;
  if (raw.isDryLandingMode) out.isDryLandingMode = true;
  return Object.keys(out).length >= 3 ? out : null;
}

function isValidBreakdown(b) {
  return Boolean(b && typeof b === 'object' && (Number.isFinite(Number(b.baseTimePts)) || Number.isFinite(Number(b.volPts))));
}

function buildBreakdownRows(b) {
  const rows = [];
  const sign = (v) => (v < 0 ? String(v) : `+${v}`);
  const sec = (cs) => ((Number(cs) || 0) / 100).toFixed(2);
  rows.push([
    t('res.row.time'),
    sign(Number(b.baseTimePts) || 0),
    Number.isFinite(Number(b.elapsedCs)) ? `${sec(b.elapsedCs)}s` : '',
  ]);
  if (!b.untimed && Number(b.savedCs) > 0) {
    rows.push([t('res.row.speed'), sign(Number(b.speedBonusPts) || 0), '']);
  }
  rows.push([
    t('res.row.vol'),
    sign(Number(b.volPts) || 0),
    Number.isFinite(Number(b.volRatio)) ? `${Math.round(Number(b.volRatio) * 100)}%` : '',
  ]);
  const splashSub = Number(b.splashHits) > 0 ? t('lb.splashHitsShort', { n: Number(b.splashHits) }) : '';
  rows.push([t('res.row.splash'), sign(Number(b.splashPts) || 0), splashSub]);
  rows.push([t('res.row.rip'), sign(Number(b.ripPts) || 0), '']);
  if (Number(b.techBonusPts) > 0) rows.push([t('res.row.techBonus'), sign(Number(b.techBonusPts)), '']);
  if (Number(b.perfectDryBonus) > 0) rows.push([t('res.row.bonus'), sign(Number(b.perfectDryBonus)), '']);
  if (Number(b.eggBonusPts) > 0) rows.push([t('res.row.egg'), sign(Number(b.eggBonusPts)), '']);
  if (Number(b.clogPenalty) > 0) rows.push([t('res.row.clog'), `-${Number(b.clogPenalty)}`, '']);
  if (Number(b.falseStartPenalty) > 0) rows.push([t('res.row.false'), `-${Number(b.falseStartPenalty)}`, '']);
  return rows;
}

function buildDemoBreakdown(score, rank) {
  const total = Number(score) || 2400;
  const baseTimePts = 400;
  const volPts = 600;
  const splashPts = 600;
  const perfectDryBonus = 500;
  const ripPts = 210;
  const speedBonusPts = Math.max(0, total - (baseTimePts + volPts + splashPts + perfectDryBonus + ripPts));
  return {
    total,
    rank: rank || 'S',
    elapsedCs: Math.max(250, 1400 - speedBonusPts),
    savedCs: speedBonusPts,
    baseTimePts,
    speedBonusPts,
    volRatio: 1,
    volPts,
    splashHits: 0,
    splashPts,
    ripPts,
    perfectDryBonus,
  };
}

function isBreakdownDemoMode() {
  try { return new URLSearchParams(location.search).get('lbBreakdownDemo') === '1'; } catch (_) { return false; }
}

async function submitDaily({ day, score, rank, name, breakdown }) {
  try {
    const playerKey = await myKey();
    if (!playerKey || !day || !Number.isFinite(score)) return false;
    const finalName = (name || currentDisplayName()).trim().slice(0, 12) || getAutoName();
    const basePayload = {
      day,
      player_key: playerKey,
      name: finalName,
      score: Math.round(score),
      rank: ['S+', 'S', 'A', 'B', 'C', 'D', 'F'].includes(rank) ? rank : 'F',
    };
    const cleanBd = compactBreakdown(breakdown);
    const tryWithBd = Boolean(breakdownColAvailable && cleanBd);
    const bodyObj = tryWithBd ? { ...basePayload, breakdown: cleanBd } : basePayload;
    const post = (obj) => fetch(`${restBase()}?on_conflict=day,player_key`, {
      method: 'POST',
      headers: restHeaders({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
      body: JSON.stringify(obj),
      keepalive: true,
    });
    let res = await post(bodyObj);
    if (!res.ok && tryWithBd && (res.status === 400 || res.status === 404)) {
      breakdownColAvailable = false;
      res = await post(basePayload);
    }
    return res.ok;
  } catch (_) {
    return false;
  }
}

async function fetchTop(day) {
  // Load the whole day so a tie on the 10th rank can still include everyone
  // who shares that score. The board then keeps every row whose competition
  // rank is 10 or better, which can be more than 10 names.
  const selectCols = breakdownColAvailable
    ? 'name,score,rank,player_key,breakdown'
    : 'name,score,rank,player_key';
  let res = await fetch(
    `${restBase()}?select=${selectCols}&day=eq.${encodeURIComponent(day)}&order=score.desc,created_at.asc`,
    { headers: restHeaders() },
  );
  if (!res.ok && breakdownColAvailable && res.status === 400) {
    breakdownColAvailable = false;
    res = await fetch(
      `${restBase()}?select=name,score,rank,player_key&day=eq.${encodeURIComponent(day)}&order=score.desc,created_at.asc`,
      { headers: restHeaders() },
    );
  }
  if (!res.ok) throw new Error(`leaderboard fetch ${res.status}`);
  return topTiedRows(await res.json());
}

/** Same score shares the same place; the next different score skips ahead. */
function competitionPlace(rows, index) {
  const score = Number(rows[index].score);
  let place = index + 1;
  for (let i = index - 1; i >= 0; i -= 1) {
    if (Number(rows[i].score) !== score) break;
    place = i + 1;
  }
  return place;
}

function topTiedRows(rows) {
  const ranked = rows.map((row, i) => ({ ...row, place: competitionPlace(rows, i) }));
  return ranked.filter((row) => row.place <= 10);
}

async function fetchMyStanding(day) {
  const playerKey = await myKey();
  if (!playerKey) return null;
  const mineRes = await fetch(
    `${restBase()}?select=score,rank,name&day=eq.${encodeURIComponent(day)}&player_key=eq.${encodeURIComponent(playerKey)}&limit=1`,
    { headers: restHeaders() },
  );
  if (!mineRes.ok) return null;
  const mine = await mineRes.json();
  if (!mine.length) return null;
  const myScore = mine[0].score;
  const countRes = await fetch(
    `${restBase()}?select=player_key&day=eq.${encodeURIComponent(day)}&score=gt.${myScore}`,
    { headers: restHeaders({ Prefer: 'count=exact', Range: '0-0' }) },
  );
  const range = countRes.headers.get('content-range') || '';
  const total = Number(range.split('/')[1]);
  const ahead = Number.isFinite(total) ? total : 0;
  return { score: myScore, rank: mine[0].rank || 'F', name: mine[0].name || currentDisplayName(), position: ahead + 1 };
}

const MEDALS = ['🥇', '🥈', '🥉'];
let activeTab = 'today';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function renderBreakdownPanel(b, rowRank, rowScore) {
  const panel = el('div', 'lb-bd-panel hidden');
  for (const [label, pts, sub] of buildBreakdownRows(b)) {
    const r = el('div', 'lb-bd-row');
    r.appendChild(el('span', 'lb-bd-label', label + (sub ? ` · ${sub}` : '')));
    r.appendChild(el('span', `lb-bd-pts${String(pts).startsWith('-') ? ' neg' : ''}`, pts));
    panel.appendChild(r);
  }
  const totalRow = el('div', 'lb-bd-row lb-bd-total');
  const rankBadge = b.rank || rowRank || '';
  totalRow.appendChild(el('span', 'lb-bd-label', t('tv.breakdownTotal') + (rankBadge ? ` · ${rankBadge}` : '')));
  totalRow.appendChild(el('span', 'lb-bd-pts', Number(b.total ?? rowScore ?? 0).toLocaleString()));
  panel.appendChild(totalRow);
  return panel;
}

async function renderLeaderboard() {
  const body = document.getElementById('leaderboard-body');
  if (!body) return;
  body.textContent = '';
  const day = activeTab === 'today' ? hktTodayString(0) : hktTodayString(-1);

  const tabs = el('div', 'lb-tabs');
  for (const [key, labelKey] of [['today', 'lb.today'], ['yesterday', 'lb.yesterday']]) {
    const btn = el('button', `lb-tab${activeTab === key ? ' active' : ''}`, t(labelKey));
    btn.type = 'button';
    btn.addEventListener('click', () => {
      activeTab = key;
      renderLeaderboard();
    });
    tabs.appendChild(btn);
  }
  body.appendChild(tabs);
  body.appendChild(el('div', 'lb-day-label', t('lb.dayLine', { day })));

  const listWrap = el('div', 'lb-list');
  listWrap.appendChild(el('div', 'lb-loading', t('lb.loading')));
  body.appendChild(listWrap);

  try {
    const [rows, standing, key] = await Promise.all([
      fetchTop(day),
      fetchMyStanding(day).catch(() => null),
      myKey(),
    ]);
    listWrap.textContent = '';
    const demoBd = isBreakdownDemoMode();
    if (!rows.length) {
      listWrap.appendChild(
        el('div', 'lb-empty', activeTab === 'today' ? t('lb.emptyToday') : t('lb.emptyYesterday')),
      );
    } else {
      const enriched = rows.map((row) => ({
        ...row,
        _bd: isValidBreakdown(row.breakdown)
          ? row.breakdown
          : (demoBd ? buildDemoBreakdown(row.score, row.rank) : null),
      }));
      if (enriched.some((r) => r._bd)) {
        listWrap.appendChild(el('div', 'lb-bd-hint', t('lb.tapBreakdownHint')));
      }
      let openPanel = null;
      let openLine = null;
      enriched.forEach((row, i) => {
        const hasBd = Boolean(row._bd);
        const item = el('div', 'lb-item');
        const line = el(
          hasBd ? 'button' : 'div',
          `lb-row${row.player_key === key ? ' lb-row-me' : ''}${hasBd ? ' lb-row-expandable' : ''}`,
        );
        const place = Number(row.place) || i + 1;
        const displayName = row.name || tr('無名大師');
        if (hasBd) {
          line.type = 'button';
          line.setAttribute('aria-expanded', 'false');
          line.setAttribute('aria-label', t('lb.breakdownToggleAria', { name: displayName }));
        }
        line.appendChild(el('span', 'lb-pos', MEDALS[place - 1] || `${place}`));
        line.appendChild(el('span', 'lb-name', displayName));
        line.appendChild(el('span', 'lb-score', t('lb.scorePts', { score: Number(row.score).toLocaleString() })));
        if (hasBd) {
          line.appendChild(el('span', 'lb-chevron', '▾'));
        }
        item.appendChild(line);
        if (hasBd) {
          const panel = renderBreakdownPanel(row._bd, row.rank, row.score);
          item.appendChild(panel);
          line.addEventListener('click', () => {
            const willOpen = panel.classList.contains('hidden');
            if (openPanel && openPanel !== panel) {
              openPanel.classList.add('hidden');
              openLine?.classList.remove('is-open');
              openLine?.setAttribute('aria-expanded', 'false');
            }
            panel.classList.toggle('hidden', !willOpen);
            line.classList.toggle('is-open', willOpen);
            line.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
            openPanel = willOpen ? panel : null;
            openLine = willOpen ? line : null;
          });
        }
        listWrap.appendChild(item);
      });
    }
    if (standing) {
      body.appendChild(
        el(
          'div',
          'lb-my-standing',
          t('lb.myStanding', {
            score: standing.score.toLocaleString(),
            pos: standing.position,
          }),
        ),
      );
    } else if (activeTab === 'today') {
      body.appendChild(el('div', 'lb-my-standing', t('lb.notOnBoard')));
    }
    const usingAutoName = !hasCustomName();
    const activeName = currentDisplayName();
    const nameWrap = el('div', 'lb-name-editor');
    if (usingAutoName) {
      nameWrap.appendChild(el('div', 'lb-name-label', t('lb.renameHintNamed', { name: activeName })));
    }
    const input = el('input', 'lb-name-input');
    input.id = 'lb-name-input';
    input.type = 'text';
    input.maxLength = 12;
    input.placeholder = t('lb.namePlaceholder');
    input.value = usingAutoName ? '' : activeName;
    const saveBtn = el('button', 'lb-name-save', t('lb.saveName'));
    saveBtn.type = 'button';
    saveBtn.addEventListener('click', async () => {
      const name = input.value.trim().slice(0, 12);
      if (!name) return;
      window.dispatchEvent(new CustomEvent('wp-set-player-name', { detail: { name } }));
      saveBtn.textContent = t('lb.saved');
      const todayStanding = await fetchMyStanding(hktTodayString(0)).catch(() => null);
      if (todayStanding) {
        await submitDaily({ day: hktTodayString(0), score: todayStanding.score, rank: todayStanding.rank || 'F', name });
      }
      setTimeout(renderLeaderboard, 400);
    });
    nameWrap.appendChild(input);
    nameWrap.appendChild(saveBtn);
    if (usingAutoName) {
      body.insertBefore(nameWrap, listWrap);
    } else {
      body.appendChild(nameWrap);
    }
    if (focusNameOnOpen) {
      focusNameOnOpen = false;
      setTimeout(() => input.focus(), 60);
    }
  } catch (_) {
    listWrap.textContent = '';
    listWrap.appendChild(el('div', 'lb-empty', t('lb.loadFail')));
  }
}

let focusNameOnOpen = false;

function openLeaderboard(opts = {}) {
  const modal = document.getElementById('leaderboard-modal');
  if (!modal) return;
  activeTab = 'today';
  focusNameOnOpen = Boolean(opts.focusName);
  modal.classList.remove('hidden');
  renderLeaderboard();
}

function closeLeaderboard() {
  document.getElementById('leaderboard-modal')?.classList.add('hidden');
}

function initLeaderboard() {
  document.getElementById('open-leaderboard-btn')?.addEventListener('click', openLeaderboard);
  document.getElementById('close-leaderboard-btn')?.addEventListener('click', closeLeaderboard);
  document.getElementById('leaderboard-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'leaderboard-modal') closeLeaderboard();
  });
  window.__wpLeaderboard = {
    submitDaily,
    fetchMyStanding,
    open: openLeaderboard,
    todayKey: () => hktTodayString(0),
    getDisplayName: currentDisplayName,
    hasCustomName,
  };
  try {
    onLocaleChange(() => {
      const modal = document.getElementById('leaderboard-modal');
      if (modal && !modal.classList.contains('hidden')) renderLeaderboard();
    });
  } catch (_) {}
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLeaderboard);
} else {
  initLeaderboard();
}
