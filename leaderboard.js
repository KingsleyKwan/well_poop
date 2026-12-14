import { t, tr, onLocaleChange } from './i18n.js?v=20261214sharesingle1';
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
const DEFAULT_NAME = () => tr('無名大師');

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
    return null;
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
    return name || DEFAULT_NAME();
  } catch (_) {
    return DEFAULT_NAME();
  }
}

let myKeyCache = null;
async function myKey() {
  if (!myKeyCache) myKeyCache = await getPlayerKey();
  return myKeyCache;
}

async function submitDaily({ day, score, rank, name }) {
  try {
    const playerKey = await myKey();
    if (!playerKey || !day || !Number.isFinite(score)) return;
    await fetch(`${restBase()}?on_conflict=day,player_key`, {
      method: 'POST',
      headers: restHeaders({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
      body: JSON.stringify({
        day,
        player_key: playerKey,
        name: (name || currentDisplayName()).trim().slice(0, 12) || DEFAULT_NAME(),
        score: Math.round(score),
        rank: ['S+', 'S', 'A', 'B', 'C', 'D', 'F'].includes(rank) ? rank : 'F',
      }),
      keepalive: true,
    });
  } catch (_) {}
}

async function fetchTop(day) {
  // Load the whole day so a tie on the 10th rank can still include everyone
  // who shares that score. The board then keeps every row whose competition
  // rank is 10 or better, which can be more than 10 names.
  const res = await fetch(
    `${restBase()}?select=name,score,rank,player_key&day=eq.${encodeURIComponent(day)}&order=score.desc,created_at.asc`,
    { headers: restHeaders() },
  );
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
    `${restBase()}?select=score&day=eq.${encodeURIComponent(day)}&player_key=eq.${encodeURIComponent(playerKey)}&limit=1`,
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
  return { score: myScore, position: ahead + 1 };
}

const MEDALS = ['🥇', '🥈', '🥉'];
let activeTab = 'today';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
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
    if (!rows.length) {
      listWrap.appendChild(
        el('div', 'lb-empty', activeTab === 'today' ? t('lb.emptyToday') : t('lb.emptyYesterday')),
      );
    } else {
      rows.forEach((row, i) => {
        const line = el('div', `lb-row${row.player_key === key ? ' lb-row-me' : ''}`);
        const place = Number(row.place) || i + 1;
        line.appendChild(el('span', 'lb-pos', MEDALS[place - 1] || `${place}`));
        line.appendChild(el('span', 'lb-name', row.name || DEFAULT_NAME()));
        line.appendChild(el('span', 'lb-score', t('lb.scorePts', { score: Number(row.score).toLocaleString() })));
        listWrap.appendChild(line);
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
    const isDefaultName = currentDisplayName() === DEFAULT_NAME();
    const nameWrap = el('div', 'lb-name-editor');
    if (isDefaultName) {
      nameWrap.appendChild(el('div', 'lb-name-label', t('lb.renameHint')));
    }
    const input = el('input', 'lb-name-input');
    input.id = 'lb-name-input';
    input.type = 'text';
    input.maxLength = 12;
    input.placeholder = t('lb.namePlaceholder');
    input.value = isDefaultName ? '' : currentDisplayName();
    const saveBtn = el('button', 'lb-name-save', t('lb.saveName'));
    saveBtn.type = 'button';
    saveBtn.addEventListener('click', async () => {
      const name = input.value.trim().slice(0, 12);
      if (!name) return;
      window.dispatchEvent(new CustomEvent('wp-set-player-name', { detail: { name } }));
      saveBtn.textContent = t('lb.saved');
      const todayStanding = await fetchMyStanding(hktTodayString(0)).catch(() => null);
      if (todayStanding) {
        await submitDaily({ day: hktTodayString(0), score: todayStanding.score, rank: 'F', name });
      }
      setTimeout(renderLeaderboard, 400);
    });
    nameWrap.appendChild(input);
    nameWrap.appendChild(saveBtn);
    if (isDefaultName) {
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
