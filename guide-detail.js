/**
 * Well Poop (順暢大師) — 高分技巧與 13 彩蛋圖解詳頁 (Illustrated High-Score & Bonus Detail Pages)
 * Renders interactive, full-page illustrated detail sheets for all 5 core scoring mechanics
 * and all 13 hidden Easter egg bonuses inside #guide-modal (tri-lingual: zh-HK / ja / en).
 */
import { getLocale, onLocaleChange } from './i18n.js?v=20261227v1144b2';

const UI = {
  'zh-HK': {
    back: '← 返回高分技巧',
    prev: '◀ 上一項',
    next: '下一項 ▶',
    coreBadge: (i, n) => `🔥 五大核心 ${i}/${n}`,
    eggBadge: (i, n) => `🎁 隱藏彩蛋 ${i}/${n}`,
    secHow: '🎯 觸發條件與計分方式',
    secTip: '💡 高手實戰秘技',
    secNote: '📌 關鍵數值 / 避雷位',
    tapHint: '點擊任意項目睇專屬圖解攻略',
  },
  ja: {
    back: '← 高得点のコツへ戻る',
    prev: '◀ 前へ',
    next: '次へ ▶',
    coreBadge: (i, n) => `🔥 5大スコア ${i}/${n}`,
    eggBadge: (i, n) => `🎁 隠しボーナス ${i}/${n}`,
    secHow: '🎯 条件とスコア計算',
    secTip: '💡 高得点のコツ',
    secNote: '📌 重要数値・注意点',
    tapHint: '各項目をタップして図解ガイドを見る',
  },
  en: {
    back: '← Back to High-Score Tips',
    prev: '◀ Prev',
    next: 'Next ▶',
    coreBadge: (i, n) => `🔥 Core ${i}/${n}`,
    eggBadge: (i, n) => `🎁 Easter Egg ${i}/${n}`,
    secHow: '🎯 How It Scores',
    secTip: '💡 Pro Strategy',
    secNote: '📌 Key Numbers & Pitfalls',
    tapHint: 'Tap any item for a full illustrated guide',
  },
};

