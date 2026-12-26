import { t, tr, getLocale, onLocaleChange, localizeLevel } from './i18n.js?v=20261226v1142b1';
/**
 * Well Poop (順暢大師) - 每日挑戰＆故事各章高分排行榜 (Daily & Chapter Leaderboards)
 * - Daily Challenge Top 10 (Supabase `well_poop_daily_leaderboard`, §7)
 * - Story Mode Chapter Total Score Top 10 (Supabase `well_poop_chapter_leaderboard`, §8)
 * Only display name, scores, and compact breakdowns/stage scores are public.
 * All rendering uses textContent — names are user input.
 */

import { CLOUD_CONFIG } from './cloud-config.js';
import { CAMPAIGN_LEVELS } from './levels.js?v=20261226v1142b1';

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

const STORY_PASS_SCORE = 1350;
let activeScope = 'daily'; // 'daily' | 'chapter'
let activeChapter = 1;
let chapterTableAvailable = true;
let chaptersSyncedThisSession = false;

function chapterRestBase() {
  return `${CLOUD_CONFIG.supabaseUrl}/rest/v1/well_poop_chapter_leaderboard`;
}

function getChapterLevels(chapter) {
  const ch = Number(chapter) || 1;
  return CAMPAIGN_LEVELS.filter((lvl) => (lvl.unit || 1) === ch);
}

function getChapterTitle(chapter) {
  const ch = Number(chapter) || 1;
  if (ch === 2) return tr('第二章《旅行唔好痾塞酒店廁所》');
  if (ch === 3) return tr('第三章《偷懶時去痾屎》');
  return tr('第一章《普通香港人嘅如廁日常》');
}

function rankFromAvg(avgScore) {
  if (avgScore >= 2500) return 'S+';
  if (avgScore >= 2150) return 'S';
  if (avgScore >= 1750) return 'A';
  if (avgScore >= 1300) return 'B';
  if (avgScore >= 850) return 'C';
  if (avgScore >= 400) return 'D';
  return 'F';
}

function compactStageScores(raw, chapter) {
  if (!raw || typeof raw !== 'object') return null;
  const validIds = new Set(getChapterLevels(chapter).map((l) => String(l.id)));
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    const id = String(k);
    const score = Math.round(Number(v));
    if (validIds.has(id) && Number.isFinite(score) && score >= 0 && score <= 10000) {
      out[id] = score;
    }
  }
  return Object.keys(out).length ? out : null;
}

