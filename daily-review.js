import { t, onLocaleChange, getLocale, localizeStool, localizeToilet } from './i18n.js?v=20261231v1149b1';
import { loadReplayForDay, buildDemoReplay, seedLocalReplay } from './replay.js?v=20261231v1149b1';
import { CLOUD_CONFIG } from './cloud-config.js';
import { getDailyChallenge, STOOL_TYPES, TOILET_DESIGNS } from './levels.js?v=20261231v1149b1';
import { getPollWeek, hasVotedCurrentPoll } from './poll.js?v=20261231v1149b1';
import {
  isBlockedAutoOpenContext,
  pickTriviaForTv,
  getTriviaTvData,
  shareTriviaFromTv,
  downloadTriviaPng,
} from './trivia.js?v=20261231v1149b1';
import { pickDailySpotlight } from './daily-spotlight.js?v=20261231v1149b1';

/**
 * Daily Review TV — 每日回顧（屎屎電視台）
 * First open each HKT day. Preview: ?dailyReview=1  ?dailyReviewFriday=1  ?tvStep=N  ?tvReplayDemo=1
 */

const SEEN_KEY = 'well_poop_daily_review_seen_v1';
const REPLAY_MAX_SCORE_DIFF = 100;
const ANCHORS = ['male', 'female', 'poop'];
// 10 praise lines; one per HKT day, same all day.
const PRAISE_KEYS = Array.from({ length: 10 }, (_, i) => 'tv.praise' + (i + 1));
function praiseKeyForDay(day) {
  return PRAISE_KEYS[hashSeed('wp-tv-praise-' + day) % PRAISE_KEYS.length];
}

function hktDateString(offsetDays = 0) {
  const ms = Date.now() + offsetDays * 86400000;
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(ms));
}

function hktWeekday() {
  return new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Hong_Kong', weekday: 'short' }).format(new Date());
}

function isFridayHkt() {
  return hktWeekday() === 'Fri';
}

function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickAnchorForDay(day) {
  return ANCHORS[hashSeed('wp-tv-anchor-' + day) % ANCHORS.length];
}

function qs() {
  try { return new URLSearchParams(location.search); } catch (_) { return new URLSearchParams(); }
}

function shouldForceShow() {
  const p = qs();
  return p.get('dailyReview') === '1' || p.get('tv') === '1';
}

function forceFriday() {
  const p = qs();
  return p.get('dailyReviewFriday') === '1' || p.get('friday') === '1';
}

function startStepFromQuery() {
  const n = Number(qs().get('tvStep'));
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

function alreadySeenToday(today) {
  try { return localStorage.getItem(SEEN_KEY) === today; } catch (_) { return false; }
}

function markSeen(today) {
  try { localStorage.setItem(SEEN_KEY, today); } catch (_) {}
}

function supabaseCfg() {
  const base = (CLOUD_CONFIG?.supabaseUrl || '').trim().replace(/\/+$/, '');
  const key = (CLOUD_CONFIG?.supabaseAnonKey || '').trim();
  return base && key ? { base, key } : null;
}

function restHeaders(extra = {}) {
  const { key } = supabaseCfg() || {};
  return { apikey: key, Authorization: 'Bearer ' + key, Accept: 'application/json', ...extra };
}

async function fetchYesterdayStats(day) {
  const cfg = supabaseCfg();
  if (!cfg) return { starts: 0, devices: 0, source: 'none' };
  try {
    const res = await fetch(
      cfg.base + '/rest/v1/well_poop_stats_daily?day=eq.' + encodeURIComponent(day) + '&select=day,devices,starts,completes&limit=1',
      { headers: restHeaders() },
    );
    if (res.ok) {
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length) {
        return {
          starts: Number(rows[0].starts) || 0,
          devices: Number(rows[0].devices) || 0,
          source: 'daily_summary',
        };
      }
    }
  } catch (_) {}
  try {
    const res = await fetch(
      cfg.base + '/rest/v1/well_poop_stats_events?day=eq.' + encodeURIComponent(day) + '&select=event_type,device_key&limit=10000',
      { headers: restHeaders() },
    );
    if (!res.ok) return { starts: 0, devices: 0, source: 'empty' };
    const rows = await res.json();
    if (!Array.isArray(rows) || !rows.length) return { starts: 0, devices: 0, source: 'empty' };
    const starts = rows.filter((r) => r.event_type === 'round_start').length;
    const devices = new Set(rows.map((r) => r.device_key).filter(Boolean)).size;
    return { starts, devices, source: 'raw_events' };
  } catch (_) {
    return { starts: 0, devices: 0, source: 'error' };
  }
}

function competitionPlace(rows, index) {
  const score = Number(rows[index].score);
  let place = index + 1;
  for (let i = index - 1; i >= 0; i -= 1) {
    if (Number(rows[i].score) !== score) break;
    place = i + 1;
  }
  return place;
}

async function fetchYesterdayLeaderboard(day) {
  const cfg = supabaseCfg();
  if (!cfg) return [];
  try {
    let res = await fetch(
      cfg.base + '/rest/v1/well_poop_daily_leaderboard?day=eq.' + encodeURIComponent(day) + '&select=name,score,rank,breakdown&order=score.desc,created_at.asc&limit=40',
      { headers: restHeaders() },
    );
    if (!res.ok && res.status === 400) {
      res = await fetch(
        cfg.base + '/rest/v1/well_poop_daily_leaderboard?day=eq.' + encodeURIComponent(day) + '&select=name,score,rank&order=score.desc,created_at.asc&limit=40',
        { headers: restHeaders() },
      );
    }
    if (!res.ok) return [];
    const rows = await res.json();
    if (!Array.isArray(rows)) return [];
    return rows.map((row, i) => ({
      name: String(row.name || '').slice(0, 12),
      score: Number(row.score) || 0,
      rank: row.rank || 'F',
      breakdown: row.breakdown && typeof row.breakdown === 'object' ? row.breakdown : null,
      place: competitionPlace(rows, i),
    }));
  } catch (_) {
    return [];
  }
}

async function fetchWeekCounts(weekId) {
  const cfg = supabaseCfg();
  if (!cfg) return null;
  try {
    const res = await fetch(
      cfg.base + '/rest/v1/well_poop_poll_votes?week_id=eq.' + encodeURIComponent(weekId) + '&select=choice&limit=20000',
      { headers: restHeaders() },
    );
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows)) return null;
    const counts = {};
    for (const row of rows) {
      const c = Number(row.choice);
      if (Number.isInteger(c) && c >= 0) counts[c] = (counts[c] || 0) + 1;
    }
    return counts;
  } catch (_) {
    return null;
  }
}

function summarizePoll(question, counts) {
  const total = (question?.options || []).reduce((sum, _o, i) => sum + (counts?.[i] || 0), 0);
  if (!counts || total === 0) return { total: 0, line: t('poll.noVotes'), topIdx: -1 };
  let topIdx = 0;
  let topCount = -1;
  question.options.forEach((_o, i) => {
    const c = counts[i] || 0;
    if (c > topCount) { topCount = c; topIdx = i; }
  });
  const topShare = topCount / total;
  const line = topShare >= 0.5
    ? (question.majorityLines && question.majorityLines[topIdx]) || question.closeLine
    : question.closeLine;
  return { total, line, topIdx, topShare, topCount };
}

function rowsAtPlace(rows, place) {
  return rows.filter((r) => r.place === place);
}

function reviewMask() {
  return qs().get('tvMaskNames') === '1';
}

function formatNames(rows) {
  if (!rows.length) return '—';
  let loc = 'zh-HK';
  try { loc = getLocale(); } catch (_) {}
  const sep = loc === 'en' ? ', ' : (loc === 'ja' ? '・' : '、');
  return rows.map((r) => r.name || '???').join(sep);
}

function el(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text != null) n.textContent = text;
  return n;
}

function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}