const ITEMS = [
  // ================= 5 CORE SCORING & BONUS GUIDES =================
  {
    id: 'core_zero',
    group: 'core',
    accent: 'gold',
    text: {
      'zh-HK': {
        title: '✨ 零水花完美大師獎',
        pts: '+500 ＋ 保住 +600 防濺底分',
        how: '成局由頭到尾 0 次水花彈中屁股、無起跑偷步，並且排出量達到 85% 或以上，結算即送巨額 +500 零水花完美大師獎！',
        tip: '唔濺水係全隻 Game 最值錢嘅鐵則：右手盡量保持喺綠色安全區，配合左手「先窄後闊」雕出魚雷尖頭貼水緩降；聽到水花聲之前早半拍放鬆右手！',
        note: '一次水花都唔止扣分咁簡單：濺中 1 次即時失去 +500 大獎、扣減防濺水花分（最高扣 -900），仲會令速度 Bonus 每次打折 25%！',
      },
      ja: {
        title: '✨ 零しぶきパーフェクト賞',
        pts: '+500 ＋ 防しぶき基礎点 +600',
        how: '水しぶき命中0回・フライングなし・排出量85%以上でクリアすると、特大の +500 ボーナスを獲得！',
        tip: 'しぶきゼロは高得点の絶対ルール！右手は緑ゾーンを維持し、左手で先細りの魚雷形状を作って水面へ静かに滑り込ませよう。',
        note: '1回でも跳ねると +500 が消滅するうえ、防しぶき減点（最大-900）とスピードボーナス-25%のトリプル打撃！',
      },
      en: {
        title: '✨ Zero-Splash Master Bonus',
        pts: '+500 + up to +600 Dryness Base',
        how: 'Finish the round with 0 splash hits on your body, no false start, and at least 85% output volume to earn a huge +500 bonus!',
        tip: 'Staying dry is the #1 high-score rule: keep your right thumb in the green safe zone, sculpt a slim torpedo tip with the left stick, and ease off force right before heavy drops.',
        note: 'A single splash hit is a triple setback: you lose the +500 master bonus, take dryness damage (up to -900), and lose 25% of your Speed Bonus!',
      },
    },
  },
  {
    id: 'core_speed',
    group: 'core',
    accent: 'mint',
    text: {
      'zh-HK': {
        title: '⚡ 達標時間＋快過達標速度 Bonus',
        pts: '+400 底分 ＋ 每快 0.01s +1',
        how: '喺「評分目標」秒數內完成即拎 +400 底分；如果排出達 95% 以上兼且快過評分目標，每快 0.01 秒（10ms）額外加 +1 分（例如快 5 秒就多 +500 分！）。',
        tip: '想衝上每日排行榜頭十，關鍵係「又快又零水花」：一彈出 START! 即刻同步拉左手入綠區＋右手穩推綠區上緣，快到紅區前記得早少少回氣，比硬爆抽筋快得多！',
        note: '每濺中屁股 1 次，速度 Bonus 就會縮水 25%（1 次剩 75%、2 次剩 50%、3 次剩 25%、4 次直接變 +0！）。第三章無時限關不設時間分。',
      },
      ja: {
        title: '⚡ 目標タイム＋スピードボーナス',
        pts: '+400 基礎点 ＋ 0.01秒短縮ごとに +1',
        how: '目標タイム内で +400 基礎点。排出95%以上かつ目標より早く終えると、0.01秒（10ms）短縮するごとに +1点（5秒短縮で +500点！）。',
        tip: 'ランキング上位の鍵は「高速＆零しぶき」。START! 直後に左右同時に緑ゾーンへ入れ、腹圧100%でつる前に少し緩めて息抜きすると最速！',
        note: 'しぶき1回ごとに速度ボーナスが25%減少し、4回命中すると +0 になります。第3章（時間無制限）はタイムスコア対象外。',
      },
      en: {
        title: '⚡ Par Time + Speed Bonus',
        pts: '+400 Base & +1 per 0.01s saved',
        how: 'Finish within Par Time for +400 base points. With ≥95% output cleared, every 0.01s (10ms) faster than Par Time adds +1 bonus point (5s faster = +500 pts!).',
        tip: 'Top-10 runs combine speed with zero splashes: react the instant START! flashes, ride the upper edge of the green force zone, and take brief voluntary breathers before hitting 100% strain.',
        note: 'Each splash hit cuts your Speed Bonus by 25% (1 hit = 75%, 2 = 50%, 3 = 25%, 4+ hits = +0!). Untimed Chapter 3 stages shift time weight into Rip Entry.',
      },
    },
  },
  {
    id: 'core_rip',
    group: 'core',
    accent: 'mint',
    text: {
      'zh-HK': {
        title: '🏅 跳水壓水花 / 平穩落點 Bonus',
        pts: '一般關最高 +450 · 第3章 +850',
        how: '每次大便入水都會評 1.0–10.0 跳水分（頭尖佔 56%、垂直度 30%、速度控制 14%）。達 7.6 分以上即觸發「壓水花」，即時減少 70–85% 向上水花並計入壓水加分！',
        tip: '【魚雷尖頭秘技】開頭左手「開合」先開細少少（造出尖細破水頭），等尖頭出咗少少再拉闊，形成「前尖後粗」流線型，並垂直穩定落水，輕易打出 9.0–10.0 滿分壓水！',
        note: '計分按重量加權（防碎剪刷分）：普通屎每截需 ≥24g、軟屎 ≥8g、羊屎粒 ≥6g 先計有效壓水；控 48g+ 大截享最高 1.15× 加成！德式乾式平台／馬拉松乾坑改計平穩落點分（最高 +360，避免抽筋即拎滿）。',
      },
      ja: {
        title: '🏅 飛び込み入水 / 安定着地ボーナス',
        pts: '通常 最大 +450 ・ 第3章 +850',
        how: '入水ごとに1.0〜10.0点で採点（先端の細さ56%・垂直30%・速度14%）。7.6点以上で「入水成功」となり水しぶきを70〜85%抑制！',
        tip: '【魚雷チップ秘技】出始めは左手を狭めて細い先端を作り、少し出たら広げて「先細り流線形」に！真下にゆっくり落とせば9.0〜10.0点も狙える。',
        note: '質量加重制（細切れ稼ぎ防止）：通常便24g以上・軟便8g以上・コロコロ6g以上が有効。48g以上の大型入水は最大1.15倍！ドイツ式棚・マラソン乾式坑は安定着地点（最大+360）。',
      },
      en: {
        title: '🏅 Olympic Rip Entry / Clean Landing',
        pts: 'Up to +450 (Ch.3 +850)',
        how: 'Every water entry is judged 1.0–10.0 (56% tip sharpness, 30% vertical alignment, 14% entry speed). Scoring ≥7.6 triggers Rip Entry, cutting splash jets by 70–85%!',
        tip: 'Torpedo-Tip Technique: start narrow on the left stick so the leading tip is slim, then widen slightly to sculpt a streamlined torpedo shape and drop straight down smoothly for 9.5–10.0!',
        note: 'Mass-weighted (anti-chop-farming): normal pieces need ≥24g (soft ≥8g, pellets ≥6g); clean 48g+ logs earn up to 1.15×! Dry-shelf (German) & dry-pit (Marathon) toilets award Clean Landing (up to +360).',
      },
    },
  },
  {
    id: 'core_vol',
    group: 'core',
    accent: 'caramel',
    text: {
      'zh-HK': {
        title: '💩 排出份量分',
        pts: '最高 +600（解鎖大獎關鍵）',
        how: '按你排出克數佔目標份量嘅百分比直接給分，排滿 100% 即拎足 +600 分；如果 0g 放棄交卷就會得 0 分（F 級）。',
        tip: '千祈唔好淨係排七八成就撳完事！留多 1 秒排清最後少少到 100%，唔單止拎爆 600 分，仲會一次過開通晒所有大獎門檻！',
        note: '三大關鍵門檻：排出 < 85% 會失去 +500 零水花大師獎；排出 < 95% 會失去快過達標速度 Bonus；達 100% 會自動鎖定秒數進入完事四步曲！',
      },
      ja: {
        title: '💩 排出量スコア',
        pts: '最大 +600（大型ボーナス解放条件）',
        how: '目標量に対する排出率に応じて最大 +600点。0gで終了すると0点（Fランク）になります。',
        tip: '途中で終わらせず、最後のひと押しまで100%出し切ろう！100%到達でタイマーが自動ロックされ、後片付けステップへ進みます。',
        note: '重要ライン：85%未満だと零しぶき賞（+500）が無効、95%未満だとスピードボーナスが無効になります！',
      },
      en: {
        title: '💩 Output Volume Score',
        pts: 'Up to +600 (Unlocks Major Bonuses)',
        how: 'Directly scales with your completion percentage up to +600 points at 100% output. Finishing at 0g yields 0 points (F rank).',
        tip: 'Never stop early at 80–90%! Spending one extra second to reach 100% locks the timer automatically and guarantees full credit across every category.',
        note: 'Two critical thresholds: under 85% forfeits the +500 Zero-Splash Bonus, and under 95% forfeits the entire Speed Bonus!',
      },
    },
  },
  {
    id: 'core_ch3',
    group: 'core',
    accent: 'purple',
    text: {
      'zh-HK': {
        title: '🦥 第三章無時限關 · 專屬技巧 Bonus',
        pts: '壓水上限 +850 ＋ 額外 +300',
        how: '第三章《偷懶時去痾屎》不設時間限制（時間分為 0），原本 400 時間分全數撥入跳水壓水花（上限由 450 倍升至 +850），並獨享兩項一次性技巧獎！',
        tip: '因為唔趕時間，可以從容慢慢雕！先專心造出一條「≥48g 大截」兼「≥9.5 分尖頭魚雷」垂直緩入水，一擊袋走重量級（+150）同滿分（+150）雙重技巧獎！',
        note: '兩項一次性獎金分別為：🏋️ 重量級壓水（+150，非羊屎粒單截 ≥48g）及 💎 滿分壓水（+150，單次 diveScore ≥9.5），合共高達 +300，比任何單一彩蛋仲高分！',
      },
      ja: {
        title: '🦥 第3章（時間無制限）限定テクボーナス',
        pts: '入水上限 +850 ＋ 追加 +300',
        how: '第3章は時間制限なし。タイム基礎点400が飛び込み入水へ移行し上限が +850 に倍増、さらに1回限定テクボーナス2種が追加！',
        tip: '急ぐ必要なし！じっくり左手を調整して「48g以上の大型」かつ「9.5点以上の魚雷入水」を1本決めれば、+150 × 2 を一発回収！',
        note: '🏋️ 重量級入水（+150・コロコロ以外の48g以上）＋ 💎 満点入水（+150・単発9.5点以上）＝ 合計 +300 は全隠しイベント単体より高得点！',
      },
      en: {
        title: '🦥 Ch. 3 Untimed · Exclusive Tech Bonuses',
        pts: 'Rip Cap +850 + Extra +300',
        how: 'Chapter 3 "Slacking Off" has no timer: the 400 time points shift directly into Rip Entry (cap jumps from +450 to +850), plus two exclusive one-time skill bonuses!',
        tip: 'With zero time pressure, take it slow! Sculpt one gorgeous 48g+ torpedo log that scores 9.5+ vertically to scoop both +150 skill bonuses in a single drop!',
        note: '🏋️ Heavyweight Rip (+150, single ≥48g non-pellet rip) + 💎 Perfect Rip (+150, single entry ≥9.5) = +300 total—bigger than any single Easter egg!',
      },
    },
  },

  // ================= 13 HIDDEN EASTER EGG BONUSES =================
  {
    id: 'egg_roach',
    group: 'egg',
    accent: 'mint',
    text: {
      'zh-HK': {
        title: '🪳 廁所小強襲擊',
        pts: '拍死 +128 · 無視 +68 · 拍空 +58',
        how: '如廁期間地面或牆身有機會突然竄出一隻四圍走嘅「廁所小強」！直接撳中隻小強即可一巴拍死。',
        tip: '想拎全場並列最高彩蛋分（+128），睇準小強路線一撳命中就得；千祈唔好盲目亂撳，拍空只得 +58，反而低過唔理佢嘅 +68！',
        note: '成功拍死仲會解鎖專屬稱號，係衝破個人紀錄嘅頭號神級彩蛋！',
      },
      ja: {
        title: '🪳 トイレのゴキブリ襲来',
        pts: '撃退 +128 ・ 無視 +68 ・ 空振り +58',
        how: 'プレイ中に床や壁からゴキブリが突然出現！素早くタップして命中させると撃退成功。',
        tip: '単体イベント最高タイの +128点！動きをよく見て確実に仕留めよう。空振り（+58）すると無視（+68）より低くなるので焦らず一撃で！',
        note: '撃退に成功すると限定称号もアンロック！ハイスコア更新の大チャンス。',
      },
      en: {
        title: '🪳 Toilet Cockroach Ambush',
        pts: 'Squash +128 · Ignore +68 · Miss +58',
        how: 'A runaway cockroach can suddenly dart across the bathroom floor or wall mid-round—tap directly on it to squash it!',
        tip: 'Tied for the highest single Easter egg reward (+128)! Aim cleanly before tapping—missing drops you to +58, which is less than calmly ignoring it (+68).',
        note: 'Squashing it also unlocks its exclusive roach-slayer title!',
      },
    },
  },
  {
    id: 'egg_quake',
    group: 'egg',
    accent: 'gold',
    text: {
      'zh-HK': {
        title: '🌋 地震＋震前小強走鬼預警',
        pts: '拍中+捱震 +128 · 唔拍 +99 · 拍空 +69',
        how: '室內地面關卡地震前約 1.35 秒，會先有一隻小強慌張竄出並彈出「⚠️ 走鬼！」預警，緊接住全畫面劇烈搖晃！',
        tip: '高風險高回報三級制：眼明手快一嘢拍死走鬼小強再捱過地震拎滿 +128（若未震已完局單拍亦有 +29）；穩陣派可以唔拍專心穩住力度拎 +99！',
        note: '⚠️ 拍空走鬼小強會觸發「失平衡搖晃」懲罰，同時地震彩蛋分會由 +99 扣減至 +69，出唔出手要一眼決斷！',
      },
      ja: {
        title: '🌋 地震＋地震前のゴキブリ予兆',
        pts: '撃退+耐える +128 ・ 放置 +99 ・ 空振り +69',
        how: '屋内ステージで地震の約1.35秒前、ゴキブリが「⚠️ 逃げろ！」と飛び出して予兆を知らせ、直後に大きな揺れが発生！',
        tip: 'ハイリスク・ハイリターン：予兆ゴキブリを撃退して地震を耐えれば満点 +128（地震前に終了しても撃退のみ +29）。堅実に無視して耐えても +99！',
        note: '⚠️ 空振りするとバランス崩れの揺れが発生し、ボーナスが +99 → +69 にダウン。自信がある時だけ狙おう！',
      },
      en: {
        title: '🌋 Earthquake + Omen Roach',
        pts: 'KO+Survive +128 · Survive +99 · Whiff +69',
        how: 'About 1.35 seconds before an indoor earthquake hits, a panicked cockroach flees across the screen flashing a warning before heavy shaking begins!',
        tip: 'High-risk, high-reward: swat the fleeing omen roach cleanly and survive the quake for the full +128 (or +29 if the round ends before shaking). Playing it safe and focusing on balance still awards +99!',
        note: '⚠️ Whiffing the omen roach triggers a balance-loss wobble AND cuts your quake bonus from +99 down to +69!',
      },
    },
  },
  {
    id: 'egg_turb',
    group: 'egg',
    accent: 'mint',
    text: {
      'zh-HK': {
        title: '✈️ 飛機劇烈氣流',
        pts: '穩住完局 +99',
        how: '喺飛機窄廁（例如故事模式飛機關或每日／自由配搭）遇到劇烈氣流，機艙會左右搖晃並響起安全帶警告！',
        tip: '遇到氣流時千祈唔好急推右手，略微收細力度留喺綠區，等機身搖擺幅度減細再穩步排出，避免水花濺起！',
        note: '成功喺氣流中完成該局即穩袋 +99 分並解鎖專屬稱號！',
      },
      ja: {
        title: '✈️ 飛行機の激しい乱気流',
        pts: '耐えて完走 +99',
        how: '機内トイレで激しい乱気流に遭遇すると、シートベルト着用サインとともに便器が大きく揺れます！',
        tip: '揺れている間は右手を少し弱めて緑ゾーンをキープ。無理に急がず零しぶきを守れば高得点！',
        note: '乱気流を乗り切って完走すると +99 ボーナス＆限定称号をゲット！',
      },
      en: {
        title: '✈️ Severe Plane Turbulence',
        pts: 'Hold Steady +99',
        how: 'Inside the airplane lavatory, sudden turbulence illuminates the seatbelt sign and rocks the entire cabin!',
        tip: 'Ease your right force slightly into the safe green zone during the heaviest shaking so droplets do not bounce upward.',
        note: 'Completing the round after surviving severe turbulence automatically grants +99 bonus points!',
      },
    },
  },
  {
    id: 'egg_clog',
    group: 'egg',
    accent: 'caramel',
    text: {
      'zh-HK': {
        title: '🪠 隨機塞廁所（第一章彩蛋）',
        pts: '成功泵通 +95',
        how: '喺第一章故事關卡沖廁時，有機會隨機觸發「塞廁所」突發彩蛋，畫面上會出現紅膠廁所泵要你連續泵通！',
        tip: '快手連撳紅膠泵將 S 型喉入面卡住嘅大便泵通，即刻額外送你 +95 彩蛋分！',
        note: '⚠️ 注意分別：只有第一章隨機塞廁所係加分（+95）；喺第二章／每日／自由／挑機入面，香蕉 ≥58g 或巨蟒 ≥50g 造成嘅塞喉會每泵重扣 -400！',
      },
      ja: {
        title: '🪠 ランダム詰まり（第1章イベント）',
        pts: 'スッポン開通 +95',
        how: '第1章の流すステップでランダムに詰まりイベントが発生！赤いラバーカップを連打して開通させよう。',
        tip: '素早くスッポンを連打してS字トラップを貫通させれば +95点！',
        note: '⚠️ 区別に注意：加点（+95）になるのは第1章のランダム詰まりのみ。第2章・毎日・自由・対戦で長すぎる便を詰まらせると1回 -400減点！',
      },
      en: {
        title: '🪠 Random Clog (Ch. 1 Easter Egg)',
        pts: 'Plunge Clear +95',
        how: 'During the flush ritual in Chapter 1, a surprise toilet clog can occur—tap the red rubber plunger repeatedly to clear the S-trap!',
        tip: 'Pump briskly until the water swirls clear to collect +95 bonus points and unlock the plumber title.',
        note: '⚠️ Important distinction: only random Chapter 1 clogs award +95. In Chapter 2, Daily, Free Mix, and VS modes, oversized banana (≥58g) or python (≥50g) clogs deduct -400 per plunge!',
      },
    },
  },
  {
    id: 'egg_door',
    group: 'egg',
    accent: 'mint',
    text: {
      'zh-HK': {
        title: '🚪 有人推門突襲',
        pts: '快腳頂住 +92 · 被推開 +50',
        how: '如廁中途門外突然有人唔記得睇鎖直接推門！畫面下方會閃出「🦶 快腳頂住！」按鈕。',
        tip: '一彈出按鈕即刻撳落去伸腳頂返埋度門，即時拎足 +92 分；錯過咗俾人推開睇晒都仲有安慰獎 +50 分！',
        note: '記得保持冷靜唔好因為嚇一跳而扯爆右手力度搞到濺水！',
      },
      ja: {
        title: '🚪 誰かがドアを押し開け',
        pts: '足で押さえる +92 ・ 開かれる +50',
        how: '途中で外の人がうっかりドアを押し開けてくるハプニング！画面下の「足で押さえる！」ボタンが点滅します。',
        tip: '素早くタップして足で押し戻せば +92点！間に合わず開かれても +50点の参加賞がもらえます。',
        note: '驚いて右手の力を入れすぎないように注意して、零しぶきをキープしよう！',
      },
      en: {
        title: '🚪 Someone Pushes the Door',
        pts: 'Kick Shut +92 · Opened +50',
        how: 'Mid-round, someone outside tries to push your stall door open! A flashing "Kick Door Shut" button pops up at the bottom.',
        tip: 'Tap immediately to kick the door back shut for +92 points (if it swings open, you still receive +50).',
        note: 'Stay calm so your right thumb does not spike into the red splash zone!',
      },
    },
  },
  {
    id: 'egg_phone',
    group: 'egg',
    accent: 'mint',
    text: {
      'zh-HK': {
        title: '📱 電話滑落凌空救機',
        pts: '凌空接住 +88 · 跌落地 +44',
        how: '邊玩手機邊痾屎期間，部手機可能會突然滑手跌向馬桶！畫面會彈出「📱 凌空救機！」緊急按鈕。',
        tip: '放心救機！喺救機按鈕出現期間，系統會自動暫停腹壓累積，一撳成功接住即拎 +88 分；跌咗落地亦有 +44 分。',
        note: '救機唔會害你爆腹壓抽筋，所以見到按鈕一定要果斷秒撳！',
      },
      ja: {
        title: '📱 スマホ落下キャッチ',
        pts: '空中キャッチ +88 ・ 落下 +44',
        how: 'スマホを見ながらのプレイ中、うっかり手が滑ってスマホが落下！緊急キャッチボタンが出現します。',
        tip: 'キャッチ表示中は腹圧の上昇が一時停止されるので安心！迷わずタップして空中キャッチ（+88点）を決めよう（落としても +44点）。',
        note: '腹圧ペナルティなしで狙える超おいしいボーナス！',
      },
      en: {
        title: '📱 Falling Phone Rescue',
        pts: 'Catch Mid-Air +88 · Drop +44',
        how: 'Your phone slips out of your hand mid-session! An urgent "Catch Phone!" button appears on screen.',
        tip: 'Grab it without hesitation—abdominal strain buildup automatically pauses while the catch prompt is active! Catching mid-air awards +88 (dropping still gives +44).',
        note: 'Zero cramp risk during the prompt—always go for the +88 catch!',
      },
    },
  },
  {
    id: 'egg_enoki',
    group: 'egg',
    accent: 'caramel',
    text: {
      'zh-HK': {
        title: '🍄 金菇「聽日見」',
        pts: '+88',
        how: '尋晚打完邊爐嘅金針菇原條登場！排出時會見到白色金菇絲同埋「🍄 聽日見！」驚喜提示。',
        tip: '純粹加分福利彩蛋，毋須額外操作，只要照常穩陣零水花完局即可袋走 +88 分！',
        note: '首次遇見會同時收錄「金菇聽日見」專屬趣味稱號！',
      },
      ja: {
        title: '🍄 えのき「また明日」',
        pts: '+88',
        how: '昨晩の鍋のえのきがそのまま再登場！排出中に白いえのきが出現します。',
        tip: '追加操作なしの純粋なラッキーボーナス！そのまま普段通り完走すれば +88点。',
        note: '初遭遇で限定称号もコレクションに追加されます！',
      },
      en: {
        title: '🍄 Enoki "See You Tomorrow"',
        pts: '+88',
        how: 'Last night\'s hotpot enoki mushrooms make a hilarious cameo as you extrude!',
        tip: 'Pure bonus luck—no extra button press needed. Just finish cleanly for +88 extra points!',
        note: 'Also unlocks the signature Enoki collector title in your Title Collection.',
      },
    },
  },
  {
    id: 'egg_dragon',
    group: 'egg',
    accent: 'purple',
    text: {
      'zh-HK': {
        title: '🐉 紅肉火龍果染色',
        pts: '+85',
        how: '食完紅肉火龍果之後嘅經典嚇親瞬間！大便同馬桶水會變晒夢幻桃紅色並觸發驚喜提示。',
        tip: '唔使驚唔係身體出事！照平時節奏壓水花完局即可拎走 +85 彩蛋分。',
        note: '首次觸發同樣會解鎖專屬火龍果稱號！',
      },
      ja: {
        title: '🐉 赤ドラゴンフルーツ着色',
        pts: '+85',
        how: '赤ドラゴンフルーツを食べた翌日のびっくり体験！便と水が鮮やかなピンク色に染まります。',
        tip: '驚かずにいつも通りプレイすればそのまま +85点ゲット！',
        note: '初遭遇でドラゴンフルーツ限定称号も解放！',
      },
      en: {
        title: '🐉 Red Dragonfruit Tint',
        pts: '+85',
        how: 'The classic post-dragonfruit scare—your stool and toilet water turn vivid magenta!',
        tip: 'Don\'t panic! Keep playing your normal zero-splash rhythm to collect +85 bonus points.',
        note: 'Unlocks the Red Dragonfruit title on first discovery.',
      },
    },
  },
  {
    id: 'egg_blackout',
    group: 'egg',
    accent: 'purple',
    text: {
      'zh-HK': {
        title: '💡 突然停電摸黑如廁',
        pts: '+78',
        how: '如廁中途廁所燈突然熄晒！成個畫面變黑，淨係靠微弱月光／手機電筒餘光繼續憑手感操作。',
        tip: '停電時左右兩條滑桿依然清晰可見！專心望實綠區同腹壓計，唔使慌張一樣可以打到零水花！',
        note: '摸黑完局自動加送 +78 分並解鎖停電稱號！',
      },
      ja: {
        title: '💡 突然の停電',
        pts: '+78',
        how: '途中でトイレの電気が消えて真っ暗に！ほのかな明かりだけを頼りに操作を続けます。',
        tip: '左右のバーと緑ゾーンは見えるので落ち着いて！感覚を保って完走すれば +78点。',
        note: '暗闇クリアで停電限定称号も解放されます！',
      },
      en: {
        title: '💡 Sudden Blackout',
        pts: '+78',
        how: 'The bathroom lights suddenly cut out mid-round, leaving only a dim glow!',
        tip: 'Both slider green zones remain readable—trust your rhythm and finish dry for +78 bonus points.',
        note: 'Awards the Blackout survivor title too!',
      },
    },
  },
  {
    id: 'egg_corn',
    group: 'egg',
    accent: 'gold',
    text: {
      'zh-HK': {
        title: '🌽 黃金粟米粒',
        pts: '+77',
        how: '大便表面閃出一粒粒金黃色原粒粟米，重現人類腸胃未消化嘅經典奇景！',
        tip: '無需額外操作，照常高分完局即自動進帳 +77 分！',
        note: '首次發現會解鎖「黃金粟米收藏家」稱號！',
      },
      ja: {
        title: '🌽 黄金コーン',
        pts: '+77',
        how: '便の表面にキラキラ光る黄金のトウモロコシ粒が出現！',
        tip: '操作不要のラッキーボーナス。そのまま完走するだけで +77点！',
        note: '初遭遇でコーン限定称号もアンロック！',
      },
      en: {
        title: '🌽 Golden Corn Kernels',
        pts: '+77',
        how: 'Sparkling intact golden corn kernels gleam along your stool!',
        tip: 'Pure luck bonus—no extra action needed. Complete the round to bank +77 points!',
        note: 'Unlocks the Golden Corn Collector title on first sighting.',
      },
    },
  },
  {
    id: 'egg_nowater',
    group: 'egg',
    accent: 'mint',
    text: {
      'zh-HK': {
        title: '🚰 停水無沖廁水',
        pts: '+75',
        how: '完事沖廁先發現大廈停水、水箱完全乾晒！系統會即時派個舊式紅膠桶俾你手動倒水沖走。',
        tip: '撳紅膠桶倒水完成收尾即可，因為計時早喺 100% 鎖定咗，完全唔會拖慢你嘅達標時間！',
        note: '仲會額外獎勵 +75 分同停水救場稱號！',
      },
      ja: {
        title: '🚰 断水で流せない',
        pts: '+75',
        how: '流そうとしたらまさかの断水！代わりに赤いバケツが登場して手動で水を流し込みます。',
        tip: 'タイムはすでに100%でロック済みなので焦らずバケツで流せばOK！+75点ゲット！',
        note: '断水クリアで限定称号もアンロック！',
      },
      en: {
        title: '🚰 Out of Flush Water',
        pts: '+75',
        how: 'When you go to flush, the cistern is bone-dry! A classic red bucket appears for a manual pour-flush.',
        tip: 'Your timer is already locked at 100%, so take it easy, pour the bucket to finish, and pocket +75 bonus points!',
        note: 'Unlocks the water-outage survival title.',
      },
    },
  },
  {
    id: 'egg_nopaper',
    group: 'egg',
    accent: 'caramel',
    text: {
      'zh-HK': {
        title: '🧻 無晒廁紙',
        pts: '+66',
        how: '排完想抹屁股先發現廁紙筒只剩得個紙皮芯！需要撳求助向隔離格借紙巾救急。',
        tip: '計時已經鎖定唔怕蝕秒！順利借到紙巾完成收尾流程即穩拎 +66 分。',
        note: '係每個香港人都怕遇見嘅廁所惡夢——喺遊戲入面撞到反而有分加！',
      },
      ja: {
        title: '🧻 トイレットペーパー切れ',
        pts: '+66',
        how: '出し終わって拭こうとしたら紙の芯だけ！隣の個室から紙を借りるミニ展開が発生します。',
        tip: 'タイムはすでにロック済みなので安心。落ち着いて拭いて完走すれば +66点！',
        note: '現実では絶望でも、ゲーム内では嬉しいボーナス＆称号！',
      },
      en: {
        title: '🧻 Out of Toilet Paper',
        pts: '+66',
        how: 'Time to wipe—only an empty cardboard tube remains! Ask the neighboring stall for emergency tissue.',
        tip: 'Your completion time is already locked, so finish the ritual calmly for +66 extra points!',
        note: 'Turns a real-life bathroom nightmare into free score and a title!',
      },
    },
  },
  {
    id: 'egg_knock',
    group: 'egg',
    accent: 'caramel',
    text: {
      'zh-HK': {
        title: '🚪 門外敲門催促',
        pts: '+66',
        how: '門外突然傳來急促敲門聲「叩叩叩！仲未好呀？！」向你施加心理壓力！',
        tip: '千祈唔好俾門外催到亂陣腳！繼續專心控好右手綠區，零水花完局即可照拎 +66 分！',
        note: '純心理干擾彩蛋，唔會直接扣你分，穩住就係贏！',
      },
      ja: {
        title: '🚪 外からのノック催促',
        pts: '+66',
        how: '「コンコン！まだですかー！？」と外から急かされるプレッシャーイベント！',
        tip: '焦って右手を赤ゾーンに入れないのがコツ！マイペースで零しぶき完走すれば +66点。',
        note: '直接ペナルティはないので落ち着いてボーナスをもらおう！',
      },
      en: {
        title: '🚪 Impatient Door Knock',
        pts: '+66',
        how: 'Someone knocks impatiently on the door outside to rattle your nerves!',
        tip: 'Ignore the pressure and stay in the green zone—finishing calmly awards +66 bonus points!',
        note: 'Pure psychological distraction with zero direct penalty.',
      },
    },
  },
];

