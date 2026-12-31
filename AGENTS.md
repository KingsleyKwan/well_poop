# AGENTS.md — 順暢大師 Well Poop (`KingsleyKwan/well_poop`)

> Cross-AI project guide for Codex, Claude Code, Gemini / Antigravity, Cursor, Copilot, and human contributors.
> Read this file first before modifying the repository.

---

## 1. Project Overview

**《順暢大師 Well Poop》** is a mobile-first, humorous Hong Kong Cantonese (`zh-HK`) HTML5 Canvas physics game built with zero build step (vanilla ES Modules, HTML5 Canvas 2D, Web Audio API).

Players control two vertical touch sliders (or keyboard) to manage stool extrusion, diving-style rip water entry, abdominal strain, hygienic post-poop finishing rituals, and surprise Easter eggs—competing on speed, volume, splash-free dryness, and trick scores.

### Live Deployments (Two-Stage Beta → Production Pipeline)
- **Production — Cloudflare Workers (`main` branch, auto-deploy)**: https://well-poop.sley.workers.dev/ (Primary public site + Dynamic OG Preview `/c/` `/p/` `/og/`)
- **Beta / Staging — GitHub Pages (`beta` branch, auto-deploy)**: https://kingsleykwan.github.io/well_poop/ (Always deploy & test new changes here FIRST!)
- **Privacy Policy & Data Deletion**: https://well-poop.sley.workers.dev/privacy.html
- **Cloud Save Backend (Supabase)**: Project ID `xgvkvgbafmjnedndvbzj` (Singapore `ap-southeast-1`), table `public.well_poop_saves` with strict RLS.

---

## 2. File Map & Architecture

