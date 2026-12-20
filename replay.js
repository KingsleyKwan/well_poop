import { CLOUD_CONFIG } from './cloud-config.js';
import { getDailyChallenge } from './levels.js?v=20261217hkt';

/**
 * Daily-challenge first-place replay (local-first).
 *
 * Rules:
 * - Record every daily run's lever inputs while playing.
 * - Keep only if the result is 第一名 (competition place 1).
 * - One replay per HKT day; replace only when a new score *strictly exceeds*
 *   the stored first-place score (ties keep the older run — matches
 *   leaderboard created_at.asc / 「超越」).
 * - Retain today + yesterday only. Day-of-play = staging; next day = TV news.
 *
 * Shared storage: a first-place run is uploaded through the Supabase RPC
 * well_poop_submit_daily_replay (see supabase-daily-replays.sql). Clients can
 * only read the table directly; the RPC enforces first place, one row per HKT
 * day, strictly-higher replacement, and today + yesterday retention.
 * localStorage stays as a fallback when the cloud is unavailable.
 */

export const REPLAY_STORE_KEY = 'well_poop_daily_replay_v1';
export const REPLAY_SAMPLE_HZ = 20; // ~50ms
export const REPLAY_VERSION = 1;
/** Upload first-place replays to the shared project so every player sees them. */
export const REPLAY_CLOUD_WRITE = true;

function hktDateString(offsetDays = 0) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(Date.now() + offsetDays * 86400000));
}

function clamp01(v) {
  return Math.max(0, Math.min(1, Number(v) || 0));
}

function restHeaders(extra = {}) {
  return {
    apikey: CLOUD_CONFIG.supabaseAnonKey,
    Authorization: 'Bearer ' + CLOUD_CONFIG.supabaseAnonKey,
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...extra,
  };
}

function emptyStore() {
  return { v: REPLAY_VERSION, byDay: {} };
}