// ================= BESPOKE CANVAS 2D ILLUSTRATIONS (18 UNIQUE SCENES!) =================

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawTileBackdrop(ctx, W, H, topCol = '#EEF9F6', botCol = '#D4EFE7', tileCol = 'rgba(77,198,182,0.14)') {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, topCol);
  g.addColorStop(1, botCol);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = tileCol;
  ctx.lineWidth = 1.2;
  for (let x = 0; x <= W; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y <= H; y += 36) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
}

function drawMiniToilet(ctx, cx, bottomY, scale = 1, waterCol = '#7DD3FC') {
  ctx.save();
  ctx.translate(cx, bottomY);
  ctx.scale(scale, scale);
  // Bowl outer ceramic
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-66, -86);
  ctx.quadraticCurveTo(-60, -10, 0, -8);
  ctx.quadraticCurveTo(60, -10, 66, -86);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Water pool
  ctx.fillStyle = waterCol;
  ctx.beginPath();
  ctx.moveTo(-48, -46);
  ctx.quadraticCurveTo(0, -39, 48, -46);
  ctx.quadraticCurveTo(42, -16, 0, -15);
  ctx.quadraticCurveTo(-42, -16, -48, -46);
  ctx.closePath();
  ctx.fill();
  // Water gleam
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-34, -43);
  ctx.quadraticCurveTo(0, -39, 34, -43);
  ctx.stroke();
  // Rim seat
  roundRect(ctx, -74, -95, 148, 13, 6.5);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2.8;
  ctx.stroke();
  ctx.restore();
}