| File | Purpose |
| :--- | :--- |
| `index.html` | App shell, full-bleed `<canvas>`, HUD, ritual controls, 3-step live tutorial coach, modals (Result, Story Briefing, Title Collection, Universal Share Card, How-To-Play Guide, Cloud Account Login/Sync, Leaderboard, Weekly Poll, Toilet Trivia, Daily Review TV), OG meta tags. |
| `style.css` | Mobile-first responsive styling, touch-action / text-selection lock (`user-select: none` globally, `text` inside inputs), **Ceci Varsity Mint ceramic palette** (`#F1FAF7`/`#DDF0EA`, `#4DC6B6→#21897D`, caramel `#9C5A35`, star gold `#F2C94C`), modal cards, Daily Review TV styling, toast notifications. |
| `levels.js` | Game data catalogs: **5 stool types**, **9 toilet designs**, **3 water depths**, **Story Mode** (Ch. 1 `《普通香港人嘅如廁日常》` 10 levels + Ch. 2 `《旅行唔好痾塞酒店廁所》` 5 levels + Ch. 3 `《偷懶時去痾屎》` 5 levels), **52 unlockable titles** (`TITLE_CATALOG`), HKT-pinned deterministic daily challenge (`getDailyChallenge`), instant random (`getRandomChallenge`). |
| `audio.js` | Procedural Web Audio API sound effects (`SoundEngine`) — zero external audio files. |
| `game.js` | Main `WellPoopGame` class: Canvas 2D cutaway toilet & silhouette renderer (including `1.35s–1.55s` constant-speed `READY → SET → START!` animation), stool/water/splash/diving-rip/S-trap flush physics, deterministic 60Hz replay recording & playback hooks, 13+ hidden Easter eggs (incl. pre-quake omen roach combo), interactive tutorial coach, scoring engine, canvas scorecard & VS comparison image generator, URL challenge & share system, and Cloud Account UI bindings. |
| `i18n.js` & `i18n-messages.js` | Shared tri-lingual (`zh-HK` / `ja` / `en`) localization singleton & message packs. **All modules importing `i18n.js` must keep matching `?v=` query strings so they share one singleton instance.** |
| `daily-review.js` | **Daily Review TV (`📺 屎屎電視台`)**: first-open-each-HKT-day TV news recap with rotating anchors, yesterday's stats, Friday poll results, embedded first-place replay playback, and commercial-break Toilet Trivia ad. |
| `replay.js` | **Daily First-Place 60Hz Replay Engine**: deterministic Mulberry32 PRNG + 60Hz lever sampler/encoder (`REPLAY_VERSION = 2`), Supabase RPC uploader (`well_poop_submit_daily_replay`), and `localStorage` fallback. |
| `trivia.js` & `trivia-data.js` | Startup **Toilet Trivia (`💡 廁所豆知識`)** modal with **99 tri-lingual facts (`#01/99`–`#99/99`)**, bespoke Canvas 2D illustrations, and 1080×1080 shareable PNG card + text + URL sharing. |
| `leaderboard.js` | HKT-pinned Daily Challenge Leaderboard with auto-assigned fun random nicknames for unnamed players and private-browsing fallback guest key. |
| `poll.js` | Weekly Toilet Poll (Fri 00:00 HKT cycle) backed by Supabase `well_poop_poll_votes`. |
| `stats.js` | Anonymous gameplay telemetry (`session_start`, `round_start`, `round_complete`, `share_click`) to Supabase `well_poop_stats_events`. |
| `analytics.html` & `analytics.js` | Unlisted (`noindex, nofollow`), iPhone Safari–friendly live analytics dashboard (strict CSP compliant via external script). |
| `cloud-config.js` | Public frontend Supabase config (`supabaseUrl`, `supabaseAnonKey` publishable key, provider toggles). **NEVER put `service_role` or secret keys here.** |
| `cloud.js` | `CloudSaveClient` + lossless `mergeSaveData()` / `normalizeSaveData()`. Lazy-loads `@supabase/supabase-js@2` ESM, auto-detects live enabled providers via `/auth/v1/settings`, supports Email OTP/Magic Link, Google OAuth, Facebook OAuth, debounced background upsert, and offline retry. |
| `share-codec.js` | Shared between browser & Cloudflare Worker: compact binary `/p/<packed>` URL encoder/decoder (v1 unsigned + v2 signed negative scores) + Supabase `well_poop_shares` short-link (`/c/<code>`) & 1200×630 JPEG OG preview publisher/fetcher. |
| `worker.js` | Cloudflare Worker entry point serving `/c/<code>` short links, `/p/<packed>` offline fallback links, `/og/<code>.jpg` dynamic 1200×630 scene+stool+score OG preview images, and `HTMLRewriter` metadata/payload injection. |
| `wrangler.jsonc` | Cloudflare Workers static assets config (`run_worker_first` on `/`, `/index.html`, `/c/*`, `/p/*`, `/og/*`). |
| `_headers` | Cloudflare response headers (`X-Content-Type-Options`, `Referrer-Policy`, strict CSP, `X-Robots-Tag` on `/analytics.html`, cache durations). |
| `.assetsignore` | Excludes non-web files (`worker.js`, `wrangler.jsonc`, `README.md`, `AGENTS.md`, `CHANGELOG.md`, `supabase-setup.sql`, `supabase-daily-replays.sql`, `brand/`, `.git`) from Cloudflare static assets. |
| `CHANGELOG.md` | Release history in Hong Kong Cantonese (`zh-HK`); updated alongside every GitHub Release. |
| `privacy.html` | Cantonese + English Privacy Policy & User Data Deletion page (required for Google & Meta/Facebook OAuth apps). |
| `supabase-setup.sql` | Idempotent SQL script creating `public.well_poop_saves`, `public.well_poop_shares`, `public.well_poop_poll_votes`, `public.well_poop_stats_events`, and `public.well_poop_daily_leaderboard` with RLS & `GRANT`s. |
| `supabase-daily-replays.sql` | Idempotent SQL script creating `public.well_poop_daily_replays` (public read, write-only via `SECURITY DEFINER` RPC `well_poop_submit_daily_replay` enforcing first-place & today/yesterday retention). |
| `manifest.json` & `assets/` | PWA manifest, cute poop mascot app icons (`icon.png`, `icon-192.png`), mint-tiled social preview (`preview.jpg`). |
| `brand/ceci/` | **Official Brand Ambassador Character Bible (`CECI_CHARACTER_BIBLE.md`)** & visual identity-lock reference sheets (`01_master_portrait.jpg`, `02_turnaround_sheet.jpg`, `03_expressions_sheet.jpg`) for **Ceci（屎屎）**. Excluded from Cloudflare static bundle via `.assetsignore`. |

---

## 3. Core Gameplay, Physics & Scoring Rules (Do Not Break)