export function loadReplayStore() {
  try {
    const raw = localStorage.getItem(REPLAY_STORE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return emptyStore();
    return { v: REPLAY_VERSION, byDay: parsed.byDay && typeof parsed.byDay === 'object' ? parsed.byDay : {} };
  } catch (_) {
    return emptyStore();
  }
}

function saveReplayStore(store) {
  try {
    localStorage.setItem(REPLAY_STORE_KEY, JSON.stringify(store));
    return true;
  } catch (_) {
    return false;
  }
}

/** Drop anything older than yesterday (HKT). */
export function pruneReplayStore(store = loadReplayStore(), today = hktDateString(0), yesterday = hktDateString(-1)) {
  const keep = new Set([today, yesterday]);
  const next = emptyStore();
  for (const [day, row] of Object.entries(store.byDay || {})) {
    if (keep.has(day) && row) next.byDay[day] = row;
  }
  return next;
}

export function getLocalReplay(day) {
  const store = pruneReplayStore(loadReplayStore());
  saveReplayStore(store);
  return store.byDay[day] || null;
}

export function encodeSamples(samples) {
  const t0 = samples.length ? samples[0].t : 0;
  const out = [];
  for (const s of samples) {
    out.push([
      Math.max(0, Math.round((s.t - t0) * 1000)),
      Math.round(clamp01(s.a) * 255),
      Math.round(clamp01(s.f) * 255),
    ]);
  }
  return out;
}

export function decodeSampleAt(encoded, timeSec) {
  if (!encoded || !encoded.length) return { a: 0, f: 0 };
  const ms = Math.max(0, timeSec * 1000);
  let i = 0;
  while (i + 1 < encoded.length && encoded[i + 1][0] <= ms) i += 1;
  const cur = encoded[i];
  const next = encoded[i + 1];
  if (!next || next[0] === cur[0]) {
    return { a: cur[1] / 255, f: cur[2] / 255 };
  }
  const u = (ms - cur[0]) / (next[0] - cur[0]);
  return {
    a: (cur[1] + (next[1] - cur[1]) * u) / 255,
    f: (cur[2] + (next[2] - cur[2]) * u) / 255,
  };
}

export function createRecorder({ day, meta }) {
  const samples = [];
  let lastAt = -1;
  const minGap = 1 / REPLAY_SAMPLE_HZ;
  return {
    day,
    meta: { ...meta },
    events: [],
    push(t, a, f) {
      if (t - lastAt < minGap && samples.length) {
        samples[samples.length - 1] = { t, a: clamp01(a), f: clamp01(f) };
        return;
      }
      lastAt = t;
      samples.push({ t, a: clamp01(a), f: clamp01(f) });
    },
    event(type, t, extra = {}) {
      this.events.push({ type, t: Math.round(t * 1000), ...extra });
    },
    finish({ score, rank, breakdown }) {
      return {
        v: REPLAY_VERSION,
        day,
        score: Math.round(Number(score) || 0),
        rank: rank || 'F',
        breakdown: breakdown || null,
        meta: this.meta,
        samples: encodeSamples(samples),
        events: this.events.slice(0, 64),
        durationMs: samples.length
          ? Math.round((samples[samples.length - 1].t - samples[0].t) * 1000)
          : 0,
        savedAt: new Date().toISOString(),
      };
    },
    discard() {
      samples.length = 0;
      this.events.length = 0;
    },
  };
}

/**
 * Keep only a true first-place run.
 * standingPosition: competition place (1 = 第一名; ties share the same place).
 */
export function shouldKeepFirstPlaceReplay({ score, standingPosition, existing }) {
  const sc = Math.round(Number(score) || 0);
  if (!Number.isFinite(standingPosition) || standingPosition !== 1) {
    return { keep: false, reason: 'not_first' };
  }
  if (!existing) return { keep: true, reason: 'first_store' };
  const prev = Math.round(Number(existing.score) || 0);
  if (sc > prev) return { keep: true, reason: 'exceed_replace' };
  if (sc === prev) return { keep: false, reason: 'tie_keep_older' };
  return { keep: false, reason: 'lower_than_stored' };
}

export function storeLocalReplay(payload) {
  if (!payload?.day || !payload?.samples) return false;
  const store = pruneReplayStore(loadReplayStore());
  const existing = store.byDay[payload.day];
  if (existing && Math.round(Number(payload.score)) <= Math.round(Number(existing.score))) {
    return false;
  }
  store.byDay[payload.day] = payload;
  return saveReplayStore(pruneReplayStore(store));
}

/** Force-write for local demo / preview seeding (bypasses exceed check). */
export function seedLocalReplay(payload) {
  if (!payload?.day) return false;
  const store = pruneReplayStore(loadReplayStore());
  store.byDay[payload.day] = payload;
  return saveReplayStore(pruneReplayStore(store));
}

export function deleteLocalReplay(day) {
  const store = loadReplayStore();
  if (!store.byDay[day]) return false;
  delete store.byDay[day];
  return saveReplayStore(pruneReplayStore(store));
}

/** Payload sent to the shared table: no names, no player keys. */
export function cloudPayload(payload) {
  const meta = { ...(payload.meta || {}) };
  delete meta.name;
  delete meta.playerName;
  delete meta.player_key;
  delete meta.playerKey;
  return {
    v: payload.v || REPLAY_VERSION,
    day: payload.day,
    score: Math.round(Number(payload.score) || 0),
    rank: payload.rank || 'F',
    breakdown: payload.breakdown || null,
    meta,
    samples: payload.samples || [],
    events: Array.isArray(payload.events) ? payload.events.slice(0, 64) : [],
    durationMs: Math.max(0, Math.round(Number(payload.durationMs) || 0)),
    savedAt: payload.savedAt || new Date().toISOString(),
  };
}

/** Upload a first-place replay. Server decides whether it replaces the stored one. */
export async function submitCloudReplay(payload) {
  if (!REPLAY_CLOUD_WRITE || !CLOUD_CONFIG?.supabaseUrl || !payload?.day) return { ok: false, result: 'disabled' };
  try {
    const base = CLOUD_CONFIG.supabaseUrl.replace(/\/+$/, '');
    const body = cloudPayload(payload);
    const res = await fetch(base + '/rest/v1/rpc/well_poop_submit_daily_replay', {
      method: 'POST',
      headers: restHeaders(),
      body: JSON.stringify({
        p_day: payload.day,
        p_score: body.score,
        p_rank: body.rank,
        p_duration_ms: body.durationMs,
        p_payload: body,
      }),
      keepalive: true,
    });
    if (!res.ok) return { ok: false, result: 'http_' + res.status };
    const result = await res.json().catch(() => null);
    return { ok: true, result };
  } catch (_) {
    return { ok: false, result: 'network' };
  }
}

/**
 * After a daily round: if place 1 (ties included), keep locally and upload to
 * the shared table; otherwise drop. The shared table only replaces its row
 * when the new score is strictly higher.
 */
export async function finalizeDailyReplay({ recorder, score, rank, standingPosition, breakdown }) {
  if (!recorder) return { stored: false, reason: 'no_recorder' };
  const payload = recorder.finish({ score, rank, breakdown });
  const isFirst = Number.isFinite(standingPosition) && standingPosition === 1;
  if (!isFirst) {
    recorder.discard();
    return { stored: false, reason: 'not_first', payload };
  }
  const existing = getLocalReplay(payload.day);
  const gate = shouldKeepFirstPlaceReplay({ score, standingPosition, existing });
  const ok = gate.keep ? storeLocalReplay(payload) : false;
  // Upload whenever this run is first place on the shared board; the server
  // compares against the shared replay, which may differ from this device's copy.
  const cloud = await submitCloudReplay(payload);
  return { stored: ok, reason: gate.reason, payload, cloud };
}

/** Read-only peek at cloud replay table (safe even before table exists). */
export async function fetchCloudReplay(day) {
  if (!CLOUD_CONFIG?.supabaseUrl || !day) return null;
  try {
    const base = CLOUD_CONFIG.supabaseUrl.replace(/\/+$/, '');
    const url =
      base +
      '/rest/v1/well_poop_daily_replays?day=eq.' +
      encodeURIComponent(day) +
      '&select=day,score,rank,duration_ms,payload&limit=1';
    const res = await fetch(url, { headers: restHeaders() });
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || !rows[0]) return null;
    const row = rows[0];
    const payload = row.payload && typeof row.payload === 'object' ? row.payload : null;
    if (!payload) return null;
    return {
      ...payload,
      day: row.day || payload.day,
      score: row.score ?? payload.score,
      rank: row.rank || payload.rank,
      durationMs: row.duration_ms ?? payload.durationMs,
      source: 'cloud',
    };
  } catch (_) {
    return null;
  }
}

