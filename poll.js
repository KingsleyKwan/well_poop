import { t, tr, localizePollQuestion, onLocaleChange, applyDomI18n } from './i18n.js?v=20261231v1149b1';
/**
 * Well Poop (順暢大師) - 每星期廁所小問卷 (Weekly Toilet Poll)
 * One question per week (Fri 00:00 HKT → Thu 23:59 HKT), one vote per profile.
 * Votes live in Supabase `well_poop_poll_votes` (see supabase-setup.sql §3).
 * Question bank is deterministic from the week index, so no server schedule needed.
 */

import { CLOUD_CONFIG } from './cloud-config.js';

// First poll week starts Friday 2026-12-11 (HKT). Each week runs Fri → Thu.
const POLL_ANCHOR = '2026-12-11';
const GAME_URL = 'https://well-poop.sley.workers.dev/';
const VOTER_ID_KEY = 'well_poop_poll_voter_id';
const MY_VOTES_KEY = 'well_poop_poll_my_votes';
const AUTH_STORAGE_KEY = 'well_poop_supabase_auth';

// Question bank (Kwan's picks). majorityLines[i] shows when option i holds >= 50%;
// otherwise closeLine shows. Weeks cycle through the bank in order.
const POLL_BANK = [
  {
    id: 'washlet',
    question: '有冇人真係用過日式馬桶個清潔功能？',
    options: ['用過，好正！', '用過，唔敢再用', '未用過，唔敢試', '未見過呢啲馬桶'],
    majorityLines: [
      '原來大半人都係清潔功能嘅忠實粉絲，識享受！🫧',
      '用過一次就怕咗？嗰下水柱真係唔講得笑😅',
      '大半人都未敢試——下次去日本，勇敢一次啦！',
      '原來咁多人未見過日式馬桶，係時候去見識吓啦🇯🇵',
    ],
    closeLine: '用過定未用過，兩邊勢均力敵——你企邊邊？',
  },
  {
    id: 'lid',
    question: '沖廁冚唔冚蓋？',
    options: ['一定冚', '唔冚', '有時先冚'],
    majorityLines: [
      '冚蓋派大勝！細菌飛濺？唔存在嘅🦠🚫',
      '唔冚派贏咗——豪邁，但記得唔好放牙刷喺隔離🪥',
      '有時先冚最誠實，睇心情做人😌',
    ],
    closeLine: '冚定唔冚，票數咬得好緊！',
  },
  {
    id: 'flush-then-cover',
    question: '聽過有人話，有經驗嘅人屙完屎一定係沖咗先炆屎',
    options: ['沖咗先炆', '炆咗先沖'],
    majorityLines: [
      '沖咗先炆派大勝！有經驗嘅人，次序都好講究🚽',
      '炆咗先沖派贏咗——原來次序都有另一派😲',
    ],
    closeLine: '沖咗先炆，定炆咗先沖？兩邊票數咬得好緊！',
  },
  {
    id: 'phone',
    question: '去廁所帶唔帶手機？',
    options: ['必帶', '唔帶', '帶，但唔睇'],
    majorityLines: [
      '手機派壓倒性勝利——廁所係現代人嘅第二個書房📱',
      '唔帶手機派贏咗，呢份專注力值得尊敬🧘',
      '帶但唔睇？呢個答案最有安全感😂',
    ],
    closeLine: '帶定唔帶，呢場對決仲未分勝負！',
  },
  {
    id: 'hover',
    question: '無影凳定坐落去？你係邊派？',
    options: ['無影凳派', '坐落去派', '睇乾唔乾淨'],
    majorityLines: [
      '無影凳派大勝！大半香港人都係空中作業高手🦵',
      '坐落去派贏咗——舒服行先，瀟灑！',
      '睇乾唔乾淨先決定，最理性嘅派別👀',
    ],
    closeLine: '無影凳定坐落去？兩派票數好接近！',
  },
  {
    id: 'paper',
    question: '廁紙卷：紙頭向外定向內？',
    options: ['向外', '向內', '冇留意過'],
    majorityLines: [
      '向外派大勝！呢個先係正確掛法（唔接受反駁）🧻',
      '向內派贏咗？呢個結果好有爭議性😲',
      '冇留意過嘅人最多——原來大家都係隨緣派😂',
    ],
    closeLine: '向外定向內？呢個世紀難題仲未有答案！',
  },
  {
    id: 'lock',
    question: '屋企廁所門：鎖唔鎖？',
    options: ['一定鎖', '唔鎖', '屋企冇人先唔鎖'],
    majorityLines: [
      '鎖門派大勝！私人空間，不容侵犯🔒',
      '唔鎖派贏咗——一家人，信任最重要（但小心俾人撞入嚟）😅',
      '冇人先唔鎖，最務實嘅答案👍',
    ],
    closeLine: '鎖定唔鎖？票數好接近，屋企人意見分歧！',
  },
  {
    id: 'airplane',
    question: '有冇試過喺飛機去廁所？',
    options: ['試過', '未試過，忍到落機', '未搭過飛機'],
    majorityLines: [
      '試過嘅人最多——嗰下沖水聲，試過一次就記一世✈️',
      '忍到落機派大勝！膀胱特訓班畢業生🎓',
      '未搭過飛機嘅人最多？咁要努力儲錢去旅行啦🧳',
    ],
    closeLine: '試過定忍住？兩邊票數咬得好緊！',
  },
];