### Controls & Opening Sequence
- **Opening `READY → SET → START!` (`1.45s`)**: Round timer stays at `0.00s` (`⏳READY`) while the silhouette pulls trousers down (`0–54%`) and sits/squats down (`34–100%`). Timer starts only when **`START!`** flashes. Extruding before `START!` triggers a **False Start** (`-750` onto trousers or `-550` onto toilet seat/pit rim, escalating up to `-1800` if pushed continuously), leaves persistent splat stains, voids the `+500` zero-splash bonus, and **removes the 0-point floor** so total score can drop negative (unlocking `👖 賴屎大王`, `🎨 廁板彩繪師`, `📉 負分傳說`).
- **Left slider (`開合`, 0–100%)**: Sticky aperture control (stays where released; pulling `< 12%` snaps shut to `✂️ 夾斷` pinch-off). Keyboard: `W`/`S`, `Space` to pinch.
- **Right slider (`力度`, 0–100%)**: Extrusion force (green safe zone = slow water-skimming descent; red top zone `⚠️易濺` = fast drop / splash risk). Tapping gives a short `0.65s` push pulse. Keyboard: `↑`/`↓` with progressive hold ramp.
- **Strain (`腹壓`, 0–100%)**: Displayed with numeric `%` in HUD; reaching 100% triggers cramp/uncontrolled break.

### Modes & Pass Gate
1. **📅 每日隨機 (Default)**: Deterministic global daily challenge + `🎲 即場隨機抽一局`.
2. **📖 故事模式 (10 Chapters)**: Everyday Hong Kong life storyline (including Ch. 7 **`渣打香港馬拉松`** dry squat porta-potty).
   - **Pass Gate**: Players must score at least **B rank (`>= 1,350` pts)** (`getStoryPassScore()`) to clear a chapter and unlock the next chapter.
3. **🧪 自由配搭**: Pick any of 5 stools × 9 toilets × 3 water depths.
4. **⚔️ 朋友挑機**: Shared URL parameters (`/c/<code>`, `/p/<packed>`, or legacy `?s=&t=...`) launch head-to-head comparison on the exact same setup.

### Scoring Rules
- **Base Dryness Score** scales by output volume (`600 * Math.pow(volRatio, 1.15)`) so 0g completion yields `0` pts (`F`), preventing idle cheesing.
- **Time Score**: Par time (`評分目標`) grants base time points; finishing faster awards `+1 pt / 10ms` speed bonus (canceled to `+0` if `splashHits >= 4`). Game timer pauses during `READY` and Tutorial Steps 1–2 (`isTutorialTimerPaused()`).
- **Splash Penalty**: Body splash hits deduct points (capped at `-900`); normal runs floor final total at `0` (only premature False Starts can push total negative). Zero splash hits (with no false start) awards the **`+500` 零水花完美大師獎**.
- **Trick Score**: Diving-style rip entry (`跳水壓水花`) for water toilets, or clean-landing score (up to `+360`) for dry-shelf (`german`) and dry-pit (`marathon`) toilets.
- **Post-Poop Hygienic Ritual**: Locked completion timer, then sequential steps (`洗屁股` on Japanese washlet → `抹紙` → `企起身` → `閂廁板` → `沖廁` with S-trap pipe physics). Unlocks `⏩ 快速完成並直接沖廁` (`fastFinishRitual`) after completing 1 round (`saveData.ritualSeen`).

### Save Data Schema (`localStorage` key `well_poop_save_v1` & Supabase `well_poop_saves.save_data`)
```json
{
  "bestScores": { "1": 2350 },
  "bestRanks": { "1": "S" },
  "dailyScores": { "2026-12-10": 2410 },
  "dailyRanks": { "2026-12-10": "S+" },
  "unlockedTitles": ["master", "corn_collector"],
  "playerName": "Joni",
  "unlockedLevel": 2,
  "tutorialDone": true,
  "ritualSeen": true
}
```
- **Guest-first UX**: Never put a mandatory login wall in front of gameplay.
- **Lossless Cloud Merge**: `mergeSaveData()` always keeps higher scores/ranks per chapter & date, unions `unlockedTitles`, takes max `unlockedLevel` (verified against `>= 1350` pass gate), and OR-merges `tutorialDone`/`ritualSeen`.

---

## 4. Design, Visual & Copywriting Conventions

- **Language**: Natural Hong Kong Cantonese (`zh-HK`), e.g. `開合`, `力度`, `腹壓`, `自由配搭`, `尋晚`, `跳過`, `撳`, `唔使`, `交畀`, `排出時間已鎖定`, `屎之煉金術師`, `愛玩（屎）水嘅人`. Use full-width `！` after Chinese characters.
- **Preserved User Choices**:
  - Keep cutaway cross-section toilet + silhouette character visual style (with glossy 3D stool rendering and moonlight rim lighting on dark scenes).
  - Keep the deliberate title **`屎滴加`** as-is.
  - Keep Chapter 7 official name **`渣打香港馬拉松`**.
  - Keep Story Mode pass gate at **B rank (`1,350` pts)**.