function isRealReplay(r) {
  return Boolean(r && Array.isArray(r.samples) && r.samples.length && !r.meta?.demo && r.source !== 'demo');
}

/**
 * Shared cloud replay first, so every player sees the same first-place run.
 * Falls back to this device's own stored replay if the cloud has none or fails.
 * Synthetic demo replays are never returned here (demo only via ?tvReplayDemo=1).
 */
export async function loadReplayForDay(day) {
  const cloud = await fetchCloudReplay(day);
  if (isRealReplay(cloud)) return cloud;
  const local = getLocalReplay(day);
  if (isRealReplay(local)) return { ...local, source: 'local' };
  return null;
}

/** Synthetic lever path for TV preview / screenshots (not a real player's run). */
export function buildDemoReplay({ day, score = 2680, rank = 'S' } = {}) {
  const dayKey = day || hktDateString(-1);
  const challenge = getDailyChallenge(new Date(dayKey + 'T12:00:00+08:00'));
  const samples = [];
  const push = (t, a, f) => samples.push({ t, a: clamp01(a), f: clamp01(f) });
  for (let t = 0; t <= 1.4; t += 0.05) push(t, 0, 0);
  for (let t = 1.4; t <= 2.2; t += 0.05) push(t, Math.min(1, (t - 1.4) / 0.6), 0);
  for (let t = 2.2; t <= 5.5; t += 0.05) {
    const u = (t - 2.2) / 3.3;
    push(t, 0.42 + Math.sin(u * Math.PI * 2) * 0.08, 0.35 + u * 0.25);
  }
  for (let t = 5.5; t <= 7.2; t += 0.05) {
    const u = (t - 5.5) / 1.7;
    push(t, 0.55 * (1 - u), 0.55 * (1 - u));
  }
  for (let t = 7.2; t <= 8.5; t += 0.05) push(t, 0.5, 0.4);
  for (let t = 8.5; t <= 10; t += 0.05) {
    const u = (t - 8.5) / 1.5;
    push(t, 0.5 * (1 - u), 0.4 * (1 - u));
  }
  return {
    v: REPLAY_VERSION,
    day: dayKey,
    score,
    rank,
    meta: {
      stoolId: challenge.stool,
      toiletId: challenge.toilet,
      waterDepthId: challenge.waterDepth,
      targetGrams: challenge.targetGrams,
      parTime: challenge.parTime,
      timeLimit: challenge.timeLimit,
      clogRestriction: Boolean(challenge.clogRestriction),
      demo: true,
    },
    samples: encodeSamples(samples),
    events: [],
    durationMs: 10000,
    savedAt: new Date().toISOString(),
    source: 'demo',
  };
}

export function hktToday(offset = 0) {
  return hktDateString(offset);
}

window.__wpReplay = {
  loadReplayForDay,
  getLocalReplay,
  seedLocalReplay,
  buildDemoReplay,
  deleteLocalReplay,
  pruneReplayStore,
  shouldKeepFirstPlaceReplay,
  submitCloudReplay,
  REPLAY_CLOUD_WRITE,
};