function hktTodayString() {
  // en-CA gives YYYY-MM-DD; timeZone pins it to Hong Kong regardless of device tz.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function parseDateStr(s) {
  const [y, m, d] = s.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function formatDateStr(ms) {
  const dt = new Date(ms);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function getPollWeek(offsetWeeks = 0) {
  const anchorMs = parseDateStr(POLL_ANCHOR);
  const todayMs = parseDateStr(hktTodayString());
  let index = Math.floor((todayMs - anchorMs) / (7 * DAY_MS)) + offsetWeeks;
  if (index < 0) index = 0;
  const startMs = anchorMs + index * 7 * DAY_MS;
  const question = localizePollQuestion(POLL_BANK[index % POLL_BANK.length]);
  return {
    index,
    weekId: formatDateStr(startMs),
    startLabel: formatDateStr(startMs),
    endLabel: formatDateStr(startMs + 6 * DAY_MS),
    question,
  };
}

function loadMyVotes() {
  try {
    const raw = localStorage.getItem(MY_VOTES_KEY);
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === 'object' ? obj : {};
  } catch (_) {
    return {};
  }
}

export function hasVotedCurrentPoll() {
  try {
    const week = getPollWeek(0);
    const votes = loadMyVotes();
    return Number.isInteger(votes[week.weekId]);
  } catch (_) {
    return false;
  }
}

function saveMyVote(weekId, choice) {
  try {
    const votes = loadMyVotes();
    votes[weekId] = choice;
    localStorage.setItem(MY_VOTES_KEY, JSON.stringify(votes));
  } catch (_) {}
}

async function sha256Hex(text) {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 40);
  } catch (_) {
    return null;
  }
}

async function getVoterKey() {
  // Logged-in players: stable hashed key from their Supabase user id (raw id never stored).
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const userId =
        parsed?.user?.id ||
        parsed?.currentSession?.user?.id ||
        parsed?.session?.user?.id ||
        null;
      if (userId) {
        const hashed = await sha256Hex(`well-poop-poll:${userId}`);
        if (hashed) return `u:${hashed}`;
      }
    }
  } catch (_) {}
  // Guests: persistent random id on this device/profile.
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
    return `g:anon-${Math.random().toString(36).slice(2, 14)}`;
  }
}

function supabaseBase() {
  const base = (CLOUD_CONFIG?.supabaseUrl || '').trim().replace(/\/+$/, '');
  const key = (CLOUD_CONFIG?.supabaseAnonKey || '').trim();
  return base && key ? { base, key } : null;
}