function drawBadgePill(ctx, cx, cy, text, bg = '#FEF3C7', fg = '#92400E', border = '#F2C94C') {
  ctx.save();
  ctx.font = '900 15px -apple-system, BlinkMacSystemFont, "Noto Sans TC", sans-serif';
  const tw = ctx.measureText(text).width;
  const pw = tw + 22;
  const ph = 28;
  roundRect(ctx, cx - pw / 2, cy - ph / 2, pw, ph, 14);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 0.5);
  ctx.restore();
}

function drawGlossyStoolSegment(ctx, x, topY, botY, topR, botR, col = '#854D0E', hi = '#C07A38') {
  ctx.save();
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x - topR, topY);
  ctx.quadraticCurveTo(x - Math.max(topR, botR) * 1.05, (topY + botY) * 0.52, x - botR, botY);
  ctx.quadraticCurveTo(x, botY + botR * 1.4, x + botR, botY);
  ctx.quadraticCurveTo(x + Math.max(topR, botR) * 1.05, (topY + botY) * 0.52, x + topR, topY);
  ctx.quadraticCurveTo(x, topY - topR * 0.65, x - topR, topY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5C3308';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // Gloss highlight
  ctx.strokeStyle = hi;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - topR * 0.36, topY + 10);
  ctx.quadraticCurveTo(x - Math.max(topR, botR) * 0.42, (topY + botY) * 0.5, x - botR * 0.35, botY - 6);
  ctx.stroke();
  ctx.restore();
}

