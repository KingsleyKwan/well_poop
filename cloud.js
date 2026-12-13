/**
 * Well Poop (順暢大師) - Supabase Cloud Auth & Smart-Merge Save Sync
 * Supports Google OAuth, Facebook OAuth, and Email OTP / Magic Link.
 * Guest-first: works offline or unconfigured with zero errors.
 */

import { CLOUD_CONFIG } from './cloud-config.js';

const RANK_ORDER = { 'S+': 7, S: 6, A: 5, B: 4, C: 3, D: 2, F: 1 };
const SAVE_TABLE = 'well_poop_saves';
const STORY_PASS_SCORE = 1350;
// Pinned exact version (supply-chain hygiene): never float on @2 latest.
const SUPABASE_ESM_URLS = [
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.47.10/+esm',
  'https://esm.sh/@supabase/supabase-js@2.47.10',
];

function isPlainObj(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function higherRank(rA, rB) {
  const pA = RANK_ORDER[rA] || 0;
  const pB = RANK_ORDER[rB] || 0;
  if (pA >= pB) return rA || rB || '';
  return rB || rA || '';
}

function mergeScoreRankMaps(localScores, localRanks, remoteScores, remoteRanks) {
  const scores = {};
  const ranks = {};
  const keys = new Set([
    ...Object.keys(isPlainObj(localScores) ? localScores : {}),
    ...Object.keys(isPlainObj(remoteScores) ? remoteScores : {}),
  ]);
  for (const key of keys) {
    const lScore = typeof localScores?.[key] === 'number' && Number.isFinite(localScores[key]) ? localScores[key] : null;
    const rScore = typeof remoteScores?.[key] === 'number' && Number.isFinite(remoteScores[key]) ? remoteScores[key] : null;
    const lRank = typeof localRanks?.[key] === 'string' ? localRanks[key] : '';
    const rRank = typeof remoteRanks?.[key] === 'string' ? remoteRanks[key] : '';

    if (lScore === null && rScore === null) continue;
    if (lScore !== null && (rScore === null || lScore > rScore)) {
      scores[key] = lScore;
      ranks[key] = lRank || rRank;
    } else if (rScore !== null && (lScore === null || rScore > lScore)) {
      scores[key] = rScore;
      ranks[key] = rRank || lRank;
    } else {
      scores[key] = lScore;
      ranks[key] = higherRank(lRank, rRank);
    }
  }
  return { scores, ranks };
}

/**
 * Normalize save object to guaranteed schema.
 */
export function normalizeSaveData(raw) {
  const src = isPlainObj(raw) ? raw : {};
  const bestScores = isPlainObj(src.bestScores) ? { ...src.bestScores } : {};
  const bestRanks = isPlainObj(src.bestRanks) ? { ...src.bestRanks } : {};
  const dailyScores = isPlainObj(src.dailyScores) ? { ...src.dailyScores } : {};
  const dailyRanks = isPlainObj(src.dailyRanks) ? { ...src.dailyRanks } : {};
  const unlockedTitles = Array.isArray(src.unlockedTitles)
    ? Array.from(new Set(src.unlockedTitles.filter((t) => typeof t === 'string' && t.length > 0)))
    : [];
  const playerName = typeof src.playerName === 'string' ? src.playerName.trim().slice(0, 12) : '';

  let unlockedLevel = Number.isFinite(Number(src.unlockedLevel)) ? Math.max(1, Math.min(15, Math.floor(Number(src.unlockedLevel)))) : 1;
  for (let lvl = 1; lvl <= 15; lvl++) {
    const sc = bestScores[String(lvl)] ?? bestScores[lvl];
    if (typeof sc === 'number' && sc >= STORY_PASS_SCORE) {
      unlockedLevel = Math.max(unlockedLevel, Math.min(10, lvl + 1));
    }
  }

  return {
    bestScores,
    bestRanks,
    dailyScores,
    dailyRanks,
    unlockedTitles,
    playerName,
    unlockedLevel,
    tutorialDone: Boolean(src.tutorialDone),
    ritualSeen: Boolean(src.ritualSeen),
    // 見過／玩過塞喉限制提示（每日挑戰用；舊存檔靠第二章關卡分數推斷）
    clogRuleSeen: Boolean(src.clogRuleSeen),
  };
}

/**
 * Lossless smart-merge between local device save and cloud account save.
 * Higher scores, higher ranks, union of titles, and highest unlocked chapter always win.
 */
export function mergeSaveData(localRaw, remoteRaw, fallbackName = '') {
  const local = normalizeSaveData(localRaw);
  const remote = normalizeSaveData(remoteRaw);

  const story = mergeScoreRankMaps(local.bestScores, local.bestRanks, remote.bestScores, remote.bestRanks);
  const daily = mergeScoreRankMaps(local.dailyScores, local.dailyRanks, remote.dailyScores, remote.dailyRanks);
  const unlockedTitles = Array.from(new Set([...local.unlockedTitles, ...remote.unlockedTitles]));

  const cleanFallback = typeof fallbackName === 'string' ? fallbackName.trim().slice(0, 12) : '';
  const playerName = local.playerName || remote.playerName || cleanFallback;

  let unlockedLevel = Math.max(local.unlockedLevel || 1, remote.unlockedLevel || 1);
  for (let lvl = 1; lvl <= 10; lvl++) {
    const sc = story.scores[String(lvl)];
    if (typeof sc === 'number' && sc >= STORY_PASS_SCORE) {
      unlockedLevel = Math.max(unlockedLevel, Math.min(10, lvl + 1));
    }
  }

  return {
    bestScores: story.scores,
    bestRanks: story.ranks,
    dailyScores: daily.scores,
    dailyRanks: daily.ranks,
    unlockedTitles,
    playerName,
    unlockedLevel,
    tutorialDone: Boolean(local.tutorialDone || remote.tutorialDone),
    ritualSeen: Boolean(local.ritualSeen || remote.ritualSeen),
    clogRuleSeen: Boolean(local.clogRuleSeen || remote.clogRuleSeen),
  };
}

export function getSaveProgressStats(saveData) {
  const s = normalizeSaveData(saveData);
  let passedChapters = 0;
  for (let lvl = 1; lvl <= 10; lvl++) {
    const sc = s.bestScores[String(lvl)];
    if (typeof sc === 'number' && sc >= STORY_PASS_SCORE) {
      passedChapters++;
    }
  }
  const dailyCount = Object.keys(s.dailyScores).length;
  const titlesCount = s.unlockedTitles.length;
  return { passedChapters, dailyCount, titlesCount };
}

function getProviderMeta(user) {
  if (!user) return { id: 'guest', label: '訪客', icon: '👤' };
  const raw = user.app_metadata?.provider || user.identities?.[0]?.provider || 'email';
  if (raw === 'google') return { id: 'google', label: 'Google', icon: 'G' };
  if (raw === 'facebook') return { id: 'facebook', label: 'Facebook', icon: 'f' };
  return { id: 'email', label: 'Email', icon: '📧' };
}

function getUserDisplayName(user) {
  if (!user) return '';
  const meta = user.user_metadata || {};
  const candidate = meta.full_name || meta.name || meta.user_name || (user.email ? user.email.split('@')[0] : '');
  return String(candidate || '').trim();
}

export class CloudSaveClient {
  constructor(callbacks = {}) {
    this.config = CLOUD_CONFIG;
    this.callbacks = callbacks; // { getLocalSave, onMergedSave, onStateChange, onToast }
    this.supabase = null;
    this.user = null;
    this.syncState = 'idle'; // 'unconfigured' | 'idle' | 'syncing' | 'synced' | 'offline' | 'error'
    this.lastSyncedAt = null;
    this.lastError = '';
    this.pushTimer = null;
    this.pendingSave = null;
    this.hasSyncedThisSession = false;
    this.isInitialized = false;
    this.liveProviders = null; // Detected from /auth/v1/settings when available

    window.addEventListener('online', () => {
      if (this.user && this.pendingSave) {
        this.pushSaveNow(this.pendingSave);
      }
    });
  }

  isConfigured() {
    const url = (this.config?.supabaseUrl || '').trim();
    const key = (this.config?.supabaseAnonKey || '').trim();
    return Boolean(url.startsWith('https://') && key.length > 20);
  }

  getEnabledProviders() {
    const cfgGoogle = this.config?.providers?.google !== false;
    const cfgFacebook = this.config?.providers?.facebook !== false;
    const cfgEmail = this.config?.providers?.emailOtp !== false;
    if (this.liveProviders) {
      return {
        google: cfgGoogle && Boolean(this.liveProviders.google),
        facebook: cfgFacebook && Boolean(this.liveProviders.facebook),
        emailOtp: cfgEmail && this.liveProviders.email !== false,
      };
    }
    return {
      google: cfgGoogle,
      facebook: cfgFacebook,
      emailOtp: cfgEmail,
    };
  }

  async detectLiveProviders() {
    if (!this.isConfigured()) return;
    try {
      const base = this.config.supabaseUrl.trim().replace(/\/+$/, '');
      const res = await fetch(`${base}/auth/v1/settings`, {
        headers: { apikey: this.config.supabaseAnonKey.trim() },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data && isPlainObj(data.external)) {
        this.liveProviders = {
          google: Boolean(data.external.google),
          facebook: Boolean(data.external.facebook),
          email: data.external.email !== false,
        };
        this.emitState();
      }
    } catch (_) {
      // Offline or CORS fallback: keep static CLOUD_CONFIG.providers
    }
  }

  getStateSnapshot() {
    return {
      configured: this.isConfigured(),
      user: this.user,
      displayName: getUserDisplayName(this.user),
      email: this.user?.email || '',
      provider: getProviderMeta(this.user),
      syncState: this.isConfigured() ? this.syncState : 'unconfigured',
      lastSyncedAt: this.lastSyncedAt,
      lastError: this.lastError,
      providers: this.getEnabledProviders(),
    };
  }

  emitState() {
    if (typeof this.callbacks.onStateChange === 'function') {
      this.callbacks.onStateChange(this.getStateSnapshot());
    }
  }

  emitToast(msg, tone = 'info') {
    if (typeof this.callbacks.onToast === 'function') {
      this.callbacks.onToast(msg, tone);
    }
  }

  async loadSupabaseModule() {
    let lastErr = null;
    for (const url of SUPABASE_ESM_URLS) {
      try {
        const mod = await import(/* @vite-ignore */ url);
        if (mod && typeof mod.createClient === 'function') {
          return mod;
        }
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error('無法載入 Supabase SDK');
  }

  getRedirectUrl() {
    // Strip transient share paths (/c/<code> or /p/<packed>) so OAuth returns cleanly to app root
    const path = window.location.pathname.replace(/\/(?:c|p)\/[^/]+\/?$/, '/');
    return `${window.location.origin}${path}`;
  }

  cleanAuthUrlArtifacts() {
    try {
      const url = new URL(window.location.href);
      let dirty = false;
      for (const k of ['code', 'error', 'error_code', 'error_description']) {
        if (url.searchParams.has(k)) {
          url.searchParams.delete(k);
          dirty = true;
        }
      }
      if (url.hash && (url.hash.includes('access_token=') || url.hash.includes('refresh_token=') || url.hash.includes('error='))) {
        url.hash = '';
        dirty = true;
      }
      if (dirty) {
        window.history.replaceState({}, document.title, url.toString());
      }
    } catch (_) {}
  }

  async init() {
    if (this.isInitialized) return;
    this.isInitialized = true;

    if (!this.isConfigured()) {
      this.syncState = 'unconfigured';
      this.emitState();
      return;
    }

    // Fire-and-forget live provider detection so disabled OAuth buttons auto-hide
    this.detectLiveProviders();

    try {
      const { createClient } = await this.loadSupabaseModule();
      this.supabase = createClient(this.config.supabaseUrl.trim(), this.config.supabaseAnonKey.trim(), {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: 'pkce',
          storageKey: 'well_poop_supabase_auth',
        },
      });

      const { data: { session }, error } = await this.supabase.auth.getSession();
      if (error) {
        this.lastError = error.message || '讀取登入狀態失敗';
      }
      if (session?.user) {
        this.user = session.user;
        this.cleanAuthUrlArtifacts();
        this.emitState();
        await this.syncNow({ silent: true });
      } else {
        this.cleanAuthUrlArtifacts();
        this.emitState();
      }

      this.supabase.auth.onAuthStateChange(async (event, nextSession) => {
        const prevUserId = this.user?.id || null;
        const nextUser = nextSession?.user || null;
        this.user = nextUser;

        if (event === 'SIGNED_IN' && nextUser) {
          this.cleanAuthUrlArtifacts();
          const isNewSignIn = prevUserId !== nextUser.id || !this.hasSyncedThisSession;
          this.emitState();
          if (isNewSignIn) {
            await this.syncNow({ silent: false });
          }
        } else if (event === 'SIGNED_OUT') {
          this.hasSyncedThisSession = false;
          this.syncState = 'idle';
          this.lastSyncedAt = null;
          this.lastError = '';
          this.pendingSave = null;
          this.emitState();
        } else if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
          this.emitState();
        }
      });
    } catch (err) {
      this.syncState = navigator.onLine ? 'error' : 'offline';
      this.lastError = err?.message || '雲端服務暫時未能連線';
      this.emitState();
    }
  }

  async signInWithProvider(provider) {
    if (!this.isConfigured() || !this.supabase) {
      throw new Error('雲端登入服務尚未設定');
    }
    const redirectTo = this.getRedirectUrl();
    const { error } = await this.supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo },
    });
    if (error) throw error;
  }

  async sendEmailOtp(rawEmail) {
    if (!this.isConfigured() || !this.supabase) {
      throw new Error('雲端登入服務尚未設定');
    }
    const email = String(rawEmail || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('請輸入有效嘅 Email 地址');
    }
    const { error } = await this.supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: this.getRedirectUrl(),
        shouldCreateUser: true,
      },
    });
    if (error) throw error;
    return email;
  }

  async verifyEmailOtp(rawEmail, rawToken) {
    if (!this.isConfigured() || !this.supabase) {
      throw new Error('雲端登入服務尚未設定');
    }
    const email = String(rawEmail || '').trim().toLowerCase();
    const token = String(rawToken || '').replace(/\s+/g, '');
    if (!email || token.length < 6) {
      throw new Error('請輸入電郵收到嘅 6 位數字驗證碼');
    }
    const { data, error } = await this.supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });
    if (error) throw error;
    return data;
  }

  async signOut() {
    if (!this.supabase) return;
    if (this.pushTimer) {
      clearTimeout(this.pushTimer);
      this.pushTimer = null;
    }
    const { error } = await this.supabase.auth.signOut();
    if (error) throw error;
    this.user = null;
    this.hasSyncedThisSession = false;
    this.syncState = 'idle';
    this.lastSyncedAt = null;
    this.lastError = '';
    this.emitState();
    this.emitToast('🚪 已登出帳號（本機紀錄仍會保留）');
  }

  async syncNow({ silent = false } = {}) {
    if (!this.supabase || !this.user) return null;
    if (!navigator.onLine) {
      this.syncState = 'offline';
      this.emitState();
      return null;
    }

    this.syncState = 'syncing';
    this.lastError = '';
    this.emitState();

    try {
      const localSave = normalizeSaveData(
        typeof this.callbacks.getLocalSave === 'function' ? this.callbacks.getLocalSave() : {}
      );

      const { data: row, error: fetchErr } = await this.supabase
        .from(SAVE_TABLE)
        .select('save_data, updated_at')
        .eq('user_id', this.user.id)
        .maybeSingle();

      if (fetchErr) throw fetchErr;

      const remoteSave = row?.save_data || null;
      const fallbackName = getUserDisplayName(this.user);
      const merged = mergeSaveData(localSave, remoteSave, fallbackName);

      // Push merged save back so cloud is always up-to-date
      const { error: upsertErr } = await this.supabase
        .from(SAVE_TABLE)
        .upsert(
          {
            user_id: this.user.id,
            save_data: merged,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        );

      if (upsertErr) throw upsertErr;

      this.hasSyncedThisSession = true;
      this.pendingSave = null;
      this.syncState = 'synced';
      this.lastSyncedAt = new Date();
      this.lastError = '';

      if (typeof this.callbacks.onMergedSave === 'function') {
        this.callbacks.onMergedSave(merged);
      }

      this.emitState();
      if (!silent) {
        const stats = getSaveProgressStats(merged);
        this.emitToast(
          `☁️ 雲端儲檔已合併同步！（故事 ${stats.passedChapters}/15 關 · 稱號 ${stats.titlesCount} 個）`,
          'success'
        );
      }
      return merged;
    } catch (err) {
      this.syncState = navigator.onLine ? 'error' : 'offline';
      this.lastError = err?.message || '同步失敗，請稍後再試';
      this.emitState();
      if (!silent) {
        this.emitToast(`⚠️ 雲端同步失敗：${this.lastError}`, 'error');
      }
      return null;
    }
  }

  schedulePush(saveData) {
    if (!this.supabase || !this.user) return;
    this.pendingSave = normalizeSaveData(saveData);
    if (!navigator.onLine) {
      this.syncState = 'offline';
      this.emitState();
      return;
    }
    if (this.pushTimer) clearTimeout(this.pushTimer);
    this.pushTimer = setTimeout(() => {
      this.pushTimer = null;
      if (this.pendingSave) {
        this.pushSaveNow(this.pendingSave);
      }
    }, 1100);
  }

  async pushSaveNow(saveData) {
    if (!this.supabase || !this.user) return false;
    const payload = normalizeSaveData(saveData);
    if (!navigator.onLine) {
      this.pendingSave = payload;
      this.syncState = 'offline';
      this.emitState();
      return false;
    }

    this.syncState = 'syncing';
    this.lastError = '';
    this.emitState();

    try {
      const { error } = await this.supabase
        .from(SAVE_TABLE)
        .upsert(
          {
            user_id: this.user.id,
            save_data: payload,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        );
      if (error) throw error;
      this.pendingSave = null;
      this.syncState = 'synced';
      this.lastSyncedAt = new Date();
      this.lastError = '';
      this.emitState();
      return true;
    } catch (err) {
      this.pendingSave = payload;
      this.syncState = navigator.onLine ? 'error' : 'offline';
      this.lastError = err?.message || '上傳儲檔失敗';
      this.emitState();
      return false;
    }
  }

  async deleteCloudSave() {
    if (!this.supabase || !this.user) return false;
    const { error } = await this.supabase
      .from(SAVE_TABLE)
      .delete()
      .eq('user_id', this.user.id);
    if (error) throw error;
    this.lastSyncedAt = null;
    this.syncState = 'idle';
    this.emitState();
    this.emitToast('🗑️ 已刪除雲端儲檔紀錄');
    return true;
  }
}
