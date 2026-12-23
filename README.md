# 順暢大師 Well Poop 🚽✨

[![Cloudflare 正式版](https://img.shields.io/github/v/release/KingsleyKwan/well_poop?label=Cloudflare%20%E6%AD%A3%E5%BC%8F%E7%89%88%20(main)&color=0284c7&style=for-the-badge)](https://well-poop.sley.workers.dev/)
[![GitHub Beta 測試版](https://img.shields.io/github/v/release/KingsleyKwan/well_poop?include_prereleases&label=GitHub%20Beta%20%E6%B8%AC%E8%A9%A6%E7%89%88%20(beta)&color=f59e0b&style=for-the-badge)](https://kingsleykwan.github.io/well_poop/)

![順暢大師 Well Poop Preview](./assets/preview.jpg)

一隻專為手機雙手操作設計、輕鬆搞笑得嚟又講求技術嘅物理如廁遊戲！

---

## 🌐 部署環境與版本狀態（Deployment & Version Status）

> 本專案採用 **GitHub Pages（`beta` 分支）先測試 → 確認冇問題再合併上 Cloudflare（`main` 分支）正式發佈** 流程。每次兩邊任何一邊更新，都會同步記錄喺 [`CHANGELOG.md`](./CHANGELOG.md) 嘅版本變化表同 [GitHub Releases](https://github.com/KingsleyKwan/well_poop/releases)。

| 環境 | 網址 | 分支 | 目前版本 | 最後更新 | 備註 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 🚀 **Cloudflare 正式版（Production）** | https://well-poop.sley.workers.dev/ | `main` | **`v1.12.0`** | 2026-12-23 | 新增「❄️ 凍凍廁板」系統（微凍／凍／超凍，7 秒線性解凍＋雙滑桿動態結冰＋日式暖板免疫＋4 個新稱號共 56 個）、12/24 平安夜超凍廁板首發日，及香港實時氣溫（HKO／Open-Meteo）連動每日凍板機率 |
| 🧪 **GitHub 測試版（Beta）** | https://kingsleykwan.github.io/well_poop/ | `beta` | **`v1.12.1-beta.1`** | 2026-12-23 | 屎屎電視台新增第一名重播分數差額核對（差 >100 分自動略過改播三甲分差速報＋多句形容；差 ≤100 分於重播及得分表加註即時重現誤差提示） |

- 📜 **完整版本變化 Log**：[`CHANGELOG.md`](./CHANGELOG.md) ｜ 🏷️ **所有發佈紀錄**：[GitHub Releases](https://github.com/KingsleyKwan/well_poop/releases)
- 🤖 **AI / 開發者協作指引**：請先閱讀根目錄嘅 [`AGENTS.md`](./AGENTS.md)，入面整理咗完整架構、兩階段發佈流程、計分規則同語氣規範。

---

## 遊戲特色

### 🎮 雙手（亦支援單手）物理操控
- **開場 `READY → SET → START!` 均速浮動起跑（`1.35s–1.55s`）**：先睇剪影除褲坐低，起跑條到終點彈出 `START!` 先開始計時；未坐穩偷步會賴落褲／廁板重扣分（甚至變負分！）。
- **左邊「開合」滑桿 (0% – 100%)**：拉到綠區打開出口（放手會自動固定幅度）；拉到最底（`<12%`）即時 **✂️ 夾斷**。
- **右邊「力度」滑桿 (0% – 100%)**：保持喺綠色安全區令屎尾**貼水緩降**；推入上方紅色區（⚠️易濺）會高速跌落濺水，而且 **「腹壓」谷到 100% 會抽筋失控斷屎**。
- **電腦鍵盤支援**：`W / S` 控制左邊開合，`↑ / ↓` 控制右邊力度，`Space` 快速夾斷。
- **新手步步指引**：首次開局內置 3 步互動教學＋雙手虛線示範（睇教學期間自動暫停計時）。

### 💩 5 種大便狀態 × 9 款特色馬桶 × 3 檔水深
- **大便狀態**：🍌 黃金香蕉、🌰 乾硬羊屎粒、🍦 軟綿雪糕、🌶️ 麻辣噴射、🐍 超長巨蟒。
- **馬桶與場景**：🚽 家居標準坐廁、🌊 美式深水大池、🇩🇪 德式乾爽平台、🕳️ 深淵蹲廁、✈️ 飛機亂流窄廁、🏃 馬拉松臨時廁所（無水乾坑）、🌊 海邊自然蹲廁（海浪）、🇯🇵 日式智能免治馬桶（洗屁股）、🪣 舊式紅膠桶廁所（倒水沖廁）。

### 📖 豐富模式、電視台重播、99 條豆知識與彩蛋
- **📺 每日回顧「屎屎電視台」＋第一名 60Hz 實戰重播**：每日首次開 game 播報昨日戰況、星期五問卷結果，並用 60Hz 確定性物理重播昨日每日挑戰第一名嘅完整實戰操作！
- **💡 99 條廁所豆知識（`#01/99`–`#99/99`）**：每次開 game 隨機展示手繪風插畫豆知識，支援一撳分享 1080×1080 圖卡＋文字＋遊戲網址。
- **📅 每日隨機 ＋ 🏆 每日排行榜**：全球統一香港時間（`Asia/Hong_Kong`）換日，完成每日挑戰自動入榜（未填名玩家自動配 160+ 搞笑隨機暱稱），附「🎲 即場隨機抽一局」。
- **📖 故事模式（兩章共 15 關）**：第一章《普通香港人嘅如廁日常》10 關（含**渣打香港馬拉松**起跑前臨時廁所）；第二章《旅行唔好痾塞酒店廁所》5 關（含太長塞喉泵通規則）。每關需達 **B 級（1,350 分以上）** 先可解鎖下一關。
- **🧪 自由配搭 ＋ 🗳️ 每星期廁所小問卷 ＋ 🌐 粵／日／英三語切換**。
- **🧻 完事衛生流程**：排完即鎖定秒數，按順序（洗屁股 →）抹紙 → 企起身 → 閂廁板 → S 型喉物理沖廁（玩過一局後解鎖快速沖廁）。
- **🎁 52 個稱號 ＋ 隱藏彩蛋**：金菇「聽日見」、黃金粟米、紅肉火龍果、無晒廁紙、停水無沖廁水、塞廁所泵通渠、廁所小強拍打、地震前小強走鬼預警、飛機劇烈氣流、停電、電話滑出凌空救機、有人推門快腳頂住等！

### ☁️ 雲端儲檔與朋友挑機分享
- **☁️ 雲端帳號同步（Supabase）**：免登入亦可訪客遊玩；登入後支援跨裝置、跨網站（`github.io` ↔ `workers.dev`）無損自動合併儲檔（支援 Email 免密碼登入，並預留 Google / Facebook 一鍵登入）。
- **⚔️ 挑機連結、VS 對比圖與戰績圖**：每局、接受挑機後嘅「你 VS 對手」1200×630 分數對比圖、故事總分、整個稱號圖鑑同單一稱號都可生成分享圖＋動態預覽短連結！

---

## 本地執行與驗證

專案使用純原生 ES Modules，無需 build：

```bash
# 全模組語法檢查（17 個 JS 檔案）
node --check levels.js && node --check audio.js && node --check cloud-config.js && node --check cloud.js && node --check share-codec.js && node --check i18n-messages.js && node --check i18n.js && node --check stats.js && node --check poll.js && node --check leaderboard.js && node --check analytics.js && node --check trivia-data.js && node --check trivia.js && node --check replay.js && node --check daily-review.js && node --check game.js && node --check worker.js

# 啟動本地測試伺服器
python3 -m http.server 8080 --bind 127.0.0.1
```

然後用瀏覽器打開 `http://127.0.0.1:8080`。