function computeChapterStatsFromSave(chapter) {
  let save = {};
  try { save = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'); } catch (_) { save = {}; }
  const bestScores = save.bestScores || {};
  const levels = getChapterLevels(chapter);
  let totalScore = 0;
  let completedCount = 0;
  const stageScores = {};
  for (const lvl of levels) {
    const sc = Number(bestScores[lvl.id]);
    if (Number.isFinite(sc) && sc >= STORY_PASS_SCORE) {
      const r = Math.round(sc);
      totalScore += r;
      completedCount += 1;
      stageScores[String(lvl.id)] = r;
    }
  }
  const avg = completedCount > 0 ? totalScore / completedCount : 0;
  return {
    chapter: Number(chapter) || 1,
    totalScore,
    completedCount,
    totalStages: levels.length,
    rank: rankFromAvg(avg),
    stageScores,
  };
}

async function submitChapterScore({ chapter, totalScore, completedCount, rank, name, stageScores }) {
  try {
    if (!chapterTableAvailable) return false;
    const ch = Math.round(Number(chapter));
    const sc = Math.round(Number(totalScore));
    if (!Number.isFinite(ch) || ch < 1 || !Number.isFinite(sc) || sc <= 0) return false;
    const playerKey = await myKey();
    if (!playerKey) return false;
    const finalName = (name || currentDisplayName()).trim().slice(0, 12) || getAutoName();
    const cleanStages = compactStageScores(stageScores, ch);
    const payload = {
      chapter: ch,
      player_key: playerKey,
      name: finalName,
      total_score: sc,
      completed_count: Math.max(0, Math.round(Number(completedCount) || (cleanStages ? Object.keys(cleanStages).length : 0))),
      rank: ['S+', 'S', 'A', 'B', 'C', 'D', 'F'].includes(rank) ? rank : 'C',
      ...(cleanStages ? { stage_scores: cleanStages } : {}),
    };
    const res = await fetch(`${chapterRestBase()}?on_conflict=chapter,player_key`, {
      method: 'POST',
      headers: restHeaders({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
      body: JSON.stringify(payload),
      keepalive: true,
    });
    if (!res.ok && res.status === 404) {
      chapterTableAvailable = false;
      return false;
    }
    return res.ok;
  } catch (_) {
    return false;
  }
}

const CHAPTER_SYNC_SIG_KEY = 'well_poop_chapter_sync_sig_v1';

async function syncAllChaptersFromSave(nameOverride = null, { onlyIfChanged = false } = {}) {
  if (!chapterTableAvailable) return false;
  const chapters = [1, 2, 3];
  const cleared = [];
  for (const ch of chapters) {
    const st = computeChapterStatsFromSave(ch);
    if (st.totalScore > 0 && st.completedCount > 0) cleared.push(st);
  }
  if (!cleared.length) return false;
  const effectiveName = (nameOverride || currentDisplayName()).trim().slice(0, 12) || getAutoName();
  const sig = `${effectiveName}|${cleared.map((s) => `${s.chapter}:${s.totalScore}:${s.completedCount}`).join(',')}`;
  if (onlyIfChanged) {
    try {
      if (localStorage.getItem(CHAPTER_SYNC_SIG_KEY) === sig) return false;
    } catch (_) {}
  }
  const results = await Promise.all(
    cleared.map((st) => submitChapterScore({
      chapter: st.chapter,
      totalScore: st.totalScore,
      completedCount: st.completedCount,
      rank: st.rank,
      name: effectiveName,
      stageScores: st.stageScores,
    })),
  );
  if (results.length && results.every(Boolean)) {
    chaptersSyncedThisSession = true;
    try { localStorage.setItem(CHAPTER_SYNC_SIG_KEY, sig); } catch (_) {}
    return true;
  }
  return false;
}

function chapterCompetitionPlace(rows, index) {
  const score = Number(rows[index].total_score);
  let place = index + 1;
  for (let i = index - 1; i >= 0; i -= 1) {
    if (Number(rows[i].total_score) !== score) break;
    place = i + 1;
  }
  return place;
}

async function fetchChapterTop(chapter) {
  const ch = Math.round(Number(chapter) || 1);
  const res = await fetch(
    `${chapterRestBase()}?select=name,total_score,completed_count,rank,player_key,stage_scores&chapter=eq.${ch}&order=total_score.desc,created_at.asc&limit=30`,
    { headers: restHeaders() },
  );
  if (!res.ok) {
    if (res.status === 404) {
      chapterTableAvailable = false;
      const err = new Error('chapter_table_missing');
      err.code = 'MISSING_TABLE';
      throw err;
    }
    throw new Error(`chapter leaderboard fetch ${res.status}`);
  }
  const rows = await res.json();
  const ranked = rows.map((row, i) => ({ ...row, place: chapterCompetitionPlace(rows, i) }));
  return ranked.filter((row) => row.place <= 10);
}

async function fetchMyChapterStanding(chapter) {
  if (!chapterTableAvailable) return null;
  const ch = Math.round(Number(chapter) || 1);
  const playerKey = await myKey();
  if (!playerKey) return null;
  const mineRes = await fetch(
    `${chapterRestBase()}?select=total_score,completed_count,rank,name&chapter=eq.${ch}&player_key=eq.${encodeURIComponent(playerKey)}&limit=1`,
    { headers: restHeaders() },
  );
  if (!mineRes.ok) return null;
  const mine = await mineRes.json();
  if (!mine.length) return null;
  const myScore = Number(mine[0].total_score) || 0;
  const countRes = await fetch(
    `${chapterRestBase()}?select=player_key&chapter=eq.${ch}&total_score=gt.${myScore}`,
    { headers: restHeaders({ Prefer: 'count=exact', Range: '0-0' }) },
  );
  const range = countRes.headers.get('content-range') || '';
  const total = Number(range.split('/')[1]);
  const ahead = Number.isFinite(total) ? total : 0;
  return {
    totalScore: myScore,
    completedCount: Number(mine[0].completed_count) || 0,
    rank: mine[0].rank || 'C',
    name: mine[0].name || currentDisplayName(),
    position: ahead + 1,
  };
}

function isChapterDemoMode() {
  try { return new URLSearchParams(location.search).get('chapterLbDemo') === '1'; } catch (_) { return false; }
}

function buildDemoChapterRows(chapter) {
  const levels = getChapterLevels(chapter);
  const sampleNames = ['順暢大師', 'Alfred NamN', 'Joni', 'sley', '帶薪俠'];
  return sampleNames.map((name, idx) => {
    const stageScores = {};
    let total = 0;
    const cleared = idx === 4 ? Math.max(1, levels.length - 1) : levels.length;
    levels.forEach((lvl, li) => {
      if (li < cleared) {
        const sc = 2950 - idx * 120 - (li % 3) * 65;
        stageScores[String(lvl.id)] = sc;
        total += sc;
      }
    });
    return {
      place: idx + 1,
      name,
      player_key: `demo-${idx}`,
      total_score: total,
      completed_count: cleared,
      rank: rankFromAvg(total / Math.max(1, cleared)),
      stage_scores: stageScores,
    };
  });
}

function renderChapterStagesPanel(chapter, stageScores, rowRank, rowTotal) {
  const panel = el('div', 'lb-bd-panel hidden');
  const levels = getChapterLevels(chapter);
  for (const rawLvl of levels) {
    const lvl = localizeLevel(rawLvl);
    const sc = stageScores && Number.isFinite(Number(stageScores[String(rawLvl.id)]))
      ? Math.round(Number(stageScores[String(rawLvl.id)]))
      : null;
    const r = el('div', 'lb-bd-row');
    const stageLabel = `${lvl.storyMood || '🚽'} ${lvl.title || lvl.chapter || `#${rawLvl.id}`}`;
    r.appendChild(el('span', 'lb-bd-label', stageLabel));
    r.appendChild(
      el(
        'span',
        `lb-bd-pts${sc == null ? ' lb-bd-stage-unplayed' : ''}`,
        sc != null ? t('lb.scorePts', { score: sc.toLocaleString() }) : t('lb.stageUnplayed'),
      ),
    );
    panel.appendChild(r);
  }
  const totalRow = el('div', 'lb-bd-row lb-bd-total');
  totalRow.appendChild(el('span', 'lb-bd-label', t('lb.chapterTotalRow') + (rowRank ? ` · ${rowRank}` : '')));
  totalRow.appendChild(el('span', 'lb-bd-pts', t('lb.scorePts', { score: Number(rowTotal || 0).toLocaleString() })));
  panel.appendChild(totalRow);
  return panel;
}

function updateModalTitle() {
  const titleEl = document.querySelector('#leaderboard-modal .titles-head h2');
  if (!titleEl) return;
  titleEl.textContent = activeScope === 'chapter' ? t('lb.titleChapter') : t('lb.title');
}

function appendScopeTabs(body) {
  const scopeWrap = el('div', 'lb-scope-tabs');
  for (const [scopeKey, labelKey] of [['daily', 'lb.scopeDaily'], ['chapter', 'lb.scopeChapter']]) {
    const btn = el('button', `lb-scope-tab${activeScope === scopeKey ? ' active' : ''}`, t(labelKey));
    btn.type = 'button';
    btn.addEventListener('click', () => {
      if (activeScope === scopeKey) return;
      activeScope = scopeKey;
      renderLeaderboard();
    });
    scopeWrap.appendChild(btn);
  }
  body.appendChild(scopeWrap);
}

function appendNameEditor(body, listWrap) {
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
    await syncAllChaptersFromSave(name).catch(() => {});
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
}

async function renderChapterLeaderboard(body) {
  const chTabs = el('div', 'lb-tabs lb-chapter-tabs');
  for (const ch of [1, 2, 3]) {
    const btn = el('button', `lb-tab lb-chapter-tab${activeChapter === ch ? ' active' : ''}`, t(`lb.chapterTab${ch}`));
    btn.type = 'button';
    btn.addEventListener('click', () => {
      activeChapter = ch;
      renderLeaderboard();
    });
    chTabs.appendChild(btn);
  }
  body.appendChild(chTabs);

  const levels = getChapterLevels(activeChapter);
  body.appendChild(
    el('div', 'lb-day-label', t('lb.chapterLine', { title: getChapterTitle(activeChapter), total: levels.length })),
  );

  const listWrap = el('div', 'lb-list');
  listWrap.appendChild(el('div', 'lb-loading', t('lb.loading')));
  body.appendChild(listWrap);

  const demoMode = isChapterDemoMode();
  if (!demoMode && !chaptersSyncedThisSession && chapterTableAvailable) {
    chaptersSyncedThisSession = true;
    await syncAllChaptersFromSave().catch(() => {});
  }

  try {
    let rows;
    let standing = null;
    const key = await myKey();
    if (demoMode) {
      rows = buildDemoChapterRows(activeChapter);
    } else {
      [rows, standing] = await Promise.all([
        fetchChapterTop(activeChapter),
        fetchMyChapterStanding(activeChapter).catch(() => null),
      ]);
    }
    listWrap.textContent = '';
    if (!rows.length) {
      listWrap.appendChild(el('div', 'lb-empty', t('lb.emptyChapter')));
    } else {
      const hasAnyStages = rows.some((r) => r.stage_scores && Object.keys(r.stage_scores).length > 0);
      if (hasAnyStages) {
        listWrap.appendChild(el('div', 'lb-bd-hint', t('lb.tapStageHint')));
      }
      let openPanel = null;
      let openLine = null;
      rows.forEach((row, i) => {
        const hasStages = Boolean(row.stage_scores && Object.keys(row.stage_scores).length > 0);
        const item = el('div', 'lb-item');
        const line = el(
          hasStages ? 'button' : 'div',
          `lb-row${row.player_key === key ? ' lb-row-me' : ''}${hasStages ? ' lb-row-expandable' : ''}`,
        );
        const place = Number(row.place) || i + 1;
        const displayName = row.name || tr('無名大師');
        if (hasStages) {
          line.type = 'button';
          line.setAttribute('aria-expanded', 'false');
          line.setAttribute('aria-label', t('lb.stageToggleAria', { name: displayName }));
        }
        line.appendChild(el('span', 'lb-pos', MEDALS[place - 1] || `${place}`));
        const nameWrap = el('span', 'lb-name-col');
        nameWrap.appendChild(el('span', 'lb-name', displayName));
        const doneN = Number(row.completed_count) || (row.stage_scores ? Object.keys(row.stage_scores).length : 0);
        if (doneN > 0) {
          nameWrap.appendChild(
            el('span', 'lb-stage-prog', t('lb.stageProgressBadge', { done: doneN, total: levels.length })),
          );
        }
        line.appendChild(nameWrap);
        line.appendChild(el('span', 'lb-score', t('lb.scorePts', { score: Number(row.total_score).toLocaleString() })));
        if (hasStages) {
          line.appendChild(el('span', 'lb-chevron', '▾'));
        }
        item.appendChild(line);
        if (hasStages) {
          const panel = renderChapterStagesPanel(activeChapter, row.stage_scores, row.rank, row.total_score);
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
          t('lb.chapterMyStanding', {
            score: standing.totalScore.toLocaleString(),
            done: standing.completedCount,
            total: levels.length,
            pos: standing.position,
          }),
        ),
      );
    } else if (!demoMode) {
      body.appendChild(el('div', 'lb-my-standing', t('lb.chapterNotOnBoard')));
    }
    appendNameEditor(body, listWrap);
  } catch (err) {
    listWrap.textContent = '';
    const msgKey = err?.code === 'MISSING_TABLE' ? 'lb.chapterUnavailable' : 'lb.loadFail';
    listWrap.appendChild(el('div', 'lb-empty', t(msgKey)));
  }
}

async function renderLeaderboard() {
  const body = document.getElementById('leaderboard-body');
  if (!body) return;
  body.textContent = '';
  updateModalTitle();
  appendScopeTabs(body);

  if (activeScope === 'chapter') {
    await renderChapterLeaderboard(body);
    return;
  }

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
    appendNameEditor(body, listWrap);
  } catch (_) {
    listWrap.textContent = '';
    listWrap.appendChild(el('div', 'lb-empty', t('lb.loadFail')));
  }
}

let focusNameOnOpen = false;

function openLeaderboard(opts = {}) {
  const modal = document.getElementById('leaderboard-modal');
  if (!modal) return;
  if (opts?.scope === 'chapter') {
    activeScope = 'chapter';
    if (Number.isInteger(opts.chapter) && opts.chapter >= 1 && opts.chapter <= 3) {
      activeChapter = opts.chapter;
    }
  } else {
    activeScope = 'daily';
    activeTab = 'today';
  }
  focusNameOnOpen = Boolean(opts?.focusName);
  modal.classList.remove('hidden');
  renderLeaderboard();
}

function openChapterLeaderboard(chapter = 1) {
  openLeaderboard({ scope: 'chapter', chapter: Number(chapter) || 1 });
}

function closeLeaderboard() {
  document.getElementById('leaderboard-modal')?.classList.add('hidden');
}

function initLeaderboard() {
  document.getElementById('open-leaderboard-btn')?.addEventListener('click', () => openLeaderboard({ scope: 'daily' }));
  document.getElementById('close-leaderboard-btn')?.addEventListener('click', closeLeaderboard);
  document.getElementById('leaderboard-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'leaderboard-modal') closeLeaderboard();
  });
  window.__wpLeaderboard = {
    submitDaily,
    fetchMyStanding,
    submitChapterScore,
    syncAllChaptersFromSave,
    open: openLeaderboard,
    openChapter: openChapterLeaderboard,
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
  // Silently backfill existing players' cleared Story chapters onto the Chapter Top 10 board
  // shortly after boot (deduped by localStorage signature so repeat visits make zero requests).
  setTimeout(() => {
    syncAllChaptersFromSave(null, { onlyIfChanged: true }).catch(() => {});
  }, 3500);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLeaderboard);
} else {
  initLeaderboard();
}
