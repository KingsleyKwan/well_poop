/**
 * Well Poop (順暢大師) - Core Physics, Controls, Canvas Renderer & Game Loop
 */

import { STOOL_TYPES, TOILET_DESIGNS, WATER_DEPTHS, CAMPAIGN_LEVELS, TITLE_CATALOG, getTitleById, getDailyChallenge, getRandomChallenge } from './levels.js?v=20261214dailyclog1';
import { SoundEngine } from './audio.js?v=20261213plop2';
import { CloudSaveClient, normalizeSaveData, getSaveProgressStats } from './cloud.js?v=20261214dailyclog1';
import { encodeCompactChallenge, decodeCompactChallenge, publishShortShare } from './share-codec.js';
import { t as i18nT, tr, getLocale, setLocale, onLocaleChange, localizeStool, localizeToilet, localizeDepth, localizeLevel, localizeTitle, applyDomI18n, initI18n, canvasFontStack, withShareLang } from './i18n.js?v=20261214shareimg1';
function formatDailyDateLabel(date = new Date()) {
  const loc = getLocale();
  try {
    if (loc === 'ja') {
      return new Intl.DateTimeFormat('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Hong_Kong' }).format(date);
    }
    if (loc === 'en') {
      return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Hong_Kong' }).format(date);
    }
  } catch (_) {}
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  return i18nT('date.ymd', { y, m, d });
}


const STORAGE_KEY = 'well_poop_save_v1';
const GAME_VERSION = 'v1.8.1';
const GAME_BUILD = '20261212aq';

class WellPoopGame {
  constructor() {
    this.sound = new SoundEngine();

    // Persistent progress
    this.saveData = this.loadSave();

    // i18n: refresh menus when language changes
    try {
      initI18n();
      onLocaleChange(() => {
        try {
          applyDomI18n(document);
          if (typeof this.renderMenu === 'function') this.renderMenu();
          if (typeof this.renderDailyCard === 'function') this.renderDailyCard();
          if (typeof this.renderCustomSelectors === 'function') this.renderCustomSelectors();
          if (typeof this.renderChallengeCard === 'function') this.renderChallengeCard();
          if (typeof this.renderAccountUi === 'function') this.renderAccountUi();
          if (typeof this.updateTitlesProgressUi === 'function') this.updateTitlesProgressUi();
          if (this.lastScoreResult && typeof this.refreshSharePayload === 'function') this.refreshSharePayload();
          if (this.universalSharePayload && typeof this.buildUniversalShareText === 'function') {
            this.universalShareText = this.buildUniversalShareText(this.universalSharePayload);
            if (this.dom?.uSharePreview && !this.dom.uSharePreview.classList.contains('hidden')) {
              this.dom.uSharePreview.textContent = this.universalShareText;
            }
          }
        } catch (e) { console.warn('i18n refresh', e); }
      });
    } catch (e) { console.warn('i18n init', e); }

    // Game mode & active config (Default: Daily Random Challenge, or incoming Friend Challenge link!)
    this.incomingChallenge = this.parseSharedChallengeFromUrl();
    this.challengeDismissed = false;
    this.mode = this.incomingChallenge ? 'challenge' : 'daily'; // 'challenge' | 'daily' | 'random' | 'campaign' | 'custom'
    this.dailyChallenge = getDailyChallenge();
    this.lastRandomChallenge = null;
    this.lastScoreResult = null;
    this.lastResultSummary = '';
    this.lastShareUrl = '';
    this.shortShareCache = null; // { key, code, url, hasImage }
    this.shortShareTimer = null;
    this.uShortShareCache = null; // { key, code, url, hasImage }
    this.uShortShareTimer = null;
    this.currentLevelIdx = 0;
    this.customConfig = {
      stool: 'banana',
      toilet: 'classic',
      waterDepth: 'medium',
      targetGrams: 200,
    };

    // Active round state
    this.state = 'menu'; // 'menu' | 'playing' | 'paused' | 'result'
    this.stool = localizeStool(STOOL_TYPES.banana);
    this.toilet = TOILET_DESIGNS.classic;
    this.waterDepth = WATER_DEPTHS.medium;
    this.targetGrams = 180;
    this.parTime = 16;
    this.timeLimit = 45;

    // Live telemetry
    this.elapsed = 0;
    this.outputGrams = 0;
    this.remainingGrams = 180;
    this.dryness = 100; // 0..100 visual bar
    this.totalSplashDamage = 0; // uncapped damage: > 100 enters negative score penalty!
    this.splashHits = 0;
    this.maxSplashHeightPct = 0;
    this.ripEntryCount = 0;
    this.heavyRipCount = 0;
    this.diveScores = [];
    this.diveEntries = [];
    this.ripBonusPts = 0;
    this.strain = 0; // 0..100
    this.maxStrain = 0;
    this.overstrainedTimer = 0;
    this.overstrainCount = 0;
    this.pinchCount = 0;
    this.pinchTimestamps = [];
    this.lastPinchWarnAt = -10;
    this.lastTinyTipAt = -10;
    this.longestStreakGrams = 0;
    this.currentPieceGrams = 0;
    this.zeroSplashDrops = 0;
    this.flushing = false;
    this.flushProgress = 0;
    this.flushElapsed = 0;

    // Opening Ready -> Start sequence (pull trousers down + sit/squat down before timer begins!)
    this.prepPhase = 'active'; // 'ready' | 'active'
    this.prepTimer = 0;
    this.prepDuration = 1.40;
    this.prepSetChimed = false;
    this.goBannerTimer = 0;
    this.pendingTutorialStart = false;
    this.falseStartType = null; // null | 'pants' | 'seat'
    this.falseStartHitPants = false;
    this.falseStartHitSeat = false;
    this.falseStartPenalty = 0;
    this.falseStartGrams = 0;
    this.falseStartStains = [];
    this.lastFalseStartDripAt = 0;

    // Post-poop finishing ritual: 'poop' -> 'wipe' -> 'stand' -> 'lid' -> 'ready_flush' -> 'flushing'
    this.ritualPhase = 'poop';
    this.wipesDone = 0;
    this.wipesNeeded = 2;
    this.wipeAnimTimer = 0;
    this.standProgress = 0;
    this.standingTarget = 0;
    this.lidProgress = 0;
    this.lidTarget = 0;
    this.lastNaturalBreakTextAt = -10;
    this.ritualSwipeStart = null;

    // Ultra-rare hidden Easter eggs!
    this.enokiRollActive = false;
    this.enokiSpawnedCount = 0;
    this.enokiDiscovered = false;
    this.cornRollActive = false;
    this.cornSpawnedCount = 0;
    this.cornDiscovered = false;
    this.dragonfruitActive = false;
    this.dragonfruitAnnounced = false;
    this.noPaperTriggered = false;
    this.noPaperChoice = null;
    this.noPaperTubeShake = 0;
    this.severeTurbRoll = false;
    this.severeTurbTriggered = false;
    this.severeTurbTimer = 0;
    this.severeTurbTriggerPct = 0.38;
    this.phoneRoll = false;
    this.phoneState = 'idle'; // 'idle' | 'falling' | 'caught' | 'floor'
    this.phoneTimer = 0;
    this.phoneTriggerPct = 0.45;
    this.phoneX = 0;
    this.phoneY = 0;
    this.phoneRot = 0;
    this.phoneFade = 0;
    this.roachRoll = false;
    this.roachTriggered = false;
    this.roachActive = false;
    this.roachState = 'idle'; // 'idle' | 'entering' | 'paused' | 'fleeing' | 'squashed'
    this.roachOutcome = 'none'; // 'none' | 'squashed' | 'missed' | 'escaped'
    this.roachX = 0;
    this.roachStopX = 0;
    this.roachDir = -1;
    this.roachPauseTimer = 0;
    this.roachPauseMax = 1.15;
    this.roachFleeElapsed = 0;
    this.roachSwatTimer = 0;
    this.roachSwatX = 0;
    this.roachSwatHit = false;
    this.roachSquashFade = 0;
    this.roachLostBalance = false;
    this.roachTriggerPct = 0.4;
    this.balanceLossTimer = 0;
    this.balanceLossDir = 1;

    // 7 additional hidden Easter eggs (Blackout, Door Open, Door Knock, Earthquake, Clogged, No Water, Dragonfruit)
    this.blackoutRoll = false;
    this.blackoutTriggered = false;
    this.blackoutTimer = 0;
    this.blackoutTriggerPct = 0.4;
    this.doorOpenRoll = false;
    this.doorOpenState = 'idle'; // 'idle' | 'open' | 'kicked' | 'escaped'
    this.doorOpenTimer = 0;
    this.doorOpenTriggerPct = 0.45;
    this.knockRoll = false;
    this.knockTriggered = false;
    this.knockTimer = 0;
    this.knockTriggerPct = 0.36;
    this.quakeRoll = false;
    this.quakeTriggered = false;
    this.quakeTimer = 0;
    this.quakeTriggerPct = 0.42;
    this.cloggedRoll = false;
    this.cloggedTriggered = false;
    this.cloggedActive = false;
    this.clogPumpsDone = 0;
    this.plungerAnim = 0;
    this.noWaterTriggered = false;
    this.noWaterChoice = null;

    // New toilet scenario mechanics (Japanese bidet, Old-school bucket, Seaside waves)
    this.bidetDone = false;
    this.bidetAnimTimer = 0;
    this.bucketPourTimer = 0;
    this.oceanWavePhase = 0;
    this.oceanWaveSurge = 0;
    this.oceanWaveNoticeAt = -10;

    // Controls: 0..1
    this.aperture = 0;       // Left screen drag: 0 closed .. 1 wide open
    this.targetAperture = 0;
    this.prevAperture = 0;
    this.force = 0;          // Right screen drag: 0 relaxed .. 1 max push
    this.targetForce = 0;

    // Multi-touch pointer tracking
    this.leftPointerId = null;
    this.rightPointerId = null;
    this.keys = { w: false, s: false, up: false, down: false };
    this.rightPointerDownAt = 0;
    this.rightTapHoldTimer = 0;
    this.tutorialActive = false;
    this.tutorialStep = 'done'; // 'open' | 'push' | 'pinch' | 'done'
    this.tutorialStep3Timer = 0;
    this.forceTutorialNextRound = false;

    // Physics entities
    this.activePiece = null;
    this.fallingPieces = [];
    this.tpPieces = [];
    this.flushStreamParticles = [];
    this.droplets = [];
    this.bubbles = [];
    this.ripples = [];
    this.floatingTexts = [];
    this.waterNodes = [];
    this.waterNodeCount = 46;
    this.waterDisplacementPx = 0;
    this.extrudeAccum = 0;
    this.pelletAccum = 0;
    this.turbulenceOffset = 0;
    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.buttShockTimer = 0;
    this.expression = '😌';

    // Canvas
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.width = 400;
    this.height = 700;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.lastFrameTime = 0;
    this.rafId = null;
    this.cloudToastTimer = null;
    this.deleteCloudArmed = false;
    this.deleteCloudArmTimer = null;
    this.pendingOtpEmail = '';

    this.cloud = new CloudSaveClient({
      getLocalSave: () => this.saveData,
      onMergedSave: (merged) => {
        this.saveData = normalizeSaveData(merged);
        this.persistSave({ skipCloud: true });
        if (this.dom?.shareNameInput && this.saveData.playerName) {
          this.dom.shareNameInput.value = this.saveData.playerName;
        }
        if (this.dom?.uShareNameInput && this.saveData.playerName) {
          this.dom.uShareNameInput.value = this.saveData.playerName;
        }
        this.renderMenu();
        if (this.dom?.titlesModal && !this.dom.titlesModal.classList.contains('hidden')) {
          this.renderTitlesList();
        }
        this.renderAccountUi();
      },
      onStateChange: () => {
        this.renderAccountUi();
      },
      onToast: (msg, tone) => {
        this.showCloudToast(msg, tone);
      },
    });

    this.cacheDom();
    const versionEl = document.getElementById('game-version');
    if (versionEl) versionEl.textContent = `${GAME_VERSION} · build ${GAME_BUILD}`;

    this.bindEvents();
    this.renderMenu();
    this.renderAccountUi();
    this.cloud.init();
    this.resize();
    this.loop(performance.now());
  }

  loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return normalizeSaveData(JSON.parse(raw));
      }
    } catch (_) {}
    return normalizeSaveData({});
  }

  persistSave({ skipCloud = false } = {}) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.saveData));
    } catch (_) {}
    if (!skipCloud && this.cloud) {
      this.cloud.schedulePush(this.saveData);
    }
  }

  normalizeIncomingChallenge(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const stoolId = raw.stoolId || raw.stool;
    const toiletId = raw.toiletId || raw.toilet;
    if (!stoolId || !toiletId || !STOOL_TYPES[stoolId] || !TOILET_DESIGNS[toiletId]) return null;

    const score = Number.parseInt(String(raw.score), 10);
    if (!Number.isFinite(score)) return null;

    const waterDepth = WATER_DEPTHS[raw.waterDepth] ? raw.waterDepth : 'medium';
    const parsedGrams = Number.parseInt(String(raw.targetGrams ?? 200), 10);
    const targetGrams = Number.isFinite(parsedGrams) ? Math.max(100, Math.min(400, parsedGrams)) : 200;

    const defaultPar = Math.round(10 + (targetGrams - 160) * 0.06);
    const parsedPar = Number.parseInt(String(raw.parTime ?? defaultPar), 10);
    const parTime = Number.isFinite(parsedPar) ? Math.max(8, Math.min(45, parsedPar)) : defaultPar;

    const parsedLimit = Number.parseInt(String(raw.timeLimit ?? (parTime + 32)), 10);
    const timeLimit = Number.isFinite(parsedLimit) ? Math.max(25, Math.min(90, parsedLimit)) : parTime + 32;

    const validRanks = new Set(['S+', 'S', 'A', 'B', 'C', 'D', 'F']);
    const rank = validRanks.has(raw.rank) ? raw.rank : 'B';

    const parsedTime = Number.parseFloat(String(raw.elapsed ?? 0));
    const elapsed = Number.isFinite(parsedTime) ? Math.max(0, Math.min(180, parsedTime)) : 0;

    const parsedVol = Number.parseInt(String(raw.volPct ?? 100), 10);
    const volPct = Number.isFinite(parsedVol) ? Math.max(0, Math.min(100, parsedVol)) : 100;

    const parsedHits = Number.parseInt(String(raw.splashHits ?? 0), 10);
    const splashHits = Number.isFinite(parsedHits) ? Math.max(0, Math.min(99, parsedHits)) : 0;

    const parsedRip = Number.parseInt(String(raw.ripCount ?? 0), 10);
    const ripCount = Number.isFinite(parsedRip) ? Math.max(0, Math.min(99, parsedRip)) : 0;

    const challengerName = String(raw.challengerName || '').trim().slice(0, 12) || tr('朋友');
    const dateKey = String(raw.dateKey || '').trim().slice(0, 10);
    const rawBadgeId = String(raw.badgeId || '').trim().slice(0, 32);
    const badgeObj = rawBadgeId ? localizeTitle(getTitleById(rawBadgeId)) : null;
    // SECURITY: never trust a raw.badgeLabel from share payloads — badge text must
    // come only from our own title catalog (stored-XSS via /c/ share links).
    const badgeLabel = badgeObj ? `${badgeObj.emoji} ${badgeObj.name}` : '';

    const clampedScore = Math.max(-9999, Math.min(9999, score));
    const stoolObj = localizeStool(STOOL_TYPES[stoolId]);
    const toiletObj = localizeToilet(TOILET_DESIGNS[toiletId]);
    if (stoolObj && toiletObj) {
      document.title = i18nT('share.docTitleCh', { name: challengerName, score: clampedScore, rank, stool: stoolObj.name, toilet: toiletObj.name });
    }

    return {
      stool: stoolId,
      toilet: toiletId,
      waterDepth,
      targetGrams,
      parTime,
      timeLimit,
      score: clampedScore,
      rank,
      elapsed,
      volPct,
      splashHits,
      ripCount,
      challengerName,
      badgeLabel,
      dateKey,
    };
  }

  parseSharedChallengeFromUrl() {
    try {
      // 1. Check Worker-injected JSON payload (from /c/<code> or /p/<packed>)
      const injectedEl = document.getElementById('wp-share-data');
      if (injectedEl && injectedEl.textContent) {
        try {
          const parsed = JSON.parse(injectedEl.textContent);
          if (parsed && parsed.kind === 'challenge' && parsed.payload) {
            const norm = this.normalizeIncomingChallenge(parsed.payload);
            if (norm) return norm;
          }
        } catch (_) {}
      }

      // 2. Check compact /p/<packed> path directly
      const packedMatch = window.location.pathname.match(/\/p\/([A-Za-z0-9_-]{12,160})\/?$/);
      if (packedMatch) {
        const decoded = decodeCompactChallenge(packedMatch[1]);
        const norm = this.normalizeIncomingChallenge(decoded);
        if (norm) return norm;
      }

      // 3. Legacy query-string challenge links (?s=&t=&sc=...)
      const params = new URLSearchParams(window.location.search);
      const stoolId = params.get('s');
      const toiletId = params.get('t');
      const rawScore = params.get('sc');
      if (!stoolId || !toiletId || rawScore === null) return null;

      return this.normalizeIncomingChallenge({
        stoolId,
        toiletId,
        waterDepth: params.get('w') || 'medium',
        targetGrams: params.get('g') || '200',
        parTime: params.get('pt'),
        timeLimit: params.get('tl'),
        score: rawScore,
        rank: params.get('rk') || 'B',
        elapsed: params.get('tm') || '0',
        volPct: params.get('vp') || '100',
        splashHits: params.get('sh') || '0',
        ripCount: params.get('rp') || '0',
        challengerName: params.get('by') || '',
        dateKey: params.get('dk') || '',
        badgeId: params.get('bd') || '',
      });
    } catch (_) {
      return null;
    }
  }

  cacheDom() {
    this.dom = {
      menuScreen: document.getElementById('menu-screen'),
      hud: document.getElementById('game-hud'),
      controlsHint: document.getElementById('controls-hint'),
      resultModal: document.getElementById('result-modal'),
      modeTabs: document.querySelector('.mode-tabs'),
      challengePanel: document.getElementById('challenge-panel'),
      challengeFromPill: document.getElementById('challenge-from-pill'),
      challengeRankPill: document.getElementById('challenge-rank-pill'),
      challengeTargetScore: document.getElementById('challenge-target-score'),
      challengeStatsStrip: document.getElementById('challenge-stats-strip'),
      challengeIcons: document.getElementById('challenge-icons'),
      challengeComboTitle: document.getElementById('challenge-combo-title'),
      challengeComboTags: document.getElementById('challenge-combo-tags'),
      startChallengeBtn: document.getElementById('start-challenge-btn'),
      dismissChallengeBtn: document.getElementById('dismiss-challenge-btn'),
      dailyPanel: document.getElementById('daily-panel'),
      campaignList: document.getElementById('campaign-list'),
      customPanel: document.getElementById('custom-panel'),
      tabDaily: document.getElementById('tab-daily'),
      tabCampaign: document.getElementById('tab-campaign'),
      tabCustom: document.getElementById('tab-custom'),
      dailyDateLabel: document.getElementById('daily-date-label'),
      dailyBestBadge: document.getElementById('daily-best-badge'),
      dailyIcons: document.getElementById('daily-icons'),
      dailyComboTitle: document.getElementById('daily-combo-title'),
      dailyComboTags: document.getElementById('daily-combo-tags'),
      dailyComboDesc: document.getElementById('daily-combo-desc'),
      startDailyBtn: document.getElementById('start-daily-btn'),
      startRandomBtn: document.getElementById('start-random-btn'),
      stoolOptions: document.getElementById('stool-options'),
      toiletOptions: document.getElementById('toilet-options'),
      depthOptions: document.getElementById('depth-options'),
      startCustomBtn: document.getElementById('start-custom-btn'),

      // HUD
      hudLevelTitle: document.getElementById('hud-level-title'),
      hudTimer: document.getElementById('hud-timer'),
      hudParTime: document.getElementById('hud-par-time'),
      hudGrams: document.getElementById('hud-grams'),
      hudProgressFill: document.getElementById('hud-progress-fill'),
      hudDryness: document.getElementById('hud-dryness'),
      hudDrynessFill: document.getElementById('hud-dryness-fill'),
      hudStrainFill: document.getElementById('hud-strain-fill'),
      hudStrainPct: document.getElementById('hud-strain-pct'),
      hudStrainWrap: document.getElementById('hud-strain-wrap'),
      hudMood: document.getElementById('hud-mood'),
      hudTip: document.getElementById('hud-tip'),
      btnSound: document.getElementById('btn-sound'),
      btnMenu: document.getElementById('btn-menu'),
      btnFlush: document.getElementById('btn-flush'),

      // Post-Poop Finishing Ritual
      ritualPanel: document.getElementById('ritual-panel'),
      stepBidet: document.getElementById('step-bidet'),
      arrowBidet: document.getElementById('arrow-bidet'),
      stepWipe: document.getElementById('step-wipe'),
      stepStand: document.getElementById('step-stand'),
      stepLid: document.getElementById('step-lid'),
      stepFlush: document.getElementById('step-flush'),
      ritualDesc: document.getElementById('ritual-desc'),
      ritualActionBtn: document.getElementById('ritual-action-btn'),
      ritualFastBtn: document.getElementById('ritual-fast-btn'),
      noPaperChoices: document.getElementById('no-paper-choices'),
      noPaperRescueBtn: document.getElementById('nopaper-rescue-btn'),
      noPaperSockBtn: document.getElementById('nopaper-sock-btn'),
      noPaperYoloBtn: document.getElementById('nopaper-yolo-btn'),
      noWaterChoices: document.getElementById('no-water-choices'),
      noWaterBucketBtn: document.getElementById('nowater-bucket-btn'),
      noWaterFleeBtn: document.getElementById('nowater-flee-btn'),
      clogActionBtn: document.getElementById('clog-action-btn'),
      turbBanner: document.getElementById('turb-banner'),
      quakeBanner: document.getElementById('quake-banner'),
      phoneCatchBtn: document.getElementById('phone-catch-btn'),
      doorKickBtn: document.getElementById('door-kick-btn'),

      // Result
      resRank: document.getElementById('res-rank'),
      resTitle: document.getElementById('res-title'),
      resBadge: document.getElementById('res-badge'),
      resBadgeNew: document.getElementById('res-badge-new'),
      resTotalScore: document.getElementById('res-total-score'),
      resNextRank: document.getElementById('res-next-rank'),
      resVsCard: document.getElementById('res-vs-card'),
      resVsVerdict: document.getElementById('res-vs-verdict'),
      resVsMyScore: document.getElementById('res-vs-my-score'),
      resVsMyMeta: document.getElementById('res-vs-my-meta'),
      resVsOppWho: document.getElementById('res-vs-opp-who'),
      resVsOppScore: document.getElementById('res-vs-opp-score'),
      resVsOppMeta: document.getElementById('res-vs-opp-meta'),
      resTimeVal: document.getElementById('res-time-val'),
      resTimePts: document.getElementById('res-time-pts'),
      resSpeedBonusRow: document.getElementById('res-speed-bonus-row'),
      resSpeedBonusVal: document.getElementById('res-speed-bonus-val'),
      resSpeedBonusPts: document.getElementById('res-speed-bonus-pts'),
      resVolVal: document.getElementById('res-vol-val'),
      resVolPts: document.getElementById('res-vol-pts'),
      resSplashRow: document.getElementById('res-splash-row'),
      resSplashVal: document.getElementById('res-splash-val'),
      resSplashPts: document.getElementById('res-splash-pts'),
      resRipRow: document.getElementById('res-rip-row'),
      resRipTitle: document.getElementById('res-rip-title'),
      resRipVal: document.getElementById('res-rip-val'),
      resRipPts: document.getElementById('res-rip-pts'),
      resBonusRow: document.getElementById('res-bonus-row'),
      resBonusPts: document.getElementById('res-bonus-pts'),
      resEggRow: document.getElementById('res-egg-row'),
      resEggTitle: document.getElementById('res-egg-title'),
      resEggVal: document.getElementById('res-egg-val'),
      resEggPts: document.getElementById('res-egg-pts'),
      resFalseStartRow: document.getElementById('res-falsestart-row'),
      resFalseStartTitle: document.getElementById('res-falsestart-title'),
      resFalseStartVal: document.getElementById('res-falsestart-val'),
      resFalseStartPts: document.getElementById('res-falsestart-pts'),
      resClogRow: document.getElementById('res-clog-row'),
      resClogVal: document.getElementById('res-clog-val'),
      resClogPts: document.getElementById('res-clog-pts'),
      resNextTip: document.getElementById('res-next-tip'),
      resRetryBtn: document.getElementById('res-retry-btn'),
      resNextBtn: document.getElementById('res-next-btn'),
      resStoryFinaleBtn: document.getElementById('res-story-finale-btn'),
      resSharePreview: document.getElementById('res-share-preview'),
      resShareCardImg: document.getElementById('res-share-card-img'),
      resShareImgBtn: document.getElementById('res-share-img-btn'),
      shareNameInput: document.getElementById('share-name-input'),
      resShareBtn: document.getElementById('res-share-btn'),
      resCopyLinkBtn: document.getElementById('res-copy-link-btn'),
      resShareStatus: document.getElementById('res-share-status'),
      resMenuBtn: document.getElementById('res-menu-btn'),

      // Story Mode Pre-Chapter Briefing Modal
      storyModal: document.getElementById('story-modal'),
      closeStoryBtn: document.getElementById('close-story-btn'),
      storyChapterPill: document.getElementById('story-chapter-pill'),
      storyTimePlace: document.getElementById('story-time-place'),
      storyTitle: document.getElementById('story-title'),
      storyMoodIcon: document.getElementById('story-mood-icon'),
      storyText: document.getElementById('story-text'),
      storyComboIcons: document.getElementById('story-combo-icons'),
      storyComboName: document.getElementById('story-combo-name'),
      storyComboTags: document.getElementById('story-combo-tags'),
      storyTip: document.getElementById('story-tip'),
      storyBestRow: document.getElementById('story-best-row'),
      storyStartBtn: document.getElementById('story-start-btn'),
      storyBackBtn: document.getElementById('story-back-btn'),
      clogWarningModal: document.getElementById('clog-warning-modal'),
      clogWarningConfirmBtn: document.getElementById('clog-warning-confirm-btn'),
      clogWarningBackBtn: document.getElementById('clog-warning-back-btn'),

      // Title Collection Modal
      openTitlesBtn: document.getElementById('open-titles-btn'),
      titlesProgressPill: document.getElementById('titles-progress-pill'),
      titlesModal: document.getElementById('titles-modal'),
      closeTitlesBtn: document.getElementById('close-titles-btn'),
      titlesSummary: document.getElementById('titles-summary'),
      titlesShareAllBtn: document.getElementById('titles-share-all-btn'),
      titlesCopyAllBtn: document.getElementById('titles-copy-all-btn'),
      titlesList: document.getElementById('titles-list'),

      // Universal Share Card Preview Modal (Story Total / Whole Collection / Single Title)
      uShareModal: document.getElementById('universal-share-modal'),
      closeUShareBtn: document.getElementById('close-u-share-btn'),
      uShareTitle: document.getElementById('u-share-title'),
      uShareSub: document.getElementById('u-share-sub'),
      uShareCardImg: document.getElementById('u-share-card-img'),
      uSharePreview: document.getElementById('u-share-preview'),
      uShareNameInput: document.getElementById('u-share-name-input'),
      uShareImgBtn: document.getElementById('u-share-img-btn'),
      uShareTextBtn: document.getElementById('u-share-text-btn'),
      uShareCopyBtn: document.getElementById('u-share-copy-btn'),
      uShareStatus: document.getElementById('u-share-status'),

      // Interactive Live Tutorial Coach & How-To-Play Guide Modal
      btnHelp: document.getElementById('btn-help'),
      tutorialCoach: document.getElementById('tutorial-coach'),
      coachStepPill: document.getElementById('coach-step-pill'),
      coachSkipBtn: document.getElementById('coach-skip-btn'),
      coachTitle: document.getElementById('coach-title'),
      coachDesc: document.getElementById('coach-desc'),
      openGuideBtn: document.getElementById('open-guide-btn'),
      guideModal: document.getElementById('guide-modal'),
      closeGuideBtn: document.getElementById('close-guide-btn'),
      guidePracticeBtn: document.getElementById('guide-practice-btn'),
      guideOkBtn: document.getElementById('guide-ok-btn'),

      // Cloud Save & Account Login Modal
      openAccountBtn: document.getElementById('open-account-btn'),
      accountBtnDot: document.getElementById('account-btn-dot'),
      accountBtnLabel: document.getElementById('account-btn-label'),
      accountModal: document.getElementById('account-modal'),
      closeAccountBtn: document.getElementById('close-account-btn'),
      accStatStory: document.getElementById('acc-stat-story'),
      accStatTitles: document.getElementById('acc-stat-titles'),
      accStatDaily: document.getElementById('acc-stat-daily'),
      accountLoggedOut: document.getElementById('account-logged-out'),
      accountSetupNotice: document.getElementById('account-setup-notice'),
      authGoogleBtn: document.getElementById('auth-google-btn'),
      authFacebookBtn: document.getElementById('auth-facebook-btn'),
      authEmailDivider: document.getElementById('auth-email-divider'),
      authEmailBox: document.getElementById('auth-email-box'),
      authEmailInput: document.getElementById('auth-email-input'),
      authSendOtpBtn: document.getElementById('auth-send-otp-btn'),
      authOtpStep: document.getElementById('auth-otp-step'),
      authOtpInput: document.getElementById('auth-otp-input'),
      authVerifyOtpBtn: document.getElementById('auth-verify-otp-btn'),
      accountAuthMsg: document.getElementById('account-auth-msg'),
      accountLoggedIn: document.getElementById('account-logged-in'),
      accAvatar: document.getElementById('acc-avatar'),
      accDisplayName: document.getElementById('acc-display-name'),
      accProviderPill: document.getElementById('acc-provider-pill'),
      accEmailText: document.getElementById('acc-email-text'),
      accSyncBanner: document.getElementById('acc-sync-banner'),
      accSyncText: document.getElementById('acc-sync-text'),
      accSyncNowBtn: document.getElementById('acc-sync-now-btn'),
      accSignoutBtn: document.getElementById('acc-signout-btn'),
      accDeleteCloudBtn: document.getElementById('acc-delete-cloud-btn'),
      accountSignedinMsg: document.getElementById('account-signedin-msg'),
      cloudToast: document.getElementById('cloud-toast'),
    };
  }

  switchTab(tabName) {
    this.dom.tabDaily.classList.toggle('active', tabName === 'daily');
    this.dom.tabCampaign.classList.toggle('active', tabName === 'campaign');
    this.dom.tabCustom.classList.toggle('active', tabName === 'custom');

    this.dom.tabDaily.setAttribute('aria-selected', String(tabName === 'daily'));
    this.dom.tabCampaign.setAttribute('aria-selected', String(tabName === 'campaign'));
    this.dom.tabCustom.setAttribute('aria-selected', String(tabName === 'custom'));

    this.dom.dailyPanel.classList.toggle('hidden', tabName !== 'daily');
    this.dom.campaignList.classList.toggle('hidden', tabName !== 'campaign');
    this.dom.customPanel.classList.toggle('hidden', tabName !== 'custom');
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());
    // Leaderboard name editor (leaderboard.js) sets the shared display name
    window.addEventListener('wp-set-player-name', (e) => {
      const name = (e.detail?.name || '').trim().slice(0, 12);
      if (!name) return;
      this.saveData.playerName = name;
      this.persistSave();
      if (this.dom?.shareNameInput) this.dom.shareNameInput.value = name;
      if (this.dom?.uShareNameInput) this.dom.uShareNameInput.value = name;
    });

    // Friend Challenge Card buttons
    if (this.dom.startChallengeBtn) {
      this.dom.startChallengeBtn.addEventListener('click', () => {
        this.sound.init();
        this.startChallengeRound();
      });
    }

    if (this.dom.dismissChallengeBtn) {
      this.dom.dismissChallengeBtn.addEventListener('click', () => {
        this.challengeDismissed = true;
        this.mode = 'daily';
        this.renderMenu();
      });
    }

    // Tabs
    this.dom.tabDaily.addEventListener('click', () => {
      this.mode = 'daily';
      this.switchTab('daily');
      this.renderDailyCard();
    });

    this.dom.tabCampaign.addEventListener('click', () => {
      this.mode = 'campaign';
      this.switchTab('campaign');
    });

    this.dom.tabCustom.addEventListener('click', () => {
      this.mode = 'custom';
      this.switchTab('custom');
    });

    this.dom.startDailyBtn.addEventListener('click', () => {
      this.sound.init();
      this.tryStartDailyRound();
    });

    this.dom.startRandomBtn.addEventListener('click', () => {
      this.sound.init();
      this.startRandomRound();
    });

    this.dom.startCustomBtn.addEventListener('click', () => {
      this.sound.init();
      this.startCustomRound();
    });

    // HUD buttons
    this.dom.btnSound.addEventListener('click', () => {
      this.sound.init();
      const on = this.sound.toggle();
      this.dom.btnSound.textContent = on ? '🔊' : '🔇';
    });

    this.dom.btnMenu.addEventListener('click', () => {
      this.openMenu();
    });

    this.dom.btnFlush.addEventListener('click', () => {
      if (this.state === 'playing' && this.ritualPhase === 'poop') {
        if (this.prepPhase === 'ready') {
          this.addFloatingText(this.width * 0.5, this.height * 0.42, tr('⏳ 等 START 先開始！'), '#D97706');
          return;
        }
        this.sound.init();
        this.enterRitualPhase('manual');
      }
    });

    if (this.dom.ritualActionBtn) {
      this.dom.ritualActionBtn.addEventListener('click', () => {
        this.sound.init();
        this.performRitualAction();
      });
    }

    if (this.dom.ritualFastBtn) {
      this.dom.ritualFastBtn.addEventListener('click', () => {
        this.sound.init();
        this.fastFinishRitual();
      });
    }

    if (this.dom.noPaperRescueBtn) {
      this.dom.noPaperRescueBtn.addEventListener('click', () => {
        this.sound.init();
        this.resolveNoPaperEvent('rescue');
      });
    }
    if (this.dom.noPaperSockBtn) {
      this.dom.noPaperSockBtn.addEventListener('click', () => {
        this.sound.init();
        this.resolveNoPaperEvent('sock');
      });
    }
    if (this.dom.noPaperYoloBtn) {
      this.dom.noPaperYoloBtn.addEventListener('click', () => {
        this.sound.init();
        this.resolveNoPaperEvent('yolo');
      });
    }

    // Result buttons
    // Collapsible score-breakdown rows: tap a row to expand its full detail
    const breakdownEl = document.querySelector('.score-breakdown');
    if (breakdownEl) {
      breakdownEl.addEventListener('click', (e) => {
        const row = e.target.closest('.score-row');
        if (!row || !breakdownEl.contains(row)) return;
        const titleEl = row.querySelector('.row-title');
        if (!titleEl || !titleEl.dataset.compact) return;
        const expanded = row.classList.toggle('expanded');
        titleEl.innerHTML = '';
        titleEl.appendChild(document.createTextNode(expanded ? titleEl.dataset.full : titleEl.dataset.compact));
        const chev = document.createElement('span');
        chev.className = 'row-chev';
        chev.textContent = '▸';
        titleEl.appendChild(chev);
      });
    }

    this.dom.resRetryBtn.addEventListener('click', () => {
      this.sound.init();
      this.restartRound();
    });

    this.dom.resNextBtn.addEventListener('click', () => {
      this.sound.init();
      if (this.mode === 'campaign' && this.currentLevelIdx + 1 < CAMPAIGN_LEVELS.length) {
        if (!this.isStoryChapterUnlocked(this.currentLevelIdx + 1)) return;
        this.dom.resultModal.classList.add('hidden');
        this.openStoryBriefing(this.currentLevelIdx + 1);
      } else if (this.mode === 'daily' || this.mode === 'random' || this.mode === 'challenge') {
        this.startRandomRound();
      } else {
        this.openMenu();
      }
    });

    if (this.dom.resStoryFinaleBtn) {
      this.dom.resStoryFinaleBtn.addEventListener('click', () => {
        this.openUniversalShare({ type: 'story', unit: this.currentLevelIdx >= 10 ? 2 : 1 });
      });
    }

    if (this.dom.shareNameInput) {
      this.dom.shareNameInput.value = this.saveData.playerName || '';
      this.dom.shareNameInput.addEventListener('input', () => {
        this.saveData.playerName = this.dom.shareNameInput.value.trim().slice(0, 12);
        if (this.dom.uShareNameInput) this.dom.uShareNameInput.value = this.saveData.playerName;
        this.persistSave();
        this.refreshSharePayload();
      });
    }

    if (this.dom.resShareImgBtn) {
      this.dom.resShareImgBtn.addEventListener('click', () => {
        this.shareScorecardImage();
      });
    }

    this.dom.resShareBtn.addEventListener('click', () => {
      this.shareChallengeLink();
    });

    this.dom.resMenuBtn.addEventListener('click', () => {
      this.openMenu();
    });

    const shareGameBtn = document.getElementById('share-game-btn');
    if (shareGameBtn) {
      shareGameBtn.addEventListener('click', async () => {
        const url = withShareLang(`${window.location.origin}${window.location.pathname}`);
        const shareData = {
          title: tr('順暢大師 Well Poop'),
          text: tr('整咗隻去廁所嘅遊戲，挑戰零水花🚽'),
          url,
        };
        try {
          if (navigator.share) {
            await navigator.share(shareData);
            return;
          }
          throw new Error('no-share');
        } catch (err) {
          if (err && err.name === 'AbortError') return;
          try {
            await navigator.clipboard.writeText(url);
            const old = shareGameBtn.textContent;
            shareGameBtn.textContent = tr('✅已複製');
            setTimeout(() => { shareGameBtn.textContent = old; }, 1600);
          } catch (_) { /* clipboard unavailable: leave button as-is */ }
        }
      });
    }

    const resBackBtn = document.getElementById('res-back-btn');
    if (resBackBtn) {
      resBackBtn.addEventListener('click', () => {
        this.openMenu();
      });
    }

    // Story Mode Pre-Chapter Briefing Modal events
    if (this.dom.storyStartBtn) {
      this.dom.storyStartBtn.addEventListener('click', () => {
        this.sound.init();
        const idx = this.pendingStoryIdx ?? 0;
        // 第二章第 1 關：每次都先顯示塞喉提示圖；撳「確定」先開局。
        if (CAMPAIGN_LEVELS[idx]?.id === 11 && this.dom.clogWarningModal) {
          this.pendingClogStart = 'campaign';
          this.dom.clogWarningModal.classList.remove('hidden');
          this.dom.clogWarningConfirmBtn?.focus();
          return;
        }
        this.closeStoryBriefing();
        this.startCampaignLevel(idx);
      });
    }
    if (this.dom.clogWarningConfirmBtn) {
      this.dom.clogWarningConfirmBtn.addEventListener('click', () => {
        this.sound.init();
        this.markClogRuleSeen();
        const pending = this.pendingClogStart;
        this.pendingClogStart = null;
        this.dom.clogWarningModal?.classList.add('hidden');
        if (pending === 'daily') {
          this.startDailyRound();
          return;
        }
        const idx = this.pendingStoryIdx ?? 0;
        this.closeStoryBriefing();
        this.startCampaignLevel(idx);
      });
    }
    if (this.dom.clogWarningBackBtn) {
      this.dom.clogWarningBackBtn.addEventListener('click', () => {
        this.pendingClogStart = null;
        this.dom.clogWarningModal?.classList.add('hidden');
      });
    }
    if (this.dom.clogWarningModal) {
      this.dom.clogWarningModal.addEventListener('click', (e) => {
        if (e.target === this.dom.clogWarningModal) {
          this.pendingClogStart = null;
          this.dom.clogWarningModal.classList.add('hidden');
        }
      });
    }
    if (this.dom.closeStoryBtn) {
      this.dom.closeStoryBtn.addEventListener('click', () => this.closeStoryBriefing());
    }
    if (this.dom.storyBackBtn) {
      this.dom.storyBackBtn.addEventListener('click', () => {
        this.closeStoryBriefing();
        if (this.state !== 'menu') {
          this.openMenu();
          this.switchTab('campaign');
        }
      });
    }
    if (this.dom.storyModal) {
      this.dom.storyModal.addEventListener('click', (e) => {
        if (e.target === this.dom.storyModal) this.closeStoryBriefing();
      });
    }

    if (this.dom.openTitlesBtn) {
      this.dom.openTitlesBtn.addEventListener('click', () => {
        this.openTitlesModal();
      });
    }
    if (this.dom.closeTitlesBtn) {
      this.dom.closeTitlesBtn.addEventListener('click', () => {
        this.closeTitlesModal();
      });
    }
    if (this.dom.titlesModal) {
      this.dom.titlesModal.addEventListener('click', (e) => {
        if (e.target === this.dom.titlesModal) this.closeTitlesModal();
      });
    }
    if (this.dom.titlesShareAllBtn) {
      this.dom.titlesShareAllBtn.addEventListener('click', () => {
        this.openUniversalShare({ type: 'collection' });
      });
    }
    if (this.dom.titlesCopyAllBtn) {
      this.dom.titlesCopyAllBtn.addEventListener('click', async () => {
        const text = this.buildUniversalShareText({ type: 'collection' });
        const ok = await this.copyTextToClipboard(text);
        if (ok) {
          this.dom.titlesCopyAllBtn.textContent = tr('✅ 已複製！');
          setTimeout(() => {
            if (this.dom.titlesCopyAllBtn) this.dom.titlesCopyAllBtn.textContent = tr('📋 複製進度');
          }, 1800);
        }
      });
    }

    // Universal Share Card Preview Modal events
    if (this.dom.closeUShareBtn) {
      this.dom.closeUShareBtn.addEventListener('click', () => this.closeUniversalShare());
    }
    if (this.dom.uShareModal) {
      this.dom.uShareModal.addEventListener('click', (e) => {
        if (e.target === this.dom.uShareModal) this.closeUniversalShare();
      });
    }
    if (this.dom.uShareNameInput) {
      this.dom.uShareNameInput.value = this.saveData.playerName || '';
      this.dom.uShareNameInput.addEventListener('input', () => {
        this.saveData.playerName = this.dom.uShareNameInput.value.trim().slice(0, 12);
        if (this.dom.shareNameInput) this.dom.shareNameInput.value = this.saveData.playerName;
        this.persistSave();
        this.refreshUniversalShare();
      });
    }
    if (this.dom.uShareImgBtn) {
      this.dom.uShareImgBtn.addEventListener('click', () => this.shareUniversalImage());
    }
    if (this.dom.uShareTextBtn) {
      this.dom.uShareTextBtn.addEventListener('click', () => this.shareUniversalText());
    }
    // How-To-Play Guide Modal & Live Interactive Tutorial Coach
    if (this.dom.openGuideBtn) {
      this.dom.openGuideBtn.addEventListener('click', () => this.openGuideModal());
    }
    if (this.dom.btnHelp) {
      this.dom.btnHelp.addEventListener('click', () => this.openGuideModal());
    }
    if (this.dom.closeGuideBtn) {
      this.dom.closeGuideBtn.addEventListener('click', () => this.closeGuideModal());
    }
    if (this.dom.guideOkBtn) {
      this.dom.guideOkBtn.addEventListener('click', () => this.closeGuideModal());
    }
    if (this.dom.guideModal) {
      this.dom.guideModal.addEventListener('click', (e) => {
        if (e.target === this.dom.guideModal) this.closeGuideModal();
      });
    }
    if (this.dom.guidePracticeBtn) {
      this.dom.guidePracticeBtn.addEventListener('click', () => {
        this.sound.init();
        this.closeGuideModal();
        this.forceTutorialNextRound = true;
        this.startCampaignLevel(0);
      });
    }
    if (this.dom.coachSkipBtn) {
      this.dom.coachSkipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.dismissTutorialCoach();
      });
    }

    // Cloud Save & Account Login Modal
    if (this.dom.openAccountBtn) {
      this.dom.openAccountBtn.addEventListener('click', () => this.openAccountModal());
    }
    if (this.dom.closeAccountBtn) {
      this.dom.closeAccountBtn.addEventListener('click', () => this.closeAccountModal());
    }
    if (this.dom.accountModal) {
      this.dom.accountModal.addEventListener('click', (e) => {
        if (e.target === this.dom.accountModal) this.closeAccountModal();
      });
    }
    if (this.dom.authGoogleBtn) {
      this.dom.authGoogleBtn.addEventListener('click', () => this.handleOAuthLogin('google'));
    }
    if (this.dom.authFacebookBtn) {
      this.dom.authFacebookBtn.addEventListener('click', () => this.handleOAuthLogin('facebook'));
    }
    if (this.dom.authSendOtpBtn) {
      this.dom.authSendOtpBtn.addEventListener('click', () => this.handleSendEmailOtp());
    }
    if (this.dom.authEmailInput) {
      this.dom.authEmailInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.handleSendEmailOtp();
        }
      });
    }
    if (this.dom.authVerifyOtpBtn) {
      this.dom.authVerifyOtpBtn.addEventListener('click', () => this.handleVerifyEmailOtp());
    }
    if (this.dom.authOtpInput) {
      this.dom.authOtpInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.handleVerifyEmailOtp();
        }
      });
    }
    if (this.dom.accSyncNowBtn) {
      this.dom.accSyncNowBtn.addEventListener('click', () => this.handleManualCloudSync());
    }
    if (this.dom.accSignoutBtn) {
      this.dom.accSignoutBtn.addEventListener('click', () => this.handleCloudSignOut());
    }
    if (this.dom.accDeleteCloudBtn) {
      this.dom.accDeleteCloudBtn.addEventListener('click', () => this.handleDeleteCloudSave());
    }

    if (this.dom.phoneCatchBtn) {
      this.dom.phoneCatchBtn.addEventListener('click', () => {
        this.sound.init();
        this.catchFallingPhone();
      });
    }
    if (this.dom.doorKickBtn) {
      this.dom.doorKickBtn.addEventListener('click', () => {
        this.sound.init();
        this.kickDoorShut();
      });
    }
    if (this.dom.noWaterBucketBtn) {
      this.dom.noWaterBucketBtn.addEventListener('click', () => {
        this.sound.init();
        this.resolveNoWaterEvent('bucket');
      });
    }
    if (this.dom.noWaterFleeBtn) {
      this.dom.noWaterFleeBtn.addEventListener('click', () => {
        this.sound.init();
        this.resolveNoWaterEvent('flee');
      });
    }
    if (this.dom.clogActionBtn) {
      this.dom.clogActionBtn.addEventListener('click', () => {
        this.sound.init();
        this.pumpPlunger();
      });
    }

    // Dual-side multi-touch & pointer controls on canvas
    const stage = this.canvas;
    stage.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    window.addEventListener('pointermove', (e) => this.onPointerMove(e));
    window.addEventListener('pointerup', (e) => this.onPointerUp(e));
    window.addEventListener('pointercancel', (e) => this.onPointerUp(e));

    // Prevent long-press selection, context menu, dragging & iOS gesture zoom (except inside inputs!)
    document.addEventListener('contextmenu', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      e.preventDefault();
    });
    document.addEventListener('selectstart', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      e.preventDefault();
    });
    document.addEventListener('dragstart', (e) => e.preventDefault());
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('gesturechange', (e) => e.preventDefault());

    // Prevent default touch scroll/zoom/callout inside canvas & non-button gameplay areas
    stage.addEventListener('touchstart', (e) => {
      if (this.state === 'playing') e.preventDefault();
    }, { passive: false });
    stage.addEventListener('touchmove', (e) => {
      if (this.state === 'playing') e.preventDefault();
    }, { passive: false });
    stage.addEventListener('touchend', (e) => {
      if (this.state === 'playing') e.preventDefault();
    }, { passive: false });

    // Keyboard fallback for desktop testing (W/S = Left Aperture, ArrowUp/ArrowDown = Right Push)
    window.addEventListener('keydown', (e) => {
      if (this.state !== 'playing') return;
      if (this.ritualPhase !== 'poop') {
        if (e.key === ' ' || e.key === 'Enter') {
          this.sound.init();
          this.performRitualAction();
          e.preventDefault();
        }
        return;
      }
      if (e.key === 'w' || e.key === 'W') this.keys.w = true;
      if (e.key === 's' || e.key === 'S') this.keys.s = true;
      if (e.key === 'ArrowUp') { this.keys.up = true; e.preventDefault(); }
      if (e.key === 'ArrowDown') { this.keys.down = true; e.preventDefault(); }
      if (e.key === ' ') {
        // Space quick-pinch!
        this.targetAperture = 0;
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.key === 'w' || e.key === 'W') this.keys.w = false;
      if (e.key === 's' || e.key === 'S') this.keys.s = false;
      if (e.key === 'ArrowUp') this.keys.up = false;
      if (e.key === 'ArrowDown') this.keys.down = false;
    });
  }

  getSliderGeometry() {
    const railTop = this.height * 0.28;
    const railBottom = this.height * 0.84;
    const railHeight = Math.max(120, railBottom - railTop);
    const leftX = Math.max(36, this.width * 0.085);
    const rightX = Math.min(this.width - 36, this.width * 0.915);
    return { railTop, railBottom, railHeight, leftX, rightX };
  }

  yToSliderVal(clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const localY = clientY - rect.top;
    const { railTop, railBottom } = this.getSliderGeometry();
    const norm = 1 - (localY - railTop) / (railBottom - railTop);
    return Math.max(0, Math.min(1, norm));
  }

  onPointerDown(e) {
    if (this.state !== 'playing' || this.flushing) return;
    this.sound.init();

    // During post-poop ritual, support direct swipe gestures on the canvas!
    if (this.ritualPhase !== 'poop') {
      this.ritualSwipeStart = { id: e.pointerId, x: e.clientX, y: e.clientY };
      return;
    }

    const rect = this.canvas.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    // Interactive Cockroach Easter Egg: tapping the "?!" bubble or roach stomps/slaps it!
    if (this.tryTapRoach(localX, localY)) {
      return;
    }

    const isLeft = localX < rect.width * 0.5;

    if (isLeft && this.leftPointerId === null) {
      this.leftPointerId = e.pointerId;
      const val = this.yToSliderVal(e.clientY);
      // Pulling or tapping near the very bottom (<12%) snaps cleanly shut to pinch off!
      this.targetAperture = val < 0.12 ? 0 : val;
      try { this.canvas.setPointerCapture(e.pointerId); } catch (_) {}
      this.hideControlsHint();
    } else if (!isLeft && this.rightPointerId === null) {
      this.rightPointerId = e.pointerId;
      this.rightPointerDownAt = performance.now();
      this.rightTapHoldTimer = 0;
      const val = this.yToSliderVal(e.clientY);
      this.targetForce = val < 0.08 ? 0 : val;
      try { this.canvas.setPointerCapture(e.pointerId); } catch (_) {}
      this.hideControlsHint();
    }
  }

  onPointerMove(e) {
    if (this.state !== 'playing' || this.flushing) return;
    if (this.ritualPhase !== 'poop') return;
    if (e.pointerId === this.leftPointerId) {
      const val = this.yToSliderVal(e.clientY);
      this.targetAperture = val < 0.12 ? 0 : val;
    } else if (e.pointerId === this.rightPointerId) {
      const val = this.yToSliderVal(e.clientY);
      this.targetForce = val < 0.08 ? 0 : val;
    }
  }

  onPointerUp(e) {
    if (this.ritualSwipeStart && e.pointerId === this.ritualSwipeStart.id) {
      const dx = e.clientX - this.ritualSwipeStart.x;
      const dy = e.clientY - this.ritualSwipeStart.y;
      this.ritualSwipeStart = null;
      if (this.state === 'playing' && !this.flushing) {
        if (this.ritualPhase === 'wipe' && Math.hypot(dx, dy) >= 28) {
          this.performRitualAction();
        } else if (this.ritualPhase === 'stand' && dy <= -32) {
          this.performRitualAction();
        } else if (this.ritualPhase === 'lid' && dy >= 32) {
          this.performRitualAction();
        }
      }
      return;
    }

    if (e.pointerId === this.leftPointerId) {
      this.leftPointerId = null;
      // Keep left aperture sticky on both touch and mouse so one-handed players can tap Left to open,
      // then push Right! Drag/tap down below 12% cleanly snaps shut to pinch off.
      if (this.targetAperture < 0.12) {
        this.targetAperture = 0;
      }
    } else if (e.pointerId === this.rightPointerId) {
      this.rightPointerId = null;
      const heldMs = performance.now() - (this.rightPointerDownAt || 0);
      // Quick tap on right force slider triggers a smooth 0.65s push pulse so tapping works too;
      // holding & dragging relaxes immediately on release for precision control!
      if (heldMs <= 280 && this.targetForce >= 0.15) {
        this.rightTapHoldTimer = 0.65;
      } else {
        this.rightTapHoldTimer = 0;
        this.targetForce = 0;
      }
    }
  }

  hideControlsHint() {
    if (this.dom.controlsHint && !this.dom.controlsHint.classList.contains('fade-out')) {
      this.dom.controlsHint.classList.add('fade-out');
    }
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    this.width = Math.max(320, rect.width);
    this.height = Math.max(480, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  // ---- Menu Rendering ----
  renderMenu() {
    this.updateTitlesProgressUi();
    // Incoming Friend Challenge Card (when opened via a shared challenge link!)
    const showChallenge = Boolean(this.incomingChallenge && !this.challengeDismissed);
    if (this.dom.challengePanel) {
      this.dom.challengePanel.classList.toggle('hidden', !showChallenge);
    }
    if (this.dom.modeTabs) {
      this.dom.modeTabs.classList.toggle('hidden', showChallenge);
    }

    if (showChallenge) {
      this.dom.dailyPanel.classList.add('hidden');
      this.dom.campaignList.classList.add('hidden');
      this.dom.customPanel.classList.add('hidden');
      this.renderChallengeCard();
    } else {
      const tab = (this.mode === 'campaign' || this.mode === 'custom') ? this.mode : 'daily';
      this.switchTab(tab);
    }

    // Daily Random Challenge (Default tab)
    this.renderDailyCard();

    // Story Mode: two unit cards, chapters collapsed by default, tap header to expand
    // Clear previous render first — renderMenu runs on every menu open/tab switch,
    // and appending without clearing duplicated the unit cards each time.
    this.dom.campaignList.innerHTML = '';
    if (!this._unitExpanded) this._unitExpanded = { 1: false, 2: false };
    const passScore = this.getStoryPassScore();
    const unitDefs = [
      { unit: 1, emoji: '🇭🇰', title: tr('第一章《普通香港人嘅如廁日常》'), sub: tr('跟住普通香港打工仔「阿明」由返工、行街、跑馬拉松到飛日本，體驗 10 場香港人日常如廁故事！'), from: 0, to: 10 },
      { unit: 2, emoji: '🧳', title: tr('第二章《旅行唔好痾塞酒店廁所》'), sub: tr('旅行最驚痾塞酒店廁所！太長太硬會卡住 U 型存水彎，每泵一下扣 400 分——記得夾斷分段痾。'), from: 10, to: CAMPAIGN_LEVELS.length },
    ];
    for (const def of unitDefs) {
      const st = this.getStoryStats(def.unit);
      const unitLocked = def.unit === 2 && !this.isStoryChapterUnlocked(10);
      const expanded = Boolean(this._unitExpanded[def.unit]);
      const unitCard = document.createElement('div');
      unitCard.className = 'story-summary-card unit-card';
      unitCard.innerHTML = `
        <button type="button" class="unit-card-head" aria-expanded="${expanded}">
          <span class="story-summary-title">${def.emoji} ${def.title}</span>
          <span class="story-summary-badge ${st.isAllCleared ? 'cleared' : ''}">
            ${st.isAllCleared ? `🏆 ${i18nT('story.allClear', { total: st.totalChapters })}！` : `${i18nT('story.progress', { done: st.completedCount, total: st.totalChapters })}`}
          </span>
          <span class="unit-chevron">${expanded ? '▾' : '▸'}</span>
        </button>
        <div class="story-summary-sub">${unitLocked ? tr('🔒 過晒第一章 10 關（B 級以上）先可解鎖第二章') : def.sub}</div>
        <div class="story-summary-stats">
          <div class="story-summary-score"><span>${i18nT('story.chapterTotal')}</span> ${st.totalScore.toLocaleString()} ${i18nT('story.pts')}</div>
          ${st.completedCount > 0
            ? `<div class="rank-pill rank-${st.overallRank.replace('+', 'plus')}">${st.overallRank}</div>`
            : `<span class="story-summary-badge">${tr('尚未開局')}</span>`}
        </div>
        <button type="button" class="story-summary-share-btn" ${st.completedCount === 0 ? 'disabled' : ''}>
          ${st.isAllCleared
            ? i18nT('hud.shareUnitAll', { title: def.title, total: st.totalChapters })
            : st.completedCount > 0
              ? i18nT('hud.shareUnitProg', { title: def.title, done: st.completedCount, total: st.totalChapters })
              : tr('完成第一關後即可分享本章總分！')}
        </button>
        <div class="unit-chapters${expanded ? '' : ' hidden'}"></div>
      `;
      const headBtn = unitCard.querySelector('.unit-card-head');
      const chaptersBox = unitCard.querySelector('.unit-chapters');
      const chevron = unitCard.querySelector('.unit-chevron');
      headBtn.addEventListener('click', () => {
        const nowExpanded = chaptersBox.classList.toggle('hidden') === false;
        this._unitExpanded[def.unit] = nowExpanded;
        headBtn.setAttribute('aria-expanded', String(nowExpanded));
        chevron.textContent = nowExpanded ? '▾' : '▸';
      });
      const shareBtn = unitCard.querySelector('.story-summary-share-btn');
      if (shareBtn && st.completedCount > 0) {
        shareBtn.addEventListener('click', () => {
          this.openUniversalShare({ type: 'story', unit: def.unit });
        });
      }
      this.dom.campaignList.appendChild(unitCard);

      for (let idx = def.from; idx < def.to; idx++) {
        const lvl = localizeLevel(CAMPAIGN_LEVELS[idx]);
        const stool = localizeStool(STOOL_TYPES[lvl.stool]);
        const toilet = localizeToilet(TOILET_DESIGNS[lvl.toilet]);
        const bestRank = this.saveData.bestRanks[lvl.id];
        const bestScore = this.saveData.bestScores[lvl.id];
        const unlocked = this.isStoryChapterUnlocked(idx);
        const passed = this.isStoryChapterPassed(idx);

        const card = document.createElement('button');
        card.type = 'button';
        card.className = `level-card${unlocked ? '' : ' locked'}`;
        if (!unlocked) card.disabled = true;

        const safeRank = ['S+', 'S', 'A', 'B', 'C', 'D', 'F'].includes(bestRank) ? bestRank : null;
        const safeScore = Number.isFinite(Number(bestScore)) ? Math.round(Number(bestScore)) : 0;
        let rightHtml = tr('<div class="play-arrow">睇故事 →</div>');
        if (!unlocked) {
          rightHtml = tr('<div class="lock-badge">🔒 未解鎖</div>');
        } else if (safeRank) {
          rightHtml = `
            <div class="rank-pill rank-${safeRank.replace('+', 'plus')}">${safeRank}</div>
            <div class=\"best-pts\">${i18nT('hud.ptsSuffix', { n: safeScore })}</div>
            ${passed ? '' : tr('<div class="unpassed-badge">未過關</div>')}
          `;
        }

        card.innerHTML = `
          <div class="level-card-left">
            <div class="level-badge-icons">${unlocked ? (lvl.storyMood || stool.emoji) : '🔒'}<span>×</span>${toilet.emoji}</div>
            <div class="level-meta">
              <div class="story-card-timeplace">${lvl.timePlace || ''}</div>
              <div class="level-title">${lvl.title}</div>
              <div class="level-sub">${unlocked ? lvl.subtitle : (idx === 10 ? tr('過晒第一章 10 關（B 級以上）先可解鎖第二章') : i18nT('story.lockNeedB', { score: passScore }))}</div>
              <div class="level-tags">
                <span>${stool.emoji} ${stool.name}</span>
                <span>${toilet.name}</span>
                <span>${lvl.targetGrams}g</span>
              </div>
            </div>
          </div>
          <div class="level-card-right">
            ${rightHtml}
          </div>
        `;
        if (unlocked) {
          card.addEventListener('click', () => {
            this.sound.init();
            this.openStoryBriefing(idx);
          });
        }
        chaptersBox.appendChild(card);
      }
    }

    // Custom Mode selectors
    this.renderCustomSelectors();
  }

  renderChallengeCard() {
    const ch = this.incomingChallenge;
    if (!ch || !this.dom.challengePanel) return;

    const stool = localizeStool(STOOL_TYPES[ch.stool]);
    const toilet = localizeToilet(TOILET_DESIGNS[ch.toilet]);
    const depth = localizeDepth(WATER_DEPTHS[ch.waterDepth]);

    this.dom.challengeFromPill.textContent = i18nT('meta.challengeFrom', { name: ch.challengerName });
    this.dom.challengeRankPill.textContent = ch.rank;
    this.dom.challengeRankPill.className = `rank-pill rank-${ch.rank.replace('+', 'plus')}`;
    this.dom.challengeTargetScore.textContent = i18nT('meta.pts', { n: ch.score });

    const splashChip = ch.splashHits === 0 ? tr('💧 零水花') : i18nT('meta.splashHitsChip', { n: ch.splashHits });
    // Build chips with textContent only — share payload fields must never reach innerHTML
    const strip = this.dom.challengeStatsStrip;
    strip.textContent = '';
    const addChip = (text) => {
      const s = document.createElement('span');
      s.textContent = text;
      strip.appendChild(s);
    };
    addChip(`⏱️ ${ch.elapsed.toFixed(2)}s`);
    addChip(`💩 ${ch.volPct}%`);
    addChip(splashChip);
    if (ch.ripCount > 0) addChip(i18nT('hud.ripChip', { n: ch.ripCount }));
    if (ch.badgeLabel) addChip(ch.badgeLabel);

    this.dom.challengeIcons.innerHTML = `${stool.emoji}<span>×</span>${toilet.emoji}`;
    this.dom.challengeComboTitle.textContent = `${stool.name} × ${toilet.name}`;

    const stoolShortTag = stool.tag.includes('·') ? stool.tag.split('·')[1].trim() : stool.tag;
    const depthLabel = toilet.isDryPit ? tr('無水乾坑') : depth.name;
    this.dom.challengeComboTags.innerHTML = `
      <span>${stoolShortTag}</span>
      <span>${depthLabel}</span>
      <span>${i18nT('meta.target', { g: ch.targetGrams })}</span>
      <span>🎯 ${i18nT('meta.par', { s: ch.parTime })}</span>
      <span>⏳ ${i18nT('meta.limit', { s: ch.timeLimit })}</span>
    `;
  }

  renderDailyCard() {
    this.dailyChallenge = getDailyChallenge();
    const d = this.dailyChallenge;
    const stool = localizeStool(STOOL_TYPES[d.stool]);
    const toilet = localizeToilet(TOILET_DESIGNS[d.toilet]);
    const depth = localizeDepth(WATER_DEPTHS[d.waterDepth]);

    this.dom.dailyDateLabel.textContent = `📅 ${formatDailyDateLabel()}`;
    this.dom.dailyIcons.innerHTML = `${stool.emoji}<span>×</span>${toilet.emoji}`;
    this.dom.dailyComboTitle.textContent = `${stool.name} × ${toilet.name}`;

    const stoolShortTag = stool.tag.includes('·') ? stool.tag.split('·')[1].trim() : stool.tag;
    const depthLabel = toilet.isDryPit ? tr('無水乾坑') : depth.name;
    this.dom.dailyComboTags.innerHTML = `
      <span>${stoolShortTag}</span>
      <span>${depthLabel}</span>
      <span>${i18nT('meta.target', { g: d.targetGrams })}</span>
      <span>🎯 ${i18nT('meta.par', { s: d.parTime })}</span>
      <span>⏳ ${i18nT('meta.limit', { s: d.timeLimit })}</span>
    `;
    this.dom.dailyComboDesc.textContent = stool.desc;

    const bestScore = this.saveData.dailyScores?.[d.dateKey];
    const bestRank = this.saveData.dailyRanks?.[d.dateKey];
    if (bestRank && bestScore !== undefined) {
      this.dom.dailyBestBadge.textContent = i18nT('meta.best', { rank: bestRank, score: bestScore });
      this.dom.dailyBestBadge.classList.remove('hidden');
    } else {
      this.dom.dailyBestBadge.classList.add('hidden');
    }
  }

  renderCustomSelectors() {
    // Stool options
    this.dom.stoolOptions.innerHTML = '';
    Object.values(STOOL_TYPES).forEach((raw) => {
      const s = localizeStool(raw);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice-chip ${this.customConfig.stool === s.id ? 'selected' : ''}`;
      btn.innerHTML = `<span class="chip-emoji">${s.emoji}</span><span class="chip-name">${s.name}</span><span class="chip-sub">${s.tag.split('·')[1].trim()}</span>`;
      btn.addEventListener('click', () => {
        this.customConfig.stool = s.id;
        this.renderCustomSelectors();
      });
      this.dom.stoolOptions.appendChild(btn);
    });

    // Toilet options
    this.dom.toiletOptions.innerHTML = '';
    Object.values(TOILET_DESIGNS).forEach((raw) => {
      const t = localizeToilet(raw);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice-chip ${this.customConfig.toilet === t.id ? 'selected' : ''}`;
      btn.innerHTML = `<span class="chip-emoji">${t.emoji}</span><span class="chip-name">${t.name}</span>`;
      btn.addEventListener('click', () => {
        this.customConfig.toilet = t.id;
        this.renderCustomSelectors();
      });
      this.dom.toiletOptions.appendChild(btn);
    });

    // Water depth options
    this.dom.depthOptions.innerHTML = '';
    Object.values(WATER_DEPTHS).forEach((raw) => {
      const d = localizeDepth(raw);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `depth-chip ${this.customConfig.waterDepth === d.id ? 'selected' : ''}`;
      btn.textContent = d.name;
      btn.addEventListener('click', () => {
        this.customConfig.waterDepth = d.id;
        this.renderCustomSelectors();
      });
      this.dom.depthOptions.appendChild(btn);
    });
  }

  openMenu() {
    this.state = 'menu';
    this.dom.menuScreen.classList.remove('hidden');
    this.dom.hud.classList.add('hidden');
    this.dom.controlsHint.classList.add('hidden');
    if (this.dom.ritualPanel) this.dom.ritualPanel.classList.add('hidden');
    if (this.dom.turbBanner) this.dom.turbBanner.classList.add('hidden');
    if (this.dom.quakeBanner) this.dom.quakeBanner.classList.add('hidden');
    if (this.dom.phoneCatchBtn) this.dom.phoneCatchBtn.classList.add('hidden');
    if (this.dom.doorKickBtn) this.dom.doorKickBtn.classList.add('hidden');
    this.dom.resultModal.classList.add('hidden');
    if (this.dom.titlesModal) this.dom.titlesModal.classList.add('hidden');
    if (this.dom.storyModal) this.dom.storyModal.classList.add('hidden');
    this.pendingClogStart = null;
    if (this.dom.clogWarningModal) this.dom.clogWarningModal.classList.add('hidden');
    if (this.dom.uShareModal) this.dom.uShareModal.classList.add('hidden');
    if (this.dom.guideModal) this.dom.guideModal.classList.add('hidden');
    if (this.dom.accountModal) this.dom.accountModal.classList.add('hidden');
    if (this.dom.tutorialCoach) this.dom.tutorialCoach.classList.add('hidden');
    this.tutorialActive = false;
    this.renderMenu();
    this.renderAccountUi();
  }

  openGuideModal() {
    if (!this.dom.guideModal) return;
    this.dom.guideModal.classList.remove('hidden');
    this.dom.guideModal.scrollTop = 0;
  }

  closeGuideModal() {
    if (this.dom.guideModal) {
      this.dom.guideModal.classList.add('hidden');
    }
  }

  showCloudToast(message, tone = 'info') {
    const el = this.dom?.cloudToast;
    if (!el) return;
    el.textContent = localizeCloudToast(message);
    el.classList.remove('hidden', 'info', 'success', 'error');
    el.classList.add(tone);
    if (this.cloudToastTimer) clearTimeout(this.cloudToastTimer);
    this.cloudToastTimer = setTimeout(() => {
      el.classList.add('hidden');
    }, 3400);
  }

  setAccountMsg(target, text, tone = 'info') {
    const el = target === 'signedin' ? this.dom?.accountSignedinMsg : this.dom?.accountAuthMsg;
    if (!el) return;
    if (!text) {
      el.classList.add('hidden');
      el.textContent = '';
      return;
    }
    el.textContent = text;
    el.classList.remove('hidden', 'info', 'success', 'error');
    el.classList.add(tone);
  }

  resetDeleteCloudConfirm() {
    this.deleteCloudArmed = false;
    if (this.deleteCloudArmTimer) {
      clearTimeout(this.deleteCloudArmTimer);
      this.deleteCloudArmTimer = null;
    }
    if (this.dom?.accDeleteCloudBtn) {
      this.dom.accDeleteCloudBtn.classList.remove('confirm-armed');
      this.dom.accDeleteCloudBtn.textContent = tr('🗑️ 刪除雲端儲檔資料');
    }
  }

  openAccountModal() {
    if (!this.dom.accountModal) return;
    this.setAccountMsg('auth', '');
    this.setAccountMsg('signedin', '');
    this.resetDeleteCloudConfirm();
    this.renderAccountUi();
    this.dom.accountModal.classList.remove('hidden');
    this.dom.accountModal.scrollTop = 0;
  }

  closeAccountModal() {
    this.resetDeleteCloudConfirm();
    if (this.dom.accountModal) {
      this.dom.accountModal.classList.add('hidden');
    }
  }

  renderAccountUi() {
    if (!this.dom || !this.cloud) return;
    const snap = this.cloud.getStateSnapshot();
    const stats = getSaveProgressStats(this.saveData);

    // 1. Update Menu Hero Button
    if (this.dom.openAccountBtn && this.dom.accountBtnLabel) {
      const btn = this.dom.openAccountBtn;
      btn.classList.remove('is-signed-in', 'is-syncing', 'is-error');
      if (snap.user) {
        btn.classList.add('is-signed-in');
        if (snap.syncState === 'syncing') btn.classList.add('is-syncing');
        if (snap.syncState === 'error') btn.classList.add('is-error');
        const shortName = (this.saveData.playerName || snap.displayName || tr('已登入')).slice(0, 6);
        this.dom.accountBtnLabel.textContent = `☁️${shortName}`;
      } else {
        this.dom.accountBtnLabel.textContent = tr('☁️儲檔');
      }
    }

    // 2. Update Progress Summary Strip
    if (this.dom.accStatStory) {
      this.dom.accStatStory.textContent = i18nT('acc.storyCount', { n: stats.passedChapters, total: CAMPAIGN_LEVELS.length });
    }
    if (this.dom.accStatTitles) {
      this.dom.accStatTitles.textContent = `${stats.titlesCount} / ${TITLE_CATALOG.length}`;
    }
    if (this.dom.accStatDaily) {
      this.dom.accStatDaily.textContent = i18nT('acc.dailyCount', { n: stats.dailyCount });
    }

    // 3. Toggle Logged-Out vs Logged-In sections
    const signedIn = Boolean(snap.user);
    if (this.dom.accountLoggedOut) {
      this.dom.accountLoggedOut.classList.toggle('hidden', signedIn);
    }
    if (this.dom.accountLoggedIn) {
      this.dom.accountLoggedIn.classList.toggle('hidden', !signedIn);
    }

    if (!signedIn) {
      const enabled = snap.configured;
      if (this.dom.accountSetupNotice) {
        this.dom.accountSetupNotice.classList.toggle('hidden', enabled);
      }
      const hasOAuth = Boolean(snap.providers.google || snap.providers.facebook);
      if (this.dom.authGoogleBtn) {
        this.dom.authGoogleBtn.classList.toggle('hidden', !snap.providers.google);
        this.dom.authGoogleBtn.disabled = !enabled;
        const oauthStack = this.dom.authGoogleBtn.parentElement;
        if (oauthStack) oauthStack.classList.toggle('hidden', !hasOAuth);
      }
      if (this.dom.authFacebookBtn) {
        this.dom.authFacebookBtn.classList.toggle('hidden', !snap.providers.facebook);
        this.dom.authFacebookBtn.disabled = !enabled;
      }
      if (this.dom.authEmailDivider) {
        this.dom.authEmailDivider.classList.toggle('hidden', !snap.providers.emailOtp || !hasOAuth);
      }
      if (this.dom.authEmailBox) {
        this.dom.authEmailBox.classList.toggle('hidden', !snap.providers.emailOtp);
      }
      if (this.dom.authEmailInput) this.dom.authEmailInput.disabled = !enabled;
      if (this.dom.authSendOtpBtn) this.dom.authSendOtpBtn.disabled = !enabled;
      if (this.dom.authOtpInput) this.dom.authOtpInput.disabled = !enabled;
      if (this.dom.authVerifyOtpBtn) this.dom.authVerifyOtpBtn.disabled = !enabled;
      return;
    }

    // 4. Populate Logged-In Profile & Sync Status
    const labelName = this.saveData.playerName || snap.displayName || tr('順暢玩家');
    if (this.dom.accAvatar) {
      this.dom.accAvatar.textContent = Array.from(labelName)[0]?.toUpperCase() || '👤';
    }
    if (this.dom.accDisplayName) {
      this.dom.accDisplayName.textContent = labelName;
    }
    if (this.dom.accProviderPill) {
      this.dom.accProviderPill.textContent = i18nT('acc.providerAccount', { label: snap.provider.label });
    }
    if (this.dom.accEmailText) {
      this.dom.accEmailText.textContent = snap.email || tr('已連結第三方帳號');
    }
    if (this.dom.accSyncBanner && this.dom.accSyncText) {
      const banner = this.dom.accSyncBanner;
      banner.classList.remove('synced', 'syncing', 'error');
      if (snap.syncState === 'syncing') {
        banner.classList.add('syncing');
        this.dom.accSyncText.textContent = tr('🔄 雲端同步中…');
      } else if (snap.syncState === 'offline') {
        banner.classList.add('syncing');
        this.dom.accSyncText.textContent = tr('📡 離線中 · 暫存本機，連網後自動同步');
      } else if (snap.syncState === 'error') {
        banner.classList.add('error');
        this.dom.accSyncText.textContent = i18nT('acc.syncBlocked', { msg: snap.lastError ? tr(snap.lastError) : tr('請稍後再試') });
      } else {
        banner.classList.add('synced');
        const timeStr = snap.lastSyncedAt
          ? snap.lastSyncedAt.toLocaleTimeString('zh-HK', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          : '';
        this.dom.accSyncText.textContent = timeStr
          ? i18nT('acc.syncOkTime', { time: timeStr })
          : tr('✅ 已連結雲端儲檔');
      }
    }
  }

  async handleOAuthLogin(provider) {
    if (!this.cloud?.isConfigured()) return;
    const providerLabel = provider === 'google' ? 'Google' : 'Facebook';
    this.setAccountMsg('auth', i18nT('acc.redirecting', { provider: providerLabel }), 'info');
    try {
      await this.cloud.signInWithProvider(provider);
    } catch (err) {
      const raw = String(err?.message || '');
      const friendly = /provider is not enabled|unsupported provider/i.test(raw)
        ? i18nT('acc.providerDisabled', { provider: providerLabel })
        : raw || tr('請稍後再試');
      this.setAccountMsg('auth', i18nT('acc.loginFail', { msg: friendly }), 'error');
    }
  }

  async handleSendEmailOtp() {
    if (!this.cloud?.isConfigured() || !this.dom.authEmailInput) return;
    const rawEmail = this.dom.authEmailInput.value.trim();
    if (!rawEmail) {
      this.setAccountMsg('auth', tr('請先輸入你嘅 Email 地址！'), 'error');
      this.dom.authEmailInput.focus();
      return;
    }
    this.dom.authSendOtpBtn.disabled = true;
    this.dom.authSendOtpBtn.textContent = tr('寄出中…');
    this.setAccountMsg('auth', '');
    try {
      this.pendingOtpEmail = await this.cloud.sendEmailOtp(rawEmail);
      if (this.dom.authOtpStep) this.dom.authOtpStep.classList.remove('hidden');
      this.setAccountMsg('auth', i18nT('acc.otpSent', { email: this.pendingOtpEmail }), 'success');
      if (this.dom.authOtpInput) this.dom.authOtpInput.focus();
    } catch (err) {
      this.setAccountMsg('auth', i18nT('acc.sendFail', { msg: err?.message ? tr(err.message) : tr('請檢查 Email 格式或稍後再試') }), 'error');
    } finally {
      this.dom.authSendOtpBtn.disabled = !this.cloud.isConfigured();
      this.dom.authSendOtpBtn.textContent = tr('重新寄出');
    }
  }

  async handleVerifyEmailOtp() {
    if (!this.cloud?.isConfigured() || !this.dom.authOtpInput) return;
    const email = this.pendingOtpEmail || this.dom.authEmailInput?.value.trim() || '';
    const token = this.dom.authOtpInput.value.trim();
    if (!token) {
      this.setAccountMsg('auth', tr('請輸入電郵內嘅 6 位數字驗證碼！'), 'error');
      this.dom.authOtpInput.focus();
      return;
    }
    this.dom.authVerifyOtpBtn.disabled = true;
    this.dom.authVerifyOtpBtn.textContent = tr('驗證中…');
    this.setAccountMsg('auth', '');
    try {
      await this.cloud.verifyEmailOtp(email, token);
      if (this.dom.authOtpInput) this.dom.authOtpInput.value = '';
      if (this.dom.authOtpStep) this.dom.authOtpStep.classList.add('hidden');
      this.setAccountMsg('auth', '');
    } catch (err) {
      this.setAccountMsg('auth', i18nT('acc.otpInvalid', { msg: err?.message ? tr(err.message) : tr('請重試') }), 'error');
    } finally {
      this.dom.authVerifyOtpBtn.disabled = !this.cloud.isConfigured();
      this.dom.authVerifyOtpBtn.textContent = tr('驗證登入');
    }
  }

  async handleManualCloudSync() {
    if (!this.cloud || !this.dom.accSyncNowBtn) return;
    this.dom.accSyncNowBtn.disabled = true;
    this.setAccountMsg('signedin', '');
    try {
      const merged = await this.cloud.syncNow({ silent: false });
      if (merged) {
        this.setAccountMsg('signedin', tr('✅ 已完成雙向合併同步，本機同雲端進度完全一致！'), 'success');
      }
    } finally {
      this.dom.accSyncNowBtn.disabled = false;
    }
  }

  async handleCloudSignOut() {
    if (!this.cloud || !this.dom.accSignoutBtn) return;
    this.dom.accSignoutBtn.disabled = true;
    try {
      await this.cloud.signOut();
      this.resetDeleteCloudConfirm();
      this.setAccountMsg('auth', tr('🚪 已登出帳號，本機紀錄仍然安全保留。'), 'info');
    } catch (err) {
      this.setAccountMsg('signedin', i18nT('acc.logoutFail', { msg: err?.message ? tr(err.message) : tr('請稍後再試') }), 'error');
    } finally {
      this.dom.accSignoutBtn.disabled = false;
    }
  }

  async handleDeleteCloudSave() {
    if (!this.cloud || !this.dom.accDeleteCloudBtn) return;
    if (!this.deleteCloudArmed) {
      this.deleteCloudArmed = true;
      this.dom.accDeleteCloudBtn.classList.add('confirm-armed');
      this.dom.accDeleteCloudBtn.textContent = tr('⚠️ 再撳一次確認永久刪除雲端儲檔');
      if (this.deleteCloudArmTimer) clearTimeout(this.deleteCloudArmTimer);
      this.deleteCloudArmTimer = setTimeout(() => this.resetDeleteCloudConfirm(), 5000);
      return;
    }
    this.resetDeleteCloudConfirm();
    this.dom.accDeleteCloudBtn.disabled = true;
    try {
      await this.cloud.deleteCloudSave();
      this.setAccountMsg('signedin', tr('🗑️ 已刪除雲端儲檔紀錄（本機紀錄未被刪除；如需再備份可撳「立即雙向合併同步」）。'), 'info');
    } catch (err) {
      this.setAccountMsg('signedin', i18nT('acc.deleteFail', { msg: err?.message ? tr(err.message) : tr('請稍後再試') }), 'error');
    } finally {
      this.dom.accDeleteCloudBtn.disabled = false;
    }
  }

  isTutorialTimerPaused() {
    return this.tutorialActive && (this.tutorialStep === 'open' || this.tutorialStep === 'push');
  }

  getSafeForceMax() {
    if (!this.stool) return 0.52;
    return this.stool.splashFactor >= 1.25 ? 0.46 : 0.54;
  }

  startTutorialCoach() {
    this.tutorialActive = true;
    this.tutorialStep = 'open';
    this.tutorialStep3Timer = 0;
    this.renderTutorialCoach();
    if (this.dom.tutorialCoach) {
      this.dom.tutorialCoach.classList.remove('hidden');
    }
  }

  dismissTutorialCoach() {
    this.tutorialActive = false;
    this.tutorialStep = 'done';
    this.saveData.tutorialDone = true;
    this.persistSave();
    if (this.dom.tutorialCoach) {
      this.dom.tutorialCoach.classList.add('hidden');
    }
  }

  renderTutorialCoach() {
    if (!this.dom.tutorialCoach || !this.tutorialActive) return;
    const el = this.dom.tutorialCoach;
    el.classList.remove('step-open', 'step-push', 'step-pinch');

    if (this.tutorialStep === 'open') {
      el.classList.add('step-open');
      this.dom.coachStepPill.textContent = i18nT('coach.pill', { n: 1 });
      this.dom.coachSkipBtn.textContent = i18nT('coach.skip');
      this.dom.coachTitle.textContent = tr('👈 左手向上拉去綠區！');
      this.dom.coachDesc.textContent = tr('打開出口（放手會定住）');
    } else if (this.tutorialStep === 'push') {
      el.classList.add('step-push');
      this.dom.coachStepPill.textContent = i18nT('coach.pill', { n: 2 });
      this.dom.coachSkipBtn.textContent = i18nT('coach.skip');
      this.dom.coachTitle.textContent = tr('👉 右手輕推去綠區！');
      this.dom.coachDesc.textContent = tr('留喺綠區慢慢落，避開頂部紅色！');
    } else if (this.tutorialStep === 'pinch') {
      el.classList.add('step-pinch');
      this.dom.coachStepPill.textContent = i18nT('coach.pill3');
      this.dom.coachSkipBtn.textContent = i18nT('coach.gotIt');
      this.dom.coachTitle.textContent = tr('🙌 兩隻手一齊拉！');
      this.dom.coachDesc.textContent = tr('左定大細 · 右控快慢 · 慢慢落＝零水花 · 左手拉底 ✂️ 夾斷');
    }
  }

  updateTutorialCoach(dt) {
    if (this.ritualPhase !== 'poop') {
      if (this.dom.tutorialCoach) this.dom.tutorialCoach.classList.add('hidden');
      return;
    }

    if (this.tutorialActive) {
      // Match actual extrusion aperture threshold AND immediately advance if any output already began!
      const minOpen = Math.max(0.14, this.stool.minAperture);
      if (this.tutorialStep === 'open' && (this.aperture >= minOpen || this.outputGrams >= 1)) {
        this.tutorialStep = 'push';
        this.renderTutorialCoach();
      } else if (this.tutorialStep === 'push' && this.outputGrams >= 12) {
        this.tutorialStep = 'pinch';
        this.tutorialStep3Timer = 0;
        this.renderTutorialCoach();
      } else if (this.tutorialStep === 'pinch') {
        this.tutorialStep3Timer += dt;
        if (this.outputGrams >= 85 || this.tutorialStep3Timer >= 6.5) {
          this.dismissTutorialCoach();
        }
      }
    }
  }

  getStoryPassScore() {
    return 1350; // B 級或以上先算過關並解鎖下一關！
  }

  // 第一章《普通香港人如廁日常》= 關卡 index 0-9，規則完全唔變
  // （隨機塞廁事件保留），保障玩家已分享分數公平。
  isUnit1Campaign() {
    return this.mode === 'campaign' && this.currentLevelIdx < 10;
  }

  // 確定性塞喉規則適用：第二章、每日、自由配搭、隨機、挑戰連結。
  // 每日挑戰由 2026-12-15 起會顯示塞喉提示（見 tryStartDailyRound）；機制本身每日模式一直都有（硬屎先塞）。
  usesDeterministicClog() {
    return !this.isUnit1Campaign() &&
      ['campaign', 'daily', 'custom', 'random', 'challenge'].includes(this.mode);
  }

  // 未玩過／未見過塞喉限制：存檔旗標 clogRuleSeen；舊存檔就睇有冇第二章會塞喉嘅關（11／12／14／15）分數。
  // 第 13 關係軟綿雪糕永遠唔塞，唔算「玩過塞喉限制」。
  hasSeenClogRule() {
    if (this.saveData?.clogRuleSeen) return true;
    for (const id of [11, 12, 14, 15]) {
      const sc = this.saveData?.bestScores?.[id] ?? this.saveData?.bestScores?.[String(id)];
      if (typeof sc === 'number') return true;
    }
    return false;
  }

  markClogRuleSeen() {
    if (this.saveData.clogRuleSeen) return;
    this.saveData.clogRuleSeen = true;
    this.persistSave();
  }

  // 由 2026-12-15 起嘅每日挑戰：未玩過塞喉限制就顯示同第二章第 1 關一樣嘅提示。
  tryStartDailyRound() {
    this.dailyChallenge = getDailyChallenge();
    const d = this.dailyChallenge;
    if (d?.clogRestriction && !this.hasSeenClogRule() && this.dom.clogWarningModal) {
      this.pendingClogStart = 'daily';
      this.dom.clogWarningModal.classList.remove('hidden');
      this.dom.clogWarningConfirmBtn?.focus();
      return;
    }
    this.startDailyRound();
  }

  // 自動斷開克數範圍：確定性塞喉模式入面香蕉收窄到 60–76g，
  // 長 hold 唔夾斷通常過 58g 塞喉門檻；第一章維持 38–76g 不變（公平）。
  getBreakGramsRange(stool) {
    let minG = stool.minBreakGrams ?? 38;
    const maxG = stool.maxBreakGrams ?? 76;
    if (stool.id === 'banana' && this.usesDeterministicClog()) minG = Math.max(minG, 60);
    return { minG, maxG };
  }

  // 屎太長＋太硬卡住 S 型存水彎：軟屎沖得斷唔塞；
  // 塞得越勁要泵越多下（2-5 下），每泵一下扣 400 分。
  computeClogPumpsNeeded() {
    if (!this.usesDeterministicClog()) return 0;
    if (!this.toilet || this.toilet.isOpenSea || this.toilet.isDryPit || this.toilet.isPortaPotty) return 0;
    const cohesion = this.stool?.cohesion ?? 0.7;
    if (cohesion < 0.30) return 0;
    // 每種屎按自己自動斷開長度定門檻（levels.js clogThresholdGrams）：
    // 只有夠硬嘅屎先塞：香蕉門檻 58g、巨蟒門檻 50g（巨蟒較易塞）。
    // 軟綿雪糕、麻辣、羊屎粒唔夠硬，門檻 0，永遠唔塞。
    // 最長一截達門檻塞 2 泵，每再長約 15g（按門檻比例）加一泵，封頂 5。
    // 勤夾斷到門檻以下就唔塞。
    const threshold = this.stool?.clogThresholdGrams || 0;
    if (!threshold) return 0;
    const longest = this.longestStreakGrams || 0;
    if (longest < threshold) return 0;
    const step = Math.max(8, threshold * 15 / 55);
    return Math.min(5, 2 + Math.floor((longest - threshold) / step));
  }

  isStoryChapterPassed(idx) {
    const lvl = localizeLevel(CAMPAIGN_LEVELS[idx]);
    if (!lvl) return false;
    const score = this.saveData.bestScores?.[lvl.id];
    return typeof score === 'number' && score >= this.getStoryPassScore();
  }

  isStoryChapterUnlocked(idx) {
    if (idx <= 0) return true;
    if (idx === 10) {
      // 第二章解鎖條件：第一章 10 關全部過關（B 級以上）
      for (let i = 0; i < 10; i++) {
        if (!this.isStoryChapterPassed(i)) return false;
      }
      return true;
    }
    return this.isStoryChapterPassed(idx - 1);
  }

  getStoryStats(unit = null) {
    const passScore = this.getStoryPassScore();
    const levels = unit === 1 ? CAMPAIGN_LEVELS.slice(0, 10)
      : unit === 2 ? CAMPAIGN_LEVELS.slice(10)
      : CAMPAIGN_LEVELS;
    const chapters = levels.map((lvl) => {
      const score = this.saveData.bestScores?.[lvl.id];
      const rank = this.saveData.bestRanks?.[lvl.id] || null;
      const cleared = typeof score === 'number' && score >= passScore;
      return {
        id: lvl.id,
        chapter: lvl.chapter || i18nT('meta.chapterN', { n: lvl.id }),
        mood: lvl.storyMood || '🚽',
        cleared,
        score: typeof score === 'number' ? Math.round(score) : 0,
        rank,
      };
    });
    const completedCount = chapters.filter((c) => c.cleared).length;
    const totalChapters = levels.length;
    const totalScore = chapters.reduce((acc, c) => acc + (c.cleared ? c.score : 0), 0);
    const avgScore = completedCount > 0 ? totalScore / completedCount : 0;

    let overallRank = 'C';
    if (avgScore >= 2500) overallRank = 'S+';
    else if (avgScore >= 2150) overallRank = 'S';
    else if (avgScore >= 1750) overallRank = 'A';
    else if (avgScore >= 1300) overallRank = 'B';
    else if (avgScore >= 850) overallRank = 'C';
    else if (avgScore >= 400) overallRank = 'D';
    else overallRank = 'F';

    return {
      chapters,
      completedCount,
      totalChapters,
      totalScore,
      avgScore: Math.round(avgScore),
      overallRank,
      isAllCleared: completedCount >= totalChapters,
    };
  }

  openStoryBriefing(idx) {
    if (!this.isStoryChapterUnlocked(idx)) return;
    const lvl = localizeLevel(CAMPAIGN_LEVELS[idx]);
    if (!lvl || !this.dom.storyModal) {
      this.startCampaignLevel(idx);
      return;
    }
    this.pendingStoryIdx = idx;
    const stool = localizeStool(STOOL_TYPES[lvl.stool]);
    const toilet = localizeToilet(TOILET_DESIGNS[lvl.toilet]);
    const depth = localizeDepth(WATER_DEPTHS[lvl.waterDepth]);

    this.dom.storyChapterPill.textContent = `📖 ${lvl.chapter || i18nT('meta.chapterN', { n: idx + 1 })}`;
    this.dom.storyTimePlace.textContent = lvl.timePlace || '';
    this.dom.storyTitle.textContent = lvl.title.includes('·') ? lvl.title.split('·')[1].trim() : lvl.title;
    this.dom.storyMoodIcon.textContent = lvl.storyMood || stool.emoji;
    this.dom.storyText.textContent = lvl.storyText || lvl.subtitle;
    this.dom.storyComboIcons.innerHTML = `${stool.emoji}<span>×</span>${toilet.emoji}`;
    this.dom.storyComboName.textContent = `${stool.name} × ${toilet.name}`;
    const stoolShortTag = stool.tag.includes('·') ? stool.tag.split('·')[1].trim() : stool.tag;
    this.dom.storyComboTags.innerHTML = `
      <span>${stoolShortTag}</span>
      <span>${toilet.isDryPit ? tr('無水乾坑') : depth.name}</span>
      <span>${i18nT('meta.target', { g: lvl.targetGrams })}</span>
      <span>🎯 ${i18nT('meta.par', { s: lvl.parTime })}</span>
      <span>⏳ ${i18nT('meta.limit', { s: lvl.timeLimit })}</span>
      <span>✅ ${i18nT('meta.passB', { score: this.getStoryPassScore() })}</span>
    `;
    this.dom.storyTip.textContent = i18nT('meta.tipPrefix', { tip: tr(lvl.tip) });

    const bestScore = this.saveData.bestScores?.[lvl.id];
    const bestRank = this.saveData.bestRanks?.[lvl.id];
    if (bestRank && bestScore !== undefined) {
      this.dom.storyBestRow.textContent = i18nT('meta.storyBest', { score: bestScore, rank: bestRank });
      this.dom.storyBestRow.classList.remove('hidden');
    } else {
      this.dom.storyBestRow.classList.add('hidden');
    }

    this.dom.storyModal.classList.remove('hidden');
    this.dom.storyModal.scrollTop = 0;
  }

  closeStoryBriefing() {
    if (this.dom.storyModal) {
      this.dom.storyModal.classList.add('hidden');
    }
  }

  updateTitlesProgressUi() {
    const unlocked = new Set(this.saveData.unlockedTitles || []);
    const count = TITLE_CATALOG.filter((t) => unlocked.has(t.id)).length;
    if (this.dom.titlesProgressPill) {
      this.dom.titlesProgressPill.textContent = `${count}/${TITLE_CATALOG.length}`;
    }
  }

  openTitlesModal() {
    this.renderTitlesModal();
    if (this.dom.titlesModal) {
      this.dom.titlesModal.classList.remove('hidden');
      this.dom.titlesModal.scrollTop = 0;
    }
  }

  closeTitlesModal() {
    if (this.dom.titlesModal) {
      this.dom.titlesModal.classList.add('hidden');
    }
  }

  renderTitlesModal() {
    if (!this.dom.titlesList) return;
    const unlocked = new Set(this.saveData.unlockedTitles || []);
    const count = TITLE_CATALOG.filter((t) => unlocked.has(t.id)).length;
    const pct = Math.round((count / Math.max(1, TITLE_CATALOG.length)) * 100);
    if (this.dom.titlesSummary) {
      this.dom.titlesSummary.textContent =
        i18nT('titles.collected', { count, total: TITLE_CATALOG.length, pct });
    }
    this.dom.titlesList.innerHTML = '';
    for (const t of TITLE_CATALOG.map(localizeTitle)) {
      const isUnlocked = unlocked.has(t.id);
      const item = document.createElement('div');
      item.className = `title-item ${isUnlocked ? `unlocked tier-${t.tier}` : 'locked'}`;
      const isSecretEgg = t.tier === 'egg' && !isUnlocked;
      const displayIcon = isUnlocked ? t.emoji : '🔒';
      const displayName = isSecretEgg ? tr('？？？隱藏彩蛋稱號') : t.name;
      const displayHint = isSecretEgg
        ? tr('提示：據聞同消化唔到嘅食物、飛機氣流、廁格小強或突發意外有關…')
        : t.hint;
      item.innerHTML = `
        <div class="title-item-icon">${displayIcon}</div>
        <div class="title-item-body">
          <div class="title-item-name-row">
            <span class="title-item-name">${displayName}</span>
            <div class="title-item-actions">
              ${isUnlocked ? `<button type="button" class="title-share-mini-btn">${i18nT('titles.shareMini')}</button>` : ''}
              <span class="title-item-status">${isUnlocked ? tr('已解鎖') : tr('未解鎖')}</span>
            </div>
          </div>
          <div class="title-item-hint">${displayHint}</div>
        </div>
      `;
      if (isUnlocked) {
        const shareBtn = item.querySelector('.title-share-mini-btn');
        if (shareBtn) {
          shareBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.openUniversalShare({ type: 'title', titleObj: t });
          });
        }
      }
      this.dom.titlesList.appendChild(item);
    }
  }

  startChallengeRound() {
    const ch = this.incomingChallenge;
    if (!ch) {
      this.startDailyRound();
      return;
    }
    this.mode = 'challenge';
    const stool = localizeStool(STOOL_TYPES[ch.stool]);
    const toilet = localizeToilet(TOILET_DESIGNS[ch.toilet]);
    const depth = localizeDepth(WATER_DEPTHS[ch.waterDepth]);
    this.setupRound({
      title: i18nT('mode.challenge', { stool: stool.name, toilet: toilet.name }),
      stoolId: stool.id,
      toiletId: toilet.id,
      waterDepthId: depth.id,
      targetGrams: ch.targetGrams,
      parTime: ch.parTime,
      timeLimit: ch.timeLimit,
      tip: i18nT('mode.challengeTip', { name: ch.challengerName, score: ch.score, rank: ch.rank }),
    });
  }

  startDailyRound() {
    this.mode = 'daily';
    this.dailyChallenge = getDailyChallenge();
    const d = this.dailyChallenge;
    const stool = localizeStool(STOOL_TYPES[d.stool]);
    const toilet = localizeToilet(TOILET_DESIGNS[d.toilet]);
    const depth = localizeDepth(WATER_DEPTHS[d.waterDepth]);
    this.setupRound({
      title: i18nT('mode.daily', { stool: stool.name, toilet: toilet.name }),
      stoolId: stool.id,
      toiletId: toilet.id,
      waterDepthId: depth.id,
      targetGrams: d.targetGrams,
      parTime: d.parTime,
      timeLimit: d.timeLimit,
      tip: `${stool.desc}`,
    });
  }

  startRandomRound(existingCfg = null) {
    this.mode = 'random';
    const cfg = existingCfg || getRandomChallenge();
    this.lastRandomChallenge = cfg;
    const stool = localizeStool(STOOL_TYPES[cfg.stool]);
    const toilet = localizeToilet(TOILET_DESIGNS[cfg.toilet]);
    const depth = localizeDepth(WATER_DEPTHS[cfg.waterDepth]);
    this.setupRound({
      title: i18nT('mode.random', { stool: stool.name, toilet: toilet.name }),
      stoolId: stool.id,
      toiletId: toilet.id,
      waterDepthId: depth.id,
      targetGrams: cfg.targetGrams,
      parTime: cfg.parTime,
      timeLimit: cfg.timeLimit,
      tip: `${stool.desc}`,
    });
  }

  startCampaignLevel(idx) {
    this.mode = 'campaign';
    this.currentLevelIdx = idx;
    const lvl = localizeLevel(CAMPAIGN_LEVELS[idx]);
    this.setupRound({
      title: lvl.title,
      stoolId: lvl.stool,
      toiletId: lvl.toilet,
      waterDepthId: lvl.waterDepth,
      targetGrams: lvl.targetGrams,
      parTime: lvl.parTime,
      timeLimit: lvl.timeLimit,
      tip: lvl.tip,
    });
  }

  startCustomRound() {
    this.mode = 'custom';
    const stool = localizeStool(STOOL_TYPES[this.customConfig.stool]);
    const toilet = localizeToilet(TOILET_DESIGNS[this.customConfig.toilet]);
    const depth = WATER_DEPTHS[this.customConfig.waterDepth];
    this.setupRound({
      title: i18nT('mode.custom', { stool: stool.name, toilet: toilet.name }),
      stoolId: stool.id,
      toiletId: toilet.id,
      waterDepthId: depth.id,
      targetGrams: this.customConfig.targetGrams,
      parTime: 14,
      timeLimit: 55,
      tip: `${stool.desc}`,
    });
  }

  restartRound() {
    if (this.mode === 'challenge') {
      this.startChallengeRound();
    } else if (this.mode === 'daily') {
      this.startDailyRound();
    } else if (this.mode === 'random') {
      this.startRandomRound(this.lastRandomChallenge);
    } else if (this.mode === 'campaign') {
      this.startCampaignLevel(this.currentLevelIdx);
    } else {
      this.startCustomRound();
    }
  }

  setupRound({ title, stoolId, toiletId, waterDepthId, targetGrams, parTime, timeLimit, tip }) {
    this.stool = localizeStool(STOOL_TYPES[stoolId]);
    this.toilet = localizeToilet(TOILET_DESIGNS[toiletId]);
    this.waterDepth = localizeDepth(WATER_DEPTHS[waterDepthId]);
    this.targetGrams = targetGrams;
    this.parTime = parTime;
    this.timeLimit = timeLimit;

    this.elapsed = 0;
    this.allOutSince = null;
    this._statsCompleteCounted = false;
    try {
      window.__wpStats?.track('round_start', {
        mode: this.mode,
        chapter: this.mode === 'campaign' ? this.currentLevelIdx + 1 : null,
      });
    } catch (_) {}
    this.outputGrams = 0;
    this.remainingGrams = targetGrams;
    this.dryness = 100;
    this.totalSplashDamage = 0;
    this.splashHits = 0;
    this.maxSplashHeightPct = 0;
    this.ripEntryCount = 0;
    this.heavyRipCount = 0;
    this.diveScores = [];
    this.diveEntries = [];
    this.ripBonusPts = 0;
    this.strain = 0;
    this.maxStrain = 0;
    this.overstrainedTimer = 0;
    this.overstrainCount = 0;
    this.pinchCount = 0;
    this.pinchTimestamps = [];
    this.lastPinchWarnAt = -10;
    this.lastTinyTipAt = -10;
    this.longestStreakGrams = 0;
    this.currentPieceGrams = 0;
    this.zeroSplashDrops = 0;
    this.flushing = false;
    this.flushProgress = 0;
    this.flushElapsed = 0;

    // Reset Post-Poop Finishing Ritual
    this.ritualPhase = 'poop';
    this.wipesDone = 0;
    this.wipesNeeded = this.stool.wipesNeeded ?? 2;
    this.wipeAnimTimer = 0;
    this.standProgress = 0;
    this.standingTarget = 0;
    this.lidProgress = 0;
    this.lidTarget = 0;
    this.lastNaturalBreakTextAt = -10;
    this.ritualSwipeStart = null;

    // Roll ultra-rare hidden Easter eggs!
    // 1. 3.5% chance on healthy banana stool for undigested Enoki mushrooms (tr("聽日見")金菇!)
    this.enokiRollActive = (this.stool.id === 'banana' && Math.random() < 0.035);
    this.enokiSpawnedCount = 0;
    this.enokiDiscovered = false;

    // 2. 4% chance on banana/softserve/python stool for intact golden corn kernels (tr("粒粒粟米")!)
    const cornEligible = (this.stool.id === 'banana' || this.stool.id === 'softserve' || this.stool.id === 'python');
    this.cornRollActive = (!this.enokiRollActive && cornEligible && Math.random() < 0.04);
    this.cornSpawnedCount = 0;
    this.cornDiscovered = false;

    // 3. Out-of-toilet-paper horror event (rolled on entering ritual)
    this.noPaperTriggered = false;
    this.noPaperChoice = null;
    this.noPaperTubeShake = 0;

    // 4. 22% chance on Airplane toilet for sudden SEVERE TURBULENCE (tr("飛機遇劇烈氣流・扣好安全帶")!)
    this.severeTurbRoll = (this.toilet.id === 'airplane' && Math.random() < 0.22);
    this.severeTurbTriggered = false;
    this.severeTurbTimer = 0;
    this.severeTurbTriggerPct = 0.26 + Math.random() * 0.26;

    // 5. 3.8% chance any round for "Phone slipping toward toilet!" quick-save event
    this.phoneRoll = (!this.severeTurbRoll && Math.random() < 0.038);
    this.phoneState = 'idle';
    this.phoneTimer = 0;
    this.phoneTriggerPct = 0.30 + Math.random() * 0.32;
    this.phoneX = 0;
    this.phoneY = 0;
    this.phoneRot = 0;
    this.phoneFade = 0;

    // 6. 3.8% chance on non-airplane toilets for Bathroom Cockroach cameo (clickable to stomp/slap!)
    this.roachRoll = (this.toilet.id !== 'airplane' && this.toilet.id !== 'seaside' && !this.phoneRoll && Math.random() < 0.038);
    this.roachTriggered = false;
    this.roachActive = false;
    this.roachState = 'idle';
    this.roachOutcome = 'none';
    this.roachX = 0;
    this.roachStopX = 0;
    this.roachDir = -1;
    this.roachPauseTimer = 0;
    this.roachPauseMax = 1.15;
    this.roachFleeElapsed = 0;
    this.roachSwatTimer = 0;
    this.roachSwatX = 0;
    this.roachSwatHit = false;
    this.roachSquashFade = 0;
    this.roachLostBalance = false;
    this.roachTriggerPct = 0.25 + Math.random() * 0.35;
    this.balanceLossTimer = 0;
    this.balanceLossDir = 1;

    // 7. 4.5% chance on non-spicy stools for Dragonfruit RED poop (tr("昨晚食咗紅肉火龍果!"))
    this.dragonfruitActive = (this.stool.id !== 'spicy' && Math.random() < 0.045);
    this.dragonfruitAnnounced = false;

    const midBusy = this.severeTurbRoll || this.phoneRoll || this.roachRoll;
    const isIndoor = (this.toilet.id !== 'seaside');

    // 8. 3.8% chance on lit indoor toilets for Sudden Power Blackout (tr("突然停電!"))
    this.blackoutRoll = (isIndoor && !this.toilet.hasDarkInterior && !midBusy && Math.random() < 0.038);
    this.blackoutTriggered = false;
    this.blackoutTimer = 0;
    this.blackoutTriggerPct = 0.28 + Math.random() * 0.32;

    // 9. 3.8% chance on indoor toilets for Someone Suddenly Opening the Door (tr("有人突襲開門!"))
    this.doorOpenRoll = (isIndoor && !midBusy && !this.blackoutRoll && Math.random() < 0.038);
    this.doorOpenState = 'idle';
    this.doorOpenTimer = 0;
    this.doorOpenTriggerPct = 0.32 + Math.random() * 0.30;

    // 10. Door Knocking (tr("有人係咁敲門催促!") — higher 18% chance in Marathon portable toilet!)
    const knockProb = this.toilet.id === 'marathon' ? 0.18 : 0.045;
    this.knockRoll = (isIndoor && !midBusy && !this.blackoutRoll && !this.doorOpenRoll && Math.random() < knockProb);
    this.knockTriggered = false;
    this.knockTimer = 0;
    this.knockTriggerPct = 0.24 + Math.random() * 0.34;

    // 11. 3.5% chance on ground toilets for Sudden Earthquake (tr("突發地震!"))
    this.quakeRoll = (this.toilet.id !== 'airplane' && !midBusy && !this.blackoutRoll && !this.doorOpenRoll && !this.knockRoll && Math.random() < 0.035);
    this.quakeTriggered = false;
    this.quakeTimer = 0;
    this.quakeTriggerPct = 0.28 + Math.random() * 0.30;

    // 12 & 13. Flush-phase Easter eggs: Clogged Toilet (4.5%) & No Water (4%)
    // 隨機塞廁事件只保留喺第一章；其他模式改用確定性塞喉規則。
    this.cloggedRoll = (this.isUnit1Campaign() && !this.toilet.isOpenSea && Math.random() < 0.045);
    this.cloggedTriggered = false;
    this.cloggedActive = false;
    this.clogPumpsDone = 0;
    this.clogPumpsNeeded = 3;
    this.clogPenalty = 0;
    this.deterministicClog = false;
    this.plungerAnim = 0;
    this.noWaterTriggered = false;
    this.noWaterChoice = null;

    // Scenario-specific mechanics: Japanese bidet, Old-School red bucket, Seaside waves
    this.bidetDone = false;
    this.bidetAnimTimer = 0;
    this.bucketPourTimer = 0;
    this.oceanWavePhase = Math.random() * Math.PI * 2;
    this.oceanWaveSurge = 0;
    this.oceanPrevSwell = null;
    this.oceanCarryNoticeAt = -10;
    this.oceanWaveNoticeAt = -10;

    if (this.dom.turbBanner) this.dom.turbBanner.classList.add('hidden');
    if (this.dom.quakeBanner) this.dom.quakeBanner.classList.add('hidden');
    if (this.dom.phoneCatchBtn) this.dom.phoneCatchBtn.classList.add('hidden');
    if (this.dom.doorKickBtn) this.dom.doorKickBtn.classList.add('hidden');
    if (this.dom.noWaterChoices) this.dom.noWaterChoices.classList.add('hidden');
    if (this.dom.clogActionBtn) this.dom.clogActionBtn.classList.add('hidden');

    this.aperture = 0;
    this.targetAperture = 0;
    this.prevAperture = 0;
    this.force = 0;
    this.targetForce = 0;
    this.leftPointerId = null;
    this.rightPointerId = null;

    this.activePiece = null;
    this.fallingPieces = [];
    this.tpPieces = [];
    this.flushStreamParticles = [];
    this.droplets = [];
    this.bubbles = [];
    this.ripples = [];
    this.floatingTexts = [];
    this.extrudeAccum = 0;
    this.pelletAccum = 0;
    this.shakeTime = 0;
    this.buttShockTimer = 0;
    this.lastSplashSpawnTime = -1;
    this.lastButtHitTime = -1;
    this.expression = '😌';

    // Initialize 1D water spring nodes
    this.waterNodes = [];
    this.waterDisplacementPx = 0;
    for (let i = 0; i < this.waterNodeCount; i++) {
      this.waterNodes.push({ h: 0, v: 0 });
    }

    // Update UI visibility
    this.dom.menuScreen.classList.add('hidden');
    this.dom.resultModal.classList.add('hidden');
    if (this.dom.ritualPanel) this.dom.ritualPanel.classList.add('hidden');
    if (this.dom.noPaperChoices) this.dom.noPaperChoices.classList.add('hidden');
    if (this.dom.btnFlush) this.dom.btnFlush.classList.remove('hidden');
    this.dom.hud.classList.remove('hidden');
    this.dom.hud.classList.toggle('dark-theme', Boolean(this.toilet.hasDarkInterior));
    this.dom.hudLevelTitle.textContent = title;
    this.baseTip = `💡 ${tip}`;
    this.livePaceState = 'idle';
    this.dom.hudTip.textContent = this.baseTip;
    this.dom.hudTip.classList.remove('tip-warn', 'tip-good');
    this.dom.controlsHint.classList.add('hidden');
    this.rightTapHoldTimer = 0;

    // Opening Ready -> Start sequence (pull trousers down + sit/squat down before timer begins!)
    this.prepPhase = 'ready';
    this.prepTimer = 0;
    this.prepDuration = 1.45;
    this.prepSetChimed = false;
    this.goBannerTimer = 0;
    this.falseStartType = null;
    this.falseStartHitPants = false;
    this.falseStartHitSeat = false;
    this.falseStartPenalty = 0;
    this.falseStartGrams = 0;
    this.falseStartStains = [];
    this.lastFalseStartDripAt = 0;

    // Delay live Interactive 3-Step Tutorial Coach until START! fires so player watches READY cleanly!
    this.pendingTutorialStart = Boolean(!this.saveData.tutorialDone || this.forceTutorialNextRound);
    this.forceTutorialNextRound = false;
    this.tutorialActive = false;
    this.tutorialStep = 'done';
    if (this.dom.tutorialCoach) this.dom.tutorialCoach.classList.add('hidden');

    this.sound.playReadyTick(false);
    this.state = 'playing';
    this.resize();
    this.updateHud();
  }

  // ---- Geometry Helpers ----
  getPlayfield() {
    // Zoomed-in framing shifted slightly left so the front knee, dropped trousers, and phone
    // sit cleanly inside the center stage without overlapping the right-hand push slider!
    const sideMargin = Math.min(68, Math.max(46, this.width * 0.125));
    const bowlWidth = Math.min(420, Math.max(225, this.width - sideMargin * 2));
    const left = (this.width - bowlWidth) * 0.5 - Math.min(28, this.width * 0.065);
    const hudBottom = Math.max(122, this.height * 0.155);
    const hudRect = (this.dom.hud && !this.dom.hud.classList.contains('hidden'))
      ? this.dom.hud.getBoundingClientRect()
      : null;
    const visualHudBottom = hudRect && hudRect.bottom > 80
      ? Math.min(this.height * 0.34, Math.ceil(hudRect.bottom))
      : Math.max(158, hudBottom + 36);
    const availH = Math.max(360, this.height - hudBottom - 16);
    // Lock height relative to bowlWidth so the cutaway toilet keeps real proportions:
    // at 2.02 the bowl was stretched ~1.7x vertically, making the seat-to-floor gap
    // (and therefore the seated figure's shin) far longer than a real toilet's.
    const height = Math.min(availH, bowlWidth * 1.62);
    const top = hudBottom + (availH - height) * 0.56;

    const turbX = this.turbulenceOffset * bowlWidth * 0.04;
    const balanceSwayX = this.balanceLossTimer > 0
      ? Math.sin(this.elapsed * 18.5) * 14 * Math.min(1, this.balanceLossTimer / 1.35) * this.balanceLossDir
      : 0;
    const baseWaterNormY = Math.max(0.46, Math.min(0.84, this.toilet.waterSurfaceY + this.waterDepth.depthOffset));
    const rimY = top + (this.toilet.rimY ?? 0.36) * height;
    const baseWaterY = top + baseWaterNormY * height;
    // Archimedes water rise from submerged stool volume + Seaside wave swells + Clogged rise!
    const maxRise = Math.min(22, Math.max(6, (baseWaterY - rimY) * 0.24));
    const dispPx = Math.max(0, Math.min(maxRise, this.waterDisplacementPx || 0));
    const waveLiftPx = this.toilet.isOpenSea ? (this.oceanWaveSurge || 0) : 0;
    const clogRisePx = this.cloggedActive ? Math.min((baseWaterY - rimY) * 0.52, 42) : 0;
    const waterY = this.toilet.isDryPit
      ? top + this.toilet.basinBottomY * height
      : Math.max(rimY + 14, baseWaterY - dispPx - waveLiftPx - clogRisePx);
    const waterNormY = (waterY - top) / height;

    return {
      left,
      top,
      hudBottom,
      visualHudBottom,
      width: bowlWidth,
      height,
      turbX,
      balanceSwayX,
      toX: (nx) => left + nx * bowlWidth + turbX,
      toY: (ny) => top + ny * height,
      nozzleX: left + (this.toilet.nozzleX ?? 0.49) * bowlWidth + turbX * 0.3 + balanceSwayX,
      nozzleY: top + (this.toilet.nozzleY ?? 0.365) * height,
      buttDangerY: top + (this.toilet.buttDangerY ?? 0.405) * height,
      rimY,
      floorY: top + (this.toilet.floorY ?? 0.89) * height,
      baseWaterY,
      waterY,
      waterNormY,
      basinBottomY: top + this.toilet.basinBottomY * height,
      poolLeftX: left + this.toilet.poolLeftX * bowlWidth + turbX,
      poolRightX: left + this.toilet.poolRightX * bowlWidth + turbX,
      weirX: left + (this.toilet.weirX ?? 0.25) * bowlWidth + turbX,
      drainX: left + (this.toilet.drainX ?? 0.22) * bowlWidth + turbX,
    };
  }

  handleFalseStart(dt, pf) {
    const isPantsZone = this.prepTimer < this.prepDuration * 0.52;
    const zone = isPantsZone ? 'pants' : 'seat';
    const stoolColor = this.dragonfruitActive ? '#9D174D' : (this.stool?.color || '#78350F');
    const isSquat = this.toilet?.posture === 'squat';

    const addStain = (target) => {
      if (this.falseStartStains.length >= 16) return;
      this.falseStartStains.push({
        target,
        ox: (Math.random() - 0.5) * (target === 'pants' ? 20 : 34),
        oy: (Math.random() - 0.5) * (target === 'pants' ? 16 : 6),
        rx: 5.5 + Math.random() * 6.5,
        ry: 3.5 + Math.random() * 4.5,
        rot: (Math.random() - 0.5) * 0.9,
        dripLen: 4 + Math.random() * 11,
        color: stoolColor,
      });
    };

    const spawnSplatter = (sx, sy, count) => {
      for (let i = 0; i < count; i++) {
        this.droplets.push({
          x: sx + (Math.random() - 0.5) * 16,
          y: sy + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 160,
          vy: -40 - Math.random() * 120,
          r: 2.4 + Math.random() * 3.0,
          color: stoolColor,
          isStoolSplat: true,
          hitButt: true,
          life: 0.55 + Math.random() * 0.35,
          maxLife: 0.9,
        });
      }
    };

    const firstTime = this.falseStartPenalty === 0;
    const newlyHitSeat = !firstTime && zone === 'seat' && !this.falseStartHitSeat;

    if (firstTime) {
      this.falseStartType = zone;
      if (zone === 'pants') {
        this.falseStartHitPants = true;
        this.falseStartPenalty = 750;
      } else {
        this.falseStartHitSeat = true;
        this.falseStartPenalty = 550;
      }
      this.sound.playFalseStartSplat();
      this.shakeTime = 0.48;
      this.shakeIntensity = 9;
      this.buttShockTimer = 0.65;
      this.expression = '😱';

      const msg = zone === 'pants'
        ? tr('😱 未除完褲就痾！賴咗落條褲！-750分！')
        : isSquat
          ? tr('😱 未蹲穩就痾！賴晒落坑邊！-550分！')
          : tr('😱 未坐穩就痾！塗晒落廁板！-550分！');
      this.addFloatingText(pf.nozzleX, Math.max(pf.visualHudBottom + 36, pf.rimY - 58), msg, '#DC2626');

      for (let i = 0; i < 5; i++) addStain(zone);
      spawnSplatter(pf.nozzleX, pf.rimY - 12, 10);
      this.lastFalseStartDripAt = this.prepTimer;
    } else {
      if (zone === 'pants') this.falseStartHitPants = true;
      else this.falseStartHitSeat = true;
      if (newlyHitSeat) {
        this.sound.playFalseStartSplat();
        this.addFloatingText(
          pf.nozzleX,
          Math.max(pf.visualHudBottom + 42, pf.rimY - 40),
          isSquat ? tr('😱 連坑邊都中埋招！') : tr('😱 連廁板都塗埋一份！'),
          '#DC2626'
        );
      }
      const extraRate = 540 * (0.35 + this.force);
      this.falseStartPenalty = Math.min(1800, this.falseStartPenalty + extraRate * dt);
      this.falseStartGrams += dt * 45 * (0.35 + this.force);
      this.expression = '😱';
      if (this.prepTimer - this.lastFalseStartDripAt >= 0.14) {
        this.lastFalseStartDripAt = this.prepTimer;
        addStain(zone);
        spawnSplatter(pf.nozzleX, pf.rimY - 10, 4);
      }
    }
  }

  // ---- Main Simulation Step ----
  update(dt) {
    if (this.state !== 'playing') return;

    const pf = this.getPlayfield();

    // Smoothly animate standing up, lid, bidet wand, bucket pour & plunger during ritual / flushing
    if (this.wipeAnimTimer > 0) this.wipeAnimTimer = Math.max(0, this.wipeAnimTimer - dt);
    if (this.bidetAnimTimer > 0) this.bidetAnimTimer = Math.max(0, this.bidetAnimTimer - dt);
    if (this.bucketPourTimer > 0) this.bucketPourTimer = Math.max(0, this.bucketPourTimer - dt);
    if (this.plungerAnim > 0) this.plungerAnim = Math.max(0, this.plungerAnim - dt);
    if (this.noPaperTubeShake > 0) this.noPaperTubeShake = Math.max(0, this.noPaperTubeShake - dt);
    if (this.standProgress !== this.standingTarget) {
      this.standProgress += (this.standingTarget - this.standProgress) * Math.min(1, dt * 6.8);
      if (Math.abs(this.standingTarget - this.standProgress) < 0.005) this.standProgress = this.standingTarget;
    }
    if (this.lidProgress !== this.lidTarget) {
      const lidSpeed = this.lidTarget < this.lidProgress ? 18.0 : 10.5;
      this.lidProgress += (this.lidTarget - this.lidProgress) * Math.min(1, dt * lidSpeed);
      if (Math.abs(this.lidTarget - this.lidProgress) < 0.005) this.lidProgress = this.lidTarget;
    }

    // Live Seaside ocean waves!
    if (this.toilet.isOpenSea) {
      this.updateSeasideWaves(dt, pf);
    }

    // ---- FLUSHING PHASE: True S-trap / P-trap / Vacuum / Ocean Tide / Plunger Physics! ----
    if (this.flushing) {
      this.updateFlushPhysics(dt, pf);
      return;
    }

    // ---- POST-POOP FINISHING RITUAL (Optional Bidet -> Wipe -> Stand Up -> Close Lid -> Flush!) ----
    // Main speedrun timer (this.elapsed) is already locked so player can admire their work & finish cleanly!
    if (this.ritualPhase !== 'poop') {
      this.aperture += (0 - this.aperture) * Math.min(1, dt * 14);
      this.force += (0 - this.force) * Math.min(1, dt * 14);
      this.strain = Math.max(0, this.strain - 40 * dt);
      if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.buttShockTimer > 0) this.buttShockTimer = Math.max(0, this.buttShockTimer - dt);
      if (this.balanceLossTimer > 0) this.balanceLossTimer = Math.max(0, this.balanceLossTimer - dt);

      this.updateFallingPieces(dt, pf);
      this.updateToiletPaper(dt, pf);
      this.updateWater(dt);
      this.updateParticles(dt, pf);
      this.expression =
        (this.ritualPhase === 'no_paper' || this.ritualPhase === 'no_water') ? '😱' :
        this.ritualPhase === 'bidet' ? '😌' :
        this.ritualPhase === 'wipe' ? '🧻' : '😇';
      this.updateHud();
      return;
    }

    // ---- POOPING PHASE ----
    // Progressive keyboard control: gentle fine-tuning on short taps (~4% per 100ms), smooth ramp on hold!
    const anyKeyHeld = this.keys.w || this.keys.s || this.keys.up || this.keys.down;
    this.keyHoldTime = anyKeyHeld ? Math.min(0.6, (this.keyHoldTime || 0) + dt) : 0;
    const holdFrac = Math.min(1, this.keyHoldTime / 0.45);
    const keyRate = 0.42 + holdFrac * holdFrac * 1.03;
    if (this.keys.w) this.targetAperture = Math.min(1, this.targetAperture + keyRate * dt);
    if (this.keys.s) this.targetAperture = Math.max(0, this.targetAperture - keyRate * dt);
    if (this.keys.up) this.targetForce = Math.min(1, this.targetForce + keyRate * dt);
    if (this.keys.down) this.targetForce = Math.max(0, this.targetForce - keyRate * dt);

    // Quick tap-push pulse decay for one-handed / tap play on the right force slider
    if (this.rightPointerId === null && this.rightTapHoldTimer > 0) {
      this.rightTapHoldTimer = Math.max(0, this.rightTapHoldTimer - dt);
      if (this.rightTapHoldTimer <= 0) {
        this.targetForce = 0;
      }
    }

    // Smooth slider response
    this.prevAperture = this.aperture;
    this.aperture += (this.targetAperture - this.aperture) * Math.min(1, dt * 18);
    this.force += (this.targetForce - this.force) * Math.min(1, dt * 16);

    // ---- OPENING READY -> START COUNTDOWN (Pull trousers down + sit/squat down!) ----
    if (this.prepPhase === 'ready') {
      this.prepTimer += dt;
      if (!this.prepSetChimed && this.prepTimer >= this.prepDuration * 0.52) {
        this.prepSetChimed = true;
        this.sound.playReadyTick(true);
      }

      if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.buttShockTimer > 0) this.buttShockTimer = Math.max(0, this.buttShockTimer - dt);

      // Premature Poop / False Start check! (Only triggers if player actively opens & pushes before START!)
      const minOpen = Math.max(0.14, this.stool.minAperture);
      const isPrematurePushing =
        this.aperture >= minOpen &&
        (this.force >= 0.14 || (this.stool.autoExtrude > 0 && this.aperture >= Math.max(0.18, minOpen)));
      if (isPrematurePushing) {
        this.handleFalseStart(dt, pf);
      }

      this.updateWater(dt);
      this.updateParticles(dt, pf);

      if (this.prepTimer >= this.prepDuration) {
        this.prepPhase = 'active';
        this.goBannerTimer = 0.80;
        this.sound.playStartGo();
        if (this.pendingTutorialStart) {
          this.pendingTutorialStart = false;
          this.startTutorialCoach();
        }
      }

      this.updateHud();
      return;
    }

    if (this.goBannerTimer > 0) {
      this.goBannerTimer = Math.max(0, this.goBannerTimer - dt);
    }

    if (!this.isTutorialTimerPaused()) {
      this.elapsed += dt;
    }
    this.updateTutorialCoach(dt);
    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
    if (this.buttShockTimer > 0) this.buttShockTimer = Math.max(0, this.buttShockTimer - dt);
    if (this.balanceLossTimer > 0) {
      this.balanceLossTimer = Math.max(0, this.balanceLossTimer - dt);
      // Losing balance causes a comical mid-seat wobble: subtle involuntary twitch + water slosh!
      const wob = Math.sin(this.elapsed * 22) * (this.balanceLossTimer / 1.35);
      this.force = Math.max(0, Math.min(1, this.force + wob * 0.12));
      if (this.waterNodes.length >= 6) {
        this.waterNodes[2].v += wob * 90 * dt;
        this.waterNodes[this.waterNodes.length - 3].v -= wob * 90 * dt;
      }
    }

    // Airplane turbulence (dramatically amplified during Severe Turbulence Easter Egg!)
    if (this.toilet.turbulence > 0) {
      const severeBoost = this.severeTurbTimer > 0 ? 3.1 : 1.0;
      this.turbulenceOffset = (
        Math.sin(this.elapsed * (this.severeTurbTimer > 0 ? 7.8 : 2.1)) * 0.65 +
        Math.sin(this.elapsed * (this.severeTurbTimer > 0 ? 15.4 : 5.3)) * 0.35
      ) * severeBoost;
    } else {
      this.turbulenceOffset = 0;
    }

    // Strain / Stamina logic (includes sphincter fatigue from rapid open/close pumping; paused during optional phone bonus!)
    if (this.overstrainedTimer > 0) {
      this.overstrainedTimer -= dt;
      this.strain = Math.max(0, this.strain - dt * 55);
      // Forced relaxation during cramp
      this.force *= 0.25;
    } else if (this.phoneState === 'falling') {
      // Gently pause strain buildup while the optional phone-catch bonus prompt is active
      this.strain = Math.max(0, this.strain - 12 * dt);
    } else {
      // Pushing hard against a tight opening or holding max push raises strain
      const constrictionPenalty = Math.max(0, this.stool.minAperture - this.aperture) * 2.2;
      const pushStress = (this.force > 0.55 ? (this.force - 0.50) * 52 : 0) +
        (this.force * constrictionPenalty * 95);
      const spicyUrgency = this.stool.autoPressure > 0.2 && this.aperture < 0.08 ? 22 : 0;

      // Rapidly sawing the left aperture slider open/closed under pressure causes sphincter fatigue!
      const apertureVel = Math.abs(this.aperture - this.prevAperture) / Math.max(0.008, dt);
      const apertureChurnStress = (this.force > 0.22 && apertureVel > 1.85)
        ? Math.min(34, (apertureVel - 1.85) * 14)
        : 0;

      const totalStress = pushStress + spicyUrgency + apertureChurnStress;
      if (totalStress > 5) {
        this.strain = Math.min(100, this.strain + totalStress * dt);
      } else {
        this.strain = Math.max(0, this.strain - (26 + (1 - this.force) * 20) * dt);
      }
      if (this.strain > this.maxStrain) this.maxStrain = this.strain;

      if (this.strain >= 100) {
        this.overstrainedTimer = 1.05;
        this.overstrainCount++;
        this.sound.playOverstrain();
        this.triggerShake(0.32, 6);
        const recentPinches = this.pinchTimestamps.filter((t) => this.elapsed - t <= 4.5).length;
        const crampMsg = recentPinches >= 3 ? tr('🥵 狂夾抽筋！括約肌要唞唞！') : tr('🥵 谷爆氣！唞一唞！');
        this.addFloatingText(pf.nozzleX, pf.nozzleY - 22, crampMsg, '#ef4444');
        if (this.activePiece && this.activePiece.nodes.length >= 2) {
          this.detachActivePiece(false);
        }
      }
    }

    // Extrusion physics
    this.updateExtrusion(dt, pf);

    // Falling pieces & collision
    this.updateFallingPieces(dt, pf);

    // Water & droplets
    this.updateWater(dt);
    this.updateParticles(dt, pf);

    // Live in-game tr("貼水緩降") speed & splash-danger coaching state
    this.updateLivePaceCoaching(pf);

    // Hidden Easter Egg mid-round events (Airplane Severe Turbulence / Phone Slip / Cockroach!)
    this.updateEasterEggEvents(dt, pf);

    // Mood expression
    if (this.balanceLossTimer > 0) {
      this.expression = '😵';
    } else if (this.buttShockTimer > 0 || this.severeTurbTimer > 0 || this.phoneState === 'falling') {
      this.expression = '😱';
    } else if (this.overstrainedTimer > 0 || this.strain > 75) {
      this.expression = '🥵';
    } else if (this.force > 0.65) {
      this.expression = '😤';
    } else if (this.remainingGrams <= 0.1) {
      this.expression = '😇';
    } else if (this.activePiece && this.activePiece.nodes.length > 0) {
      this.expression = '😌';
    } else {
      this.expression = '🙂';
    }

    // Auto-transition to Post-Poop Finishing Ritual (no instant forced flush!)
    if (this.remainingGrams <= 0.5 && !this.activePiece) {
      // Settled dry-pit nodes never get inWater, and a node held above the pit floor
      // by rope constraints can keep a jittering vy forever — exclude settled nodes
      // and add a grace timeout so a finished round always transitions.
      const stillFalling = this.fallingPieces.some((p) =>
        p.nodes.some((n) => !n.inWater && !n.settledDry && n.y < pf.waterY - 2 && Math.abs(n.vy) > 15)
      );
      if (this.allOutSince == null) this.allOutSince = this.elapsed;
      const graceExpired = this.elapsed - this.allOutSince >= 1.5;
      if (!stillFalling || graceExpired) {
        this.enterRitualPhase('complete');
      }
    } else if (this.elapsed >= this.timeLimit) {
      if (this.activePiece) this.detachActivePiece(false);
      this.enterRitualPhase('timeout');
    }

    this.updateHud();
  }

  updateLivePaceCoaching(pf) {
    if (this.ritualPhase !== 'poop' || !this.toilet || this.toilet.isDryPit) {
      this.livePaceState = 'idle';
      return;
    }
    if (this.buttShockTimer > 0) {
      this.livePaceState = 'splashed';
      return;
    }

    const safeMax = this.getSafeForceMax();
    const minOpen = Math.max(0.10, this.stool.minAperture * 0.6);
    const extrudingNow = this.aperture >= minOpen && this.force > 0.12;

    let activeTipDist = Infinity;
    let activeTipVy = 0;
    if (this.activePiece && this.activePiece.nodes.length > 0) {
      const tip = this.activePiece.nodes[0];
      activeTipDist = pf.waterY - tip.y;
      activeTipVy = tip.vy || 0;
    }

    const fastFallingDanger = this.fallingPieces.some((p) =>
      p.nodes.some((n) => !n.inWater && n.y < pf.waterY && (pf.waterY - n.y) < 110 && n.vy > 195)
    );

    const pushingTooHard = extrudingNow && (this.force > safeMax + 0.08 || (this.aperture > 0.72 && this.force > safeMax));
    const nearWaterTooFast = activeTipDist > -4 && activeTipDist < 76 && activeTipVy > 135;

    if (pushingTooHard || nearWaterTooFast || fastFallingDanger) {
      this.livePaceState = 'too_fast';
    } else if (activeTipDist > -16 && activeTipDist < 68 && extrudingNow && this.force <= safeMax + 0.04 && activeTipVy <= 135) {
      this.livePaceState = 'good_gentle';
    } else {
      this.livePaceState = 'idle';
    }
  }

  updateEasterEggEvents(dt, pf) {
    const progress = this.outputGrams / Math.max(1, this.targetGrams);

    // 1. Airplane Severe Turbulence (tr("飛機突遇劇烈氣流・扣好安全帶!"))
    if (this.severeTurbRoll && !this.severeTurbTriggered && progress >= this.severeTurbTriggerPct) {
      this.severeTurbTriggered = true;
      this.severeTurbTimer = 3.4;
      this.sound.playCabinChime();
      this.triggerShake(3.4, 7.5);
      if (this.dom.turbBanner) this.dom.turbBanner.classList.remove('hidden');
      this.addFloatingText(pf.nozzleX, pf.nozzleY - 22, tr('✈️🌩️ 飛機突遇劇烈氣流！！'), '#DC2626');
    }
    if (this.severeTurbTimer > 0) {
      this.severeTurbTimer = Math.max(0, this.severeTurbTimer - dt);
      // Violent cabin sloshing in the blue airplane toilet water!
      const sloshDir = Math.sin(this.elapsed * 10.5);
      if (this.waterNodes.length >= 6) {
        this.waterNodes[2].v += sloshDir * 190 * dt;
        this.waterNodes[this.waterNodes.length - 3].v -= sloshDir * 190 * dt;
      }
      // Lateral G-force gusts buffet airborne stool pieces!
      const gustAx = Math.cos(this.elapsed * 12.2) * 260;
      for (const piece of this.fallingPieces) {
        for (const n of piece.nodes) {
          if (!n.inWater) n.vx += gustAx * dt;
        }
      }
      if (this.severeTurbTimer <= 0) {
        if (this.dom.turbBanner) this.dom.turbBanner.classList.add('hidden');
        this.sound.playEasterEgg();
        this.addFloatingText(pf.nozzleX, pf.nozzleY - 14, tr('✈️ 氣流過咗！三萬呎生還 +99分！'), '#0284C7');
      }
    }

    // 2. Phone Slipping Toward Toilet Quick-Save Event (tr("電話差啲跌落馬桶!"))
    if (this.phoneRoll && this.phoneState === 'idle' && progress >= this.phoneTriggerPct) {
      this.phoneState = 'falling';
      this.phoneTimer = 2.25;
      this.phoneX = pf.toX(0.68);
      this.phoneY = pf.toY(0.28);
      this.phoneRot = -0.3;
      this.phoneFade = 1;
      this.sound.playNoPaperAlarm();
      this.triggerShake(0.22, 4);
      if (this.dom.phoneCatchBtn) this.dom.phoneCatchBtn.classList.remove('hidden');
      this.addFloatingText(this.phoneX, this.phoneY - 12, tr('😱 部電話滑出褲袋！！'), '#EF4444');
    } else if (this.phoneState === 'falling') {
      this.phoneTimer -= dt;
      const tNorm = Math.max(0, Math.min(1, 1 - this.phoneTimer / 2.25));
      // Slow-mo dramatic tumble toward the front rim/water!
      this.phoneX = pf.toX(0.68) - Math.sin(tNorm * Math.PI * 0.85) * pf.width * 0.09;
      this.phoneY = pf.toY(0.28) + (pf.waterY - pf.toY(0.28) - 18) * Math.pow(tNorm, 1.35);
      this.phoneRot += dt * 4.8;
      if (this.phoneTimer <= 0) {
        // Missed the tap -> bounces safely off front porcelain rim onto the bathroom tiles (whew!)
        this.phoneState = 'floor';
        this.phoneX = pf.toX(0.86);
        this.phoneY = pf.floorY - 6;
        this.phoneRot = 1.48;
        this.phoneFade = 2.4;
        if (this.dom.phoneCatchBtn) this.dom.phoneCatchBtn.classList.add('hidden');
        this.sound.playPhoneCatch(false);
        this.addFloatingText(pf.nozzleX + 18, pf.rimY - 10, tr('😅 跌咗落地下！好彩冇跌落屎坑 +44分'), '#D97706');
      }
    } else if ((this.phoneState === 'caught' || this.phoneState === 'floor') && this.phoneFade > 0) {
      this.phoneFade = Math.max(0, this.phoneFade - dt);
    }

    // 3. Interactive Bathroom Cockroach (tr("廁所小強路過！快撳 ?! 拍死佢！"))
    if (this.roachRoll && !this.roachTriggered && progress >= this.roachTriggerPct) {
      this.roachTriggered = true;
      this.roachActive = true;
      this.roachState = 'entering';
      this.roachOutcome = 'none';
      this.roachX = this.width + 18;
      this.roachStopX = pf.toX(0.79);
      this.roachDir = -1;
      this.roachPauseTimer = 0;
      this.roachFleeElapsed = 0;
      this.buttShockTimer = Math.max(this.buttShockTimer, 0.55);
      this.sound.playEasterEgg();
      this.addFloatingText(pf.toX(0.74), pf.floorY - 34, tr('🪳 小強出現！快撳「?!」拍死佢！'), '#7C3AED');
    }
    if (this.roachSwatTimer > 0) {
      this.roachSwatTimer = Math.max(0, this.roachSwatTimer - dt);
    }
    if (this.roachActive) {
      const stopX = pf.toX(0.79);
      this.roachStopX = stopX;
      if (this.roachState === 'entering') {
        this.roachX -= 110 * dt;
        if (this.roachX <= stopX) {
          this.roachX = stopX;
          this.roachDir = 0;
          this.roachState = 'paused';
          this.roachPauseTimer = this.roachPauseMax; // clickable reaction window with "?!" bubble!
        }
      } else if (this.roachState === 'paused') {
        this.roachPauseTimer -= dt;
        if (this.roachPauseTimer <= 0) {
          this.roachState = 'fleeing';
          this.roachDir = 1;
          this.roachFleeElapsed = 0;
        }
      } else if (this.roachState === 'fleeing') {
        this.roachFleeElapsed += dt;
        const fleeSpeed = this.roachOutcome === 'missed' ? 295 : 195;
        this.roachX += fleeSpeed * dt; // bolts away!
        if (this.roachX > this.width + 32) {
          if (this.roachOutcome === 'none') this.roachOutcome = 'escaped';
          if (this.roachSwatTimer <= 0) {
            this.roachActive = false;
          }
        }
      } else if (this.roachState === 'squashed') {
        this.roachSquashFade = Math.max(0, this.roachSquashFade - dt);
        if (this.roachSquashFade <= 0) {
          this.roachActive = false;
        }
      }
    }

    // 4. Sudden Power Blackout (tr("突然停電！"))
    if (this.blackoutRoll && !this.blackoutTriggered && progress >= this.blackoutTriggerPct) {
      this.blackoutTriggered = true;
      this.blackoutTimer = 3.5;
      this.sound.playPowerOut();
      this.triggerShake(0.2, 4);
      this.addFloatingText(pf.nozzleX, pf.nozzleY - 18, tr('💡 突然停電！！靠電話電筒頂住！'), '#FDE047');
    }
    if (this.blackoutTimer > 0) {
      this.blackoutTimer = Math.max(0, this.blackoutTimer - dt);
      if (this.blackoutTimer <= 0) {
        this.sound.playEasterEgg();
        this.addFloatingText(pf.nozzleX, pf.nozzleY - 14, tr('💡 復電啦！摸黑特務 +78分！'), '#10B981');
      }
    }

    // 5. Someone Suddenly Opens the Door (tr("有人突襲開門！"))
    if (this.doorOpenRoll && this.doorOpenState === 'idle' && progress >= this.doorOpenTriggerPct) {
      this.doorOpenState = 'open';
      this.doorOpenTimer = 2.25;
      this.sound.playNoPaperAlarm();
      this.triggerShake(0.25, 5);
      this.buttShockTimer = Math.max(this.buttShockTimer, 0.7);
      if (this.dom.doorKickBtn) this.dom.doorKickBtn.classList.remove('hidden');
      this.addFloatingText(pf.toX(0.74), pf.rimY - 20, tr('🚪😳 有人推門入嚟！「唔好意思！」'), '#EF4444');
    } else if (this.doorOpenState === 'open') {
      this.doorOpenTimer -= dt;
      if (this.doorOpenTimer <= 0) {
        this.doorOpenState = 'escaped';
        this.doorOpenTimer = 0.6;
        if (this.dom.doorKickBtn) this.dom.doorKickBtn.classList.add('hidden');
        this.sound.playLidClose();
        this.addFloatingText(pf.toX(0.72), pf.rimY - 16, tr('😳 對方尷尬閂門逃走！+50分'), '#D97706');
      }
    } else if ((this.doorOpenState === 'kicked' || this.doorOpenState === 'escaped') && this.doorOpenTimer > 0) {
      this.doorOpenTimer = Math.max(0, this.doorOpenTimer - dt);
    }

    // 6. Impatient Door Knocking (tr("有人係咁敲門催促！"))
    if (this.knockRoll && !this.knockTriggered && progress >= this.knockTriggerPct) {
      this.knockTriggered = true;
      this.knockTimer = 3.0;
      this.sound.playDoorKnock();
      this.triggerShake(0.35, 4.5);
      const knockLine = this.toilet.id === 'marathon'
        ? tr('✊ 叩叩叩！「仲有 2 分鐘起跑啦喂！」')
        : tr('✊ 叩叩叩！「入面仲要幾耐呀？急死啦！」');
      this.addFloatingText(pf.toX(0.66), pf.rimY - 22, knockLine, '#EA580C');
    }
    if (this.knockTimer > 0) {
      const prev = this.knockTimer;
      this.knockTimer = Math.max(0, this.knockTimer - dt);
      if (prev > 1.5 && this.knockTimer <= 1.5) {
        this.sound.playDoorKnock();
        this.triggerShake(0.25, 3.5);
      }
    }

    // 7. Sudden Earthquake (tr("突發地震！"))
    if (this.quakeRoll && !this.quakeTriggered && progress >= this.quakeTriggerPct) {
      this.quakeTriggered = true;
      this.quakeTimer = 3.3;
      this.sound.playEarthquake();
      this.triggerShake(3.3, 9.0);
      if (this.dom.quakeBanner) this.dom.quakeBanner.classList.remove('hidden');
      this.addFloatingText(pf.nozzleX, pf.nozzleY - 24, tr('🌋 突發地震！走定痾埋先？！'), '#DC2626');
    }
    if (this.quakeTimer > 0) {
      this.quakeTimer = Math.max(0, this.quakeTimer - dt);
      if (this.waterNodes.length >= 6) {
        const qSlosh = Math.sin(this.elapsed * 16.5);
        this.waterNodes[2].v += qSlosh * 220 * dt;
        this.waterNodes[this.waterNodes.length - 3].v -= qSlosh * 220 * dt;
      }
      if (this.quakeTimer <= 0) {
        if (this.dom.quakeBanner) this.dom.quakeBanner.classList.add('hidden');
        this.sound.playEasterEgg();
        this.addFloatingText(pf.nozzleX, pf.nozzleY - 14, tr('🌋 地震停咗！臨危不亂硬漢 +99分！'), '#10B981');
      }
    }
  }

  updateSeasideWaves(dt, pf) {
    this.oceanWavePhase += dt * 1.15;
    // Periodic ocean swell rolling in every ~5.5 seconds!
    const swell = Math.max(0, Math.sin(this.oceanWavePhase) - 0.25) / 0.75; // 0..1
    this.oceanWaveSurge = swell * 28;

    // Ebb tide: as each swell recedes, the sea drags floating stool & paper seaward
    // (toward the left edge) and carries pieces away piece by piece, instead of
    // everything piling up until a final flush. Scoring is unaffected — dive entries
    // and splash damage are already recorded when a piece first enters the water.
    const prevSwell = this.oceanPrevSwell ?? swell;
    this.oceanPrevSwell = swell;
    const ebbRate = Math.max(0, (prevSwell - swell) / Math.max(0.008, dt)); // swell units/sec
    // Gentle drift only: stool should slowly float seaward over several
    // waves, not vanish the moment it lands (player feedback 2026-12-12).
    const ebbSpeed = Math.min(55, ebbRate * 130); // px/s seaward at strong ebb
    if (ebbSpeed > 4) {
      for (const piece of this.fallingPieces) {
        for (const n of piece.nodes) {
          if (n.inWater) {
            n.vx -= ebbSpeed * dt * 1.7;
            if (n.vx < -70) n.vx = -70; // cap drift speed
          }
        }
      }
      for (const tp of this.tpPieces) {
        for (const n of tp.nodes) {
          if (n.inWater) {
            n.vx -= ebbSpeed * dt * 1.7;
            if (n.vx < -70) n.vx = -70;
          }
        }
      }
    }
    // Pieces fully carried past the seaward edge leave the scene
    const seaEdgeX = pf.left - 24;
    let carriedAway = 0;
    this.fallingPieces = this.fallingPieces.filter((piece) => {
      const gone = piece.nodes.length > 0 && piece.nodes.every((n) => n.x < seaEdgeX);
      if (gone) carriedAway++;
      return !gone;
    });
    this.tpPieces = this.tpPieces.filter(
      (tp) => !(tp.nodes.length > 0 && tp.nodes.every((n) => n.x < seaEdgeX))
    );
    if (carriedAway > 0 && this.elapsed - (this.oceanCarryNoticeAt ?? -10) >= 3) {
      this.oceanCarryNoticeAt = this.elapsed;
      this.addFloatingText(pf.toX(0.30), pf.waterY - 18, tr('🌊 海浪帶走啦，拜拜～'), '#0284C7');
    }

    if (swell > 0.65 && this.ritualPhase === 'poop' && this.elapsed - this.oceanWaveNoticeAt >= 5.2) {
      this.oceanWaveNoticeAt = this.elapsed;
      this.addFloatingText(pf.toX(0.72), pf.waterY - 22, tr('🌊 大浪湧埋嚟！小心彈水！'), '#0284C7');
    }

    // Drive rolling wave crests across the open ocean surface
    if (this.waterNodes.length >= 6) {
      const rightIdx = this.waterNodes.length - 2;
      this.waterNodes[rightIdx].v += Math.sin(this.oceanWavePhase * 2.4) * (40 + swell * 135) * dt;
      if (swell > 0.35) {
        const midIdx = Math.floor(this.waterNodes.length * 0.5);
        this.waterNodes[midIdx].v -= swell * 75 * dt;
      }
    }
  }

  catchFallingPhone() {
    if (this.phoneState !== 'falling') return;
    this.phoneState = 'caught';
    this.phoneFade = 1.6;
    if (this.dom.phoneCatchBtn) this.dom.phoneCatchBtn.classList.add('hidden');
    this.sound.playPhoneCatch(true);
    this.addFloatingText(this.phoneX, this.phoneY - 18, tr('📱🙌 神手凌空救機！+88分！'), '#10B981');
  }

  kickDoorShut() {
    if (this.doorOpenState !== 'open') return;
    this.doorOpenState = 'kicked';
    this.doorOpenTimer = 0.9;
    if (this.dom.doorKickBtn) this.dom.doorKickBtn.classList.add('hidden');
    this.sound.playLidClose();
    this.sound.playEasterEgg();
    this.triggerShake(0.24, 6);
    const pf = this.getPlayfield();
    this.addFloatingText(pf.toX(0.70), pf.rimY - 18, tr('🦵 砰！神腿頂門成功！+92分！'), '#10B981');
  }

  tryTapRoach(localX, localY) {
    if (!this.roachActive || this.roachState === 'squashed' || this.roachOutcome !== 'none') {
      return false;
    }
    const pf = this.getPlayfield();
    const roachY = pf.floorY - 4;
    const bubbleY = roachY - 30;

    // Generous mobile tap hitbox covering both the roach body and the clickable "?!" bubble
    const nearRoach = Math.hypot(localX - this.roachX, localY - roachY) <= 56;
    const nearBubble = Math.hypot(localX - this.roachX, localY - bubbleY) <= 54;
    // Also catch late taps aimed at where the "?!" bubble just was during early flee!
    const nearLateSpot = (
      this.roachState === 'fleeing' &&
      this.roachFleeElapsed <= 0.95 &&
      (Math.hypot(localX - this.roachStopX, localY - bubbleY) <= 56 ||
       Math.hypot(localX - this.roachStopX, localY - roachY) <= 56)
    );

    if (!nearRoach && !nearBubble && !nearLateSpot) return false;

    // Fast reaction -> SPLAT! Instant KO!
    const canKillNow = (
      (this.roachState === 'entering' && this.roachX <= this.width - 8) ||
      (this.roachState === 'paused' && this.roachPauseTimer > 0.22)
    );

    if (canKillNow) {
      this.roachState = 'squashed';
      this.roachOutcome = 'squashed';
      this.roachSwatTimer = 0.65;
      this.roachSwatX = this.roachX;
      this.roachSwatHit = true;
      this.roachSquashFade = 4.2;
      this.sound.playRoachSlap(true);
      this.triggerShake(0.22, 6.5);
      this.addFloatingText(this.roachX - 10, pf.floorY - 52, tr('💥🩴 啪！極速一拍 KO 小強！+128分！'), '#10B981');
      return true;
    }

    // Too slow (tail end of pause as it twitches to bolt, or already bolting) -> WHIFF MISS!
    this.roachState = 'fleeing';
    this.roachDir = 1;
    this.roachOutcome = 'missed';
    this.roachSwatTimer = 0.62;
    this.roachSwatX = nearLateSpot ? this.roachStopX : localX;
    this.roachSwatHit = false;
    this.sound.playRoachSlap(false);
    this.triggerShake(0.18, 4.5);

    // 60% chance of losing balance on the toilet when whiffing a frantic slap/stomp!
    if (Math.random() < 0.60) {
      this.triggerBalanceLoss(pf);
    } else {
      this.addFloatingText(this.roachSwatX - 10, pf.floorY - 48, tr('💨 慢咗半拍拍空咗！小強極速閃走！'), '#D97706');
    }
    return true;
  }

  triggerBalanceLoss(pf) {
    this.roachLostBalance = true;
    this.balanceLossTimer = 1.35;
    this.balanceLossDir = Math.random() < 0.5 ? 1 : -1;
    this.buttShockTimer = Math.max(this.buttShockTimer, 0.75);
    this.sound.playBalanceWobble();
    this.triggerShake(0.45, 7.5);
    this.addFloatingText(pf.nozzleX, pf.rimY - 26, tr('😵 拍空仲失埋平衡！差啲跌落馬桶！'), '#EF4444');

    // Physical jolt on any currently extruding stool piece!
    if (this.activePiece && this.activePiece.nodes.length >= 2) {
      const dir = this.balanceLossDir;
      for (const n of this.activePiece.nodes) {
        n.vx = (n.vx || 0) + dir * 55;
      }
      if (Math.random() < 0.5) {
        this.detachActivePiece(false);
      }
    }
  }

  enterRitualPhase(reason) {
    if (this.ritualPhase !== 'poop') return;
    if (this.activePiece) this.detachActivePiece(false);
    this.finishReason = reason;
    this.wipesDone = 0;
    this.bidetDone = false;
    // Japanese washlet cleans with bidet first, so only 1 dry pat needed afterward!
    this.wipesNeeded = this.toilet.hasBidet ? 1 : (this.stool.wipesNeeded ?? 2);
    this.leftPointerId = null;
    this.rightPointerId = null;
    this.rightTapHoldTimer = 0;
    this.targetAperture = 0;
    this.targetForce = 0;
    this.severeTurbTimer = 0;
    this.blackoutTimer = 0;
    this.quakeTimer = 0;
    this.hideControlsHint();
    if (this.dom.tutorialCoach) this.dom.tutorialCoach.classList.add('hidden');

    if (this.dom.btnFlush) this.dom.btnFlush.classList.add('hidden');
    if (this.dom.turbBanner) this.dom.turbBanner.classList.add('hidden');
    if (this.dom.quakeBanner) this.dom.quakeBanner.classList.add('hidden');
    if (this.dom.phoneCatchBtn) this.dom.phoneCatchBtn.classList.add('hidden');
    if (this.dom.doorKickBtn) this.dom.doorKickBtn.classList.add('hidden');
    if (this.dom.ritualPanel) this.dom.ritualPanel.classList.remove('hidden');

    const pf = this.getPlayfield();

    // Ultra-rare 3% hidden Easter egg: OUT OF TOILET PAPER horror event (non-bidet toilets)!
    if (!this.toilet.hasBidet && Math.random() < 0.03) {
      this.noPaperTriggered = true;
      this.ritualPhase = 'no_paper';
      this.noPaperTubeShake = 1.8;
      this.sound.playNoPaperAlarm();
      this.triggerShake(0.38, 7);
      this.addFloatingText(pf.nozzleX, pf.nozzleY - 12, tr('😱 隱藏惡趣味！竟然無廁紙！！'), '#EF4444');
    } else if (this.toilet.hasBidet) {
      this.ritualPhase = 'bidet';
      this.addFloatingText(pf.nozzleX, pf.nozzleY - 12, tr('🇯🇵 排清啦！啟動日式溫水洗屁股～'), '#0284C7');
    } else {
      this.ritualPhase = 'wipe';
      const banner = reason === 'complete'
        ? i18nT('hud.clearReadyWipe', { s: this.elapsed.toFixed(2) })
        : reason === 'timeout'
          ? tr('⏰ 時間到！快啲抹紙企起身沖廁！')
          : tr('✋ 提早收工！抹乾淨先好沖廁！');
      this.addFloatingText(pf.nozzleX, pf.nozzleY - 12, banner, '#0284C7');
    }
    this.updateRitualUI();
  }

  fastFinishRitual() {
    if (this.state !== 'playing' || this.ritualPhase === 'poop' || this.ritualPhase === 'flushing') return;
    if (this.ritualPhase === 'no_paper' || this.ritualPhase === 'no_water' || this.cloggedActive) return;
    this.wipesDone = this.wipesNeeded;
    this.bidetDone = true;
    this.standingTarget = 1;
    const skipLid = this.toilet.posture === 'squat' || Boolean(this.toilet.needsBucketFlush);
    if (!skipLid) this.lidTarget = 1;
    this.startPhysicsFlush(false);
  }

  updateRitualUI() {
    if (!this.dom.ritualPanel) return;
    const isSquat = this.toilet.posture === 'squat';
    const skipLid = isSquat || Boolean(this.toilet.needsBucketFlush);
    const hasBidet = Boolean(this.toilet.hasBidet);
    const phases = [];
    if (hasBidet) phases.push('bidet');
    phases.push('wipe', 'stand');
    if (!skipLid) phases.push('lid');
    // Seaside has no final flush step: the waves carry stool away during
    // play, so standing up is the last step.
    if (!this.toilet.isOpenSea) phases.push('ready_flush');

    const effectivePhase =
      this.ritualPhase === 'no_paper' ? 'wipe' :
      this.ritualPhase === 'no_water' ? 'ready_flush' :
      this.ritualPhase;
    const curIdx = phases.indexOf(effectivePhase);

    const setStep = (el, key, hidden = false) => {
      if (!el) return;
      el.classList.toggle('hidden', hidden);
      const idx = phases.indexOf(key);
      el.classList.toggle('done', idx >= 0 && curIdx > idx);
      el.classList.toggle('active', effectivePhase === key && this.ritualPhase !== 'no_paper' && this.ritualPhase !== 'no_water');
      el.classList.remove('alert');
    };

    const stepNum = (key) => {
      const idx = phases.indexOf(key);
      return idx >= 0 ? `${idx + 1}.` : '';
    };

    setStep(this.dom.stepBidet, 'bidet', !hasBidet);
    if (this.dom.stepBidet && hasBidet) {
      this.dom.stepBidet.textContent = `${stepNum('bidet')}${tr('🫧 洗屁股')}`;
    }
    if (this.dom.arrowBidet) this.dom.arrowBidet.classList.toggle('hidden', !hasBidet);

    setStep(this.dom.stepWipe, 'wipe');
    if (this.dom.stepWipe) {
      if (this.ritualPhase === 'no_paper') {
        this.dom.stepWipe.textContent = tr('😱 無廁紙！');
        this.dom.stepWipe.classList.add('alert');
      } else {
        this.dom.stepWipe.textContent = hasBidet ? `${stepNum('wipe')}${tr('🧻 抹乾')}` : `${stepNum('wipe')}${tr('🧻 抹紙')}`;
      }
    }
    setStep(this.dom.stepStand, 'stand');
    if (this.dom.stepStand) {
      this.dom.stepStand.textContent = `${stepNum('stand')}${tr('🧍 企起身')}`;
    }
    setStep(this.dom.stepLid, 'lid', skipLid);
    if (this.dom.stepLid && !skipLid) {
      this.dom.stepLid.textContent = `${stepNum('lid')}${tr('🚽 閂廁板')}`;
    }
    if (this.dom.stepLid && this.dom.stepLid.previousElementSibling) {
      this.dom.stepLid.previousElementSibling.classList.toggle('hidden', skipLid);
    }
    setStep(this.dom.stepFlush, 'ready_flush', Boolean(this.toilet.isOpenSea));
    if (this.dom.stepFlush && this.dom.stepFlush.previousElementSibling) {
      this.dom.stepFlush.previousElementSibling.classList.toggle('hidden', Boolean(this.toilet.isOpenSea));
    }
    if (this.dom.stepFlush && !this.toilet.isOpenSea) {
      const fNum = stepNum('ready_flush');
      if (this.ritualPhase === 'no_water') {
        this.dom.stepFlush.textContent = tr('🚱 無水！');
        this.dom.stepFlush.classList.add('alert');
      } else if (this.toilet.needsBucketFlush) {
        this.dom.stepFlush.textContent = `${fNum}${tr('🪣 倒水沖')}`;
      } else if (this.toilet.isPortaPotty) {
        this.dom.stepFlush.textContent = `${fNum}${tr('🏃 衝去起跑')}`;
      } else {
        this.dom.stepFlush.textContent = `${fNum}${tr('🌀 沖廁')}`;
      }
    }

    const btn = this.dom.ritualActionBtn;
    btn.classList.remove('step-bidet-btn', 'step-wipe-btn', 'step-stand-btn', 'step-lid-btn', 'step-flush-btn', 'step-bucket-btn');

    const isNoPaper = this.ritualPhase === 'no_paper';
    const isNoWater = this.ritualPhase === 'no_water';
    const isClogged = this.cloggedActive;
    btn.classList.toggle('hidden', isNoPaper || isNoWater || isClogged);
    if (this.dom.ritualFastBtn) {
      const canFastFinish = Boolean(this.saveData.ritualSeen) && !isNoPaper && !isNoWater && !isClogged && this.ritualPhase !== 'flushing';
      this.dom.ritualFastBtn.classList.toggle('hidden', !canFastFinish);
    }
    if (this.dom.noPaperChoices) this.dom.noPaperChoices.classList.toggle('hidden', !isNoPaper);
    if (this.dom.noWaterChoices) this.dom.noWaterChoices.classList.toggle('hidden', !isNoWater);
    if (this.dom.clogActionBtn) {
      this.dom.clogActionBtn.classList.toggle('hidden', !isClogged);
      if (isClogged) {
        this.dom.clogActionBtn.textContent = this.deterministicClog
          ? i18nT('hud.clogPump', { done: this.clogPumpsDone, need: this.clogPumpsNeeded })
          : i18nT('hud.clogPumpShort', { done: this.clogPumpsDone });
      }
    }

    if (isClogged) {
      this.dom.ritualDesc.textContent = this.deterministicClog
        ? tr('🪠 條屎太長又太硬，卡住咗 S 型存水彎過唔到！泵通佢啦，每泵一下扣 400 分——下次夾斷分段痾！')
        : tr('🚨 隱藏惡趣味！廁所塞咗水位係咁升！快啲狂撳泵通佢！');
      this.dom.hudTip.textContent = this.deterministicClog
        ? i18nT('hud.clogNeed', { need: this.clogPumpsNeeded })
        : tr('🪠 救命呀！塞咗渠！快啲泵 3 下通返佢！');
    } else if (isNoPaper) {
      this.dom.ritualDesc.textContent = tr('😱 隱藏惡趣味！捲廁紙得返個空紙筒！揀個求生方法：');
      this.dom.hudTip.textContent = tr('😱 世紀災難！無廁紙點算好？！快揀求生方案！');
    } else if (isNoWater) {
      this.dom.ritualDesc.textContent = tr('🚱 隱藏惡趣味！竟然停水冇廁所水沖！揀個應變方法：');
      this.dom.hudTip.textContent = tr('🚱 撳極掣都冇水出！快啲決定點處理！');
    } else if (this.ritualPhase === 'bidet') {
      this.dom.ritualDesc.textContent = tr('🇯🇵 日式智能免治馬桶專屬程序：先用溫水自動洗淨屁股～');
      btn.textContent = tr('🫧 撳掣溫水洗屁股！');
      btn.classList.add('step-bidet-btn');
      this.dom.hudTip.textContent = i18nT('hud.bidetLock', { s: this.elapsed.toFixed(2) });
    } else if (this.ritualPhase === 'wipe') {
      const rem = Math.max(0, this.wipesNeeded - this.wipesDone);
      const stoolHint = hasBidet
        ? tr('✨ 洗完好舒服！用紙巾輕輕印乾 1 次就搞掂！')
        : this.wipesNeeded <= 1
          ? i18nT('hud.wipeDry1', { emoji: this.stool.emoji, name: this.stool.name })
          : this.wipesNeeded >= 5
            ? i18nT('hud.wipeSpicy', { emoji: this.stool.emoji, name: this.stool.name, n: this.wipesNeeded })
            : i18nT('hud.wipeNeed', { emoji: this.stool.emoji, name: this.stool.name, n: this.wipesNeeded });
      this.dom.ritualDesc.textContent = stoolHint;
      btn.textContent = hasBidet
        ? tr('🧻 印乾水漬（1 張）')
        : i18nT('hud.wipeProgress', { done: this.wipesDone, need: this.wipesNeeded, rem });
      btn.classList.add('step-wipe-btn');
      this.dom.hudTip.textContent = i18nT('hud.wipeLock', { s: this.elapsed.toFixed(2) });
    } else if (this.ritualPhase === 'stand') {
      this.dom.ritualDesc.textContent = tr('✨ 搞掂晒！企起身拉返條褲先～（可撳掣或向上掃）');
      btn.textContent = tr('🧍 企起身（拉返條褲！）');
      btn.classList.add('step-stand-btn');
      this.dom.hudTip.textContent = tr('🧍 下一步：企起身拉好褲！');
    } else if (this.ritualPhase === 'lid') {
      this.dom.ritualDesc.textContent = this.toilet.needsBucketFlush
        ? tr('🪣 舊廁所先閂好／扶穩，準備拎隔離個紅膠桶倒水！')
        : tr('🦠 衛生常識：閂埋廁板先沖水，防止細菌彈出嚟！（可撳掣或向下掃）');
      btn.textContent = tr('🚽 閂廁板！');
      btn.classList.add('step-lid-btn');
      this.dom.hudTip.textContent = tr('🚽 企起身啦！記得閂廁板！');
    } else if (this.ritualPhase === 'ready_flush') {
      if (this.toilet.needsBucketFlush) {
        this.dom.ritualDesc.textContent = tr('🪣 舊式無水箱廁所！拎起隔離個紅膠桶一嘢倒水落去沖！');
        btn.textContent = tr('🪣 拎紅膠桶倒水沖廁！');
        btn.classList.add('step-bucket-btn');
        this.dom.hudTip.textContent = tr('🪣 拎起紅膠桶倒水沖廁！');
      } else if (this.toilet.isPortaPotty) {
        this.dom.ritualDesc.textContent = tr('🏃‍♂️ 流動廁所唔使沖水！快啲推門出去趕馬拉松起跑！');
        btn.textContent = tr('🏃‍♂️ 推門衝去起跑線！');
        btn.classList.add('step-stand-btn');
        this.dom.hudTip.textContent = tr('🏃‍♂️ 搞掂！衝出流動廁所去起跑！');
      } else {
        this.dom.ritualDesc.textContent = isSquat
          ? tr('✅ 企好晒！準備睇大便沿住喉管沖走！')
          : tr('✅ 廁板閂實晒！撳掣睇大便同廁紙跟住S型喉管沖走！');
        btn.textContent = tr('🌀 撳掣沖廁！');
        btn.classList.add('step-flush-btn');
        this.dom.hudTip.textContent = tr('🌀 萬事俱備！撳掣沖走所有作品！');
      }
    }
  }

  resolveNoPaperEvent(choice) {
    if (this.state !== 'playing' || this.ritualPhase !== 'no_paper') return;
    const pf = this.getPlayfield();
    this.noPaperChoice = choice;

    if (choice === 'rescue') {
      this.sound.playEasterEgg();
      this.addFloatingText(pf.nozzleX, pf.nozzleY - 12, tr('🙌 隔離格好心人拋咗卷新廁紙過嚟！'), '#0284C7');
      this.ritualPhase = 'wipe';
    } else if (choice === 'sock') {
      this.sound.playWipe(true);
      this.wipeAnimTimer = 0.28;
      this.spawnSock(pf);
      this.addFloatingText(pf.nozzleX, pf.nozzleY - 12, tr('🧦 忍痛犧牲左腳隻襪… 光腳返屋企！'), '#D97706');
      this.ritualPhase = 'stand';
    } else {
      this.sound.playStandUp();
      this.addFloatingText(pf.nozzleX, pf.nozzleY - 12, tr('💨 當冇事發生過，直接硬沖！'), '#EF4444');
      this.ritualPhase = 'stand';
    }
    this.updateRitualUI();
  }

  resolveNoWaterEvent(choice) {
    if (this.state !== 'playing' || this.ritualPhase !== 'no_water') return;
    const pf = this.getPlayfield();
    this.noWaterChoice = choice;
    if (choice === 'bucket') {
      // Flip the closed toilet lid back open before pouring bucket water into the bowl!
      this.lidTarget = 0;
      this.bucketPourTimer = 1.25;
      this.sound.playBucketPour();
      this.addFloatingText(pf.nozzleX, pf.rimY - 16, tr('🪣 揭起廁板！洗手盆裝水倒落去沖！+75分！'), '#0284C7');
      this.startPhysicsFlush(true);
    } else {
      this.sound.playStandUp();
      this.addFloatingText(pf.nozzleX, pf.rimY - 16, tr('🏃 扮冇事靜靜雞閃人… +75分'), '#D97706');
      if (this.dom.ritualPanel) this.dom.ritualPanel.classList.add('hidden');
      this.showResults();
    }
  }

  pumpPlunger() {
    if (!this.cloggedActive) return;
    const pf = this.getPlayfield();
    this.clogPumpsDone++;
    this.plungerAnim = 0.26;
    if (this.deterministicClog) this.clogPenalty = this.clogPumpsDone * 400;
    const cleared = this.clogPumpsDone >= (this.clogPumpsNeeded || 3);
    this.sound.playPlungerPop(cleared);
    this.triggerShake(0.18, cleared ? 7 : 4.5);

    if (cleared) {
      this.cloggedActive = false;
      if (this.dom.ritualPanel) this.dom.ritualPanel.classList.add('hidden');
      if (this.dom.clogActionBtn) this.dom.clogActionBtn.classList.add('hidden');
      // Flush sound plays when the flush finishes, not when the clog clears.
      this.addFloatingText(pf.nozzleX, pf.rimY - 16,
        this.deterministicClog ? i18nT('hud.clogCleared', { n: this.clogPumpsDone, pts: this.clogPenalty }) : tr('🪠 通返晒！！緊急通渠救星 +95分！'),
        this.deterministicClog ? '#EA580C' : '#10B981');
      this.dom.hudTip.textContent = tr('🌀 成功通渠！全部作品沿住喉管沖走！');
    } else {
      this.addFloatingText(pf.nozzleX, pf.rimY - 14,
        this.deterministicClog
          ? i18nT('hud.clogMinus', { done: this.clogPumpsDone, need: this.clogPumpsNeeded })
          : i18nT('hud.clogBounce', { done: this.clogPumpsDone }), '#EA580C');
      this.updateRitualUI();
    }
  }

  spawnSock(pf) {
    const startX = pf.nozzleX + (Math.random() - 0.5) * 18;
    const startY = pf.nozzleY + 6;
    this.tpPieces.push({
      isSock: true,
      stainAmt: 0.4,
      rot: (Math.random() - 0.5) * 0.5,
      nodes: [
        {
          x: startX - 8, y: startY, vx: -12, vy: 45, r: 8.5,
          inWater: false, inPipe: false, pipeS: 0, exitedPipe: false,
        },
        {
          x: startX + 8, y: startY + 3, vx: 12, vy: 40, r: 8.2,
          inWater: false, inPipe: false, pipeS: 0, exitedPipe: false,
        },
      ],
    });
  }

  performRitualAction() {
    if (this.state !== 'playing') return;
    if (this.cloggedActive) {
      this.pumpPlunger();
      return;
    }
    if (this.flushing) return;
    if (this.ritualPhase === 'no_paper' || this.ritualPhase === 'no_water') return;
    const pf = this.getPlayfield();

    if (this.ritualPhase === 'bidet') {
      this.bidetDone = true;
      this.bidetAnimTimer = 0.85;
      this.sound.playBidetSpray();
      this.addFloatingText(pf.nozzleX, pf.nozzleY - 12, tr('🫧 溫水洗淨！超舒服～ ✨'), '#0284C7');
      this.ritualPhase = 'wipe';
      this.updateRitualUI();
    } else if (this.ritualPhase === 'wipe') {
      this.wipesDone++;
      this.wipeAnimTimer = 0.28;
      const finishedWiping = this.wipesDone >= this.wipesNeeded;
      this.sound.playWipe(finishedWiping);
      this.spawnToiletPaper(pf);

      if (finishedWiping) {
        this.addFloatingText(pf.nozzleX, pf.nozzleY - 10, tr('✨ 乾淨晒！'), '#10B981');
        this.ritualPhase = 'stand';
      } else {
        const rem = this.wipesNeeded - this.wipesDone;
        this.addFloatingText(pf.nozzleX, pf.nozzleY - 10, i18nT('hud.wipeFloat', { n: this.wipesDone, rem }), '#D97706');
      }
      this.updateRitualUI();
    } else if (this.ritualPhase === 'stand') {
      this.standingTarget = 1;
      this.sound.playStandUp();
      this.addFloatingText(pf.nozzleX + 24, pf.rimY - 36, tr('🧍 企起身拉好褲！'), '#10B981');
      if (this.toilet.isOpenSea) {
        // Seaside: standing up is the final step — the waves have been
        // carrying everything away to the left all along.
        this.flushing = true;
        this.ritualPhase = 'flushing';
        this.flushProgress = 0;
        this.flushElapsed = 0;
        this.flushStreamParticles = [];
        if (this.dom.ritualPanel) this.dom.ritualPanel.classList.add('hidden');
        this.dom.hudTip.textContent = tr('🌊 海浪慢慢帶走作品，收工！');
        this.addFloatingText(pf.nozzleX, pf.waterY - 18, tr('🌊 海浪帶走啦，拜拜～'), '#0284C7');
        return;
      }
      if (this.toilet.posture === 'squat' || this.toilet.needsBucketFlush) {
        this.ritualPhase = 'ready_flush';
      } else {
        this.ritualPhase = 'lid';
      }
      this.updateRitualUI();
    } else if (this.ritualPhase === 'lid') {
      this.lidTarget = 1;
      this.sound.playLidClose();
      this.triggerShake(0.14, 3);
      this.addFloatingText(pf.toX(0.56), pf.rimY - 18, tr('🚽 扣！閂好廁板！'), '#4F46E5');
      this.ritualPhase = 'ready_flush';
      this.updateRitualUI();
    } else if (this.ritualPhase === 'ready_flush') {
      this.startPhysicsFlush(false);
    }
  }

  spawnToiletPaper(pf) {
    // Crumpled white 2-node soft tissue that flutters down and floats on the water surface!
    const startX = pf.nozzleX + (Math.random() - 0.5) * 26;
    const startY = pf.nozzleY + 6;
    const stainAmt = Math.max(0, 1 - (this.wipesDone / Math.max(1, this.wipesNeeded)));
    this.tpPieces.push({
      stainAmt,
      rot: (Math.random() - 0.5) * 0.8,
      nodes: [
        {
          x: startX - 7,
          y: startY,
          vx: (Math.random() - 0.5) * 42,
          vy: 30 + Math.random() * 25,
          r: 7.5,
          inWater: false,
          inPipe: false,
          pipeS: 0,
          exitedPipe: false,
        },
        {
          x: startX + 7,
          y: startY + 2,
          vx: (Math.random() - 0.5) * 42,
          vy: 25 + Math.random() * 25,
          r: 7.2,
          inWater: false,
          inPipe: false,
          pipeS: 0,
          exitedPipe: false,
        },
      ],
    });
  }

  updateToiletPaper(dt, pf) {
    const gravity = 220; // Light fluttering paper!
    const isDry = Boolean(this.toilet && this.toilet.isDryPit);
    for (const tp of this.tpPieces) {
      const nodes = tp.nodes;
      for (const n of nodes) {
        const localWaterY = isDry ? (pf.basinBottomY - 4) : (pf.waterY + this.sampleWaterWaveAtX(n.x, pf));
        const overPool = n.x >= pf.poolLeftX - 8 && n.x <= pf.poolRightX + 8;
        if (!n.inWater) {
          n.vy += gravity * dt;
          n.vx += Math.sin(this.elapsed * 9 + n.y * 0.08) * 18 * dt; // Flutter!
          n.vy *= Math.pow(0.25, dt);
          n.x += n.vx * dt;
          n.y += n.vy * dt;
          this.collideNodeWithShelf(n, pf, dt);
          this.collideNodeWithWalls(n, pf);
          if (isDry) {
            if (n.y >= pf.basinBottomY - 4) {
              n.y = pf.basinBottomY - 4;
              n.vy = 0;
              n.vx *= 0.4;
              n.inWater = true; // settled on dry pit floor
            }
          } else if (n.y + 3 >= localWaterY && overPool) {
            n.inWater = true;
            n.vy *= 0.2;
          }
        } else if (isDry) {
          // Resting dryly on pit floor
          n.y = Math.min(n.y, pf.basinBottomY - 4);
          n.vx *= 0.6;
          n.vy = 0;
        } else {
          // Floats lightly right on top of the water surface!
          const targetY = localWaterY + 1;
          n.vy += (targetY - n.y) * 18 * dt;
          n.vy *= Math.pow(0.08, dt);
          n.vx *= Math.pow(0.18, dt);
          n.x += n.vx * dt;
          n.y += n.vy * dt;
          this.collideNodeWithWalls(n, pf);
        }
      }
      // Keep the 2 tissue lobes loosely joined
      const a = nodes[0], b = nodes[1];
      const dx = b.x - a.x, dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 0.01;
      const diff = (dist - 12) / dist;
      a.x += dx * diff * 0.4;
      a.y += dy * diff * 0.4;
      b.x -= dx * diff * 0.4;
      b.y -= dy * diff * 0.4;
    }
  }

  // ---- Physics-Accurate S-Trap / P-Trap / Vacuum / Ocean Tide / Bucket Pipe Flush ----
  startPhysicsFlush(bypassNoWater = false) {
    if (this.flushing) return;
    const pf = this.getPlayfield();

    // Ultra-rare 4% hidden Easter egg: NO WATER FLUSH on modern plumbed toilets!
    const modernTank = ['classic', 'american', 'german', 'japanese'].includes(this.toilet.id);
    if (!bypassNoWater && modernTank && !this.noWaterTriggered && Math.random() < 0.04) {
      this.noWaterTriggered = true;
      this.ritualPhase = 'no_water';
      this.sound.playDryFlush();
      this.triggerShake(0.18, 3);
      this.addFloatingText(pf.nozzleX, pf.rimY - 14, tr('🚱 慘啦！停水冇廁所水沖！！'), '#EF4444');
      this.updateRitualUI();
      return;
    }

    this.flushing = true;
    this.ritualPhase = 'flushing';
    this.flushProgress = 0;
    this.flushElapsed = 0;
    this.flushStreamParticles = [];
    if (this.dom.ritualPanel) this.dom.ritualPanel.classList.add('hidden');

    if (this.toilet.needsBucketFlush) {
      this.bucketPourTimer = 1.25;
      this.sound.playBucketPour();
      this.dom.hudTip.textContent = tr('🪣 紅膠桶倒水沖廁中！睇住全部沖落S型喉管！');
      this.addFloatingText(pf.toX(0.62), pf.rimY - 14, tr('🪣 嘩啦啦！紅膠桶倒水沖廁！'), '#0284C7');
    } else if (this.toilet.isOpenSea) {
      this.dom.hudTip.textContent = tr('🌊 海浪退潮，大自然帶走所有作品～');
      this.addFloatingText(pf.nozzleX, pf.waterY - 18, tr('🌊 海浪帶走啦，拜拜～'), '#0284C7');
    } else if (this.toilet.isPortaPotty) {
      this.dom.hudTip.textContent = tr('🏃‍♂️ 推門衝去馬拉松起跑線！');
      this.addFloatingText(pf.nozzleX, pf.rimY - 16, tr('🏃‍♂️ 趕得切起跑！！'), '#10B981');
    } else {
      this.dom.hudTip.textContent = tr('🌀 沖水中！睇住大便同廁紙跟住條喉管沖走！');
    }

    // Reset pipe-tracking flags on all stool & toilet paper nodes
    for (const piece of this.fallingPieces) {
      for (const n of piece.nodes) {
        n.inPipe = false;
        n.pipeS = 0;
        n.exitedPipe = false;
      }
    }
    for (const tp of this.tpPieces) {
      for (const n of tp.nodes) {
        n.inPipe = false;
        n.pipeS = 0;
        n.exitedPipe = false;
      }
    }

  }

  /**
   * Returns the EXACT interior centerline spline of the drawn trap pipe for each toilet design,
   * so stool & toilet paper physically follow the real pipe geometry (never clipping through ceramic!).
   */
  getFlushPipePath(pf) {
    const x = (nx) => pf.toX(nx);
    const y = (ny) => pf.toY(ny);
    const ty = (u) => pf.rimY + u * (pf.floorY - pf.rimY);
    const id = this.toilet.id;

    let points;
    let halfWidth = Math.max(7.5, pf.width * 0.036);

    if (id === 'seaside') {
      // Open ocean outgoing tide carries everything smoothly out to sea!
      points = [
        { x: pf.nozzleX, y: pf.waterY + 12 },
        { x: x(0.25), y: pf.waterY + 18 },
        { x: x(-0.18), y: pf.waterY + 24 },
      ];
      halfWidth = 18;
    } else if (id === 'marathon') {
      // Chemical holding pit simply settles straight down into the blue chemical tank
      points = [
        { x: x(0.50), y: pf.waterY + 16 },
        { x: x(0.50), y: pf.basinBottomY + 24 },
      ];
      halfWidth = 16;
    } else if (id === 'german') {
      // Right pool -> tunnel under shelf -> climb S-trap riser -> over weir -> vertical drop
      points = [
        { x: x(0.60), y: ty(0.79) },
        { x: x(0.45), y: ty(0.80) },
        { x: x(0.36), y: ty(0.76) },
        { x: x(0.32), y: ty(0.68) },
        { x: x(0.275), y: ty(0.625) },
        { x: x(0.265), y: ty(0.70) },
        { x: x(0.27), y: ty(0.88) },
        { x: x(0.27), y: ty(1.06) },
      ];
    } else if (id === 'squat') {
      // Squat trough bottom -> under baffle -> over P-trap weir -> vertical drop
      points = [
        { x: x(0.45), y: y(0.865) },
        { x: x(0.35), y: y(0.88) },
        { x: x(0.285), y: y(0.845) },
        { x: x(0.225), y: y(0.83) },
        { x: x(0.215), y: y(0.89) },
        { x: x(0.22), y: pf.floorY + 26 },
      ];
      halfWidth = Math.max(6.5, pf.width * 0.03);
    } else if (id === 'airplane') {
      // Center stainless funnel -> through open flapper valve -> 90° elbow -> left horizontal vacuum pipe!
      points = [
        { x: x(0.49), y: pf.basinBottomY - 6 },
        { x: x(0.49), y: ty(0.915) },
        { x: x(0.41), y: ty(0.915) },
        { x: x(0.26), y: ty(0.915) },
        { x: x(0.12), y: ty(0.915) },
      ];
      halfWidth = Math.max(7.5, pf.width * 0.034);
    } else {
      // Classic, American, Japanese & Old-School Western S-trap
      points = [
        { x: x(0.46), y: ty(0.775) },
        { x: x(0.375), y: ty(0.785) },
        { x: x(0.33), y: ty(0.71) },
        { x: x(0.295), y: ty(0.61) },
        { x: x(0.262), y: ty(0.59) },
        { x: x(0.252), y: ty(0.67) },
        { x: x(0.262), y: ty(0.85) },
        { x: x(0.262), y: ty(1.06) },
      ];
    }

    const segLens = [];
    let totalLen = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const len = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
      segLens.push(len);
      totalLen += len;
    }
    return { points, segLens, totalLen, halfWidth };
  }

  samplePipePoint(pipe, s) {
    if (s <= 0) return { x: pipe.points[0].x, y: pipe.points[0].y, tx: -1, ty: 0 };
    let accum = 0;
    for (let i = 0; i < pipe.segLens.length; i++) {
      const len = pipe.segLens[i];
      if (accum + len >= s || i === pipe.segLens.length - 1) {
        const t = Math.max(0, Math.min(1, (s - accum) / Math.max(0.001, len)));
        const a = pipe.points[i];
        const b = pipe.points[i + 1];
        return {
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          tx: (b.x - a.x) / Math.max(0.001, len),
          ty: (b.y - a.y) / Math.max(0.001, len),
        };
      }
      accum += len;
    }
    const last = pipe.points[pipe.points.length - 1];
    return { x: last.x, y: last.y, tx: 0, ty: 1 };
  }

  updateFlushPhysics(dt, pf) {
    // Seaside: no flush step — waves keep drifting everything left, then results.
    if (this.toilet.isOpenSea) {
      this.flushElapsed += dt;
      this.updateWater(dt);
      this.updateParticles(dt, pf);
      this.updateFallingPieces(dt, pf);
      if (this.flushElapsed >= 1.2) {
        this.flushing = false;
        this.sound.playWaveSound();
        this.showResults();
      }
      return;
    }

    // Marathon portable toilet has no flush pipe: quick sprint finish!
    if (this.toilet.isPortaPotty) {
      this.flushElapsed += dt;
      this.updateWater(dt);
      this.updateParticles(dt, pf);
      if (this.flushElapsed >= 0.85) {
        this.flushing = false;
        this.sound.playFlushSound();
        this.showResults();
      }
      return;
    }

    // Trigger Ultra-Rare CLOGGED TOILET Easter egg mid-flush!（第一章限定）
    // 確定性塞喉：屎太長卡住存水彎，要泵通，每泵一下扣 400 分。
    if (!this.cloggedTriggered && !this.noWaterTriggered && this.flushElapsed >= 0.55) {
      const detPumps = this.computeClogPumpsNeeded();
      if (this.cloggedRoll || detPumps > 0) {
        this.cloggedTriggered = true;
        this.cloggedActive = true;
        this.clogPumpsDone = 0;
        this.deterministicClog = detPumps > 0;
        this.clogPumpsNeeded = this.deterministicClog ? detPumps : 3;
        this.lidTarget = 0; // Flip lid open to plunge the bowl!
        this.sound.playNoPaperAlarm();
        this.triggerShake(0.4, 6);
        if (this.dom.ritualPanel) this.dom.ritualPanel.classList.remove('hidden');
        this.addFloatingText(pf.nozzleX, pf.rimY - 18,
          this.deterministicClog
            ? i18nT('hud.clogLong', { need: this.clogPumpsNeeded })
            : tr('🚨 慘啦！塞咗廁所！水位越升越高！！'), '#EF4444');
        this.updateRitualUI();
      }
    }

    // While clogged, pause pipe drain and agitate rising water until player pumps plunger 3 times!
    if (this.cloggedActive) {
      if (this.waterNodes.length > 4) {
        const idx = Math.floor(Math.random() * (this.waterNodes.length - 2)) + 1;
        this.waterNodes[idx].v += (Math.random() - 0.5) * 95;
      }
      this.updateWater(dt);
      this.updateParticles(dt, pf);
      return;
    }

    this.flushElapsed += dt;
    this.flushProgress = Math.min(1, this.flushElapsed / 2.2);
    this.waterDisplacementPx *= Math.pow(0.18, dt);

    const pipe = this.getFlushPipePath(pf);
    const throat = pipe.points[0];
    const pipeSpeed = this.toilet.id === 'airplane' ? 380 : this.toilet.isOpenSea ? 185 : 235;

    // Agitate water surface realistically with rushing flush swirl
    if (this.flushElapsed < 1.8 && this.waterNodes.length > 4) {
      const waveIdx = Math.floor((Math.sin(this.flushElapsed * 16) * 0.5 + 0.5) * (this.waterNodes.length - 1));
      this.waterNodes[waveIdx].v += (Math.random() - 0.5) * 180;
    }
    this.updateWater(dt);
    this.updateParticles(dt, pf);

    // Spawn rushing flush water foam streaks flowing along the exact S-trap pipe!
    if (this.flushElapsed < 2.2) {
      for (let k = 0; k < 2; k++) {
        this.flushStreamParticles.push({
          s: Math.random() * 14,
          speed: pipeSpeed * (0.9 + Math.random() * 0.45),
          offset: (Math.random() - 0.5) * pipe.halfWidth * 1.1,
          r: 2.2 + Math.random() * 2.6,
          alpha: 0.72,
        });
      }
    }
    for (let i = this.flushStreamParticles.length - 1; i >= 0; i--) {
      const fp = this.flushStreamParticles[i];
      fp.s += fp.speed * dt;
      if (fp.s > pipe.totalLen) {
        this.flushStreamParticles.splice(i, 1);
      }
    }

    // Move every stool piece & toilet paper sheet strictly along bowl water -> throat -> exact pipe spline!
    const allChains = [...this.fallingPieces, ...this.tpPieces];
    let anyActiveRemaining = false;

    for (const chain of allChains) {
      const nodes = chain.nodes;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n.exitedPipe) continue;
        anyActiveRemaining = true;

        if (!n.inPipe) {
          // Stage A: Hydraulic swirl inside bowl pushes node around ceramic walls/shelf toward throat!
          // If German shelf, wash off shelf toward front pool first before heading to throat
          const onGermanShelf = this.toilet.hasShelf && this.toilet.shelf && n.y < pf.toY(this.toilet.shelf.y2) + 4 && n.x < pf.toX(this.toilet.shelf.x2) + 4;
          const steerX = onGermanShelf ? pf.toX(0.68) : throat.x;
          const steerY = onGermanShelf ? pf.waterY + 12 : throat.y;

          const dx = steerX - n.x;
          const dy = steerY - n.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const pullSpeed = this.toilet.id === 'airplane' ? 280 : (140 + Math.min(140, this.flushElapsed * 120));

          n.vx += ((dx / dist) * pullSpeed - n.vx) * Math.min(1, dt * 6.5);
          n.vy += ((dy / dist) * pullSpeed - n.vy) * Math.min(1, dt * 6.5);
          n.x += n.vx * dt;
          n.y += n.vy * dt;

          // Keep strictly inside real bowl walls & shelf while approaching throat!
          this.collideNodeWithShelf(n, pf, dt);
          this.collideNodeWithWalls(n, pf);
          const floorY = pf.basinBottomY - Math.min(n.r, pipe.halfWidth) - 1;
          if (n.y > floorY) n.y = floorY;

          // Enter S-trap pipe throat once close (or pulled in by an adjacent already-in-pipe node!)
          const prevInPipe = (i > 0 && nodes[i - 1].inPipe) || (i < nodes.length - 1 && nodes[i + 1].inPipe);
          const enterThresh = prevInPipe ? 28 : 20;
          if (!onGermanShelf && Math.hypot(throat.x - n.x, throat.y - n.y) <= enterThresh) {
            n.inPipe = true;
            n.pipeS = 0;
          }
        } else {
          // Stage B: Snake flexibly along the exact interior pipe centerline spline!
          // Gently squeeze radius so thick logs fit realistically through the pipe lumen
          const maxPipeR = pipe.halfWidth * 0.88;
          if (n.r > maxPipeR) {
            n.r += (maxPipeR - n.r) * Math.min(1, dt * 10);
          }

          n.pipeS += pipeSpeed * dt;
          const pt = this.samplePipePoint(pipe, n.pipeS);
          // Slight natural swirl wiggle inside the pipe bore
          const wiggle = Math.sin(this.flushElapsed * 18 + i * 1.3) * 1.4;
          n.x = pt.x - pt.ty * wiggle;
          n.y = pt.y + pt.tx * wiggle;

          if (n.pipeS >= pipe.totalLen) {
            n.exitedPipe = true;
          }
        }
      }

      // Maintain flexible chain spacing for multi-node pieces while entering the throat
      if (nodes.length > 1) {
        for (let iter = 0; iter < 2; iter++) {
          for (let i = 0; i < nodes.length - 1; i++) {
            const a = nodes[i];
            const b = nodes[i + 1];
            if (a.exitedPipe || b.exitedPipe) continue;
            if (a.inPipe && b.inPipe) {
              // Keep nodes smoothly spaced in arc-length along the S-trap curve!
              const targetGap = Math.max(5.5, (a.r + b.r) * 0.58);
              const ds = a.pipeS - b.pipeS;
              if (Math.abs(ds) > targetGap * 1.35) {
                const pull = (ds - Math.sign(ds) * targetGap) * 0.28;
                b.pipeS += pull;
              }
            } else if (!a.inPipe && !b.inPipe) {
              const dx = b.x - a.x, dy = b.y - a.y;
              const dist = Math.hypot(dx, dy) || 0.001;
              const target = Math.max(5.5, (a.r + b.r) * 0.56);
              const diff = (dist - target) / dist;
              a.x += dx * diff * 0.35;
              a.y += dy * diff * 0.35;
              b.x -= dx * diff * 0.35;
              b.y -= dy * diff * 0.35;
            }
          }
        }
      }
    }

    // Finish flush once all stool & toilet paper have physically exited the pipe (min 1.5s, max 4.2s)
    if ((!anyActiveRemaining && this.flushElapsed >= 1.5) || this.flushElapsed >= 4.2) {
      this.sound.playFlushSound();
      this.showResults();
    }
  }

  updateExtrusion(dt, pf) {
    const stool = this.stool;
    const apertureDropRate = (this.prevAperture - this.aperture) / Math.max(0.008, dt);

    // Check active pinch-off (user quickly pulls left slider down or closes aperture)
    if (this.activePiece && this.activePiece.nodes.length >= 2) {
      const closedTight = this.aperture < 0.095;
      const fastSnip = apertureDropRate > 2.2 && this.aperture < 0.25;
      if (closedTight || fastSnip) {
        this.detachActivePiece(true);
        return;
      }
    }

    if (this.remainingGrams <= 0.1) {
      if (this.activePiece) this.detachActivePiece(true);
      return;
    }

    // Resistance depends on stool viscosity & how open the aperture is
    const openRatio = Math.max(0, (this.aperture - stool.minAperture * 0.45) / (1 - stool.minAperture * 0.45));

    // Compute net driving pressure. Auto-pressure (spicy) is gated by the
    // left hand: a narrow gate holds the pressure back, a wide gate lets it
    // jet — so the left slider is a real speed control, not just on/off.
    const gateFactor = stool.autoPressure > 0 ? 0.45 + 0.55 * openRatio : 1;
    const autoWave = stool.autoPressure > 0
      ? stool.autoPressure * (0.72 + 0.28 * Math.sin(this.elapsed * 3.8)) * gateFactor
      : 0;
    const effectivePush = Math.min(1.25, this.force + autoWave);

    const resist = stool.viscosity * (1.0 - openRatio * 0.72);
    const netDrive = Math.max(0, effectivePush - resist * 0.55);

    const canExtrude = this.aperture > Math.max(0.08, stool.minAperture * 0.55) && netDrive > 0.04;

    // Spicy spray mode: diarrhoea needs no effort — left hand alone flows as
    // a strand. Add even a little right-hand force and it stops being a
    // strand: it fans out as a watery spray.
    const spraying = stool.autoPressure > 0.3 && effectivePush > 0.52;
    if (canExtrude && spraying) {
      if (this.activePiece && this.activePiece.nodes.length > 0) {
        this.detachActivePiece(false, true);
      }
      this.sound.playExtrudeTick(this.aperture, effectivePush);
      const excess = effectivePush - 0.52;
      this.sprayAccum = (this.sprayAccum || 0) + (26 + excess * 190) * dt;
      while (this.sprayAccum >= 1 && this.remainingGrams > 0.1) {
        this.sprayAccum -= 1;
        this.spawnFanSpray(pf, effectivePush);
      }
    } else if (canExtrude) {
      // Extrusion speed in px/sec
      const speedPx = (48 + netDrive * 230) * stool.extrudeSpeed * (0.55 + openRatio * 0.75);
      // Radius of extruded segment determined directly by left aperture!
      const nodeRadius = 4.6 + this.aperture * 13.5;
      const stepDist = Math.max(6, nodeRadius * 0.72);

      // Push existing nodes in active piece downward
      if (!this.activePiece) {
        const { minG, maxG } = this.getBreakGramsRange(stool);
        this.activePiece = {
          nodes: [],
          grams: 0,
          stool: this.stool,
          targetBreakGrams: minG + Math.random() * (maxG - minG),
        };
        this.currentPieceGrams = 0;
      }

      const deltaY = speedPx * dt;
      this.extrudeAccum += deltaY;
      this.sound.playExtrudeTick(this.aperture, effectivePush);

      // Move all existing attached nodes downward with shelf sliding & basin clamping
      for (let i = 0; i < this.activePiece.nodes.length; i++) {
        const n = this.activePiece.nodes[i];
        if (!n.tappedShelf) {
          n.y += deltaY;
          n.vy = speedPx;
        } else {
          n.x += Math.max(45, n.vx) * dt;
          n.y += deltaY * 0.45;
        }
        this.collideNodeWithShelf(n, pf, dt);
        this.collideNodeWithWalls(n, pf);

        if (this.toilet.isDryPit) {
          const floorY = pf.basinBottomY - n.r - 2;
          if (n.y > floorY) {
            n.y = floorY;
            n.settledDry = true;
            // Coil gently sideways on dry pit floor
            n.x += (i % 2 === 0 ? 1 : -1) * deltaY * 0.45;
          }
        } else if (n.y >= pf.waterY && n.x >= pf.poolLeftX - 8 && n.x <= pf.poolRightX + 8) {
          if (!n.inWater) {
            n.inWater = true;
            this.handleNodeWaterEntry(n, speedPx * 0.42, pf, this.activePiece);
          }
          const floorY = pf.basinBottomY - n.r - 2;
          if (n.y > floorY) {
            n.y = floorY;
            // Coil gently sideways when touching floor
            n.x += (i % 2 === 0 ? 1 : -1) * deltaY * 0.45;
          }
        }
      }

      // Spawn new node at nozzle whenever accumulated extrusion exceeds stepDist
      while (this.extrudeAccum >= stepDist && this.remainingGrams > 0.1) {
        this.extrudeAccum -= stepDist;
        // Grams consumed proportional to cross-sectional area * length * density
        const volumeGrams = Math.min(
          this.remainingGrams,
          (nodeRadius * nodeRadius * 0.024) * stool.baseDensity
        );
        this.outputGrams += volumeGrams;
        this.remainingGrams = Math.max(0, this.targetGrams - this.outputGrams);
        this.activePiece.grams += volumeGrams;
        this.currentPieceGrams += volumeGrams;
        if (this.currentPieceGrams > this.longestStreakGrams) {
          this.longestStreakGrams = this.currentPieceGrams;
        }

        const sway = (Math.random() - 0.5) * 1.4;
        // Ultra-rare hidden Easter egg: intact undigested Enoki mushroom (tr("聽日見")金菇) inside healthy banana stool!
        let enoki = null;
        if (this.enokiRollActive && stool.id === 'banana' && this.enokiSpawnedCount < 6) {
          const forceFirst = this.enokiSpawnedCount === 0 && this.activePiece.nodes.length >= 2;
          if (forceFirst || Math.random() < 0.24) {
            this.enokiSpawnedCount++;
            enoki = {
              side: Math.random() < 0.5 ? -1 : 1,
              angle: (Math.random() - 0.5) * 0.85,
              len: 13 + Math.random() * 9,
              capR: 3.3 + Math.random() * 1.1,
            };
            if (!this.enokiDiscovered) {
              this.enokiDiscovered = true;
              this.sound.playEasterEgg();
              this.addFloatingText(pf.nozzleX, pf.nozzleY + 18, tr('🍄 隱藏彩蛋！係「聽日見」金菇！！'), '#7C3AED');
            }
          }
        }

        // Ultra-rare hidden Easter egg: intact undigested golden corn kernels (tr("粒粒粟米")!)
        let corn = null;
        if (this.cornRollActive && this.cornSpawnedCount < 10) {
          const forceFirstCorn = this.cornSpawnedCount === 0 && this.activePiece.nodes.length >= 2;
          if (forceFirstCorn || Math.random() < 0.34) {
            this.cornSpawnedCount++;
            corn = {
              ox: (Math.random() - 0.5) * 0.95,
              oy: (Math.random() - 0.5) * 0.7,
              rot: (Math.random() - 0.5) * 1.4,
              size: 2.8 + Math.random() * 1.1,
            };
            if (!this.cornDiscovered) {
              this.cornDiscovered = true;
              this.sound.playEasterEgg();
              this.addFloatingText(pf.nozzleX, pf.nozzleY + 18, tr('🌽 隱藏彩蛋！尋晚食過粟米粒！！'), '#CA8A04');
            }
          }
        }

        // Ultra-rare hidden Easter egg: Red Dragonfruit poop (tr("昨晚食咗紅肉火龍果!"))
        let dragonSeeds = null;
        if (this.dragonfruitActive) {
          dragonSeeds = [
            { ox: (Math.random() - 0.5) * 0.9, oy: (Math.random() - 0.5) * 0.7 },
            { ox: (Math.random() - 0.5) * 0.9, oy: (Math.random() - 0.5) * 0.7 },
          ];
          if (!this.dragonfruitAnnounced && this.activePiece.nodes.length >= 2) {
            this.dragonfruitAnnounced = true;
            this.sound.playNoPaperAlarm();
            this.addFloatingText(pf.nozzleX, pf.nozzleY + 18, tr('😱 點解係紅色？！……噢，食咗紅肉火龍果！'), '#BE185D');
          }
        }

        // Prepend at nozzle (index 0 is oldest/lowest tip, last index is newest at nozzle)
        this.activePiece.nodes.push({
          x: pf.nozzleX + sway,
          y: pf.nozzleY + 4,
          vx: (Math.random() - 0.5) * (stool.scatterChance * 38 * effectivePush),
          vy: speedPx,
          r: nodeRadius,
          inWater: false,
          splashed: false,
          tappedShelf: false,
          buoyOffset: (Math.random() - 0.5) * 0.08,
          driftDir: (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.6),
          enoki,
          corn,
          dragonSeeds,
        });

        // Spicy / softserve scatter droplets if pushed way too hard!
        if (stool.scatterChance > 0 && effectivePush > 0.72 && Math.random() < stool.scatterChance * 0.55) {
          this.spawnSprayBead(pf, nodeRadius * 0.48, effectivePush);
        }

        // Check natural breakage (pebble mode, random peristalsis segmentation, or hanging gravity!)
        const count = this.activePiece.nodes.length;
        if (stool.pelletMode && count >= 3) {
          this.detachActivePiece(false, false);
          break;
        }

        // Realistic random natural breakage: real stool segments naturally instead of one infinite rope!
        const { minG } = this.getBreakGramsRange(stool);
        const hitSegmentLimit = count >= 4 && this.activePiece.grams >= (this.activePiece.targetBreakGrams || 65);
        const randomFracture =
          count >= 4 &&
          this.activePiece.grams >= minG * 0.58 &&
          Math.random() < (stool.randomBreakChance ?? 0.24) * (0.30 + effectivePush * 0.30) * (1.2 - (stool.cohesion ?? 0.7));

        if (hitSegmentLimit || randomFracture) {
          this.detachActivePiece(false, true);
          break;
        }

        // Weight break check if hanging freely in air.
        // Deterministic clog modes: banana breaks by grams (targetBreakGrams
        // 60-76g) instead of the node cap — at small aperture 22 nodes is
        // only ~28-46g, which would detach before the 58g clog threshold.
        // Random fracture above stays as-is; Unit 1 keeps the node cap.
        const lowestNode = this.activePiece.nodes[0];
        const supported = lowestNode && (lowestNode.inWater || lowestNode.tappedShelf || lowestNode.settledDry);
        const maxHangingNodes = Math.floor(5 + stool.cohesion * 24);
        const bananaByGrams = stool.id === 'banana' && this.usesDeterministicClog();
        const weightBreak = bananaByGrams
          ? this.activePiece.grams >= (this.activePiece.targetBreakGrams || 65)
          : count >= maxHangingNodes;
        if (!supported && weightBreak) {
          this.detachActivePiece(false, true);
          break;
        }
      }
    } else if (this.activePiece && this.activePiece.nodes.length > 0) {
      // Gently hang in place with minor gravity sag
      const nodes = this.activePiece.nodes;
      for (let i = 0; i < nodes.length - 1; i++) {
        nodes[i].vy *= 0.85;
        if (!this.toilet.isDryPit && nodes[i].y >= pf.waterY && !nodes[i].splashed) {
          nodes[i].inWater = true;
          this.handleNodeWaterEntry(nodes[i], 35, pf, this.activePiece);
        }
      }
    }
  }

  spawnSprayBead(pf, r, push) {
    const spreadVx = (Math.random() - 0.5) * 150 * push;
    this.fallingPieces.push({
      stool: this.stool,
      grams: 0,
      pieceBuoy: (this.stool.buoyancy ?? 1.0) + (Math.random() - 0.5) * 0.08,
      nodes: [{
        x: pf.nozzleX + (Math.random() - 0.5) * 8,
        y: pf.nozzleY + 8,
        vx: spreadVx,
        vy: 140 + push * 180,
        r: Math.max(3.2, r),
        inWater: false,
        splashed: false,
        tappedShelf: false,
        buoyOffset: (Math.random() - 0.5) * 0.08,
        driftDir: spreadVx >= 0 ? 1 : -1,
      }]
    });
  }

  // One droplet of the spicy fan spray: small, fast, spread over ±35°.
  spawnFanSpray(pf, push) {
    const r = 3.0 + Math.random() * 1.9;
    const grams = Math.min(this.remainingGrams, r * r * 0.024 * this.stool.baseDensity * 2.2);
    if (grams <= 0) return;
    this.outputGrams += grams;
    this.remainingGrams = Math.max(0, this.targetGrams - this.outputGrams);
    const ang = (Math.random() * 2 - 1) * 0.62;
    const speed = 300 + push * 260 + Math.random() * 90;
    this.fallingPieces.push({
      stool: this.stool,
      grams,
      spray: true,
      pieceBuoy: (this.stool.buoyancy ?? 1.0) + (Math.random() - 0.5) * 0.08,
      nodes: [{
        x: pf.nozzleX + (Math.random() - 0.5) * 6,
        y: pf.nozzleY + 6,
        vx: Math.sin(ang) * speed,
        vy: Math.cos(ang) * speed,
        r,
        inWater: false,
        splashed: false,
        tappedShelf: false,
        buoyOffset: (Math.random() - 0.5) * 0.08,
        driftDir: ang >= 0 ? 1 : -1,
      }],
    });
  }

  detachActivePiece(byPinch, isNaturalBreak = false) {
    if (!this.activePiece || this.activePiece.nodes.length === 0) {
      this.activePiece = null;
      return;
    }
    if (byPinch) {
      this.pinchCount++;
      this.sound.playPinch();
      // Taper the pinched tail slightly for nicer visuals!
      const tail = this.activePiece.nodes[this.activePiece.nodes.length - 1];
      if (tail) tail.r = Math.max(3.5, tail.r * 0.72);

      // Sphincter fatigue when rapidly open/closing to machine-gun chop tiny pieces!
      // Only penalizes deliberate rapid pinching (never fires during final round cleanup).
      if (this.remainingGrams > 2) {
        this.pinchTimestamps.push(this.elapsed);
        this.pinchTimestamps = this.pinchTimestamps.filter((t) => this.elapsed - t <= 4.5);
        const rapidPinches = this.pinchTimestamps.length;
        const isTinyChop = !this.stool.pelletMode && this.activePiece.grams < 22;

        let pinchStrain = 4;
        if (rapidPinches === 2) pinchStrain = 11;
        else if (rapidPinches >= 3) pinchStrain = 24;
        if (isTinyChop && rapidPinches >= 2) pinchStrain += 9;

        this.strain = Math.min(100, this.strain + pinchStrain);

        // Rapid snipping creates lateral wobble on the chopped fragment instead of laser-straight Olympic dive!
        if (rapidPinches >= 3 || (isTinyChop && rapidPinches >= 2)) {
          const wobble = (Math.random() < 0.5 ? -1 : 1) * (35 + Math.random() * 40);
          for (const n of this.activePiece.nodes) {
            n.vx += wobble;
          }
        }
        if (rapidPinches >= 3 && this.elapsed - this.lastPinchWarnAt >= 1.8) {
          this.lastPinchWarnAt = this.elapsed;
          const pf = this.getPlayfield();
          this.addFloatingText(pf.nozzleX, pf.nozzleY - 12, tr('⚡ 唔好狂夾！括約肌快抽筋！'), '#EA580C');
        }
      }
    } else if (isNaturalBreak) {
      this.sound.playNaturalBreak();
      const tail = this.activePiece.nodes[this.activePiece.nodes.length - 1];
      if (tail) tail.r = Math.max(3.8, tail.r * 0.82);
      if (this.elapsed - this.lastNaturalBreakTextAt >= 1.8) {
        this.lastNaturalBreakTextAt = this.elapsed;
        const pf = this.getPlayfield();
        this.addFloatingText(pf.nozzleX, pf.nozzleY + 14, tr('✂️ 自然斷開！'), '#92400E');
      }
    }
    // Natural per-piece buoyancy variance so some pieces float higher and others hover/tilt mid-water
    const baseBuoy = this.stool.buoyancy ?? 1.0;
    this.activePiece.pieceBuoy = baseBuoy + (Math.random() - 0.5) * 0.09;
    this.activePiece.tiltBias = (Math.random() - 0.5) * 0.07;
    this.fallingPieces.push(this.activePiece);
    this.activePiece = null;
    this.currentPieceGrams = 0;
  }

  sampleWaterWaveAtX(x, pf) {
    if (!this.waterNodes || this.waterNodes.length === 0) return 0;
    const poolW = Math.max(10, pf.poolRightX - pf.poolLeftX);
    const t = Math.max(0, Math.min(1, (x - pf.poolLeftX) / poolW));
    const idxF = t * (this.waterNodes.length - 1);
    const i0 = Math.floor(idxF);
    const i1 = Math.min(this.waterNodes.length - 1, i0 + 1);
    const frac = idxF - i0;
    return this.waterNodes[i0].h * (1 - frac) + this.waterNodes[i1].h * frac;
  }

  // Top surface of in-water stool mass at a given x (Infinity if none).
  // Scoring only: dropping onto stool already at/above the waterline is
  // cushioned. There is NO pile-support physics — nodes never rest on a
  // pile (it kept producing hovering/bridge/tower structures); everything
  // enters the water and settles by buoyancy, mostly submerged.
  pileTopAt(x, r, self = null) {
    let top = Infinity;
    const pile = this._pileNodes || [];
    for (let i = 0; i < pile.length; i++) {
      const pn = pile[i];
      if (pn === self) continue;
      if (Math.abs(pn.x - x) < (pn.r + r) * 0.9) {
        const t = pn.y - pn.r + 2;
        if (t < top) top = t;
      }
    }
    return top;
  }

  updateFallingPieces(dt, pf) {
    const gravity = 760 * this.stool.gravityScale;

    // Dissolved spray droplets leave the bowl
    if (this.fallingPieces.some((p) => p.dissolveAt)) {
      this.fallingPieces = this.fallingPieces.filter((p) => !(p.dissolveAt && this.elapsed > p.dissolveAt));
    }

    // Snapshot in-water nodes for the splash-cushion calculation only.
    this._pileNodes = [];
    if (!this.toilet.isDryPit) {
      for (const piece of this.fallingPieces) {
        for (const n of piece.nodes) {
          if (n.inWater) this._pileNodes.push(n);
        }
      }
    }

    for (const piece of this.fallingPieces) {
      const nodes = piece.nodes;
      const pieceBuoy = piece.pieceBuoy ?? (this.stool.buoyancy ?? 1.0);
      const tiltBias = piece.tiltBias ?? 0;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const localWaterY = pf.waterY + this.sampleWaterWaveAtX(n.x, pf);
        const overPool = n.x >= pf.poolLeftX - 10 && n.x <= pf.poolRightX + 10;

        if (this.toilet.isDryPit) {
          // Waterless dry pit: fall freely under gravity and settle/pile cleanly on dry pit floor!
          n.vy += gravity * dt;
          n.x += n.vx * dt;
          n.y += n.vy * dt;
          n.vx *= 0.96;
          this.collideNodeWithWalls(n, pf);
          const pitFloorY = pf.basinBottomY - n.r - 2;
          if (n.y >= pitFloorY) {
            if (!piece.dryLanded && n.vy > 70) {
              piece.dryLanded = true;
              this.sound.playCeramicTap();
            }
            n.y = pitFloorY;
            n.vy = 0;
            n.vx *= 0.65;
            n.settledDry = true;
          }
        } else if (!n.inWater) {
          n.vy += gravity * dt;
          n.x += n.vx * dt;
          n.y += n.vy * dt;
          n.vx *= 0.995;

          // Shelf collision (e.g. German inspection shelf)
          this.collideNodeWithShelf(n, pf, dt);

          // Inner wall bounds
          this.collideNodeWithWalls(n, pf);

          if (n.y + n.r * 0.25 >= localWaterY && overPool) {
            // Enter water. Splash cushion (scoring only, no physical
            // resting): if stool already in the water reaches the
            // waterline at this x, the fall is absorbed by the pile —
            // cap effective entry speed so it doesn't splash.
            n.inWater = true;
            const pileTop = this.pileTopAt(n.x, n.r, n);
            const cushioned = pileTop < localWaterY + 10;
            const effVy = cushioned ? Math.min(n.vy, 110) : n.vy;
            this.handleNodeWaterEntry(n, effVy, pf, piece);
          }
        } else {
          // Real Archimedes Buoyancy + Hydrodynamic Drag!
          // Submerged fraction (0 = above surface, 1 = fully underwater)
          const subFrac = Math.max(0, Math.min(1, (n.y + n.r - localWaterY) / Math.max(6, n.r * 2)));
          // Subtle gradient along piece length gives natural floating tilt instead of rigidly horizontal!
          const lenT = nodes.length > 1 ? (i / (nodes.length - 1) - 0.5) : 0;
          const nodeBuoy = pieceBuoy + (n.buoyOffset || 0) + lenT * tiltBias;

          // Net vertical acceleration: positive sinks gently, negative floats up to equilibrium at waterline!
          const buoyAccel = gravity * (1 - nodeBuoy * subFrac);
          n.vy += buoyAccel * dt;

          // Gentle surface-wave bobbing & natural horizontal spreading in water
          if (subFrac > 0.08 && subFrac < 0.98) {
            const wavePull = (localWaterY + n.r * (0.55 - (nodeBuoy - 1.0) * 1.4) - n.y);
            n.vy += wavePull * 3.8 * dt;
            n.vx += (n.driftDir || 0) * 14 * dt;
          }

          // Water drag proportional to submersion
          const dragY = subFrac > 0 ? Math.pow(0.055, dt * (0.35 + subFrac * 0.65)) : 0.99;
          const dragX = subFrac > 0 ? Math.pow(0.11, dt * (0.35 + subFrac * 0.65)) : 0.995;
          n.vy *= dragY;
          n.vx *= dragX;

          n.x += n.vx * dt;
          n.y += n.vy * dt;

          // Prevent buoyant bounce from ejecting high above waterline
          const surfaceCeilingY = localWaterY + n.r * 0.1;
          if (n.y < surfaceCeilingY) {
            n.y = surfaceCeilingY;
            if (n.vy < 0) n.vy *= 0.25;
          }

          // Confine inside authentic curved inner ceramic bowl walls & basin floor
          this.collideNodeWithWalls(n, pf);
          const floorY = pf.basinBottomY - n.r - 2;
          if (n.y > floorY) {
            n.y = floorY;
            if (n.vy > 0) n.vy = 0;
            n.vx *= 0.78;
          }
        }
      }

      // Distance constraints between adjacent nodes so stool bends like a soft organic chain
      for (let iter = 0; iter < 3; iter++) {
        for (let i = 0; i < nodes.length - 1; i++) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const target = Math.max(5.5, (a.r + b.r) * 0.56);
          const diff = (dist - target) / dist;
          const stiff = 0.45;
          const corrX = dx * diff * stiff;
          const corrY = dy * diff * stiff;
          a.x += corrX;
          a.y += corrY;
          b.x -= corrX;
          b.y -= corrY;
        }
      }
    }

    // Volumetric soft-body stacking: stools occupy real physical space & pile up instead of flattening!
    this.resolveStoolVolumeCollisions(pf);

    // Update Archimedes water displacement (water level visibly rises as stool volume enters!)
    this.updateWaterDisplacement(dt, pf);
  }

  resolveStoolVolumeCollisions(pf) {
    // Gather all falling piece nodes (+ submerged activePiece nodes as light pushers)
    const entries = [];
    for (let p = 0; p < this.fallingPieces.length; p++) {
      const nodes = this.fallingPieces[p].nodes;
      for (let i = 0; i < nodes.length; i++) {
        entries.push({ node: nodes[i], pieceId: p, idx: i, movable: true });
      }
    }
    if (this.activePiece && this.activePiece.nodes.length > 0) {
      const nodes = this.activePiece.nodes;
      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i].inWater) {
          entries.push({ node: nodes[i], pieceId: -1, idx: i, movable: false });
        }
      }
    }

    const count = entries.length;
    if (count < 2) return;

    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < count; i++) {
        const ea = entries[i];
        const a = ea.node;
        for (let j = i + 1; j < count; j++) {
          const eb = entries[j];
          // Skip adjacent / near-adjacent segments in the same stool piece (handled by chain constraint)
          if (ea.pieceId === eb.pieceId && Math.abs(ea.idx - eb.idx) <= 2) continue;
          if (!ea.movable && !eb.movable) continue;

          const b = eb.node;
          // 0.88 allows slight realistic organic squish while keeping strong physical volume & stacking
          const minDist = (a.r + b.r) * 0.88;
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;

          let distSq = dx * dx + dy * dy;
          if (distSq >= minDist * minDist) continue;

          let dist = Math.sqrt(distSq);
          let nx, ny;
          if (dist < 0.01) {
            nx = (i % 2 === 0 ? 1 : -1);
            ny = -0.35;
            dist = 0.01;
          } else {
            nx = dx / dist;
            ny = dy / dist;
          }

          const pen = (minDist - dist) * 0.52;
          if (ea.movable && eb.movable) {
            a.x -= nx * pen;
            a.y -= ny * pen;
            b.x += nx * pen;
            b.y += ny * pen;
            // Dampen relative velocity slightly so stacks settle peacefully without jitter
            a.vx -= nx * pen * 1.4;
            a.vy -= ny * pen * 1.4;
            b.vx += nx * pen * 1.4;
            b.vy += ny * pen * 1.4;
          } else if (ea.movable) {
            a.x -= nx * pen * 1.6;
            a.y -= ny * pen * 1.6;
          } else if (eb.movable) {
            b.x += nx * pen * 1.6;
            b.y += ny * pen * 1.6;
          }
        }
      }

      // Re-confine moved nodes cleanly inside curved toilet bowl walls, shelf & floor
      for (let i = 0; i < count; i++) {
        const e = entries[i];
        if (!e.movable) continue;
        const n = e.node;
        // Never let stacking physics launch a piece skyward
        if (n.vy < -240) n.vy = -240;
        // In-water nodes can never be pushed above the surface by stacking:
        // without this cap the collision pass ratchets floating stool up
        // onto the pier/plank until the whole strand hangs in the air.
        if (n.inWater) {
          // Settled nodes stay mostly submerged (small tip above surface)
          // in every toilet — stacking can never jack them above water.
          const ceilY = pf.waterY + n.r * 0.1;
          if (n.y < ceilY) {
            n.y = ceilY;
            if (n.vy < 0) n.vy = 0;
          }
        }
        if (!n.inWater) this.collideNodeWithShelf(n, pf, 0.016);
        this.collideNodeWithWalls(n, pf);
        const floorY = pf.basinBottomY - n.r - 2;
        if (n.y > floorY) {
          n.y = floorY;
          if (n.vy > 0) n.vy = 0;
        }
      }
    }
  }

  updateWaterDisplacement(dt, pf) {
    if (this.toilet && this.toilet.isDryPit) {
      this.waterDisplacementPx = 0;
      return;
    }
    let subArea = 0;
    const addNodes = (nodes) => {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!n.inWater) continue;
        const subFrac = Math.max(0, Math.min(1, (n.y + n.r - pf.waterY) / Math.max(6, n.r * 2)));
        subArea += Math.PI * n.r * n.r * subFrac;
      }
    };
    for (const piece of this.fallingPieces) addNodes(piece.nodes);
    if (this.activePiece) addNodes(this.activePiece.nodes);

    const poolW = Math.max(40, pf.poolRightX - pf.poolLeftX);
    // Visual Archimedes water rise proportional to submerged cross-sectional volume
    const targetDisp = Math.min(18, (subArea / poolW) * 0.24);
    this.waterDisplacementPx += (targetDisp - this.waterDisplacementPx) * Math.min(1, dt * 4.5);
  }

  collideNodeWithShelf(n, pf, dt) {
    if (!this.toilet.hasShelf || !this.toilet.shelf) return;
    const sh = this.toilet.shelf;
    const x1 = pf.toX(sh.x1);
    const y1 = pf.toY(sh.y1);
    const x2 = pf.toX(sh.x2);
    const y2 = pf.toY(sh.y2);

    if (n.x >= x1 - n.r && n.x <= x2 + n.r * 0.5) {
      const t = Math.max(0, Math.min(1, (n.x - x1) / (x2 - x1)));
      const surfY = y1 + t * (y2 - y1);
      if (n.y + n.r > surfY && n.y - n.r < surfY + 26) {
        if (!n.tappedShelf && n.vy > 60) {
          this.sound.playCeramicTap();
        }
        n.tappedShelf = true;
        n.y = surfY - n.r;
        // Slide gently down slope toward right water pool!
        const slopeAngle = Math.atan2(y2 - y1, x2 - x1);
        const speed = Math.min(110, Math.max(38, n.vx * 0.92 + Math.sin(slopeAngle) * 260 * dt));
        n.vx = speed * Math.cos(slopeAngle);
        n.vy = speed * Math.sin(slopeAngle);
      }
    }
  }

  collideNodeWithWalls(n, pf) {
    // Interpolate left & right inner ceramic wall at node's Y
    const normY = (n.y - pf.top) / pf.height;
    const leftNormX = this.sampleWallX(this.toilet.leftWall, normY);
    const rightNormX = this.sampleWallX(this.toilet.rightWall, normY);
    const minX = pf.toX(leftNormX) + n.r + 2;
    const maxX = pf.toX(rightNormX) - n.r - 2;
    // Open sea has no seaward wall: floating nodes may drift out with the ebb tide
    const seawardOpen = this.toilet && this.toilet.isOpenSea && n.inWater;
    if (!seawardOpen && n.x < minX) {
      n.x = minX;
      n.vx = Math.abs(n.vx) * 0.3 + 12;
    } else if (n.x > maxX) {
      n.x = maxX;
      n.vx = -Math.abs(n.vx) * 0.3 - 12;
    }
  }

  sampleWallX(points, ny) {
    if (ny <= points[0].y) return points[0].x;
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      if (ny >= a.y && ny <= b.y) {
        const t = (ny - a.y) / Math.max(0.0001, b.y - a.y);
        return a.x + (b.x - a.x) * t;
      }
    }
    return points[points.length - 1].x;
  }

  /**
   * Olympic Diving "Rip Entry" (壓水花) Evaluator:
   * Evaluates leading-tip sharpness, streamlined taper (narrow tip widening smoothly),
   * and vertical entry alignment (low horizontal sway & vertical posture).
   * High score (>= 7.6) suppresses 70-85% of upward splash jets and triggers underwater cavitation bubbles!
   */
  evaluateDiveEntry(piece, leadNode, entryVy) {
    if (!piece) {
      return { diveScore: 5.5, isRip: false, isCannonball: false, splashMult: 1.0 };
    }
    if (piece.diveResult) return piece.diveResult;

    // Fan-spray droplets are watery: never a rip entry, always splashy.
    if (piece.spray) {
      piece.diveResult = { diveScore: 3.0, isRip: false, isCannonball: false, splashMult: 1.15 };
      return piece.diveResult;
    }

    const nodes = piece.nodes || [leadNode];
    const tipR = leadNode.r;
    let maxR = tipR;
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].r > maxR) maxR = nodes[i].r;
    }

    // 1. Tip Sharpness & Streamline Taper (0..1)
    // Slim needle-tip (r <= 8px) breaks surface tension cleanly; blunt fat tip (r >= 14.5px) slams water!
    const slimScore = Math.max(0, Math.min(1, (15.2 - tipR) / 8.2));
    // Extra Olympic bonus if user sculpted a true torpedo/tapered tip (started narrow, opened wider)!
    const taperBonus = (nodes.length >= 3 && tipR < maxR * 0.84) ? 0.16 : 0;
    const tipScore = Math.min(1.0, slimScore + taperBonus);

    // 2. Vertical Entry Alignment (0..1)
    let anglePenalty = 0;
    if (nodes.length >= 2) {
      const a = nodes[0];
      const b = nodes[Math.min(2, nodes.length - 1)];
      const dx = Math.abs(b.x - a.x);
      const dy = Math.max(4, Math.abs(b.y - a.y));
      const tiltRatio = dx / dy; // 0 = dead vertical, 1 = 45deg sideways
      anglePenalty = Math.min(0.65, tiltRatio * 0.72);
    }
    const driftPenalty = Math.min(0.4, Math.abs(leadNode.vx) / 140);
    const verticalScore = Math.max(0.15, 1.0 - anglePenalty - driftPenalty);

    // 3. Entry Control (0..1)
    const controlled = entryVy < 260 ? 1.0 : Math.max(0.45, 1.0 - (entryVy - 260) / 420);

    const raw10 = (tipScore * 0.56 + verticalScore * 0.30 + controlled * 0.14) * 10;
    const diveScore = Math.round(Math.max(1.0, Math.min(10.0, raw10)) * 10) / 10;

    const isRip = diveScore >= 7.6;
    const isCannonball = diveScore < 4.8 && entryVy > 185;

    // Rip Entry suppresses upward splash dramatically (0.16..0.34); Cannonball amplifies Worthington jet (1.35x)!
    let splashMult = 1.0;
    if (isRip) {
      splashMult = 0.34 - Math.min(0.19, (diveScore - 7.6) * 0.08);
    } else if (isCannonball) {
      splashMult = 1.36;
    }

    piece.diveResult = { diveScore, isRip, isCannonball, splashMult };
    if (piece.grams >= 4 || nodes.length >= 2) {
      this.diveScores.push(diveScore);
      this.diveEntries.push({
        piece,
        gramsAtEntry: piece.grams,
        nodesAtEntry: nodes.length,
        diveScore,
        isRip,
        entryVy,
      });
    }
    return piece.diveResult;
  }

  // 0..1 size of the piece that just touched the water. Bigger pieces sound louder and lower.
  pieceDropSize(piece, node) {
    const grams = piece && Number.isFinite(piece.grams) ? Math.max(0, piece.grams) : 0;
    const count = piece && piece.nodes ? piece.nodes.length : 1;
    const radius = node && Number.isFinite(node.r) ? node.r : 8;
    const byGrams = grams / 72;
    const byNodes = (count - 1) / 7;
    const byRadius = (radius - 5.5) / 14;
    return Math.max(0.02, Math.min(1, Math.max(byGrams, byNodes, byRadius)));
  }

  // 0 = short 壓水 sound, 1 = long sound when 壓水 completely fails.
  dropSoundLength(dive) {
    if (dive && dive.isRip) return 0;
    const score = dive && Number.isFinite(dive.diveScore) ? dive.diveScore : 5.5;
    // Below the rip threshold, worse dives stretch further. Cannonballs sit at the long end.
    const fail = Math.max(0, Math.min(1, (7.6 - score) / 5.2));
    let length = 0.55 + fail * 0.45;
    if (dive && dive.isCannonball) length = Math.max(length, 0.92);
    return Math.max(0, Math.min(1, length));
  }

  handleNodeWaterEntry(node, entryVy, pf, piece) {
    if (this.toilet && this.toilet.isDryPit) return;
    if (node.splashed) return;
    node.splashed = true;
    // Watery spray droplets dissolve shortly after hitting the water
    if (piece && piece.spray) piece.dissolveAt = this.elapsed + 0.9;

    const firstNodeOfPiece = piece && !piece.diveEvaluated;
    const dive = this.evaluateDiveEntry(piece, node, entryVy);
    if (piece) piece.diveEvaluated = true;

    // Impact physics modulated by Olympic Rip Entry (壓水花) fluid dynamics!
    const speedFactor = Math.max(0, (entryVy - 55) / 380);
    const radiusFactor = Math.pow(node.r / 11.5, 1.48);
    // Gentle small pellets shouldn't unfairly trigger massive cannonball splashes when dropped carefully
    const pelletSoften = (this.stool.pelletMode && node.r <= 9.5) ? 0.72 : 1.0;
    const impact = speedFactor * radiusFactor *
      pelletSoften *
      dive.splashMult *
      this.stool.splashFactor *
      this.toilet.splashBounce *
      this.waterDepth.splashMult;

    // Disturb 1D water wave springs (Rip Entry creates minimal surface wave!)
    const poolW = Math.max(10, pf.poolRightX - pf.poolLeftX);
    const normIdx = (node.x - pf.poolLeftX) / poolW;
    const idx = Math.max(1, Math.min(this.waterNodeCount - 2, Math.floor(normIdx * this.waterNodeCount)));
    const waveImpulse = Math.min(260, (dive.isRip ? 10 : 22) + impact * 190) * this.waterDepth.waveHeightMult;
    this.waterNodes[idx].v += waveImpulse;
    if (idx > 1) this.waterNodes[idx - 1].v += waveImpulse * 0.55;
    if (idx < this.waterNodeCount - 2) this.waterNodes[idx + 1].v += waveImpulse * 0.55;

    // Olympic Rip Entry celebration: requires substantial piece mass (anti-chop-farming)!
    // Attached continuous pieces are still growing so they qualify live; final mass is verified in computeScore().
    const minRipGrams = this.stool.pelletMode ? 6 : ((this.stool.cohesion ?? 0.7) < 0.3 ? 8 : 24);
    const isStillAttached = piece === this.activePiece;
    const isSubstantialNow = piece && (
      piece.grams >= minRipGrams ||
      (isStillAttached && piece.nodes.length >= 3)
    );
    const isHeavyweightNow = piece && !this.stool.pelletMode && (
      piece.grams >= 48 || (isStillAttached && piece.nodes.length >= 6)
    );

    const dropSize = this.pieceDropSize(piece, node);
    if (firstNodeOfPiece && dive.isRip && isSubstantialNow) {
      this.ripEntryCount++;
      if (isHeavyweightNow) this.heavyRipCount++;
      this.sound.playRipEntry(dive.diveScore);

      // Spawn underwater cavitation bubbles pulled down with the clean entry (iconic Olympic diving look!)
      const bubbleCount = Math.min(18, (isHeavyweightNow ? 10 : 7) + Math.floor((dive.diveScore - 7) * 3));
      for (let b = 0; b < bubbleCount; b++) {
        this.bubbles.push({
          x: node.x + (Math.random() - 0.5) * (node.r * 1.6),
          y: pf.waterY + 4 + Math.random() * 14,
          vx: (Math.random() - 0.5) * 36,
          vy: 45 + Math.random() * 95, // initially dragged downward by cavitation wake, then floats up!
          r: 1.8 + Math.random() * 2.8,
          life: 0.75 + Math.random() * 0.65,
          maxLife: 1.4,
        });
      }

      const label = isHeavyweightNow
        ? i18nT('hud.ripHeavy', { score: dive.diveScore.toFixed(1) })
        : dive.diveScore >= 9.5
          ? i18nT('hud.ripFull', { score: dive.diveScore.toFixed(1) })
          : dive.diveScore >= 8.5
            ? i18nT('hud.ripPerfect', { score: dive.diveScore.toFixed(1) })
            : i18nT('hud.ripOk', { score: dive.diveScore.toFixed(1) });
      const color = isHeavyweightNow ? '#B45309' : dive.diveScore >= 9.5 ? '#D97706' : '#0284C7';
      this.addFloatingText(node.x, pf.waterY - 16, label, color);
    } else if (firstNodeOfPiece && dive.isRip && !isSubstantialNow && piece && piece.grams >= 5) {
      // Tiny chopped crumbs don't farm Rip Entry points; gently teach player if they are rapid-chopping!
      if (this.pinchTimestamps.length >= 2 && this.elapsed - this.lastTinyTipAt >= 2.2) {
        this.lastTinyTipAt = this.elapsed;
        this.addFloatingText(node.x, pf.waterY - 14, tr('🤏 細粒唔計壓水分'), '#78716C');
      }
      this.sound.playPlop(dropSize, this.dropSoundLength(dive));
    } else if (firstNodeOfPiece && dive.isCannonball) {
      this.sound.playPlop(dropSize, this.dropSoundLength(dive));
      this.addFloatingText(node.x, pf.waterY - 16, tr('💥 炸彈拍水！'), '#EF4444');
    } else if (firstNodeOfPiece) {
      this.sound.playPlop(dropSize, this.dropSoundLength(dive));
    }

    // Visual ripple ring
    this.ripples.push({
      x: node.x,
      y: pf.waterY,
      r: 4,
      maxR: dive.isRip ? 16 + Math.min(20, impact * 22) : 18 + Math.min(50, impact * 44),
      alpha: dive.isRip ? 0.85 : 0.75,
    });

    // Spawn upward splash droplets if impact exceeds stealth threshold
    const nowT = this.elapsed;
    const recentSplash = (nowT - (this.lastSplashSpawnTime || -1)) < 0.14;
    if (impact > 0.27) {
      this.lastSplashSpawnTime = nowT;
      const baseCount = Math.min(9, Math.floor(2 + impact * 4.8));
      const count = recentSplash ? Math.max(1, Math.floor(baseCount * 0.35)) : baseCount;
      const distToButt = Math.max(60, pf.waterY - pf.buttDangerY);
      const gDrop = 620;

      for (let i = 0; i < count; i++) {
        // Central Worthington jet shoots highest — suppressed during Rip Entry, amplified on Cannonball!
        const isJet = !dive.isRip && !recentSplash && i === 0 && (impact > 0.52 || dive.isCannonball);
        const speedBoost = isJet ? (0.90 + Math.random() * 0.28) : (0.42 + Math.random() * 0.42);
        const launchVy = -(120 + Math.min(1.45, impact) * 305) * speedBoost * this.waterDepth.waveHeightMult;
        const spreadVx = isJet
          ? (Math.random() - 0.5) * 26
          : (Math.random() - 0.5) * (95 + impact * 105);

        this.droplets.push({
          x: node.x + (Math.random() - 0.5) * node.r,
          y: pf.waterY - 2,
          vx: spreadVx,
          vy: launchVy,
          r: isJet ? 4.5 : 2.3 + Math.random() * 2.1,
          alpha: 0.92,
          hitButt: false,
          isJet,
        });
      }

      const estPeakH = Math.pow(120 + Math.min(1.45, impact) * 305, 2) / (2 * gDrop);
      const pct = Math.min(130, Math.round((estPeakH / distToButt) * 100));
      if (pct > this.maxSplashHeightPct) this.maxSplashHeightPct = pct;
    } else if (!dive.isRip) {
      // Quiet stealth entry
      this.zeroSplashDrops++;
      if (this.zeroSplashDrops % 6 === 1) {
        this.addFloatingText(node.x, pf.waterY - 14, tr('✨ 零水花！'), '#0ea5e9');
      }
    }
  }

  updateWater(dt) {
    const k = 155;       // spring tension
    const damp = 4.2;    // damping
    const spread = 0.24; // wave neighbor propagation

    const nodes = this.waterNodes;
    for (let i = 0; i < nodes.length; i++) {
      const accel = -k * nodes[i].h - damp * nodes[i].v;
      nodes[i].v += accel * dt;
      nodes[i].h += nodes[i].v * dt;
      nodes[i].h = Math.max(-28, Math.min(28, nodes[i].h));
    }

    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < nodes.length; i++) {
        if (i > 0) {
          const d = spread * (nodes[i].h - nodes[i - 1].h);
          nodes[i - 1].v += d * 42 * dt;
        }
        if (i < nodes.length - 1) {
          const d = spread * (nodes[i].h - nodes[i + 1].h);
          nodes[i + 1].v += d * 42 * dt;
        }
      }
    }
    nodes[0].h *= 0.5;
    nodes[nodes.length - 1].h *= 0.5;
  }

  updateParticles(dt, pf) {
    const playfield = pf || this.getPlayfield();
    const gDrop = 620;

    for (let i = this.droplets.length - 1; i >= 0; i--) {
      const d = this.droplets[i];
      d.vy += gDrop * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;

      if (d.isStoolSplat) {
        d.life = (d.life ?? 0.6) - dt;
        if (d.life <= 0 || d.y > playfield.floorY + 20) {
          this.droplets.splice(i, 1);
        }
        continue;
      }

      // Physically contain splash droplets inside the toilet's inner ceramic walls!
      // Water bounces/splatters off inner porcelain and NEVER passes through the bowl onto the calves.
      const normY = (d.y - playfield.top) / playfield.height;
      const wallLeftX = playfield.toX(this.sampleWallX(this.toilet.leftWall, Math.max(this.toilet.rimY, normY))) + d.r + 2;
      const wallRightX = this.toilet.id === 'squat' && d.y < playfield.rimY
        ? playfield.toX(0.74) - d.r - 2 // blocked by squat front splash hood!
        : playfield.toX(this.sampleWallX(this.toilet.rightWall, Math.max(this.toilet.rimY, normY))) - d.r - 2;

      if (d.x < wallLeftX) {
        d.x = wallLeftX;
        d.vx = Math.abs(d.vx) * 0.30;
        d.vy *= 0.82;
      } else if (d.x > wallRightX) {
        d.x = wallRightX;
        d.vx = -Math.abs(d.vx) * 0.30;
        d.vy *= 0.82;
      }

      const distTotal = Math.max(40, playfield.waterY - playfield.buttDangerY);
      const currH = Math.max(0, playfield.waterY - d.y);
      const pct = Math.min(125, Math.round((currH / distTotal) * 100));
      if (pct > this.maxSplashHeightPct) this.maxSplashHeightPct = pct;

      // Poseidon's Kiss hit check (only over the exposed seated butt/inner-thigh opening inside the bowl!)
      const inBodyOpeningX = d.x >= playfield.nozzleX - playfield.width * 0.16 && d.x <= playfield.nozzleX + playfield.width * 0.24;
      if (!d.hitButt && !this.flushing && d.y <= playfield.buttDangerY && inBodyOpeningX) {
        d.hitButt = true;
        if (this.elapsed - (this.lastButtHitTime || -1) >= 0.35) {
          this.lastButtHitTime = this.elapsed;
          this.splashHits++;
          const dmg = d.isJet ? 34 : 24;
          this.totalSplashDamage += dmg;
          this.dryness = Math.max(0, 100 - this.totalSplashDamage);
          this.buttShockTimer = 0.7;
          this.sound.playSplashHit();
          this.triggerShake(0.28, 7);

          const ptsLost = Math.round(dmg * 11);
          if (this.totalSplashDamage > 55) {
            this.addFloatingText(playfield.nozzleX, playfield.buttDangerY - 14, i18nT('hud.wetFlip', { n: ptsLost }), '#EF4444');
          } else {
            this.addFloatingText(playfield.nozzleX, playfield.buttDangerY - 14, i18nT('hud.bodyHit', { n: ptsLost }), '#EA580C');
          }
        }
        this.droplets.splice(i, 1);
        continue;
      }

      // If a droplet hits the underside of the porcelain rim outside the body opening, deflect it back down inside the bowl!
      if (this.toilet.posture === 'sit' && d.y <= playfield.rimY + d.r + 3) {
        d.y = playfield.rimY + d.r + 3;
        d.vy = Math.abs(d.vy) * 0.25 + 15;
        d.vx *= 0.45;
      }

      if (d.y > playfield.waterY + 12) {
        this.droplets.splice(i, 1);
      }
    }

    // Update underwater cavitation bubbles (dragged down briefly, then rise buoyantly to surface!)
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.vy -= 175 * dt; // buoyancy pulls bubbles upward
      b.vx *= Math.pow(0.25, dt);
      b.x += (b.vx + Math.sin(this.elapsed * 9 + i) * 12) * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0 || b.y <= playfield.waterY + 1 || b.y > playfield.basinBottomY - 2) {
        this.bubbles.splice(i, 1);
      }
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.r += (r.maxR - r.r) * dt * 6;
      r.alpha -= dt * 1.6;
      if (r.alpha <= 0.02) this.ripples.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const t = this.floatingTexts[i];
      t.y -= 36 * dt;
      t.life -= dt;
      if (t.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  addFloatingText(x, y, text, color) {
    text = tr(text);
    // Keep the critical poop stream & water surface 100% clear of text clutter!
    let tx = x;
    let ty = y;
    if (this.toilet && this.width > 0) {
      const pf = this.getPlayfield();
      const inBowlWaterZone = Math.abs(tx - pf.nozzleX) < pf.width * 0.24 && ty > pf.rimY - 10 && ty < pf.waterY + 18;
      if (inBowlWaterZone) {
        // Lift callouts neatly above the toilet rim so the drop & water entry remain unobstructed
        ty = Math.max(pf.visualHudBottom + 24, pf.rimY - 22);
      }
      tx = Math.max(78, Math.min(this.width - 78, tx));
    }
    // Avoid overlapping existing floating texts (stack cleanly upward, cap at 3 concurrent)
    for (const ft of this.floatingTexts) {
      if (Math.abs(ft.y - ty) < 22 && Math.abs(ft.x - tx) < 120) {
        ty -= 22;
      }
    }
    if (this.floatingTexts.length >= 3) {
      this.floatingTexts.shift();
    }
    this.floatingTexts.push({ x: tx, y: ty, text, color, life: 1.05, maxLife: 1.05 });
  }

  triggerShake(duration, intensity) {
    this.shakeTime = Math.max(this.shakeTime, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  triggerFinish(reason) {
    if (this.flushing) return;
    if (this.activePiece) this.detachActivePiece(false);
    this.flushing = true;
    this.flushProgress = 0;
    this.finishReason = reason;

  }

  // ---- Scoring Engine (Skill-First: Heavy Splash Penalties + Big Zero-Splash Bonus + Rip Entry + 10ms Clean Tiebreaker!) ----
  computeScore() {
    const volRatio = Math.min(1, this.outputGrams / Math.max(1, this.targetGrams));
    const volPts = Math.round(volRatio * 600);

    // Skill-Gated 10ms-precision Time Scoring:
    // - Meeting parTime (達標時間) earns 400 base points (scaled by volume if incomplete).
    // - Finishing faster than parTime (with >= 95% volume cleared) earns +1 extra point per 10ms (0.01s) saved
    //   when splash-free! Each body splash hit reduces this speed bonus by 25% (4+ hits = 0% speed bonus),
    //   preventing reckless full-speed splashing from outscoring skilled clean play!
    // - Slower than parTime smoothly tapers down from 400 toward 60 in 10ms increments.
    const elapsedCs = Math.max(0, Math.round(this.elapsed * 100)); // 1 unit = 10ms
    const parCs = Math.max(100, Math.round(this.parTime * 100));
    const limitCs = Math.max(parCs + 1000, Math.round(this.timeLimit * 100));
    const cleanSpeedMult = Math.max(0, 1 - this.splashHits * 0.25);

    let baseTimePts = 0;
    let savedCs = 0;
    let speedBonusPts = 0;

    if (elapsedCs <= parCs) {
      baseTimePts = Math.round(400 * Math.pow(volRatio, 1.35));
      if (volRatio >= 0.95 && elapsedCs < parCs) {
        savedCs = parCs - elapsedCs; // every 10ms faster than parTime = +1 pt at 0 splashes!
        speedBonusPts = Math.round(savedCs * cleanSpeedMult);
      }
    } else {
      const overCs = elapsedCs - parCs;
      const windowCs = Math.max(1000, limitCs - parCs);
      const rawTimeRatio = Math.max(0.15, 1 - (overCs / windowCs) * 0.85);
      baseTimePts = Math.round(rawTimeRatio * 400 * Math.pow(volRatio, 1.35));
    }
    const timePts = baseTimePts + speedBonusPts;

    // Volume-Scaled Dryness & Capped Splash Penalty:
    // Base dry reward (+600 max) scales with output volume so doing nothing (0g) earns 0 instead of free +600!
    // Splash penalties cap at -900 so multi-hit pellet runs never snowball into absurd -2000+ totals.
    const baseDryPts = Math.round(600 * Math.pow(volRatio, 1.15));
    const splashDeduction = Math.min(900, Math.round(this.totalSplashDamage * 9.5));
    const splashPts = baseDryPts - splashDeduction;

    // Mass-Weighted Olympic Rip Entry Scoring (Anti-Chop-Farming!):
    // Scores QUALITY & COVERAGE across total pooped mass rather than counting tiny chopped pieces!
    const minRipGrams = this.stool && this.stool.pelletMode ? 6 : ((this.stool && (this.stool.cohesion ?? 0.7) < 0.3) ? 8 : 24);
    let totalDiveGrams = 0;
    let weightedDiveSum = 0;
    let ripQualifiedGrams = 0;
    let validRipCount = 0;
    let heavyRipCount = 0;
    let tinyChoppedRips = 0;

    for (const entry of (this.diveEntries || [])) {
      const g = Math.max(entry.gramsAtEntry || 0, entry.piece ? entry.piece.grams : 0);
      if (g <= 0.5) continue;
      totalDiveGrams += g;
      weightedDiveSum += entry.diveScore * g;
      if (entry.isRip) {
        if (g >= minRipGrams) {
          validRipCount++;
          ripQualifiedGrams += g;
          if (!(this.stool && this.stool.pelletMode) && g >= 48) {
            heavyRipCount++;
          }
        } else {
          tinyChoppedRips++;
        }
      }
    }

    const avgDiveScore = totalDiveGrams > 0
      ? Math.round((weightedDiveSum / totalDiveGrams) * 10) / 10
      : (this.diveScores.length > 0
        ? Math.round((this.diveScores.reduce((a, b) => a + b, 0) / this.diveScores.length) * 10) / 10
        : 0);

    const volScale = Math.min(1, volRatio / 0.85);
    const qualityNorm = Math.max(0, Math.min(1, (avgDiveScore - 5.2) / 4.4)); // 5.2 -> 0, 9.6 -> 1.0
    const ripCoveragePct = this.outputGrams > 1
      ? Math.min(100, Math.round((ripQualifiedGrams / this.outputGrams) * 100))
      : 0;
    const coverageNorm = Math.min(1, ripQualifiedGrams / Math.max(1, this.outputGrams * 0.78));
    const avgRipGrams = validRipCount > 0 ? ripQualifiedGrams / validRipCount : 0;
    // Heavyweight difficulty multiplier: controlling big 48g+ logs cleanly earns full Olympic credit!
    const heavyMult = (this.stool && this.stool.pelletMode)
      ? 1.0
      : Math.max(0.75, Math.min(1.15, 0.68 + (avgRipGrams / 50) * 0.47));

    let ripPts = 0;
    let isDryLandingMode = false;
    if (totalDiveGrams > 0 && volRatio > 0.05) {
      if (validRipCount === 0) {
        // Tiny chopped crumbs or non-rip entries earn at most a modest clean-entry base (impossible to farm!)
        ripPts = Math.round(qualityNorm * 55 * volScale);
      } else {
        const rawRip = (0.25 + 0.75 * coverageNorm) * qualityNorm * 420 * heavyMult * volScale;
        ripPts = Math.min(450, Math.round(rawRip));
      }
    }

    // Dry Shelf (German) & Waterless Dry Pit (Marathon) Clean-Landing Score so S / S+ is fairly achievable!
    const isDryLandingToilet = Boolean(this.toilet && (this.toilet.hasShelf || this.toilet.isDryPit));
    if (isDryLandingToilet && volRatio > 0.05) {
      const controlMult = Math.max(0.42, 1 - this.overstrainCount * 0.18 - this.splashHits * 0.25);
      const dryLandingPts = Math.min(390, Math.round(360 * volScale * controlMult));
      if (dryLandingPts >= ripPts) {
        ripPts = dryLandingPts;
        isDryLandingMode = true;
      }
    }

    const falseStartPenalty = Math.round(this.falseStartPenalty || 0);

    // Big Zero-Splash Master Bonus (+500!) — requires zero splash AND no premature false-start!
    const perfectDryBonus = (this.splashHits === 0 && falseStartPenalty === 0 && volRatio >= 0.85) ? 500 : 0;

    // Ultra-rare hidden Easter egg bonuses (13 total!)
    const enokiBonus = this.enokiDiscovered ? 88 : 0;
    const cornBonus = this.cornDiscovered ? 77 : 0;
    const dragonfruitBonus = this.dragonfruitAnnounced ? 85 : 0;
    const noPaperBonus = this.noPaperTriggered ? 66 : 0;
    const turbulenceBonus = this.severeTurbTriggered ? 99 : 0;
    const phoneBonus = this.phoneState === 'caught' ? 88 : (this.phoneState === 'floor' ? 44 : 0);
    const roachBonus = !this.roachTriggered ? 0
      : this.roachOutcome === 'squashed' ? 128
      : this.roachOutcome === 'missed' ? 58
      : 68;
    const blackoutBonus = this.blackoutTriggered ? 78 : 0;
    const doorOpenBonus = this.doorOpenState === 'kicked' ? 92 : (this.doorOpenState === 'escaped' ? 50 : 0);
    const knockBonus = this.knockTriggered ? 66 : 0;
    const quakeBonus = this.quakeTriggered ? 99 : 0;
    const cloggedBonus = (this.cloggedTriggered && !this.deterministicClog) ? 95 : 0;
    const clogPenalty = this.deterministicClog ? (this.clogPumpsDone || 0) * 400 : 0;
    const noWaterBonus = this.noWaterTriggered ? 75 : 0;
    const eggBonusPts = enokiBonus + cornBonus + dragonfruitBonus + noPaperBonus +
      turbulenceBonus + phoneBonus + roachBonus + blackoutBonus + doorOpenBonus +
      knockBonus + quakeBonus + cloggedBonus + noWaterBonus;

    const rawTotal = volPts + timePts + splashPts + ripPts + perfectDryBonus + eggBonusPts - falseStartPenalty - clogPenalty;
    // Normal runs floor at 0, whereas premature false-start disasters CAN push total score negative!
    const total = falseStartPenalty > 0 ? rawTotal : Math.max(0, rawTotal);

    const rankTiers = [
      { rank: 'D', min: 400 },
      { rank: 'C', min: 900 },
      { rank: 'B', min: 1350 },
      { rank: 'A', min: 1800 },
      { rank: 'S', min: 2200 },
      { rank: 'S+', min: 2600 },
    ];
    let rank = 'F';
    let nextRank = 'D';
    let nextRankMin = 400;
    for (let i = 0; i < rankTiers.length; i++) {
      if (total >= rankTiers[i].min) {
        rank = rankTiers[i].rank;
        if (i + 1 < rankTiers.length) {
          nextRank = rankTiers[i + 1].rank;
          nextRankMin = rankTiers[i + 1].min;
        } else {
          nextRank = null;
          nextRankMin = 0;
        }
      }
    }
    const nextRankGap = nextRank ? Math.max(1, nextRankMin - total) : 0;

    const titleObj = this.pickTitleBadge({
      rank,
      total,
      rawTotal,
      volRatio,
      elapsedCs,
      parCs,
      savedCs,
      splashPts,
      ripPts,
      validRipCount,
      heavyRipCount,
      tinyChoppedRips,
      avgDiveScore,
      falseStartPenalty,
    });
    const badgeId = titleObj.id;
    const badgeTier = titleObj.tier;
    const badge = `${titleObj.emoji} ${titleObj.name}`;

    return {
      volRatio,
      volPts,
      elapsedCs,
      parCs,
      savedCs,
      cleanSpeedMult,
      baseTimePts,
      speedBonusPts,
      timePts,
      baseDryPts,
      splashDeduction,
      splashPts,
      ripPts,
      isDryLandingMode,
      validRipCount,
      heavyRipCount,
      tinyChoppedRips,
      ripCoveragePct,
      avgDiveScore,
      perfectDryBonus,
      enokiBonus,
      cornBonus,
      dragonfruitBonus,
      noPaperBonus,
      turbulenceBonus,
      phoneBonus,
      roachBonus,
      blackoutBonus,
      doorOpenBonus,
      knockBonus,
      quakeBonus,
      cloggedBonus,
      noWaterBonus,
      eggBonusPts,
      clogPenalty,
      clogPumpsDone: this.clogPumpsDone || 0,
      falseStartPenalty,
      falseStartType: this.falseStartType,
      rawTotal,
      total,
      rank,
      nextRank,
      nextRankMin,
      nextRankGap,
      badgeId,
      badgeTier,
      badge,
    };
  }

  pickTitleBadge({
    rank,
    total,
    rawTotal,
    volRatio,
    elapsedCs,
    parCs,
    savedCs,
    splashPts,
    ripPts,
    validRipCount,
    heavyRipCount,
    tinyChoppedRips,
    avgDiveScore,
    falseStartPenalty = 0,
  }) {
    const byId = (id) => localizeTitle(getTitleById(id)) || { id: 'steady_pooper', emoji: '🧘', name: tr('穩陣如廁家'), tier: 'style' };
    const toiletId = this.toilet ? this.toilet.id : 'classic';
    const stoolId = this.stool ? this.stool.id : 'banana';

    // 1. Ultra-rare hidden Easter eggs (all 13!)
    if (this.enokiDiscovered && this.noPaperTriggered) return byId('chosen_one');
    if (this.enokiDiscovered) return byId('enoki_witness');
    if (this.dragonfruitAnnounced) return byId('dragonfruit_victim');
    if (this.cornDiscovered) return byId('corn_collector');
    if (this.cloggedTriggered) return byId('plunger_hero');
    if (this.noWaterTriggered) return byId('no_water_survivor');
    if (this.quakeTriggered) return byId('quake_survivor');
    if (this.blackoutTriggered) return byId('blackout_agent');
    if (this.doorOpenState === 'kicked') return byId('door_kick_master');
    if (this.severeTurbTriggered && splashPts >= 0) return byId('turbulence_survivor');
    if (this.phoneState === 'caught') return byId('phone_catcher');
    if (this.roachTriggered) {
      if (this.roachOutcome === 'squashed') return byId('roach_slayer');
      if (this.roachLostBalance) return byId('roach_balance_fail');
      return byId('roach_roommate');
    }
    if (this.knockTriggered) return byId('knock_immune');
    if (this.noPaperTriggered) {
      if (this.noPaperChoice === 'sock') return byId('sock_survivor');
      if (this.noPaperChoice === 'rescue') return byId('stall_rescue');
      return byId('no_paper_yolo');
    }

    // 2. Hilarious Fails & Disasters (including Ready->Start False-Start accidents!)
    if (falseStartPenalty > 0 && total < 0) return byId('negative_legend');
    if (falseStartPenalty > 0 && this.falseStartHitPants) return byId('pants_accident');
    if (falseStartPenalty > 0 && this.falseStartHitSeat) return byId('seat_painter');
    if (rawTotal <= 0 || total <= 80 || (volRatio < 0.20 && this.elapsed >= 5)) return byId('brain_poop');
    if (toiletId === 'airplane' && (this.splashHits >= 2 || splashPts < 0 || this.overstrainCount >= 1)) {
      return byId('air_crash_poop');
    }
    if (stoolId === 'spicy' && this.splashHits >= 3) return byId('spicy_disaster');
    if (toiletId === 'american' && this.splashHits >= 3) return byId('poseidon_victim');
    if (this.splashHits >= 4 || splashPts <= -350) return byId('poop_water_lover');
    if (volRatio < 0.40 && this.elapsed < 7) return byId('rush_meeting');
    if (volRatio >= 0.20 && volRatio < 0.65) return byId('poop_bun');
    if (tinyChoppedRips >= 5 || this.pinchCount >= 10) return byId('scissor_hands');
    if (this.overstrainCount >= 2) return byId('overstrain_warrior');

    // 3. Legend & Signature Mastery
    if (rank === 'S+' && this.splashHits === 0 && volRatio >= 0.98 && ripPts >= 340) return byId('king_of_poop');
    if (volRatio >= 0.95 && this.splashHits === 0 && savedCs >= 280) return byId('speed_king');
    if ((this.mode === 'custom' && this.splashHits === 0 && volRatio >= 0.95) ||
        (heavyRipCount >= 2 && avgDiveScore >= 9.2 && this.splashHits === 0)) {
      return byId('poop_alchemist');
    }
    if (ripPts >= 320 && avgDiveScore >= 8.6 && this.splashHits === 0) return byId('poop_artist');
    if (this.longestStreakGrams >= Math.max(110, this.targetGrams * 0.56) && volRatio >= 0.85) {
      return byId('poop_pillar');
    }

    // 4. Toilet & Stool Signature Specialists
    if (toiletId === 'airplane' && this.splashHits === 0 && volRatio >= 0.9) return byId('high_altitude_work');
    if (toiletId === 'squat' && this.splashHits === 0 && volRatio >= 0.9) return byId('squat_master');
    if (toiletId === 'german' && this.splashHits === 0 && volRatio >= 0.9) return byId('german_engineer');
    if (toiletId === 'marathon' && this.splashHits === 0 && volRatio >= 0.9) return byId('marathon_runner');
    if (toiletId === 'seaside' && this.splashHits === 0 && volRatio >= 0.9) return byId('seaside_surfer');
    if (toiletId === 'japanese' && this.splashHits === 0 && volRatio >= 0.9) return byId('washlet_noble');
    if (toiletId === 'oldschool' && this.splashHits === 0 && volRatio >= 0.9) return byId('bucket_master');
    if (stoolId === 'pebbles' && volRatio >= 0.9 && this.splashHits <= 1) return byId('sheep_pellet_lord');
    if (stoolId === 'spicy' && volRatio >= 0.9 && this.splashHits === 0) return byId('spicy_jet');
    if (stoolId === 'python' && volRatio >= 0.95 && this.splashHits === 0) return byId('python_tamer');
    if (stoolId === 'softserve' && volRatio >= 0.85 && this.splashHits <= 1) return byId('poop_bun');

    // 5. Playstyle & Control Titles
    if (this.elapsed >= this.parTime + 12 && volRatio >= 0.85 && this.splashHits <= 1) return byId('phone_scroller');
    if (this.overstrainCount === 0 && this.maxStrain < 55 && this.splashHits === 0 && volRatio >= 0.95) {
      return byId('force_master');
    }
    if ((this.splashHits === 1 || this.splashHits === 2) && volRatio >= 0.85) return byId('poop_drop_plus');
    if (volRatio >= 0.95 && this.splashHits === 0 && total >= 1800) return byId('poop_pro');
    if (this.splashHits === 0 && volRatio >= 0.85) return byId('dry_god');
    if (validRipCount >= 2 && avgDiveScore >= 8.2) return byId('poop_artist');

    return byId('steady_pooper');
  }

  showResults() {
    this.state = 'result';
    const sc = this.computeScore();
    this.lastScoreResult = sc;
    if (!this._statsCompleteCounted) {
      this._statsCompleteCounted = true;
      try {
        window.__wpStats?.track('round_complete', {
          mode: this.mode,
          chapter: this.mode === 'campaign' ? this.currentLevelIdx + 1 : null,
          score: sc.total,
          rank: sc.rank,
          splashHits: this.splashHits,
        });
      } catch (_) {}
      // Daily leaderboard: submit best score (fire-and-forget), then show standing
      try {
        const lbLine = document.getElementById('res-lb-line');
        if (this.mode === 'daily' && window.__wpLeaderboard) {
          const dayKey = this.dailyChallenge?.dateKey || window.__wpLeaderboard.todayKey();
          window.__wpLeaderboard.submitDaily({
            day: dayKey,
            score: sc.total,
            rank: sc.rank,
            name: (this.saveData.playerName || '').trim().slice(0, 12) || tr('無名大師'),
          });
          if (lbLine) {
            lbLine.textContent = tr('🏆 排行榜更新緊…');
            lbLine.classList.remove('hidden');
            setTimeout(async () => {
              try {
                const standing = await window.__wpLeaderboard.fetchMyStanding(dayKey);
                if (standing) {
                  const hasName = (this.saveData.playerName || '').trim().length > 0;
                  if (!hasName) {
                    // Most players never set a name — prompt right here.
                    lbLine.textContent = i18nT('lb.anonPrompt', { name: tr('無名大師'), pos: standing.position });
                    lbLine.style.cursor = 'pointer';
                    lbLine.style.textDecoration = 'underline';
                    lbLine.onclick = () => window.__wpLeaderboard.open({ focusName: true });
                  } else {
                    lbLine.style.cursor = '';
                    lbLine.style.textDecoration = '';
                    lbLine.onclick = null;
                    lbLine.textContent =
                      standing.position <= 10
                        ? i18nT('lb.todayTop', { pos: standing.position, score: standing.score.toLocaleString() })
                        : i18nT('lb.todayMiss', { pos: standing.position, score: standing.score.toLocaleString() });
                  }
                } else {
                  lbLine.classList.add('hidden');
                }
              } catch (_) {
                lbLine.classList.add('hidden');
              }
            }, 900);
          }
        } else if (lbLine) {
          lbLine.classList.add('hidden');
        }
      } catch (_) {}
    }
    // Sync ripEntryCount with final mass-validated substantial Rip Entries for VS card & share links
    this.ripEntryCount = sc.validRipCount;
    this.heavyRipCount = sc.heavyRipCount;

    // Unlock earned title(s) in Title Collection (稱號圖鑑)
    this.saveData.unlockedTitles = Array.isArray(this.saveData.unlockedTitles) ? this.saveData.unlockedTitles : [];
    if (!this.saveData.ritualSeen) {
      this.saveData.ritualSeen = true;
      this.persistSave();
    }
    const bonusTitleIds = [];
    if (sc.falseStartPenalty > 0) {
      if (this.falseStartHitPants) bonusTitleIds.push('pants_accident');
      if (this.falseStartHitSeat) bonusTitleIds.push('seat_painter');
      if (sc.total < 0) bonusTitleIds.push('negative_legend');
    }
    const isNewTitle = Boolean(sc.badgeId && !this.saveData.unlockedTitles.includes(sc.badgeId));
    let anyTitleUnlocked = false;
    for (const tid of [sc.badgeId, ...bonusTitleIds]) {
      if (tid && !this.saveData.unlockedTitles.includes(tid)) {
        this.saveData.unlockedTitles.push(tid);
        anyTitleUnlocked = true;
      }
    }
    if (anyTitleUnlocked) {
      this.persistSave();
      this.updateTitlesProgressUi();
    }

    const passScore = this.getStoryPassScore();
    let storyRunPassed = true;
    let storyChapterPassed = true;

    if (this.mode === 'campaign') {
      const lvl = localizeLevel(CAMPAIGN_LEVELS[this.currentLevelIdx]);
      const prevBest = this.saveData.bestScores[lvl.id] ?? -9999;
      if (sc.total > prevBest) {
        this.saveData.bestScores[lvl.id] = sc.total;
        this.saveData.bestRanks[lvl.id] = sc.rank;
      }
      storyRunPassed = sc.total >= passScore;
      storyChapterPassed = this.isStoryChapterPassed(this.currentLevelIdx);
      if (storyChapterPassed && this.currentLevelIdx + 1 >= this.saveData.unlockedLevel) {
        this.saveData.unlockedLevel = Math.min(CAMPAIGN_LEVELS.length, this.currentLevelIdx + 2);
      }
      // Unlock Legend achievement tr("📖 香港如廁生活大師") once all 10 Story chapters are cleared!
      if (this.getStoryStats().isAllCleared && !this.saveData.unlockedTitles.includes('story_complete')) {
        this.saveData.unlockedTitles.push('story_complete');
        this.updateTitlesProgressUi();
      }
      this.persistSave();
    } else if (this.mode === 'daily') {
      const dateKey = this.dailyChallenge.dateKey;
      this.saveData.dailyScores = this.saveData.dailyScores || {};
      this.saveData.dailyRanks = this.saveData.dailyRanks || {};
      const prevBest = this.saveData.dailyScores[dateKey] ?? -9999;
      if (sc.total > prevBest) {
        this.saveData.dailyScores[dateKey] = sc.total;
        this.saveData.dailyRanks[dateKey] = sc.rank;
      }
      this.persistSave();
    }

    this.dom.resRank.textContent = sc.rank;
    this.dom.resRank.className = `result-rank rank-${sc.rank.replace('+', 'plus')}`;
    this.dom.resTitle.textContent =
      (sc.falseStartPenalty > 0 && sc.total < 0) ? tr('偷步慘案・扣到負分收場！') :
      (sc.falseStartPenalty > 0 && this.falseStartHitPants) ? tr('未除完褲就痾・賴落條褲！') :
      (sc.falseStartPenalty > 0) ? tr('未坐穩就開波・塗晒廁板！') :
      (this.mode === 'campaign' && !storyRunPassed) ? i18nT('res.needB', { score: passScore }) :
      sc.volRatio < 0.05 ? tr('齋坐冇出貨・零分收場！') :
      sc.splashPts < 0 ? tr('水花四濺・倒扣慘敗！') :
      this.finishReason === 'timeout' ? tr('時間到！沖廁結算') :
      sc.volRatio >= 0.95 ? tr('暢通無阻・完美完廁！') : tr('提早沖廁結算');
    this.dom.resBadge.textContent = sc.badge;
    this.dom.resBadge.className = `result-badge tier-${sc.badgeTier || 'style'}`;
    if (this.dom.resBadgeNew) {
      this.dom.resBadgeNew.classList.toggle('hidden', !isNewTitle);
    }
    this.dom.resTotalScore.textContent = `${sc.total}`;
    this.dom.resTotalScore.classList.toggle('negative', sc.total < 0 || sc.rawTotal < 0);
    if (this.dom.resNextRank) {
      this.dom.resNextRank.classList.remove('top-rank', 'locked-warn');
      if (this.mode === 'campaign' && !storyChapterPassed) {
        const gap = Math.max(1, passScore - sc.total);
        this.dom.resNextRank.textContent = i18nT('res.lockNext', { score: passScore, gap });
        this.dom.resNextRank.classList.add('locked-warn');
      } else if (sc.nextRank) {
        const floorNote = sc.total < 0
          ? tr('📉 偷步重罰跌破零分！· ')
          : sc.rawTotal < 0
            ? tr('（總分最低保底 0 分）· ')
            : '';
        this.dom.resNextRank.textContent = i18nT('res.nextGap', { floor: floorNote, rank: sc.nextRank, min: sc.nextRankMin, gap: sc.nextRankGap });
      } else {
        this.dom.resNextRank.textContent = tr('👑 已登頂最高 S+ 級！神級控水大師！');
        this.dom.resNextRank.classList.add('top-rank');
      }
    }

    // Head-to-Head VS Comparison Card (when playing via a shared friend link!)
    this.renderVsComparison(sc);

    const elapsedSecStr = (sc.elapsedCs / 100).toFixed(2);
    const parSecStr = (sc.parCs / 100).toFixed(2);
    if (sc.elapsedCs <= sc.parCs && sc.volRatio >= 0.95) {
      this.dom.resTimeVal.textContent = i18nT('res.timePar', { sec: elapsedSecStr, par: parSecStr });
    } else if (sc.volRatio < 0.95) {
      this.dom.resTimeVal.textContent = i18nT('res.timePartial', { sec: elapsedSecStr });
    } else {
      const overSecStr = ((sc.elapsedCs - sc.parCs) / 100).toFixed(2);
      this.dom.resTimeVal.textContent = i18nT('res.timeOver', { sec: elapsedSecStr, over: overSecStr });
    }
    this.dom.resTimePts.textContent = `+${sc.baseTimePts}`;

    if (this.dom.resSpeedBonusRow && this.dom.resSpeedBonusVal && this.dom.resSpeedBonusPts) {
      if (sc.savedCs > 0) {
        const savedSecStr = (sc.savedCs / 100).toFixed(2);
        const pct = Math.round(sc.cleanSpeedMult * 100);
        const isCanceled = sc.speedBonusPts <= 0 && sc.cleanSpeedMult <= 0;
        if (isCanceled) {
          this.dom.resSpeedBonusVal.textContent = i18nT('res.speedCancel', { sec: savedSecStr, bonus: sc.savedCs });
          this.dom.resSpeedBonusPts.textContent = '+0';
        } else {
          this.dom.resSpeedBonusVal.textContent = this.splashHits === 0
            ? i18nT('res.speedFull', { sec: savedSecStr, cs: sc.savedCs })
            : i18nT('res.speedSplash', { sec: savedSecStr, hits: this.splashHits, pct });
          this.dom.resSpeedBonusPts.textContent = `+${sc.speedBonusPts}`;
        }
        this.dom.resSpeedBonusRow.classList.toggle('canceled', isCanceled);
        this.dom.resSpeedBonusRow.classList.remove('hidden');
      } else {
        this.dom.resSpeedBonusRow.classList.remove('canceled');
        this.dom.resSpeedBonusRow.classList.add('hidden');
      }
    }

    this.dom.resVolVal.textContent = `${Math.round(this.outputGrams)}g / ${this.targetGrams}g (${Math.round(sc.volRatio * 100)}%)`;
    this.dom.resVolPts.textContent = `+${sc.volPts}`;

    // Cleanly separate body splash hits from water surface wave height (never show >96% beside 0 body hits!)
    const safeDisplayHeight = this.splashHits === 0
      ? Math.min(96, this.maxSplashHeightPct)
      : this.maxSplashHeightPct;
    if (sc.volRatio < 0.05) {
      this.dom.resSplashVal.textContent = tr('未有排出量，乾爽分按排出比例計（0 分）');
    } else if (this.splashHits === 0) {
      const waveNote = this.toilet.isDryPit
        ? tr('無水乾坑 · 全程零水花')
        : i18nT('res.waveOnly', { h: safeDisplayHeight });
      this.dom.resSplashVal.textContent = i18nT('res.splashZero', { wave: waveNote });
    } else if (sc.splashPts < 0) {
      this.dom.resSplashVal.textContent = i18nT('res.splashDeduct', { hits: this.splashHits, base: sc.baseDryPts, ded: sc.splashDeduction });
    } else {
      this.dom.resSplashVal.textContent = i18nT('res.splashLostBonus', { hits: this.splashHits, base: sc.baseDryPts, ded: sc.splashDeduction });
    }
    this.dom.resSplashPts.textContent = sc.splashPts < 0 ? `${sc.splashPts}` : `+${sc.splashPts}`;
    this.dom.resSplashPts.classList.toggle('negative', sc.splashPts < 0);
    if (this.dom.resSplashRow) {
      this.dom.resSplashRow.classList.toggle('penalty-row', sc.splashPts < 0);
    }

    if (this.dom.resRipVal && this.dom.resRipPts) {
      if (sc.isDryLandingMode) {
        if (this.dom.resRipTitle) {
          this.dom.resRipTitle.textContent = this.toilet.isDryPit ? tr('🎯 無水乾坑穩陣堆疊') : tr('🎯 德式平台乾淨落地');
        }
        const strainNote = this.overstrainCount > 0 ? i18nT('res.strainNote', { n: this.overstrainCount }) : tr(' · 控力平穩滿分係數');
        this.dom.resRipVal.textContent = i18nT('res.ripDry', { note: strainNote });
      } else {
        if (this.dom.resRipTitle) this.dom.resRipTitle.textContent = tr('🏅 跳水壓水表現');
        if (sc.validRipCount > 0) {
          const heavyTag = sc.heavyRipCount > 0 ? i18nT('res.heavyTag', { n: sc.heavyRipCount }) : '';
          this.dom.resRipVal.textContent =
            i18nT('res.ripValid', { n: sc.validRipCount, heavy: heavyTag, cov: sc.ripCoveragePct, avg: sc.avgDiveScore.toFixed(1) });
        } else if (sc.tinyChoppedRips > 0) {
          this.dom.resRipVal.textContent =
            i18nT('res.ripTiny', { n: sc.tinyChoppedRips });
        } else if (this.diveScores.length > 0) {
          this.dom.resRipVal.textContent =
            i18nT('res.ripGate', { avg: sc.avgDiveScore.toFixed(1) });
        } else {
          this.dom.resRipVal.textContent = tr('尚未記錄入水動作');
        }
      }
      this.dom.resRipPts.textContent = `+${sc.ripPts}`;
    }

    if (sc.perfectDryBonus > 0) {
      if (this.dom.resBonusPts) this.dom.resBonusPts.textContent = `+${sc.perfectDryBonus}`;
      this.dom.resBonusRow.classList.remove('hidden');
    } else {
      this.dom.resBonusRow.classList.add('hidden');
    }

    if (this.dom.resEggRow) {
      if (sc.eggBonusPts > 0) {
        const eggParts = [];
        if (this.enokiDiscovered) eggParts.push(tr('🍄 原條金菇「聽日見」(+88)'));
        if (this.cornDiscovered) eggParts.push(tr('🌽 尋晚粒粒粟米 (+77)'));
        if (this.dragonfruitAnnounced) eggParts.push(tr('🐉 紅肉火龍果紅屎 (+85)'));
        if (this.severeTurbTriggered) eggParts.push(tr('✈️🌩️ 三萬呎劇烈氣流 (+99)'));
        if (this.blackoutTriggered) eggParts.push(tr('🔦 突然停電摸黑頂住 (+78)'));
        if (this.doorOpenState === 'kicked') eggParts.push(tr('🦵 有人開門・神腿頂住 (+92)'));
        else if (this.doorOpenState === 'escaped') eggParts.push(tr('🚪😳 有人誤開門 (+50)'));
        if (this.knockTriggered) eggParts.push(tr('✊ 門外瘋狂敲門催命 (+66)'));
        if (this.quakeTriggered) eggParts.push(tr('🌋 突發地震唔起身 (+99)'));
        if (this.cloggedTriggered && !this.deterministicClog) eggParts.push(tr('🪠 塞廁所・通渠救星 (+95)'));
        if (this.noWaterTriggered) eggParts.push(tr('🚱 停水冇廁所水 (+75)'));
        if (this.phoneState === 'caught') eggParts.push(tr('📱🙌 凌空救機神手 (+88)'));
        else if (this.phoneState === 'floor') eggParts.push(tr('📱😅 電話彈落地下冇濕 (+44)'));
        if (this.roachTriggered) {
          if (this.roachOutcome === 'squashed') eggParts.push(tr('💥🩴 極速拍死小強 KO (+128)'));
          else if (this.roachLostBalance) eggParts.push(tr('😵 拍空小強仲失埋平衡 (+58)'));
          else if (this.roachOutcome === 'missed') eggParts.push(tr('💨 慢咗半拍打唔中小強 (+58)'));
          else eggParts.push(tr('🪳 廁所小強路過打招呼 (+68)'));
        }
        if (this.noPaperTriggered) {
          const how = this.noPaperChoice === 'sock' ? tr('犧牲左腳襪求生') : this.noPaperChoice === 'rescue' ? tr('隔離格拋紙救命') : tr('硬漢硬沖逃生');
          eggParts.push(i18nT('res.eggNoPaper', { how }));
        }
        this.dom.resEggTitle.textContent = tr('✨ 隱藏惡趣味彩蛋！');
        this.dom.resEggVal.textContent = eggParts.join(' · ');
        this.dom.resEggPts.textContent = `+${sc.eggBonusPts}`;
        this.dom.resEggRow.classList.remove('hidden');
      } else {
        this.dom.resEggRow.classList.add('hidden');
      }
    }

    if (this.dom.resFalseStartRow) {
      if (sc.falseStartPenalty > 0) {
        const isSquat = this.toilet?.posture === 'squat';
        const whereText = (this.falseStartHitPants && this.falseStartHitSeat)
          ? (isSquat ? tr('褲＋坑邊全部中招！') : tr('褲＋廁板全部中招！'))
          : this.falseStartHitPants
            ? tr('未除完褲・賴咗落條褲！')
            : (isSquat ? tr('未蹲穩・賴咗落坑邊！') : tr('未坐穩・塗咗落廁板！'));
        this.dom.resFalseStartTitle.textContent = this.falseStartHitPants
          ? tr('👖 偷步搶跑重罰！')
          : tr('🎨 偷步搶跑重罰！');
        this.dom.resFalseStartVal.textContent = i18nT('res.falseStart', { where: whereText });
        this.dom.resFalseStartPts.textContent = `-${sc.falseStartPenalty}`;
        this.dom.resFalseStartRow.classList.remove('hidden');
      } else {
        this.dom.resFalseStartRow.classList.add('hidden');
      }
    }

    if (this.dom.resClogRow) {
      if (sc.clogPenalty > 0) {
        this.dom.resClogVal.textContent = i18nT('res.clogDetail', { n: sc.clogPumpsDone });
        this.dom.resClogPts.textContent = `-${sc.clogPenalty}`;
        this.dom.resClogRow.classList.remove('hidden');
      } else {
        this.dom.resClogRow.classList.add('hidden');
      }
    }

    this.setupCompactScoreRows(sc);

    // Actionable next-run coaching tip tailored to the exact reason points were lost (or mastered!)
    if (this.dom.resNextTip) {
      const safeMaxPct = Math.round(this.getSafeForceMax() * 100);
      let nextTip = '';
      let isGreat = false;
      if (sc.falseStartPenalty > 0) {
        nextTip = tr('💡 下次做法：開場先等剪影除完褲坐穩，見到畫面中央彈出「START!」開始計時先好推滑桿，就唔會賴落褲／廁板！');
      } else if (this.splashHits >= 1 && !this.toilet.isDryPit) {
        nextTip = i18nT('res.nextTipSplash', { max: safeMaxPct });
      } else if (this.overstrainCount >= 1) {
        nextTip = tr('💡 下次做法：留意頂部「腹壓 %」，就快 100% 時記得放鬆右邊力度唞一唞，唔會抽筋斷屎！');
      } else if (sc.volRatio < 0.95) {
        nextTip = tr('💡 下次做法：排清 ≥95% 先撳「完事」，可以拎滿份量分同快過目標加分！');
      } else if (sc.elapsedCs > sc.parCs) {
        nextTip = i18nT('res.nextTipKeep', { max: safeMaxPct, par: this.parTime });
      } else {
        nextTip = tr('🌟 手法完美！已經完全掌握「貼水緩降」零水花秘訣，快啲分享戰績挑機或者試其他馬桶！');
        isGreat = true;
      }
      this.dom.resNextTip.textContent = nextTip;
      this.dom.resNextTip.classList.toggle('tip-great', isGreat);
    }

    if (this.mode === 'campaign' && this.currentLevelIdx + 1 < CAMPAIGN_LEVELS.length) {
      if (storyChapterPassed) {
        this.dom.resNextBtn.classList.remove('hidden');
        this.dom.resNextBtn.textContent = tr('下一關 →');
      } else {
        this.dom.resNextBtn.classList.add('hidden');
      }
    } else if (this.mode === 'daily' || this.mode === 'challenge') {
      this.dom.resNextBtn.classList.remove('hidden');
      this.dom.resNextBtn.textContent = tr('🎲 隨機試一局');
    } else if (this.mode === 'random') {
      this.dom.resNextBtn.classList.remove('hidden');
      this.dom.resNextBtn.textContent = tr('🎲 再抽新一局');
    } else {
      this.dom.resNextBtn.classList.add('hidden');
    }

    if (this.dom.resStoryFinaleBtn) {
      const st = this.getStoryStats();
      const showFinale = this.mode === 'campaign' && (st.isAllCleared || (storyChapterPassed && this.currentLevelIdx + 1 >= CAMPAIGN_LEVELS.length));
      this.dom.resStoryFinaleBtn.textContent = i18nT('res.storyFinale', { n: CAMPAIGN_LEVELS.length });
      this.dom.resStoryFinaleBtn.classList.toggle('hidden', !showFinale);
      if (showFinale) {
        this.dom.resStoryFinaleBtn.textContent = st.isAllCleared
          ? i18nT('res.storyFinaleShare', { clear: i18nT('story.allClear', { total: st.totalChapters }), score: st.totalScore.toLocaleString() })
          : i18nT('res.storyProg', { done: st.completedCount, total: st.totalChapters, score: st.totalScore.toLocaleString() });
      }
    }

    // Build shareable challenge URL + ultra-short 2-line caption + live Scorecard preview PNG!
    this.refreshSharePayload();
    this.hideImageShareAlt('result');
    this.scheduleScorecardShareFilePrep();

    if (this.dom.resShareImgBtn) {
      this.dom.resShareImgBtn.textContent = tr('🖼️ 分享戰績圖');
      this.dom.resShareImgBtn.classList.remove('copied');
    }
    if (this.dom.resShareBtn) {
      this.dom.resShareBtn.textContent = this.mode === 'challenge'
        ? tr('🔗 分享反挑機連結')
        : tr('🔗 分享短連結');
      this.dom.resShareBtn.classList.remove('copied');
    }
    if (this.dom.resCopyLinkBtn) {
      this.dom.resCopyLinkBtn.textContent = tr('📋 複製短連結');
      this.dom.resCopyLinkBtn.classList.remove('copied');
    }
    if (this.dom.resShareStatus) {
      this.dom.resShareStatus.classList.add('hidden');
      this.dom.resShareStatus.textContent = '';
    }

    this.dom.resultModal.classList.remove('hidden');
    this.dom.resultModal.scrollTop = 0;
  }

  renderVsComparison(sc) {
    if (!this.dom.resVsCard) return;
    const ch = this.mode === 'challenge' ? this.incomingChallenge : null;
    if (!ch) {
      this.dom.resVsCard.classList.add('hidden');
      return;
    }

    const diff = sc.total - ch.score;
    this.dom.resVsCard.classList.remove('hidden', 'vs-win', 'vs-tie', 'vs-lose');

    if (diff > 0) {
      this.dom.resVsCard.classList.add('vs-win');
      this.dom.resVsVerdict.textContent = i18nT('res.vsWin', { name: ch.challengerName, diff });
    } else if (diff === 0) {
      this.dom.resVsCard.classList.add('vs-tie');
      this.dom.resVsVerdict.textContent = i18nT('res.vsDraw', { name: ch.challengerName, score: sc.total });
    } else {
      this.dom.resVsCard.classList.add('vs-lose');
      this.dom.resVsVerdict.textContent = i18nT('res.vsLose', { name: ch.challengerName, diff: Math.abs(diff) });
    }

    const myVolPct = Math.round(sc.volRatio * 100);
    const mySplashStr = this.splashHits === 0 ? tr('零水花') : i18nT('meta.splashCount', { n: this.splashHits });
    const myRipStr = this.ripEntryCount > 0 ? (getLocale() === 'en' && this.ripEntryCount === 1 ? i18nT('meta.ripShortOne') : i18nT('meta.ripShort', { n: this.ripEntryCount })) : '';
    this.dom.resVsMyScore.textContent = `${sc.total} (${sc.rank})`;
    this.dom.resVsMyMeta.textContent = `${(sc.elapsedCs / 100).toFixed(2)}s · ${myVolPct}%\n${mySplashStr}${myRipStr}`;

    const oppSplashStr = ch.splashHits === 0 ? tr('零水花') : i18nT('meta.splashCount', { n: ch.splashHits });
    const oppRipStr = ch.ripCount > 0 ? (getLocale() === 'en' && ch.ripCount === 1 ? i18nT('meta.ripShortOne') : i18nT('meta.ripShort', { n: ch.ripCount })) : '';
    this.dom.resVsOppWho.textContent = ch.challengerName;
    this.dom.resVsOppScore.textContent = `${ch.score} (${ch.rank})`;
    this.dom.resVsOppMeta.textContent = `${ch.elapsed.toFixed(2)}s · ${ch.volPct}%\n${oppSplashStr}${oppRipStr}`;
  }

  getShortLinkOrigin() {
    if (window.location.protocol === 'https:' && window.location.hostname.endsWith('workers.dev')) {
      return window.location.origin;
    }
    // GitHub Pages beta cannot serve /c/ or /p/, and production does not have languages yet.
    if (window.location.hostname === 'kingsleykwan.github.io') {
      return `${window.location.origin}${window.location.pathname.replace(/\/(?:c|p)\/[^/]+\/?$/, '/').replace(/\/index\.html$/, '')}`.replace(/\/$/, '');
    }
    return 'https://well-poop.sley.workers.dev';
  }

  sharesStayOnThisSite() {
    return window.location.hostname === 'kingsleykwan.github.io';
  }

  buildQueryChallengeShareUrl(sc) {
    const payload = this.buildChallengePayload(sc);
    const base = this.getShareBaseUrl();
    const params = new URLSearchParams();
    params.set('s', payload.stoolId);
    params.set('t', payload.toiletId);
    params.set('w', payload.waterDepth);
    params.set('g', String(payload.targetGrams));
    params.set('pt', String(payload.parTime));
    params.set('tl', String(payload.timeLimit));
    params.set('sc', String(payload.score));
    params.set('rk', payload.rank || 'B');
    params.set('tm', String(payload.elapsed));
    params.set('vp', String(payload.volPct));
    params.set('sh', String(payload.splashHits));
    params.set('rp', String(payload.ripCount));
    if (payload.badgeId) params.set('bd', payload.badgeId);
    if (payload.challengerName) params.set('by', payload.challengerName);
    if (payload.dateKey) params.set('dk', payload.dateKey);
    return withShareLang(`${base}?${params.toString()}`);
  }

  buildChallengePayload(sc) {
    const playerName = (this.saveData.playerName || '').trim().slice(0, 12);
    return {
      stoolId: this.stool.id,
      toiletId: this.toilet.id,
      waterDepth: this.waterDepth.id,
      targetGrams: Math.round(this.targetGrams),
      parTime: Math.round(this.parTime),
      timeLimit: Math.round(this.timeLimit),
      score: Math.round(sc.total),
      rank: sc.rank,
      elapsed: Number((sc.elapsedCs / 100).toFixed(2)),
      volPct: Math.round(sc.volRatio * 100),
      splashHits: this.splashHits,
      ripCount: this.ripEntryCount,
      badgeId: sc.badgeId || '',
      challengerName: playerName || tr('朋友'),
      dateKey: this.mode === 'daily' && this.dailyChallenge?.dateKey ? this.dailyChallenge.dateKey : '',
    };
  }

  getChallengeShareKey(payload) {
    return `${payload.stoolId}|${payload.toiletId}|${payload.waterDepth}|${payload.score}|${payload.elapsed}|${payload.splashHits}|${payload.ripCount}|${payload.badgeId}|${payload.challengerName}`;
  }

  buildChallengeShareUrl(sc) {
    const payload = this.buildChallengePayload(sc);
    const key = this.getChallengeShareKey(payload);
    if (this.shortShareCache && this.shortShareCache.key === key && this.shortShareCache.url) {
      return this.shortShareCache.url;
    }
    // Instant compact /p/<packed> short URL fallback (works offline & before DB short code returns)
    if (this.sharesStayOnThisSite()) return this.buildQueryChallengeShareUrl(sc);
    const packed = encodeCompactChallenge(payload);
    return withShareLang(`${this.getShortLinkOrigin()}/p/${packed}`);
  }

  exportCanvasOgJpegBase64(canvas) {
    try {
      let dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      let b64 = dataUrl.split(',')[1] || '';
      if (b64.length > 165000) {
        dataUrl = canvas.toDataURL('image/jpeg', 0.70);
        b64 = dataUrl.split(',')[1] || '';
      }
      return b64.length > 100 && b64.length <= 175000 ? b64 : null;
    } catch (_) {
      return null;
    }
  }

  getTriggeredEggChips() {
    const chips = [];
    if (this.enokiDiscovered) chips.push(tr('🍄 金菇'));
    if (this.cornDiscovered) chips.push(tr('🌽 黃金粟米'));
    if (this.dragonfruitAnnounced) chips.push(tr('🐉 紅肉火龍果'));
    if (this.severeTurbTriggered) chips.push(tr('✈️ 飛機氣流'));
    if (this.blackoutTriggered) chips.push(tr('🔦 突發停電'));
    if (this.doorOpenState === 'kicked') chips.push(tr('🦵 伸腳頂門'));
    if (this.knockTriggered) chips.push(tr('✊ 狂敲門'));
    if (this.quakeTriggered) chips.push(tr('🌋 突發地震'));
    if (this.cloggedTriggered) chips.push(tr('🪠 通渠塞廁'));
    if (this.noWaterTriggered) chips.push(tr('🚱 停水危機'));
    if (this.phoneState === 'caught') chips.push(tr('📱 救電話'));
    if (this.roachTriggered) {
      if (this.roachOutcome === 'squashed') chips.push(tr('🩴 拍死小強 KO'));
      else if (this.roachLostBalance) chips.push(tr('😵 拍蟑失平衡'));
      else chips.push(tr('🪳 小強路過'));
    }
    if (this.noPaperTriggered) chips.push(tr('😱 無廁紙'));
    return chips;
  }

  drawScorecardSceneDiorama(ctx, x, y, w, h, rr, drawCentered) {
    const tId = this.toilet.id;
    const sId = this.stool.id;
    const isDryPit = Boolean(this.toilet.isDryPit);
    const isDark = tId === 'marathon';

    ctx.save();
    rr(x, y, w, h, 24);
    ctx.clip();

    // 1. Scene-specific backdrop
    const bgGrad = ctx.createLinearGradient(x, y, x, y + h);
    if (tId === 'marathon') {
      bgGrad.addColorStop(0, '#0F172A');
      bgGrad.addColorStop(1, '#1E293B');
    } else if (tId === 'seaside') {
      bgGrad.addColorStop(0, '#7DD3FC');
      bgGrad.addColorStop(0.55, '#BAE6FD');
      bgGrad.addColorStop(1, '#0284C7');
    } else if (tId === 'airplane') {
      bgGrad.addColorStop(0, '#CBD5E1');
      bgGrad.addColorStop(1, '#94A3B8');
    } else if (tId === 'japanese') {
      bgGrad.addColorStop(0, '#FFF1F2');
      bgGrad.addColorStop(1, '#FCE7F3');
    } else if (tId === 'oldschool') {
      bgGrad.addColorStop(0, '#E6F4EA');
      bgGrad.addColorStop(1, '#D1E7DD');
    } else if (tId === 'american') {
      bgGrad.addColorStop(0, '#E0F2FE');
      bgGrad.addColorStop(1, '#BAE6FD');
    } else if (tId === 'german') {
      bgGrad.addColorStop(0, '#FEF9C3');
      bgGrad.addColorStop(1, '#FDE68A');
    } else if (tId === 'squat') {
      bgGrad.addColorStop(0, '#F5F5F4');
      bgGrad.addColorStop(1, '#E7E5E4');
    } else {
      bgGrad.addColorStop(0, '#FFFBEB');
      bgGrad.addColorStop(1, '#F5EFE6');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(x, y, w, h);

    // Subtle scene props in background
    if (tId === 'marathon') {
      // Night stars & porta-potty slat wall
      ctx.fillStyle = 'rgba(254, 240, 138, 0.78)';
      [[x + 42, y + 32, 2.5], [x + 88, y + 22, 2], [x + w - 48, y + 30, 3], [x + w - 92, y + 48, 1.8]].forEach(([sx, sy, sr]) => {
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = 'rgba(71, 85, 105, 0.45)';
      ctx.fillRect(x, y, 22, h);
      ctx.fillRect(x + w - 22, y, 22, h);
    } else if (tId === 'seaside') {
      // Sun + distant clouds + sea waves
      ctx.fillStyle = '#FDE047';
      ctx.beginPath(); ctx.arc(x + w - 52, y + 44, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(x + 62, y + 40, 14, 0, Math.PI * 2);
      ctx.arc(x + 78, y + 36, 17, 0, Math.PI * 2);
      ctx.arc(x + 96, y + 41, 13, 0, Math.PI * 2);
      ctx.fill();
    } else if (tId === 'airplane') {
      // Oval cabin window with cloud
      rr(x + w - 76, y + 20, 48, 66, 24);
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.beginPath();
      ctx.arc(x + w - 58, y + 58, 9, 0, Math.PI * 2);
      ctx.arc(x + w - 46, y + 56, 11, 0, Math.PI * 2);
      ctx.fill();
    } else if (tId === 'oldschool') {
      // Vintage tile grid
      ctx.strokeStyle = 'rgba(15, 118, 110, 0.14)';
      ctx.lineWidth = 1.2;
      for (let gx = x + 28; gx < x + w; gx += 28) {
        ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke();
      }
      for (let gy = y + 28; gy < y + h; gy += 28) {
        ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke();
      }
    } else if (tId === 'japanese') {
      // Sakura soft circles
      ctx.fillStyle = 'rgba(244, 114, 182, 0.16)';
      ctx.beginPath(); ctx.arc(x + 44, y + 40, 22, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + w - 44, y + 36, 16, 0, Math.PI * 2); ctx.fill();
    }

    // 2. Floor / Ground Base
    const floorY = y + h - 38;
    if (tId !== 'seaside') {
      ctx.fillStyle = isDark ? '#334155' : tId === 'oldschool' ? '#99F6E4' : '#E7DED0';
      ctx.fillRect(x, floorY, w, h - (floorY - y));
      ctx.strokeStyle = isDark ? '#475569' : '#D6C7B2';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, floorY); ctx.lineTo(x + w, floorY); ctx.stroke();
    }

    // 3. Draw Specific Toilet Cutaway Silhouette
    const cx = x + w * 0.50;
    const bowlTopY = (tId === 'squat' || tId === 'marathon' || tId === 'seaside') ? y + h * 0.56 : y + h * 0.44;
    const bowlBottomY = floorY + 12;
    const bowlHalfW = tId === 'american' ? 88 : tId === 'airplane' ? 54 : tId === 'squat' || tId === 'marathon' ? 78 : 72;

    // Water depth ratio inside bowl
    const depthRatio = this.waterDepth.id === 'deep' ? 0.62 : this.waterDepth.id === 'shallow' ? 0.28 : 0.44;
    const waterY = bowlBottomY - (bowlBottomY - bowlTopY) * depthRatio;

    if (tId === 'seaside') {
      // Wooden pier planks + wavy ocean
      ctx.fillStyle = '#92400E';
      ctx.fillRect(x, bowlTopY - 8, cx - 54 - x, 16);
      ctx.fillRect(cx + 54, bowlTopY - 8, x + w - (cx + 54), 16);
      ctx.fillStyle = '#78350F';
      ctx.fillRect(x + 26, bowlTopY + 8, 12, h);
      ctx.fillRect(x + w - 38, bowlTopY + 8, 12, h);

      // Ocean waves
      const waveY = y + h - 58;
      ctx.fillStyle = '#0EA5E9';
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      ctx.lineTo(x, waveY);
      for (let wx = x; wx <= x + w + 20; wx += 28) {
        ctx.quadraticCurveTo(wx + 14, waveY - 12, wx + 28, waveY);
      }
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    } else if (tId === 'squat' || tId === 'marathon') {
      // Recessed squat pit / dry pit
      rr(cx - bowlHalfW - 14, bowlTopY - 6, (bowlHalfW + 14) * 2, 16, 8);
      ctx.fillStyle = isDark ? '#64748B' : '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = isDark ? '#94A3B8' : '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Pit cavity
      ctx.beginPath();
      ctx.moveTo(cx - bowlHalfW + 6, bowlTopY + 8);
      ctx.lineTo(cx - bowlHalfW + 22, bowlBottomY);
      ctx.lineTo(cx + bowlHalfW - 22, bowlBottomY);
      ctx.lineTo(cx + bowlHalfW - 6, bowlTopY + 8);
      ctx.closePath();
      ctx.fillStyle = isDryPit ? '#1C1917' : '#F8FAFC';
      ctx.fill();
      ctx.strokeStyle = isDark ? '#475569' : '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (!isDryPit) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.fillRect(cx - bowlHalfW + 20, waterY, (bowlHalfW - 20) * 2, bowlBottomY - waterY);
      }
    } else {
      // Seated cutaway ceramic bowl (classic / american / german / airplane / japanese / oldschool)
      const rimColor = tId === 'airplane' ? '#CBD5E1' : tId === 'oldschool' ? '#FAF3E0' : '#FFFFFF';
      const strokeCol = tId === 'airplane' ? '#64748B' : '#B8ADA0';

      // Outer bowl pedestal
      ctx.beginPath();
      ctx.moveTo(cx - bowlHalfW - 8, bowlTopY);
      ctx.quadraticCurveTo(cx - bowlHalfW, bowlBottomY + 4, cx - 34, floorY);
      ctx.lineTo(cx + 34, floorY);
      ctx.quadraticCurveTo(cx + bowlHalfW, bowlBottomY + 4, cx + bowlHalfW + 8, bowlTopY);
      ctx.closePath();
      ctx.fillStyle = rimColor;
      ctx.fill();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Inner cutaway cavity
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - bowlHalfW + 10, bowlTopY + 6);
      ctx.quadraticCurveTo(cx - bowlHalfW + 14, bowlBottomY - 6, cx - 22, bowlBottomY - 8);
      ctx.lineTo(cx + 22, bowlBottomY - 8);
      ctx.quadraticCurveTo(cx + bowlHalfW - 14, bowlBottomY - 6, cx + bowlHalfW - 10, bowlTopY + 6);
      ctx.closePath();
      ctx.fillStyle = tId === 'airplane' ? '#E2E8F0' : '#F8FAFC';
      ctx.fill();
      ctx.clip();

      // Water pool inside cavity
      const waterColor = tId === 'airplane'
        ? 'rgba(37, 99, 235, 0.72)'
        : tId === 'american'
          ? 'rgba(14, 165, 233, 0.65)'
          : 'rgba(56, 189, 248, 0.56)';
      const effWaterY = tId === 'german' ? bowlBottomY - 22 : waterY;
      ctx.fillStyle = waterColor;
      ctx.fillRect(cx - bowlHalfW, effWaterY, bowlHalfW * 2, bowlBottomY - effWaterY + 10);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - bowlHalfW, effWaterY);
      ctx.lineTo(cx + bowlHalfW, effWaterY);
      ctx.stroke();

      // German dry inspection shelf!
      if (tId === 'german') {
        ctx.beginPath();
        ctx.moveTo(cx - bowlHalfW + 6, bowlTopY + 34);
        ctx.lineTo(cx + 26, bowlTopY + 48);
        ctx.lineTo(cx + 22, bowlTopY + 62);
        ctx.lineTo(cx - bowlHalfW + 6, bowlTopY + 52);
        ctx.closePath();
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();

      // Seat rim
      rr(cx - bowlHalfW - 12, bowlTopY - 8, (bowlHalfW + 12) * 2, 14, 7);
      ctx.fillStyle = tId === 'japanese' ? '#FFF7ED' : tId === 'airplane' ? '#475569' : '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = tId === 'japanese' ? '#FB923C' : strokeCol;
      ctx.lineWidth = tId === 'japanese' ? 2.5 : 2;
      ctx.stroke();

      // Japanese Washlet iconic control panel + chrome nozzle
      if (tId === 'japanese') {
        rr(cx + bowlHalfW + 6, bowlTopY - 12, 46, 30, 8);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ['#38BDF8', '#F472B6', '#FB923C', '#22C55E'].forEach((dotCol, di) => {
          ctx.fillStyle = dotCol;
          ctx.beginPath();
          ctx.arc(cx + bowlHalfW + 16 + (di % 2) * 16, bowlTopY - 3 + Math.floor(di / 2) * 12, 3.8, 0, Math.PI * 2);
          ctx.fill();
        });
        // Chrome nozzle peeking out
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - bowlHalfW + 12, bowlTopY + 10);
        ctx.lineTo(cx - bowlHalfW + 30, bowlTopY + 18);
        ctx.stroke();
      }

      // Old-school HK Red Plastic Bucket + Blue Ladle!
      if (tId === 'oldschool') {
        const bx = x + 18;
        const by = floorY - 52;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + 54, by);
        ctx.lineTo(bx + 46, floorY);
        ctx.lineTo(bx + 8, floorY);
        ctx.closePath();
        ctx.fillStyle = '#EF4444';
        ctx.fill();
        ctx.strokeStyle = '#B91C1C';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Blue water ladle sticking out
        ctx.strokeStyle = '#0284C7';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(bx + 36, by + 4);
        ctx.lineTo(bx + 52, by - 16);
        ctx.stroke();
      }
    }

    // 4. Draw Glossy 3D Stool Illustration Matching Stool Type!
    const stoolColor = this.stool.color || '#7C4A22';
    const stoolHi = this.stool.highlight || '#B57B45';
    const stBaseY = bowlTopY + 4;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (sId === 'pebbles') {
      // Tumbling glossy cocoa pebbles
      const pebbles = [
        [cx - 14, stBaseY - 34, 11],
        [cx + 12, stBaseY - 18, 12],
        [cx - 8, stBaseY + 2, 11],
        [cx + 16, stBaseY + 18, 10],
        [cx - 18, stBaseY + 24, 9],
      ];
      pebbles.forEach(([px, py, pr]) => {
        ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fillStyle = stoolColor; ctx.fill();
        ctx.strokeStyle = '#3F230D'; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(px - pr * 0.3, py - pr * 0.3, pr * 0.32, 0, Math.PI * 2);
        ctx.fillStyle = stoolHi; ctx.fill();
      });
    } else if (sId === 'softserve') {
      // Plump 3-tier swirled soft-serve cone
      const tiers = [
        [cx, stBaseY + 22, 34, 16],
        [cx, stBaseY + 6, 26, 14],
        [cx, stBaseY - 9, 18, 12],
      ];
      tiers.forEach(([tx, ty, rx, ry]) => {
        ctx.beginPath();
        ctx.ellipse(tx, ty, rx, ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = stoolColor; ctx.fill();
        ctx.strokeStyle = '#5C3A16'; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(tx - rx * 0.28, ty - ry * 0.25, rx * 0.34, ry * 0.28, -0.2, 0, Math.PI * 2);
        ctx.fillStyle = stoolHi; ctx.fill();
      });
      // Cute swirl tip
      ctx.beginPath();
      ctx.moveTo(cx - 8, stBaseY - 16);
      ctx.quadraticCurveTo(cx + 4, stBaseY - 38, cx + 10, stBaseY - 22);
      ctx.quadraticCurveTo(cx + 8, stBaseY - 14, cx - 8, stBaseY - 16);
      ctx.fillStyle = stoolColor; ctx.fill();
      ctx.strokeStyle = '#5C3A16'; ctx.lineWidth = 2; ctx.stroke();
    } else if (sId === 'spicy') {
      // Energetic chili-reddish stream + spicy sparks
      ctx.strokeStyle = '#5C1909';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(cx - 4, stBaseY - 46);
      ctx.quadraticCurveTo(cx + 12, stBaseY - 12, cx - 2, stBaseY + 28);
      ctx.stroke();
      ctx.strokeStyle = stoolColor;
      ctx.lineWidth = 17;
      ctx.stroke();
      ctx.strokeStyle = stoolHi;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx - 7, stBaseY - 42);
      ctx.quadraticCurveTo(cx + 6, stBaseY - 12, cx - 6, stBaseY + 20);
      ctx.stroke();
      // Fiery droplets
      [[cx - 28, stBaseY - 8, 5.5], [cx + 28, stBaseY - 18, 6], [cx + 24, stBaseY + 14, 5], [cx - 24, stBaseY + 18, 4.5]].forEach(([dx, dy, dr]) => {
        ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2);
        ctx.fillStyle = '#EF4444'; ctx.fill();
      });
    } else if (sId === 'python') {
      // Massive coiled mega-python log
      ctx.strokeStyle = '#2E1908';
      ctx.lineWidth = 30;
      ctx.beginPath();
      ctx.moveTo(cx - 10, stBaseY - 54);
      ctx.bezierCurveTo(cx + 34, stBaseY - 26, cx - 34, stBaseY + 6, cx + 12, stBaseY + 34);
      ctx.stroke();
      ctx.strokeStyle = stoolColor;
      ctx.lineWidth = 24;
      ctx.stroke();
      ctx.strokeStyle = stoolHi;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx - 14, stBaseY - 50);
      ctx.bezierCurveTo(cx + 26, stBaseY - 24, cx - 38, stBaseY + 4, cx + 6, stBaseY + 28);
      ctx.stroke();
    } else {
      // Golden Banana: smooth classic curved dive entry log
      ctx.strokeStyle = '#4B2B0F';
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.moveTo(cx - 6, stBaseY - 46);
      ctx.quadraticCurveTo(cx + 14, stBaseY - 8, cx - 2, stBaseY + 30);
      ctx.stroke();
      ctx.strokeStyle = stoolColor;
      ctx.lineWidth = 21;
      ctx.stroke();
      ctx.strokeStyle = stoolHi;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx - 10, stBaseY - 42);
      ctx.quadraticCurveTo(cx + 8, stBaseY - 8, cx - 6, stBaseY + 22);
      ctx.stroke();
    }
    ctx.restore();

    // 5. Splash vs Zero-Splash Visual Flair
    if (this.splashHits === 0) {
      ctx.fillStyle = isDark ? '#FDE047' : '#F59E0B';
      ctx.font = '800 20px sans-serif';
      drawCentered('✦', cx - 54, stBaseY - 28);
      drawCentered('✦', cx + 56, stBaseY - 16);
    } else if (!isDryPit) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
      [[-36, -12, 5], [-48, -26, 4], [38, -14, 5], [50, -28, 3.8]].forEach(([dx, dy, dr]) => {
        ctx.beginPath(); ctx.arc(cx + dx, stBaseY + dy, dr, 0, Math.PI * 2); ctx.fill();
      });
    }

    // 6. Top-left Toilet Emoji + Bottom-right Depth/Grams Mini Pill
    const depthLabel = isDryPit ? tr('無水乾坑') : this.waterDepth.name;
    const tagStr = `${depthLabel} · ${Math.round(this.targetGrams)}g`;
    ctx.font = '800 15px ' + canvasFontStack() + ', -apple-system, sans-serif';
    const tagW = ctx.measureText(tagStr).width + 22;
    rr(x + w - tagW - 12, y + h - 34, tagW, 24, 12);
    ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.78)' : 'rgba(255, 255, 255, 0.88)';
    ctx.fill();
    ctx.fillStyle = isDark ? '#F8FAFC' : '#44403C';
    drawCentered(tagStr, x + w - tagW / 2 - 12, y + h - 22);

    ctx.restore();

    // Outer frame border of diorama
    rr(x, y, w, h, 24);
    ctx.strokeStyle = isDark ? '#334155' : '#E2D6C5';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  buildScorecardCanvas(sc) {
    const W = 1200;
    const H = 630;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const rr = (x, y, w, h, r) => {
      const rad = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    };

    const fitText = (text, maxWidth, startSize, minSize, weight = '700') => {
      let size = startSize;
      while (size > minSize) {
        ctx.font = `${weight} ${size}px ` + canvasFontStack() + `, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        if (ctx.measureText(text).width <= maxWidth) break;
        size -= 1;
      }
      ctx.font = `${weight} ${size}px ` + canvasFontStack() + `, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      let out = text;
      if (ctx.measureText(out).width > maxWidth) {
        while (out.length > 4 && ctx.measureText(`${out}…`).width > maxWidth) {
          out = out.slice(0, -1);
        }
        out = `${out}…`;
      }
      return { text: out, size };
    };

    // Workaround for iOS Safari/WebKit bug where ctx.textAlign='center' shifts text right
    // when a string starts with BMP symbols + U+FE0F (e.g. ⚔️, ⏱️, ✂️, ✨).
    const drawCentered = (text, cx, y) => {
      const prevAlign = ctx.textAlign;
      ctx.textAlign = 'left';
      const w = ctx.measureText(text).width;
      ctx.fillText(text, cx - w / 2, y);
      ctx.textAlign = prevAlign;
    };

    // 1. Scene-tinted warm backdrop
    const backdropThemes = {
      marathon: ['#1E293B', '#0F172A', 'rgba(250, 204, 21, 0.16)', 'rgba(56, 189, 248, 0.12)'],
      seaside: ['#E0F2FE', '#BAE6FD', 'rgba(253, 224, 71, 0.24)', 'rgba(14, 165, 233, 0.20)'],
      airplane: ['#F1F5F9', '#CBD5E1', 'rgba(56, 189, 248, 0.20)', 'rgba(99, 102, 241, 0.14)'],
      japanese: ['#FFF1F2', '#FCE7F3', 'rgba(251, 146, 60, 0.18)', 'rgba(244, 114, 182, 0.16)'],
      oldschool: ['#ECFDF5', '#D1FAE5', 'rgba(239, 68, 68, 0.16)', 'rgba(16, 185, 129, 0.16)'],
      american: ['#F0F9FF', '#E0F2FE', 'rgba(14, 165, 233, 0.22)', 'rgba(245, 158, 11, 0.14)'],
    };
    const [bg1, bg2, glow1, glow2] = backdropThemes[this.toilet.id] || [
      '#FBF7F0', '#EFE5D7', 'rgba(245, 158, 11, 0.22)', 'rgba(14, 165, 233, 0.14)',
    ];
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, bg1);
    bgGrad.addColorStop(1, bg2);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const g1 = ctx.createRadialGradient(W - 90, 70, 10, W - 90, 70, 280);
    g1.addColorStop(0, glow1);
    g1.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(110, H - 60, 10, 110, H - 60, 260);
    g2.addColorStop(0, glow2);
    g2.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    // 2. Main card surface
    ctx.save();
    ctx.shadowColor = 'rgba(28, 25, 23, 0.15)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 10;
    rr(34, 26, W - 68, H - 52, 30);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();

    rr(34, 26, W - 68, H - 52, 30);
    ctx.strokeStyle = '#E6DACB';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // 3. Top Header Row
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = '800 30px ' + canvasFontStack() + ', -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = '#292524';
    ctx.fillText(tr('🚽 順暢大師 Well Poop'), 68, 74);

    const modeTag = this.mode === 'daily'
      ? i18nT('mode.dailyShort', { date: this.dailyChallenge.dateKey })
      : this.mode === 'challenge'
        ? tr('⚔️ 同場挑機賽')
        : this.mode === 'random'
          ? tr('🎲 即場隨機')
          : this.mode === 'campaign'
            ? `🎯 ${CAMPAIGN_LEVELS[this.currentLevelIdx].title}`
            : tr('🧪 自由配搭');
    const modeFit = fitText(modeTag, 400, 21, 16, '800');
    const modeW = Math.min(440, ctx.measureText(modeFit.text).width + 42);
    rr(W - 68 - modeW, 51, modeW, 46, 23);
    ctx.fillStyle = '#FEF3C7';
    ctx.fill();
    ctx.strokeStyle = '#FCD34D';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#92400E';
    drawCentered(modeFit.text, W - 68 - modeW / 2, 74);

    // Header divider
    ctx.beginPath();
    ctx.moveTo(68, 112);
    ctx.lineTo(W - 68, 112);
    ctx.strokeStyle = '#F2EAE0';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 4. Hero Rank Box + Giant Score + Title Pill (Left & Center) + Scene Diorama (Right!)
    const rankPalette = {
      'S+': ['#F59E0B', '#EA580C'],
      S: ['#F59E0B', '#D97706'],
      A: ['#10B981', '#059669'],
      B: ['#3B82F6', '#2563EB'],
      C: ['#EAB308', '#CA8A04'],
      D: ['#F97316', '#C2410C'],
      F: ['#EF4444', '#B91C1C'],
    };
    const [rCol1, rCol2] = rankPalette[sc.rank] || ['#78716C', '#57534E'];
    const rankGrad = ctx.createLinearGradient(68, 134, 220, 286);
    rankGrad.addColorStop(0, rCol1);
    rankGrad.addColorStop(1, rCol2);
    ctx.save();
    ctx.shadowColor = 'rgba(234, 88, 12, 0.24)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    rr(68, 134, 152, 152, 28);
    ctx.fillStyle = rankGrad;
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${sc.rank.length > 1 ? 66 : 78}px ` + canvasFontStack() + `, -apple-system, sans-serif`;
    drawCentered(sc.rank, 144, 198);
    ctx.font = '700 19px ' + canvasFontStack() + ', -apple-system, sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    drawCentered(tr('綜 合 評 級'), 144, 258);

    // Center Score Column (x = 244 .. 756)
    const heroX = 244;
    const centerRightX = 756;
    const playerName = (this.saveData.playerName || '').trim() || tr('順暢挑戰者');
    const hasVs = this.mode === 'challenge' && Boolean(this.incomingChallenge);

    ctx.textAlign = 'left';
    const nameFit = fitText(`👤 ${playerName}`, hasVs ? 255 : 500, 27, 20, '800');
    ctx.fillStyle = '#57534E';
    ctx.fillText(nameFit.text, heroX, 156);

    if (hasVs) {
      const diff = sc.total - this.incomingChallenge.score;
      const vsLabel = diff > 0
        ? i18nT('vs.winShort', { name: this.incomingChallenge.challengerName, diff })
        : diff === 0
          ? i18nT('vs.drawShort', { name: this.incomingChallenge.challengerName })
          : i18nT('vs.oppScore', { score: this.incomingChallenge.score });
      const vsFit = fitText(vsLabel, 224, 18, 14, '700');
      const vsW = ctx.measureText(vsFit.text).width + 26;
      rr(centerRightX - vsW, 138, vsW, 36, 18);
      ctx.fillStyle = diff > 0 ? '#DCFCE7' : diff === 0 ? '#FEF3C7' : '#FEE2E2';
      ctx.fill();
      ctx.fillStyle = diff > 0 ? '#166534' : diff === 0 ? '#92400E' : '#991B1B';
      drawCentered(vsFit.text, centerRightX - vsW / 2, 156);
      ctx.textAlign = 'left';
    }

    // Giant Score (extra large for instant readability on WhatsApp/iMessage previews!)
    ctx.font = '900 84px ' + canvasFontStack() + ', -apple-system, sans-serif';
    ctx.fillStyle = sc.total < 0 ? '#DC2626' : '#1C1917';
    const scoreStr = String(Math.round(sc.total));
    ctx.fillText(scoreStr, heroX, 220);
    const scoreW = ctx.measureText(scoreStr).width;
    ctx.font = '800 32px ' + canvasFontStack() + ', -apple-system, sans-serif';
    ctx.fillStyle = '#78716C';
    ctx.fillText(tr(' 分'), heroX + scoreW + 4, 232);

    // Earned Title Pill
    const badgeFit = fitText(sc.badge || tr('🏅 順暢高手'), 475, 22, 16, '800');
    const badgeW = Math.min(510, ctx.measureText(badgeFit.text).width + 36);
    rr(heroX, 260, badgeW, 38, 19);
    ctx.fillStyle = '#FFF7ED';
    ctx.fill();
    ctx.strokeStyle = '#FDBA74';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#C2410C';
    ctx.fillText(badgeFit.text, heroX + 18, 279);

    // 5. Scene Strip (under Rank Box + Title Pill, x = 68 .. 756)
    const sceneText = `📍 ${this.stool.emoji} ${this.stool.name} × ${this.toilet.emoji} ${this.toilet.name}`;
    rr(68, 310, centerRightX - 68, 56, 16);
    ctx.fillStyle = '#F7F3EC';
    ctx.fill();
    ctx.strokeStyle = '#E6DDD0';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    const sceneFit = fitText(sceneText, centerRightX - 104, 24, 17, '800');
    ctx.fillStyle = '#292524';
    ctx.textAlign = 'left';
    ctx.fillText(sceneFit.text, 88, 338);

    // 5b. Custom Scene + Stool Mini-Diorama (Right side, x = 776 .. 1132, y = 132 .. 366)
    this.drawScorecardSceneDiorama(ctx, 776, 132, W - 68 - 776, 234, rr, drawCentered);

    // 6. Four Crisp Stat Pills
    const stats = [
      {
        label: tr('⏱️ 用時'),
        val: `${(sc.elapsedCs / 100).toFixed(2)}s`,
        bg: '#F8FAFC',
        border: '#CBD5E1',
        valCol: '#0F172A',
      },
      {
        label: tr('💩 排量'),
        val: `${Math.round(sc.volRatio * 100)}%`,
        bg: '#F8FAFC',
        border: '#CBD5E1',
        valCol: '#0F172A',
      },
      {
        label: this.splashHits === 0 ? tr('💧 乾爽度') : tr('💦 水花'),
        val: this.splashHits === 0 ? tr('零水花！') : i18nT('meta.splashHitsVal', { n: this.splashHits }),
        bg: this.splashHits === 0 ? '#ECFDF5' : '#FEF2F2',
        border: this.splashHits === 0 ? '#6EE7B7' : '#FCA5A5',
        valCol: this.splashHits === 0 ? '#047857' : '#B91C1C',
      },
      {
        label: tr('🏅 壓水入水'),
        val: i18nT('meta.times', { n: this.ripEntryCount }),
        bg: this.ripEntryCount > 0 ? '#FFFBEB' : '#F8FAFC',
        border: this.ripEntryCount > 0 ? '#FCD34D' : '#CBD5E1',
        valCol: this.ripEntryCount > 0 ? '#B45309' : '#475569',
      },
    ];
    const statGap = 16;
    const statW = (W - 136 - statGap * 3) / 4;
    const statY = 384;
    const statH = 90;
    stats.forEach((st, idx) => {
      const sx = 68 + idx * (statW + statGap);
      rr(sx, statY, statW, statH, 16);
      ctx.fillStyle = st.bg;
      ctx.fill();
      ctx.strokeStyle = st.border;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.font = '700 18px ' + canvasFontStack() + ', -apple-system, sans-serif';
      ctx.fillStyle = '#64748B';
      drawCentered(st.label, sx + statW / 2, statY + 26);

      const vFit = fitText(st.val, statW - 20, 30, 20, '900');
      ctx.fillStyle = st.valCol;
      drawCentered(vFit.text, sx + statW / 2, statY + 62);
    });

    // 7. Optional Easter Eggs + Footer Call-to-Action
    const eggChips = this.getTriggeredEggChips();
    if (eggChips.length > 0) {
      const eggLine = i18nT('meta.eggLine', { eggs: eggChips.join(' · ') });
      rr(68, 490, W - 136, 38, 12);
      ctx.fillStyle = '#FEFCE8';
      ctx.fill();
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      const eggFit = fitText(eggLine, W - 172, 19, 14, '700');
      ctx.textAlign = 'left';
      ctx.fillStyle = '#854D0E';
      ctx.fillText(eggFit.text, 86, 509);

      ctx.font = '800 22px ' + canvasFontStack() + ', -apple-system, sans-serif';
      ctx.fillStyle = '#0F766E';
      ctx.fillText(tr('⚔️ 撳入連結用同一場景同我挑機！'), 68, 560);

      ctx.textAlign = 'right';
      ctx.font = '600 19px ' + canvasFontStack() + ', -apple-system, sans-serif';
      ctx.fillStyle = '#78716C';
      ctx.fillText(this.getDisplayHostLabel(), W - 68, 560);
    } else {
      ctx.textAlign = 'left';
      ctx.font = '800 25px ' + canvasFontStack() + ', -apple-system, sans-serif';
      ctx.fillStyle = '#0F766E';
      ctx.fillText(tr('⚔️ 撳入連結用同一場景同我挑機！'), 68, 536);

      ctx.textAlign = 'right';
      ctx.font = '600 20px ' + canvasFontStack() + ', -apple-system, sans-serif';
      ctx.fillStyle = '#78716C';
      ctx.fillText(this.getDisplayHostLabel(), W - 68, 536);
    }

    return canvas;
  }

  // Compact score rows: one short line each (icon + key value), tap to expand
  // the full title + explanation. Full text stays in the row-sub detail.
  setupCompactScoreRows(sc) {
    const elapsedSecStr = (sc.elapsedCs / 100).toFixed(2);
    const savedSecStr = (Math.max(0, sc.savedCs) / 100).toFixed(2);
    const setCompact = (rowEl, compact, full) => {
      if (!rowEl) return;
      const titleEl = rowEl.querySelector('.row-title');
      if (!titleEl) return;
      titleEl.dataset.full = full;
      titleEl.dataset.compact = compact;
      rowEl.classList.remove('expanded');
      titleEl.innerHTML = '';
      titleEl.appendChild(document.createTextNode(compact));
      const chev = document.createElement('span');
      chev.className = 'row-chev';
      chev.textContent = '▸';
      titleEl.appendChild(chev);
    };
    const rowOf = (el) => (el ? el.closest('.score-row') : null);
    const titleText = (el) => (el ? el.textContent.trim() : '');
    setCompact(rowOf(this.dom.resTimeVal), i18nT('res.compact.time', { sec: elapsedSecStr }), i18nT('res.row.time'));
    setCompact(this.dom.resSpeedBonusRow, i18nT('res.compact.speed', { sec: savedSecStr }), i18nT('res.row.speed'));
    setCompact(rowOf(this.dom.resVolVal), i18nT('res.compact.vol', { g: Math.round(this.outputGrams), pct: Math.round(sc.volRatio * 100) }), i18nT('res.row.vol'));
    setCompact(this.dom.resSplashRow, this.splashHits === 0 ? i18nT('res.compact.splashZero') : i18nT('res.compact.splashHit', { n: this.splashHits }), i18nT('res.row.splash'));
    setCompact(this.dom.resRipRow, sc.isDryLandingMode ? i18nT('res.compact.dry') : i18nT('res.compact.rip', { avg: sc.avgDiveScore.toFixed(1) }), titleText(this.dom.resRipTitle) || i18nT('res.row.rip'));
    setCompact(this.dom.resBonusRow, i18nT('res.compact.bonus'), i18nT('res.row.bonus'));
    setCompact(this.dom.resEggRow, i18nT('res.compact.egg'), titleText(this.dom.resEggTitle) || i18nT('res.row.egg'));
    setCompact(this.dom.resFalseStartRow, i18nT('res.compact.false'), titleText(this.dom.resFalseStartTitle) || i18nT('res.row.falseAlt'));
    setCompact(this.dom.resClogRow, i18nT('res.compact.clog', { n: sc.clogPumpsDone }), i18nT('res.row.clogTitle'));
  }

  renderScorecardImagePreview() {
    const sc = this.lastScoreResult;
    if (!sc || !this.dom.resShareCardImg) return null;
    try {
      const canvas = this.buildScorecardCanvas(sc);
      this.dom.resShareCardImg.src = canvas.toDataURL('image/png');
      return canvas;
    } catch (_) {
      return null;
    }
  }

  updateChallengeShareCaption(sc) {
    const who = (this.saveData.playerName || '').trim() || i18nT('share.me');
    const line = i18nT('share.challengeLine', { who, score: sc.total, rank: sc.rank });
    this.lastResultSummary = `${line}\n${this.lastShareUrl}`;
    if (this.dom.resSharePreview) {
      this.dom.resSharePreview.textContent = `${line}\n${this.lastShareUrl}`;
    }
  }

  // Short links are published lazily, only when the player actually taps
  // share/copy (Kwan, 2026-12-11): auto-publishing on every results screen
  // stored a ~150KB OG image per finished round and would fill the free
  // database within days. Until then the offline /p/ link is used.
  async ensureChallengeShortLink() {
    const sc = this.lastScoreResult;
    if (!sc) return this.lastShareUrl;
    const payload = this.buildChallengePayload(sc);
    const key = this.getChallengeShareKey(payload);
    if (this.shortShareCache && this.shortShareCache.key === key && this.shortShareCache.url) {
      this.lastShareUrl = withShareLang(this.shortShareCache.url);
      this.updateChallengeShareCaption(sc);
      return this.lastShareUrl;
    }
    if (this._shortLinkPromise && this._shortLinkPromise.key === key) {
      return this._shortLinkPromise.promise;
    }
    const promise = (async () => {
      try {
        const canvas = this.renderScorecardImagePreview();
        const ogImageB64 = canvas ? this.exportCanvasOgJpegBase64(canvas) : null;
        if (this.sharesStayOnThisSite()) {
          const localUrl = this.buildQueryChallengeShareUrl(sc);
          this.lastShareUrl = localUrl;
          if (this.dom.resCopyLinkBtn) this.dom.resCopyLinkBtn.dataset.shareUrl = localUrl;
          this.updateChallengeShareCaption(sc);
          return localUrl;
        }
        const res = await publishShortShare({ kind: 'challenge', payload, ogImageB64 });
        if (res && res.code) {
          const shortUrl = withShareLang(`${this.getShortLinkOrigin()}/c/${res.code}`);
          this.shortShareCache = { key, code: res.code, url: shortUrl, hasImage: res.hasImage };
          // Ensure user hasn't started another round or changed name while uploading
          if (this.lastScoreResult && this.getChallengeShareKey(this.buildChallengePayload(this.lastScoreResult)) === key) {
            this.lastShareUrl = shortUrl;
            if (this.dom.resCopyLinkBtn) this.dom.resCopyLinkBtn.dataset.shareUrl = shortUrl;
            this.updateChallengeShareCaption(this.lastScoreResult);
          }
          return shortUrl;
        }
      } catch (_) {}
      return this.lastShareUrl; // offline /p/ fallback still works
    })();
    this._shortLinkPromise = { key, promise };
    return promise;
  }

  trackShareClick() {
    try {
      if (window.__wpStats && typeof window.__wpStats.track === 'function') {
        window.__wpStats.track('share_click', { mode: this.mode || null });
      }
    } catch (_) {}
  }

  refreshSharePayload() {
    const sc = this.lastScoreResult;
    if (!sc) return;

    const payload = this.buildChallengePayload(sc);
    const key = this.getChallengeShareKey(payload);
    const hasShortOg = Boolean(
      this.shortShareCache && this.shortShareCache.key === key && this.shortShareCache.hasImage
    );

    this.lastShareUrl = withShareLang(this.buildChallengeShareUrl(sc));
    if (this.dom.resCopyLinkBtn) {
      this.dom.resCopyLinkBtn.dataset.shareUrl = this.lastShareUrl;
    }

    this.updateChallengeShareCaption(sc, hasShortOg);

    // Live-render the rich 1200x630 Scene+Stool Scorecard preview image
    const canvas = this.renderScorecardImagePreview();

    // Short link is published lazily on share/copy tap (see
    // ensureChallengeShortLink) to avoid storing an OG image per round.
  }


  // ---- Direct image sharing (no automatic download) ----
  // navigator.share() needs the click's transient user activation. The old flow
  // awaited the short-link publish (network) and canvas.toBlob() before calling
  // share(), so a slow network could expire the activation; share() then threw
  // NotAllowedError and the code silently downloaded the PNG instead.
  // Now the PNG File is prepared ahead of the tap and share() is called
  // synchronously inside the click handler.

  canShareImageFiles() {
    try {
      if (typeof navigator.share !== 'function') return false;
      if (typeof navigator.canShare !== 'function') return false; // no way to know files are accepted
      if (!this._shareProbeFile) {
        this._shareProbeFile = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], 'well-poop.png', { type: 'image/png' });
      }
      return Boolean(navigator.canShare({ files: [this._shareProbeFile] }));
    } catch (_) {
      return false;
    }
  }

  canCopyImageToClipboard() {
    try {
      return Boolean(
        navigator.clipboard && typeof navigator.clipboard.write === 'function' &&
        typeof window.ClipboardItem === 'function' && window.isSecureContext !== false
      );
    } catch (_) {
      return false;
    }
  }

  canvasToPngFileSync(canvas, fileName) {
    // Synchronous so it can run inside the click handler without losing activation.
    const dataUrl = canvas.toDataURL('image/png');
    const b64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new File([bytes], fileName, { type: 'image/png' });
  }

  prepareScorecardShareFile() {
    const sc = this.lastScoreResult;
    if (!sc) return null;
    let key;
    try { key = this.getChallengeShareKey(this.buildChallengePayload(sc)) + '|' + getLocale(); } catch (_) { key = null; }
    if (this._scorecardShareFile && key && this._scorecardShareFileKey === key) return this._scorecardShareFile;
    try {
      const canvas = this.buildScorecardCanvas(sc);
      const fileName = `well-poop-${Math.round(sc.total)}pts.png`;
      const file = this.canvasToPngFileSync(canvas, fileName);
      this._scorecardShareFile = file;
      this._scorecardShareFileKey = key;
      return file;
    } catch (_) {
      return null;
    }
  }

  scheduleScorecardShareFilePrep() {
    // Prepare shortly after the results screen paints, off the click path.
    clearTimeout(this._scorecardPrepTimer);
    this._scorecardPrepTimer = setTimeout(() => {
      try { this.prepareScorecardShareFile(); } catch (_) {}
    }, 60);
  }

  universalShareFileName(payload) {
    return payload.type === 'story'
      ? 'well-poop-story-total.png'
      : payload.type === 'collection'
        ? 'well-poop-collection.png'
        : `well-poop-title-${payload.titleObj?.id || 'badge'}.png`;
  }

  prepareUniversalShareFile() {
    const payload = this.universalSharePayload;
    if (!payload) return null;
    let key;
    try { key = this.buildUniversalShareRecord(payload).key + '|' + getLocale() + '|' + (this.saveData.playerName || ''); } catch (_) { key = null; }
    if (this._uShareFile && key && this._uShareFileKey === key) return this._uShareFile;
    try {
      const canvas = this.buildUniversalCardCanvas(payload);
      const file = this.canvasToPngFileSync(canvas, this.universalShareFileName(payload));
      this._uShareFile = file;
      this._uShareFileKey = key;
      return file;
    } catch (_) {
      return null;
    }
  }

  hideImageShareAlt(kind) {
    const el = document.getElementById(kind === 'universal' ? 'u-share-alt' : 'res-share-alt');
    if (el) { el.classList.add('hidden'); el.textContent = ''; }
  }

  // Shown only when this browser cannot hand the image file to the system share sheet
  // (or the share sheet refused). Never downloads by itself.
  showImageShareAlt(kind, opts = {}) {
    const el = document.getElementById(kind === 'universal' ? 'u-share-alt' : 'res-share-alt');
    if (!el) return;
    const isU = kind === 'universal';
    const file = opts.file || null;
    const text = opts.text || '';
    const canCopyImg = Boolean(file) && this.canCopyImageToClipboard();
    const canLinkShare = typeof navigator.share === 'function';
    const coarse = (() => { try { return window.matchMedia('(pointer: coarse)').matches; } catch (_) { return false; } })();

    el.textContent = '';
    const lines = [];
    if (opts.reason === 'failed') {
      lines.push(tr('分享選單未能開啟。'));
    }
    lines.push(tr('呢個瀏覽器未能直接將圖片交俾其他 App（例如 Instagram、Facebook、Threads）。'));
    if (canCopyImg) {
      lines.push(tr('可以先「複製圖片」，再貼去支援貼上圖片嘅地方。'));
    }
    lines.push(coarse
      ? tr('或者長按上面張預覽圖，揀「分享」或「儲存影像」。')
      : tr('或者喺上面張預覽圖撳右鍵，揀「複製圖片」，再貼去想分享嘅地方。'));
    lines.push(isU
      ? tr('亦可以用「分享連結」：對方打開連結時會見到預覽圖，但收到嘅係連結，唔係圖片檔案。')
      : tr('亦可以用下面「分享連結」：對方打開連結時會見到戰績圖預覽，但收到嘅係連結，唔係圖片檔案。'));
    for (const line of lines) {
      const p = document.createElement('p');
      p.className = 'share-alt-text';
      p.textContent = line;
      el.appendChild(p);
    }

    const actions = document.createElement('div');
    actions.className = 'share-alt-actions';
    const mkBtn = (label, cls, onClick) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'share-alt-btn' + (cls ? ' ' + cls : '');
      b.textContent = label;
      b.addEventListener('click', onClick);
      actions.appendChild(b);
      return b;
    };
    const status = (msg) => (isU ? this.showUniversalShareStatus(msg) : this.showShareStatus(msg));

    if (canCopyImg) {
      mkBtn(tr('📋 複製圖片'), 'share-alt-primary', async () => {
        try {
          // Pass a Promise so Safari keeps the write inside this click.
          const blobPromise = Promise.resolve(file);
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })]);
          status(tr('✅ 已複製圖片！可以貼去支援貼上圖片嘅地方'));
        } catch (_) {
          status(coarse
            ? tr('複製圖片失敗，請長按上面張預覽圖分享或儲存')
            : tr('複製圖片失敗，請喺上面張預覽圖撳右鍵複製圖片'));
        }
      });
    }
    if (canLinkShare && text) {
      mkBtn(tr('🔗 分享連結'), '', async () => {
        // Share straight away (keeps the click activation); publish short link in background.
        try {
          Promise.resolve(isU ? this.ensureUniversalShortLink() : this.ensureChallengeShortLink()).catch(() => {});
        } catch (_) {}
        const fresh = isU ? (this.universalShareText || text) : (this.lastResultSummary || text);
        try {
          await navigator.share({ text: fresh });
          status(tr('✅ 已開啟分享（連結）！'));
        } catch (err) {
          if (err && err.name === 'AbortError') return;
          const copied = await this.copyTextToClipboard(fresh);
          status(copied ? tr('✅ 已複製連結！') : tr('複製失敗，請長按連結手動複製'));
        }
      });
    } else if (text) {
      mkBtn(tr('🔗 複製連結'), '', async () => {
        try {
          if (isU) await this.ensureUniversalShortLink(); else await this.ensureChallengeShortLink();
        } catch (_) {}
        const fresh = isU ? (this.universalShareText || text) : (this.lastResultSummary || text);
        const copied = await this.copyTextToClipboard(fresh);
        status(copied ? tr('✅ 已複製連結！') : tr('複製失敗，請長按連結手動複製'));
      });
    }
    if (file) {
      mkBtn(tr('⬇️ 儲存圖片（可選）'), 'share-alt-minor', () => {
        try {
          const url = URL.createObjectURL(file);
          const a = document.createElement('a');
          a.href = url;
          a.download = file.name || 'well-poop.png';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          status(tr('✅ 已儲存圖片（PNG）'));
        } catch (_) {}
      });
    }
    el.appendChild(actions);
    el.classList.remove('hidden');
    try { el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (_) {}
  }

  // Try the system share sheet with the image file, synchronously from the click.
  // Returns 'started' with a promise, or 'unavailable'.
  startImageFileShare(file, title, text) {
    if (!file || !this.canShareImageFiles()) return null;
    const attempts = [];
    let withText = false;
    try { withText = Boolean(text) && navigator.canShare({ files: [file], text }); } catch (_) { withText = false; }
    if (withText) attempts.push({ files: [file], title, text });
    attempts.push({ files: [file], title });
    attempts.push({ files: [file] });
    let first = null;
    try {
      first = navigator.share(attempts[0]);
    } catch (err) {
      first = Promise.reject(err);
    }
    return { promise: first, withText };
  }
  shareScorecardImage() {
    this.refreshSharePayload();
    const sc = this.lastScoreResult;
    if (!sc) return;
    this.trackShareClick();
    this.hideImageShareAlt('result');

    let file = null;
    try { file = this.prepareScorecardShareFile(); } catch (_) { file = null; }
    if (!file) {
      this.showShareStatus(tr('未能產生戰績圖，請試用下方短連結分享'));
      return;
    }

    // Publish the short link in the background (lazy publish stays the same);
    // never await it before navigator.share().
    const publish = () => { try { Promise.resolve(this.ensureChallengeShortLink()).catch(() => {}); } catch (_) {} };

    const started = this.startImageFileShare(
      file,
      i18nT('share.cardTitle', { score: sc.total, rank: sc.rank }),
      this.lastResultSummary
    );
    if (!started) {
      publish();
      this.showImageShareAlt('result', { file, text: this.lastResultSummary });
      return;
    }
    publish();
    started.promise.then(() => {
      this.showShareStatus(started.withText
        ? tr('✅ 已分享戰績圖＋短連結！')
        : tr('✅ 已分享戰績圖！'));
      if (!started.withText && this.lastResultSummary) {
        this.copyTextToClipboard(this.lastResultSummary).then((copied) => {
          if (copied) this.showShareStatus(tr('✅ 已分享戰績圖！（短連結亦已複製，可直接貼上）'));
        });
      }
    }).catch((err) => {
      if (err && err.name === 'AbortError') return; // user closed the share sheet
      // Do not silently download: offer direct alternatives instead.
      this.showImageShareAlt('result', { file, text: this.lastResultSummary, reason: 'failed' });
    });
  }

  async copyTextToClipboard(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}

    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  showShareStatus(msg) {
    if (!this.dom.resShareStatus) return;
    this.dom.resShareStatus.textContent = msg;
    this.dom.resShareStatus.classList.remove('hidden');
  }

  async shareChallengeLink() {
    this.refreshSharePayload();
    const sc = this.lastScoreResult;
    if (!this.lastShareUrl || !this.lastResultSummary || !sc) return;
    this.trackShareClick();
    this.showShareStatus(tr('⏳ 生成緊短連結…'));
    await this.ensureChallengeShortLink();

    // Put the URL INSIDE `text` (without passing a separate `url` field) so iOS Safari/Chrome
    // never drops the short Name + Score + Scene line!
    if (navigator.share) {
      try {
        await navigator.share({
          title: i18nT('share.cardTitleScene', { score: sc.total, rank: sc.rank, stool: this.stool.name, toilet: this.toilet.name }),
          text: this.lastResultSummary,
        });
        this.showShareStatus(tr('✅ 已開啟分享（文字＋同場挑機連結）！'));
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    // Desktop / non-WebShare fallback: copy short 2-line message + link
    const copied = await this.copyTextToClipboard(this.lastResultSummary);
    if (copied) {
      this.dom.resShareBtn.textContent = tr('✅ 已複製連結！');
      this.dom.resShareBtn.classList.add('copied');
      this.showShareStatus(tr('✅ 已複製簡短戰績同連結！直接貼俾朋友即可同場對決'));
    } else {
      this.showShareStatus(tr('請複製網址列或用上方「戰績圖」分享俾朋友'));
    }
  }

  async copyChallengeLinkOnly() {
    this.refreshSharePayload();
    if (!this.lastResultSummary) return;
    this.trackShareClick();
    this.showShareStatus(tr('⏳ 生成緊短連結…'));
    await this.ensureChallengeShortLink();
    const copied = await this.copyTextToClipboard(this.lastResultSummary);
    if (copied) {
      this.dom.resCopyLinkBtn.textContent = tr('✅ 已複製！');
      this.dom.resCopyLinkBtn.classList.add('copied');
      this.showShareStatus(tr('✅ 已複製簡短分數、場景同連結！直接貼去 WhatsApp／Signal 即可'));
    } else {
      this.showShareStatus(tr('複製失敗，請長按連結手動複製'));
    }
  }

  // ---- Universal Share Card Engine (Story Total Score / Whole Collection / Individual Achievement) ----
  getShareBaseUrl() {
    const isWeb = window.location.protocol === 'http:' || window.location.protocol === 'https:';
    if (!isWeb) return 'https://well-poop.sley.workers.dev/';
    const cleanPath = (window.location.pathname || '/').replace(/\/(?:c|p)\/[^/]+\/?$/, '/');
    return `${window.location.origin}${cleanPath}`;
  }

  getDisplayHostLabel() {
    const isWeb = window.location.protocol === 'http:' || window.location.protocol === 'https:';
    if (!isWeb) return 'well-poop.sley.workers.dev';
    const cleanPath = (window.location.pathname || '/')
      .replace(/\/(?:c|p)\/[^/]+\/?$/, '')
      .replace(/\/index\.html$/, '')
      .replace(/\/$/, '');
    return `${window.location.host}${cleanPath}`;
  }

  openUniversalShare(payload) {
    if (!this.dom.uShareModal) return;
    this.universalSharePayload = payload;

    if (this.dom.uShareNameInput) {
      this.dom.uShareNameInput.value = this.saveData.playerName || '';
    }
    if (this.dom.uShareStatus) {
      this.dom.uShareStatus.classList.add('hidden');
      this.dom.uShareStatus.textContent = '';
    }
    if (this.dom.uShareImgBtn) {
      this.dom.uShareImgBtn.textContent = tr('🖼️ 分享預覽圖');
      this.dom.uShareImgBtn.classList.remove('copied');
    }
    if (this.dom.uShareTextBtn) {
      this.dom.uShareTextBtn.textContent = tr('🔗 分享短文字');
      this.dom.uShareTextBtn.classList.remove('copied');
    }
    if (this.dom.uShareCopyBtn) {
      this.dom.uShareCopyBtn.textContent = tr('📋 複製短文字');
      this.dom.uShareCopyBtn.classList.remove('copied');
    }

    if (payload.type === 'story') {
      const st = this.getStoryStats(payload.unit || null);
      const unitTitle = payload.unit === 2 ? tr('第二章《旅行唔好痾塞酒店廁所》') : payload.unit === 1 ? tr('第一章《普通香港人嘅如廁日常》') : i18nT('story.modeName');
      this.dom.uShareTitle.textContent = st.isAllCleared ? i18nT('ushare.unitAll', { unit: unitTitle }) : i18nT('ushare.unitProg', { unit: unitTitle });
      this.dom.uShareSub.textContent = st.isAllCleared
        ? i18nT('ushare.unitAllSub')
        : i18nT('ushare.unitProgSub', { done: st.completedCount, total: st.totalChapters });
    } else if (payload.type === 'collection') {
      this.dom.uShareTitle.textContent = tr('🏅 整個稱號圖鑑戰績圖');
      this.dom.uShareSub.textContent = tr('一圖睇晒你嘅稱號收集進度同稀有勳章牆！');
    } else if (payload.type === 'title' && payload.titleObj) {
      this.dom.uShareTitle.textContent = i18nT('ushare.titleOne', { emoji: payload.titleObj.emoji, name: payload.titleObj.name });
      this.dom.uShareSub.textContent = tr('一鍵分享呢個專屬稱號榮譽卡俾朋友睇！');
    }

    this.refreshUniversalShare();
    this.hideImageShareAlt('universal');
    this.dom.uShareModal.classList.remove('hidden');
    this.dom.uShareModal.scrollTop = 0;
  }

  closeUniversalShare() {
    if (this.dom.uShareModal) {
      this.dom.uShareModal.classList.add('hidden');
    }
  }

  buildUniversalShareRecord(payload) {
    const playerName = (this.saveData.playerName || '').trim().slice(0, 12);
    const unlocked = new Set(this.saveData.unlockedTitles || []);
    const count = TITLE_CATALOG.filter((t) => unlocked.has(t.id)).length;
    const total = TITLE_CATALOG.length;

    if (payload.type === 'story') {
      const st = this.getStoryStats(payload.unit || null);
      return {
        kind: 'story',
        data: {
          by: playerName || tr('朋友'),
          totalScore: Math.round(st.totalScore),
          completedCount: st.completedCount,
          overallRank: st.overallRank,
        },
        key: `story|${payload.unit || 0}|${playerName}|${Math.round(st.totalScore)}|${st.completedCount}|${st.overallRank}`,
      };
    }
    if (payload.type === 'collection') {
      return {
        kind: 'collection',
        data: { by: playerName || tr('朋友'), count, total },
        key: `collection|${playerName}|${count}|${total}`,
      };
    }
    return {
      kind: 'title',
      data: {
        by: playerName || tr('朋友'),
        titleId: payload.titleObj?.id || '',
        count,
        total,
      },
      key: `title|${playerName}|${payload.titleObj?.id || ''}|${count}|${total}`,
    };
  }

  buildUniversalShareHeadline(payload) {
    const who = (this.saveData.playerName || '').trim() || i18nT('share.me');
    const unlocked = new Set(this.saveData.unlockedTitles || []);
    const count = TITLE_CATALOG.filter((t) => unlocked.has(t.id)).length;
    const total = TITLE_CATALOG.length;

    if (payload.type === 'story') {
      const st = this.getStoryStats(payload.unit || null);
      const unitTitle = payload.unit === 2 ? tr('第二章《旅行唔好痾塞酒店廁所》') : payload.unit === 1 ? tr('第一章《普通香港人嘅如廁日常》') : i18nT('story.modeName');
      return i18nT('share.unitScore', { who, unit: unitTitle, score: st.totalScore.toLocaleString(), rank: st.overallRank });
    }
    if (payload.type === 'collection') {
      return i18nT('share.titlesCount', { who, count, total });
    }
    if (payload.type === 'title' && payload.titleObj) {
      return i18nT('share.titleUnlock', { who, name: payload.titleObj.name });
    }
    return tr(`順暢大師 Well Poop`);
  }

  buildUniversalShareUrl(payload) {
    const rec = this.buildUniversalShareRecord(payload);
    if (this.uShortShareCache && this.uShortShareCache.key === rec.key && this.uShortShareCache.url) {
      return withShareLang(this.uShortShareCache.url);
    }

    const base = this.getShareBaseUrl();
    const params = new URLSearchParams();
    const playerName = (this.saveData.playerName || '').trim().slice(0, 12);
    const unlocked = new Set(this.saveData.unlockedTitles || []);
    const count = TITLE_CATALOG.filter((t) => unlocked.has(t.id)).length;
    const total = TITLE_CATALOG.length;

    if (payload.type === 'story') {
      const st = this.getStoryStats(payload.unit || null);
      params.set('mode', 'story');
      params.set('ts', String(Math.round(st.totalScore)));
      params.set('ch', String(st.completedCount));
      params.set('rk', st.overallRank);
    } else if (payload.type === 'collection') {
      params.set('mode', 'collection');
      params.set('tc', String(count));
      params.set('tt', String(total));
    } else if (payload.type === 'title' && payload.titleObj) {
      params.set('mode', 'title');
      params.set('tid', payload.titleObj.id);
      params.set('tc', String(count));
      params.set('tt', String(total));
    }
    if (playerName) params.set('by', playerName);
    const qs = params.toString();
    return withShareLang(qs ? `${base}?${qs}` : base);
  }

  buildUniversalShareText(payload) {
    const headline = this.buildUniversalShareHeadline(payload);
    const url = this.buildUniversalShareUrl(payload);
    return `${headline}\n${url}`;
  }

  buildUniversalCardCanvas(payload) {
    if (payload.type === 'story') return this.buildStoryTotalCardCanvas(payload.unit || null);
    if (payload.type === 'collection') return this.buildCollectionCardCanvas();
    return this.buildSingleTitleCardCanvas(payload.titleObj);
  }

  createCardCanvasBase(headerRightPill) {
    const W = 1200;
    const H = 630;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const rr = (x, y, w, h, r) => {
      const rad = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    };

    const fitText = (text, maxWidth, startSize, minSize, weight = '700') => {
      let size = startSize;
      while (size > minSize) {
        ctx.font = `${weight} ${size}px ` + canvasFontStack() + `, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        if (ctx.measureText(text).width <= maxWidth) break;
        size -= 1;
      }
      ctx.font = `${weight} ${size}px ` + canvasFontStack() + `, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      let out = text;
      if (ctx.measureText(out).width > maxWidth) {
        while (out.length > 4 && ctx.measureText(`${out}…`).width > maxWidth) {
          out = out.slice(0, -1);
        }
        out = `${out}…`;
      }
      return { text: out, size };
    };

    const drawCentered = (text, cx, y) => {
      const prevAlign = ctx.textAlign;
      ctx.textAlign = 'left';
      const w = ctx.measureText(text).width;
      ctx.fillText(text, cx - w / 2, y);
      ctx.textAlign = prevAlign;
    };

    // Warm spa backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#FBF7F0');
    bgGrad.addColorStop(1, '#EFE5D7');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const g1 = ctx.createRadialGradient(W - 90, 70, 10, W - 90, 70, 260);
    g1.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
    g1.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(110, H - 60, 10, 110, H - 60, 240);
    g2.addColorStop(0, 'rgba(14, 165, 233, 0.14)');
    g2.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    // Main white card
    ctx.save();
    ctx.shadowColor = 'rgba(41, 37, 36, 0.12)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 10;
    rr(34, 28, W - 68, H - 56, 30);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();

    rr(34, 28, W - 68, H - 56, 30);
    ctx.strokeStyle = '#E6DACB';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Header
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = '800 30px ' + canvasFontStack() + ', -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = '#292524';
    ctx.fillText(tr('🚽 順暢大師 Well Poop'), 68, 76);

    const pillFit = fitText(headerRightPill, 400, 21, 16, '800');
    const pillW = Math.min(436, ctx.measureText(pillFit.text).width + 40);
    rr(W - 68 - pillW, 53, pillW, 46, 23);
    ctx.fillStyle = '#FEF3C7';
    ctx.fill();
    ctx.strokeStyle = '#FCD34D';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#92400E';
    drawCentered(pillFit.text, W - 68 - pillW / 2, 76);

    // Header divider
    ctx.beginPath();
    ctx.moveTo(68, 114);
    ctx.lineTo(W - 68, 114);
    ctx.strokeStyle = '#F2EAE0';
    ctx.lineWidth = 2;
    ctx.stroke();

    return { canvas, ctx, W, H, rr, fitText, drawCentered };
  }

  buildStoryTotalCardCanvas(unit = null) {
    const st = this.getStoryStats(unit);
    const unitTitle = unit === 2 ? tr('第二章《旅行唔好痾塞酒店廁所》') : tr('第一章《普通香港人嘅如廁日常》');
    const { canvas, ctx, W, rr, fitText, drawCentered } = this.createCardCanvasBase(
      st.isAllCleared ? i18nT('card.storyAllHead', { clear: i18nT('story.allClear', { total: st.totalChapters }) }) : i18nT('card.storyProgHead', { done: st.completedCount, total: st.totalChapters })
    );

    const rankPalette = {
      'S+': ['#F59E0B', '#EA580C'],
      S: ['#F59E0B', '#D97706'],
      A: ['#10B981', '#059669'],
      B: ['#3B82F6', '#2563EB'],
      C: ['#EAB308', '#CA8A04'],
      D: ['#F97316', '#C2410C'],
      F: ['#EF4444', '#B91C1C'],
    };
    const [r1, r2] = rankPalette[st.overallRank] || ['#78716C', '#57534E'];
    const rGrad = ctx.createLinearGradient(68, 134, 224, 290);
    rGrad.addColorStop(0, r1);
    rGrad.addColorStop(1, r2);
    ctx.save();
    ctx.shadowColor = 'rgba(234, 88, 12, 0.24)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    rr(68, 134, 156, 156, 28);
    ctx.fillStyle = rGrad;
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${st.overallRank.length > 1 ? 64 : 76}px ` + canvasFontStack() + `, -apple-system, sans-serif`;
    drawCentered(st.completedCount > 0 ? st.overallRank : '—', 146, 200);
    ctx.font = '700 20px ' + canvasFontStack() + ', -apple-system, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    drawCentered(tr('故 事 評 級'), 146, 262);

    // Right hero stats
    const hx = 252;
    const playerName = (this.saveData.playerName || '').trim() || tr('香港打工仔阿明');
    ctx.textAlign = 'left';
    const nameFit = fitText(`👤 ${playerName} · ${unitTitle}`, 740, 26, 20, '800');
    ctx.fillStyle = '#57534E';
    ctx.fillText(nameFit.text, hx, 158);

    ctx.font = '900 70px ' + canvasFontStack() + ', -apple-system, sans-serif';
    ctx.fillStyle = '#1C1917';
    const totalStr = st.totalScore.toLocaleString();
    ctx.fillText(totalStr, hx, 218);
    const sw = ctx.measureText(totalStr).width;
    ctx.font = '800 30px ' + canvasFontStack() + ', -apple-system, sans-serif';
    ctx.fillStyle = '#78716C';
    ctx.fillText(i18nT('canvas.totalScore'), hx + sw + 4, 228);

    const statusLabel = st.isAllCleared
      ? i18nT('card.storyAllStatus', { clear: i18nT('story.allClear', { total: st.totalChapters }), avg: st.avgScore })
      : i18nT('card.unitProg', { done: st.completedCount, total: st.totalChapters, avg: st.avgScore });
    const stFit = fitText(statusLabel, 710, 22, 16, '800');
    const stW = Math.min(750, ctx.measureText(stFit.text).width + 34);
    rr(hx, 256, stW, 40, 20);
    ctx.fillStyle = st.isAllCleared ? '#FFF7ED' : '#F0FDFA';
    ctx.fill();
    ctx.strokeStyle = st.isAllCleared ? '#FDBA74' : '#99F6E4';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = st.isAllCleared ? '#C2410C' : '#0F766E';
    ctx.fillText(stFit.text, hx + 17, 276);

    // 10-Chapter Mini-Grid (2 rows x 5 cols)
    const cols = 5;
    const gapX = 12;
    const gapY = 12;
    const cellW = (W - 136 - gapX * (cols - 1)) / cols;
    const cellH = 84;
    const gridY = 318;
    st.chapters.forEach((ch, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = 68 + col * (cellW + gapX);
      const cy = gridY + row * (cellH + gapY);

      rr(cx, cy, cellW, cellH, 14);
      ctx.fillStyle = ch.cleared ? '#FAF7F2' : '#F8FAFC';
      ctx.fill();
      ctx.strokeStyle = ch.cleared ? '#E6D5BE' : '#E2E8F0';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = '800 17px ' + canvasFontStack() + ', sans-serif';
      ctx.fillStyle = ch.cleared ? '#57534E' : '#94A3B8';
      ctx.fillText(`${ch.mood} ${ch.id > 10 ? i18nT('card.ch2', { n: ch.id - 10 }) : i18nT('card.ch1', { n: ch.id })}`, cx + 12, cy + 25);

      if (ch.cleared) {
        const [c1] = rankPalette[ch.rank] || ['#64748B'];
        ctx.textAlign = 'right';
        ctx.font = '900 20px ' + canvasFontStack() + ', sans-serif';
        ctx.fillStyle = c1;
        ctx.fillText(ch.rank, cx + cellW - 12, cy + 25);

        ctx.textAlign = 'left';
        ctx.font = '900 24px ' + canvasFontStack() + ', sans-serif';
        ctx.fillStyle = '#1C1917';
        ctx.fillText(i18nT('hud.ptsSuffix', { n: ch.score }), cx + 12, cy + 60);
      } else {
        ctx.textAlign = 'left';
        ctx.font = '700 18px ' + canvasFontStack() + ', sans-serif';
        ctx.fillStyle = '#CBD5E1';
        ctx.fillText(i18nT('canvas.notPlayed'), cx + 12, cy + 58);
      }
    });

    // Footer
    ctx.textAlign = 'left';
    ctx.font = '800 23px ' + canvasFontStack() + ', sans-serif';
    ctx.fillStyle = '#0F766E';
    ctx.fillText(unit === 2 ? i18nT('card.cta2') : i18nT('card.cta1'), 68, 544);
    ctx.textAlign = 'right';
    ctx.font = '600 19px ' + canvasFontStack() + ', sans-serif';
    ctx.fillStyle = '#78716C';
    ctx.fillText(this.getDisplayHostLabel(), W - 68, 544);

    return canvas;
  }

  buildCollectionCardCanvas() {
    const unlockedSet = new Set(this.saveData.unlockedTitles || []);
    const unlockedList = TITLE_CATALOG.filter((t) => unlockedSet.has(t.id));
    const count = unlockedList.length;
    const total = TITLE_CATALOG.length;
    const pct = Math.round((count / Math.max(1, total)) * 100);

    const { canvas, ctx, W, rr, fitText, drawCentered } = this.createCardCanvasBase(i18nT('card.titlesHead', { count, total }));

    // Left hero completion box
    const boxGrad = ctx.createLinearGradient(68, 134, 232, 274);
    boxGrad.addColorStop(0, '#F59E0B');
    boxGrad.addColorStop(1, '#EA580C');
    ctx.save();
    ctx.shadowColor = 'rgba(234, 88, 12, 0.24)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    rr(68, 134, 168, 140, 26);
    ctx.fillStyle = boxGrad;
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 54px ' + canvasFontStack() + ', sans-serif';
    drawCentered(`${pct}%`, 152, 190);
    ctx.font = '800 22px ' + canvasFontStack() + ', sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    drawCentered(i18nT('card.titlesCount', { count, total }), 152, 242);

    // Right hero: player name + progress bar + 5 tier pills
    const hx = 262;
    const playerName = (this.saveData.playerName || '').trim() || tr('順暢收藏家');
    ctx.textAlign = 'left';
    const nameFit = fitText(i18nT('card.titlesOf', { name: playerName }), 730, 32, 22, '900');
    ctx.fillStyle = '#1C1917';
    ctx.fillText(nameFit.text, hx, 158);

    // Progress bar
    const barW = W - 68 - hx;
    rr(hx, 186, barW, 20, 10);
    ctx.fillStyle = '#F1EAE0';
    ctx.fill();
    if (pct > 0) {
      rr(hx, 186, Math.max(20, barW * (count / Math.max(1, total))), 20, 10);
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
    }

    // Tier breakdown pills
    const tiers = [
      { key: 'legend', label: tr('👑傳奇'), bg: '#FFFBEB', border: '#FCD34D', col: '#92400E' },
      { key: 'master', label: tr('🏆專精'), bg: '#F0F9FF', border: '#BAE6FD', col: '#0369A1' },
      { key: 'style', label: tr('✨風格'), bg: '#ECFDF5', border: '#A7F3D0', col: '#047857' },
      { key: 'funny', label: tr('🤡惡搞'), bg: '#FEF2F2', border: '#FECACA', col: '#B91C1C' },
      { key: 'egg', label: tr('🥚彩蛋'), bg: '#F5F3FF', border: '#DDD6FE', col: '#6D28D9' },
    ];
    const pillGap = 10;
    const pillW = (barW - pillGap * (tiers.length - 1)) / tiers.length;
    tiers.forEach((tr, i) => {
      const tAll = TITLE_CATALOG.filter((t) => t.tier === tr.key).length;
      const tHas = unlockedList.filter((t) => t.tier === tr.key).length;
      const px = hx + i * (pillW + pillGap);
      rr(px, 222, pillW, 50, 12);
      ctx.fillStyle = tr.bg;
      ctx.fill();
      ctx.strokeStyle = tr.border;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.font = '800 17px ' + canvasFontStack() + ', sans-serif';
      ctx.fillStyle = tr.col;
      drawCentered(`${tr.label} ${tHas}/${tAll}`, px + pillW / 2, 247);
    });

    // Unlocked Showcase Badge Wall (prioritize rare egg / legend / master!)
    const tierOrder = { egg: 0, legend: 1, master: 2, funny: 3, style: 4 };
    const sorted = [...unlockedList].sort((a, b) => (tierOrder[a.tier] ?? 9) - (tierOrder[b.tier] ?? 9));

    rr(68, 296, W - 136, 212, 20);
    ctx.fillStyle = '#FAF7F2';
    ctx.fill();
    ctx.strokeStyle = '#E8DEC8';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    if (sorted.length === 0) {
      ctx.font = '800 26px ' + canvasFontStack() + ', sans-serif';
      ctx.fillStyle = '#A8A29E';
      drawCentered(tr('🚽 仲未解鎖稱號，快啲去玩一局收集第一個徽章！'), W / 2, 402);
    } else {
      const maxSlots = 12;
      const shown = sorted.slice(0, maxSlots);
      const cols = 3;
      const sGapX = 12;
      const sGapY = 10;
      const sW = (W - 172 - sGapX * (cols - 1)) / cols;
      const sH = 40;
      shown.forEach((t, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const sx = 86 + col * (sW + sGapX);
        const sy = 312 + row * (sH + sGapY);
        const tierStyle = tiers.find((x) => x.key === t.tier) || tiers[2];
        rr(sx, sy, sW, sH, 12);
        ctx.fillStyle = tierStyle.bg;
        ctx.fill();
        ctx.strokeStyle = tierStyle.border;
        ctx.lineWidth = 1.3;
        ctx.stroke();
        const label = idx === maxSlots - 1 && sorted.length > maxSlots
          ? i18nT('card.moreTitles', { n: sorted.length - maxSlots + 1 })
          : `${t.emoji} ${t.name}`;
        const f = fitText(label, sW - 18, 19, 14, '800');
        ctx.textAlign = 'left';
        ctx.fillStyle = tierStyle.col;
        ctx.fillText(f.text, sx + 12, sy + sH / 2);
      });
    }

    // Footer
    ctx.textAlign = 'left';
    ctx.font = '800 23px ' + canvasFontStack() + ', sans-serif';
    ctx.fillStyle = '#0F766E';
    ctx.fillText(i18nT('card.titlesCta', { total }), 68, 548);
    ctx.textAlign = 'right';
    ctx.font = '600 19px ' + canvasFontStack() + ', sans-serif';
    ctx.fillStyle = '#78716C';
    ctx.fillText(this.getDisplayHostLabel(), W - 68, 548);

    return canvas;
  }

  buildSingleTitleCardCanvas(titleObj) {
    const t = titleObj || TITLE_CATALOG[0];
    const unlockedSet = new Set(this.saveData.unlockedTitles || []);
    const count = TITLE_CATALOG.filter((x) => unlockedSet.has(x.id)).length;
    const total = TITLE_CATALOG.length;

    const tierMeta = {
      legend: { name: tr('👑 傳奇稱號'), c1: '#F59E0B', c2: '#EA580C', bg: '#FFFBEB', border: '#FCD34D', text: '#92400E' },
      master: { name: tr('🏆 專精稱號'), c1: '#0EA5E9', c2: '#2563EB', bg: '#F0F9FF', border: '#93C5FD', text: '#0369A1' },
      style: { name: tr('✨ 風格稱號'), c1: '#10B981', c2: '#059669', bg: '#ECFDF5', border: '#6EE7B7', text: '#047857' },
      funny: { name: tr('🤡 惡搞稱號'), c1: '#F43F5E', c2: '#DC2626', bg: '#FEF2F2', border: '#FCA5A5', text: '#B91C1C' },
      egg: { name: tr('🥚 隱藏彩蛋稱號'), c1: '#8B5CF6', c2: '#6D28D9', bg: '#F5F3FF', border: '#C4B5FD', text: '#5B21B6' },
    };
    const tm = tierMeta[t.tier] || tierMeta.style;

    const { canvas, ctx, W, rr, fitText, drawCentered } = this.createCardCanvasBase(tm.name);

    // Giant medal emblem on left
    const mGrad = ctx.createLinearGradient(68, 146, 258, 336);
    mGrad.addColorStop(0, tm.c1);
    mGrad.addColorStop(1, tm.c2);
    ctx.save();
    ctx.shadowColor = 'rgba(41, 37, 36, 0.22)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    rr(68, 146, 190, 190, 38);
    ctx.fillStyle = mGrad;
    ctx.fill();
    ctx.restore();

    ctx.font = `900 ${t.emoji.length > 2 ? 64 : 84}px sans-serif`;
    drawCentered(t.emoji, 163, 232);
    ctx.font = '800 20px ' + canvasFontStack() + ', sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    drawCentered(tr('已 解 鎖 成 就'), 163, 306);

    // Right side: Player Name + Giant Title Name + Collection progress
    const hx = 290;
    const playerName = (this.saveData.playerName || '').trim() || tr('順暢挑戰者');
    ctx.textAlign = 'left';
    const whoFit = fitText(i18nT('card.unlockWho', { name: playerName }), 710, 27, 20, '800');
    ctx.fillStyle = '#57534E';
    ctx.fillText(whoFit.text, hx, 174);

    const titleFit = fitText(t.name, 710, 56, 32, '900');
    ctx.fillStyle = '#1C1917';
    ctx.fillText(titleFit.text, hx, 240);

    const progStr = i18nT('card.prog', { count, total, pct: Math.round((count / Math.max(1, total)) * 100) });
    const pFit = fitText(progStr, 680, 23, 18, '800');
    const pW = ctx.measureText(pFit.text).width + 34;
    rr(hx, 288, pW, 44, 22);
    ctx.fillStyle = tm.bg;
    ctx.fill();
    ctx.strokeStyle = tm.border;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = tm.text;
    ctx.fillText(pFit.text, hx + 17, 310);

    // Achievement Story / Condition Box
    rr(68, 366, W - 136, 126, 20);
    ctx.fillStyle = '#FAF7F2';
    ctx.fill();
    ctx.strokeStyle = '#E6DACB';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.font = '800 20px ' + canvasFontStack() + ', sans-serif';
    ctx.fillStyle = '#A16207';
    ctx.fillText(i18nT('canvas.achieveHow'), 94, 400);

    const hintFit = fitText(t.hint || '', W - 188, 28, 19, '800');
    ctx.fillStyle = '#292524';
    ctx.fillText(hintFit.text, 94, 450);

    // Footer
    ctx.textAlign = 'left';
    ctx.font = '800 24px ' + canvasFontStack() + ', sans-serif';
    ctx.fillStyle = '#0F766E';
    ctx.fillText(i18nT('canvas.titleCta'), 68, 544);
    ctx.textAlign = 'right';
    ctx.font = '600 19px ' + canvasFontStack() + ', sans-serif';
    ctx.fillStyle = '#78716C';
    ctx.fillText(this.getDisplayHostLabel(), W - 68, 544);

    return canvas;
  }

  // Lazy publish, same rationale as ensureChallengeShortLink.
  async ensureUniversalShortLink() {
    const payload = this.universalSharePayload;
    if (!payload) return null;
    const rec = this.buildUniversalShareRecord(payload);
    if (this.uShortShareCache && this.uShortShareCache.key === rec.key && this.uShortShareCache.url) {
      this.universalShareText = this.buildUniversalShareText(payload);
      return withShareLang(this.uShortShareCache.url);
    }
    if (this._uShortLinkPromise && this._uShortLinkPromise.key === rec.key) {
      return this._uShortLinkPromise.promise;
    }
    const promise = (async () => {
      try {
        let canvas = null;
        try { canvas = this.buildUniversalCardCanvas(payload); } catch (_) {}
        const ogImageB64 = canvas ? this.exportCanvasOgJpegBase64(canvas) : null;
        if (this.sharesStayOnThisSite()) {
          const localUrl = withShareLang(this.buildUniversalShareUrl(payload));
          return localUrl;
        }
        const res = await publishShortShare({ kind: rec.kind, payload: rec.data, ogImageB64 });
        if (res && res.code) {
          const shortUrl = withShareLang(`${this.getShortLinkOrigin()}/c/${res.code}`);
          this.uShortShareCache = { key: rec.key, code: res.code, url: shortUrl, hasImage: res.hasImage };
          if (this.universalSharePayload && this.buildUniversalShareRecord(this.universalSharePayload).key === rec.key) {
            this.universalShareText = this.buildUniversalShareText(this.universalSharePayload);
            if (this.dom.uSharePreview) {
              this.dom.uSharePreview.textContent = `${this.buildUniversalShareHeadline(this.universalSharePayload)} · ${shortUrl}`;
            }
          }
          return shortUrl;
        }
      } catch (_) {}
      return null;
    })();
    this._uShortLinkPromise = { key: rec.key, promise };
    return promise;
  }

  refreshUniversalShare() {
    const payload = this.universalSharePayload;
    if (!payload) return;

    this.universalShareText = this.buildUniversalShareText(payload);
    if (this.dom.uSharePreview) {
      this.dom.uSharePreview.textContent = this.buildUniversalShareHeadline(payload);
    }
    let canvas = null;
    if (this.dom.uShareCardImg) {
      try {
        canvas = this.buildUniversalCardCanvas(payload);
        this.dom.uShareCardImg.src = canvas.toDataURL('image/png');
      } catch (_) {}
    }
    // Short link published lazily on share/copy tap (ensureUniversalShortLink).
  }

  showUniversalShareStatus(msg) {
    if (!this.dom.uShareStatus) return;
    this.dom.uShareStatus.textContent = msg;
    this.dom.uShareStatus.classList.remove('hidden');
  }

  shareUniversalImage() {
    const payload = this.universalSharePayload;
    if (!payload) return;
    this.refreshUniversalShare();
    this.trackShareClick();
    this.hideImageShareAlt('universal');

    let file = null;
    try { file = this.prepareUniversalShareFile(); } catch (_) { file = null; }
    if (!file) {
      this.showUniversalShareStatus(tr('未能產生圖片，請試用下方文字分享'));
      return;
    }
    const publish = () => { try { Promise.resolve(this.ensureUniversalShortLink()).catch(() => {}); } catch (_) {} };

    const started = this.startImageFileShare(file, this.buildUniversalShareHeadline(payload), this.universalShareText);
    if (!started) {
      publish();
      this.showImageShareAlt('universal', { file, text: this.universalShareText });
      return;
    }
    publish();
    started.promise.then(() => {
      this.showUniversalShareStatus(started.withText
        ? tr('✅ 已分享戰績圖＋短文字！')
        : tr('✅ 已分享戰績圖！'));
      if (!started.withText && this.universalShareText) {
        this.copyTextToClipboard(this.universalShareText).then((copied) => {
          if (copied) this.showUniversalShareStatus(tr('✅ 已分享戰績圖！（短文字亦已複製）'));
        });
      }
    }).catch((err) => {
      if (err && err.name === 'AbortError') return;
      this.showImageShareAlt('universal', { file, text: this.universalShareText, reason: 'failed' });
    });
  }

  async shareUniversalText() {
    const payload = this.universalSharePayload;
    if (!payload) return;
    this.refreshUniversalShare();
    this.trackShareClick();
    this.showUniversalShareStatus(tr('⏳ 生成緊短連結…'));
    await this.ensureUniversalShortLink();

    if (navigator.share) {
      try {
        await navigator.share({
          title: this.buildUniversalShareHeadline(payload),
          text: this.universalShareText,
        });
        this.showUniversalShareStatus(tr('✅ 已開啟分享！'));
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    const copied = await this.copyTextToClipboard(this.universalShareText);
    if (copied) {
      if (this.dom.uShareTextBtn) {
        this.dom.uShareTextBtn.textContent = tr('✅ 已複製連結！');
        this.dom.uShareTextBtn.classList.add('copied');
      }
      this.showUniversalShareStatus(tr('✅ 已複製簡短戰績同連結！直接貼俾朋友即可'));
    } else {
      this.showUniversalShareStatus(tr('複製失敗，請試用上方分享預覽圖'));
    }
  }

  async copyUniversalText() {
    const payload = this.universalSharePayload;
    if (!payload) return;
    this.refreshUniversalShare();
    this.trackShareClick();
    this.showUniversalShareStatus(tr('⏳ 生成緊短連結…'));
    await this.ensureUniversalShortLink();
    const copied = await this.copyTextToClipboard(this.universalShareText);
    if (copied) {
      if (this.dom.uShareCopyBtn) {
        this.dom.uShareCopyBtn.textContent = tr('✅ 已複製！');
        this.dom.uShareCopyBtn.classList.add('copied');
      }
      this.showUniversalShareStatus(tr('✅ 已複製簡短戰績同連結！直接貼去 WhatsApp／Signal 即可'));
    } else {
      this.showUniversalShareStatus(tr('複製失敗，請手動截圖分享'));
    }
  }

  updateHud() {
    const pct = Math.min(100, Math.round((this.outputGrams / this.targetGrams) * 100));
    const remTime = Math.max(0, this.timeLimit - this.elapsed);
    const waitingReady = this.ritualPhase === 'poop' && this.prepPhase === 'ready';
    const pausedForTutorial = this.isTutorialTimerPaused();
    const timerPaused = waitingReady || pausedForTutorial;
    const overPar = !timerPaused && this.elapsed > this.parTime;
    this.dom.hudTimer.textContent = `${this.elapsed.toFixed(2)}s`;
    this.dom.hudTimer.classList.toggle('urgent', !timerPaused && remTime <= 10);
    this.dom.hudTimer.classList.toggle('on-pace', !timerPaused && this.elapsed <= this.parTime);
    if (this.dom.hudParTime) {
      if (waitingReady) {
        this.dom.hudParTime.textContent = this.falseStartPenalty > 0 ? tr('🚨偷步') : '⏳READY';
        this.dom.hudParTime.classList.toggle('paused', this.falseStartPenalty === 0);
        this.dom.hudParTime.classList.toggle('limit-warn', this.falseStartPenalty > 0);
        this.dom.hudParTime.classList.remove('over-par');
      } else if (pausedForTutorial) {
        this.dom.hudParTime.textContent = tr('⏸️教學');
        this.dom.hudParTime.classList.add('paused');
        this.dom.hudParTime.classList.remove('over-par', 'limit-warn');
      } else if (remTime <= 10) {
        this.dom.hudParTime.textContent = i18nT('hud.remS', { n: Math.ceil(remTime) });
        this.dom.hudParTime.classList.remove('paused', 'over-par');
        this.dom.hudParTime.classList.add('limit-warn');
      } else if (overPar) {
        this.dom.hudParTime.textContent = i18nT('hud.remS', { n: Math.ceil(remTime) });
        this.dom.hudParTime.classList.remove('paused', 'limit-warn');
        this.dom.hudParTime.classList.add('over-par');
      } else {
        this.dom.hudParTime.textContent = i18nT('hud.targetS', { n: this.parTime });
        this.dom.hudParTime.classList.remove('paused', 'over-par', 'limit-warn');
      }
    }

    this.dom.hudGrams.textContent = `${Math.round(this.outputGrams)}/${this.targetGrams}g (${pct}%)`;
    this.dom.hudProgressFill.style.width = `${pct}%`;

    const estDeduction = Math.min(900, Math.round(this.totalSplashDamage * 9.5));
    const estDryBase = Math.round(600 * Math.pow(Math.min(1, this.outputGrams / Math.max(1, this.targetGrams)), 1.15));
    if (this.falseStartPenalty > 0 && this.prepPhase === 'ready') {
      this.dom.hudDryness.textContent = i18nT('hud.falsePts', { n: Math.round(this.falseStartPenalty) });
      this.dom.hudDryness.classList.add('penalty-text');
    } else if (this.splashHits > 0 && estDeduction > estDryBase) {
      const pen = estDeduction - estDryBase;
      this.dom.hudDryness.textContent = i18nT('hud.wetPts', { n: pen });
      this.dom.hudDryness.classList.add('penalty-text');
    } else {
      this.dom.hudDryness.textContent = `${Math.round(this.dryness)}%`;
      this.dom.hudDryness.classList.remove('penalty-text');
    }
    this.dom.hudDrynessFill.style.width = `${Math.round(this.dryness)}%`;
    this.dom.hudDrynessFill.classList.toggle('danger', this.dryness < 60 || this.falseStartPenalty > 0);

    this.dom.hudStrainFill.style.width = `${Math.round(this.strain)}%`;
    if (this.dom.hudStrainPct) {
      this.dom.hudStrainPct.textContent = this.overstrainedTimer > 0
        ? i18nT('hud.cramp')
        : `${Math.round(this.strain)}%`;
    }
    this.dom.hudStrainWrap.classList.toggle('hot', this.strain > 65 || this.overstrainedTimer > 0);
    this.dom.hudMood.textContent = this.expression;

    // Recompute HUD tip freshly every frame from live state so stale instructions NEVER persist!
    if (this.dom.hudTip) {
      if (this.ritualPhase !== 'poop') {
        this.dom.hudTip.classList.remove('hidden', 'tip-warn', 'tip-good');
        return;
      }
      // Avoid showing two competing text boxes while the visual tutorial coach is active!
      if (this.tutorialActive) {
        this.dom.hudTip.classList.add('hidden');
        return;
      }
      this.dom.hudTip.classList.remove('hidden');

      if (waitingReady) {
        if (this.falseStartPenalty > 0) {
          const isSquat = this.toilet?.posture === 'squat';
          this.dom.hudTip.textContent = this.falseStartHitPants
            ? i18nT('hud.falsePants', { n: Math.round(this.falseStartPenalty) })
            : isSquat
              ? i18nT('hud.falseSquat', { n: Math.round(this.falseStartPenalty) })
              : i18nT('hud.falseSit', { n: Math.round(this.falseStartPenalty) });
          this.dom.hudTip.classList.add('tip-warn');
          this.dom.hudTip.classList.remove('tip-good');
        } else {
          this.dom.hudTip.textContent = i18nT('hud.waitStart');
          this.dom.hudTip.classList.remove('tip-warn', 'tip-good');
        }
        return;
      }

      const minOpen = Math.max(0.14, this.stool.minAperture);
      const stuckIdle = !this.tutorialActive && this.elapsed >= 3.0 && this.outputGrams < 2;

      if (stuckIdle) {
        if (this.aperture < minOpen) {
          this.dom.hudTip.textContent = i18nT('hud.leftOpen');
        } else if (this.force < 0.12) {
          this.dom.hudTip.textContent = i18nT('hud.rightPush');
        } else if (this.baseTip) {
          this.dom.hudTip.textContent = this.baseTip;
        }
        this.dom.hudTip.classList.remove('tip-warn', 'tip-good');
      } else if (this.livePaceState === 'splashed') {
        this.dom.hudTip.textContent = i18nT('hud.splashHit');
        this.dom.hudTip.classList.add('tip-warn');
        this.dom.hudTip.classList.remove('tip-good');
      } else if (this.livePaceState === 'too_fast') {
        this.dom.hudTip.textContent = i18nT('hud.tooFast');
        this.dom.hudTip.classList.add('tip-warn');
        this.dom.hudTip.classList.remove('tip-good');
      } else if (this.livePaceState === 'good_gentle') {
        this.dom.hudTip.textContent = i18nT('hud.keepZero');
        this.dom.hudTip.classList.add('tip-good');
        this.dom.hudTip.classList.remove('tip-warn');
      } else if (this.baseTip) {
        this.dom.hudTip.textContent = this.baseTip;
        this.dom.hudTip.classList.remove('tip-warn', 'tip-good');
      }
    }
  }

  // ---- Canvas Rendering ----
  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Bathroom soft ceramic tile background
    this.drawBathroomBg(ctx);

    if (this.state === 'menu') return;

    ctx.save();
    if (this.severeTurbTimer > 0) {
      // Dramatic airplane banking & pitch roll during Severe Turbulence!
      const rollAngle = Math.sin(this.elapsed * 9.2) * 0.045;
      ctx.translate(this.width * 0.5, this.height * 0.5);
      ctx.rotate(rollAngle);
      ctx.translate(-this.width * 0.5, -this.height * 0.5);
    }
    if (this.shakeTime > 0) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity * 2;
      const sy = (Math.random() - 0.5) * this.shakeIntensity * 2;
      ctx.translate(sx, sy);
    }

    const pf = this.getPlayfield();

    // 1. Toilet bowl back ceramic & inner cavity
    this.drawToiletBack(ctx, pf);

    // 2. Water deep body (behind stool? We draw back water, then stool, then translucent front water!)
    this.drawWaterBody(ctx, pf, true);

    // 3. Stool pieces (falling + active) & floating toilet paper sheets
    for (const piece of this.fallingPieces) {
      this.drawStoolPiece(ctx, piece, pf);
    }
    if (this.activePiece) {
      this.drawStoolPiece(ctx, this.activePiece, pf);
    }
    if (this.tpPieces.length > 0) {
      this.drawToiletPaper(ctx, pf);
    }

    // 4. Water front translucent shimmer & surface wave + S-trap rushing flush foam
    this.drawWaterBody(ctx, pf, false);
    if (this.flushing && this.flushStreamParticles.length > 0) {
      this.drawFlushStream(ctx, pf);
    }

    // 5. Splash ripples & droplets
    this.drawParticles(ctx);

    // 6. Toilet porcelain rim, hinged lid & human silhouette
    this.drawToiletFrontAndNozzle(ctx, pf);

    // 6a. Live tr("貼水緩降 / 太快警告") visual cue right beside the water surface!
    this.drawWaterPaceCue(ctx, pf);

    // 6b. Hidden Easter Egg & Scenario live canvas visuals!
    this.drawRoachEvent(ctx, pf);
    this.drawPhoneEvent(ctx, pf);
    this.drawDoorAndKnockEvent(ctx, pf);
    this.drawPlungerOverlay(ctx, pf);
    this.drawBucketPourOverlay(ctx, pf);
    this.drawEarthquakeOverlay(ctx, pf);
    this.drawSevereTurbulenceOverlay(ctx, pf);
    this.drawBlackoutOverlay(ctx, pf);

    // 7. Floating feedback texts
    for (const ft of this.floatingTexts) {
      const alpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '700 15px ' + canvasFontStack() + ', system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore();

    // 8. Left & Right Dual Touch Sliders (only during pooping phase!)
    if (this.ritualPhase === 'poop') {
      this.drawDualSliders(ctx);
      this.drawTutorialHands(ctx);
      this.drawReadyStartOverlay(ctx, pf);
    }
  }

  drawReadyStartOverlay(ctx, pf) {
    const isReady = this.prepPhase === 'ready';
    const isGo = this.prepPhase === 'active' && this.goBannerTimer > 0;
    if (!isReady && !isGo) return;

    const cx = this.width * 0.5;
    const cy = Math.max((pf.visualHudBottom || 168) + 64, this.height * 0.44);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (isReady) {
      const p = Math.max(0, Math.min(1, this.prepTimer / Math.max(0.1, this.prepDuration)));
      const isSetPhase = p >= 0.52;
      const isFalse = this.falseStartPenalty > 0;
      const isSquat = this.toilet?.posture === 'squat';

      // Subtle spring pulse when switching READY -> SET
      const subP = isSetPhase ? (p - 0.52) / 0.48 : p / 0.52;
      const pop = 1 + Math.max(0, 1 - subP * 4.5) * 0.14;
      const jitterX = isFalse ? Math.sin(performance.now() * 0.055) * 4 : 0;

      ctx.translate(cx + jitterX, cy);
      ctx.scale(pop, pop);

      const boxW = Math.min(248, this.width - 118);
      const boxH = 88;
      ctx.fillStyle = isFalse ? 'rgba(153, 27, 27, 0.94)' : 'rgba(28, 25, 23, 0.86)';
      ctx.strokeStyle = isFalse ? '#FCA5A5' : (isSetPhase ? '#FB923C' : '#FCD34D');
      ctx.lineWidth = 2.6;
      ctx.shadowColor = isFalse ? 'rgba(220, 38, 38, 0.45)' : 'rgba(0, 0, 0, 0.30)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      this.roundRect(ctx, -boxW * 0.5, -boxH * 0.5, boxW, boxH, 20);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.stroke();

      // Big headline
      ctx.font = '900 32px ' + canvasFontStack() + ', system-ui, sans-serif';
      ctx.fillStyle = isFalse ? '#FEF2F2' : (isSetPhase ? '#FDBA74' : '#FDE047');
      const mainLabel = isFalse ? tr('🚨 偷步！') : (isSetPhase ? 'SET...' : 'READY');
      ctx.fillText(mainLabel, 0, -13);

      // Clear Cantonese status sublabel
      ctx.font = '800 12.5px ' + canvasFontStack() + ', system-ui, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      const subLabel = isFalse
        ? (this.falseStartHitPants
          ? i18nT('hud.stealPants', { n: Math.round(this.falseStartPenalty) })
          : (isSquat ? i18nT('hud.stealRim', { n: Math.round(this.falseStartPenalty) }) : i18nT('hud.stealLid', { n: Math.round(this.falseStartPenalty) })))
        : isSetPhase
          ? (isSquat ? i18nT('hud.squatWait') : i18nT('hud.sitWait'))
          : i18nT('hud.pantsPrep');
      ctx.fillText(subLabel, 0, 17);

      // Sleek countdown progress bar at bottom of badge
      const barW = boxW - 32;
      const barH = 5;
      const barY = 33;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      this.roundRect(ctx, -barW * 0.5, barY, barW, barH, 3);
      ctx.fill();
      ctx.fillStyle = isFalse ? '#EF4444' : (isSetPhase ? '#FB923C' : '#FACC15');
      this.roundRect(ctx, -barW * 0.5, barY, Math.max(6, barW * p), barH, 3);
      ctx.fill();
    } else if (isGo) {
      const t = 1 - this.goBannerTimer / 0.80; // 0 -> 1
      const alpha = t < 0.62 ? 1 : Math.max(0, 1 - (t - 0.62) / 0.38);
      const scale = t < 0.18
        ? 0.68 + (t / 0.18) * 0.44
        : 1.12 - Math.min(1, (t - 0.18) / 0.22) * 0.12 + Math.max(0, t - 0.62) * 0.18;

      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy - t * 14);
      ctx.scale(scale, scale);

      const boxW = Math.min(224, this.width - 130);
      const boxH = 74;
      const grad = ctx.createLinearGradient(0, -boxH * 0.5, 0, boxH * 0.5);
      grad.addColorStop(0, '#10B981');
      grad.addColorStop(1, '#047857');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#D1FAE5';
      ctx.lineWidth = 2.8;
      ctx.shadowColor = 'rgba(16, 185, 129, 0.45)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 6;
      this.roundRect(ctx, -boxW * 0.5, -boxH * 0.5, boxW, boxH, 20);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.stroke();

      ctx.font = '900 34px ' + canvasFontStack() + ', system-ui, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('START!', 0, -9);

      ctx.font = '800 12.5px ' + canvasFontStack() + ', system-ui, sans-serif';
      ctx.fillStyle = '#ECFDF5';
      ctx.fillText(i18nT('canvas.startBanner'), 0, 20);
    }

    ctx.restore();
  }

  drawWaterPaceCue(ctx, pf) {
    if (this.ritualPhase !== 'poop' || !this.toilet || this.toilet.isDryPit) return;
    if (this.livePaceState !== 'too_fast' && this.livePaceState !== 'good_gentle') return;
    // Yield bottom space if tutorial coach or an interactive bottom button/banner is visible
    if (this.tutorialActive || this.severeTurbTimer > 0 || this.quakeTimer > 0 || this.phoneState === 'falling' || this.doorOpenState === 'opening') return;

    const isWarn = this.livePaceState === 'too_fast';
    const label = isWarn ? i18nT('hud.tooFastWarn') : i18nT('hud.skimOk');
    const cx = this.width * 0.5;
    const cy = Math.min(this.height - 22, pf.floorY + 22);
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.012);

    ctx.save();
    ctx.font = '800 11.5px ' + canvasFontStack() + ', system-ui, sans-serif';
    const padX = 10;
    const w = ctx.measureText(label).width + padX * 2;
    const h = 22;
    const x = cx - w * 0.5;
    const y = cy - h * 0.5 - (isWarn ? pulse * 2.0 : 0);

    ctx.fillStyle = isWarn ? 'rgba(220, 38, 38, 0.92)' : 'rgba(5, 150, 105, 0.90)';
    ctx.shadowColor = isWarn ? 'rgba(220, 38, 38, 0.35)' : 'rgba(5, 150, 105, 0.30)';
    ctx.shadowBlur = 10;
    this.roundRect(ctx, x, y, w, h, 999);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, y + h * 0.5 + 0.5);
    ctx.restore();
  }

  drawBlackoutOverlay(ctx, pf) {
    // Also renders dim claustrophobic lighting inside the unlit Marathon portable toilet!
    const isBlackout = this.blackoutTimer > 0;
    const isDarkMarathon = Boolean(this.toilet && this.toilet.hasDarkInterior);
    if (!isBlackout && !isDarkMarathon) return;

    ctx.save();
    const spotX = pf.nozzleX + (isBlackout ? Math.sin(this.elapsed * 5.2) * 18 : 0);
    const spotY = (pf.rimY + pf.waterY) * 0.5 + (isBlackout ? Math.cos(this.elapsed * 4.1) * 12 : 0);
    const innerR = isBlackout ? 58 : 96;
    const outerR = isBlackout ? 195 : 270;
    const edgeAlpha = isBlackout ? 0.90 : 0.56;

    const grad = ctx.createRadialGradient(spotX, spotY, innerR, spotX, spotY, outerR);
    grad.addColorStop(0, isBlackout ? 'rgba(254, 249, 195, 0.06)' : 'rgba(0, 0, 0, 0.05)');
    grad.addColorStop(0.65, `rgba(8, 12, 24, ${(edgeAlpha * 0.72).toFixed(2)})`);
    grad.addColorStop(1, `rgba(5, 8, 18, ${edgeAlpha.toFixed(2)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.restore();
  }

  drawDoorAndKnockEvent(ctx, pf) {
    // 1. Someone opening the door on the right edge with blinding hallway light shaft!
    if (this.doorOpenState === 'open' || ((this.doorOpenState === 'kicked' || this.doorOpenState === 'escaped') && this.doorOpenTimer > 0)) {
      ctx.save();
      const openAmt = this.doorOpenState === 'open' ? 1.0 : Math.min(1, this.doorOpenTimer * 1.4);
      const crackW = 54 * openAmt;
      const doorX = this.width - crackW;

      // Blinding warm hallway light shaft streaming in!
      const lightGrad = ctx.createLinearGradient(this.width, pf.rimY, doorX - 110, pf.floorY);
      lightGrad.addColorStop(0, `rgba(254, 240, 138, ${(0.72 * openAmt).toFixed(2)})`);
      lightGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = lightGrad;
      ctx.beginPath();
      ctx.moveTo(this.width, pf.top);
      ctx.lineTo(this.width, pf.floorY);
      ctx.lineTo(doorX - 105 * openAmt, pf.floorY);
      ctx.lineTo(doorX - 55 * openAmt, pf.top + 30);
      ctx.closePath();
      ctx.fill();

      // Cracked door slab
      ctx.fillStyle = '#78716C';
      ctx.fillRect(doorX - 8, pf.top, 8, pf.floorY - pf.top);

      // Shocked peeker head silhouette peeking through crack!
      if (this.doorOpenState === 'open') {
        const px = this.width - crackW * 0.42;
        const py = pf.rimY - 12;
        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.arc(px, py, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('😳', px, py + 6);
      }
      ctx.restore();
    }

    // 2. Urgent Door Knocking vibration lines & impatient speech bubble!
    if (this.knockTimer > 0) {
      ctx.save();
      const vib = Math.sin(this.elapsed * 45) * 3;
      const dx = this.width - 14 + vib;
      const dy = pf.rimY + 12;

      ctx.strokeStyle = '#EA580C';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(dx, dy, 12 + i * 9, Math.PI * 0.72, Math.PI * 1.28);
        ctx.stroke();
      }
      // Impatient speech bubble
      const bw = 132;
      const bh = 30;
      const bx = Math.max(12, this.width - bw - 26);
      const by = dy - 42;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#EA580C';
      ctx.lineWidth = 2;
      this.roundRect(ctx, bx, by, bw, bh, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#C2410C';
      ctx.font = '800 11px ' + canvasFontStack() + ', sans-serif';
      ctx.textAlign = 'center';
      const txt = this.toilet.id === 'marathon' ? i18nT('hud.knockMarathon') : i18nT('hud.knockNormal');
      ctx.fillText(txt, bx + bw / 2, by + 19);
      ctx.restore();
    }
  }

  drawEarthquakeOverlay(ctx, pf) {
    if (this.quakeTimer <= 0) return;
    ctx.save();
    // Falling plaster dust puffs from ceiling!
    ctx.fillStyle = 'rgba(168, 162, 158, 0.55)';
    for (let i = 0; i < 14; i++) {
      const px = ((i * 53 + this.elapsed * 35) % this.width);
      const py = ((this.elapsed * 190 + i * 71) % this.height);
      const r = 2 + (i % 3) * 1.6;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawPlungerOverlay(ctx, pf) {
    if (!this.cloggedActive && this.plungerAnim <= 0) return;
    ctx.save();
    const px = pf.nozzleX;
    const pumpDip = this.plungerAnim > 0 ? Math.sin((this.plungerAnim / 0.26) * Math.PI) * 28 : Math.sin(this.elapsed * 6) * 5;
    const cupY = pf.waterY + 4 + pumpDip;

    // Wooden plunger handle
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px, cupY - 92);
    ctx.lineTo(px, cupY - 8);
    ctx.stroke();

    // Classic red rubber suction cup
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(px - 20, cupY + 6);
    ctx.quadraticCurveTo(px - 18, cupY - 14, px, cupY - 14);
    ctx.quadraticCurveTo(px + 18, cupY - 14, px + 20, cupY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawBucketPourOverlay(ctx, pf) {
    const showBucket = Boolean(this.toilet && this.toilet.needsBucketFlush) || this.bucketPourTimer > 0;
    if (!showBucket) return;

    ctx.save();
    const pouring = this.bucketPourTimer > 0;
    if (pouring) {
      const p = 1 - Math.min(1, this.bucketPourTimer / 1.25);
      const bx = pf.toX(0.76);
      const by = pf.rimY - 26;
      const tilt = -1.12 * Math.sin(Math.min(1, p * 1.35) * Math.PI * 0.85);

      // Arcing splash waterfall from tilted red HK bucket straight into the OPEN bowl!
      if (this.lidProgress < 0.35) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
        ctx.lineWidth = 13;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx - 16, by + 4);
        ctx.quadraticCurveTo(pf.toX(0.58), pf.rimY - 6, pf.nozzleX + 4, pf.waterY + 6);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.88)';
        ctx.lineWidth = 5;
        ctx.stroke();
      }

      // Tilted red Hong Kong plastic bucket
      ctx.translate(bx, by);
      ctx.rotate(tilt);
      ctx.fillStyle = '#EF4444';
      ctx.strokeStyle = '#991B1B';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-18, -16);
      ctx.lineTo(18, -16);
      ctx.lineTo(13, 18);
      ctx.lineTo(-13, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // White bucket rim
      ctx.fillStyle = '#FEE2E2';
      ctx.fillRect(-20, -19, 40, 4);
    } else {
      // Vintage HK broken flush lever & yellowed tag near rear of toilet (tr("❌ 壞水箱"))
      if (this.toilet && this.toilet.needsBucketFlush) {
        ctx.save();
        const tagX = pf.toX(0.14);
        const tagY = pf.rimY - 24;
        ctx.fillStyle = '#FEF3C7';
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 1.4;
        this.roundRect(ctx, tagX - 24, tagY - 10, 52, 20, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#B91C1C';
        ctx.font = '800 9.5px ' + canvasFontStack() + ', sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(i18nT('canvas.brokenTank'), tagX + 2, tagY + 0.5);
        ctx.restore();
      }

      // Prominent iconic Hong Kong Red Plastic Bucket (紅膠桶) + Blue Plastic Ladle (水殼)!
      const bx = Math.max(92, pf.toX(0.22));
      const by = pf.floorY - 30;
      ctx.translate(bx, by);

      // Blue HK plastic ladle handle poking out of bucket!
      ctx.save();
      ctx.rotate(-0.42);
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = 1.4;
      this.roundRect(ctx, 4, -40, 6, 26, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Wire bail handle
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -22, 20, Math.PI, 0);
      ctx.stroke();

      // Bold red plastic bucket body with gradient sheen
      const bGrad = ctx.createLinearGradient(-24, 0, 24, 0);
      bGrad.addColorStop(0, '#DC2626');
      bGrad.addColorStop(0.35, '#F87171');
      bGrad.addColorStop(0.7, '#EF4444');
      bGrad.addColorStop(1, '#991B1B');
      ctx.fillStyle = bGrad;
      ctx.strokeStyle = '#7F1D1D';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-25, -22);
      ctx.lineTo(25, -22);
      ctx.lineTo(19, 30);
      ctx.lineTo(-19, 30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Molded white-tinted plastic top lip & shimmering water inside
      ctx.fillStyle = '#FCA5A5';
      this.roundRect(ctx, -27, -25, 54, 6, 3);
      ctx.fill();
      ctx.strokeStyle = '#991B1B';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-20, -19, 40, 5);

      // Subtle molded plastic ribs + crisp HK label
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-21, -8);
      ctx.lineTo(21, -8);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.font = '800 9.5px ' + canvasFontStack() + ', sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(i18nT('canvas.redBucket'), 0, 8);
    }
    ctx.restore();
  }

  drawSevereTurbulenceOverlay(ctx, pf) {
    if (this.severeTurbTimer <= 0) return;
    ctx.save();
    // Subtle flickering amber/red aviation cabin warning strobe along edges
    const pulse = 0.08 + 0.09 * Math.abs(Math.sin(this.elapsed * 11));
    ctx.fillStyle = `rgba(239, 68, 68, ${pulse.toFixed(3)})`;
    ctx.fillRect(0, 0, this.width, this.height);

    // Horizontal motion wind-streak lines emphasizing intense cabin turbulence
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const y = pf.toY(0.18 + i * 0.13);
      const offset = ((this.elapsed * 420 + i * 97) % (this.width + 80)) - 40;
      ctx.beginPath();
      ctx.moveTo(offset, y);
      ctx.lineTo(offset + 42, y + Math.sin(this.elapsed * 12 + i) * 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawPhoneEvent(ctx, pf) {
    if (this.phoneState === 'idle' || (this.phoneState !== 'falling' && this.phoneFade <= 0)) return;
    ctx.save();
    const alpha = this.phoneState === 'falling' ? 1 : Math.min(1, this.phoneFade);
    ctx.globalAlpha = alpha;
    ctx.translate(this.phoneX, this.phoneY);
    ctx.rotate(this.phoneRot);

    // Glossy modern smartphone body
    const pw = 18;
    const ph = 32;
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 4);
    ctx.fill();
    ctx.stroke();

    // Glowing screen
    ctx.fillStyle = this.phoneState === 'caught' ? '#34D399' : '#38BDF8';
    ctx.fillRect(-pw / 2 + 2.5, -ph / 2 + 4, pw - 5, ph - 8);

    // Tiny cracked line if bounced on floor, or heroic sparkles if caught!
    if (this.phoneState === 'floor') {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-4, -6);
      ctx.lineTo(2, 2);
      ctx.lineTo(5, -2);
      ctx.stroke();
    } else if (this.phoneState === 'caught') {
      ctx.fillStyle = '#FEF08A';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✨🙌', 0, -ph / 2 - 6);
    }
    ctx.restore();
  }

  drawRoachEvent(ctx, pf) {
    if (!this.roachActive && this.roachSwatTimer <= 0) return;
    const y = pf.floorY - 4;

    // 1. Draw the cockroach (either live scuttling OR flattened KO trophy!)
    if (this.roachActive) {
      ctx.save();
      const x = this.roachX;

      if (this.roachState === 'squashed') {
        const fade = Math.min(1, this.roachSquashFade / 0.85);
        ctx.globalAlpha = fade;
        ctx.translate(x, y + 2);

        // Splat mark underneath
        ctx.beginPath();
        ctx.ellipse(0, 1, 16, 4.2, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(120, 53, 15, 0.24)';
        ctx.fill();

        // Flattened upside-down roach body
        ctx.beginPath();
        ctx.ellipse(0, 0, 12.5, 3.0, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#78350F';
        ctx.fill();
        ctx.strokeStyle = '#451A03';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Curled little legs pointing upward (KO!)
        ctx.strokeStyle = '#451A03';
        ctx.lineWidth = 1.2;
        for (let i = -1; i <= 1; i++) {
          const lx = i * 4.8;
          ctx.beginPath();
          ctx.moveTo(lx, -1);
          ctx.quadraticCurveTo(lx - 2, -6, lx - 4, -5);
          ctx.moveTo(lx, -1);
          ctx.quadraticCurveTo(lx + 2, -6, lx + 4, -5);
          ctx.stroke();
        }

        // Tiny cartoon "X X" eyes & halo/stars
        ctx.fillStyle = '#FDE047';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('× ×', -5, 1);
        const starOff = Math.sin(this.elapsed * 10) * 3;
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('💫', starOff, -14);
        ctx.restore();
      } else {
        const facing = this.roachDir === 0 ? -1 : this.roachDir;
        const speedMult = this.roachState === 'fleeing' ? 48 : 32;
        const wiggle = Math.sin(this.elapsed * speedMult) * 2.5;

        ctx.translate(x, y);

        // Pulsing clickable floor target ring while entering/paused!
        if (this.roachState === 'paused' || (this.roachState === 'entering' && x <= this.width - 10)) {
          const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 14);
          ctx.beginPath();
          ctx.ellipse(0, 1, 18 + pulse * 5, 6.5 + pulse * 2, 0, 0, Math.PI * 2);
          ctx.strokeStyle = this.roachState === 'paused' && this.roachPauseTimer <= 0.35
            ? `rgba(239, 68, 68, ${0.55 + pulse * 0.4})`
            : `rgba(245, 158, 11, ${0.45 + pulse * 0.4})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.save();
        ctx.scale(facing, 1);

        // 6 little scuttling legs
        ctx.strokeStyle = '#451A03';
        ctx.lineWidth = 1.3;
        for (let i = -1; i <= 1; i++) {
          const lx = i * 4.5;
          const legLift = (i % 2 === 0 ? wiggle : -wiggle) * 0.5;
          ctx.beginPath();
          ctx.moveTo(lx, 0);
          ctx.lineTo(lx - 2, 5 + legLift);
          ctx.moveTo(lx, -1);
          ctx.lineTo(lx + 2, 4.5 - legLift);
          ctx.stroke();
        }

        // Glossy brown oval carapace
        ctx.beginPath();
        ctx.ellipse(0, -1, 10, 4.8, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#78350F';
        ctx.fill();
        ctx.strokeStyle = '#451A03';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Specular shell highlight
        ctx.beginPath();
        ctx.ellipse(-2, -2.5, 4.5, 1.5, -0.1, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(253, 186, 116, 0.45)';
        ctx.fill();

        // Two long twitching antennae
        ctx.strokeStyle = '#451A03';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(9, -2);
        ctx.quadraticCurveTo(15, -7 + wiggle * 0.6, 20, -10 + wiggle);
        ctx.moveTo(9, -1);
        ctx.quadraticCurveTo(15, -3 - wiggle * 0.5, 19, -5 - wiggle * 0.8);
        ctx.stroke();
        ctx.restore();

        // Speed dust lines when bolting away!
        if (this.roachState === 'fleeing') {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-14, -4);
          ctx.lineTo(-26, -4);
          ctx.moveTo(-12, 1);
          ctx.lineTo(-22, 1);
          ctx.stroke();
        }

        // Clickable pulsing tr("?! 拍!") speech bubble when paused!
        if (this.roachState === 'paused') {
          const frac = Math.max(0, Math.min(1, this.roachPauseTimer / Math.max(0.1, this.roachPauseMax)));
          const urgent = this.roachPauseTimer <= 0.35;
          const popScale = 1 + Math.sin(this.elapsed * 18) * (urgent ? 0.09 : 0.05);
          const jitterX = urgent ? (Math.random() - 0.5) * 3 : 0;

          ctx.save();
          ctx.translate(jitterX, -32);
          ctx.scale(popScale, popScale);

          // Bubble drop shadow
          ctx.fillStyle = 'rgba(28, 25, 23, 0.16)';
          ctx.beginPath();
          ctx.roundRect(-27, -13, 54, 27, 9);
          ctx.fill();

          // Speech bubble body
          ctx.fillStyle = urgent ? '#FEF2F2' : '#FFFBEB';
          ctx.strokeStyle = urgent ? '#DC2626' : '#D97706';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-27, -15, 54, 27, 9);
          ctx.fill();
          ctx.stroke();

          // Little bubble pointer tail toward roach
          ctx.beginPath();
          ctx.moveTo(-4, 12);
          ctx.lineTo(0, 17);
          ctx.lineTo(4, 12);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Bold tr("?! 拍!") label
          ctx.fillStyle = urgent ? '#DC2626' : '#B45309';
          ctx.font = '800 12px ' + canvasFontStack() + ', sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(i18nT('canvas.swat'), 0, 0);

          // Shrinking reaction-window bar inside bottom of bubble
          ctx.fillStyle = 'rgba(0,0,0,0.12)';
          ctx.fillRect(-20, 5, 40, 3.5);
          ctx.fillStyle = urgent ? '#EF4444' : '#F59E0B';
          ctx.fillRect(-20, 5, 40 * frac, 3.5);
          ctx.restore();
        }
        ctx.restore();
      }
    }

    // 2. Slipper / Foot Slap Impact Overlay (Hit KO vs Whiff Miss!)
    if (this.roachSwatTimer > 0) {
      const tNorm = 1 - Math.min(1, this.roachSwatTimer / 0.65); // 0 -> 1
      const alpha = this.roachSwatTimer < 0.25 ? this.roachSwatTimer / 0.25 : 1;
      const slamDrop = tNorm < 0.18 ? (1 - tNorm / 0.18) * 34 : 0;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(this.roachSwatX, y - slamDrop);

      if (this.roachSwatHit) {
        // Comic yellow/orange starburst rays
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 2.6;
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2 + 0.2;
          const r1 = 10 + tNorm * 8;
          const r2 = 22 + tNorm * 14;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1 * 0.6);
          ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2 * 0.6);
          ctx.stroke();
        }
      } else {
        // Whiff dust puffs!
        ctx.fillStyle = 'rgba(203, 213, 225, 0.75)';
        ctx.beginPath();
        ctx.arc(-16 - tNorm * 14, -2, 7 * (1 - tNorm * 0.4), 0, Math.PI * 2);
        ctx.arc(16 + tNorm * 14, -2, 6 * (1 - tNorm * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }

      // Cartoon bathroom slipper slapping down!
      ctx.save();
      ctx.rotate(this.roachSwatHit ? -0.18 : 0.22);
      ctx.fillStyle = '#0EA5E9';
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-20, -10, 40, 12, 6);
      ctx.fill();
      ctx.stroke();
      // Slipper strap
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.roundRect(-6, -15, 16, 7, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Comic impact stamp
      ctx.font = '900 14px ' + canvasFontStack() + ', sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#FFFFFF';
      const stamp = this.roachSwatHit ? tr('💥 啪！KO!') : tr('💨 拍空！');
      ctx.strokeText(stamp, 0, -24 - tNorm * 10);
      ctx.fillStyle = this.roachSwatHit ? '#DC2626' : '#64748B';
      ctx.fillText(stamp, 0, -24 - tNorm * 10);
      ctx.restore();
    }
  }

  drawBathroomBg(ctx) {
    const id = this.toilet ? this.toilet.id : 'classic';
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);

    if (id === 'seaside') {
      // Sunny coastal sky + ocean horizon!
      grad.addColorStop(0, '#7DD3FC');
      grad.addColorStop(0.56, '#E0F2FE');
      grad.addColorStop(0.62, '#38BDF8');
      grad.addColorStop(1, '#0369A1');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      // Warm sun & distant seagull clouds
      ctx.beginPath();
      ctx.arc(this.width * 0.80, this.height * 0.22, 26, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.fill();
      return;
    }

    if (id === 'marathon') {
      // Dim grimy blue-grey portable plastic toilet walls!
      grad.addColorStop(0, '#334155');
      grad.addColorStop(1, '#1E293B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      // Grimy mottled smudges + plastic ribs
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 2;
      for (let x = 24; x < this.width; x += 56) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
        ctx.stroke();
      }
      // Buzzing cartoon flies circling around the portable toilet!
      const t = performance.now() * 0.004;
      ctx.fillStyle = '#E2E8F0';
      for (let i = 0; i < 4; i++) {
        const fx = this.width * (0.28 + i * 0.16) + Math.sin(t * (1.4 + i * 0.3) + i * 2) * 28;
        const fy = this.height * (0.34 + (i % 2) * 0.15) + Math.cos(t * (2.1 + i * 0.4)) * 18;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (id === 'oldschool') {
      // Vintage Hong Kong retro mint-green square ceramic tiles!
      grad.addColorStop(0, '#DCFCE7');
      grad.addColorStop(1, '#BBF7D0');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.strokeStyle = 'rgba(101, 130, 112, 0.24)';
      ctx.lineWidth = 1.2;
      const tile = 32;
      ctx.beginPath();
      for (let x = 0; x < this.width; x += tile) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
      }
      for (let y = 0; y < this.height; y += tile) {
        ctx.moveTo(0, y);
        ctx.lineTo(this.width, y);
      }
      ctx.stroke();
      return;
    }

    if (id === 'japanese') {
      // Luxury Tokyo warm stone & cedar-wood minimalist spa background!
      grad.addColorStop(0, '#FAF7F2');
      grad.addColorStop(1, '#EDE5D8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      // Warm vertical cedar slat accent
      ctx.strokeStyle = 'rgba(180, 145, 105, 0.15)';
      ctx.lineWidth = 1;
      for (let x = 0; x < this.width; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
        ctx.stroke();
      }
      return;
    }

    grad.addColorStop(0, '#FBF8F3');
    grad.addColorStop(1, '#EFE9DF');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle warm ceramic wall tiles
    ctx.strokeStyle = 'rgba(180, 165, 148, 0.16)';
    ctx.lineWidth = 1;
    const tile = 44;
    ctx.beginPath();
    for (let x = 0; x < this.width; x += tile) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }
    for (let y = 0; y < this.height; y += tile) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }
    ctx.stroke();
  }

  drawToiletBack(ctx, pf) {
    const t = this.toilet;
    ctx.save();

    if (!t.isOpenSea) {
      // Bathroom floor base line
      ctx.beginPath();
      ctx.moveTo(pf.left - 24, pf.floorY);
      ctx.lineTo(pf.left + pf.width + 24, pf.floorY);
      ctx.strokeStyle = 'rgba(148, 138, 126, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (t.id === 'squat') {
      this.drawSquatToiletBack(ctx, pf);
    } else if (t.id === 'airplane') {
      this.drawAirplaneToiletBack(ctx, pf);
    } else if (t.id === 'marathon') {
      this.drawMarathonToiletBack(ctx, pf);
    } else if (t.id === 'seaside') {
      this.drawSeasidePierBack(ctx, pf);
    } else {
      this.drawWesternCrossSectionBack(ctx, pf, t);
    }

    // Subtle splash danger line right below seat opening (omitted on waterless dry pits!)
    if (!t.isDryPit) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pf.toX(0.34), pf.buttDangerY);
      ctx.lineTo(pf.toX(0.76), pf.buttDangerY);
      ctx.strokeStyle = this.buttShockTimer > 0
        ? 'rgba(14, 165, 233, 0.95)'
        : 'rgba(14, 165, 233, 0.28)';
      ctx.lineWidth = this.buttShockTimer > 0 ? 2.5 : 1.4;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  drawMarathonToiletBack(ctx, pf) {
    const x = (nx) => pf.toX(nx);
    ctx.save();

    // Molded dark blue-grey portable plastic squat base enclosing a DRY holding pit underneath!
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2;
    this.roundRect(ctx, x(0.04), pf.rimY, x(0.96) - x(0.04), pf.floorY - pf.rimY, 8);
    ctx.fill();
    ctx.stroke();

    // Raised plastic squat deck footrest plates on left & right of the drop hole
    ctx.fillStyle = '#64748B';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.6;
    this.roundRect(ctx, x(0.05), pf.rimY - 5, x(0.28) - x(0.05), 11, 4);
    ctx.fill();
    ctx.stroke();
    this.roundRect(ctx, x(0.66), pf.rimY - 5, x(0.95) - x(0.66), 11, 4);
    ctx.fill();
    ctx.stroke();

    // Anti-slip molded plastic tread ridges on the right footrest (where feet plant!)
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
    ctx.lineWidth = 1.6;
    for (let nx = 0.70; nx <= 0.88; nx += 0.045) {
      ctx.beginPath();
      ctx.moveTo(x(nx), pf.rimY - 3);
      ctx.lineTo(x(nx), pf.rimY + 3);
      ctx.stroke();
    }

    // Deep DRY dark holding pit cavity (ZERO water!)
    const pitGrad = ctx.createLinearGradient(0, pf.rimY, 0, pf.basinBottomY);
    pitGrad.addColorStop(0, '#1E293B');
    pitGrad.addColorStop(0.6, '#0F172A');
    pitGrad.addColorStop(1, '#090D16');
    ctx.fillStyle = pitGrad;
    ctx.beginPath();
    ctx.moveTo(x(0.28), pf.rimY + 2);
    ctx.lineTo(x(0.66), pf.rimY + 2);
    ctx.lineTo(x(0.69), pf.basinBottomY);
    ctx.lineTo(x(0.25), pf.basinBottomY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Subtle dry pit bottom plastic floor line
    ctx.beginPath();
    ctx.moveTo(x(0.25), pf.basinBottomY);
    ctx.lineTo(x(0.69), pf.basinBottomY);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Faint cartoon greenish stink waves rising from the dry pit!
    const t = performance.now() * 0.0028;
    ctx.strokeStyle = 'rgba(132, 204, 22, 0.24)';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const sx = x(0.36 + i * 0.11);
      const baseY = pf.basinBottomY - 14 - ((t * 16 + i * 18) % 44);
      ctx.beginPath();
      ctx.moveTo(sx, baseY + 14);
      ctx.quadraticCurveTo(sx - 5, baseY + 7, sx, baseY);
      ctx.quadraticCurveTo(sx + 5, baseY - 7, sx, baseY - 14);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawSeasidePierBack(ctx, pf) {
    const x = (nx) => pf.toX(nx);
    ctx.save();
    // Wooden pier pilings plunging into the open sea
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 1.6;
    ctx.fillRect(x(0.08), pf.rimY + 10, 14, this.height - pf.rimY);
    ctx.strokeRect(x(0.08), pf.rimY + 10, 14, this.height - pf.rimY);
    ctx.fillRect(x(0.82), pf.rimY + 10, 14, this.height - pf.rimY);
    ctx.strokeRect(x(0.82), pf.rimY + 10, 14, this.height - pf.rimY);

    // Left and right wooden pier deck planks with open squat gap in the middle!
    ctx.fillStyle = '#A16207';
    ctx.strokeStyle = '#713F12';
    ctx.lineWidth = 1.8;
    this.roundRect(ctx, -10, pf.rimY - 6, x(0.30) + 10, 16, 4);
    ctx.fill();
    ctx.stroke();

    this.roundRect(ctx, x(0.64), pf.rimY - 6, this.width - x(0.64) + 10, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Authentic side-view ceramic toilet cross-section (Classic, American, German) — NO water tank!
   * Uses u in [0..1] mapped cleanly from rimY to floorY so proportions match a real porcelain toilet.
   */
  drawWesternCrossSectionBack(ctx, pf, t) {
    const x = (nx) => pf.toX(nx);
    const ty = (u) => pf.rimY + u * (pf.floorY - pf.rimY);

    ctx.save();
    // 1. Outer porcelain silhouette with realistic sweeping front nose & pedestal
    ctx.beginPath();
    ctx.moveTo(x(0.06), ty(0.0));
    ctx.lineTo(x(0.90), ty(0.0));
    // Front rim rounded nose
    ctx.bezierCurveTo(x(0.93), ty(0.0), x(0.93), ty(0.14), x(0.89), ty(0.24));
    // Sweeping cantilevered front under-bowl curving down to pedestal
    ctx.bezierCurveTo(x(0.83), ty(0.43), x(0.75), ty(0.52), x(0.74), ty(0.68));
    // Front pedestal foot down to floor
    ctx.lineTo(x(0.77), ty(1.0));
    ctx.lineTo(x(0.18), ty(1.0));
    // Rear pedestal curving cleanly up behind S-trap
    ctx.bezierCurveTo(x(0.18), ty(0.80), x(0.16), ty(0.67), x(0.18), ty(0.52));
    ctx.bezierCurveTo(x(0.14), ty(0.35), x(0.07), ty(0.25), x(0.06), ty(0.12));
    ctx.closePath();

    ctx.shadowColor = 'rgba(55, 48, 42, 0.14)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    const shellGrad = ctx.createLinearGradient(x(0.06), ty(0.0), x(0.92), ty(1.0));
    if (t.needsBucketFlush) {
      // Authentic vintage HK aged ivory/cream ceramic
      shellGrad.addColorStop(0, '#E3D8C3');
      shellGrad.addColorStop(0.45, '#F2EBD9');
      shellGrad.addColorStop(1, '#CFC3AC');
    } else if (t.hasBidet) {
      // Sleek bright pearl-white modern Japanese Washlet ceramic
      shellGrad.addColorStop(0, '#E2F2FA');
      shellGrad.addColorStop(0.45, '#FFFFFF');
      shellGrad.addColorStop(1, '#DCEAF2');
    } else {
      shellGrad.addColorStop(0, '#EBE7DF');
      shellGrad.addColorStop(0.45, '#F9F7F3');
      shellGrad.addColorStop(1, '#DED9D0');
    }
    ctx.fillStyle = shellGrad;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = t.needsBucketFlush ? '#A69882' : t.hasBidet ? '#94C5DB' : '#BDB6AC';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 2. Hollow architectural cutaway cavities inside ceramic base
    // 2a. Front under-bowl pedestal cavity
    ctx.beginPath();
    ctx.moveTo(x(0.47), ty(0.96));
    ctx.lineTo(x(0.47), ty(0.83));
    ctx.bezierCurveTo(x(0.58), ty(0.80), x(0.66), ty(0.60), x(0.74), ty(0.45));
    ctx.bezierCurveTo(x(0.72), ty(0.62), x(0.73), ty(0.80), x(0.745), ty(0.96));
    ctx.closePath();
    const cavGrad1 = ctx.createLinearGradient(x(0.47), ty(0.46), x(0.75), ty(0.96));
    cavGrad1.addColorStop(0, '#9E9890');
    cavGrad1.addColorStop(0.55, '#C6C0B7');
    cavGrad1.addColorStop(1, '#DCD7CE');
    ctx.fillStyle = cavGrad1;
    ctx.fill();

    // 2b. Rear arch cavity around S-trap
    ctx.beginPath();
    ctx.moveTo(x(0.195), ty(0.96));
    ctx.bezierCurveTo(x(0.18), ty(0.71), x(0.14), ty(0.42), x(0.24), ty(0.30));
    ctx.bezierCurveTo(x(0.32), ty(0.24), x(0.37), ty(0.37), x(0.41), ty(0.54));
    ctx.lineTo(x(0.44), ty(0.84));
    ctx.lineTo(x(0.44), ty(0.96));
    ctx.closePath();
    const cavGrad2 = ctx.createLinearGradient(x(0.16), ty(0.30), x(0.43), ty(0.96));
    cavGrad2.addColorStop(0, '#8A847C');
    cavGrad2.addColorStop(0.5, '#B8B2AA');
    cavGrad2.addColorStop(1, '#D5D0C7');
    ctx.fillStyle = cavGrad2;
    ctx.fill();

    // 2c. Left upper hollow flush distribution chamber (no tank above)
    ctx.beginPath();
    ctx.moveTo(x(0.085), ty(0.04));
    ctx.lineTo(x(0.315), ty(0.04));
    ctx.bezierCurveTo(x(0.33), ty(0.10), x(0.33), ty(0.17), x(0.305), ty(0.18));
    ctx.lineTo(x(0.085), ty(0.18));
    ctx.closePath();
    const rimBoxGrad = ctx.createLinearGradient(x(0.085), ty(0.04), x(0.085), ty(0.19));
    rimBoxGrad.addColorStop(0, '#6E6963');
    rimBoxGrad.addColorStop(1, '#A9A39A');
    ctx.fillStyle = rimBoxGrad;
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 2d. Right front rim hollow flush duct cutout
    ctx.beginPath();
    ctx.moveTo(x(0.845), ty(0.03));
    ctx.lineTo(x(0.89), ty(0.03));
    ctx.lineTo(x(0.885), ty(0.11));
    ctx.lineTo(x(0.845), ty(0.11));
    ctx.closePath();
    ctx.fillStyle = '#6E6963';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // 3. Inner Ceramic Bowl & Authentic S-Trap Pipe Cavity!
    ctx.beginPath();
    if (t.id === 'german') {
      const sh = t.shelf;
      ctx.moveTo(x(0.315), ty(0.03));
      ctx.lineTo(x(0.84), ty(0.03));
      ctx.bezierCurveTo(x(0.84), ty(0.28), x(0.82), ty(0.60), x(0.75), ty(0.79));
      ctx.bezierCurveTo(x(0.67), ty(0.86), x(0.57), ty(0.85), x(0.45), ty(0.83));
      ctx.bezierCurveTo(x(0.35), ty(0.81), x(0.32), ty(0.63), x(0.28), ty(0.59));
      ctx.bezierCurveTo(x(0.23), ty(0.55), x(0.22), ty(0.67), x(0.23), ty(0.97));
      ctx.lineTo(x(0.31), ty(0.97));
      ctx.bezierCurveTo(x(0.31), ty(0.76), x(0.30), ty(0.71), x(0.33), ty(0.73));
      ctx.bezierCurveTo(x(0.37), ty(0.77), x(0.46), ty(0.77), x(0.56), ty(0.73));
      ctx.lineTo(x(sh.x2), pf.toY(sh.y2));
      ctx.lineTo(x(sh.x1), pf.toY(sh.y1));
      ctx.closePath();
    } else {
      ctx.moveTo(x(0.325), ty(0.03));
      ctx.lineTo(x(0.84), ty(0.03));
      ctx.bezierCurveTo(x(0.82), ty(0.27), x(0.75), ty(0.49), x(0.66), ty(0.64));
      ctx.bezierCurveTo(x(0.58), ty(0.77), x(0.52), ty(0.83), x(0.44), ty(0.83));
      ctx.bezierCurveTo(x(0.34), ty(0.82), x(0.32), ty(0.60), x(0.27), ty(0.55));
      ctx.bezierCurveTo(x(0.22), ty(0.52), x(0.21), ty(0.64), x(0.22), ty(0.97));
      ctx.lineTo(x(0.305), ty(0.97));
      ctx.bezierCurveTo(x(0.30), ty(0.76), x(0.285), ty(0.66), x(0.31), ty(0.65));
      ctx.bezierCurveTo(x(0.34), ty(0.64), x(0.36), ty(0.74), x(0.42), ty(0.74));
      ctx.lineTo(x(0.345), ty(0.27));
      ctx.closePath();
    }

    const bowlGrad = ctx.createLinearGradient(x(0.32), ty(0.02), x(0.84), ty(0.84));
    bowlGrad.addColorStop(0, '#D2CDC5');
    bowlGrad.addColorStop(0.35, '#F2EFEA');
    bowlGrad.addColorStop(0.78, '#FAF8F5');
    bowlGrad.addColorStop(1, '#DED9D1');
    ctx.fillStyle = bowlGrad;
    ctx.fill();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    if (t.hasShelf && t.shelf) {
      const sh = t.shelf;
      const sx1 = x(sh.x1), sy1 = pf.toY(sh.y1), sx2 = x(sh.x2), sy2 = pf.toY(sh.y2);
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = '#A8A29E';
      ctx.stroke();

      ctx.font = '700 10px ' + canvasFontStack() + ', sans-serif';
      ctx.fillStyle = '#57534E';
      ctx.textAlign = 'center';
      ctx.fillText(i18nT('canvas.germanShelf'), (sx1 + sx2) * 0.5, (sy1 + sy2) * 0.5 + 14);
    }

    ctx.restore();
  }

  drawSquatToiletBack(ctx, pf) {
    const x = (nx) => pf.toX(nx);
    const y = (ny) => pf.toY(ny);
    const slabX = x(0.04);
    const slabY = pf.rimY;
    const slabW = pf.width * 0.92;
    const slabH = pf.floorY - pf.rimY;

    ctx.save();
    // Floor tile slab cross-section surrounding embedded squat bowl
    ctx.fillStyle = '#E5DFD6';
    ctx.fillRect(slabX, slabY, slabW, slabH);

    // Clip hatch lines strictly inside floor slab so zero lines ever leak out!
    ctx.save();
    ctx.beginPath();
    ctx.rect(slabX, slabY, slabW, slabH);
    ctx.clip();
    ctx.strokeStyle = 'rgba(148, 138, 126, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = -2; i < 16; i++) {
      const sx = slabX + i * 24;
      ctx.moveTo(sx, slabY);
      ctx.lineTo(sx - slabH * 0.7, slabY + slabH);
    }
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#C7BFB4';
    ctx.lineWidth = 2;
    ctx.strokeRect(slabX, slabY, slabW, slabH);

    // Raised front splash hood on the right (classic Asian squat toilet!)
    ctx.beginPath();
    ctx.moveTo(x(0.76), pf.rimY);
    ctx.quadraticCurveTo(x(0.83), pf.rimY - 26, x(0.90), pf.rimY);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#BDB6AC';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Embedded porcelain squat trough + rear P-trap cutaway
    ctx.beginPath();
    ctx.moveTo(x(0.26), pf.rimY);
    ctx.lineTo(x(0.83), pf.rimY);
    ctx.bezierCurveTo(x(0.77), y(0.73), x(0.67), y(0.77), x(0.62), y(0.825));
    ctx.bezierCurveTo(x(0.58), y(0.89), x(0.50), y(0.91), x(0.39), y(0.905));
    ctx.bezierCurveTo(x(0.31), y(0.89), x(0.28), y(0.82), x(0.24), y(0.81));
    ctx.bezierCurveTo(x(0.18), y(0.80), x(0.17), y(0.86), x(0.18), pf.floorY);
    ctx.lineTo(x(0.26), pf.floorY);
    ctx.bezierCurveTo(x(0.25), y(0.87), x(0.26), y(0.85), x(0.29), y(0.86));
    ctx.lineTo(x(0.32), y(0.75));
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, pf.rimY, 0, y(0.91));
    grad.addColorStop(0, '#F8F6F2');
    grad.addColorStop(1, '#DCD7CE');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = '#A8A29E';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  drawAirplaneToiletBack(ctx, pf) {
    const x = (nx) => pf.toX(nx);
    const ty = (u) => pf.rimY + u * (pf.floorY - pf.rimY);
    ctx.save();

    // Cabin shroud housing (metallic side cutaway)
    ctx.beginPath();
    ctx.moveTo(x(0.12), ty(0.0));
    ctx.lineTo(x(0.86), ty(0.0));
    ctx.bezierCurveTo(x(0.88), ty(0.20), x(0.82), ty(0.44), x(0.74), ty(0.64));
    ctx.lineTo(x(0.74), ty(1.0));
    ctx.lineTo(x(0.18), ty(1.0));
    ctx.lineTo(x(0.18), ty(0.50));
    ctx.bezierCurveTo(x(0.14), ty(0.32), x(0.12), ty(0.16), x(0.12), ty(0.0));
    ctx.closePath();

    const metalGrad = ctx.createLinearGradient(x(0.12), ty(0.0), x(0.86), ty(1.0));
    metalGrad.addColorStop(0, '#CBD5E1');
    metalGrad.addColorStop(0.5, '#E2E8F0');
    metalGrad.addColorStop(1, '#94A3B8');
    ctx.fillStyle = metalGrad;
    ctx.fill();
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner stainless funnel + vacuum valve chamber
    ctx.beginPath();
    ctx.moveTo(x(0.30), ty(0.03));
    ctx.lineTo(x(0.80), ty(0.03));
    ctx.lineTo(x(0.65), pf.baseWaterY + 4);
    ctx.lineTo(x(0.58), pf.basinBottomY);
    ctx.lineTo(x(0.42), pf.basinBottomY);
    ctx.lineTo(x(0.36), pf.baseWaterY + 4);
    ctx.closePath();

    const innerGrad = ctx.createLinearGradient(x(0.30), ty(0.04), x(0.80), pf.basinBottomY);
    innerGrad.addColorStop(0, '#94A3B8');
    innerGrad.addColorStop(0.45, '#F1F5F9');
    innerGrad.addColorStop(1, '#CBD5E1');
    ctx.fillStyle = innerGrad;
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Bottom vacuum suction pipe leading left
    ctx.beginPath();
    ctx.moveTo(x(0.42), pf.basinBottomY);
    ctx.lineTo(x(0.56), pf.basinBottomY);
    ctx.lineTo(x(0.56), ty(0.95));
    ctx.lineTo(x(0.20), ty(0.95));
    ctx.lineTo(x(0.20), ty(0.88));
    ctx.lineTo(x(0.42), ty(0.88));
    ctx.closePath();
    ctx.fillStyle = '#475569';
    ctx.fill();

    // Flapper valve bar
    ctx.beginPath();
    ctx.moveTo(x(0.41), pf.basinBottomY);
    ctx.lineTo(x(0.59), pf.basinBottomY);
    ctx.strokeStyle = this.flushing ? '#38BDF8' : '#1E293B';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.restore();
  }

  drawWaterBody(ctx, pf, isBackPass) {
    const t = this.toilet;
    if (t && t.isDryPit) return; // Waterless dry pit — zero water!
    const x = (nx) => pf.toX(nx);
    const ty = (u) => pf.rimY + u * (pf.floorY - pf.rimY);
    const leftX = pf.poolLeftX;
    const rightX = pf.poolRightX;
    const poolW = rightX - leftX;
    const baseY = pf.waterY;
    const bottomY = pf.basinBottomY;
    const count = this.waterNodeCount;

    ctx.save();
    ctx.beginPath();

    if (t.isOpenSea) {
      // Full edge-to-edge open ocean with rolling swells!
      ctx.moveTo(0, this.height);
      ctx.lineTo(0, baseY);
      for (let i = 0; i < count; i++) {
        const u = i / (count - 1);
        const wx = u * this.width;
        const oceanSwell = Math.sin(this.oceanWavePhase * 2.2 - u * 6.5) * (4.5 + (this.oceanWaveSurge || 0) * 0.25);
        const wy = baseY + this.waterNodes[i].h + oceanSwell;
        ctx.lineTo(wx, wy);
      }
      ctx.lineTo(this.width, this.height);
      ctx.closePath();
    } else if (t.isPortaPotty) {
      // Flat rectangular blue chemical holding tank inside Marathon portable toilet
      ctx.moveTo(leftX, bottomY);
      ctx.lineTo(leftX, baseY);
      for (let i = 0; i < count; i++) {
        const u = i / (count - 1);
        const wx = leftX + u * poolW;
        const wy = baseY + this.waterNodes[i].h + Math.sin(this.elapsed * 2.4 + u * 7) * 1.4;
        ctx.lineTo(wx, wy);
      }
      ctx.lineTo(rightX, bottomY);
      ctx.closePath();
    } else if (t.id === 'airplane') {
      ctx.moveTo(x(0.42), bottomY);
      ctx.lineTo(leftX, baseY);
      for (let i = 0; i < count; i++) {
        const u = i / (count - 1);
        const wx = leftX + u * poolW;
        const wy = baseY + this.waterNodes[i].h + Math.sin(this.elapsed * 2.8 + u * 7) * 1.6;
        ctx.lineTo(wx, wy);
      }
      ctx.lineTo(x(0.58), bottomY);
      ctx.closePath();
    } else if (t.id === 'german') {
      ctx.moveTo(x(0.32), ty(0.67));
      ctx.bezierCurveTo(x(0.35), ty(0.80), x(0.45), bottomY, x(0.56), bottomY);
      ctx.lineTo(x(0.72), bottomY);
      ctx.bezierCurveTo(x(0.78), bottomY - 6, x(0.80), baseY + 12, rightX, baseY);
      for (let i = count - 1; i >= 0; i--) {
        const u = i / (count - 1);
        const wx = leftX + u * poolW;
        const wy = baseY + this.waterNodes[i].h + Math.sin(this.elapsed * 2.6 + u * 7.5) * 1.5;
        ctx.lineTo(wx, wy);
      }
      ctx.lineTo(x(0.56), ty(0.73));
      ctx.bezierCurveTo(x(0.45), ty(0.76), x(0.37), ty(0.72), x(0.32), ty(0.67));
      ctx.closePath();
    } else {
      // Water body follows the bowl's actual wall polylines so it can never
      // spill outside the bowl frame (squat bowls have no weir to anchor to).
      const basinNormY = t.basinBottomY;
      const wallXAt = (wall, ny, inset) => pf.toX(this.sampleWallX(wall, ny)) + inset;
      const leftSurfX = wallXAt(t.leftWall, pf.waterNormY, 1);
      const rightSurfX = wallXAt(t.rightWall, pf.waterNormY, -1);
      ctx.moveTo(leftSurfX, baseY);
      for (let i = 0; i < count; i++) {
        const u = i / (count - 1);
        const wx = leftSurfX + u * (rightSurfX - leftSurfX);
        const idleWave = Math.sin(this.elapsed * 2.6 + u * 7.5) * 1.5;
        const wy = baseY + this.waterNodes[i].h + idleWave;
        ctx.lineTo(wx, wy);
      }
      // Right wall down to the basin floor
      for (let s = 1; s <= 4; s++) {
        const ny = pf.waterNormY + (basinNormY - pf.waterNormY) * (s / 4);
        ctx.lineTo(wallXAt(t.rightWall, ny, -1), pf.toY(ny));
      }
      // Basin floor, then left wall back up
      ctx.lineTo(wallXAt(t.leftWall, basinNormY, 1), bottomY);
      for (let s = 3; s >= 1; s--) {
        const ny = pf.waterNormY + (basinNormY - pf.waterNormY) * (s / 4);
        ctx.lineTo(wallXAt(t.leftWall, ny, 1), pf.toY(ny));
      }
      ctx.closePath();
    }

    if (isBackPass) {
      const grad = ctx.createLinearGradient(0, baseY, 0, bottomY);
      grad.addColorStop(0, t.waterColor);
      grad.addColorStop(1, t.waterDeepColor);
      ctx.fillStyle = grad;
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
      ctx.fill();

      ctx.beginPath();
      const genericWalls = !t.isOpenSea && !t.isPortaPotty && t.id !== 'airplane' && t.id !== 'german';
      const surfLeftX = genericWalls ? pf.toX(this.sampleWallX(t.leftWall, pf.waterNormY)) + 1 : leftX;
      const surfRightX = genericWalls ? pf.toX(this.sampleWallX(t.rightWall, pf.waterNormY)) - 1 : rightX;
      for (let i = 0; i < count; i++) {
        const u = i / (count - 1);
        const wx = surfLeftX + u * (surfRightX - surfLeftX);
        const idleWave = Math.sin(this.elapsed * 2.6 + u * 7.5) * 1.5;
        const wy = baseY + this.waterNodes[i].h + idleWave;
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawStoolPiece(ctx, piece, pf) {
    const rawNodes = piece.nodes;
    if (!rawNodes || rawNodes.length === 0) return;
    const nodes = rawNodes.filter((n) => !n.exitedPipe);
    if (nodes.length === 0) return;
    const st = piece.stool || this.stool;
    const fillColor = this.dragonfruitActive ? '#BE185D' : st.color;
    const shadowColor = this.dragonfruitActive ? '#831843' : st.shadow;
    const highlightColor = this.dragonfruitActive ? '#FB7185' : st.highlight;

    ctx.save();
    // Clip smoothly at drain exit so flushing logs disappear cleanly down the pipe!
    if (pf) {
      ctx.beginPath();
      if (this.toilet.id === 'airplane') {
        ctx.rect(pf.toX(0.18), 0, this.width, pf.floorY + 12);
      } else if (this.toilet.isOpenSea) {
        ctx.rect(0, 0, this.width, this.height);
      } else {
        ctx.rect(0, 0, this.width, pf.floorY + 2);
      }
      ctx.clip();
    }

    // 1. Soft dark warm cartoon outline pass (gives plump mascot-like volume!)
    if (nodes.length > 1) {
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        if (Math.hypot(b.x - a.x, b.y - a.y) > (a.r + b.r) * 3.2) continue;
        ctx.beginPath();
        ctx.moveTo(a.x + 1, a.y + 1.5);
        ctx.lineTo(b.x + 1, b.y + 1.5);
        ctx.lineCap = 'round';
        ctx.lineWidth = (a.r + b.r) + 3.2;
        ctx.strokeStyle = shadowColor;
        ctx.stroke();
      }
    }
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      ctx.beginPath();
      ctx.arc(n.x + 1, n.y + 1.5, n.r + 1.6, 0, Math.PI * 2);
      ctx.fillStyle = shadowColor;
      ctx.fill();
    }

    // 2. Main plump body pass
    if (nodes.length > 1) {
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        if (Math.hypot(b.x - a.x, b.y - a.y) > (a.r + b.r) * 3.2) continue;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineCap = 'round';
        ctx.lineWidth = (a.r + b.r);
        ctx.strokeStyle = fillColor;
        ctx.stroke();
      }
    }

    // 3. Continuous warm highlight ribbon along upper-left contour (3D glossy sheen!)
    if (nodes.length > 1) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        if (Math.hypot(b.x - a.x, b.y - a.y) > (a.r + b.r) * 3.2) continue;
        ctx.beginPath();
        ctx.moveTo(a.x - a.r * 0.28, a.y - a.r * 0.2);
        ctx.lineTo(b.x - b.r * 0.28, b.y - b.r * 0.2);
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(2.2, (a.r + b.r) * 0.28);
        ctx.strokeStyle = highlightColor;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Plump rounded node highlights + cute creamy specular glints
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = fillColor;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(n.x - n.r * 0.26, n.y - n.r * 0.22, Math.max(1.8, n.r * 0.42), 0, Math.PI * 2);
      ctx.fillStyle = highlightColor;
      ctx.globalAlpha = 0.58;
      ctx.fill();

      // Cute glossy mascot-style specular dot on every few nodes or pellets
      if (i % 2 === 0 || nodes.length <= 3) {
        ctx.beginPath();
        ctx.arc(n.x - n.r * 0.34, n.y - n.r * 0.32, Math.max(1.1, n.r * 0.16), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
        ctx.globalAlpha = 1;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Tiny black dragonfruit seeds dotted on vibrant red dragonfruit stool!
      if (n.dragonSeeds) {
        ctx.fillStyle = '#1E1B4B';
        for (const s of n.dragonSeeds) {
          ctx.beginPath();
          ctx.arc(n.x + s.ox * n.r * 0.65, n.y + s.oy * n.r * 0.65, 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Hidden Easter Egg: Intact undigested Enoki mushroom (tr("聽日見")金菇) poking out!
      if (n.enoki) {
        const e = n.enoki;
        const baseAngle = (e.side > 0 ? 0 : Math.PI) + e.angle;
        const startX = n.x + Math.cos(baseAngle) * (n.r * 0.52);
        const startY = n.y + Math.sin(baseAngle) * (n.r * 0.52);
        const tipX = startX + Math.cos(baseAngle) * e.len;
        const tipY = startY + Math.sin(baseAngle) * e.len - 2;
        const ctrlX = (startX + tipX) * 0.5 - Math.sin(baseAngle) * 3.5 * e.side;
        const ctrlY = (startY + tipY) * 0.5 + Math.cos(baseAngle) * 2.5;

        // Slender pale-cream stem
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
        ctx.strokeStyle = '#C7B88A';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.strokeStyle = '#FEFCE8';
        ctx.lineWidth = 2.0;
        ctx.stroke();

        // Cute tiny rounded enoki mushroom cap
        ctx.beginPath();
        ctx.ellipse(tipX, tipY, e.capR * 1.15, e.capR * 0.85, baseAngle, 0, Math.PI * 2);
        ctx.fillStyle = '#FEF08A';
        ctx.fill();
        ctx.strokeStyle = '#B8A05E';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Hidden Easter Egg: Intact undigested golden corn kernel (tr("粒粒粟米")!)
      if (n.corn) {
        const c = n.corn;
        const cx = n.x + c.ox * n.r * 0.62;
        const cy = n.y + c.oy * n.r * 0.62;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(c.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, c.size * 1.15, c.size * 0.85, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FACC15';
        ctx.fill();
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 0.9;
        ctx.stroke();
        // Little glossy corn highlight
        ctx.beginPath();
        ctx.ellipse(-c.size * 0.25, -c.size * 0.2, c.size * 0.35, c.size * 0.22, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FEF9C3';
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  drawToiletPaper(ctx, pf) {
    ctx.save();
    if (pf) {
      ctx.beginPath();
      if (this.toilet.id === 'airplane') {
        ctx.rect(pf.toX(0.18), 0, this.width, pf.floorY + 12);
      } else {
        ctx.rect(0, 0, this.width, pf.floorY + 2);
      }
      ctx.clip();
    }

    for (const tp of this.tpPieces) {
      const visible = tp.nodes.filter((n) => !n.exitedPipe);
      if (visible.length === 0) continue;

      if (tp.isSock) {
        // Comical sacrificed grey ankle sock (from Out-of-Toilet-Paper Easter egg!)
        if (visible.length >= 2) {
          const a = visible[0], b = visible[1];
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.lineCap = 'round';
          ctx.lineWidth = (a.r + b.r) * 0.95;
          ctx.strokeStyle = '#94A3B8';
          ctx.stroke();
        }
        for (let idx = 0; idx < visible.length; idx++) {
          const n = visible[idx];
          ctx.beginPath();
          ctx.ellipse(n.x, n.y, n.r * 1.12, n.r * 0.82, tp.rot || 0, 0, Math.PI * 2);
          ctx.fillStyle = idx === 0 ? '#CBD5E1' : '#94A3B8';
          ctx.fill();
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 1.3;
          ctx.stroke();
          // Ribbed cuff stripe on one end
          if (idx === 1) {
            ctx.beginPath();
            ctx.moveTo(n.x - 3, n.y - n.r * 0.6);
            ctx.lineTo(n.x - 3, n.y + n.r * 0.6);
            ctx.strokeStyle = '#EF4444';
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }
        continue;
      }

      // Draw crumpled soft white tissue lobes joined together
      if (visible.length >= 2) {
        const a = visible[0], b = visible[1];
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineCap = 'round';
        ctx.lineWidth = (a.r + b.r) * 0.92;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
      }

      for (const n of visible) {
        ctx.beginPath();
        ctx.ellipse(n.x, n.y, n.r * 1.15, n.r * 0.78, tp.rot || 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Subtle paper crinkle crease
        ctx.beginPath();
        ctx.moveTo(n.x - n.r * 0.45, n.y - 1);
        ctx.quadraticCurveTo(n.x, n.y + 2, n.x + n.r * 0.45, n.y - 1);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Faint realistic smudge hint on early wipes (snowy clean on the final wipe!)
      if (tp.stainAmt > 0.12 && visible[0]) {
        const c = visible[0];
        ctx.beginPath();
        ctx.arc(c.x + 2, c.y, Math.max(2, c.r * 0.36 * tp.stainAmt), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(139, 90, 43, ${(0.32 * tp.stainAmt).toFixed(2)})`;
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawFlushStream(ctx, pf) {
    const pipe = this.getFlushPipePath(pf);
    ctx.save();
    ctx.beginPath();
    if (this.toilet.id === 'airplane') {
      ctx.rect(pf.toX(0.18), 0, this.width, pf.floorY + 12);
    } else {
      ctx.rect(0, 0, this.width, pf.floorY + 2);
    }
    ctx.clip();

    // Subtle rushing blue water glow inside the pipe during flush
    ctx.beginPath();
    pipe.points.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.30)';
    ctx.lineWidth = pipe.halfWidth * 1.75;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Foam & bubble streaks racing along the S-trap centerline
    for (const fp of this.flushStreamParticles) {
      const pt = this.samplePipePoint(pipe, fp.s);
      const px = pt.x - pt.ty * fp.offset;
      const py = pt.y + pt.tx * fp.offset;
      ctx.beginPath();
      ctx.arc(px, py, fp.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${fp.alpha})`;
      ctx.fill();
    }
    ctx.restore();
  }

  drawParticles(ctx) {
    ctx.save();
    // Underwater cavitation bubbles (Olympic Rip Entry wake!)
    for (const b of this.bubbles) {
      const alpha = Math.max(0, Math.min(0.85, b.life / b.maxLife));
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.55})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(224, 242, 254, ${alpha})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    for (const r of this.ripples) {
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.28, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 255, 255, ${r.alpha})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    for (const d of this.droplets) {
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = d.isStoolSplat
        ? (d.color || '#78350F')
        : (d.isJet ? 'rgba(14, 165, 233, 0.95)' : 'rgba(56, 189, 248, 0.88)');
      ctx.fill();
      ctx.beginPath();
      ctx.arc(d.x - d.r * 0.25, d.y - d.r * 0.25, d.r * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = d.isStoolSplat ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.85)';
      ctx.fill();
    }
    ctx.restore();
  }

  drawToiletFrontAndNozzle(ctx, pf) {
    const t = this.toilet;
    const x = (nx) => pf.toX(nx);
    const ty = (u) => pf.rimY + u * (pf.floorY - pf.rimY);

    ctx.save();

    // 1. Dipping ceramic baffle wall IN FRONT of the water seal
    if (t.id === 'classic' || t.id === 'american' || t.id === 'japanese' || t.id === 'oldschool') {
      const baffleTipY = Math.min(pf.basinBottomY - 10, pf.baseWaterY + (pf.floorY - pf.rimY) * 0.14);
      ctx.beginPath();
      ctx.moveTo(x(0.32), ty(0.03));
      ctx.bezierCurveTo(x(0.33), ty(0.26), x(0.36), ty(0.45), x(0.415), baffleTipY);
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.strokeStyle = t.id === 'oldschool' ? '#F3EFE4' : '#FFFFFF';
      ctx.stroke();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#BDB6AC';
      ctx.stroke();
    } else if (t.id === 'squat') {
      const baffleTipY = Math.min(pf.basinBottomY - 8, pf.baseWaterY + 18);
      ctx.beginPath();
      ctx.moveTo(x(0.28), pf.rimY + 4);
      ctx.quadraticCurveTo(x(0.31), pf.baseWaterY - 16, x(0.355), baffleTipY);
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#BDB6AC';
      ctx.stroke();
    }

    // 1b. Japanese Washlet: bold futuristic heated-seat glow + illuminated side control panel + chrome bidet nozzle!
    if (t.hasBidet) {
      // Subtle heated-seat warm amber glow strip along top rim
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.72)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x(0.24), pf.rimY - 1);
      ctx.lineTo(x(0.86), pf.rimY - 1);
      ctx.stroke();

      // Sleek high-tech side control armrest panel ("WASHLET 38°C" + 4 glowing buttons!)
      const kx = Math.max(66, x(0.06));
      const ky = pf.rimY + 4;
      const kw = 58;
      const kh = 32;
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.8;
      this.roundRect(ctx, kx, ky, kw, kh, 7);
      ctx.fill();
      ctx.stroke();

      // Digital dark LED header strip (tr("免治 38°C"))
      ctx.fillStyle = '#0F172A';
      this.roundRect(ctx, kx + 4, ky + 4, kw - 8, 12, 3);
      ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.font = '800 8px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tr('免治 38°C'), kx + kw * 0.5, ky + 10.5);

      // 4 glowing tactile bidet buttons (Cyan Spray / Pink Soft / Amber Dry / Red Stop)
      const leds = ['#06B6D4', '#EC4899', '#F59E0B', '#EF4444'];
      leds.forEach((col, idx) => {
        ctx.beginPath();
        ctx.arc(kx + 11 + idx * 12, ky + 23.5, 4, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 0.9;
        ctx.stroke();
      });

      // Parked stainless chrome bidet nozzle housing visibly tucked under rear inner rim
      ctx.fillStyle = '#CBD5E1';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.2;
      this.roundRect(ctx, x(0.32), pf.rimY + 11, 14, 7, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Animated retractable chrome bidet wand spraying warm sparkling water!
      if (this.bidetAnimTimer > 0) {
        const ext = Math.sin(Math.min(1, this.bidetAnimTimer / 0.85) * Math.PI);
        const wandStartX = x(0.34);
        const wandStartY = pf.rimY + 15;
        const wandTipX = wandStartX + (pf.nozzleX - wandStartX - 8) * Math.min(1, ext * 1.4);
        const wandTipY = wandStartY + 6;
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(wandStartX, wandStartY);
        ctx.lineTo(wandTipX, wandTipY);
        ctx.stroke();
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Warm sparkling cyan water spray arc straight up to clean!
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.85)';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(wandTipX, wandTipY - 1);
        ctx.quadraticCurveTo(pf.nozzleX - 2, pf.rimY + 8, pf.nozzleX, pf.nozzleY + 2);
        ctx.stroke();

        // Clean sparkles around nozzle
        ctx.fillStyle = '#BAE6FD';
        for (let b = 0; b < 5; b++) {
          const ang = this.elapsed * 12 + b * 1.3;
          ctx.beginPath();
          ctx.arc(pf.nozzleX + Math.cos(ang) * 11, pf.nozzleY + 4 + Math.sin(ang) * 6, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 2. Clean toilet seat caps on top of rim + Animated Hinged Toilet Lid!
    if (t.posture === 'sit') {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.6;
      this.roundRect(ctx, x(0.24), pf.rimY - 7, pf.width * 0.11, 8, 4);
      ctx.fill();
      ctx.stroke();
      this.roundRect(ctx, x(0.76), pf.rimY - 7, pf.width * 0.11, 8, 4);
      ctx.fill();
      ctx.stroke();

      // Animated hinged toilet lid (upright -84 deg while open -> rotates flat 0 deg when closed!)
      const hingeX = x(0.26);
      const hingeY = pf.rimY - 6;
      const lidLen = Math.max(60, x(0.80) - hingeX);
      const lidAngle = -1.46 * (1 - this.lidProgress); // -84 deg -> 0 deg

      ctx.save();
      ctx.translate(hingeX, hingeY);
      ctx.rotate(lidAngle);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = this.lidProgress > 0.85 ? '#6366F1' : '#94A3B8';
      ctx.lineWidth = this.lidProgress > 0.85 ? 2.2 : 1.7;
      this.roundRect(ctx, -4, -9, lidLen + 4, 9, 4.5);
      ctx.fill();
      ctx.stroke();
      // Hinge pin dot
      ctx.beginPath();
      ctx.arc(0, -4.5, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#94A3B8';
      ctx.fill();
      ctx.restore();
    }

    // 2b. Persistent False-Start Stains smeared onto the toilet seat / squat pit rim!
    if (this.falseStartStains && this.falseStartStains.length > 0) {
      const seatAnchorX = t.posture === 'sit' ? x(0.79) : x(0.68);
      const seatAnchorY = pf.rimY - 4;
      this.drawFalseStartStains(ctx, 'seat', seatAnchorX, seatAnchorY, 1);
      // Secondary splat on back seat edge for unmistakable visibility
      if (t.posture === 'sit') {
        this.drawFalseStartStains(ctx, 'seat', x(0.30), pf.rimY - 4, 0.72);
      }
    }

    // 3. Draw proportionally accurate side-profile human silhouette (with READY pull-pants/sit-down & standing-up animations!)
    this.drawPersonSilhouette(ctx, pf);

    // 3b. Brief wiping tissue motion sweep flash during wipe!
    if (this.wipeAnimTimer > 0) {
      const p = 1 - this.wipeAnimTimer / 0.28;
      const wx = pf.nozzleX - 24 + p * 48;
      const wy = pf.nozzleY + 4 + Math.sin(p * Math.PI) * 6;
      ctx.save();
      ctx.globalAlpha = Math.sin(p * Math.PI);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, wx - 11, wy - 6, 22, 12, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 3c. Ultra-rare hidden Easter egg: Shaking EMPTY brown cardboard TP tube on wall!
    if (this.ritualPhase === 'no_paper') {
      this.drawEmptyTpTube(ctx, pf);
    }

    // 4. Clean diagrammatic Aperture Gauge right at the exit nozzle (pooping phase only!)
    // Hidden until the figure has actually sat/squatted down: during the READY opening
    // (pants pull-down + sit-down) the nozzle anchor is still empty air, so the gauge
    // would float beside the standing figure. Fades in over the last stretch of sitting.
    const gaugePrepRaw = (this.prepPhase === 'ready' && this.ritualPhase === 'poop')
      ? Math.max(0, Math.min(1, this.prepTimer / Math.max(0.1, this.prepDuration)))
      : 1;
    const gaugeAlpha = Math.max(0, Math.min(1, (gaugePrepRaw - 0.88) / 0.12));
    if (this.ritualPhase === 'poop' && gaugeAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = gaugeAlpha;
      const openHalf = 3.5 + this.aperture * 13.5;
      const ny = pf.nozzleY + 2;
      ctx.beginPath();
      ctx.moveTo(pf.nozzleX - openHalf, ny);
      ctx.lineTo(pf.nozzleX + openHalf, ny);
      ctx.strokeStyle = this.aperture > 0.08 ? '#F59E0B' : 'rgba(148, 163, 184, 0.7)';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(pf.nozzleX - openHalf, ny - 4);
      ctx.lineTo(pf.nozzleX - openHalf, ny + 4);
      ctx.moveTo(pf.nozzleX + openHalf, ny - 4);
      ctx.lineTo(pf.nozzleX + openHalf, ny + 4);
      ctx.strokeStyle = this.aperture > 0.08 ? '#D97706' : '#94A3B8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  drawFalseStartStains(ctx, target, anchorX, anchorY, scale = 1) {
    if (!this.falseStartStains || this.falseStartStains.length === 0) return;
    const list = this.falseStartStains.filter((st) => st.target === target);
    if (list.length === 0) return;

    ctx.save();
    for (const st of list) {
      const sx = anchorX + st.ox * scale;
      const sy = anchorY + st.oy * scale;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(st.rot);
      ctx.fillStyle = st.color || '#78350F';
      ctx.beginPath();
      ctx.ellipse(0, 0, st.rx * scale, st.ry * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      // Glossy wet highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.beginPath();
      ctx.ellipse(-st.rx * 0.28 * scale, -st.ry * 0.28 * scale, st.rx * 0.34 * scale, st.ry * 0.24 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Little downward drip streak
      ctx.strokeStyle = st.color || '#78350F';
      ctx.lineWidth = Math.max(2, 2.8 * scale);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy + st.ry * 0.6 * scale);
      ctx.lineTo(sx, sy + (st.ry * 0.6 + st.dripLen) * scale);
      ctx.stroke();
    }

    // Subtle cartoon wavy stink lines above the splat
    const waveT = performance.now() * 0.005;
    ctx.strokeStyle = 'rgba(132, 204, 22, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i += 2) {
      const wx = anchorX + i * 10 * scale;
      const wy = anchorY - 8 * scale;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + Math.sin(waveT + i) * 4, wy - 7, wx, wy - 14);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawEmptyTpTube(ctx, pf) {
    const cx = Math.max(58, pf.left + pf.width * 0.14);
    const cy = Math.max(pf.hudBottom + 54, pf.rimY - 52);
    const wobble = this.noPaperTubeShake > 0
      ? Math.sin(performance.now() * 0.045) * 0.18 * Math.min(1, this.noPaperTubeShake)
      : Math.sin(performance.now() * 0.006) * 0.04;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(wobble);

    // Chrome wall mount bracket
    ctx.fillStyle = '#CBD5E1';
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.6;
    this.roundRect(ctx, -34, -8, 12, 16, 4);
    ctx.fill();
    ctx.stroke();

    // Horizontal chrome holder rod
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(28, 0);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Bare brown cardboard core (ZERO paper left!)
    ctx.fillStyle = '#B8956A';
    ctx.strokeStyle = '#785A3A';
    ctx.lineWidth = 1.8;
    this.roundRect(ctx, -18, -15, 36, 30, 6);
    ctx.fill();
    ctx.stroke();

    // Spiral cardboard seam lines
    ctx.beginPath();
    ctx.moveTo(-10, -14);
    ctx.lineTo(-2, 14);
    ctx.moveTo(4, -14);
    ctx.lineTo(12, 14);
    ctx.strokeStyle = 'rgba(100, 72, 42, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Tiny sad torn scrap of last paper clinging to the tube
    ctx.beginPath();
    ctx.moveTo(-6, 14);
    ctx.lineTo(6, 14);
    ctx.lineTo(4, 21);
    ctx.lineTo(0, 18);
    ctx.lineTo(-4, 22);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Dramatic red alert badge above empty tube
    ctx.fillStyle = '#EF4444';
    this.roundRect(ctx, -34, -40, 68, 20, 10);
    ctx.fill();
    ctx.font = '900 11px ' + canvasFontStack() + ', sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(tr('😱 無晒紙！'), 0, -26);

    ctx.restore();
  }

  /**
   * Chunky side-profile human silhouette with a complete head and a natural-length torso:
   * the figure sits/squats below the HUD with clear headroom instead of stretching to the top
   * of the frame — animates pulling trousers down & sitting/squatting during READY countdown,
   * and smoothly stands up & pulls pants up during post-poop ritual!
   */
  drawSilhouetteHead(ctx, cx, cy, r, tilt = 0, strokeIt = false) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    // Rounded profile head (slightly taller than wide)
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.92, r * 1.06, 0, 0, Math.PI * 2);
    ctx.fill();
    if (strokeIt) ctx.stroke();
    // Small nose bump on the front (right) profile + soft chin/jaw curve
    ctx.beginPath();
    ctx.moveTo(r * 0.66, -r * 0.08);
    ctx.quadraticCurveTo(r * 1.22, r * 0.14, r * 0.72, r * 0.36);
    ctx.quadraticCurveTo(r * 0.88, r * 0.58, r * 0.58, r * 0.72);
    ctx.quadraticCurveTo(r * 0.30, r * 0.60, r * 0.34, r * 0.30);
    ctx.closePath();
    ctx.fill();
    if (strokeIt) ctx.stroke();
    ctx.restore();
  }

  drawPersonSilhouette(ctx, pf) {
    const t = this.toilet;
    const shockHop = this.buttShockTimer > 0 ? -Math.sin((this.buttShockTimer / 0.7) * Math.PI) * 10 : 0;
    const strainFrac = Math.min(1, this.strain / 100);
    const leanForward = this.force * 14;
    const stand = this.standProgress || 0;
    const isDarkScene = Boolean(t.hasDarkInterior || this.blackoutTimer > 0);

    // Opening READY -> START animation curves (pull trousers down 0..0.54, sit/squat down 0.34..1.0)
    const prepRaw = (this.prepPhase === 'ready' && this.ritualPhase === 'poop')
      ? Math.max(0, Math.min(1, this.prepTimer / Math.max(0.1, this.prepDuration)))
      : 1;
    const easeInOut = (v) => (v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2);
    const easeOut = (v) => 1 - Math.pow(1 - v, 3);
    const pantsDropP = easeInOut(Math.max(0, Math.min(1, prepRaw / 0.54)));
    const sitDownP = easeOut(Math.max(0, Math.min(1, (prepRaw - 0.34) / 0.66)));
    const armSettleP = easeInOut(Math.max(0, Math.min(1, (prepRaw - 0.54) / 0.42)));

    // High-contrast luminous slate silhouette on dark Marathon/Blackout interiors so the person never disappears!
    const baseR = isDarkScene ? 92 : 40;
    const baseG = isDarkScene ? 108 : 45;
    const baseB = isDarkScene ? 136 : 54;
    const sr = Math.round(baseR + strainFrac * (isDarkScene ? 90 : 112));
    const sg = Math.round(baseG - strainFrac * 18);
    const sb = Math.round(baseB - strainFrac * 24);

    // Solid silhouette fill: the complete figure (head included) sits below the HUD with
    // clear headroom, so no top fade is needed to hide a cropped torso any more.
    const hudEdge = pf.visualHudBottom || (pf.hudBottom + 36);
    const silFill = `rgba(${sr}, ${sg}, ${sb}, 1)`;

    // Moonlight rim stroke on dark interiors so the outline stays readable
    const darkRimStroke = 'rgba(226, 232, 240, 0.56)';

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, hudEdge, this.width, this.height - hudEdge);
    ctx.clip();

    ctx.fillStyle = silFill;
    ctx.strokeStyle = this.buttShockTimer > 0
      ? '#38BDF8'
      : isDarkScene
        ? darkRimStroke
        : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = this.buttShockTimer > 0 ? 2.6 : isDarkScene ? 2.1 : 1;

    // Once stood up (> 0.55), draw the crisp standing silhouette beside the toilet (pants pulled neatly up!)
    if (stand > 0.55) {
      const alpha = Math.min(1, (stand - 0.55) / 0.45);
      const floorY = t.posture === 'squat' ? pf.rimY : pf.floorY;
      const standX = t.posture === 'squat' ? pf.toX(0.86) : pf.toX(1.04);
      const s = Math.max(0.88, Math.min(1.2, pf.width / 260));
      const riseEase = (1 - alpha) * 18;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(0, riseEase);
      // Upright figure scaled to the toilet, not the frame: total height is
      // ~2.3x the seat height so the person towers over the bowl and open lid
      // (the old fixed 213px figure was shorter than the toilet itself). The
      // head may exit under the HUD — correct scale matters more than showing
      // the whole figure. Hips sit clearly above seat level, as they should.
      const seatH = Math.max(60, pf.floorY - pf.rimY);
      const personH = seatH * 2.3;
      const u = personH / 213;
      const standHeadR = Math.max(17 * s, personH * 0.062);
      const standHeadCx = standX + 2 * u;
      const standHeadCy = floorY - personH + standHeadR;
      const standShoulderY = standHeadCy + standHeadR * 1.35;
      const standHipY = floorY - seatH * 1.18;
      const ws = u * 0.62;
      ctx.beginPath();
      ctx.moveTo(standX - 20 * ws, standShoulderY);
      ctx.quadraticCurveTo(standX, standShoulderY - 7 * ws, standX + 20 * ws, standShoulderY);
      ctx.lineTo(standX + 23 * ws, standHipY);
      ctx.lineTo(standX + 22 * ws, floorY - 14 * ws);
      // Right shoe
      ctx.quadraticCurveTo(standX + 40 * ws, floorY - 8 * ws, standX + 33 * ws, floorY + 2);
      ctx.lineTo(standX + 5 * ws, floorY + 2);
      // Inner legs up to the crotch and back down the left leg
      ctx.lineTo(standX + 2 * ws, standHipY + 20 * ws);
      ctx.lineTo(standX - 5 * ws, floorY + 2);
      ctx.lineTo(standX - 22 * ws, floorY + 2);
      ctx.quadraticCurveTo(standX - 28 * ws, floorY - 4 * ws, standX - 22 * ws, floorY - 16 * ws);
      ctx.lineTo(standX - 23 * ws, standHipY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      this.drawSilhouetteHead(ctx, standHeadCx, standHeadCy, standHeadR, 0, isDarkScene);

      // Subtle trouser belt line showing pants pulled cleanly up!
      ctx.beginPath();
      ctx.moveTo(standX - 22 * ws, standHipY);
      ctx.lineTo(standX + 24 * ws, standHipY);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
      ctx.restore();
      return;
    }

    // While rising (stand 0 -> 0.55), smoothly lift seated/squatting figure upward & forward-right off the seat!
    const liftFrac = stand / 0.55;
    ctx.globalAlpha = 1 - Math.max(0, (liftFrac - 0.5) * 1.4);
    ctx.translate(liftFrac * 56, shockHop - liftFrac * 72);

    // Comical balance-loss rocking tilt when whiffing the cockroach!
    if (this.balanceLossTimer > 0 && stand < 0.1) {
      const decay = Math.min(1, this.balanceLossTimer / 1.35);
      const tiltAngle = Math.sin(this.elapsed * 18.5) * 0.16 * decay * this.balanceLossDir;
      const bounceY = -Math.abs(Math.sin(this.elapsed * 18.5)) * 7 * decay;
      ctx.translate(pf.nozzleX, pf.rimY + bounceY);
      ctx.rotate(tiltAngle);
      ctx.translate(-pf.nozzleX, -pf.rimY);
    }

    if (t.posture === 'squat') {
      // ---- GROUNDED DEEP ASIAN SQUAT SILHOUETTE (animates pulling pants down & squatting low during READY!) ----
      const ox = pf.nozzleX;
      const floorY = pf.rimY;
      const s = Math.max(0.88, Math.min(1.28, pf.width / 260));
      const squatLiftY = -(1 - sitDownP) * 62 * s;
      // Butt lowers smoothly from standing height into realistic deep squat right above the opening
      const hipY = pf.nozzleY + 2 + squatLiftY;

      // Plant ankle & shoe squarely on the footrest deck beside the squat hole
      const ankleX = pf.toX(0.75);
      const kneeX = Math.max(ox + 66 * s, ankleX - 4 * s) - (1 - sitDownP) * 14 * s;
      const kneeY = hipY - 38 * s * (0.28 + 0.72 * sitDownP);

      // Bigger head + longer crouched torso, scaled to the squat toilet; the head may
      // crop slightly under the HUD rather than shrinking the whole figure.
      const squatHeadR = 26 * s;
      let squatShoulderY = hipY - 138 * s;
      const squatHeadCx = ox + 26 * s + leanForward * 0.7;
      let squatHeadCy = squatShoulderY - 30 * s;
      const squatHeadTopMin = hudEdge - 10;
      if (squatHeadCy - squatHeadR < squatHeadTopMin) {
        const shift = squatHeadTopMin - (squatHeadCy - squatHeadR);
        squatShoulderY += shift;
        squatHeadCy += shift;
      }
      const squatNeckBackX = squatHeadCx - 11 * s;
      const squatNeckBackY = squatHeadCy + 13 * s;
      const squatNeckFrontX = squatHeadCx + 9 * s;
      const squatNeckFrontY = squatHeadCy + 15 * s;

      // 1. Unified deep-squat torso + low butt + angled thigh + rounded knee
      ctx.beginPath();
      ctx.moveTo(squatNeckBackX, squatNeckBackY);
      // Curved crouched back dropping low over squat hole
      ctx.bezierCurveTo(ox - 48 * s, hipY - 104 * s, ox - 52 * s, hipY - 24 * s, ox - 18 * s, hipY + 5 * s);
      // Bottom of squatting butt nestled right above nozzle
      ctx.quadraticCurveTo(ox + 4 * s, hipY + 10 * s, ox + 22 * s, hipY + 3 * s);
      // Underside of thigh angling cleanly up-forward to knee
      ctx.quadraticCurveTo(ox + 46 * s, hipY - 4 * s, kneeX - 6 * s, kneeY + 15 * s);
      // Rounded kneecap curving cleanly into shin
      ctx.bezierCurveTo(kneeX + 16 * s, kneeY + 14 * s, kneeX + 20 * s, kneeY - 12 * s, kneeX + 4 * s, kneeY - 18 * s);
      // Top of thigh back to hip crease
      ctx.quadraticCurveTo(ox + 42 * s, hipY - 30 * s, ox + 26 * s, hipY - 40 * s);
      // Forward-leaning chest/belly rising to the neck (no longer stretching to the frame top)
      ctx.bezierCurveTo(ox + 36 * s + leanForward * 0.4, hipY - 96 * s, ox + 40 * s + leanForward * 0.7, squatShoulderY + 10 * s, squatNeckFrontX, squatNeckFrontY);
      ctx.quadraticCurveTo(squatHeadCx, squatNeckFrontY - 7 * s, squatNeckBackX, squatNeckBackY);
      ctx.closePath();
      ctx.fill();
      if (isDarkScene) ctx.stroke();
      this.drawSilhouetteHead(ctx, squatHeadCx, squatHeadCy, squatHeadR, 0.08 + leanForward * 0.004, isDarkScene);

      // 2. Grounded lower leg + gathered ankle trousers + flat sneaker planted solidly on footrest deck!
      ctx.beginPath();
      ctx.moveTo(kneeX - 10 * s, kneeY + 11 * s);
      ctx.lineTo(kneeX + 13 * s, kneeY + 5 * s);
      ctx.bezierCurveTo(kneeX + 17 * s, kneeY + 30 * s, ankleX + 14 * s, floorY - 26 * s, ankleX + 11 * s, floorY - 11 * s);
      // Flat sneaker resting solidly across footrest plate (zero gap!)
      ctx.bezierCurveTo(ankleX + 24 * s, floorY - 9 * s, ankleX + 34 * s, floorY - 4 * s, ankleX + 29 * s, floorY + 1);
      ctx.lineTo(ankleX - 18 * s, floorY + 1);
      ctx.quadraticCurveTo(ankleX - 24 * s, floorY, ankleX - 18 * s, floorY - 11 * s);
      // Calf back curve cleanly tucked behind knee
      ctx.bezierCurveTo(ankleX - 20 * s, floorY - 28 * s, kneeX - 18 * s, kneeY + 32 * s, kneeX - 10 * s, kneeY + 11 * s);
      ctx.closePath();
      ctx.fill();
      if (isDarkScene) ctx.stroke();

      // Sliding trouser waistband indicator while pulling trousers down during READY!
      const squatBeltY = (hipY - 34 * s) * (1 - pantsDropP) + (floorY - 19 * s) * pantsDropP;
      const squatBeltX = (ox + 10 * s) * (1 - pantsDropP) + ankleX * pantsDropP;
      ctx.save();
      ctx.strokeStyle = prepRaw < 0.98
        ? 'rgba(253, 224, 71, 0.78)'
        : (isDarkScene ? 'rgba(226, 232, 240, 0.30)' : 'rgba(255, 255, 255, 0.16)');
      ctx.lineWidth = (prepRaw < 0.98 ? 3.2 : 1.6) * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const beltHalfW = (24 * (1 - pantsDropP) + 13 * pantsDropP) * s;
      ctx.moveTo(squatBeltX - beltHalfW, squatBeltY);
      ctx.quadraticCurveTo(squatBeltX, squatBeltY + 5 * s, squatBeltX + beltHalfW, squatBeltY - 1 * s);
      ctx.stroke();
      ctx.restore();

      // Persistent trousers false-start stain moving with the trousers!
      if (this.falseStartHitPants) {
        this.drawFalseStartStains(ctx, 'pants', squatBeltX, squatBeltY + 10 * s, s * 0.92);
      }

      // 3. Sculpted tapered arm (reaches down to pull waistband during READY, then rests forearm across knee!)
      const shX = ox + 12 * s + leanForward * 0.5;
      const shY = squatShoulderY + 4 * s;
      const pullElX = ox + 30 * s;
      const pullElY = hipY - 72 * s;
      const pullHdX = squatBeltX + 4 * s;
      const pullHdY = squatBeltY;
      const restElX = kneeX - 12 * s;
      const restElY = kneeY - 16 * s;
      const restHdX = kneeX + 20 * s;
      const restHdY = kneeY - 26 * s;
      const elX = pullElX * (1 - armSettleP) + restElX * armSettleP;
      const elY = pullElY * (1 - armSettleP) + restElY * armSettleP;
      const hdX = pullHdX * (1 - armSettleP) + restHdX * armSettleP;
      const hdY = pullHdY * (1 - armSettleP) + restHdY * armSettleP;

      ctx.beginPath();
      ctx.moveTo(shX - 10 * s, shY);
      ctx.quadraticCurveTo(shX + 6 * s, (shY + elY) * 0.5, elX - 6 * s, elY + 8 * s);
      ctx.quadraticCurveTo(elX + 2 * s, elY + 12 * s, elX + 10 * s, elY + 6 * s);
      ctx.lineTo(hdX + 2 * s, hdY + 6 * s);
      ctx.quadraticCurveTo(hdX + 9 * s, hdY + 2 * s, hdX + 4 * s, hdY - 5 * s);
      ctx.lineTo(elX + 4 * s, elY - 6 * s);
      ctx.quadraticCurveTo(shX + 18 * s, (shY + elY) * 0.45, shX + 11 * s, shY);
      ctx.closePath();
      ctx.fill();
      if (isDarkScene) ctx.stroke();

      this.drawSilhouetteReactions(ctx, squatHeadCx + 28 * s, squatHeadCy - 4 * s, pf);
    } else {
      // ---- ZOOMED-IN SEATED SILHOUETTE (animates pulling pants down & sitting onto seat during READY!) ----
      const baseSeatY = pf.rimY - 1;
      const floorY = pf.floorY;
      const toiletH = Math.max(210, floorY - baseSeatY);
      const s = toiletH / 260;

      // Hips start elevated above the toilet seat during READY and lower smoothly onto the seat!
      const prepLiftY = -(1 - sitDownP) * 56 * s;
      const seatY = baseSeatY + prepLiftY;

      const hipX = pf.nozzleX + (1 - sitDownP) * 10 * s;
      const rimFrontX = t.id === 'airplane' ? pf.toX(0.87) : pf.toX(0.91);
      // Knee sits well past the front rim like a real seated thigh (butt over the
      // nozzle, knee beyond the bowl front), giving the thigh its true length
      const baseKneeX = rimFrontX + 30 * s;
      const kneeX = rimFrontX + 30 * s + (hipX - pf.nozzleX);
      const kneeY = baseSeatY - 34 * s + prepLiftY * 0.52;
      // Ankle slightly behind the knee so the shin slants back like a real seated leg
      const ankleX = baseKneeX - 8 * s;

      // Dropped trousers gathered softly around the LOWER half of the calf & ankles (slides down from waist during READY!)
      const finalPantsTopY = baseSeatY + 52 * s;
      const pantsTopY = (seatY - 38 * s) * (1 - pantsDropP) + finalPantsTopY * pantsDropP;
      const ankleY = floorY - 17 * s;
      const calfBackX = kneeX - 2 * s;
      const calfMidY = baseSeatY + 34 * s;
      const pantsMidX = (kneeX + 6 * s + ankleX) * 0.5;
      const pantsMidY = (Math.max(baseSeatY + 20 * s, pantsTopY) + ankleY) * 0.5;

      // 1. Lower body only: butt/thigh/shin scaled to the toilet, torso rises out of
      // frame under the HUD. Shoulders and head sit above the clip edge and are not
      // shown at all, so nothing competes with the lower-body proportions.
      const headR = 24 * s;
      const shoulderY = hudEdge - 26 * s;
      const headCx = hipX + 20 * s + leanForward * 0.85;
      const headCy = shoulderY - 27 * s;
      const neckBackX = headCx - 11 * s;
      const neckBackY = headCy + 13 * s;
      const neckFrontX = headCx + 9 * s;
      const neckFrontY = headCy + 15 * s;

      ctx.beginPath();
      // Upper hunched back/shoulder leaning gently forward from the neck
      ctx.moveTo(neckBackX, neckBackY);
      ctx.bezierCurveTo(
        hipX - 48 * s + leanForward * 0.35, seatY - 66 * s,
        hipX - 60 * s, seatY - 30 * s,
        hipX - 34 * s, seatY + 2
      );
      // Big butt & underside of thigh resting solidly on the toilet seat
      ctx.quadraticCurveTo(hipX + 4 * s, seatY + 8, hipX + 38 * s, seatY + 1);
      ctx.lineTo(kneeX - 14 * s, seatY + 1 - prepLiftY * 0.35);
      // Thick calf muscle curve down into the bunched pants!
      ctx.bezierCurveTo(
        kneeX - 10 * s, kneeY + 34 * s,
        calfBackX - 16 * s, calfMidY,
        kneeX - 12 * s, finalPantsTopY + 10 * s
      );
      ctx.lineTo(kneeX + 27 * s, finalPantsTopY + 10 * s);
      // Thick front shin rising smoothly into a big rounded kneecap
      ctx.bezierCurveTo(
        kneeX + 28 * s, calfMidY,
        kneeX + 29 * s, kneeY - 10 * s,
        kneeX + 9 * s, kneeY - 25 * s
      );
      // Full thick thigh tapering smoothly from hip/lap down toward knee
      ctx.bezierCurveTo(
        kneeX - 26 * s, kneeY - 34 * s,
        hipX + 48 * s, seatY - 54 * s,
        hipX + 26 * s, seatY - 64 * s
      );
      // Belly leaning forward over lap, rising out of frame to the cropped neck
      ctx.bezierCurveTo(
        hipX + 36 * s + leanForward * 0.45, seatY - 62 * s,
        hipX + 40 * s + leanForward * 0.7, shoulderY + 16 * s,
        neckFrontX, neckFrontY
      );
      ctx.quadraticCurveTo(headCx, neckFrontY - 7 * s, neckBackX, neckBackY);
      ctx.closePath();
      ctx.fill();
      if (isDarkScene) ctx.stroke();
      this.drawSilhouetteHead(ctx, headCx, headCy, headR, 0.06 + leanForward * 0.004, isDarkScene);

      // 2. Softly bunched dropped trousers around lower calf/ankles + sleek sneaker on floor
      const cuffTopY = Math.max(baseSeatY + 8 * s, pantsTopY);
      ctx.beginPath();
      // Wide cuffed dropped waistband around the thick calf
      ctx.moveTo(kneeX - 16 * s, cuffTopY);
      ctx.quadraticCurveTo(kneeX + 7 * s, cuffTopY - 5 * s, kneeX + 30 * s, cuffTopY + 1 * s);
      // Chunky gathered front trouser folds angling gently forward to ankle
      ctx.bezierCurveTo(
        kneeX + 33 * s, cuffTopY + 28 * s,
        pantsMidX + 27 * s, pantsMidY - 8 * s,
        pantsMidX + 25 * s, pantsMidY + 10 * s
      );
      ctx.bezierCurveTo(
        pantsMidX + 28 * s, pantsMidY + 36 * s,
        ankleX + 22 * s, ankleY - 14 * s,
        ankleX + 14 * s, ankleY + 1 * s
      );
      // Big side-profile sneaker resting solidly on floor (instep arch + rounded toe cap)
      ctx.bezierCurveTo(
        ankleX + 25 * s, floorY - 14 * s,
        ankleX + 43 * s, floorY - 9 * s,
        ankleX + 40 * s, floorY + 1
      );
      ctx.lineTo(ankleX - 19 * s, floorY + 1);
      ctx.quadraticCurveTo(ankleX - 25 * s, floorY, ankleX - 20 * s, ankleY + 2 * s);
      // Back trouser edge angled forward with clear sanitary gap from toilet porcelain!
      ctx.bezierCurveTo(
        ankleX - 25 * s, ankleY - 16 * s,
        pantsMidX - 23 * s, pantsMidY + 34 * s,
        pantsMidX - 20 * s, pantsMidY + 8 * s
      );
      ctx.bezierCurveTo(
        pantsMidX - 23 * s, pantsMidY - 12 * s,
        kneeX - 20 * s, cuffTopY + 24 * s,
        kneeX - 16 * s, cuffTopY
      );
      ctx.closePath();
      ctx.fill();
      if (isDarkScene) ctx.stroke();

      // Animated sliding trouser waistband cuff during READY pull-pants-down sequence!
      const beltCenterX = (hipX + 14 * s) * (1 - pantsDropP) + (kneeX + 7 * s) * pantsDropP;
      const beltHalfW = (34 * (1 - pantsDropP) + 23 * pantsDropP) * s;
      if (prepRaw < 0.98) {
        ctx.save();
        // Highlighted moving waistband band so player clearly sees trousers sliding down!
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
        ctx.lineWidth = 3.6 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(beltCenterX - beltHalfW, pantsTopY);
        ctx.quadraticCurveTo(beltCenterX, pantsTopY + 6 * s, beltCenterX + beltHalfW, pantsTopY + 1 * s);
        ctx.stroke();

        // Subtle downward pull motion dashes while pants are still dropping
        if (pantsDropP < 0.95) {
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
          ctx.lineWidth = 2 * s;
          ctx.beginPath();
          ctx.moveTo(beltCenterX - beltHalfW * 0.5, pantsTopY - 12 * s);
          ctx.lineTo(beltCenterX - beltHalfW * 0.5, pantsTopY - 4 * s);
          ctx.moveTo(beltCenterX + beltHalfW * 0.5, pantsTopY - 11 * s);
          ctx.lineTo(beltCenterX + beltHalfW * 0.5, pantsTopY - 3 * s);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Subtle trouser cuff & gathered fabric crease lines
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1.6 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(kneeX - 8 * s, cuffTopY + 4 * s);
      ctx.quadraticCurveTo(kneeX + 7 * s, cuffTopY + 9 * s, kneeX + 21 * s, cuffTopY + 5 * s);
      ctx.moveTo(pantsMidX - 12 * s, pantsMidY + 12 * s);
      ctx.quadraticCurveTo(pantsMidX + 3 * s, pantsMidY + 17 * s, pantsMidX + 16 * s, pantsMidY + 11 * s);
      ctx.moveTo(ankleX - 13 * s, ankleY - 10 * s);
      ctx.quadraticCurveTo(ankleX, ankleY - 5 * s, ankleX + 11 * s, ankleY - 11 * s);
      ctx.stroke();
      ctx.restore();

      // Persistent trousers false-start stain riding down with the trousers!
      if (this.falseStartHitPants) {
        this.drawFalseStartStains(ctx, 'pants', beltCenterX + 2 * s, pantsTopY + 16 * s, s * 0.95);
      }

      // 3. Natural hunched shoulder + tapered upper arm (pulls trousers down during READY, then rests on thigh holding phone!)
      const shoulderX = hipX + 14 * s + leanForward * 0.65;
      const armShoulderY = shoulderY + 4 * s;
      const restElbowX = hipX + 62 * s + leanForward * 0.35;
      const restElbowY = seatY - 34 * s;
      const restWristX = restElbowX + 33 * s;
      const restWristY = restElbowY - 38 * s;

      const pullElbowX = hipX + 42 * s;
      const pullElbowY = seatY - 74 * s;
      const pullWristX = beltCenterX + beltHalfW * 0.35;
      const pullWristY = pantsTopY + 2 * s;

      const elbowX = pullElbowX * (1 - armSettleP) + restElbowX * armSettleP;
      const elbowY = pullElbowY * (1 - armSettleP) + restElbowY * armSettleP;
      const wristX = pullWristX * (1 - armSettleP) + restWristX * armSettleP;
      const wristY = pullWristY * (1 - armSettleP) + restWristY * armSettleP;

      ctx.beginPath();
      // Back of shoulder/upper arm curving naturally down to elbow resting on thigh
      ctx.moveTo(shoulderX - 13 * s, armShoulderY);
      ctx.bezierCurveTo(
        shoulderX + 6 * s, armShoulderY + 34 * s,
        elbowX - 18 * s, elbowY - 16 * s,
        elbowX - 9 * s, elbowY + 5 * s
      );
      // Rounded elbow nestled right on top of the thigh
      ctx.quadraticCurveTo(elbowX + 2 * s, elbowY + 12 * s, elbowX + 13 * s, elbowY + 5 * s);
      // Underside of forearm tapering gracefully to wrist
      ctx.quadraticCurveTo(
        (elbowX + wristX) * 0.5 + 5 * s, (elbowY + wristY) * 0.5 + 8 * s,
        wristX + 4 * s, wristY + 5 * s
      );
      // Sculpted palm + curled fingers wrapping behind phone + thumb facing screen
      ctx.quadraticCurveTo(wristX + 14 * s, wristY + 2 * s, wristX + 14 * s, wristY - 6 * s);
      ctx.quadraticCurveTo(wristX + 10 * s, wristY - 12 * s, wristX + 5 * s, wristY - 9 * s);
      ctx.quadraticCurveTo(wristX + 1 * s, wristY - 14 * s, wristX - 3 * s, wristY - 10 * s);
      ctx.lineTo(wristX - 4 * s, wristY - 3 * s);
      // Top of forearm into inner elbow
      ctx.quadraticCurveTo(
        (elbowX + wristX) * 0.5 - 3 * s, (elbowY + wristY) * 0.5 - 5 * s,
        elbowX + 3 * s, elbowY - 9 * s
      );
      // Front of upper arm blending smoothly back into chest/shoulder
      ctx.bezierCurveTo(
        elbowX - 1 * s, elbowY - 26 * s,
        shoulderX + 18 * s, armShoulderY + 24 * s,
        shoulderX + 12 * s, armShoulderY - 4 * s
      );
      ctx.closePath();
      ctx.fill();

      // 4. Sleek smartphone nestled snugly in the hand — appears cleanly once trousers are down & seated!
      if ((this.phoneState === 'idle' || this.phoneState === 'caught') && armSettleP > 0.35) {
        const phoneCx = wristX + 9.5 * s;
        const phoneCy = wristY - 11.5 * s;
        ctx.save();
        ctx.globalAlpha *= Math.min(1, (armSettleP - 0.35) / 0.65);
        ctx.translate(phoneCx, phoneCy);
        // Positive clockwise angle: screen faces UP-LEFT directly toward the player's eyes!
        ctx.rotate(0.52);

        // Soft screen-light glow shining up-left toward face
        const glowGrad = ctx.createLinearGradient(-2 * s, 0, -34 * s, -12 * s);
        glowGrad.addColorStop(0, 'rgba(125, 211, 252, 0.24)');
        glowGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.moveTo(-2.5 * s, -13 * s);
        ctx.lineTo(-34 * s, -28 * s);
        ctx.lineTo(-30 * s, 14 * s);
        ctx.lineTo(-2.5 * s, 11 * s);
        ctx.closePath();
        ctx.fill();

        // Slim dark smartphone body
        ctx.fillStyle = '#0F172A';
        this.roundRect(ctx, -2.8 * s, -14.5 * s, 5.6 * s, 29 * s, 2.4 * s);
        ctx.fill();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 0.9;
        ctx.stroke();

        // Crisp glowing glass screen on LEFT (face-facing) edge
        const scrGrad = ctx.createLinearGradient(0, -12 * s, 0, 12 * s);
        scrGrad.addColorStop(0, '#E0F2FE');
        scrGrad.addColorStop(0.5, '#7DD3FC');
        scrGrad.addColorStop(1, '#38BDF8');
        ctx.fillStyle = scrGrad;
        this.roundRect(ctx, -2.6 * s, -12.2 * s, 2.2 * s, 24.4 * s, 1 * s);
        ctx.fill();
        ctx.restore();
      }

      // Reaction cue beside the head
      this.drawSilhouetteReactions(ctx, headCx + 30 * s, Math.max(headCy - 4 * s, hudEdge + 24 * s), pf);
    }

    ctx.restore();
  }

  drawSilhouetteReactions(ctx, rx, ry, pf) {
    if (this.balanceLossTimer > 0) {
      const orbit = Math.sin(this.elapsed * 16) * 14;
      ctx.font = '700 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('😵', rx, ry);
      ctx.font = '700 16px sans-serif';
      ctx.fillText('💫', rx - 22 + orbit, ry - 12);
      ctx.fillText('💫', rx + 22 - orbit, ry - 6);
    } else if (this.buttShockTimer > 0) {
      ctx.font = '700 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('😱', rx, ry);
      ctx.font = '700 17px sans-serif';
      ctx.fillText('❄️💦', pf.nozzleX, pf.nozzleY + 14);
    } else if (this.strain > 70 || this.overstrainedTimer > 0) {
      ctx.font = '700 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💢', rx, ry);
      ctx.fillText('💦', rx - 46, ry + 10);
    }
  }

  // Dashed-outline ghost hands over both slider knobs during the tutorial, animated
  // pulling up together toward each green zone so new players see the two-thumb
  // motion instead of only reading about it. Step 1 emphasises the left hand,
  // step 2 the right, step 3 animates both in sync ("pull together").
  drawTutorialHands(ctx) {
    if (!this.tutorialActive || this.ritualPhase !== 'poop') return;
    const { railTop, railBottom, railHeight, leftX, rightX } = this.getSliderGeometry();
    const t = performance.now() / 1000;
    const cycle = (t * 0.55) % 1;
    const lift = Math.sin(cycle * Math.PI);
    const pulse = 0.5 + 0.5 * Math.sin(t * 5.2);

    const leftSweetMin = Math.max(0.14, this.stool.minAperture + 0.04);
    const leftSweetMax = Math.min(0.62, this.stool.minAperture + 0.34);
    const leftTarget = (leftSweetMin + leftSweetMax) / 2;
    const rightTarget = (0.22 + this.getSafeForceMax()) / 2;

    const hands = [
      {
        x: leftX,
        value: this.aperture,
        target: leftTarget,
        color: '#D97706',
        emphasised: this.tutorialStep === 'open' || this.tutorialStep === 'pinch',
        mirror: -1,
      },
      {
        x: rightX,
        value: this.force,
        target: rightTarget,
        color: '#059669',
        emphasised: this.tutorialStep === 'push' || this.tutorialStep === 'pinch',
        mirror: 1,
      },
    ];

    ctx.save();
    for (const hand of hands) {
      const knobY = railBottom - hand.value * railHeight;
      const targetY = railBottom - hand.target * railHeight;
      const alpha = hand.emphasised ? 0.95 : 0.32;
      const handLift = hand.emphasised ? lift : 0;
      const handY = knobY + 36 - handLift * 24;

      ctx.globalAlpha = alpha;

      // Dashed guide arrow from the knob up to the green-zone target
      if (knobY - targetY > 14) {
        ctx.strokeStyle = hand.color;
        ctx.lineWidth = 2.4;
        ctx.setLineDash([5, 4]);
        ctx.lineDashOffset = -t * 26;
        ctx.beginPath();
        ctx.moveTo(hand.x, knobY - 16);
        ctx.lineTo(hand.x, targetY + 10);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = hand.color;
        ctx.beginPath();
        ctx.moveTo(hand.x, targetY - 2);
        ctx.lineTo(hand.x - 6, targetY + 9);
        ctx.lineTo(hand.x + 6, targetY + 9);
        ctx.closePath();
        ctx.fill();
      }

      // Dashed target ring on the green zone
      ctx.strokeStyle = hand.color;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(hand.x, targetY, 13 + pulse * 2.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Ghost hand: pointing finger on the knob, palm below, all dashed outline
      ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.strokeStyle = hand.color;
      ctx.lineWidth = 2.6;
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -t * 18;
      ctx.beginPath();
      // Finger capsule reaching up to the knob
      ctx.moveTo(hand.x - 6.5, handY + 4);
      ctx.lineTo(hand.x - 6.5, handY - 22);
      ctx.quadraticCurveTo(hand.x - 6.5, handY - 30, hand.x, handY - 30);
      ctx.quadraticCurveTo(hand.x + 6.5, handY - 30, hand.x + 6.5, handY - 22);
      ctx.lineTo(hand.x + 6.5, handY + 2);
      // Palm sweeping out to the thumb side (mirrored per hand)
      ctx.quadraticCurveTo(
        hand.x + hand.mirror * 20, handY + 6,
        hand.x + hand.mirror * 19, handY + 18
      );
      ctx.quadraticCurveTo(hand.x + hand.mirror * 18, handY + 30, hand.x + hand.mirror * 8, handY + 32);
      ctx.lineTo(hand.x - hand.mirror * 9, handY + 32);
      ctx.quadraticCurveTo(hand.x - hand.mirror * 15, handY + 30, hand.x - hand.mirror * 14, handY + 18);
      ctx.quadraticCurveTo(hand.x - hand.mirror * 13, handY + 8, hand.x - 6.5, handY + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Touch ripple where the finger meets the knob
      if (hand.emphasised) {
        ctx.strokeStyle = hand.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = alpha * (0.35 + pulse * 0.4);
        ctx.beginPath();
        ctx.arc(hand.x, knobY, 17 + pulse * 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = alpha;
      }
    }

    // Step 3: both hands pull in sync — label the together motion mid-screen
    if (this.tutorialStep === 'pinch') {
      ctx.globalAlpha = 0.92;
      ctx.font = '900 15px ' + canvasFontStack() + ', sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const labelY = railTop - 34 - lift * 6;
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.strokeText(tr('🙌 兩隻手一齊拉！'), this.width / 2, labelY);
      ctx.fillStyle = '#075985';
      ctx.fillText(tr('🙌 兩隻手一齊拉！'), this.width / 2, labelY);
    }
    ctx.restore();
  }

  drawDualSliders(ctx) {
    const { railTop, railBottom, railHeight, leftX, rightX } = this.getSliderGeometry();
    const trackW = 14;
    const minOpen = Math.max(0.16, this.stool.minAperture + 0.02);
    const stuckIdle = !this.tutorialActive && this.elapsed >= 3.0 && this.outputGrams < 2;
    const guideLeft = (this.tutorialActive && this.tutorialStep === 'open') || (stuckIdle && this.aperture < minOpen);
    const guideRight = (this.tutorialActive && this.tutorialStep === 'push') || (stuckIdle && this.aperture >= minOpen && this.force < 0.12);

    // ---- LEFT SLIDER: 左手開合 (Aperture) ----
    this.drawOneSlider(ctx, {
      side: 'left',
      x: leftX,
      top: railTop,
      bottom: railBottom,
      height: railHeight,
      width: trackW,
      value: this.aperture,
      active: this.leftPointerId !== null || this.keys.w || this.keys.s,
      labelTop: i18nT('canvas.open'),
      labelBottom: i18nT('canvas.pinch'),
      title: i18nT('canvas.leftTitle'),
      pctText: `${Math.round(this.aperture * 100)}%`,
      fillColor: '#F59E0B',
      fillTopColor: '#F97316',
      knobEmoji: '⭕',
      // Highlight sweet-spot aperture band for current stool
      sweetMin: Math.max(0.14, this.stool.minAperture + 0.04),
      sweetMax: Math.min(0.62, this.stool.minAperture + 0.34),
      dangerMin: null,
      guideHighlight: guideLeft,
      guideText: i18nT('canvas.leftGuide'),
    });

    // ---- RIGHT SLIDER: 右手力度 (Push Force) ----
    const safeForceMax = this.getSafeForceMax();
    const isTooFast = this.livePaceState === 'too_fast';
    this.drawOneSlider(ctx, {
      side: 'right',
      x: rightX,
      top: railTop,
      bottom: railBottom,
      height: railHeight,
      width: trackW,
      value: this.force,
      active: this.rightPointerId !== null || this.rightTapHoldTimer > 0 || this.keys.up || this.keys.down,
      labelTop: i18nT('canvas.splashy'),
      labelBottom: i18nT('canvas.relax'),
      title: i18nT('canvas.rightTitle'),
      pctText: `${Math.round(this.force * 100)}%`,
      fillColor: (this.strain > 70 || isTooFast) ? '#EF4444' : '#10B981',
      fillTopColor: '#EF4444',
      knobEmoji: '💪',
      sweetMin: 0.22,
      sweetMax: safeForceMax,
      dangerMin: Math.min(0.76, safeForceMax + 0.12),
      guideHighlight: guideRight,
      guideText: i18nT('canvas.rightGuide'),
    });
  }

  drawOneSlider(ctx, cfg) {
    ctx.save();
    const {
      side, x, top, bottom, height, width, value, active,
      labelTop, labelBottom, title, pctText, fillColor, fillTopColor,
      sweetMin, sweetMax, dangerMin, guideHighlight, guideText,
    } = cfg;
    const now = performance.now();
    const pulse = 0.5 + 0.5 * Math.sin(now * 0.009);

    // Touch zone subtle backdrop pill (glows brightly when highlighted by Interactive Tutorial Coach!)
    ctx.fillStyle = guideHighlight
      ? `rgba(255, 255, 255, ${(0.86 + pulse * 0.12).toFixed(2)})`
      : active
        ? 'rgba(255, 255, 255, 0.80)'
        : 'rgba(255, 255, 255, 0.54)';
    if (guideHighlight) {
      ctx.shadowColor = fillColor;
      ctx.shadowBlur = 14 + pulse * 10;
    }
    ctx.strokeStyle = guideHighlight
      ? fillColor
      : active
        ? 'rgba(15, 23, 42, 0.18)'
        : 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = guideHighlight ? 3 : 1.5;
    this.roundRect(ctx, x - 27, top - 48, 54, height + 96, 27);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // Rail background
    ctx.fillStyle = 'rgba(148, 163, 184, 0.28)';
    this.roundRect(ctx, x - width * 0.5, top, width, height, width * 0.5);
    ctx.fill();

    // Red danger zone at top of right force rail (matches visual diagram!)
    if (typeof dangerMin === 'number' && dangerMin < 1) {
      const dHeight = (1 - dangerMin) * height;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
      this.roundRect(ctx, x - width * 0.5, top, width, dHeight, width * 0.5);
      ctx.fill();
    }

    // Sweet spot green zone indicator inside rail
    const sTop = bottom - sweetMax * height;
    const sHeight = (sweetMax - sweetMin) * height;
    ctx.fillStyle = guideHighlight
      ? `rgba(16, 185, 129, ${(0.38 + pulse * 0.28).toFixed(2)})`
      : 'rgba(16, 185, 129, 0.26)';
    this.roundRect(ctx, x - width * 0.5, sTop, width, sHeight, 4);
    ctx.fill();

    // Active fill bar
    const fillH = Math.max(0, value * height);
    if (fillH > 1) {
      const grad = ctx.createLinearGradient(0, bottom, 0, top);
      grad.addColorStop(0, fillColor);
      grad.addColorStop(1, fillTopColor);
      ctx.fillStyle = grad;
      this.roundRect(ctx, x - width * 0.5, bottom - fillH, width, fillH, width * 0.5);
      ctx.fill();
    }

    // Knob
    const knobY = bottom - value * height;
    ctx.shadowColor = 'rgba(15, 23, 42, 0.22)';
    ctx.shadowBlur = active ? 12 : 6;
    ctx.shadowOffsetY = 2;
    ctx.beginPath();
    ctx.arc(x, knobY, active ? 20 : 17, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = active ? 3 : 2;
    ctx.strokeStyle = value > 0.78 ? fillTopColor : fillColor;
    ctx.stroke();

    ctx.font = '700 10px ' + canvasFontStack() + ', sans-serif';
    ctx.fillStyle = '#1E293B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pctText, x, knobY);

    // Top & bottom labels (safely outside 0% and 100% knob radius!)
    ctx.font = '800 11px ' + canvasFontStack() + ', sans-serif';
    ctx.fillStyle = side === 'left' ? '#B45309' : '#047857';
    ctx.fillText(title, x, top - 36);
    ctx.font = '700 10px ' + canvasFontStack() + ', sans-serif';
    ctx.fillStyle = dangerMin ? '#DC2626' : '#94A3B8';
    ctx.fillText(labelTop, x, top - 23);
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(labelBottom, x, bottom + 26);
    ctx.fillText('▲▼', x, bottom + 39);

    // Animated upward-gliding finger + short callout pill pointing straight at the green zone!
    if (guideHighlight && guideText) {
      const targetY = bottom - ((sweetMin + sweetMax) * 0.5) * height;
      const bounce = Math.sin(now * 0.011) * 5;
      const pillW = 96;
      const pillH = 28;
      const pillX = side === 'left'
        ? x + 36 + bounce
        : x - 36 - pillW - bounce;

      ctx.save();
      ctx.shadowColor = 'rgba(28, 25, 23, 0.22)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = side === 'left' ? '#FEF3C7' : '#D1FAE5';
      ctx.strokeStyle = fillColor;
      ctx.lineWidth = 2;
      this.roundRect(ctx, pillX, targetY - pillH / 2, pillW, pillH, 14);
      ctx.fill();
      ctx.stroke();
      ctx.shadowColor = 'transparent';

      ctx.font = '900 12px ' + canvasFontStack() + ', sans-serif';
      ctx.fillStyle = side === 'left' ? '#92400E' : '#065F46';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(guideText, pillX + pillW / 2, targetY + 0.5);

      // Animated sliding finger icon gliding upward from 0% toward green zone
      const slidePhase = (now * 0.00085) % 1;
      const eased = 1 - Math.pow(1 - slidePhase, 3);
      const fingerY = bottom - eased * (bottom - targetY);
      const fingerAlpha = slidePhase < 0.8 ? 0.95 : (1 - slidePhase) / 0.2;
      ctx.globalAlpha = Math.max(0, Math.min(1, fingerAlpha));
      ctx.font = '22px sans-serif';
      ctx.fillText('👆', x, fingerY + 12);
      ctx.restore();
    }

    ctx.restore();
  }

  roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  loop(now) {
    const dt = Math.min(0.05, (now - (this.lastFrameTime || now)) / 1000);
    this.lastFrameTime = now;

    this.update(dt);
    this.draw();

    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.wellPoopGame = new WellPoopGame();
});

/** Cloud sync toasts come from cloud.js in Cantonese; translate known messages for ja/en. */
function localizeCloudToast(message) {
  if (typeof message !== 'string') return message;
  const direct = tr(message);
  if (direct !== message) return direct;
  let m = message.match(/^☁️ 雲端儲檔已合併同步！（故事 (\d+)\/(\d+) 關 · 稱號 (\d+) 個）$/);
  if (m) return i18nT('cloud.toastMerged', { done: m[1], total: m[2], titles: m[3] });
  m = message.match(/^⚠️ 雲端同步失敗：([\s\S]*)$/);
  if (m) return i18nT('cloud.toastSyncFail', { msg: tr(m[1]) });
  return message;
}
