/**
 * Well Poop (順暢大師) - 匿名玩法統計 (Anonymous Play Stats)
 * Fire-and-forget event counters in Supabase `well_poop_stats_events`
 * (see supabase-setup.sql §4). No names, no raw user ids: device_key is the
 * same hashed/random key the weekly poll uses, only for counting uniques.
 * Events: session_start, round_start, round_complete, share_click.
 * Each event records language = the UI language in use at that moment
 * ('zh-HK' | 'ja' | 'en'), or null if it cannot be read.
 */

import { CLOUD_CONFIG } from './cloud-config.js';
// Same module instance (same query string) that game.js / poll.js / leaderboard.js use,
// so in-game language switches are visible here.
import { getLocale } from './i18n.js?v=20261214sharesingle1';

const VOTER_ID_KEY = 'well_poop_poll_voter_id';
const AUTH_STORAGE_KEY = 'well_poop_supabase_auth';

function hktTodayString() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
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

let deviceKeyPromise = null;
function getDeviceKey() {
  if (!deviceKeyPromise) {
    deviceKeyPromise = (async () => {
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
        return 'g:anon';
      }
    })();
  }
  return deviceKeyPromise;
}

const STATS_LANGUAGES = ['zh-HK', 'ja', 'en'];

/** Language in use right now, or null (never throws, so stats cannot break the game). */
function currentLanguage() {
  try {
    const lang = getLocale();
    return STATS_LANGUAGES.includes(lang) ? lang : null;
  } catch (_) {
    return null;
  }
}

async function track(eventType, data = {}) {
  // Capture the language when the event happens, not after the async device-key lookup.
  const language = currentLanguage();
  const base = (CLOUD_CONFIG?.supabaseUrl || '').trim().replace(/\/+$/, '');
  const key = (CLOUD_CONFIG?.supabaseAnonKey || '').trim();
  if (!base || !key) return;
  try {
    const deviceKey = await getDeviceKey();
    await fetch(`${base}/rest/v1/well_poop_stats_events`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        day: hktTodayString(),
        device_key: deviceKey,
        event_type: eventType,
        mode: data.mode || null,
        chapter: Number.isInteger(data.chapter) ? data.chapter : null,
        score: Number.isFinite(data.score) ? Math.round(data.score) : null,
        rank: data.rank || null,
        splash_hits: Number.isInteger(data.splashHits) ? data.splashHits : null,
        language,
      }),
      keepalive: true,
    });
  } catch (_) {
    // Stats must never disturb gameplay.
  }
}

window.__wpStats = { track };

// session_start must record the resolved locale, never the pre-init default.
// i18n auto-inits on evaluation when the document is already parsed (normal for
// deferred modules) and otherwise on DOMContentLoaded. Wait for DOMContentLoaded
// only while the document is still loading, so the locale is always resolved first.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => track('session_start'), { once: true });
} else {
  track('session_start');
}