- **Brand Ambassador Ceci（屎屎）Visual Identity Lock**:
  - Whenever generating or editing ANY image or video featuring brand ambassador **Ceci（屎屎）**, ALWAYS read `brand/ceci/CECI_CHARACTER_BIBLE.md` first and attach `brand/ceci/01_master_portrait.jpg` (plus `02_turnaround_sheet.jpg` / `03_expressions_sheet.jpg` as needed).
  - Strictly preserve her 3 custom mascot accessories (left-side glossy poop-with-golden-star hairclip, mint varsity jacket left-chest embroidered poop-with-golden-star shield patch, right-wrist thin silver poop-with-golden-star charm bracelet), very faint subtle aegyo-sal / smooth bright under-eyes (**NEVER deep under-eye bags or heavy lower-eyelid shadows**), ultra-light sheer blush, slim fitted white ribbed crop top + white pleated skirt, **genuinely very shy demeanor (blushes & glances left/right in embarrassment whenever saying her own nickname "屎屎" in front of people)**, and **small dainty mouth movements (NEVER open mouth wide)**.
  - Keep UI palette unified with Ceci's varsity jacket (`#F1FAF7`/`#DDF0EA`, mint-teal `#4DC6B6→#21897D`, caramel `#9C5A35`, star gold `#F2C94C`).
- **Mobile Viewport Hygiene**: Always test at `390×844`. Avoid HUD overlap, ensure canvas action zone stays unobstructed, and keep touch sliders responsive without triggering browser text selection or scroll bounce.

---

## 5. Development & Verification Checklist

No build or bundler step is required. Before committing any change:
1. Run JS syntax checks on all modules:
   ```bash
   node --check levels.js && node --check audio.js && node --check cloud-config.js && node --check cloud.js && node --check share-codec.js && node --check game.js && node --check worker.js
   ```
2. Bump the `?v=` cache-busting query string on `./style.css`, `./game.js`, and all ESM imports in `index.html` / modules, AND update `version.json` (`version` & `build`) to match `GAME_VERSION` / `GAME_BUILD` in `game.js` whenever CSS/JS changes.
3. Serve locally and test in mobile viewport (`390×700` & `390×844`):
   ```bash
   python3 -m http.server 8080 --bind 127.0.0.1
   ```