function drawAnchorSvg(kind) {
  const skin = '#F5D0A9';
  let body = '';
  if (kind === 'male') {
    // Male anchor whose hair IS a big poop swirl.
    body = '<ellipse cx="60" cy="134" rx="34" ry="5" fill="#000" opacity="0.08"/>'
      + '<path d="M30 132 Q30 98 60 96 Q90 98 90 132 Z" fill="#1D4ED8" stroke="#1E3A8A" stroke-width="2"/>'
      + '<path d="M52 97 L60 108 L68 97 L64 124 L56 124 Z" fill="#F8FAFC"/>'
      + '<path d="M57 106 L63 106 L64 124 L56 124 Z" fill="#DC2626"/>'
      + '<circle cx="60" cy="70" r="25" fill="' + skin + '" stroke="#8A5A33" stroke-width="2"/>'
      + '<text x="60" y="58" text-anchor="middle" font-size="62">💩</text>'
      + '<circle cx="50" cy="72" r="3" fill="#292524"/><circle cx="70" cy="72" r="3" fill="#292524"/>'
      + '<path d="M52 82 Q60 89 68 82" stroke="#292524" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
      + '<circle cx="43" cy="79" r="3.5" fill="#F9A8A8" opacity="0.7"/><circle cx="77" cy="79" r="3.5" fill="#F9A8A8" opacity="0.7"/>';
  } else if (kind === 'female') {
    // Female anchor: hair bun with a poop hair accessory on the side.
    body = '<ellipse cx="60" cy="134" rx="34" ry="5" fill="#000" opacity="0.08"/>'
      + '<path d="M28 132 Q30 98 60 96 Q90 98 92 132 Z" fill="#DB2777" stroke="#9D174D" stroke-width="2"/>'
      + '<path d="M50 97 Q60 106 70 97" stroke="#FBCFE8" stroke-width="3" fill="none"/>'
      + '<path d="M30 70 Q26 36 60 30 Q94 36 90 70 L86 86 L80 70 Q60 62 40 70 L34 86 Z" fill="#4A2C1A"/>'
      + '<circle cx="60" cy="66" r="25" fill="' + skin + '" stroke="#8A5A33" stroke-width="2"/>'
      + '<path d="M35 64 Q40 42 60 42 Q80 42 85 64 Q74 52 60 54 Q46 52 35 64 Z" fill="#4A2C1A"/>'
      + '<circle cx="58" cy="22" r="15" fill="#4A2C1A" stroke="#2E1A0E" stroke-width="2"/>'
      + '<path d="M49 22 Q58 16 67 22" stroke="#6B4423" stroke-width="2" fill="none"/>'
      + '<text x="84" y="30" text-anchor="middle" font-size="30">💩</text>'
      + '<circle cx="51" cy="68" r="3" fill="#292524"/><circle cx="69" cy="68" r="3" fill="#292524"/>'
      + '<path d="M45 63 L48 61 M72 61 L75 63" stroke="#292524" stroke-width="1.6" stroke-linecap="round"/>'
      + '<path d="M52 78 Q60 85 68 78" stroke="#BE185D" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
      + '<circle cx="44" cy="75" r="3.8" fill="#F9A8A8" opacity="0.8"/><circle cx="76" cy="75" r="3.8" fill="#F9A8A8" opacity="0.8"/>';
  } else {
    // Poop emoji person: the poop emoji is the head/body, with a little suit.
    body = '<ellipse cx="60" cy="134" rx="36" ry="5" fill="#000" opacity="0.08"/>'
      + '<path d="M36 133 Q38 112 60 110 Q82 112 84 133 Z" fill="#F59E0B" stroke="#B45309" stroke-width="2"/>'
      + '<path d="M54 111 L60 118 L66 111 L64 126 L56 126 Z" fill="#FFF7ED"/>'
      + '<path d="M58 117 L62 117 L63 126 L57 126 Z" fill="#DC2626"/>'
      + '<text x="60" y="110" text-anchor="middle" font-size="92">💩</text>';
  }
  return '<svg class="tv-anchor-art" viewBox="0 0 120 138" aria-hidden="true">' + body + '</svg>';
}

class DailyReviewTV {
  constructor() {
    this.root = document.getElementById('daily-review-tv');
    this.glass = null;
    this.hint = document.getElementById('tv-click-hint');
    this.busy = false;
    this.step = 0;
    this.data = null;
    this.includeFriday = false;
    this.steps = [];
    this._onKey = null;
    this._clickBound = false;
    this._localeBound = false;
    this._openGen = 0;
    this._powered = false;
    this.state = 'closed'; // closed | power | on | off
  }

  // The TV shell is built once; every beat only swaps what is inside the glass.
  buildShell() {
    clear(this.root.querySelector('.tv-stage'));
    const stage = this.root.querySelector('.tv-stage');
    const set = el('div', 'tv-set');
    set.innerHTML = '<div class="tv-antenna"><i></i><i></i></div>'
      + '<div class="tv-cabinet">'
      + '<div class="tv-bezel"><div class="tv-glass" id="tv-glass"><div class="tv-glass-shade"></div></div></div>'
      + '<div class="tv-panel"><div class="tv-speaker"></div><div class="tv-knobs"><span></span><span></span></div><div class="tv-power-led"></div></div>'
      + '</div>'
      + '<div class="tv-feet"><span></span><span></span></div>';
    stage.appendChild(set);
    const hint = el('p', 'tv-click-hint');
    hint.id = 'tv-click-hint';
    stage.appendChild(hint);
    this.hint = hint;
    this.glass = set.querySelector('.tv-glass');
    this.setEl = set;
  }

  ensureBound() {
    if (!this._clickBound) {
      this._clickBound = true;
      this.root.addEventListener('click', () => this.advance());
    }
    if (!this._onKey) {
      this._onKey = (e) => {
        if (this.root.classList.contains('hidden')) return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
          e.preventDefault();
          this.advance();
        }
        if (e.key === 'Escape') this.finish();
      };
    }
    window.removeEventListener('keydown', this._onKey);
    window.addEventListener('keydown', this._onKey);