async function fetchWeekCounts(weekId) {
  const cfg = supabaseBase();
  if (!cfg) return null;
  try {
    const res = await fetch(
      `${cfg.base}/rest/v1/well_poop_poll_votes?week_id=eq.${encodeURIComponent(weekId)}&select=choice&limit=20000`,
      {
        headers: {
          apikey: cfg.key,
          Authorization: `Bearer ${cfg.key}`,
        },
      }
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

async function submitVote(weekId, choice) {
  const cfg = supabaseBase();
  if (!cfg) return { ok: false, reason: 'unconfigured' };
  const voterKey = await getVoterKey();
  try {
    const res = await fetch(`${cfg.base}/rest/v1/well_poop_poll_votes`, {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ week_id: weekId, voter_key: voterKey, choice }),
    });
    if (res.ok) return { ok: true };
    if (res.status === 409) return { ok: true, alreadyVoted: true };
    return { ok: false, reason: `http-${res.status}` };
  } catch (_) {
    return { ok: false, reason: 'network' };
  }
}

function summarize(question, counts) {
  const total = question.options.reduce((sum, _o, i) => sum + (counts?.[i] || 0), 0);
  if (!counts || total === 0) return { total, line: t('poll.noVotes') };
  let topIdx = 0;
  let topCount = -1;
  question.options.forEach((_o, i) => {
    const c = counts[i] || 0;
    if (c > topCount) {
      topCount = c;
      topIdx = i;
    }
  });
  const topShare = topCount / total;
  const line =
    topShare >= 0.5 ? question.majorityLines[topIdx] || question.closeLine : question.closeLine;
  return { total, line, topIdx, topShare };
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderResultsHtml(question, counts, myChoice, { final = false } = {}) {
  const { total, line } = summarize(question, counts);
  if (!counts) {
    return `<p class="poll-note">${t('poll.statsFail')}</p>`;
  }
  const bars = question.options
    .map((opt, i) => {
      const c = counts[i] || 0;
      const pct = total > 0 ? Math.round((c / total) * 100) : 0;
      const mine = myChoice === i;
      return `
        <div class="poll-bar-row${mine ? ' poll-bar-mine' : ''}">
          <div class="poll-bar-head">
            <span class="poll-bar-label">${escapeHtml(opt)}${mine ? ' <span class="poll-mine-tag">' + t('poll.youPicked') + '</span>' : ''}</span>
            <span class="poll-bar-pct">${pct}%</span>
          </div>
          <div class="poll-bar-track"><div class="poll-bar-fill" style="width:${pct}%"></div></div>
          <div class="poll-bar-count">${t('poll.votes', { n: c })}</div>
        </div>`;
    })
    .join('');
  return `
    ${bars}
    <p class="poll-total">${t(final ? 'poll.totalFinal' : 'poll.totalLive', { n: total })}</p>
    <p class="poll-summary">${escapeHtml(line)}</p>`;
}

class WeeklyPoll {
  constructor() {
    this.openBtn = document.getElementById('open-poll-btn');
    this.modal = document.getElementById('poll-modal');
    this.body = document.getElementById('poll-body');
    this.closeBtn = document.getElementById('close-poll-btn');
    this.busy = false;
    if (!this.openBtn || !this.modal || !this.body) return;
    this.openBtn.addEventListener('click', () => this.open());
    this.closeBtn?.addEventListener('click', () => this.close());
    this.modal.addEventListener('click', (ev) => {
      if (ev.target === this.modal) this.close();
    });
    this.refreshBadge();
  }

  refreshBadge() {
    const week = getPollWeek(0);
    const myVotes = loadMyVotes();
    const voted = Number.isInteger(myVotes[week.weekId]);
    const badge = document.getElementById('poll-btn-badge');
    if (badge) {
      badge.textContent = voted ? tr('✓ 已答') : tr('未答');
      badge.classList.toggle('poll-badge-done', voted);
    }
    this.openBtn?.classList.toggle('poll-btn-pending', !voted);
  }

  close() {
    this.modal.classList.add('hidden');
  }

  async open() {
    this.modal.classList.remove('hidden');
    await this.render();
  }

  async render() {
    window.__wellPoopPoll = this;
    const week = getPollWeek(0);
    const prevWeek = week.index > 0 ? getPollWeek(-1) : null;
    const myVotes = loadMyVotes();
    const myChoice = Number.isInteger(myVotes[week.weekId]) ? myVotes[week.weekId] : null;
    const q = week.question;

    this.body.innerHTML = `
      <p class="poll-week-label">${t('poll.weekLabel', { start: week.startLabel, end: week.endLabel })}</p>
      <h3 class="poll-question">${escapeHtml(q.question)}</h3>
      <div id="poll-main"></div>
      <div id="poll-prev"></div>
      <p class="poll-note">${t('poll.anonNote')}</p>`;

    const mainEl = document.getElementById('poll-main');
    if (myChoice === null) {
      mainEl.innerHTML = `
        <div class="poll-options">
          ${q.options
            .map(
              (opt, i) =>
                `<button class="poll-option-btn" type="button" data-choice="${i}">${escapeHtml(opt)}</button>`
            )
            .join('')}
        </div>
        <p class="poll-note">${t('poll.tapNote')}</p>`;
      mainEl.querySelectorAll('.poll-option-btn').forEach((btn) => {
        btn.addEventListener('click', () => this.vote(Number(btn.dataset.choice)));
      });
    } else {
      mainEl.innerHTML = '<p class="poll-note">' + tr('載入緊即時統計…') + '</p>';
      const counts = await fetchWeekCounts(week.weekId);
      mainEl.innerHTML =
        renderResultsHtml(q, counts, myChoice) +
        `<button id="poll-share-btn" class="secondary-btn poll-share-btn" type="button">${t('poll.shareAnswer')}</button>`;
      document
        .getElementById('poll-share-btn')
        ?.addEventListener('click', () => this.share(week, myChoice));
    }

    if (prevWeek) {
      const prevEl = document.getElementById('poll-prev');
      const prevMy = Number.isInteger(myVotes[prevWeek.weekId])
        ? myVotes[prevWeek.weekId]
        : null;
      prevEl.innerHTML = `
        <div class="poll-prev-box">
          <h4 class="poll-prev-title">${t('poll.prevTitle', { start: prevWeek.startLabel, end: prevWeek.endLabel })}</h4>
          <p class="poll-prev-question">${escapeHtml(prevWeek.question.question)}</p>
          <div id="poll-prev-results"><p class="poll-note">${t('poll.loading')}</p></div>
        </div>`;
      const prevCounts = await fetchWeekCounts(prevWeek.weekId);
      const prevResultsEl = document.getElementById('poll-prev-results');
      if (prevResultsEl) {
        prevResultsEl.innerHTML = renderResultsHtml(prevWeek.question, prevCounts, prevMy, {
          final: true,
        });
      }
    }
  }

  async vote(choice) {
    if (this.busy) return;
    this.busy = true;
    const week = getPollWeek(0);
    const mainEl = document.getElementById('poll-main');
    if (mainEl) mainEl.innerHTML = '<p class="poll-note">' + t('poll.voting') + '</p>';
    const result = await submitVote(week.weekId, choice);
    // Always lock locally so the player sees results even if the backend is unreachable.
    saveMyVote(week.weekId, choice);
    this.refreshBadge();
    this.busy = false;
    await this.render();
    if (!result.ok && mainEl) {
      const note = document.createElement('p');
      note.className = 'poll-note poll-warn';
      note.textContent = t('poll.syncWarn');
      mainEl.prepend(note);
    }
  }

  async share(week, myChoice) {
    const text = t('poll.shareText', { q: week.question.question, a: week.question.options[myChoice], url: GAME_URL });
    try {
      if (navigator.share) {
        await navigator.share({ title: t('poll.title'), text, url: GAME_URL });
        return;
      }
      throw new Error('no-share');
    } catch (_) {
      try {
        await navigator.clipboard.writeText(text);
        const btn = document.getElementById('poll-share-btn');
        if (btn) btn.textContent = t('poll.copied');
      } catch (_) {}
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new WeeklyPoll());
} else {
  new WeeklyPoll();
}


try {
  onLocaleChange(() => {
    try {
      if (window.__wellPoopPoll && typeof window.__wellPoopPoll.render === 'function') {
        window.__wellPoopPoll.render();
      }
    } catch (_) {}
  });
} catch (_) {}
