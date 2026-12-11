/**
 * Well Poop (順暢大師) - Short Share Link Codec & Supabase Short-Link Helper
 * Shared between browser (game.js) and Cloudflare Worker (worker.js).
 */

import { STOOL_TYPES, TOILET_DESIGNS, WATER_DEPTHS, TITLE_CATALOG } from './levels.js';
import { CLOUD_CONFIG } from './cloud-config.js';

const STOOL_KEYS = Object.keys(STOOL_TYPES);
const TOILET_KEYS = Object.keys(TOILET_DESIGNS);
const DEPTH_KEYS = Object.keys(WATER_DEPTHS);
const RANK_LIST = ['F', 'D', 'C', 'B', 'A', 'S', 'S+'];
const CODE_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

function bytesToBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(str) {
  const b64 = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  const bin = atob(b64 + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

/**
 * Compact binary URL encoding for head-to-head challenge links (/p/<packed>).
 * Used as instant offline / fallback short link (~24–48 chars instead of 190+ query string).
 */
export function encodeCompactChallenge(data) {
  const sIdx = Math.max(0, STOOL_KEYS.indexOf(data.stoolId));
  const tIdx = Math.max(0, TOILET_KEYS.indexOf(data.toiletId));
  const wIdx = Math.max(0, DEPTH_KEYS.indexOf(data.waterDepth || 'medium'));
  const rkIdx = Math.max(0, RANK_LIST.indexOf(data.rank || 'B'));
  const bdIdx = data.badgeId ? TITLE_CATALOG.findIndex((t) => t.id === data.badgeId) : -1;

  const rawScore = Math.round(Number(data.score) || 0);
  const ver = rawScore < 0 ? 2 : 1;
  const scoreU16 = ver === 2
    ? (Math.max(-32768, Math.min(32767, rawScore)) & 0xffff)
    : Math.max(0, Math.min(65535, rawScore));
  const timeCs = Math.max(0, Math.min(65535, Math.round((Number(data.elapsed) || 0) * 100)));
  const volPct = Math.max(0, Math.min(100, Math.round(Number(data.volPct) || 0)));
  const splashHits = Math.max(0, Math.min(255, Math.round(Number(data.splashHits) || 0)));
  const ripCount = Math.max(0, Math.min(255, Math.round(Number(data.ripCount) || 0)));
  const gramsStep = Math.max(10, Math.min(120, Math.round((Number(data.targetGrams) || 200) / 5)));
  const parTime = Math.max(5, Math.min(90, Math.round(Number(data.parTime) || 14)));
  const timeLimit = Math.max(20, Math.min(120, Math.round(Number(data.timeLimit) || 45)));

  const cleanName = String(data.challengerName || '').trim().slice(0, 12);
  const nameBytes = cleanName ? new TextEncoder().encode(cleanName) : new Uint8Array(0);

  const buf = new Uint8Array(13 + nameBytes.length);
  buf[0] = (ver << 4) | (sIdx & 0x0f);
  buf[1] = ((tIdx & 0x0f) << 4) | ((wIdx & 0x03) << 2) | (rkIdx & 0x03);
  buf[2] = ((rkIdx >> 2) & 0x01) << 7 | (gramsStep & 0x7f);
  buf[3] = (scoreU16 >> 8) & 0xff;
  buf[4] = scoreU16 & 0xff;
  buf[5] = (timeCs >> 8) & 0xff;
  buf[6] = timeCs & 0xff;
  buf[7] = volPct;
  buf[8] = splashHits;
  buf[9] = ripCount;
  buf[10] = bdIdx >= 0 && bdIdx < 250 ? bdIdx : 255;
  buf[11] = parTime;
  buf[12] = timeLimit;
  if (nameBytes.length > 0) {
    buf.set(nameBytes, 13);
  }
  return bytesToBase64Url(buf);
}

export function decodeCompactChallenge(encoded) {
  try {
    const buf = base64UrlToBytes(encoded);
    if (buf.length < 13) return null;
    const ver = (buf[0] >> 4) & 0x0f;
    if (ver !== 1 && ver !== 2) return null;

    const sIdx = buf[0] & 0x0f;
    const tIdx = (buf[1] >> 4) & 0x0f;
    const wIdx = (buf[1] >> 2) & 0x03;
    const rkIdx = (((buf[2] >> 7) & 0x01) << 2) | (buf[1] & 0x03);
    const gramsStep = buf[2] & 0x7f;

    const stoolId = STOOL_KEYS[sIdx];
    const toiletId = TOILET_KEYS[tIdx];
    const waterDepth = DEPTH_KEYS[wIdx] || 'medium';
    if (!stoolId || !toiletId) return null;

    const rawScoreU16 = (buf[3] << 8) | buf[4];
    const score = ver === 2 && rawScoreU16 >= 0x8000 ? rawScoreU16 - 0x10000 : rawScoreU16;
    const timeCs = (buf[5] << 8) | buf[6];
    const volPct = Math.min(100, buf[7]);
    const splashHits = buf[8];
    const ripCount = buf[9];
    const bdIdx = buf[10];
    const parTime = Math.max(8, Math.min(45, buf[11] || 14));
    const timeLimit = Math.max(25, Math.min(90, buf[12] || 45));
    const targetGrams = Math.max(100, Math.min(400, gramsStep * 5));
    const rank = RANK_LIST[rkIdx] || 'B';
    const badgeObj = bdIdx < TITLE_CATALOG.length ? TITLE_CATALOG[bdIdx] : null;
    const nameStr = buf.length > 13 ? new TextDecoder().decode(buf.subarray(13)).trim().slice(0, 12) : '';

    return {
      stoolId,
      toiletId,
      waterDepth,
      targetGrams,
      parTime,
      timeLimit,
      score,
      rank,
      elapsed: Number((timeCs / 100).toFixed(2)),
      volPct,
      splashHits,
      ripCount,
      badgeId: badgeObj ? badgeObj.id : '',
      badgeName: badgeObj ? `${badgeObj.emoji} ${badgeObj.name}` : '',
      challengerName: nameStr || '朋友',
      dateKey: '',
    };
  } catch (_) {
    return null;
  }
}

export function generateShareCode(len = 6) {
  const arr = new Uint8Array(len);
  crypto.getRandomValues(arr);
  let out = '';
  for (let i = 0; i < len; i++) {
    out += CODE_ALPHABET[arr[i] % CODE_ALPHABET.length];
  }
  return out;
}

/**
 * Saves a short share record (+ optional 1200x630 JPEG base64 preview) to Supabase `well_poop_shares`.
 * Returns { code, hasImage } on success, or null if unavailable.
 */
export async function publishShortShare({ kind, payload, ogImageB64 = null }) {
  const base = (CLOUD_CONFIG?.supabaseUrl || '').trim().replace(/\/+$/, '');
  const key = (CLOUD_CONFIG?.supabaseAnonKey || '').trim();
  if (!base.startsWith('https://') || key.length < 20) return null;

  const cleanB64 = typeof ogImageB64 === 'string' && ogImageB64.length > 100 && ogImageB64.length <= 175000
    ? ogImageB64
    : null;

  for (let attempt = 0; attempt < 2; attempt++) {
    const code = generateShareCode(6);
    try {
      const res = await fetch(`${base}/rest/v1/well_poop_shares`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: key,
          Authorization: `Bearer ${key}`,
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          code,
          kind,
          payload,
          og_image_b64: cleanB64,
        }),
      });
      if (res.ok) {
        return { code, hasImage: Boolean(cleanB64) };
      }
      // 409 conflict on code collision -> retry once; other errors (e.g. 404 table missing) -> abort cleanly
      if (res.status !== 409) return null;
    } catch (_) {
      return null;
    }
  }
  return null;
}

/**
 * Fetches a short share record by code from Supabase `well_poop_shares`.
 */
export async function fetchShortShare(code, { includeImage = false } = {}) {
  const cleanCode = String(code || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12);
  if (cleanCode.length < 4) return null;
  const base = (CLOUD_CONFIG?.supabaseUrl || '').trim().replace(/\/+$/, '');
  const key = (CLOUD_CONFIG?.supabaseAnonKey || '').trim();
  if (!base.startsWith('https://') || key.length < 20) return null;

  const select = includeImage ? 'og_image_b64' : 'code,kind,payload,has_image';
  try {
    const res = await fetch(
      `${base}/rest/v1/well_poop_shares?code=eq.${encodeURIComponent(cleanCode)}&select=${select}&limit=1`,
      {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
        },
      }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return rows[0];
  } catch (_) {
    return null;
  }
}
