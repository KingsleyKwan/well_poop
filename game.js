/**
 * Well Poop (順暢大師) - Core Physics, Controls, Canvas Renderer & Game Loop
 */

import { STOOL_TYPES, TOILET_DESIGNS, WATER_DEPTHS, CAMPAIGN_LEVELS } from './levels.js';
import { SoundEngine } from './audio.js';

const STORAGE_KEY = 'well_poop_save_v1';

class WellPoopGame {
  constructor() {
    this.sound = new SoundEngine();

    // Persistent progress
    this.saveData = this.loadSave();

    // Game mode & active config
    this.mode = 'campaign'; // 'campaign' | 'custom'
    this.currentLevelIdx = 0;
    this.customConfig = {
      stool: 'banana',
      toilet: 'classic',
      waterDepth: 'medium',
      targetGrams: 200,
    };

    // Active round state
    this.state = 'menu'; // 'menu' | 'playing' | 'paused' | 'result'
    this.stool = STOOL_TYPES.banana;
    this.toilet = TOILET_DESIGNS.classic;
    this.waterDepth = WATER_DEPTHS.medium;
    this.targetGrams = 180;
    this.parTime = 16;
    this.timeLimit = 45;

    // Live telemetry
    this.elapsed = 0;
    this.outputGrams = 0;
    this.remainingGrams = 180;
    this.dryness = 100; // 0..100
    this.splashHits = 0;
    this.maxSplashHeightPct = 0;
    this.strain = 0; // 0..100
    this.overstrainedTimer = 0;
    this.overstrainCount = 0;
    this.pinchCount = 0;
    this.longestStreakGrams = 0;
    this.currentPieceGrams = 0;
    this.zeroSplashDrops = 0;
    this.flushing = false;
    this.flushProgress = 0;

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

    // Physics entities
    this.activePiece = null;
    this.fallingPieces = [];
    this.droplets = [];
    this.ripples = [];
    this.floatingTexts = [];
    this.waterNodes = [];
    this.waterNodeCount = 46;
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

    this.cacheDom();
    this.bindEvents();
    this.renderMenu();
    this.resize();
    this.loop(performance.now());
  }

  loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { bestScores: {}, bestRanks: {}, unlockedLevel: 1 };
  }

  persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.saveData));
    } catch (_) {}
  }

  cacheDom() {
    this.dom = {
      menuScreen: document.getElementById('menu-screen'),
      hud: document.getElementById('game-hud'),
      controlsHint: document.getElementById('controls-hint'),
      resultModal: document.getElementById('result-modal'),
      campaignList: document.getElementById('campaign-list'),
      customPanel: document.getElementById('custom-panel'),
      tabCampaign: document.getElementById('tab-campaign'),
      tabCustom: document.getElementById('tab-custom'),
      stoolOptions: document.getElementById('stool-options'),
      toiletOptions: document.getElementById('toilet-options'),
      depthOptions: document.getElementById('depth-options'),
      startCustomBtn: document.getElementById('start-custom-btn'),

      // HUD
      hudLevelTitle: document.getElementById('hud-level-title'),
      hudTimer: document.getElementById('hud-timer'),
      hudGrams: document.getElementById('hud-grams'),
      hudProgressFill: document.getElementById('hud-progress-fill'),
      hudDryness: document.getElementById('hud-dryness'),
      hudDrynessFill: document.getElementById('hud-dryness-fill'),
      hudStrainFill: document.getElementById('hud-strain-fill'),
      hudStrainWrap: document.getElementById('hud-strain-wrap'),
      hudMood: document.getElementById('hud-mood'),
      hudTip: document.getElementById('hud-tip'),
      btnSound: document.getElementById('btn-sound'),
      btnMenu: document.getElementById('btn-menu'),
      btnFlush: document.getElementById('btn-flush'),

      // Result
      resRank: document.getElementById('res-rank'),
      resTitle: document.getElementById('res-title'),
      resBadge: document.getElementById('res-badge'),
      resTotalScore: document.getElementById('res-total-score'),
      resTimeVal: document.getElementById('res-time-val'),
      resTimePts: document.getElementById('res-time-pts'),
      resVolVal: document.getElementById('res-vol-val'),
      resVolPts: document.getElementById('res-vol-pts'),
      resSplashVal: document.getElementById('res-splash-val'),
      resSplashPts: document.getElementById('res-splash-pts'),
      resBonusRow: document.getElementById('res-bonus-row'),
      resRetryBtn: document.getElementById('res-retry-btn'),
      resNextBtn: document.getElementById('res-next-btn'),
      resMenuBtn: document.getElementById('res-menu-btn'),
    };
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());

    // Tabs
    this.dom.tabCampaign.addEventListener('click', () => {
      this.mode = 'campaign';
      this.dom.tabCampaign.classList.add('active');
      this.dom.tabCustom.classList.remove('active');
      this.dom.campaignList.classList.remove('hidden');
      this.dom.customPanel.classList.add('hidden');
    });

    this.dom.tabCustom.addEventListener('click', () => {
      this.mode = 'custom';
      this.dom.tabCustom.classList.add('active');
      this.dom.tabCampaign.classList.remove('active');
      this.dom.customPanel.classList.remove('hidden');
      this.dom.campaignList.classList.add('hidden');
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
      if (this.state === 'playing' && !this.flushing) {
        this.triggerFinish('manual');
      }
    });

    // Result buttons
    this.dom.resRetryBtn.addEventListener('click', () => {
      this.sound.init();
      this.restartRound();
    });

    this.dom.resNextBtn.addEventListener('click', () => {
      this.sound.init();
      if (this.mode === 'campaign' && this.currentLevelIdx + 1 < CAMPAIGN_LEVELS.length) {
        this.startCampaignLevel(this.currentLevelIdx + 1);
      } else {
        this.openMenu();
      }
    });

    this.dom.resMenuBtn.addEventListener('click', () => {
      this.openMenu();
    });

    // Dual-side multi-touch & pointer controls on canvas
    const stage = this.canvas;
    stage.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    window.addEventListener('pointermove', (e) => this.onPointerMove(e));
    window.addEventListener('pointerup', (e) => this.onPointerUp(e));
    window.addEventListener('pointercancel', (e) => this.onPointerUp(e));

    // Prevent long-press selection, context menu, dragging & iOS gesture zoom
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('selectstart', (e) => e.preventDefault());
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
    const rect = this.canvas.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const isLeft = localX < rect.width * 0.5;

    if (isLeft && this.leftPointerId === null) {
      this.leftPointerId = e.pointerId;
      this.targetAperture = this.yToSliderVal(e.clientY);
      try { this.canvas.setPointerCapture(e.pointerId); } catch (_) {}
      this.hideControlsHint();
    } else if (!isLeft && this.rightPointerId === null) {
      this.rightPointerId = e.pointerId;
      this.targetForce = this.yToSliderVal(e.clientY);
      try { this.canvas.setPointerCapture(e.pointerId); } catch (_) {}
      this.hideControlsHint();
    }
  }

  onPointerMove(e) {
    if (this.state !== 'playing' || this.flushing) return;
    if (e.pointerId === this.leftPointerId) {
      this.targetAperture = this.yToSliderVal(e.clientY);
    } else if (e.pointerId === this.rightPointerId) {
      this.targetForce = this.yToSliderVal(e.clientY);
    }
  }

  onPointerUp(e) {
    if (e.pointerId === this.leftPointerId) {
      this.leftPointerId = null;
      // On multi-touch mobile, lifting left thumb naturally pinches shut;
      // on single-cursor desktop mouse, keep left aperture set so user can drag right slider!
      if (e.pointerType === 'touch') {
        this.targetAperture = 0;
      }
    } else if (e.pointerId === this.rightPointerId) {
      this.rightPointerId = null;
      // Releasing right thumb / mouse relaxes pushing force
      this.targetForce = 0;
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
    // Campaign Cards
    this.dom.campaignList.innerHTML = '';
    CAMPAIGN_LEVELS.forEach((lvl, idx) => {
      const stool = STOOL_TYPES[lvl.stool];
      const toilet = TOILET_DESIGNS[lvl.toilet];
      const bestRank = this.saveData.bestRanks[lvl.id];
      const bestScore = this.saveData.bestScores[lvl.id];

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'level-card';
      card.innerHTML = `
        <div class="level-card-left">
          <div class="level-badge-icons">${stool.emoji}<span>×</span>${toilet.emoji}</div>
          <div class="level-meta">
            <div class="level-title">${lvl.title}</div>
            <div class="level-sub">${lvl.subtitle}</div>
            <div class="level-tags">
              <span>${stool.name}</span>
              <span>${toilet.name}</span>
              <span>${lvl.targetGrams}g</span>
            </div>
          </div>
        </div>
        <div class="level-card-right">
          ${bestRank
            ? `<div class="rank-pill rank-${bestRank.replace('+', 'plus')}">${bestRank}</div><div class="best-pts">${bestScore}分</div>`
            : `<div class="play-arrow">開玩 →</div>`}
        </div>
      `;
      card.addEventListener('click', () => {
        this.sound.init();
        this.startCampaignLevel(idx);
      });
      this.dom.campaignList.appendChild(card);
    });

    // Custom Mode selectors
    this.renderCustomSelectors();
  }

  renderCustomSelectors() {
    // Stool options
    this.dom.stoolOptions.innerHTML = '';
    Object.values(STOOL_TYPES).forEach((s) => {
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
    Object.values(TOILET_DESIGNS).forEach((t) => {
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
    Object.values(WATER_DEPTHS).forEach((d) => {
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
    this.dom.resultModal.classList.add('hidden');
    this.renderMenu();
  }

  startCampaignLevel(idx) {
    this.mode = 'campaign';
    this.currentLevelIdx = idx;
    const lvl = CAMPAIGN_LEVELS[idx];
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
    const stool = STOOL_TYPES[this.customConfig.stool];
    const toilet = TOILET_DESIGNS[this.customConfig.toilet];
    const depth = WATER_DEPTHS[this.customConfig.waterDepth];
    this.setupRound({
      title: `自由實驗 · ${stool.name} × ${toilet.name}`,
      stoolId: stool.id,
      toiletId: toilet.id,
      waterDepthId: depth.id,
      targetGrams: this.customConfig.targetGrams,
      parTime: 20,
      timeLimit: 55,
      tip: `${stool.desc}`,
    });
  }

  restartRound() {
    if (this.mode === 'campaign') {
      this.startCampaignLevel(this.currentLevelIdx);
    } else {
      this.startCustomRound();
    }
  }

  setupRound({ title, stoolId, toiletId, waterDepthId, targetGrams, parTime, timeLimit, tip }) {
    this.stool = STOOL_TYPES[stoolId];
    this.toilet = TOILET_DESIGNS[toiletId];
    this.waterDepth = WATER_DEPTHS[waterDepthId];
    this.targetGrams = targetGrams;
    this.parTime = parTime;
    this.timeLimit = timeLimit;

    this.elapsed = 0;
    this.outputGrams = 0;
    this.remainingGrams = targetGrams;
    this.dryness = 100;
    this.splashHits = 0;
    this.maxSplashHeightPct = 0;
    this.strain = 0;
    this.overstrainedTimer = 0;
    this.overstrainCount = 0;
    this.pinchCount = 0;
    this.longestStreakGrams = 0;
    this.currentPieceGrams = 0;
    this.flushing = false;
    this.flushProgress = 0;

    this.aperture = 0;
    this.targetAperture = 0;
    this.prevAperture = 0;
    this.force = 0;
    this.targetForce = 0;
    this.leftPointerId = null;
    this.rightPointerId = null;

    this.activePiece = null;
    this.fallingPieces = [];
    this.droplets = [];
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
    for (let i = 0; i < this.waterNodeCount; i++) {
      this.waterNodes.push({ h: 0, v: 0 });
    }

    // Update UI visibility
    this.dom.menuScreen.classList.add('hidden');
    this.dom.resultModal.classList.add('hidden');
    this.dom.hud.classList.remove('hidden');
    this.dom.hudLevelTitle.textContent = title;
    this.dom.hudTip.textContent = `💡 ${tip}`;
    this.dom.controlsHint.classList.remove('hidden');
    this.dom.controlsHint.classList.remove('fade-out');

    this.state = 'playing';
    this.resize();
    this.updateHud();
  }

  // ---- Geometry Helpers ----
  getPlayfield() {
    // Center bowl playfield nicely between left & right sliders
    const sideMargin = Math.min(92, Math.max(66, this.width * 0.165));
    const bowlWidth = Math.min(420, Math.max(200, this.width - sideMargin * 2));
    const left = (this.width - bowlWidth) * 0.5;
    const top = Math.max(108, this.height * 0.13);
    const height = this.height - top - 16;

    const turbX = this.turbulenceOffset * bowlWidth * 0.045;
    const waterNormY = Math.max(0.46, Math.min(0.86, this.toilet.waterSurfaceY + this.waterDepth.depthOffset));

    return {
      left,
      top,
      width: bowlWidth,
      height,
      turbX,
      toX: (nx) => left + nx * bowlWidth + turbX,
      toY: (ny) => top + ny * height,
      nozzleX: left + 0.5 * bowlWidth,
      nozzleY: top + 0.19 * height,
      buttDangerY: top + 0.245 * height,
      waterY: top + waterNormY * height,
      basinBottomY: top + this.toilet.basinBottomY * height,
      poolLeftX: left + this.toilet.poolLeftX * bowlWidth + turbX,
      poolRightX: left + this.toilet.poolRightX * bowlWidth + turbX,
    };
  }

  // ---- Main Simulation Step ----
  update(dt) {
    if (this.state !== 'playing') return;

    // Keyboard control updates
    const keyRate = 1.65;
    if (this.keys.w) this.targetAperture = Math.min(1, this.targetAperture + keyRate * dt);
    if (this.keys.s) this.targetAperture = Math.max(0, this.targetAperture - keyRate * dt);
    if (this.keys.up) this.targetForce = Math.min(1, this.targetForce + keyRate * dt);
    if (this.keys.down) this.targetForce = Math.max(0, this.targetForce - keyRate * dt);

    // Smooth slider response
    this.prevAperture = this.aperture;
    this.aperture += (this.targetAperture - this.aperture) * Math.min(1, dt * 18);
    this.force += (this.targetForce - this.force) * Math.min(1, dt * 16);

    if (this.flushing) {
      this.flushProgress += dt * 1.35;
      this.updateWater(dt);
      this.updateParticles(dt);
      // Swirl falling pieces down drain
      const pf = this.getPlayfield();
      const drainX = (pf.poolLeftX + pf.poolRightX) * 0.5;
      const drainY = pf.basinBottomY + 20;
      for (const piece of this.fallingPieces) {
        for (const n of piece.nodes) {
          n.x += (drainX - n.x) * dt * 4.5;
          n.y += (drainY - n.y) * dt * 4.5;
          n.r = Math.max(0.5, n.r * (1 - dt * 1.8));
        }
      }
      if (this.flushProgress >= 1.15) {
        this.showResults();
      }
      return;
    }

    this.elapsed += dt;
    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
    if (this.buttShockTimer > 0) this.buttShockTimer = Math.max(0, this.buttShockTimer - dt);

    // Airplane turbulence
    if (this.toilet.turbulence > 0) {
      this.turbulenceOffset =
        Math.sin(this.elapsed * 2.1) * 0.65 +
        Math.sin(this.elapsed * 5.3) * 0.35;
    } else {
      this.turbulenceOffset = 0;
    }

    const pf = this.getPlayfield();

    // Strain / Stamina logic
    if (this.overstrainedTimer > 0) {
      this.overstrainedTimer -= dt;
      this.strain = Math.max(0, this.strain - dt * 55);
      // Forced relaxation during cramp
      this.force *= 0.25;
    } else {
      // Pushing hard against a tight opening or holding max push raises strain
      const constrictionPenalty = Math.max(0, this.stool.minAperture - this.aperture) * 2.2;
      const pushStress = (this.force > 0.55 ? (this.force - 0.50) * 52 : 0) +
        (this.force * constrictionPenalty * 95);
      const spicyUrgency = this.stool.autoPressure > 0.2 && this.aperture < 0.08 ? 22 : 0;

      if (pushStress + spicyUrgency > 5) {
        this.strain = Math.min(100, this.strain + (pushStress + spicyUrgency) * dt);
      } else {
        this.strain = Math.max(0, this.strain - (26 + (1 - this.force) * 20) * dt);
      }

      if (this.strain >= 100) {
        this.overstrainedTimer = 1.05;
        this.overstrainCount++;
        this.sound.playOverstrain();
        this.triggerShake(0.32, 6);
        this.addFloatingText(pf.nozzleX, pf.nozzleY - 22, '🥵 谷爆氣！唞一唞！', '#ef4444');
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

    // Mood expression
    if (this.buttShockTimer > 0) {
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

    // Auto-finish conditions
    if (this.remainingGrams <= 0.5 && !this.activePiece) {
      // Wait briefly until all falling pieces have settled into water or fallen
      const stillFalling = this.fallingPieces.some((p) =>
        p.nodes.some((n) => !n.inWater && n.y < pf.waterY - 2 && Math.abs(n.vy) > 15)
      );
      if (!stillFalling) {
        this.triggerFinish('complete');
      }
    } else if (this.elapsed >= this.timeLimit) {
      if (this.activePiece) this.detachActivePiece(false);
      this.triggerFinish('timeout');
    }

    this.updateHud();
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

    // Compute net driving pressure
    const autoWave = stool.autoPressure > 0
      ? stool.autoPressure * (0.72 + 0.28 * Math.sin(this.elapsed * 3.8))
      : 0;
    const effectivePush = Math.min(1.25, this.force + autoWave);

    // Resistance depends on stool viscosity & how open the aperture is
    const openRatio = Math.max(0, (this.aperture - stool.minAperture * 0.45) / (1 - stool.minAperture * 0.45));
    const resist = stool.viscosity * (1.0 - openRatio * 0.72);
    const netDrive = Math.max(0, effectivePush - resist * 0.55);

    const canExtrude = this.aperture > Math.max(0.08, stool.minAperture * 0.55) && netDrive > 0.04;

    if (canExtrude) {
      // Extrusion speed in px/sec
      const speedPx = (48 + netDrive * 230) * stool.extrudeSpeed * (0.55 + openRatio * 0.75);
      // Radius of extruded segment determined directly by left aperture!
      const nodeRadius = 4.6 + this.aperture * 13.5;
      const stepDist = Math.max(6, nodeRadius * 0.72);

      // Push existing nodes in active piece downward
      if (!this.activePiece) {
        this.activePiece = {
          nodes: [],
          grams: 0,
          stool: this.stool,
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

        if (n.y >= pf.waterY && n.x >= pf.poolLeftX - 8 && n.x <= pf.poolRightX + 8) {
          if (!n.inWater) {
            n.inWater = true;
            this.handleNodeWaterEntry(n, speedPx * 0.42, pf);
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
        });

        // Spicy / softserve scatter droplets if pushed way too hard!
        if (stool.scatterChance > 0 && effectivePush > 0.72 && Math.random() < stool.scatterChance * 0.55) {
          this.spawnSprayBead(pf, nodeRadius * 0.48, effectivePush);
        }

        // Check natural breakage (pebble mode or gravity exceeding cohesion)
        const count = this.activePiece.nodes.length;
        if (stool.pelletMode && count >= 3) {
          this.detachActivePiece(false);
          break;
        }

        // Weight break check if hanging freely in air
        const lowestNode = this.activePiece.nodes[0];
        const supported = lowestNode && (lowestNode.inWater || lowestNode.tappedShelf);
        const maxHangingNodes = Math.floor(5 + stool.cohesion * 24);
        if (!supported && count >= maxHangingNodes) {
          this.detachActivePiece(false);
          break;
        }
      }
    } else if (this.activePiece && this.activePiece.nodes.length > 0) {
      // Gently hang in place with minor gravity sag
      const nodes = this.activePiece.nodes;
      for (let i = 0; i < nodes.length - 1; i++) {
        nodes[i].vy *= 0.85;
        if (nodes[i].y >= pf.waterY && !nodes[i].splashed) {
          nodes[i].inWater = true;
          this.handleNodeWaterEntry(nodes[i], 35, pf);
        }
      }
    }
  }

  spawnSprayBead(pf, r, push) {
    const spreadVx = (Math.random() - 0.5) * 150 * push;
    this.fallingPieces.push({
      stool: this.stool,
      grams: 0,
      nodes: [{
        x: pf.nozzleX + (Math.random() - 0.5) * 8,
        y: pf.nozzleY + 8,
        vx: spreadVx,
        vy: 140 + push * 180,
        r: Math.max(3.2, r),
        inWater: false,
        splashed: false,
        tappedShelf: false,
      }]
    });
  }

  detachActivePiece(byPinch) {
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
    }
    this.fallingPieces.push(this.activePiece);
    this.activePiece = null;
    this.currentPieceGrams = 0;
  }

  updateFallingPieces(dt, pf) {
    const gravity = 760 * this.stool.gravityScale;

    for (const piece of this.fallingPieces) {
      const nodes = piece.nodes;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!n.inWater) {
          n.vy += gravity * dt;
          n.x += n.vx * dt;
          n.y += n.vy * dt;
          n.vx *= 0.995;

          // Shelf collision (e.g. German inspection shelf)
          this.collideNodeWithShelf(n, pf, dt);

          // Inner wall bounds
          this.collideNodeWithWalls(n, pf);

          // Enter water?
          if (n.y >= pf.waterY && n.x >= pf.poolLeftX - 8 && n.x <= pf.poolRightX + 8) {
            n.inWater = true;
            this.handleNodeWaterEntry(n, n.vy, pf);
          }
        } else {
          // Submerged physics: buoyancy & drag
          n.vy += gravity * 0.16 * dt;
          n.vy *= Math.pow(0.08, dt);
          n.vx *= Math.pow(0.12, dt);
          n.x += n.vx * dt;
          n.y += n.vy * dt;

          // Keep inside pool walls & basin floor
          const minX = pf.poolLeftX + n.r + 3;
          const maxX = pf.poolRightX - n.r - 3;
          if (n.x < minX) { n.x = minX; n.vx = Math.abs(n.vx) * 0.2; }
          if (n.x > maxX) { n.x = maxX; n.vx = -Math.abs(n.vx) * 0.2; }
          const floorY = pf.basinBottomY - n.r - 2;
          if (n.y > floorY) {
            n.y = floorY;
            n.vy = 0;
            n.vx *= 0.8;
          }
        }
      }

      // Distance constraints between adjacent nodes so stool bends like a soft chain
      for (let iter = 0; iter < 3; iter++) {
        for (let i = 0; i < nodes.length - 1; i++) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const target = Math.max(5.5, (a.r + b.r) * 0.56);
          const diff = (dist - target) / dist;
          const corrX = dx * diff * 0.45;
          const corrY = dy * diff * 0.45;
          a.x += corrX;
          a.y += corrY;
          b.x -= corrX;
          b.y -= corrY;
        }
      }
    }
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
    if (n.x < minX) {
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

  handleNodeWaterEntry(node, entryVy, pf) {
    if (node.splashed) return;
    node.splashed = true;

    // Impact physics:
    // Slimmer radius + slower entry = silent stealth entry!
    // Thick chunk + high fall velocity = massive Poseidon's Kiss!
    const speedFactor = Math.max(0, (entryVy - 55) / 380);
    const radiusFactor = Math.pow(node.r / 11.5, 1.48);
    const impact = speedFactor * radiusFactor *
      this.stool.splashFactor *
      this.toilet.splashBounce *
      this.waterDepth.splashMult;

    // Disturb 1D water wave springs
    const poolW = Math.max(10, pf.poolRightX - pf.poolLeftX);
    const normIdx = (node.x - pf.poolLeftX) / poolW;
    const idx = Math.max(1, Math.min(this.waterNodeCount - 2, Math.floor(normIdx * this.waterNodeCount)));
    const waveImpulse = Math.min(260, 22 + impact * 195) * this.waterDepth.waveHeightMult;
    this.waterNodes[idx].v += waveImpulse;
    if (idx > 1) this.waterNodes[idx - 1].v += waveImpulse * 0.55;
    if (idx < this.waterNodeCount - 2) this.waterNodes[idx + 1].v += waveImpulse * 0.55;

    // Sound feedback
    if (impact > 0.08) {
      this.sound.playPlop(Math.min(1.4, impact));
    }

    // Visual ripple ring
    this.ripples.push({
      x: node.x,
      y: pf.waterY,
      r: 4,
      maxR: 18 + Math.min(48, impact * 42),
      alpha: 0.75,
    });

    // Spawn splash droplets if impact exceeds stealth threshold (throttled per burst)
    const nowT = this.elapsed;
    const recentSplash = (nowT - (this.lastSplashSpawnTime || -1)) < 0.14;
    if (impact > 0.28) {
      this.lastSplashSpawnTime = nowT;
      const baseCount = Math.min(8, Math.floor(2 + impact * 4.5));
      const count = recentSplash ? Math.max(1, Math.floor(baseCount * 0.35)) : baseCount;
      // Distance from water surface to butt danger zone
      const distToButt = Math.max(60, pf.waterY - pf.buttDangerY);
      const gDrop = 620;

      for (let i = 0; i < count; i++) {
        // Central jet shoots highest (classic Worthington jet physics!)
        const isJet = !recentSplash && i === 0 && impact > 0.56;
        const speedBoost = isJet ? (0.86 + Math.random() * 0.26) : (0.42 + Math.random() * 0.42);
        const launchVy = -(120 + Math.min(1.35, impact) * 295) * speedBoost * this.waterDepth.waveHeightMult;
        const spreadVx = isJet
          ? (Math.random() - 0.5) * 28
          : (Math.random() - 0.5) * (95 + impact * 105);

        this.droplets.push({
          x: node.x + (Math.random() - 0.5) * node.r,
          y: pf.waterY - 2,
          vx: spreadVx,
          vy: launchVy,
          r: isJet ? 4.3 : 2.3 + Math.random() * 2.1,
          alpha: 0.92,
          hitButt: false,
          isJet,
        });
      }

      // Track max estimated splash height percentage
      const estPeakH = Math.pow(120 + Math.min(1.35, impact) * 295, 2) / (2 * gDrop);
      const pct = Math.min(130, Math.round((estPeakH / distToButt) * 100));
      if (pct > this.maxSplashHeightPct) this.maxSplashHeightPct = pct;
    } else {
      // Stealth silent drop!
      this.zeroSplashDrops++;
      if (this.zeroSplashDrops % 6 === 1) {
        this.addFloatingText(node.x, pf.waterY - 14, '✨ 零水花！', '#0ea5e9');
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
      // Clamp extreme displacement
      nodes[i].h = Math.max(-28, Math.min(28, nodes[i].h));
    }

    // Wave propagation passes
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
    // Pin boundary edges softly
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

      // Track live droplet height toward butt
      const distTotal = Math.max(40, playfield.waterY - playfield.buttDangerY);
      const currH = Math.max(0, playfield.waterY - d.y);
      const pct = Math.min(125, Math.round((currH / distTotal) * 100));
      if (pct > this.maxSplashHeightPct) this.maxSplashHeightPct = pct;

      // Poseidon's Kiss hit check with fair 0.38s burst cooldown!
      const nearButtX = Math.abs(d.x - playfield.nozzleX) < playfield.width * 0.24;
      if (!d.hitButt && !this.flushing && d.y <= playfield.buttDangerY && nearButtX) {
        d.hitButt = true;
        if (this.elapsed - (this.lastButtHitTime || -1) >= 0.38) {
          this.lastButtHitTime = this.elapsed;
          this.splashHits++;
          const dmg = d.isJet ? 18 : 12;
          this.dryness = Math.max(0, this.dryness - dmg);
          this.buttShockTimer = 0.7;
          this.sound.playSplashHit();
          this.triggerShake(0.28, 7);
          this.addFloatingText(playfield.nozzleX, playfield.buttDangerY - 14, '💦 彈到屎忽！', '#0284c7');
        }
        this.droplets.splice(i, 1);
        continue;
      }

      if (d.y > playfield.waterY + 12) {
        this.droplets.splice(i, 1);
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
    this.floatingTexts.push({ x, y, text, color, life: 1.05, maxLife: 1.05 });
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

    const previewScore = this.computeScore();
    this.sound.playFlushAndWin(previewScore.total >= 620);
  }

  // ---- Scoring Engine ----
  computeScore() {
    const volRatio = Math.min(1, this.outputGrams / Math.max(1, this.targetGrams));
    const volPts = Math.round(volRatio * 400);

    // Speed score (only counts proportionally to how much you actually excreted so instant-flush can't cheese!)
    const overTime = Math.max(0, this.elapsed - this.parTime);
    const timeWindow = Math.max(10, this.timeLimit - this.parTime);
    const rawTimeRatio = Math.max(0.15, 1 - (overTime / timeWindow) * 0.85);
    const timePts = Math.round(rawTimeRatio * 300 * Math.pow(volRatio, 1.35));

    // Splash-free score
    const splashPts = Math.round((this.dryness / 100) * 300);
    const perfectDryBonus = (this.splashHits === 0 && volRatio >= 0.85) ? 100 : 0;

    const total = volPts + timePts + splashPts + perfectDryBonus;

    let rank = 'D';
    if (total >= 980) rank = 'S+';
    else if (total >= 880) rank = 'S';
    else if (total >= 760) rank = 'A';
    else if (total >= 620) rank = 'B';
    else if (total >= 450) rank = 'C';

    // Fun Cantonese title badge
    let badge = '穩陣如廁家';
    if (volRatio < 0.45) {
      badge = '急住走人・未痾完';
    } else if (this.splashHits === 0 && volRatio >= 0.95 && this.elapsed <= this.parTime) {
      badge = '🏆 零水花閃電宗師';
    } else if (this.splashHits === 0 && volRatio >= 0.9) {
      badge = '✨ 針尖入水・乾爽之神';
    } else if (this.splashHits >= 4) {
      badge = '🌊 海神之吻・全濕苦主';
    } else if (this.overstrainCount >= 2) {
      badge = '🥵 面紅耳赤・爆氣戰士';
    } else if (this.toilet.id === 'german' && this.splashHits <= 1) {
      badge = '🇩🇪 德式滑梯工藝家';
    } else if (this.longestStreakGrams >= this.targetGrams * 0.65) {
      badge = '🐍 一氣呵成・連貫達人';
    } else if (this.elapsed <= this.parTime && volRatio >= 0.9) {
      badge = '⚡ 極速清腸王';
    }

    return {
      volRatio,
      volPts,
      timePts,
      splashPts,
      perfectDryBonus,
      total,
      rank,
      badge,
    };
  }

  showResults() {
    this.state = 'result';
    const sc = this.computeScore();

    // Save high score for campaign
    if (this.mode === 'campaign') {
      const lvl = CAMPAIGN_LEVELS[this.currentLevelIdx];
      const prevBest = this.saveData.bestScores[lvl.id] || 0;
      if (sc.total > prevBest) {
        this.saveData.bestScores[lvl.id] = sc.total;
        this.saveData.bestRanks[lvl.id] = sc.rank;
      }
      if (this.currentLevelIdx + 1 >= this.saveData.unlockedLevel) {
        this.saveData.unlockedLevel = Math.min(CAMPAIGN_LEVELS.length, this.currentLevelIdx + 2);
      }
      this.persistSave();
    }

    this.dom.resRank.textContent = sc.rank;
    this.dom.resRank.className = `result-rank rank-${sc.rank.replace('+', 'plus')}`;
    this.dom.resTitle.textContent =
      this.finishReason === 'timeout' ? '時間到！沖廁結算' :
      sc.volRatio >= 0.95 ? '暢通無阻・完美完廁！' : '提早沖廁結算';
    this.dom.resBadge.textContent = sc.badge;
    this.dom.resTotalScore.textContent = `${sc.total}`;

    this.dom.resTimeVal.textContent = `${this.elapsed.toFixed(1)} 秒 (目標 ${this.parTime}秒)`;
    this.dom.resTimePts.textContent = `+${sc.timePts}`;

    this.dom.resVolVal.textContent = `${Math.round(this.outputGrams)}g / ${this.targetGrams}g (${Math.round(sc.volRatio * 100)}%)`;
    this.dom.resVolPts.textContent = `+${sc.volPts}`;

    this.dom.resSplashVal.textContent =
      this.splashHits === 0
        ? `零彈中！乾爽度 100% (最高水花 ${this.maxSplashHeightPct}%)`
        : `彈中屁股 ${this.splashHits} 次 · 乾爽度 ${Math.round(this.dryness)}%`;
    this.dom.resSplashPts.textContent = `+${sc.splashPts}`;

    if (sc.perfectDryBonus > 0) {
      this.dom.resBonusRow.classList.remove('hidden');
    } else {
      this.dom.resBonusRow.classList.add('hidden');
    }

    if (this.mode === 'campaign' && this.currentLevelIdx + 1 < CAMPAIGN_LEVELS.length) {
      this.dom.resNextBtn.classList.remove('hidden');
      this.dom.resNextBtn.textContent = '下一關 →';
    } else {
      this.dom.resNextBtn.classList.add('hidden');
    }

    this.dom.resultModal.classList.remove('hidden');
  }

  updateHud() {
    const pct = Math.min(100, Math.round((this.outputGrams / this.targetGrams) * 100));
    const remTime = Math.max(0, this.timeLimit - this.elapsed);
    this.dom.hudTimer.textContent = `${this.elapsed.toFixed(1)}s`;
    this.dom.hudTimer.classList.toggle('urgent', remTime <= 8);

    this.dom.hudGrams.textContent = `${Math.round(this.outputGrams)}/${this.targetGrams}g (${pct}%)`;
    this.dom.hudProgressFill.style.width = `${pct}%`;

    this.dom.hudDryness.textContent = `${Math.round(this.dryness)}%`;
    this.dom.hudDrynessFill.style.width = `${Math.round(this.dryness)}%`;
    this.dom.hudDrynessFill.classList.toggle('danger', this.dryness < 60);

    this.dom.hudStrainFill.style.width = `${Math.round(this.strain)}%`;
    this.dom.hudStrainWrap.classList.toggle('hot', this.strain > 65 || this.overstrainedTimer > 0);
    this.dom.hudMood.textContent = this.expression;
  }

  // ---- Canvas Rendering ----
  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Bathroom soft ceramic tile background
    this.drawBathroomBg(ctx);

    if (this.state === 'menu') return;

    ctx.save();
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

    // 3. Stool pieces (falling + active)
    for (const piece of this.fallingPieces) {
      this.drawStoolPiece(ctx, piece);
    }
    if (this.activePiece) {
      this.drawStoolPiece(ctx, this.activePiece);
    }

    // 4. Water front translucent shimmer & surface wave
    this.drawWaterBody(ctx, pf, false);

    // 5. Splash ripples & droplets
    this.drawParticles(ctx);

    // 6. Toilet porcelain rim & butt/sphincter visual cue
    this.drawToiletFrontAndNozzle(ctx, pf);

    // 7. Floating feedback texts
    for (const ft of this.floatingTexts) {
      const alpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '700 15px "Noto Sans TC", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore();

    // 8. Left & Right Dual Touch Sliders (always crisp on top!)
    this.drawDualSliders(ctx);
  }

  drawBathroomBg(ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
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
    const isMetal = t.id === 'airplane';

    // Outer porcelain shell silhouette
    ctx.save();
    ctx.beginPath();
    const lw = t.leftWall;
    const rw = t.rightWall;

    const rimLeftX = pf.toX(lw[0].x) - 18;
    const rimRightX = pf.toX(rw[0].x) + 18;
    const rimY = pf.toY(t.rimY);

    ctx.moveTo(rimLeftX, rimY);
    for (let i = 0; i < lw.length; i++) {
      ctx.lineTo(pf.toX(lw[i].x) - 14, pf.toY(lw[i].y) + 6);
    }
    ctx.lineTo(pf.toX(lw[lw.length - 1].x) - 4, pf.basinBottomY + 18);
    ctx.lineTo(pf.toX(rw[rw.length - 1].x) + 4, pf.basinBottomY + 18);
    for (let i = rw.length - 1; i >= 0; i--) {
      ctx.lineTo(pf.toX(rw[i].x) + 14, pf.toY(rw[i].y) + 6);
    }
    ctx.lineTo(rimRightX, rimY);
    ctx.closePath();

    // Soft drop shadow
    ctx.shadowColor = 'rgba(71, 61, 51, 0.14)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = isMetal ? '#CBD5E1' : '#FFFFFF';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = isMetal ? '#94A3B8' : '#E2DDD5';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Inner cavity cross-section
    ctx.beginPath();
    ctx.moveTo(pf.toX(lw[0].x), pf.toY(lw[0].y));
    for (let i = 1; i < lw.length; i++) {
      ctx.lineTo(pf.toX(lw[i].x), pf.toY(lw[i].y));
    }
    for (let i = rw.length - 1; i >= 0; i--) {
      ctx.lineTo(pf.toX(rw[i].x), pf.toY(rw[i].y));
    }
    ctx.closePath();

    const innerGrad = ctx.createLinearGradient(0, rimY, 0, pf.basinBottomY);
    if (isMetal) {
      innerGrad.addColorStop(0, '#E2E8F0');
      innerGrad.addColorStop(1, '#94A3B8');
    } else {
      innerGrad.addColorStop(0, '#F8FAFC');
      innerGrad.addColorStop(0.65, '#EEF4F9');
      innerGrad.addColorStop(1, '#DCE7F2');
    }
    ctx.fillStyle = innerGrad;
    ctx.fill();
    ctx.strokeStyle = isMetal ? '#64748B' : '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Highlight German inspection shelf distinctly so player understands the tactic!
    if (t.hasShelf && t.shelf) {
      const sh = t.shelf;
      const sx1 = pf.toX(sh.x1);
      const sy1 = pf.toY(sh.y1);
      const sx2 = pf.toX(sh.x2);
      const sy2 = pf.toY(sh.y2);

      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#94A3B8';
      ctx.stroke();

      // Subtle label on shelf
      ctx.font = '600 11px "Noto Sans TC", sans-serif';
      ctx.fillStyle = '#64748B';
      ctx.textAlign = 'center';
      ctx.fillText('陶瓷緩衝坡 ↘', (sx1 + sx2) * 0.5, (sy1 + sy2) * 0.5 + 16);
    }

    // Subtle danger splash line indicator
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(pf.toX(0.24), pf.buttDangerY);
    ctx.lineTo(pf.toX(0.76), pf.buttDangerY);
    ctx.strokeStyle = this.buttShockTimer > 0
      ? 'rgba(14, 165, 233, 0.9)'
      : 'rgba(14, 165, 233, 0.28)';
    ctx.lineWidth = this.buttShockTimer > 0 ? 2.5 : 1.5;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  drawWaterBody(ctx, pf, isBackPass) {
    const leftX = pf.poolLeftX;
    const rightX = pf.poolRightX;
    const poolW = rightX - leftX;
    const baseY = pf.waterY;
    const bottomY = pf.basinBottomY;
    const count = this.waterNodeCount;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(leftX, bottomY);
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const wx = leftX + t * poolW;
      const idleWave = Math.sin(this.elapsed * 2.6 + t * 7.5) * 1.6;
      const wy = baseY + this.waterNodes[i].h + idleWave;
      ctx.lineTo(wx, wy);
    }
    ctx.lineTo(rightX, bottomY);
    ctx.closePath();

    if (isBackPass) {
      const grad = ctx.createLinearGradient(0, baseY, 0, bottomY);
      grad.addColorStop(0, this.toilet.waterColor);
      grad.addColorStop(1, this.toilet.waterDeepColor);
      ctx.fillStyle = grad;
      ctx.fill();
    } else {
      // Translucent foreground water overlay + gleaming meniscus line
      ctx.fillStyle = 'rgba(186, 230, 253, 0.24)';
      ctx.fill();

      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const wx = leftX + t * poolW;
        const idleWave = Math.sin(this.elapsed * 2.6 + t * 7.5) * 1.6;
        const wy = baseY + this.waterNodes[i].h + idleWave;
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawStoolPiece(ctx, piece) {
    const nodes = piece.nodes;
    if (!nodes || nodes.length === 0) return;
    const st = piece.stool || this.stool;

    ctx.save();
    // Draw shadow layer first for tactile 3D roundness
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      ctx.beginPath();
      ctx.arc(n.x + 1.5, n.y + 2, n.r, 0, Math.PI * 2);
      ctx.fillStyle = st.shadow;
      ctx.fill();
    }

    // Draw smooth connecting capsule strokes between consecutive nodes
    if (nodes.length > 1) {
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineCap = 'round';
        ctx.lineWidth = (a.r + b.r);
        ctx.strokeStyle = st.color;
        ctx.stroke();
      }
    }

    // Draw each node body + glossy highlight
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = st.color;
      ctx.fill();

      // Cute soft highlight
      ctx.beginPath();
      ctx.arc(n.x - n.r * 0.28, n.y - n.r * 0.24, Math.max(1.5, n.r * 0.34), 0, Math.PI * 2);
      ctx.fillStyle = st.highlight;
      ctx.globalAlpha = 0.52;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  drawParticles(ctx) {
    ctx.save();
    // Surface ripples
    for (const r of this.ripples) {
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.28, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 255, 255, ${r.alpha})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Flying splash droplets
    for (const d of this.droplets) {
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = d.isJet ? 'rgba(14, 165, 233, 0.95)' : 'rgba(56, 189, 248, 0.88)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(d.x - d.r * 0.25, d.y - d.r * 0.25, d.r * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fill();
    }
    ctx.restore();
  }

  drawToiletFrontAndNozzle(ctx, pf) {
    const t = this.toilet;
    const rimY = pf.toY(t.rimY);
    const rimLeftX = pf.toX(t.leftWall[0].x) - 20;
    const rimRightX = pf.toX(t.rightWall[0].x) + 20;

    ctx.save();
    // Toilet seat left & right rounded caps (cross-section view)
    ctx.fillStyle = t.id === 'airplane' ? '#E2E8F0' : '#FFFFFF';
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;

    // Left seat rim
    this.roundRect(ctx, rimLeftX - 4, rimY - 9, 32, 16, 8);
    ctx.fill();
    ctx.stroke();
    // Right seat rim
    this.roundRect(ctx, rimRightX - 28, rimY - 9, 32, 16, 8);
    ctx.fill();
    ctx.stroke();

    // Cute stylized peach-bum silhouette seated above the bowl
    const cx = pf.nozzleX;
    const ny = pf.nozzleY;
    const blush = Math.min(1, this.strain / 100);
    const shockCold = this.buttShockTimer > 0;

    // Color shifts gently warmer when straining, or icy-tint flash when splashed!
    const r = Math.round(253 + (shockCold ? -45 : 0));
    const g = Math.round(216 - blush * 62 + (shockCold ? 15 : 0));
    const b = Math.round(196 - blush * 68 + (shockCold ? 45 : 0));
    const skinFill = `rgb(${r},${g},${b})`;
    const skinStroke = shockCold ? '#38BDF8' : '#E2A78A';

    // Slight squeeze / tension deformation based on aperture & push force
    const squeezeX = (1 - this.aperture) * 4 - this.force * 3;
    const pushDownY = this.force * 5;

    ctx.fillStyle = skinFill;
    ctx.strokeStyle = skinStroke;
    ctx.lineWidth = 2.4;

    // Left cheek
    ctx.beginPath();
    ctx.ellipse(cx - 32 + squeezeX * 0.4, ny - 14 + pushDownY * 0.5, 34, 24, -0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Right cheek
    ctx.beginPath();
    ctx.ellipse(cx + 32 - squeezeX * 0.4, ny - 14 + pushDownY * 0.5, 34, 24, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Aperture ring / nozzle visualizer (shows exact live opening width!)
    const openPx = 3 + this.aperture * 16;
    ctx.beginPath();
    ctx.ellipse(cx, ny + 3 + pushDownY * 0.3, openPx, 4.5 + this.aperture * 3, 0, 0, Math.PI * 2);
    ctx.fillStyle = this.aperture > 0.08 ? '#6D4534' : '#C98A70';
    ctx.fill();
    ctx.strokeStyle = '#9A634B';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Cold splash droplets icon on cheeks when hit by Poseidon's Kiss!
    if (shockCold) {
      ctx.font = '700 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('❄️💦', cx, ny - 26);
    }

    // Strain steam puffs when overstrained
    if (this.strain > 70 || this.overstrainedTimer > 0) {
      ctx.font = '700 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💢', cx + 48, ny - 30);
      ctx.fillText('💢', cx - 48, ny - 30);
    }

    ctx.restore();
  }

  drawDualSliders(ctx) {
    const { railTop, railBottom, railHeight, leftX, rightX } = this.getSliderGeometry();
    const trackW = 14;

    // ---- LEFT SLIDER: 肛門開閂幅度 (Aperture) ----
    this.drawOneSlider(ctx, {
      x: leftX,
      top: railTop,
      bottom: railBottom,
      height: railHeight,
      width: trackW,
      value: this.aperture,
      active: this.leftPointerId !== null || this.keys.w || this.keys.s,
      labelTop: '張大',
      labelBottom: '夾緊',
      title: '開閂',
      pctText: `${Math.round(this.aperture * 100)}%`,
      fillColor: '#F59E0B',
      fillTopColor: '#F97316',
      knobEmoji: '⭕',
      // Highlight sweet-spot aperture band for current stool
      sweetMin: Math.max(0.14, this.stool.minAperture + 0.04),
      sweetMax: Math.min(0.62, this.stool.minAperture + 0.34),
    });

    // ---- RIGHT SLIDER: 用力擠出力度 (Push Force) ----
    this.drawOneSlider(ctx, {
      x: rightX,
      top: railTop,
      bottom: railBottom,
      height: railHeight,
      width: trackW,
      value: this.force,
      active: this.rightPointerId !== null || this.keys.up || this.keys.down,
      labelTop: '谷盡',
      labelBottom: '放鬆',
      title: '力度',
      pctText: `${Math.round(this.force * 100)}%`,
      fillColor: this.strain > 70 ? '#EF4444' : '#10B981',
      fillTopColor: '#EF4444',
      knobEmoji: '💪',
      sweetMin: 0.22,
      sweetMax: 0.68,
    });
  }

  drawOneSlider(ctx, cfg) {
    ctx.save();
    const { x, top, bottom, height, width, value, active, labelTop, labelBottom, title, pctText, fillColor, fillTopColor, sweetMin, sweetMax } = cfg;

    // Touch zone subtle backdrop pill
    ctx.fillStyle = active ? 'rgba(255, 255, 255, 0.78)' : 'rgba(255, 255, 255, 0.52)';
    ctx.strokeStyle = active ? 'rgba(15, 23, 42, 0.18)' : 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, x - 27, top - 48, 54, height + 96, 27);
    ctx.fill();
    ctx.stroke();

    // Rail background
    ctx.fillStyle = 'rgba(148, 163, 184, 0.28)';
    this.roundRect(ctx, x - width * 0.5, top, width, height, width * 0.5);
    ctx.fill();

    // Sweet spot zone indicator inside rail
    const sTop = bottom - sweetMax * height;
    const sHeight = (sweetMax - sweetMin) * height;
    ctx.fillStyle = 'rgba(16, 185, 129, 0.20)';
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

    ctx.font = '700 10px "Noto Sans TC", sans-serif';
    ctx.fillStyle = '#1E293B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pctText, x, knobY);

    // Top & bottom labels (safely outside 0% and 100% knob radius!)
    ctx.font = '700 11px "Noto Sans TC", sans-serif';
    ctx.fillStyle = '#475569';
    ctx.fillText(title, x, top - 36);
    ctx.font = '600 10px "Noto Sans TC", sans-serif';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(labelTop, x, top - 23);
    ctx.fillText(labelBottom, x, bottom + 26);
    ctx.fillText('▲▼', x, bottom + 39);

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
