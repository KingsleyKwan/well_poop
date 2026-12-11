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
const DEFAULT_NAME = '無名大師';

function hktTodayString(offsetDays = 0) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(Date.now() + offsetDays * 86400000));
  return parts; // YYYY-MM-DD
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
    return name || DEFAULT_NAME;
  } catch (_) {
    return DEFAULT_NAME;
  }
}

let myKeyCache = null;
async function myKey() {
  if (!myKeyCache) myKeyCache = await getPlayerKey();
  return myKeyCache;
}

// Fire-and-forget: a failed leaderboard write must never affect gameplay.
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
        name: (name || currentDisplayName()).trim().slice(0, 12) || DEFAULT_NAME,
        score: Math.round(score),
        rank: ['S+', 'S', 'A', 'B', 'C', 'D', 'F'].includes(rank) ? rank : 'F',
      }),
      keepalive: true,
    });
  } catch (_) {}
}

async function fetchTop(day) {
  const res = await fetch(
    `${restBase()}?select=name,score,rank,player_key&day=eq.${encodeURIComponent(day)}&order=score.desc,created_at.asc&limit=10`,
    { headers: restHeaders() },
  );
  if (!res.ok) throw new Error(`leaderboard fetch ${res.status}`);
  return res.json();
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

// ── Modal UI ──────────────────────────────────────────────────────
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
  for (const [key, label] of [['today', '今日'], ['yesterday', '昨日']]) {
    const btn = el('button', `lb-tab${activeTab === key ? ' active' : ''}`, label);
    btn.type = 'button';
    btn.addEventListener('click', () => {
      activeTab = key;
      renderLeaderboard();
    });
    tabs.appendChild(btn);
  }
  body.appendChild(tabs);
  body.appendChild(el('div', 'lb-day-label', `📅 ${day} 每日挑戰 · 頭十名`));

  const listWrap = el('div', 'lb-list');
  listWrap.appendChild(el('div', 'lb-loading', '載入緊…'));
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
        el('div', 'lb-empty', activeTab === 'today' ? '今日未有人上榜，快啲做第一個！🚽' : '昨日冇人上榜。'),
      );
    } else {
      rows.forEach((row, i) => {
        const line = el('div', `lb-row${row.player_key === key ? ' lb-row-me' : ''}`);
        line.appendChild(el('span', 'lb-pos', MEDALS[i] || `${i + 1}`));
        line.appendChild(el('span', 'lb-name', row.name || DEFAULT_NAME));
        line.appendChild(el('span', 'lb-score', `${Number(row.score).toLocaleString()} 分`));
        listWrap.appendChild(line);
      });
    }
    if (standing) {
      body.appendChild(
        el('div', 'lb-my-standing', `你嘅最佳：${standing.score.toLocaleString()} 分 · 第 ${standing.position} 名`),
      );
    } else if (activeTab === 'today') {
      body.appendChild(el('div', 'lb-my-standing', '你今日未上榜——玩一局每日挑戰就會自動入榜！'));
    }
    // Name editor: leaderboard shows the player's chosen display name.
    // When still on the default name, put the editor up top with a clear
    // label — most players never find it at the bottom.
    const isDefaultName = currentDisplayName() === DEFAULT_NAME;
    const nameWrap = el('div', 'lb-name-editor');
    if (isDefaultName) {
      nameWrap.appendChild(el('div', 'lb-name-label', '✏️ 你而家用緊「無名大師」上榜，改個名啦！'));
    }
    const input = el('input', 'lb-name-input');
    input.id = 'lb-name-input';
    input.type = 'text';
    input.maxLength = 12;
    input.placeholder = '上榜顯示名（最多 12 字）';
    input.value = isDefaultName ? '' : currentDisplayName();
    const saveBtn = el('button', 'lb-name-save', '儲存名字');
    saveBtn.type = 'button';
    saveBtn.addEventListener('click', async () => {
      const name = input.value.trim().slice(0, 12);
      if (!name) return;
      window.dispatchEvent(new CustomEvent('wp-set-player-name', { detail: { name } }));
      saveBtn.textContent = '已儲存 ✓';
      // Refresh today's row name if the player already has a score today.
      const todayStanding = await fetchMyStanding(hktTodayString(0)).catch(() => null);
      if (todayStanding) {
        await submitDaily({ day: hktTodayString(0), score: todayStanding.score, rank: 'F', name });
      }
      setTimeout(renderLeaderboard, 400);
    });
    nameWrap.appendChild(input);
    nameWrap.appendChild(saveBtn);
    if (isDefaultName) {
      // Default-name players: editor goes right under the day label.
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
    listWrap.appendChild(el('div', 'lb-empty', '排行榜暫時載入唔到，遲啲再試吓啦🙏'));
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
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLeaderboard);
} else {
  initLeaderboard();
}