function drawRoach(ctx, x, y, angle = 0, scale = 1, squashed = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  // Legs
  ctx.strokeStyle = '#3B1E0E';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (const dy of [-10, 0, 10]) {
    ctx.beginPath(); ctx.moveTo(-10, dy); ctx.lineTo(-24, dy + (dy < 0 ? -7 : 7)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, dy); ctx.lineTo(24, dy + (dy < 0 ? -7 : 7)); ctx.stroke();
  }
  // Antennae
  ctx.beginPath();
  ctx.moveTo(-5, -20); ctx.quadraticCurveTo(-18, -36, -28, -38);
  ctx.moveTo(5, -20); ctx.quadraticCurveTo(18, -36, 28, -38);
  ctx.stroke();
  // Body
  ctx.fillStyle = squashed ? '#78350F' : '#5A2D12';
  ctx.beginPath();
  ctx.ellipse(0, 0, squashed ? 19 : 14, squashed ? 20 : 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2A1205';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // Shine
  ctx.fillStyle = 'rgba(255,220,180,0.3)';
  ctx.beginPath();
  ctx.ellipse(-4, -3, 4, 11, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eyes
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(-4.5, -15, 2.4, 0, Math.PI * 2); ctx.arc(4.5, -15, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath(); ctx.arc(-4.5, -15.5, 1.2, 0, Math.PI * 2); ctx.arc(4.5, -15.5, 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawIllustration(canvas, itemId, locale) {
  const ctx = canvas.getContext('2d');
  const W = 560;
  const H = 280;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const isJa = locale === 'ja';
  const isEn = locale === 'en';
  const L = (hk, ja, en) => (isJa ? ja : (isEn ? en : hk));

  drawTileBackdrop(ctx, W, H);

  if (itemId === 'core_zero') {
    // Calm shield toilet + glowing +500
    drawMiniToilet(ctx, 210, 255, 1.22);
    drawGlossyStoolSegment(ctx, 210, 82, 198, 12, 6);
    // Calm ripples only
    ctx.strokeStyle = '#21897D';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(210, 202, 26, 6, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(33,137,125,0.45)';
    ctx.beginPath(); ctx.ellipse(210, 202, 44, 10, 0, 0, Math.PI * 2); ctx.stroke();
    // Sparkles
    ctx.font = '24px sans-serif';
    ctx.fillText('✨', 112, 118);
    ctx.fillText('✨', 284, 126);
    // Right card summary
    roundRect(ctx, 338, 42, 194, 196, 18);
    ctx.fillStyle = '#FFFDF5';
    ctx.fill();
    ctx.strokeStyle = '#F2C94C';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#92400E';
    ctx.textAlign = 'center';
    ctx.font = '900 42px -apple-system, sans-serif';
    ctx.fillText('+500', 435, 108);
    drawBadgePill(ctx, 435, 145, L('0 次水花濺中', 'しぶき 0 回', '0 Splash Hits'), '#DCF4EE', '#196B61', '#5FD3C4');
    ctx.fillStyle = '#57534E';
    ctx.font = '800 13px -apple-system, sans-serif';
    ctx.fillText(L('＋ 無偷步 · 排出 ≥85%', '＋ フライングなし · ≥85%', '+ No False Start · ≥85%'), 435, 188);
    ctx.fillStyle = '#21897D';
    ctx.fillText(L('同步保住 +600 防濺底分', '+600 基礎点も死守！', 'Keeps +600 Dryness Base'), 435, 214);
  } else if (itemId === 'core_speed') {
    // Stopwatch + par-time bar + splash penalty meter
    // Left stopwatch
    ctx.save();
    ctx.translate(150, 146);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#21897D';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Crown
    roundRect(ctx, -18, -92, 36, 14, 6);
    ctx.fillStyle = '#4DC6B6'; ctx.fill(); ctx.strokeStyle = '#21897D'; ctx.lineWidth = 3; ctx.stroke();
    // Fast green arc
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, 0, 56, -Math.PI / 2, Math.PI * 0.45); ctx.stroke();
    // Hand
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(36, -24); ctx.stroke();
    ctx.fillStyle = '#1C1917';
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.font = '900 16px -apple-system, sans-serif';
    ctx.fillStyle = '#196B61';
    ctx.textAlign = 'center';
    ctx.fillText('-5.00s → +500!', 0, 44);
    ctx.restore();

    // Right side: 4-step multiplier ladder
    roundRect(ctx, 260, 32, 272, 216, 16);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#B7E4DA';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#196B61';
    ctx.font = '900 15px -apple-system, sans-serif';
    ctx.fillText(L('⚡ 每快 0.01s = +1 分（需 ≥95%）', '⚡ 0.01秒短縮 = +1点（≥95%）', '⚡ +1 pt / 0.01s saved (≥95%)'), 276, 62);
    const rows = [
      { lbl: L('0 次濺水', 'しぶき 0 回', '0 Splashes'), pct: 1.0, txt: '100%', col: '#10B981' },
      { lbl: L('1 次濺水', 'しぶき 1 回', '1 Splash'), pct: 0.75, txt: '75%', col: '#4DC6B6' },
      { lbl: L('2 次濺水', 'しぶき 2 回', '2 Splashes'), pct: 0.5, txt: '50%', col: '#F59E0B' },
      { lbl: L('4+ 次濺水', 'しぶき 4+ 回', '4+ Splashes'), pct: 0.04, txt: '0% (+0)', col: '#EF4444' },
    ];
    rows.forEach((r, idx) => {
      const y = 92 + idx * 38;
      ctx.fillStyle = '#334155';
      ctx.font = '800 13px -apple-system, sans-serif';
      ctx.fillText(r.lbl, 276, y + 14);
      roundRect(ctx, 358, y, 108, 18, 9);
      ctx.fillStyle = '#E2E8F0'; ctx.fill();
      roundRect(ctx, 358, y, Math.max(8, 108 * r.pct), 18, 9);
      ctx.fillStyle = r.col; ctx.fill();
      ctx.fillStyle = r.col;
      ctx.font = '900 12.5px -apple-system, sans-serif';
      ctx.fillText(r.txt, 474, y + 14);
    });
  } else if (itemId === 'core_rip') {
    // Side-by-side comparison: Blunt Cannonball (BAD) vs Torpedo Tapered Tip (GOOD!)
    // Divider
    ctx.strokeStyle = 'rgba(33,137,125,0.28)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(280, 22); ctx.lineTo(280, 258); ctx.stroke();
    ctx.setLineDash([]);

    // LEFT: BAD blunt drop
    drawBadgePill(ctx, 140, 32, L('❌ 鈍頭急落 · 大濺水', '❌ 太い先端 · 大しぶき', '❌ Blunt Tip · Big Splash'), '#FEE2E2', '#B91C1C', '#FCA5A5');
    drawMiniToilet(ctx, 140, 258, 0.92);
    drawGlossyStoolSegment(ctx, 140, 92, 185, 16, 17);
    // Big upward splash jets
    ctx.fillStyle = '#38BDF8';
    for (const [dx, dy, r] of [[-46, 130, 8], [-32, 106, 6], [44, 126, 8], [30, 102, 6], [-20, 146, 7], [22, 144, 7]]) {
      ctx.beginPath(); ctx.arc(140 + dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(116, 184); ctx.quadraticCurveTo(96, 142, 88, 118);
    ctx.moveTo(164, 184); ctx.quadraticCurveTo(184, 142, 192, 118);
    ctx.stroke();

    // RIGHT: GOOD torpedo tip
    drawBadgePill(ctx, 420, 32, L('✅ 先窄後闊 · 魚雷壓水！', '✅ 先細り魚雷 · 入水成功！', '✅ Torpedo Tip · Rip Entry!'), '#DCF4EE', '#196B61', '#4DC6B6');
    drawMiniToilet(ctx, 420, 258, 0.92);
    // Tapered torpedo stool: wide upper body, slim needle tip!
    drawGlossyStoolSegment(ctx, 420, 74, 212, 16, 4.5);
    // Width arrows annotation
    ctx.strokeStyle = '#9C5A35';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(376, 102); ctx.lineTo(398, 102); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(364, 154); ctx.lineTo(408, 174); ctx.stroke();
    ctx.fillStyle = '#7C3E1D';
    ctx.font = '800 12px -apple-system, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(L('後闊', '後太', 'Wide'), 372, 106);
    ctx.fillText(L('先窄尖頭', '先細り', 'Slim tip'), 360, 158);
    // Cavitation bubbles underwater
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [dx, dy, r] of [[-12, 224, 3.5], [10, 232, 4.5], [-4, 240, 3], [15, 220, 2.5]]) {
      ctx.beginPath(); ctx.arc(420 + dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
    drawBadgePill(ctx, 494, 140, '9.8 ✨', '#FEF3C7', '#92400E', '#F2C94C');
  } else if (itemId === 'core_vol') {
    // Progress meter with 85%, 95%, 100% milestone flags
    roundRect(ctx, 44, 128, 472, 44, 22);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();
    const barG = ctx.createLinearGradient(44, 0, 516, 0);
    barG.addColorStop(0, '#C68B59');
    barG.addColorStop(0.75, '#9C5A35');
    barG.addColorStop(1, '#F2C94C');
    roundRect(ctx, 44, 128, 472, 44, 22);
    ctx.fillStyle = barG;
    ctx.fill();
    ctx.strokeStyle = '#7C3E1D';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 20px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('100%  →  +600', 220, 157);

    // Milestone flags
    const flags = [
      { x: 44 + 472 * 0.85, y: 66, top: true, tag: '85%', sub: L('解鎖零水花 +500', '零しぶき +500', 'Zero-Splash +500'), bg: '#FEF3C7', fg: '#92400E', bd: '#F2C94C' },
      { x: 44 + 472 * 0.95, y: 224, top: false, tag: '95%', sub: L('解鎖速度 Bonus', '速度ボーナス解放', 'Speed Bonus'), bg: '#DCF4EE', fg: '#196B61', bd: '#4DC6B6' },
      { x: 516, y: 66, top: true, tag: '100%', sub: L('鎖定秒數滿分！', '秒数ロック満点！', 'Timer Locked!'), bg: '#EDE9FE', fg: '#6D28D9', bd: '#A78BFA' },
    ];
    for (const f of flags) {
      ctx.strokeStyle = f.bd;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(f.x, f.top ? 128 : 172);
      ctx.lineTo(f.x, f.top ? 88 : 206);
      ctx.stroke();
      const bx = Math.min(460, Math.max(100, f.x - (f.tag === '85%' ? 58 : f.tag === '100%' ? 24 : 40)));
      drawBadgePill(ctx, bx, f.y, `${f.tag} ${f.sub}`, f.bg, f.fg, f.bd);
    }
  } else if (itemId === 'core_ch3') {
    // Untimed infinity badge + 2 Olympic medals (+150 & +150) + +850 cap
    drawTileBackdrop(ctx, W, H, '#F5F3FF', '#E0F2FE', 'rgba(139,92,246,0.12)');
    drawBadgePill(ctx, 280, 40, L('🦥 第三章無時限 ∞ · 壓水上限 +850', '🦥 第3章 無制限 ∞ · 入水上限 +850', '🦥 Ch.3 Untimed ∞ · Rip Cap +850'), '#EDE9FE', '#6D28D9', '#8B5CF6');
    // Left medal card: Heavyweight >=48g
    roundRect(ctx, 42, 76, 224, 174, 18);
    ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.strokeStyle = '#F2C94C'; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = '44px sans-serif'; ctx.fillText('🏋️', 154, 132);
    ctx.fillStyle = '#1C1917'; ctx.font = '900 17px -apple-system, sans-serif';
    ctx.fillText(L('重量級壓水', '重量級入水', 'Heavyweight Rip'), 154, 168);
    ctx.fillStyle = '#57534E'; ctx.font = '700 13px -apple-system, sans-serif';
    ctx.fillText(L('單截 ≥48g（非羊屎粒）', '単発 ≥48g（コロコロ除く）', 'Single ≥48g (non-pellet)'), 154, 194);
    drawBadgePill(ctx, 154, 226, '+150', '#FEF3C7', '#92400E', '#F2C94C');

    // Right medal card: Perfect 9.5+
    roundRect(ctx, 294, 76, 224, 174, 18);
    ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.strokeStyle = '#4DC6B6'; ctx.lineWidth = 3; ctx.stroke();
    ctx.font = '44px sans-serif'; ctx.fillText('💎', 406, 132);
    ctx.fillStyle = '#1C1917'; ctx.font = '900 17px -apple-system, sans-serif';
    ctx.fillText(L('滿分壓水', '満点入水', 'Perfect Rip'), 406, 168);
    ctx.fillStyle = '#57534E'; ctx.font = '700 13px -apple-system, sans-serif';
    ctx.fillText(L('單次入水達 9.5+ 分', '単発スコア 9.5+ 達成', 'Single Entry ≥ 9.5'), 406, 194);
    drawBadgePill(ctx, 406, 226, '+150', '#DCF4EE', '#196B61', '#4DC6B6');
  } else if (itemId === 'egg_roach') {
    // Roach with target reticle + slipper slap
    drawRoach(ctx, 220, 160, 0.55, 1.55);
    // Red target reticle
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(220, 160, 52, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(220, 96); ctx.lineTo(220, 118);
    ctx.moveTo(220, 202); ctx.lineTo(220, 224);
    ctx.moveTo(156, 160); ctx.lineTo(178, 160);
    ctx.moveTo(262, 160); ctx.lineTo(284, 160);
    ctx.stroke();
    // Slipper silhouette swooping in
    ctx.save();
    ctx.translate(344, 112);
    ctx.rotate(-0.42);
    roundRect(ctx, -30, -56, 60, 112, 28);
    ctx.fillStyle = '#4DC6B6'; ctx.fill();
    ctx.strokeStyle = '#196B61'; ctx.lineWidth = 3; ctx.stroke();
    roundRect(ctx, -26, -12, 52, 24, 10);
    ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.restore();
    drawBadgePill(ctx, 410, 206, L('拍死 +128 💥', '撃退 +128 💥', 'Squash +128 💥'), '#FEF3C7', '#92400E', '#F2C94C');
    drawBadgePill(ctx, 410, 244, L('無視 +68 · 拍空 +58', '無視 +68 · 空振り +58', 'Ignore +68 · Miss +58'), '#F1F5F9', '#475569', '#CBD5E1');
  } else if (itemId === 'egg_quake') {
    // Shaking toilet + fleeing omen roach + warning bubble
    drawTileBackdrop(ctx, W, H, '#FFFBEB', '#FEF3C7', 'rgba(217,119,6,0.14)');
    // Seismic crack on wall
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(118, 14); ctx.lineTo(136, 56); ctx.lineTo(122, 86); ctx.lineTo(148, 128);
    ctx.stroke();
    // Tilted toilet
    ctx.save();
    ctx.translate(182, 244);
    ctx.rotate(-0.07);
    drawMiniToilet(ctx, 0, 0, 1.0);
    ctx.restore();
    // Shake lines
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(82, 168, 22, Math.PI * 0.75, Math.PI * 1.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(272, 168, 22, -Math.PI * 0.25, Math.PI * 0.25);
    ctx.stroke();
    // Fleeing roach on right
    drawRoach(ctx, 412, 178, 1.25, 1.35);
    // Speed lines behind roach
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(324, 170); ctx.lineTo(364, 174);
    ctx.moveTo(318, 186); ctx.lineTo(360, 186);
    ctx.stroke();
    drawBadgePill(ctx, 412, 108, L('⚠️ 走鬼！（震前 1.35s）', '⚠️ 逃げろ！（1.35秒前）', '⚠️ Fleeing! (1.35s before)'), '#FEE2E2', '#B91C1C', '#F87171');
    drawBadgePill(ctx, 412, 244, L('拍中 +128 · 唔拍 +99 · 拍空 +69', '撃退 +128 · 無視 +99 · 空 +69', 'KO +128 · Safe +99 · Whiff +69'), '#FEF3C7', '#92400E', '#F2C94C');
  } else if (itemId === 'egg_turb') {
    // Airplane porthole + storm clouds + tilted lavatory
    drawTileBackdrop(ctx, W, H, '#E0F2FE', '#BAE6FD', 'rgba(2,132,199,0.12)');
    // Porthole window
    ctx.save();
    roundRect(ctx, 370, 34, 126, 152, 56);
    ctx.fillStyle = '#1E3A8A'; ctx.fill();
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 8; ctx.stroke();
    ctx.clip();
    // Storm clouds & lightning
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.arc(410, 118, 34, 0, Math.PI * 2); ctx.arc(454, 110, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(436, 98); ctx.lineTo(422, 134); ctx.lineTo(438, 134); ctx.lineTo(426, 168); ctx.lineTo(454, 126); ctx.lineTo(438, 126);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // Tilted airplane toilet
    ctx.save();
    ctx.translate(186, 250);
    ctx.rotate(0.11);
    drawMiniToilet(ctx, 0, 0, 1.05);
    ctx.restore();
    drawBadgePill(ctx, 186, 48, L('✈️ 劇烈氣流 · 扣緊安全帶！', '✈️ 激しい乱気流！', '✈️ Severe Turbulence!'), '#FEF3C7', '#92400E', '#F59E0B');
    drawBadgePill(ctx, 430, 232, L('穩住完局 +99', '耐えて +99', 'Hold Steady +99'), '#DCF4EE', '#196B61', '#4DC6B6');
  } else if (itemId === 'egg_clog') {
    // Rising water toilet + red plunger pumping!
    drawMiniToilet(ctx, 214, 256, 1.25, '#A16207');
    // Plunger stick + rubber cup
    ctx.save();
    ctx.translate(214, 138);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#D97706';
    roundRect(ctx, -6, -98, 12, 108, 6);
    ctx.fill();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-34, 28);
    ctx.quadraticCurveTo(-28, -14, 0, -14);
    ctx.quadraticCurveTo(28, -14, 34, 28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
    // Pump arrows
    ctx.fillStyle = '#DC2626';
    ctx.font = '900 26px sans-serif';
    ctx.fillText('↕️', 120, 126);
    drawBadgePill(ctx, 414, 114, L('🪠 第一章隨機彩蛋', '🪠 第1章ランダム', '🪠 Ch.1 Random Egg'), '#FEF3C7', '#92400E', '#F2C94C');
    drawBadgePill(ctx, 414, 162, L('成功泵通 +95', 'スッポン開通 +95', 'Plunge Clear +95'), '#DCF4EE', '#196B61', '#4DC6B6');
    drawBadgePill(ctx, 414, 214, L('※ 第2章塞喉扣 -400/泵', '※ 第2章詰まり -400/回', '※ Ch.2 Clog = -400/pump'), '#FEE2E2', '#B91C1C', '#FCA5A5');
  } else if (itemId === 'egg_door') {
    // Restroom stall door cracking open + sneaker kicking it shut
    // Door frame
    roundRect(ctx, 84, 24, 168, 232, 10);
    ctx.fillStyle = '#CBD5E1'; ctx.fill();
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 3; ctx.stroke();
    // Door leaf slightly ajar
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(92, 32); ctx.lineTo(222, 46); ctx.lineTo(222, 246); ctx.lineTo(92, 250);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Handle
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath(); ctx.arc(204, 148, 8, 0, Math.PI * 2); ctx.fill();
    // Leg & sneaker kicking door shut
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 20;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(348, 232); ctx.lineTo(246, 174); ctx.stroke();
    // Sneaker
    ctx.save();
    ctx.translate(238, 170);
    ctx.rotate(-0.35);
    roundRect(ctx, -26, -15, 48, 28, 12);
    ctx.fillStyle = '#4DC6B6'; ctx.fill();
    ctx.strokeStyle = '#196B61'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
    drawBadgePill(ctx, 414, 96, L('🦶 快腳頂住 +92', '🦶 足で押さえる +92', '🦶 Kick Shut +92'), '#DCF4EE', '#196B61', '#4DC6B6');
    drawBadgePill(ctx, 414, 148, L('被推開 +50', '開かれる +50', 'Opened +50'), '#F1F5F9', '#475569', '#CBD5E1');
  } else if (itemId === 'egg_phone') {
    // Smartphone tumbling toward toilet + catching hand + strain pause shield
    drawMiniToilet(ctx, 180, 260, 1.0);
    // Motion arc
    ctx.strokeStyle = '#F59E0B';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(148, 54); ctx.quadraticCurveTo(192, 82, 206, 132); ctx.stroke();
    ctx.setLineDash([]);
    // Smartphone
    ctx.save();
    ctx.translate(212, 128);
    ctx.rotate(0.45);
    roundRect(ctx, -22, -38, 44, 76, 9);
    ctx.fillStyle = '#1E293B'; ctx.fill();
    roundRect(ctx, -17, -31, 34, 60, 5);
    ctx.fillStyle = '#38BDF8'; ctx.fill();
    ctx.restore();
    // Catching hand sparkle
    ctx.font = '38px sans-serif';
    ctx.fillText('🤚', 238, 146);
    drawBadgePill(ctx, 416, 84, L('📱 凌空接住 +88', '📱 空中キャッチ +88', '📱 Mid-Air Catch +88'), '#FEF3C7', '#92400E', '#F2C94C');
    drawBadgePill(ctx, 416, 134, L('⏸ 救機期間暫停腹壓！', '⏸ 表示中は腹圧停止！', '⏸ Strain Paused!'), '#DCF4EE', '#196B61', '#4DC6B6');
    drawBadgePill(ctx, 416, 184, L('跌落地 +44', '落下 +44', 'Dropped +44'), '#F1F5F9', '#475569', '#CBD5E1');
  } else if (itemId === 'egg_enoki') {
    // Glossy stool with cute peeking white enoki mushrooms
    drawGlossyStoolSegment(ctx, 210, 58, 224, 34, 28);
    // Enoki stems & caps peeking out
    const enokis = [
      [194, 118, 152, 92],
      [224, 132, 268, 112],
      [196, 168, 146, 164],
      [224, 184, 272, 178],
    ];
    for (const [x1, y1, x2, y2] of enokis) {
      ctx.strokeStyle = '#FFFBEB';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, y1 - 8, x2, y2); ctx.stroke();
      ctx.fillStyle = '#FEF3C7';
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x2, y2, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    drawBadgePill(ctx, 416, 118, L('🍄 金菇「聽日見！」', '🍄 えのき「また明日！」', '🍄 Enoki Cameo!'), '#FEF3C7', '#92400E', '#F2C94C');
    drawBadgePill(ctx, 416, 168, '+88', '#DCF4EE', '#196B61', '#4DC6B6');
  } else if (itemId === 'egg_dragon') {
    // Red dragonfruit slice + magenta tinted water
    drawTileBackdrop(ctx, W, H, '#FDF2F8', '#FCE7F3', 'rgba(219,39,119,0.12)');
    drawMiniToilet(ctx, 196, 256, 1.12, '#EC4899');
    drawGlossyStoolSegment(ctx, 196, 76, 194, 15, 11, '#BE185D', '#F472B6');
    // Dragonfruit cross-section on right
    ctx.save();
    ctx.translate(412, 116);
    ctx.fillStyle = '#16A34A';
    ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#DB2777';
    ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1E1B4B';
    for (let a = 0; a < 14; a++) {
      const ang = (a / 14) * Math.PI * 2;
      const rad = a % 2 === 0 ? 30 : 18;
      ctx.beginPath(); ctx.arc(Math.cos(ang) * rad, Math.sin(ang) * rad, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    drawBadgePill(ctx, 412, 214, L('🐉 紅肉火龍果 +85', '🐉 ドラゴンフルーツ +85', '🐉 Dragonfruit +85'), '#FCE7F3', '#BE185D', '#F472B6');
  } else if (itemId === 'egg_blackout') {
    // Dark blackout room with warm flashlight cone
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, W, H);
    // Flashlight beam
    const beam = ctx.createRadialGradient(210, 175, 16, 210, 175, 145);
    beam.addColorStop(0, 'rgba(254,243,199,0.42)');
    beam.addColorStop(1, 'rgba(15,23,42,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.arc(210, 175, 145, 0, Math.PI * 2); ctx.fill();
    drawMiniToilet(ctx, 210, 252, 1.05, '#38BDF8');
    // Dim light bulb off
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(210, 0); ctx.lineTo(210, 36); ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.arc(210, 50, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawBadgePill(ctx, 416, 122, L('💡 突然停電摸黑', '💡 突然の停電', '💡 Sudden Blackout'), '#1E293B', '#FDE68A', '#F59E0B');
    drawBadgePill(ctx, 416, 172, '+78', '#FEF3C7', '#92400E', '#F2C94C');
  } else if (itemId === 'egg_corn') {
    // Glossy stool studded with sparkling golden corn kernels
    drawGlossyStoolSegment(ctx, 206, 52, 230, 34, 28);
    const kernels = [[192, 96], [218, 114], [198, 144], [220, 168], [194, 192], [212, 208]];
    for (const [kx, ky] of kernels) {
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(kx, ky, 9, 7, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath(); ctx.arc(kx - 2.5, ky - 2, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.font = '24px sans-serif';
    ctx.fillText('✨', 250, 108);
    ctx.fillText('✨', 142, 184);
    drawBadgePill(ctx, 412, 120, L('🌽 黃金粟米粒', '🌽 黄金コーン', '🌽 Golden Corn'), '#FEF3C7', '#92400E', '#F2C94C');
    drawBadgePill(ctx, 412, 170, '+77', '#DCF4EE', '#196B61', '#4DC6B6');
  } else if (itemId === 'egg_nowater') {
    // Dry toilet + red Hong Kong bucket pouring water!
    drawMiniToilet(ctx, 186, 258, 1.08, '#E2E8F0');
    // Red bucket tilted pouring water arc
    ctx.save();
    ctx.translate(318, 96);
    ctx.rotate(-0.68);
    ctx.fillStyle = '#EF4444';
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-34, -30); ctx.lineTo(34, -30); ctx.lineTo(26, 36); ctx.lineTo(-26, 36);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    // Water arc into bowl
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(286, 114); ctx.quadraticCurveTo(220, 118, 194, 198); ctx.stroke();
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(284, 114); ctx.quadraticCurveTo(222, 120, 196, 196); ctx.stroke();
    drawBadgePill(ctx, 424, 166, L('🚰 停水手動倒水', '🚰 断水バケツ流し', '🚰 Manual Bucket Flush'), '#E0F2FE', '#0369A1', '#38BDF8');
    drawBadgePill(ctx, 424, 214, '+75', '#DCF4EE', '#196B61', '#4DC6B6');
  } else if (itemId === 'egg_nopaper') {
    // Empty cardboard toilet paper tube!
    ctx.save();
    ctx.translate(198, 146);
    // Metal holder bar
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-98, 0); ctx.lineTo(98, 0); ctx.stroke();
    // Empty brown cardboard tube
    roundRect(ctx, -64, -38, 128, 76, 14);
    ctx.fillStyle = '#D6B898'; ctx.fill();
    ctx.strokeStyle = '#8B6543'; ctx.lineWidth = 3; ctx.stroke();
    // Spiral seam lines
    ctx.strokeStyle = 'rgba(139,101,67,0.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-26, -36); ctx.lineTo(-4, 36); ctx.moveTo(16, -36); ctx.lineTo(38, 36); ctx.stroke();
    // Tiny last torn scrap
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.moveTo(14, 38); ctx.lineTo(44, 38); ctx.lineTo(36, 62); ctx.lineTo(22, 54); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.font = '32px sans-serif';
    ctx.fillText('💦', 284, 96);
    drawBadgePill(ctx, 424, 122, L('🧻 無晒廁紙！', '🧻 紙切れ！', '🧻 Out of Paper!'), '#FEF3C7', '#92400E', '#F2C94C');
    drawBadgePill(ctx, 424, 172, '+66', '#DCF4EE', '#196B61', '#4DC6B6');
  } else if (itemId === 'egg_knock') {
    // Door with knock vibration & speech bubble
    roundRect(ctx, 84, 26, 168, 228, 10);
    ctx.fillStyle = '#FDE68A'; ctx.fill();
    ctx.strokeStyle = '#B45309'; ctx.lineWidth = 3.5; ctx.stroke();
    roundRect(ctx, 108, 52, 120, 74, 8);
    ctx.strokeStyle = '#D97706'; ctx.lineWidth = 2.5; ctx.stroke();
    roundRect(ctx, 108, 142, 120, 86, 8); ctx.stroke();
    // Knock shockwaves
    ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 3.5;
    for (const r of [16, 28, 40]) {
      ctx.beginPath(); ctx.arc(168, 118, r, -0.8, 0.8); ctx.stroke();
    }
    // Speech bubble
    roundRect(ctx, 276, 62, 246, 78, 18);
    ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#1C1917';
    ctx.font = '900 18px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(L('叩叩叩！仲未好呀？！', 'コンコン！まだ！？', 'Knock! Are you done?!'), 399, 107);
    drawBadgePill(ctx, 399, 188, L('穩住照拎 +66', '落ち着いて +66', 'Stay Calm +66'), '#DCF4EE', '#196B61', '#4DC6B6');
  }
}

class GuideDetailController {
  constructor() {
    this.modal = document.getElementById('guide-modal');
    this.tabsBar = document.querySelector('#guide-modal .guide-tabs');
    this.panelBasics = document.getElementById('guide-panel-basics');
    this.panelScoring = document.getElementById('guide-panel-scoring');
    this.panelDetail = document.getElementById('guide-panel-detail');
    if (!this.modal || !this.panelDetail) return;

    this.elBackBtn = document.getElementById('guide-detail-back');
    this.elBadge = document.getElementById('guide-detail-badge');
    this.elCanvas = document.getElementById('guide-detail-canvas');
    this.elTitle = document.getElementById('guide-detail-title');
    this.elPts = document.getElementById('guide-detail-pts');
    this.elHowLabel = document.getElementById('guide-detail-how-lbl');
    this.elHow = document.getElementById('guide-detail-how');
    this.elTipLabel = document.getElementById('guide-detail-tip-lbl');
    this.elTip = document.getElementById('guide-detail-tip');
    this.elNoteLabel = document.getElementById('guide-detail-note-lbl');
    this.elNote = document.getElementById('guide-detail-note');
    this.elPrevBtn = document.getElementById('guide-detail-prev');
    this.elNextBtn = document.getElementById('guide-detail-next');
    this.currentIndex = -1;

    this.bind();
    onLocaleChange(() => {
      if (this.currentIndex >= 0 && !this.panelDetail.classList.contains('hidden')) {
        this.renderCurrent();
      }
    });
  }

  bind() {
    // Bind click on every clickable core card & Easter egg row
    this.modal.querySelectorAll('[data-guide-detail]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.getAttribute('data-guide-detail');
        this.open(id);
      });
    });

    if (this.elBackBtn) {
      this.elBackBtn.addEventListener('click', () => this.closeToScoring());
    }
    if (this.elPrevBtn) {
      this.elPrevBtn.addEventListener('click', () => this.step(-1));
    }
    if (this.elNextBtn) {
      this.elNextBtn.addEventListener('click', () => this.step(1));
    }
  }

  isOpen() {
    return this.currentIndex >= 0 && !this.panelDetail.classList.contains('hidden');
  }

  open(id) {
    const idx = ITEMS.findIndex((it) => it.id === id);
    if (idx < 0) return;
    this.currentIndex = idx;
    if (this.tabsBar) this.tabsBar.classList.add('hidden');
    if (this.panelBasics) this.panelBasics.classList.add('hidden');
    if (this.panelScoring) this.panelScoring.classList.add('hidden');
    this.panelDetail.classList.remove('hidden');
    this.renderCurrent();
    this.modal.scrollTop = 0;
  }

  step(delta) {
    if (this.currentIndex < 0) return;
    this.currentIndex = (this.currentIndex + delta + ITEMS.length) % ITEMS.length;
    this.renderCurrent();
    this.modal.scrollTop = 0;
  }

  closeToScoring() {
    this.currentIndex = -1;
    this.panelDetail.classList.add('hidden');
    if (this.tabsBar) this.tabsBar.classList.remove('hidden');
    if (this.panelBasics) this.panelBasics.classList.add('hidden');
    if (this.panelScoring) this.panelScoring.classList.remove('hidden');
    const game = window.__wpGame || window.wellPoopGame;
    if (game && typeof game.switchGuideTab === 'function') {
      game.switchGuideTab('scoring');
    }
    this.modal.scrollTop = 0;
  }

  resetHidden() {
    this.currentIndex = -1;
    this.panelDetail.classList.add('hidden');
    if (this.tabsBar) this.tabsBar.classList.remove('hidden');
  }

  renderCurrent() {
    const item = ITEMS[this.currentIndex];
    if (!item) return;
    const locale = getLocale() || 'zh-HK';
    const u = UI[locale] || UI['zh-HK'];
    const copy = item.text[locale] || item.text['zh-HK'];

    const coreList = ITEMS.filter((x) => x.group === 'core');
    const eggList = ITEMS.filter((x) => x.group === 'egg');
    const groupIdx = item.group === 'core'
      ? coreList.findIndex((x) => x.id === item.id) + 1
      : eggList.findIndex((x) => x.id === item.id) + 1;

    if (this.elBackBtn) this.elBackBtn.textContent = u.back;
    if (this.elBadge) {
      this.elBadge.textContent = item.group === 'core'
        ? u.coreBadge(groupIdx, coreList.length)
        : u.eggBadge(groupIdx, eggList.length);
      this.elBadge.className = `guide-detail-badge accent-${item.accent}`;
    }
    if (this.elTitle) this.elTitle.textContent = copy.title;
    if (this.elPts) {
      this.elPts.textContent = copy.pts;
      this.elPts.className = `guide-pts-pill ${item.accent}`;
    }
    if (this.elHowLabel) this.elHowLabel.textContent = u.secHow;
    if (this.elHow) this.elHow.textContent = copy.how;
    if (this.elTipLabel) this.elTipLabel.textContent = u.secTip;
    if (this.elTip) this.elTip.textContent = copy.tip;
    if (this.elNoteLabel) this.elNoteLabel.textContent = u.secNote;
    if (this.elNote) this.elNote.textContent = copy.note;
    if (this.elPrevBtn) this.elPrevBtn.textContent = u.prev;
    if (this.elNextBtn) this.elNextBtn.textContent = u.next;

    if (this.elCanvas) {
      drawIllustration(this.elCanvas, item.id, locale);
    }
  }
}

function initGuideDetail() {
  const ctrl = new GuideDetailController();
  window.__wpGuideDetail = ctrl;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGuideDetail, { once: true });
} else {
  initGuideDetail();
}