    if (!this._localeBound) {
      this._localeBound = true;
      try {
        onLocaleChange(() => {
          if (this.root.classList.contains('hidden')) return;
          if (this.state === 'closed') { this.renderClosedTv(); return; }
          if (this.data) {
            this.buildSteps();
            this.showStep(Math.min(this.step, this.steps.length - 1));
          }
        });
      } catch (_) {}
    }
  }

  setGlass(node, mode) {
    // mode: off | on | stat
    const shade = this.glass.querySelector('.tv-glass-shade');
    clear(this.glass);
    if (node) this.glass.appendChild(node);
    this.glass.appendChild(shade);
    this.glass.classList.toggle('tv-glass-off', mode === 'off');
    this.glass.classList.toggle('tv-glass-stat', mode === 'stat');
    this.setEl.classList.toggle('tv-set-on', mode !== 'off');
    this.root.setAttribute('data-tv-on', mode === 'off' ? '0' : '1');
  }

  setHint(text) {
    if (this.hint) this.hint.textContent = text;
  }

  async maybeStart() {
    if (!this.root || !this.root.querySelector('.tv-stage')) return;
    const today = hktDateString(0);
    const force = shouldForceShow();
    // Never hijack incoming friend challenge links or OAuth callbacks
    if (!force && isBlockedAutoOpenContext()) return;
    if (!force && alreadySeenToday(today)) return;

    this._openGen += 1;
    this.includeFriday = isFridayHkt() || forceFriday();
    const stepQ = startStepFromQuery();
    const jumpPowered = qs().has('tvStep') || qs().get('tvOn') === '1';
    this.step = stepQ;
    this.root.classList.remove('hidden');
    this.buildShell();
    this.renderClosedTv();

    this.dataPromise = this.loadData();
    this.ensureBound();

    // Preview / screenshot: ?tvStep=N jumps to powered beat N (0=power-on).
    if (jumpPowered) {
      await this.dataPromise;
      this.buildSteps();
      this._powered = true;
      this.showStep(this.step);
    }
  }

  async openManual({ autoPower = true } = {}) {
    if (!this.root || !this.root.querySelector('.tv-stage')) return;
    if (!this.root.classList.contains('hidden')) return;
    try { document.activeElement?.blur?.(); } catch (_) {}

    const gen = ++this._openGen;
    this.busy = false;
    this.step = 0;
    this._powered = false;
    this._replayComputed = null;
    this.steps = [];
    this.root.removeAttribute('data-tv-step');

    const today = hktDateString(0);
    this.includeFriday = isFridayHkt() || forceFriday();
    this.root.classList.remove('hidden');
    this.buildShell();
    this.ensureBound();

    if (!this.data || this.data.today !== today) {
      this.data = null;
      this.dataPromise = this.loadData();
    } else {
      try {
        const freshTrivia = pickTriviaForTv();
        if (freshTrivia) this.data.triviaItem = freshTrivia;
      } catch (_) {}
      this.dataPromise = Promise.resolve(this.data);
    }

    if (!autoPower) {
      this.renderClosedTv();
      return;
    }

    // Power on immediately while fetching data in parallel so the 900ms CRT warm-up hides latency.
    this.busy = true;
    this._powered = true;
    this.root.setAttribute('data-tv-step', 'power');
    this.renderPowerOn();
    try {
      await Promise.all([
        this.dataPromise,
        new Promise((r) => setTimeout(r, 900)),
      ]);
      if (gen !== this._openGen || this.root.classList.contains('hidden')) return;
      this.buildSteps();
      this.step = 1;
      this.showStep(1);
    } finally {
      if (gen === this._openGen) this.busy = false;
    }
  }

  async loadData() {
    const yesterday = hktDateString(-1);
    const today = hktDateString(0);
    const [stats, board] = await Promise.all([
      fetchYesterdayStats(yesterday),
      fetchYesterdayLeaderboard(yesterday),
    ]);
    let poll = null;
    if (this.includeFriday) {
      try {
        const week = getPollWeek(-1);
        const counts = await fetchWeekCounts(week.weekId);
        const summary = summarizePoll(week.question, counts);
        poll = { week, counts, summary };
      } catch (_) {
        poll = null;
      }
    }
    let replay = null;
    try {
      if (qs().get('tvReplayDemo') === '1') {
        replay = buildDemoReplay({ day: yesterday });
        seedLocalReplay(replay);
      } else {
        replay = await loadReplayForDay(yesterday);
      }
    } catch (_) {
      replay = null;
    }

    const daily = getDailyChallenge();
    const forced = qs().get('tvAnchor');
    const spotlightDate = /^\d{4}-\d{2}-\d{2}$/.test(qs().get('tvDate') || '') ? qs().get('tvDate') : today;
    const spotlight = pickDailySpotlight(spotlightDate, qs().get('tvSpotlight') || null);
    let triviaItem = null;
    try { triviaItem = pickTriviaForTv(); } catch (_) { triviaItem = null; }
    const replayCheck = this.evaluateReplayAccuracy(board, replay);
    this.data = {
      today,
      yesterday,
      stats,
      board,
      poll,
      replay,
      replayCheck,
      daily,
      spotlight,
      triviaItem,
      anchor: ANCHORS.includes(forced) ? forced : pickAnchorForDay(today),
    };
    window.__wpDailyReviewData = {
      stats,
      boardCount: board.length,
      anchor: this.data.anchor,
      yesterday,
      hasReplay: Boolean(replay),
      replayCheck: {
        status: replayCheck.status,
        reason: replayCheck.reason || null,
        refScore: replayCheck.refScore ?? null,
        replayScore: replayCheck.replayScore ?? null,
        diff: replayCheck.diff ?? null,
      },
      spotlightId: spotlight?.id || null,
      triviaId: triviaItem?.id || null,
    };
    return this.data;
  }

  evaluateReplayAccuracy(board, replay) {
    if (qs().get('tvReplaySkip') === '1') {
      return { status: 'too_far', reason: 'forced_skip', refScore: null, replayScore: null, diff: 999 };
    }
    if (!replay || !replay.samples || !replay.samples.length) {
      return { status: 'none', reason: 'no_replay' };
    }
    if (replay.meta?.demo) {
      return { status: 'ok', reason: 'demo', refScore: replay.score ?? null, replayScore: replay.score ?? null, diff: 0, precheckBreakdown: null };
    }
    const top1Rows = rowsAtPlace(board || [], 1);
    const boardTop1Score = top1Rows.length && Number.isFinite(Number(top1Rows[0].score))
      ? Number(top1Rows[0].score)
      : null;
    const storedScore = Number.isFinite(Number(replay.score)) ? Number(replay.score) : null;
    const refScore = boardTop1Score != null ? boardTop1Score : storedScore;

    // Fast reject if stored replay score itself is already >100 pts away from #1 on the leaderboard.
    if (boardTop1Score != null && storedScore != null) {
      const storedDiff = Math.abs(storedScore - boardTop1Score);
      if (storedDiff > REPLAY_MAX_SCORE_DIFF) {
        return {
          status: 'too_far',
          reason: 'stored_diff',
          refScore: boardTop1Score,
          replayScore: storedScore,
          diff: storedDiff,
        };
      }
    }

    // Dry-run the fixed-60Hz physics replay silently to verify its actual re-simulated score.
    const game = window.__wpGame || window.wellPoopGame;
    if (game && typeof game.precheckDailyReplay === 'function') {
      const sim = game.precheckDailyReplay(replay);
      if (sim && Number.isFinite(Number(sim.score))) {
        const simScore = Number(sim.score);
        const diff = refScore != null ? Math.abs(simScore - refScore) : 0;
        if (diff > REPLAY_MAX_SCORE_DIFF) {
          return {
            status: 'too_far',
            reason: 'sim_diff',
            refScore,
            replayScore: simScore,
            diff,
          };
        }
        return {
          status: 'ok',
          reason: 'sim_ok',
          refScore,
          replayScore: simScore,
          diff,
          precheckBreakdown: sim.breakdown || null,
        };
      }
    }

    return {
      status: 'ok',
      reason: 'unchecked',
      refScore,
      replayScore: storedScore,
      diff: 0,
      precheckBreakdown: null,
    };
  }

  buildSteps() {
    const d = this.data;
    if (d.replayCheck?.reason === 'unchecked') {
      d.replayCheck = this.evaluateReplayAccuracy(d.board, d.replay);
    }
    const steps = [];
    steps.push({ id: 'power', render: () => this.renderPowerOn() });
    steps.push({ id: 'station', render: () => this.renderStationLogo() });
    steps.push({ id: 'show', render: () => this.renderShowLogo() });
    steps.push({
      id: 'starts',
      render: () => this.renderBigStat({ label: t('tv.statStarts'), value: d.stats.starts, day: d.yesterday, failed: d.stats.source === 'error' || d.stats.source === 'none' }),
    });
    steps.push({
      id: 'devices',
      render: () => this.renderBigStat({ label: t('tv.statDevices'), value: d.stats.devices, day: d.yesterday, failed: d.stats.source === 'error' || d.stats.source === 'none' }),
    });
    steps.push({ id: 'lbIntro', render: () => this.renderLbIntro() });
    steps.push({ id: 'lb3', render: () => this.renderPlace(3, rowsAtPlace(d.board, 3)) });
    steps.push({ id: 'lb2', render: () => this.renderPlace(2, rowsAtPlace(d.board, 2)) });
    steps.push({ id: 'lb1', render: () => this.renderPlace(1, rowsAtPlace(d.board, 1)) });
    const replayStatus = d.replayCheck?.status || 'none';
    if (replayStatus === 'ok' && d.replay && d.replay.samples && d.replay.samples.length) {
      steps.push({ id: 'replay', render: () => this.renderReplay() });
      steps.push({ id: 'praise', render: () => this.renderPraise() });
    } else if (replayStatus === 'too_far' && rowsAtPlace(d.board, 1).length > 0) {
      // Replay score diverged >100 pts from #1: skip replay and report #1 vs #2/#3 gaps with commentary.
      steps.push({ id: 'gapReport', render: () => this.renderScoreGapReport() });
      steps.push({ id: 'gapComment', render: () => this.renderScoreGapComment() });
    } else {
      // No stored replay (or empty leaderboard): skip straight to anchor praise.
      steps.push({ id: 'praise', render: () => this.renderPraise() });
    }
    if (this.includeFriday) {
      steps.push({ id: 'poll', render: () => this.renderFridayPoll() });
    }
    steps.push({
      id: 'topic',
      render: () => {
        const stool = localizeStool(STOOL_TYPES[d.daily.stool]);
        const toilet = localizeToilet(TOILET_DESIGNS[d.daily.toilet]);
        const topicLabel = stool.emoji + ' ' + stool.name + ' × ' + toilet.emoji + ' ' + toilet.name;
        this.renderAnchorLine(t('tv.todayTopic', { topic: topicLabel }), t('tv.topicSub'));
      },
    });
    if (d.spotlight) {
      steps.push({ id: 'spotlight', render: () => this.renderDailySpotlight() });
    }
    const showPollReminder = this.shouldShowPollReminder();
    if (window.__wpDailyReviewData) window.__wpDailyReviewData.showPollReminder = showPollReminder;
    if (showPollReminder) {
      steps.push({ id: 'pollReminder', render: () => this.renderPollReminder() });
    }
    steps.push({ id: 'thanks', render: () => this.renderAnchorLine(t('tv.thanks')) });
    if (d.triviaItem) {
      steps.push({ id: 'triviaAd', render: () => this.renderTriviaAd() });
    }
    steps.push({ id: 'off', render: () => this.renderPowerOff() });
    this.steps = steps;
  }

  shouldShowPollReminder() {
    const forced = qs().get('tvPollRemind');
    if (forced === '1') return true;
    if (forced === '0') return false;
    return !hasVotedCurrentPoll();
  }

  renderClosedTv() {
    this.state = 'closed';
    const n = el('div', 'tv-off-screen');
    n.innerHTML = '<div class="tv-off-glare"></div><div class="tv-off-label"></div>';
    n.querySelector('.tv-off-label').textContent = t('tv.closedHint');
    this.setGlass(n, 'off');
    this.setHint(t('tv.tapToOn'));
  }

  renderPowerOn() {
    this.state = 'power';
    const n = el('div', 'tv-on-screen');
    n.innerHTML = '<div class="tv-boot-line"></div><div class="tv-static"></div><div class="tv-boot-text"></div>';
    n.querySelector('.tv-boot-text').textContent = t('tv.booting');
    this.setGlass(n, 'on');
    this.setHint(t('tv.tapNext'));
  }

  newsFrame(extraClass) {
    const n = el('div', 'tv-news ' + (extraClass || ''));
    return n;
  }

  anchorBlock() {
    const a = el('div', 'tv-anchor-col');
    a.innerHTML = drawAnchorSvg(this.data.anchor) + '<div class="tv-desk"><span></span></div>';
    return a;
  }

  caption(text, sub) {
    const c = el('div', 'tv-caption');
    const main = el('div', 'tv-caption-main', text);
    c.appendChild(main);
    if (sub) c.appendChild(el('div', 'tv-caption-sub', sub));
    return c;
  }

  ticker() {
    const tk = el('div', 'tv-ticker');
    tk.appendChild(el('span', 'tv-ticker-badge', t('tv.tickerBadge')));
    tk.appendChild(el('span', 'tv-ticker-text', t('tv.showName')));
    return tk;
  }

  studioBeat(captionNode, extraClass) {
    const n = this.newsFrame('tv-news-studio ' + (extraClass || ''));
    const stage = el('div', 'tv-studio');
    stage.appendChild(this.anchorBlock());
    n.appendChild(stage);
    n.appendChild(captionNode);
    n.appendChild(this.ticker());
    return n;
  }

  renderStationLogo() {
    const n = el('div', 'tv-logo-station');
    n.innerHTML = '<div class="tv-logo-icons"><span>💩</span><span class="tv-logo-tvicon">📺</span></div>'
      + '<div class="tv-logo-title"></div><div class="tv-logo-rule"></div><div class="tv-logo-sub"></div>';
    n.querySelector('.tv-logo-title').textContent = t('tv.stationName');
    n.querySelector('.tv-logo-sub').textContent = t('tv.stationSub');
    this.setGlass(n, 'on');
  }

  renderShowLogo() {
    const n = el('div', 'tv-logo-show');
    n.innerHTML = '<div class="tv-show-badge">NEWS</div><div class="tv-show-title"></div><div class="tv-show-sub"></div>';
    n.querySelector('.tv-show-title').textContent = t('tv.showName');
    n.querySelector('.tv-show-sub').textContent = t('tv.showSub');
    this.setGlass(n, 'on');
  }

  renderBigStat({ label, value, day, failed }) {
    // Full-screen number: fills the TV glass without clipping regardless of digit count.
    const n = el('div', 'tv-stat-screen');
    const head = el('div', 'tv-stat-head');
    head.appendChild(el('div', 'tv-stat-label', label));
    head.appendChild(el('div', 'tv-stat-day', '📅 ' + day));
    n.appendChild(head);
    const endVal = Math.max(0, Number(value) || 0);
    const finalText = failed ? '—' : String(endVal);
    const fitTemplate = failed ? '—' : finalText.replace(/\d/g, '8');
    const num = el('div', 'tv-stat-number');
    const valSpan = el('span', 'tv-stat-val', failed ? '—' : '0');
    num.appendChild(valSpan);
    n.appendChild(num);
    const mini = el('div', 'tv-stat-anchor');
    mini.innerHTML = drawAnchorSvg(this.data.anchor);
    n.appendChild(mini);
    this.setGlass(n, 'stat');

    const refit = () => {
      if (!n.isConnected) {
        window.removeEventListener('resize', refit);
        return;
      }
      this.fitNumber(num, valSpan, fitTemplate);
    };
    window.addEventListener('resize', refit);
    refit();
    requestAnimationFrame(() => {
      refit();
      if (!failed) this.animateCount(valSpan, endVal, refit);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refit).catch(() => {});
    }
  }

  fitNumber(node, valSpan, targetText) {
    const box = node.parentElement;
    if (!box || !valSpan) return;
    const head = box.querySelector('.tv-stat-head');
    const headH = head ? head.offsetHeight : 0;
    const boxW = box.clientWidth;
    const boxH = box.clientHeight;
    if (!boxW || !boxH) return;

    const maxW = Math.max(80, Math.floor(boxW * 0.84));
    const availH = Math.max(40, Math.floor((boxH - headH) * 0.72));
    let size = Math.max(18, Math.min(availH, Math.floor(boxH * 0.56)));

    const prevText = valSpan.textContent;
    if (targetText != null) valSpan.textContent = String(targetText);
    node.style.fontSize = size + 'px';

    // Measure untransformed layout width (offsetWidth ignores tvPop transform scale).
    const measuredW = valSpan.offsetWidth;
    if (measuredW > maxW) {
      size = Math.max(14, Math.floor(size * (maxW / measuredW) * 0.97));
      node.style.fontSize = size + 'px';
    }
    let guard = 0;
    while (valSpan.offsetWidth > maxW && size > 14 && guard < 40) {
      size = Math.max(14, size - 2);
      node.style.fontSize = size + 'px';
      guard += 1;
    }
    if (targetText != null) valSpan.textContent = prevText;
  }

  animateCount(node, target, onDone) {
    if (!node) return;
    const end = Math.max(0, Number(target) || 0);
    const start = performance.now();
    const dur = 900;
    const tick = (now) => {
      if (!node.isConnected) return;
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      node.textContent = String(Math.round(end * eased));
      if (p < 1) requestAnimationFrame(tick);
      else {
        node.textContent = String(end);
        if (typeof onDone === 'function') onDone();
      }
    };
    requestAnimationFrame(tick);
  }

  renderLbIntro() {
    const n = this.newsFrame('tv-news-lb');
    const banner = el('div', 'tv-lb-banner', '🏆 ' + t('tv.lbIntro', { day: this.data.yesterday }));
    n.appendChild(banner);
    const list = el('div', 'tv-lb-list');
    const top = this.data.board.filter((r) => r.place <= 3);
    if (!top.length) {
      list.appendChild(el('div', 'tv-lb-empty', t('tv.lbEmptyAll')));
    } else {
      const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };
      for (const r of top) {
        const row = el('div', 'tv-lb-row');
        row.appendChild(el('span', 'tv-lb-place', (medals[r.place] || '') + ' ' + t('tv.placeN', { n: r.place })));
        row.appendChild(el('span', 'tv-lb-name', reviewMask() ? '●●●' : r.name));
        row.appendChild(el('span', 'tv-lb-score', t('tv.scorePts', { score: r.score })));
        list.appendChild(row);
      }
    }
    n.appendChild(list);
    const mini = el('div', 'tv-lb-anchor');
    mini.innerHTML = drawAnchorSvg(this.data.anchor);
    n.appendChild(mini);
    n.appendChild(this.ticker());
    this.setGlass(n, 'on');
  }

  renderPlace(place, rows) {
    const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };
    const placeLabel = t('tv.placeN', { n: place });
    const line = rows.length
      ? t('tv.placeAnnounce', { place: placeLabel, names: reviewMask() ? '●●●' : formatNames(rows), score: rows[0].score })
      : t('tv.placeEmpty', { place: placeLabel });
    const n = this.studioBeat(this.caption(line), 'tv-news-place');
    const board = el('div', 'tv-place-board');
    board.appendChild(el('div', 'tv-place-medal', medals[place] || '🏅'));
    if (!rows.length) {
      board.appendChild(el('div', 'tv-place-empty', t('tv.lbEmptyPlace')));
    } else {
      for (const r of rows) {
        const row = el('div', 'tv-place-row');
        row.appendChild(el('span', 'tv-place-name', reviewMask() ? '●●●' : r.name));
        row.appendChild(el('span', 'tv-place-score', t('tv.scorePts', { score: r.score })));
        board.appendChild(row);
      }
      const primaryBd = rows.length === 1 && rows[0].breakdown
        && (Number.isFinite(Number(rows[0].breakdown.baseTimePts)) || Number.isFinite(Number(rows[0].breakdown.volPts)))
        ? rows[0].breakdown
        : null;
      if (primaryBd) {
        board.classList.add('has-bd');
        const bdBox = el('div', 'tv-place-bd');
        const b = primaryBd;
        const sign = (v) => (v < 0 ? String(v) : '+' + v);
        const sec = (cs) => ((Number(cs) || 0) / 100).toFixed(2);
        const items = [];
        items.push([t('res.row.time'), sign(Number(b.baseTimePts) || 0), Number.isFinite(Number(b.elapsedCs)) ? sec(b.elapsedCs) + 's' : '']);
        if (!b.untimed && Number(b.savedCs) > 0) items.push([t('res.row.speed'), sign(Number(b.speedBonusPts) || 0), '']);
        items.push([t('res.row.vol'), sign(Number(b.volPts) || 0), Number.isFinite(Number(b.volRatio)) ? Math.round(Number(b.volRatio) * 100) + '%' : '']);
        items.push([t('res.row.splash'), sign(Number(b.splashPts) || 0), '']);
        items.push([t('res.row.rip'), sign(Number(b.ripPts) || 0), '']);
        if (Number(b.techBonusPts) > 0) items.push([t('res.row.techBonus'), sign(Number(b.techBonusPts)), '']);
        if (Number(b.perfectDryBonus) > 0) items.push([t('res.row.bonus'), sign(Number(b.perfectDryBonus)), '']);
        if (Number(b.eggBonusPts) > 0) items.push([t('res.row.egg'), sign(Number(b.eggBonusPts)), '']);
        if (Number(b.clogPenalty) > 0) items.push([t('res.row.clog'), '-' + Number(b.clogPenalty), '']);
        if (Number(b.falseStartPenalty) > 0) items.push([t('res.row.false'), '-' + Number(b.falseStartPenalty), '']);
        for (const [label, pts, sub] of items) {
          const rEl = el('div', 'tv-score-row');
          rEl.appendChild(el('span', 'tv-score-label', label + (sub ? ' · ' + sub : '')));
          rEl.appendChild(el('span', 'tv-score-pts' + (String(pts).startsWith('-') ? ' neg' : ''), pts));
          bdBox.appendChild(rEl);
        }
        board.appendChild(bdBox);
      }
    }
    n.querySelector('.tv-studio').appendChild(board);
    this.setGlass(n, 'on');
  }


  renderReplay() {
    const d = this.data;
    const n = this.newsFrame('tv-news-replay');
    const banner = el('div', 'tv-replay-banner');
    banner.appendChild(el('div', 'tv-replay-title', t('tv.replayTitle')));
    const score = d.replay?.score;
    banner.appendChild(el('div', 'tv-replay-sub', t('tv.replaySub', {
      score: Number.isFinite(score) ? Number(score).toLocaleString() : '—',
    })));
    banner.appendChild(el('div', 'tv-replay-banner-note', t('tv.replayDisclaimer')));
    n.appendChild(banner);
    n.appendChild(this.ticker());
    this.setGlass(n, 'on');
    this.setHint(t('tv.replayHint'));

    const game = window.__wpGame || window.wellPoopGame;
    const canvas = document.getElementById('game-canvas');
    if (!canvas || !this.setEl) return;

    // Match the recorded champion viewport size when available so cross-device replays
    // keep the exact aspect ratio and deterministic physics; fall back to viewer shell.
    const meta = d.replay?.meta || {};
    const recW = Number(meta.viewW);
    const recH = Number(meta.viewH);
    const hasRecSize = Number.isFinite(recW) && Number.isFinite(recH) && recW > 0 && recH > 0;
    this._replayHasFixedRecSize = hasRecSize;

    if (!this._replayCanvasParent || canvas.parentElement === this._replayCanvasParent) {
      this._replayCanvasParent = canvas.parentElement;
      const shell = document.getElementById('app-shell');
      const r = shell ? shell.getBoundingClientRect() : canvas.getBoundingClientRect();
      this._replayGameSize = hasRecSize ? { w: recW, h: recH } : { w: r.width, h: r.height };
    } else if (hasRecSize) {
      this._replayGameSize = { w: recW, h: recH };
    }
    if (game && this._replayGameSize) game.replayViewSize = { ...this._replayGameSize };

    // Float the replay over the TV set (outside the clipped glass) so a portrait
    // picture at the original gameplay aspect ratio can extend past the TV.
    this.restoreReplayEventOverlays();
    this.setEl.querySelectorAll('.tv-replay-float').forEach((f) => f.remove());
    const frame = el('div', 'tv-replay-float');
    frame.id = 'tv-replay-float';
    this.setEl.appendChild(frame);
    frame.appendChild(canvas);
    canvas.classList.add('tv-replay-canvas');
    frame.appendChild(el('div', 'tv-replay-disclaimer', t('tv.replayDisclaimer')));
    this.mountReplayEventOverlays(frame);
    this._replayStopped = false;
    this.layoutReplayFloat();

    if (!this._replayResize) {
      this._replayResize = () => {
        if (this.root.getAttribute('data-tv-step') !== 'replay') return;
        if (!this._replayHasFixedRecSize) {
          const shell = document.getElementById('app-shell');
          const r = shell ? shell.getBoundingClientRect() : null;
          if (r && r.width > 0 && r.height > 0) {
            this._replayGameSize = { w: r.width, h: r.height };
            if (game) game.replayViewSize = { ...this._replayGameSize };
          }
          try { game?.resize?.(); } catch (_) {}
        }
        this.layoutReplayFloat();
      };
      window.addEventListener('resize', this._replayResize);
    }

    if (game && typeof game.startDailyReplay === 'function') {
      requestAnimationFrame(() => {
        try { game.resize?.(); } catch (_) {}
        game.startDailyReplay(d.replay, {
          hideHud: true,
          onDone: (info) => {
            this._replayStopped = true;
            if (info?.breakdown) this._replayComputed = info.breakdown;
            // Playback ended: go to the anchor page automatically.
            if (this.root.getAttribute('data-tv-step') === 'replay' && !this.root.classList.contains('hidden')) {
              const next = this.steps.findIndex((s) => s.id === 'praise');
              if (next >= 0) this.showStep(next);
            }
          },
        });
        this.layoutReplayFloat();
      });
    }
  }

  // Empty bands: above the HUD line the figure is clipped (nothing drawn there once
  // the HUD is hidden), and below the lever bottom labels nothing is drawn.
  replayCropBounds() {
    const W = this._replayGameSize.w;
    const H = this._replayGameSize.h;
    const hudBottom = Math.max(122, H * 0.155);
    const visualHudBottom = Math.max(158, hudBottom + 36);
    const railBottom = Math.max(H * 0.28 + 120, H * 0.84);
    // On short screens the lever titles (drawn at railTop - 36) sit above the HUD line.
    const railTop = H * 0.28;
    const leverTitleTop = railTop - 36 - 12;
    const top = Math.max(0, Math.min(visualHudBottom - 12, leverTitleTop));
    const bottom = Math.min(H, railBottom + 39 + 16);
    return { top, bottom: Math.max(top + 40, bottom), W, H };
  }

  layoutReplayFloat() {
    const frame = this.setEl?.querySelector('.tv-replay-float');
    const canvas = document.getElementById('game-canvas');
    if (!frame || !canvas || !this._replayGameSize) return;
    const ratio = this._replayGameSize.w / this._replayGameSize.h; // width / height, same as play
    const setRect = this.setEl.getBoundingClientRect();
    const glassRect = this.glass.getBoundingClientRect();
    const cabRect = (this.setEl.querySelector('.tv-cabinet') || this.glass).getBoundingClientRect();
    const view = this.root.getBoundingClientRect();
    const hintRect = this.hint ? this.hint.getBoundingClientRect() : null;

    // Reserve top band for the live-replay disclaimer bar so it never overlaps
    // the left/right lever labels on the canvas.
    const noteEl = frame.querySelector('.tv-replay-disclaimer');
    const estNoteH = noteEl ? 34 : 0;
    let picW = Math.min(glassRect.width * 0.96, view.width - 24);
    let picH = picW / ratio;
    const topLimit = view.top + 8;
    const bottomLimit = (hintRect && hintRect.height ? hintRect.top : view.bottom) - 8;
    const maxH = Math.max(140, bottomLimit - topLimit);
    const maxPicH = Math.max(100, maxH - estNoteH);
    if (picH > maxPicH) {
      picH = maxPicH;
      picW = picH * ratio;
    }
    const scale = picW / this._replayGameSize.w;

    frame.style.width = picW + 'px';
    const noteH = noteEl ? Math.ceil(noteEl.getBoundingClientRect().height || estNoteH) : 0;

    const crop = this.replayCropBounds();
    const frameH = Math.min(maxH, (crop.bottom - crop.top) * scale + noteH);
    this._replayCrop = { ...crop, scale, noteH };

    let centerY = cabRect.top + cabRect.height / 2;
    if (centerY - frameH / 2 < topLimit) centerY = topLimit + frameH / 2;
    if (centerY + frameH / 2 > bottomLimit) centerY = bottomLimit - frameH / 2;
    const centerX = glassRect.left + glassRect.width / 2;

    frame.style.height = frameH + 'px';
    frame.style.left = (centerX - setRect.left - picW / 2) + 'px';
    frame.style.top = (centerY - setRect.top - frameH / 2) + 'px';

    // Uniform scale, then shift below the disclaimer bar and crop off empty top band.
    canvas.style.width = this._replayGameSize.w + 'px';
    canvas.style.height = this._replayGameSize.h + 'px';
    canvas.style.transformOrigin = 'top left';
    canvas.style.transform = 'translateY(' + (noteH - crop.top * scale) + 'px) scale(' + scale + ')';

    // Keep event overlays inside the visible cropped picture, scaled like the canvas.
    const overlays = frame.querySelectorAll('.tv-replay-event-overlay');
    overlays.forEach((node) => {
      const isButton = node.tagName === 'BUTTON';
      node.style.bottom = '10px';
      node.style.zIndex = '8';
      node.style.transformOrigin = 'bottom center';
      if (isButton) {
        node.style.left = '50%';
        node.style.right = 'auto';
        node.style.width = 'auto';
        node.style.maxWidth = '92%';
        node.style.transform = 'translateX(-50%) scale(' + Math.max(0.62, Math.min(0.92, scale)) + ')';
      } else {
        node.style.left = '8%';
        node.style.right = '8%';
        node.style.width = 'auto';
        node.style.transform = 'scale(' + Math.max(0.72, Math.min(1, scale)) + ')';
      }
    });
  }

  // Event banners and catch buttons are DOM siblings of the canvas, not painted on it.
  // The TV replay moves only the canvas, so those overlays stayed behind the TV and
  // were blurred. Move them into the replay frame so an event that happened is readable.
  mountReplayEventOverlays(frame) {
    this.restoreReplayEventOverlays();
    const ids = ['turb-banner', 'quake-banner', 'phone-catch-btn', 'door-kick-btn'];
    this._replayOverlayHome = [];
    for (const id of ids) {
      const node = document.getElementById(id);
      if (!node || !node.parentElement) continue;
      this._replayOverlayHome.push({ node, parent: node.parentElement, next: node.nextSibling });
      node.classList.add('tv-replay-event-overlay');
      frame.appendChild(node);
    }
  }

  restoreReplayEventOverlays() {
    for (const item of this._replayOverlayHome || []) {
      item.node.classList.remove('tv-replay-event-overlay');
      item.node.classList.add('hidden');
      item.node.style.transform = '';
      item.node.style.transformOrigin = '';
      item.node.style.width = '';
      item.node.style.maxWidth = '';
      item.node.style.left = '';
      item.node.style.right = '';
      item.node.style.bottom = '';
      item.node.style.zIndex = '';
      if (item.next && item.next.parentElement === item.parent) item.parent.insertBefore(item.node, item.next);
      else item.parent.appendChild(item.node);
    }
    this._replayOverlayHome = null;
  }

  restoreReplayCanvas() {
    this.restoreReplayEventOverlays();
    const canvas = document.getElementById('game-canvas');
    // Move the canvas back to its original first-child position before removing the float frame.
    if (canvas && this._replayCanvasParent && canvas.parentElement !== this._replayCanvasParent) {
      this._replayCanvasParent.insertBefore(canvas, this._replayCanvasParent.firstChild);
    }
    this.setEl?.querySelectorAll('.tv-replay-float').forEach((f) => f.remove());
    if (this._replayResize) {
      window.removeEventListener('resize', this._replayResize);
      this._replayResize = null;
    }
    const gameRef = window.__wpGame || window.wellPoopGame;
    if (gameRef) gameRef.replayViewSize = null;
    if (canvas) {
      canvas.classList.remove('tv-replay-canvas');
      canvas.style.width = '';
      canvas.style.height = '';
      canvas.style.transform = '';
      canvas.style.transformOrigin = '';
      const parent = this._replayCanvasParent;
      if (parent && canvas.parentElement !== parent) {
        parent.insertBefore(canvas, parent.firstChild);
      }
    }
    const game = window.__wpGame || window.wellPoopGame;
    try { game?.stopDailyReplay?.({ silent: true }); } catch (_) {}
    try { game?.resize?.(); } catch (_) {}
    // Return to menu-ish idle under the TV overlay.
    try {
      if (game) {
        game.state = 'menu';
        if (game.dom?.menuScreen) game.dom.menuScreen.classList.add('hidden');
        if (game.dom?.hud) game.dom.hud.classList.add('hidden');
      }
    } catch (_) {}
    this._replayCanvasParent = null;
  }

  // Breakdown to show: computed by the replay playback itself (or its identical
  // silent pre-check when the viewer skips ahead early).
  praiseBreakdown() {
    const rp = this.data?.replay;
    if (!rp || this.data?.replayCheck?.status !== 'ok') return null;
    if (this._replayComputed && typeof this._replayComputed === 'object') {
      return { data: this._replayComputed, demo: Boolean(rp.meta?.demo) };
    }
    const pre = this.data?.replayCheck?.precheckBreakdown;
    if (pre && typeof pre === 'object') {
      return { data: pre, demo: Boolean(rp.meta?.demo) };
    }
    return null;
  }

  renderPraise() {
    const d = this.data;
    const key = praiseKeyForDay(d.today);
    const line = t(key);
    const bd = this.praiseBreakdown();
    window.__wpDailyReviewPraise = { key, line, hasBreakdown: Boolean(bd), demo: Boolean(bd?.demo) };
    if (d.replayCheck?.status !== 'ok' || !d.replay || !d.replay.samples?.length) {
      this.renderAnchorLine(line);
      return;
    }
    const n = this.studioBeat(this.caption(line), 'tv-news-praise');
    const board = el('div', 'tv-score-board');
    const head = el('div', 'tv-score-head');
    head.appendChild(el('span', 'tv-score-title', '🥇 ' + t('tv.breakdownTitle')));
    if (bd?.demo) head.appendChild(el('span', 'tv-score-demo', t('tv.breakdownDemo')));
    board.appendChild(head);
    if (!bd) {
      board.appendChild(el('div', 'tv-score-missing', t('tv.breakdownMissing')));
    } else {
      const b = bd.data;
      const rows = [];
      const sign = (v) => (v < 0 ? String(v) : '+' + v);
      const sec = (cs) => ((cs || 0) / 100).toFixed(2);
      rows.push([t('res.row.time'), sign(b.baseTimePts || 0), sec(b.elapsedCs) + 's']);
      if (!b.untimed && b.savedCs > 0) rows.push([t('res.row.speed'), sign(b.speedBonusPts || 0), '']);
      rows.push([t('res.row.vol'), sign(b.volPts || 0), Math.round((b.volRatio || 0) * 100) + '%']);
      rows.push([t('res.row.splash'), sign(b.splashPts || 0), '']);
      rows.push([t('res.row.rip'), sign(b.ripPts || 0), '']);
      if (b.techBonusPts > 0) rows.push([t('res.row.techBonus'), sign(b.techBonusPts), '']);
      if (b.perfectDryBonus > 0) rows.push([t('res.row.bonus'), sign(b.perfectDryBonus), '']);
      if (b.eggBonusPts > 0) rows.push([t('res.row.egg'), sign(b.eggBonusPts), '']);
      if (b.clogPenalty > 0) rows.push([t('res.row.clog'), '-' + b.clogPenalty, '']);
      if (b.falseStartPenalty > 0) rows.push([t('res.row.false'), '-' + b.falseStartPenalty, '']);
      for (const [label, pts, sub] of rows) {
        const row = el('div', 'tv-score-row');
        row.appendChild(el('span', 'tv-score-label', label + (sub ? ' · ' + sub : '')));
        row.appendChild(el('span', 'tv-score-pts' + (String(pts).startsWith('-') ? ' neg' : ''), pts));
        board.appendChild(row);
      }
      const total = el('div', 'tv-score-row tv-score-total');
      total.appendChild(el('span', 'tv-score-label', t('tv.breakdownTotal') + (b.rank ? ' · ' + b.rank : '')));
      total.appendChild(el('span', 'tv-score-pts', String(b.total)));
      board.appendChild(total);
    }
    board.appendChild(el('div', 'tv-score-disclaimer', t('tv.replayDisclaimer')));
    n.querySelector('.tv-studio').appendChild(board);
    this.setGlass(n, 'on');
  }

  computeScoreGapInfo(board) {
    const p1 = rowsAtPlace(board || [], 1);
    const p2 = rowsAtPlace(board || [], 2);
    const p3 = rowsAtPlace(board || [], 3);
    const s1 = p1.length ? Number(p1[0].score) : null;
    const s2 = p2.length ? Number(p2[0].score) : null;
    const s3 = p3.length ? Number(p3[0].score) : null;
    const name1 = reviewMask() ? '●●●' : formatNames(p1);
    const diff12 = (s1 != null && s2 != null) ? Math.max(0, s1 - s2) : null;
    const diff13 = (s1 != null && s3 != null) ? Math.max(0, s1 - s3) : null;
    const diff23 = (s2 != null && s3 != null) ? Math.max(0, s2 - s3) : null;

    let kind = 'solo';
    if (p1.length > 1 && s2 == null) {
      kind = s3 != null ? 'tie1_with3' : 'tie1_only';
    } else if (diff12 != null && diff13 != null) {
      kind = 'both';
    } else if (diff12 != null) {
      kind = 'second_only';
    }

    let tier = 'Solo';
    if (kind === 'tie1_with3' || kind === 'tie1_only') {
      tier = 'Tie';
    } else if (diff12 != null) {
      if (diff12 <= 30) tier = 'Photo';
      else if (diff12 <= 100) tier = 'Close';
      else if (diff12 <= 250) tier = 'Solid';
      else tier = 'Dominant';
    }

    let mainLine = '';
    if (kind === 'both') {
      mainLine = t('tv.gapMainBoth', { name1, diff12, diff13 });
    } else if (kind === 'second_only') {
      mainLine = t('tv.gapMainSecondOnly', { name1, diff12 });
    } else if (kind === 'tie1_with3') {
      mainLine = t('tv.gapMainTie1With3', { n: p1.length, s1, diff13 });
    } else if (kind === 'tie1_only') {
      mainLine = t('tv.gapMainTie1Only', { n: p1.length, s1 });
    } else {
      mainLine = t('tv.gapMainSolo', { name1, s1: s1 ?? 0 });
    }

    const subLine = t('tv.gapSub' + tier);
    const badge = t('tv.gapBadge' + tier);
    const commentKey = (kind === 'second_only') ? 'No3' : tier;
    const commentMain = t('tv.gapComment' + commentKey + 'Main');
    const commentSub = t('tv.gapComment' + commentKey + 'Sub');

    return {
      p1, p2, p3, s1, s2, s3, name1, diff12, diff13, diff23,
      kind, tier, badge, mainLine, subLine, commentMain, commentSub,
    };
  }

  renderScoreGapReport() {
    const info = this.computeScoreGapInfo(this.data?.board);
    const n = this.studioBeat(this.caption(info.mainLine, info.subLine), 'tv-news-gap');
    const board = el('div', 'tv-gap-board');
    const head = el('div', 'tv-gap-head');
    head.appendChild(el('span', 'tv-gap-title', '📊 ' + t('tv.gapTitle')));
    head.appendChild(el('span', 'tv-gap-badge', info.badge));
    board.appendChild(head);

    const addRow = (label, valText, subText) => {
      const row = el('div', 'tv-gap-row');
      const left = el('div', 'tv-gap-row-left');
      left.appendChild(el('span', 'tv-gap-label', label));
      if (subText) left.appendChild(el('span', 'tv-gap-subscores', subText));
      row.appendChild(left);
      row.appendChild(el('span', 'tv-gap-val', valText));
      board.appendChild(row);
    };

    if (info.kind === 'tie1_with3' || info.kind === 'tie1_only') {
      addRow(t('tv.gapTie1Row', { n: info.p1.length }), t('tv.scorePts', { score: info.s1 }));
      if (info.diff13 != null) {
        addRow(t('tv.gapVs3'), t('tv.gapDiffPts', { diff: info.diff13 }), `${info.s1} vs ${info.s3}`);
      }
    } else if (info.kind === 'solo') {
      addRow(t('tv.gapSoloRow'), t('tv.scorePts', { score: info.s1 ?? 0 }), info.name1);
    } else {
      if (info.diff12 != null) {
        addRow(t('tv.gapVs2'), t('tv.gapDiffPts', { diff: info.diff12 }), `${info.s1} vs ${info.s2}`);
      }
      if (info.diff13 != null) {
        addRow(t('tv.gapVs3'), t('tv.gapDiffPts', { diff: info.diff13 }), `${info.s1} vs ${info.s3}`);
      }
      if (info.diff23 != null) {
        addRow(t('tv.gap2Vs3'), t('tv.gapDiffPts', { diff: info.diff23 }), `${info.s2} vs ${info.s3}`);
      }
    }

    n.querySelector('.tv-studio').appendChild(board);
    this.setGlass(n, 'on');
  }

  renderScoreGapComment() {
    const info = this.computeScoreGapInfo(this.data?.board);
    this.renderAnchorLine(info.commentMain, info.commentSub);
  }

  renderAnchorLine(text, sub) {
    this.setGlass(this.studioBeat(this.caption(text, sub)), 'on');
  }

  renderDailySpotlight() {
    const sp = this.data?.spotlight;
    if (!sp) return;
    const locale = getLocale() || 'zh-HK';
    const c = sp.copy?.[locale] || sp.copy?.['zh-HK'];
    if (!c) return;
    const n = this.studioBeat(this.caption(c.line, c.sub), 'tv-news-spotlight');
    const board = el('div', 'tv-spotlight-board accent-' + (sp.accent || 'mint'));
    const head = el('div', 'tv-spot-head');
    head.appendChild(el('span', 'tv-spot-badge', c.badge));
    head.appendChild(el('span', 'tv-spot-icon', sp.icon || '💡'));
    board.appendChild(head);
    board.appendChild(el('div', 'tv-spot-title', c.title));
    const pts = el('div', 'tv-spot-points');
    for (const pt of (c.points || [])) {
      pts.appendChild(el('div', 'tv-spot-pt', pt));
    }
    board.appendChild(pts);
    n.querySelector('.tv-studio').appendChild(board);
    this.setGlass(n, 'on');
  }

  renderPollReminder() {
    const week = getPollWeek(0);
    const n = this.studioBeat(this.caption(t('tv.pollRemindLine'), t('tv.pollRemindSub')), 'tv-news-poll-remind');
    const board = el('div', 'tv-poll-remind-board');

    // Header badge + location tag
    const head = el('div', 'tv-poll-rem-head');
    head.appendChild(el('span', 'tv-poll-rem-badge', t('tv.pollRemindBadge')));
    head.appendChild(el('span', 'tv-poll-rem-where', t('tv.pollRemindWhere')));
    board.appendChild(head);

    // Miniature Home Menu diagram circling the exact Weekly Poll button location
    const mini = el('div', 'tv-poll-mini-home');
    const mTop = el('div', 'tv-pm-row tv-pm-header');
    mTop.innerHTML = '<span>💩 ' + t('doc.appTitle') + '</span><span class="tv-pm-pills"><i></i><i></i><i></i></span>';
    mini.appendChild(mTop);

    const mGuide = el('div', 'tv-pm-row tv-pm-guide');
    mGuide.innerHTML = '<span>👈</span><span class="tv-pm-toilet">🚽</span><span>👉</span>';
    mini.appendChild(mGuide);

    // Highlighted target: Weekly Poll Banner wrapped in animated pulsing red circle!
    const targetWrap = el('div', 'tv-pm-target-wrap');
    const targetBar = el('div', 'tv-pm-poll-bar');
    targetBar.appendChild(el('span', 'tv-pm-poll-txt', t('menu.pollBanner')));
    targetBar.appendChild(el('span', 'tv-pm-poll-badge', t('menu.pollBadge')));
    targetWrap.appendChild(targetBar);

    const ring = document.createElement('div');
    ring.className = 'tv-pm-red-ring';
    ring.setAttribute('aria-hidden', 'true');
    ring.innerHTML = '<svg viewBox="0 0 220 56" preserveAspectRatio="none">'
      + '<ellipse cx="110" cy="28" rx="104" ry="23" fill="none" stroke="#EF4444" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="14 6"/>'
      + '<ellipse cx="110" cy="28" rx="104" ry="23" fill="none" stroke="#DC2626" stroke-width="2.6" opacity="0.9"/>'
      + '</svg>';
    targetWrap.appendChild(ring);
    mini.appendChild(targetWrap);

    const pointer = el('div', 'tv-pm-pointer', t('tv.pollRemindPoint'));
    mini.appendChild(pointer);

    const mTabs = el('div', 'tv-pm-row tv-pm-tabs');
    mTabs.innerHTML = '<i class="active"></i><i></i><i></i>';
    mini.appendChild(mTabs);
    board.appendChild(mini);

    // This week's actual question teaser + instant Vote button
    const foot = el('div', 'tv-poll-rem-foot');
    const qText = week?.question?.question || '';
    if (qText) foot.appendChild(el('div', 'tv-poll-rem-q', 'Q: ' + qText));

    const voteBtn = document.createElement('button');
    voteBtn.type = 'button';
    voteBtn.className = 'tv-poll-now-btn';
    voteBtn.textContent = t('tv.pollRemindNowBtn');
    voteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.finish();
      setTimeout(() => {
        document.getElementById('open-poll-btn')?.click();
      }, 60);
    });
    foot.appendChild(voteBtn);
    board.appendChild(foot);

    n.querySelector('.tv-studio').appendChild(board);
    this.setGlass(n, 'on');
  }

  renderFridayPoll() {
    const poll = this.data.poll;
    const n = this.newsFrame('tv-news-poll');
    if (!poll) {
      n.appendChild(el('div', 'tv-poll-title', t('tv.pollFail')));
      n.appendChild(this.ticker());
      this.setGlass(n, 'on');
      return;
    }
    const q = poll.week.question;
    const { summary, counts } = poll;
    n.appendChild(el('div', 'tv-poll-title', t('tv.pollIntro')));
    n.appendChild(el('div', 'tv-poll-q', q.question));
    const opts = el('div', 'tv-poll-opts');
    (q.options || []).forEach((opt, i) => {
      const c = counts?.[i] || 0;
      const pct = summary.total ? Math.round((c / summary.total) * 100) : 0;
      const row = el('div', 'tv-poll-opt' + (summary.topIdx === i && summary.total ? ' top' : ''));
      row.appendChild(el('span', 'tv-poll-opt-label', opt));
      const bar = el('span', 'tv-poll-opt-bar');
      const fill = el('i');
      fill.style.width = pct + '%';
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el('span', 'tv-poll-opt-n', c + '（' + pct + '%）'));
      opts.appendChild(row);
    });
    n.appendChild(opts);
    if (summary.line) n.appendChild(el('div', 'tv-poll-line', summary.line));
    const mini = el('div', 'tv-poll-anchor');
    mini.innerHTML = drawAnchorSvg(this.data.anchor);
    n.appendChild(mini);
    n.appendChild(this.ticker());
    this.setGlass(n, 'on');
  }

  renderTriviaAd() {
    const item = this.data?.triviaItem;
    const tv = item ? getTriviaTvData(item) : null;
    if (!tv) {
      this.renderPowerOff();
      return;
    }
    const n = el('div', 'tv-cm-screen');

    // Vintage broadcast Commercial Break top bar
    const top = el('div', 'tv-cm-top');
    top.appendChild(el('span', 'tv-cm-live', tv.cmBadge));
    const cat = el('span', 'tv-cm-cat', tv.catLabel);
    cat.style.background = tv.catBg;
    cat.style.color = tv.catFg;
    top.appendChild(cat);
    top.appendChild(el('span', 'tv-cm-num', tv.numLabel));
    n.appendChild(top);

    // Center hero artwork + headline + concise fact
    const main = el('div', 'tv-cm-main');
    const artWrap = el('div', 'tv-cm-art');
    const img = document.createElement('img');
    img.src = tv.artUrl;
    img.alt = tv.title;
    artWrap.appendChild(img);
    main.appendChild(artWrap);

    const copy = el('div', 'tv-cm-copy');
    copy.appendChild(el('div', 'tv-cm-title', tv.title));
    copy.appendChild(el('div', 'tv-cm-body', tv.body));
    main.appendChild(copy);
    n.appendChild(main);

    // Bottom sponsor / share bar (clicks on buttons do NOT advance TV)
    const bar = el('div', 'tv-cm-bar');
    const brand = el('span', 'tv-cm-brand', tv.badge);
    const statusEl = el('span', 'tv-cm-status hidden');
    const actions = el('div', 'tv-cm-actions');

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'tv-cm-btn tv-cm-save hidden';
    saveBtn.textContent = tv.saveBtn;
    saveBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const ok = downloadTriviaPng(item);
      if (ok) {
        statusEl.textContent = '✅ PNG';
        statusEl.classList.remove('hidden');
        brand.classList.add('hidden');
      }
    });

    const shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.className = 'tv-cm-btn tv-cm-share';
    shareBtn.textContent = tv.shareBtn;
    shareBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      shareTriviaFromTv(item, {
        onStatus: (msg) => {
          statusEl.textContent = msg;
          statusEl.classList.remove('hidden');
          brand.classList.add('hidden');
        },
        onFallback: () => {
          saveBtn.classList.remove('hidden');
        },
      });
    });

    actions.appendChild(saveBtn);
    actions.appendChild(shareBtn);
    bar.appendChild(brand);
    bar.appendChild(statusEl);
    bar.appendChild(actions);
    n.appendChild(bar);

    this.setGlass(n, 'on');
    this.setHint(tv.hint);
  }

  renderPowerOff() {
    this.state = 'off';
    const n = el('div', 'tv-off-screen tv-shutting');
    n.innerHTML = '<div class="tv-shutdown-line"></div><div class="tv-off-glare"></div>';
    this.setGlass(n, 'off');
    this.setHint(t('tv.tapToMenu'));
  }

  async advance() {
    if (this.busy) return;
    const gen = this._openGen;
    this.busy = true;
    try {
      if (!this.data) await this.dataPromise;
      if (gen !== this._openGen || this.root.classList.contains('hidden')) return;
      if (!this.steps.length) this.buildSteps();

      if (this.state === 'closed') {
        this._powered = true;
        this.showStep(0);
        await new Promise((r) => setTimeout(r, 900));
        if (gen !== this._openGen || this.root.classList.contains('hidden')) return;
        if (this.step === 0) {
          this.step = 1;
          this.showStep(1);
        }
        return;
      }

      this.step += 1;
      if (this.step >= this.steps.length) {
        this.finish();
        return;
      }
      this.showStep(this.step);
    } finally {
      if (gen === this._openGen) this.busy = false;
    }
  }

  showStep(i) {
    // advance() bumps this.step before calling showStep, so read the beat on screen.
    const prevId = this.root.getAttribute('data-tv-step');
    if (prevId === 'replay' && (!this.steps[i] || this.steps[i].id !== 'replay')) {
      this.restoreReplayCanvas();
    }
    this.step = i;
    const s = this.steps[i];
    if (!s) return;
    this.state = s.id === 'off' ? 'off' : (s.id === 'power' ? 'power' : 'on');
    this.root.setAttribute('data-tv-step', s.id);
    s.render();
    if (s.id !== 'replay' && s.id !== 'triviaAd') {
      this.setHint(s.id === 'off' ? t('tv.tapToMenu') : t('tv.tapNext'));
    }
  }

  finish() {
    this._openGen += 1;
    this.busy = false;
    try { this.restoreReplayCanvas(); } catch (_) {}
    markSeen(hktDateString(0));
    this.root.classList.add('hidden');
    this.root.removeAttribute('data-tv-step');
    if (this._onKey) window.removeEventListener('keydown', this._onKey);
    this.root.setAttribute('data-tv-on', '0');
    // restoreReplayCanvas hides the menu so it stays behind the TV.
    // After the TV closes, show the menu again or the page is only the blank grid.
    try {
      const game = window.__wpGame || window.wellPoopGame;
      if (game) {
        game.state = 'menu';
        if (game.dom?.menuScreen) game.dom.menuScreen.classList.remove('hidden');
        if (game.dom?.hud) game.dom.hud.classList.add('hidden');
      }
    } catch (_) {}
  }
}

async function bootDailyReview() {
  const tv = new DailyReviewTV();
  window.__wpDailyReview = {
    openNow: (opts) => tv.openManual(opts),
    open: () => {
      try { localStorage.removeItem(SEEN_KEY); } catch (_) {}
      const u = new URL(location.href);
      u.searchParams.set('dailyReview', '1');
      location.href = u.toString();
    },
    forceFriday: () => {
      const u = new URL(location.href);
      u.searchParams.set('dailyReview', '1');
      u.searchParams.set('dailyReviewFriday', '1');
      location.href = u.toString();
    },
  };
  const openTvBtn = document.getElementById('open-tv-btn');
  if (openTvBtn && !openTvBtn.dataset.tvBound) {
    openTvBtn.dataset.tvBound = '1';
    openTvBtn.addEventListener('click', () => tv.openManual({ autoPower: true }));
  }
  if (window.__wpBetaGateReady) {
    await window.__wpBetaGateReady;
  }
  await tv.maybeStart();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => bootDailyReview());
} else {
  bootDailyReview();
}