4. Verify zero console errors, zero-scroll home/challenge fit, clean HUD/modal alignment, and intact `localStorage` persistence.
5. **Two-Stage Release Workflow & Mandatory Version Logging (NEVER skip!)**:
   - **Stage 1 — Ship to GitHub Beta FIRST (`beta` branch → GitHub Pages `kingsleykwan.github.io/well_poop/`)**:
     - Do ALL new development & bug fixes on branch **`beta`** (NEVER push untested changes straight to `main` unless the user explicitly asks to deploy directly to Cloudflare Production!).
     - Update **`CHANGELOG.md`**:
       1. Add a new row at the top of `## 📋 環境版本變化紀錄（GitHub Beta / Cloudflare 正式版）` showing `日期 | 🧪 GitHub Beta | 舊版 → vX.Y.Z-beta.N | beta | 更新摘要`.
       2. Add the Hong Kong Cantonese (`zh-HK`) release notes section for `vX.Y.Z-beta.N`.
     - Update **`README.md`**: update the **GitHub 測試版（Beta）** row in the Version Status table to `vX.Y.Z-beta.N` and date.
     - Push to `origin/beta` (auto-deploys ONLY to GitHub Pages Beta; Cloudflare Production stays untouched on `main`!).
     - Publish a GitHub **Pre-release** tagged on `beta`:
       ```bash
       gh release create vX.Y.Z-beta.N -R KingsleyKwan/well_poop --target beta --prerelease --title "vX.Y.Z-beta.N (Beta) — ..." --notes "..."
       ```
       *(This automatically updates the live `GitHub Beta 測試版` badge on `main`'s `README.md` without touching `main`!)*
     - Give the user the Beta test URL (`https://kingsleykwan.github.io/well_poop/`) and wait for confirmation before promoting to Cloudflare.
   - **Stage 2 — Promote to Cloudflare Production (`beta` → `main` → `well-poop.sley.workers.dev/`)**:
     - Only AFTER the user confirms Beta looks good, merge `beta` into `main`.
     - Update **`CHANGELOG.md`**:
       1. Add a new row at the top of `## 📋 環境版本變化紀錄（GitHub Beta / Cloudflare 正式版）` showing `日期 | 🚀 Cloudflare 正式版 | 舊正式版 → vX.Y.Z | main | 正式發佈摘要`.
       2. Finalize the `vX.Y.Z` changelog heading.
     - Update **`README.md`**: update BOTH rows in the Version Status table so Production (`main`) and Beta (`beta`) show `vX.Y.Z`.
     - Push `main` (auto-deploys to Cloudflare Workers Production) and fast-forward `beta` so both branches share the release log commit.
     - Publish the official **GitHub Release** tagged on `main`:
       ```bash
       gh release create vX.Y.Z -R KingsleyKwan/well_poop --target main --title "vX.Y.Z — ..." --notes "..."
       ```

---

## 6. Roadmap / Planned Future Work

### Recently Completed
- [x] Core physics, 5 stool types, 9 toilets, 3 water depths, diving rip entry & S-trap flush physics
- [x] 10-chapter Story Mode (`《普通香港人嘅如廁日常》`) with B-rank (`1,350+`) pass gate
- [x] 52 unlockable titles (incl. 3 False-Start titles) + 13 hidden Easter eggs
- [x] Opening `READY → SET → START!` pull-pants/sit-down animation + premature false-start stains & negative-score penalties
- [x] 6-char short share links (`/c/<code>`), compact `/p/` fallback (v1 + v2 negative scores), and dynamic 1200×630 scene+stool+score OG preview images (`/og/<code>.jpg`) compatible with WhatsApp, Signal, iMessage, and Telegram
- [x] Supabase Cloud Save architecture (`cloud.js`, `cloud-config.js`, `supabase-setup.sql`, `privacy.html`) with live Email login & lossless cross-domain sync (`github.io` ↔ `workers.dev`)
- [x] Zero-scroll compact mobile App Bar header + visual Two-Hand SVG onboarding diagrams & animated finger drag cues + emoji-free minimal share text
- [x] Two-stage GitHub Pages Beta (`beta`) → Cloudflare Workers Production (`main`) pipeline with live version dashboard (`README.md`) & deployment version transition log (`CHANGELOG.md`) + GitHub Releases
- [x] Tri-lingual (`zh-HK` / `ja` / `en`) localization (`i18n.js`, `i18n-messages.js`), Chapter 2 (`《旅行唔好痾塞酒店廁所》`) clogging rules, Weekly Toilet Poll (`poll.js`), Anonymous Telemetry (`stats.js`) & iPhone-friendly `/analytics.html`
- [x] HKT-pinned Daily Challenge Leaderboard (`leaderboard.js`) with auto-assigned random nicknames & private-browsing fallback, VS comparison 1200×630 scorecard, constant-speed variable start (`1.35s–1.55s`), and pre-quake omen roach combo
- [x] Startup **Toilet Trivia (`💡 廁所豆知識`)** modal (`trivia.js`, `trivia-data.js`) with **99 tri-lingual facts (`#01/99`–`#99/99`)**, bespoke Canvas 2D illustrations, and 1080×1080 shareable card + text + URL sharing
- [x] **Daily Review TV (`📺 屎屎電視台`, `daily-review.js`)** & **Daily First-Place 60Hz Replay System** (`replay.js`, `supabase-daily-replays.sql`) with Mulberry32 deterministic physics and Supabase `SECURITY DEFINER` RPC shared storage

### Planned / Next Up
- [ ] **Enable Google OAuth Login** in Supabase Auth Providers (Google Cloud Console OAuth Client → button auto-appears in-game via `detectLiveProviders()`).
- [ ] **Enable Facebook OAuth Login** in Supabase Auth Providers (Meta for Developers App + Privacy Policy `privacy.html` → button auto-appears automatically).
- [ ] **Supabase Email 6-Digit OTP Template**: Update Supabase Magic Link email template to display `{{ .Token }}` alongside `{{ .ConfirmationURL }}` for frictionless in-app code entry inside iOS/WhatsApp WebViews.
- [ ] **Accessibility & Polish**:
  - "Reduce motion / screen shake" toggle (helpful for airplane turbulence & earthquake chapters).
  - Practice / no-timer sandbox mode.
  - Explicit "One-Hand Mode" indicator / toggle and visual pattern labels inside slider green zones (colorblind-friendly).
  - Custom SVG/illustrated icons replacing system emojis in toilet/stool pickers for tighter visual cohesion with the mascot.
  - Optional Service Worker for true offline PWA play.
