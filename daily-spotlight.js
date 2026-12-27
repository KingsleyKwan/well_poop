/**
 * Well Poop (順暢大師) — 每日電視台「順暢專欄／遊戲情報」資料庫 (Daily TV News Spotlight Catalog)
 * Powers a dedicated daily news slide inside Daily Poop Poop News that highlights a rotating
 * high-score tip, bonus breakdown, story chapter, cold-seat mechanic, or new feature.
 * Supports deterministic HKT date rotation + date-pinned special announcements (e.g. 2026-12-28).
 */

export const SPOTLIGHT_CATALOG = [
  {
    id: 'guide_highscore_bonus',
    accent: 'gold',
    icon: '🏆🖼️',
    copy: {
      'zh-HK': {
        badge: '🆕 新功能快報',
        title: '「玩法」新增高分技巧＆Bonus！',
        points: ['🔥 五大核心計分逐項圖解', '🎁 全部 13 種隱藏彩蛋分數', '👆 18 頁全部可以撳入去睇'],
        line: '提提大家！「🖼️ 玩法」新增咗「🏆 高分技巧」分頁，齊晒每種 Bonus 同 13 彩蛋圖解！',
        sub: '想衝 S+ 同上頭十，記得去「🖼️ 玩法」睇吓！',
      },
      ja: {
        badge: '🆕 新機能ニュース',
        title: '「遊び方」に高得点のコツ＆全ボーナス図解！',
        points: ['🔥 5大スコア項目を図解で解説', '🎁 隠しイベント全13種の点数', '👆 全18ページをタップで閲覧'],
        line: 'お知らせ！「🖼️ 遊び方」に「🏆 高得点のコツ」タブが登場！全ボーナスと隠しイベント13種の図解ガイドが見られます！',
        sub: 'S+やランキング入りを狙うなら必見！',
      },
      en: {
        badge: '🆕 Feature Update',
        title: 'High-Score Tips & Bonus Guide Added!',
        points: ['🔥 All 5 Core Scoring Mechanics', '🎁 All 13 Hidden Easter Egg Bonuses', '👆 18 Tappable Illustrated Pages'],
        line: 'Heads up! Open "🖼️ How to" on the home screen and tap "🏆 High-Score Tips" for 18 illustrated bonus & Easter egg guides!',
        sub: 'Everything you need to chase S+ & Top 10!',
      },
    },
  },
  {
    id: 'tip_zero_splash',
    accent: 'gold',
    icon: '✨💧',
    copy: {
      'zh-HK': {
        badge: '🏆 高分技巧',
        title: '零水花完美大師獎 ＋500',
        points: ['🎯 0 次水花濺中＋無偷步＋排出 ≥85%', '🛡️ 同時保住最高 +600 防濺底分', '⚡ 兼保 100% 速度加分唔打折'],
        line: '今日高分秘訣：全場零水花兼排出 85% 以上直接送 +500！唔濺水先係衝高分第一鐵則！',
        sub: '右手留綠區慢慢落，切忌貪快衝入紅區',
      },
      ja: {
        badge: '🏆 高得点のコツ',
        title: '零しぶきパーフェクト賞 ＋500',
        points: ['🎯 しぶき0回＋フライングなし＋85%以上', '🛡️ 防しぶき基礎点 +600 も死守', '⚡ 速度ボーナス100%も維持'],
        line: '本日のコツ：水しぶき0回＆排出85%以上で特大 +500！濡れないことがハイスコアの第一鉄則！',
        sub: '右手は緑ゾーンをキープしよう',
      },
      en: {
        badge: '🏆 High-Score Tip',
        title: 'Zero-Splash Master Bonus +500',
        points: ['🎯 0 splash hits + no false start + ≥85%', '🛡️ Protects up to +600 dryness base', '⚡ Keeps 100% of your speed bonus'],
        line: 'Pro tip: finish with zero splashes and ≥85% output for a massive +500 bonus—staying dry is rule #1!',
        sub: 'Keep your right thumb smooth in the green zone',
      },
    },
  },
  {
    id: 'tip_torpedo_rip',
    accent: 'mint',
    icon: '🏅🚀',
    copy: {
      'zh-HK': {
        badge: '🏆 高分技巧',
        title: '魚雷尖頭「跳水壓水花」',
        points: ['👈 開頭左手先拉窄做尖頭，再拉闊', '🌊 7.6+ 分觸發壓水，水花勁減 70–85%', '⚖️ 控 48g+ 大截享最高 1.15× 加成'],
        line: '想拎爆壓水花分？開頭左手先開窄造尖頭，再慢慢拉闊成「前尖後粗」魚雷形垂直入水！',
        sub: '一般關最高 +450 · 第三章更高達 +850',
      },
      ja: {
        badge: '🏆 高得点のコツ',
        title: '魚雷チップ「飛び込み入水」',
        points: ['👈 最初は左手を狭めて細先端→後で広げる', '🌊 7.6点以上でしぶき70〜85%カット', '⚖️ 48g以上の大型入水で最大1.15倍'],
        line: '入水スコアを伸ばすコツ：最初は左手を狭くして細い先端を作り、その後広げて垂直に落とそう！',
        sub: '通常最大 +450・第3章は最大 +850！',
      },
      en: {
        badge: '🏆 High-Score Tip',
        title: 'Torpedo-Tip Olympic Rip Entry',
        points: ['👈 Start narrow on left stick, then widen', '🌊 Score ≥7.6 to cut splashes by 70–85%', '⚖️ Clean 48g+ logs earn up to 1.15×'],
        line: 'Sculpt a slim tip first, then widen into a tapered torpedo and drop vertically for huge Rip Entry points!',
        sub: 'Up to +450 normally · +850 in Chapter 3',
      },
    },
  },
  {
    id: 'tip_speed_bonus',
    accent: 'mint',
    icon: '⚡⏱️',
    copy: {
      'zh-HK': {
        badge: '🏆 高分技巧',
        title: '快過達標：每 0.01 秒 ＋1 分！',
        points: ['🏁 達標時間內拎 +400 底分', '⚡ 排出 ≥95% 快 5 秒＝額外 +500！', '⚠️ 每濺中 1 次扣 25%，4 次變 +0'],
        line: '每日榜衝分關鍵：排出達 95% 以上兼快過評分目標，每快 0.01 秒加 1 分——但記得唔好濺水！',
        sub: '又快又零水花先係衝上頭十王道',
      },
      ja: {
        badge: '🏆 高得点のコツ',
        title: '目標短縮：0.01秒ごとに ＋1点！',
        points: ['🏁 目標タイム内で基礎点 +400', '⚡ 排出95%以上で5秒短縮＝+500！', '⚠️ しぶき1回で-25%、4回で +0'],
        line: 'スピード加点のコツ：排出95%以上で目標タイムを切るほど0.01秒ごとに+1点！ただし跳ね厳禁！',
        sub: '速さと零しぶきの両立がトップ10の鍵',
      },
      en: {
        badge: '🏆 High-Score Tip',
        title: 'Speed Bonus: +1 pt per 0.01s!',
        points: ['🏁 Beat par time for +400 base points', '⚡ ≥95% output & 5s faster = +500 extra!', '⚠️ Each splash cuts bonus 25% (4 = +0)'],
        line: 'Clear ≥95% faster than par time to earn +1 point per 0.01s saved—just stay splash-free to keep 100%!',
        sub: 'Fast + dry is the secret to the Daily Top 10',
      },
    },
  },
  {
    id: 'tip_strain_breather',
    accent: 'caramel',
    icon: '🫁💪',
    copy: {
      'zh-HK': {
        badge: '🏆 高分技巧',
        title: '腹壓快爆？手動鬆手回氣更快！',
        points: ['🔴 腹壓谷到 100% 會強制抽筋斷屎', '😌 快頂爆前主動鬆右手半秒回氣', '⏱️ 總時間比硬爆抽筋硬直更快更穩'],
        line: '唔少玩家問腹壓爆 100% 點算？其實快到頂前手動鬆右手抖半秒，比硬爆抽筋更快更唔易濺水！',
        sub: '留神畫面上方腹壓百分比提示',
      },
      ja: {
        badge: '🏆 高得点のコツ',
        title: '腹圧100%前に手動でひと息！',
        points: ['🔴 腹圧100%で強制つり＆暴発切断', '😌 限界前に右手を一瞬緩めて回復', '⏱️ 無理につるより結果的に速くて安全'],
        line: '腹圧管理のコツ：100%でつってしまう前に右手を少し緩めて息抜きする方が、速く安全に完走できます！',
        sub: '上部HUDの腹圧％をチェックしよう',
      },
      en: {
        badge: '🏆 High-Score Tip',
        title: 'Ease Off Before 100% Strain!',
        points: ['🔴 Hitting 100% triggers a forced cramp', '😌 Briefly relax right thumb to recover', '⏱️ Faster & safer than cramping out'],
        line: 'Watch the strain meter! Taking a tiny voluntary breather before 100% is faster and cleaner than cramping!',
        sub: 'Avoid uncontrolled breaks and splash spikes',
      },
    },
  },
  {
    id: 'bonus_quake_roach',
    accent: 'gold',
    icon: '🌋🪳',
    copy: {
      'zh-HK': {
        badge: '🎁 彩蛋 Bonus',
        title: '地震前 1.35 秒「小強走鬼」預警',
        points: ['💥 拍死走鬼小強＋捱震＝+128 滿分', '🛡️ 專心穩住唔拍小強＝+99', '⚠️ 拍空會失平衡搖晃，扣至 +69'],
        line: '室內關見到小強喊「⚠️ 走鬼！」就代表 1.35 秒後地震！拍中拎 +128、唔拍穩拎 +99、拍空變 +69！',
        sub: '高風險高回報，出唔出手一眼決定！',
      },
      ja: {
        badge: '🎁 隠しボーナス',
        title: '地震1.35秒前の「ゴキブリ予兆」',
        points: ['💥 予兆撃退＋地震耐え＝満点 +128', '🛡️ 無視して集中耐え＝+99', '⚠️ 空振りでバランス崩れ → +69'],
        line: '屋内ステージでゴキブリが逃げたら1.35秒後に地震！撃退で+128、放置で+99、空振りは+69になります！',
        sub: 'ハイリスク・ハイリターンの三段階判定！',
      },
      en: {
        badge: '🎁 Easter Egg',
        title: 'Pre-Quake Omen Roach Warning!',
        points: ['💥 Swat roach + survive quake = +128', '🛡️ Ignore & hold steady = +99', '⚠️ Whiffing wobbles balance → +69'],
        line: 'Spot a panicked roach fleeing indoors? An earthquake hits in 1.35s! Swat it for +128, play safe for +99, or whiff for +69!',
        sub: 'High-risk, high-reward split-second call!',
      },
    },
  },
  {
    id: 'bonus_phone_pause',
    accent: 'mint',
    icon: '📱🤚',
    copy: {
      'zh-HK': {
        badge: '🎁 彩蛋 Bonus',
        title: '凌空救電話：期間自動暫停腹壓！',
        points: ['📱 凌空接住手機＝+88（跌地 +44）', '⏸️ 救機按鈕顯示期間腹壓暫停累積', '✅ 放心秒撳救機唔怕爆腹壓抽筋'],
        line: '冷知識小貼士：中途手機滑出彈「凌空救機」時，系統會自動暫停腹壓，放心一撳袋走 +88 分！',
        sub: '唔好猶豫，見到按鈕即刻救機！',
      },
      ja: {
        badge: '🎁 隠しボーナス',
        title: 'スマホ救出中は腹圧が一時停止！',
        points: ['📱 空中キャッチ＝+88（落下 +44）', '⏸️ ボタン表示中は腹圧上昇が停止', '✅ つる心配なし！迷わずタップ'],
        line: '豆知識：スマホ落下イベント中は腹圧の蓄積がストップします！安心してキャッチして +88点ゲット！',
        sub: '見かけたら即タップが正解！',
      },
      en: {
        badge: '🎁 Easter Egg',
        title: 'Phone Rescue Pauses Strain!',
        points: ['📱 Mid-air catch = +88 (drop = +44)', '⏸️ Strain pauses while prompt is up', '✅ Zero cramp risk—grab it fast!'],
        line: 'Fun fact: when your phone slips mid-round, strain buildup pauses automatically—tap immediately for an easy +88!',
        sub: 'Free points without risking a cramp!',
      },
    },
  },
  {
    id: 'bonus_roach_door',
    accent: 'mint',
    icon: '🪳🚪',
    copy: {
      'zh-HK': {
        badge: '🎁 彩蛋 Bonus',
        title: '拍小強 ＋128 · 快腳頂門 ＋92',
        points: ['🪳 睇準一巴拍死小強＝+128（並列最高）', '⚠️ 小強拍空 +58，低過無視 +68！', '🦶 有人推門快腳頂住＝+92（被推開 +50）'],
        line: '彩蛋衝分兩大絕招：拍小強睇準出手拎 +128，有人推門即刻撳「快腳頂住」拎 +92，手速決定高分！',
        sub: '記住唔好嚇親扯爆右手力度呀！',
      },
      ja: {
        badge: '🎁 隠しボーナス',
        title: 'ゴキブリ撃退 +128・足で押さえる +92',
        points: ['🪳 命中撃退で単体最高タイ +128', '⚠️ 空振り(+58)は無視(+68)より低い', '🦶 ドア押し戻し成功で +92（開くと +50）'],
        line: '高得点イベント紹介！ゴキブリは狙って一撃+128、ドアを押し開けられたら素早く足で押さえて+92！',
        sub: '驚いて右手を赤ゾーンに入れないよう注意！',
      },
      en: {
        badge: '🎁 Easter Egg',
        title: 'Roach KO +128 & Door Kick +92',
        points: ['🪳 Squash roach = +128 (highest egg!)', '⚠️ Missing (+58) pays less than ignoring (+68)', '🦶 Kick stall door shut = +92 (opened +50)'],
        line: 'Two huge action bonuses: aim cleanly to squash the roach for +128, and kick the stall door shut fast for +92!',
        sub: 'Stay cool so your right thumb stays dry!',
      },
    },
  },
  {
    id: 'bonus_food_eggs',
    accent: 'caramel',
    icon: '🍄🌽',
    copy: {
      'zh-HK': {
        badge: '🎁 彩蛋 Bonus',
        title: '三大食物奇遇彩蛋：自動送分！',
        points: ['🍄 金菇「聽日見」＝+88', '🐉 紅肉火龍果染色＝+85', '🌽 黃金粟米粒＝+77'],
        line: '尋晚食過金菇、火龍果定粟米？喺遊戲撞中三大食物彩蛋唔使額外操作，穩陣完局自動加分兼解稱號！',
        sub: '仲有停電 +78 · 停水 +75 · 無紙/敲門 +66',
      },
      ja: {
        badge: '🎁 隠しボーナス',
        title: '3大フード系イベントは自動加点！',
        points: ['🍄 えのき「また明日」＝+88', '🐉 赤ドラゴンフルーツ着色＝+85', '🌽 黄金コーン＝+77'],
        line: 'えのき・ドラゴンフルーツ・黄金コーンが出たらラッキー！追加操作なしでそのまま完走すればボーナス加算！',
        sub: '停電+78・断水+75・紙切れ/ノック+66も！',
      },
      en: {
        badge: '🎁 Easter Egg',
        title: '3 Food Cameos = Free Bonus Points!',
        points: ['🍄 Enoki "See You Tomorrow" = +88', '🐉 Red Dragonfruit Tint = +85', '🌽 Golden Corn Kernels = +77'],
        line: 'Spot enoki mushrooms, magenta dragonfruit, or golden corn? No extra button needed—finish cleanly for free bonus points!',
        sub: 'Plus Blackout +78, No Water +75, No Paper/Knock +66',
      },
    },
  },
  {
    id: 'story_ch1',
    accent: 'mint',
    icon: '🇭🇰📖',
    copy: {
      'zh-HK': {
        badge: '📖 故事介紹',
        title: '第一章《普通香港人嘅如廁日常》',
        points: ['🏙️ 共 10 關地道港式如廁場景', '🏃 含「渣打香港馬拉松」起跑前乾坑', '🎯 每關達 B 級（1,350 分）解鎖下關'],
        line: '未玩故事模式？第一章帶你由屋企、茶餐廳玩到渣打香港馬拉松同東京五星免治，共 10 關等你挑戰！',
        sub: '過關後仲可以爭奪第一章 Top 10 排行榜！',
      },
      ja: {
        badge: '📖 ストーリー紹介',
        title: '第1章『普通の香港人のトイレ日常』',
        points: ['🏙️ 香港ならではの全10ステージ', '🏃 香港マラソン仮設トイレ＆東京ホテルも', '🎯 Bランク（1,350点）以上で次を解放'],
        line: 'ストーリー第1章は全10ステージ！香港の日常からマラソン会場、東京の五つ星ウォシュレットまで大冒険！',
        sub: '章別トップ10ランキングにも挑戦しよう！',
      },
      en: {
        badge: '📖 Story Spotlight',
        title: 'Ch. 1: Everyday Hong Kong Life',
        points: ['🏙️ 10 authentic HK bathroom stages', '🏃 Features HK Marathon dry pit & Tokyo washlet', '🎯 Score B rank (1,350+) to unlock next'],
        line: 'Explore 10 story stages in Chapter 1—from home and tea cafes to the HK Marathon porta-potty and a Tokyo 5-star washlet!',
        sub: 'Compete on the Chapter 1 Top 10 Leaderboard!',
      },
    },
  },
  {
    id: 'story_ch2_clog',
    accent: 'caramel',
    icon: '🧳🪠',
    copy: {
      'zh-HK': {
        badge: '📖 故事介紹',
        title: '第二章《旅行唔好痾塞酒店廁所》',
        points: ['🍌 香蕉 ≥58g / 🐍 巨蟒 ≥50g 會塞喉！', '💥 塞喉泵通每泵一下重扣 -400 分', '✂️ 勤用左手拉底「夾斷」分細截'],
        line: '去旅行最怕痾塞酒店廁所！第二章同每日／自由挑戰遇到香蕉或巨蟒，記得勤用左手「✂️ 夾斷」免扣 -400！',
        sub: '軟綿雪糕、羊屎粒同麻辣永遠唔會塞喉',
      },
      ja: {
        badge: '📖 ストーリー紹介',
        title: '第2章『旅行ホテルで詰まらせるな』',
        points: ['🍌 バナナ58g以上・🐍 大蛇50g以上で詰まり！', '💥 詰まるとスッポン1回ごとに -400減点', '✂️ 左手を下げてこまめに「切断」しよう'],
        line: '第2章・毎日・自由モードでは長すぎる便が詰まって1回-400点！左手でこまめに✂️切断するのがコツ！',
        sub: 'ソフトクリーム・コロコロ・激辛は詰まりません',
      },
      en: {
        badge: '📖 Story Spotlight',
        title: 'Ch. 2: Don\'t Clog the Hotel Toilet!',
        points: ['🍌 Banana ≥58g or 🐍 Python ≥50g clogs!', '💥 Each plunger pump deducts -400 pts', '✂️ Pinch into shorter pieces with left stick'],
        line: 'In Chapter 2, Daily, and Free Mix, oversized banana or python logs clog the S-trap (-400 per pump)—pinch early!',
        sub: 'Soft-serve, pellets, and spicy never clog',
      },
    },
  },
  {
    id: 'story_ch3_untimed',
    accent: 'purple',
    icon: '🦥💎',
    copy: {
      'zh-HK': {
        badge: '📖 故事介紹',
        title: '第三章《偷懶時去痾屎》無時限關',
        points: ['∞ 唔趕時間！壓水花上限倍升至 +850', '🏋️ 重量級壓水（單截 ≥48g）額外 +150', '💎 滿分壓水（單次 9.5+ 分）額外 +150'],
        line: '返工偷懶梗係唔趕時間！第三章取消時間分，壓水花上限加碼至 +850，仲有兩項 +150 專屬技巧獎！',
        sub: '從容雕出一條 ≥48g 魚雷即袋雙重 +300！',
      },
      ja: {
        badge: '📖 ストーリー紹介',
        title: '第3章『サボりトイレ』時間無制限',
        points: ['∞ タイムなし！入水上限が +850 に倍増', '🏋️ 重量級入水（48g以上）で追加 +150', '💎 満点入水（9.5+点）で追加 +150'],
        line: '第3章は時間無制限！入水上限が+850に倍増し、重量級(+150)と満点入水(+150)の2大テク賞が狙えます！',
        sub: '焦らず完璧な1本を仕上げよう！',
      },
      en: {
        badge: '📖 Story Spotlight',
        title: 'Ch. 3: Untimed "Slacking Off" Stages',
        points: ['∞ No timer! Rip Entry cap doubles to +850', '🏋️ Heavyweight Rip (≥48g) = +150 extra', '💎 Perfect Rip (9.5+ score) = +150 extra'],
        line: 'No rush in Chapter 3! The Rip Entry cap doubles to +850 plus two exclusive +150 skill medals for heavy & 9.5+ drops!',
        sub: 'Take your time and sculpt a masterpiece!',
      },
    },
  },
  {
    id: 'mech_cold_seat',
    accent: 'ice',
    icon: '🥶❄️',
    copy: {
      'zh-HK': {
        badge: '❄️ 凍凍廁板',
        title: '凍凍廁板 7 秒解凍＋魚雷秘技',
        points: ['❄️ 微凍 60% · 凍 40% · 超凍 20% 起步', '⏱️ START! 後 7 秒線性解凍返 100%', '🚀 趁開頭窄開合直接雕魚雷尖頭壓水！'],
        line: '撞中凍凍廁板唔使怕！雖然頭 7 秒滑桿結冰受限，但剛好可以借勢雕出尖頭魚雷，反而更容易零水花！',
        sub: '解鎖 4 個專屬凍板稱號，自由配搭亦可自選！',
      },
      ja: {
        badge: '❄️ 冷たい便座',
        title: '7秒で解凍！序盤は魚雷チャンス',
        points: ['❄️ 微冷60%・冷40%・極冷20%スタート', '⏱️ START! 後7秒で100%まで線形解凍', '🚀 狭い開閉を活かして細先端を作ろう！'],
        line: '冷たい便座はSTART!後7秒かけて解凍！序盤の狭い開閉をそのまま魚雷チップ作りに活かせば一石二鳥！',
        sub: '限定称号4種あり！自由組合せでも体験可能',
      },
      en: {
        badge: '❄️ Cold Seat',
        title: '7-Second Thaw = Built-In Torpedo Tip!',
        points: ['❄️ Cool 60% · Cold 40% · Freezing 20% start', '⏱️ Thaws linearly to 100% over 7s after START!', '🚀 Use the narrow start to sculpt a torpedo tip!'],
        line: 'Don\'t fear a freezing seat! The 7-second thaw naturally shapes a narrow torpedo tip at the start for clean Rip Entries!',
        sub: 'Unlock 4 cold-seat titles or try it in Free Mix!',
      },
    },
  },
  {
    id: 'mech_cold_hk_temp',
    accent: 'ice',
    icon: '🌡️🇯🇵',
    copy: {
      'zh-HK': {
        badge: '❄️ 凍凍廁板',
        title: '香港氣溫連動 · 日式 38°C 暖板免疫',
        points: ['🌡️ 香港越凍，每日挑戰越易出凍凍廁板', '🇯🇵 日式智能免治 38°C 暖板永久免疫', '🕳️ 蹲廁／馬拉松乾坑無廁板亦唔會凍'],
        line: '每日挑戰同香港實時天氣連動，氣溫越低越易抽中凍廁板——不過抽中日系 38°C 暖板就暖笠笠免疫！',
        sub: '首頁每日挑戰卡會顯示「🌡️ 香港 XX°C」',
      },
      ja: {
        badge: '❄️ 冷たい便座',
        title: '香港の気温連動＆日本製38°C暖房便座',
        points: ['🌡️ 香港が寒い日ほど毎日チャレンジが冷えやすい', '🇯🇵 日本製ウォシュレットは38°C暖房で完全免疫', '🕳️ 和式・マラソン乾式も便座なしで対象外'],
        line: '毎日チャレンジは香港のリアル気温と連動！寒い日は冷たい便座が出やすいですが、日本製暖房便座はぬくぬく免疫！',
        sub: 'ホーム画面に「🌡️ 香港 XX°C」を表示中',
      },
      en: {
        badge: '❄️ Cold Seat',
        title: 'Live HK Weather + 38°C Warm Seat!',
        points: ['🌡️ Colder Hong Kong days boost cold-seat odds', '🇯🇵 Japanese 38°C heated washlet is immune', '🕳️ Squat & dry-pit toilets have no cold seat'],
        line: 'Daily challenges track live Hong Kong temperatures—colder days mean icier seats, unless you roll the 38°C Japanese washlet!',
        sub: 'Check the "🌡️ HK XX°C" pill on Today\'s Challenge',
      },
    },
  },
  {
    id: 'mech_false_start',
    accent: 'caramel',
    icon: '👖🚦',
    copy: {
      'zh-HK': {
        badge: '⚠️ 避雷提醒',
        title: '浮動起跑條：千祈唔好偷步！',
        points: ['🚦 起跑時間均速浮動於 1.35s–1.55s', '💥 START! 前谷出賴褲 -750 / 塗板 -550', '📉 失去 +500 零水花獎，甚至跌變負分！'],
        line: '溫馨提醒：起跑條會均速浮動去到終點先彈 START!，心急偷步會賴褲重罰仲會變負分——不過可以解負分稱號！',
        sub: '睇實終點線，一閃 START! 先出手',
      },
      ja: {
        badge: '⚠️ 注意ポイント',
        title: '変動スタート：フライング厳禁！',
        points: ['🚦 スタート時間は1.35〜1.55秒で変動', '💥 START! 前に出すと -750 / -550 大減点', '📉 零しぶき+500消滅＆マイナス点も！'],
        line: 'スタートバーは1.35〜1.55秒で変動します！START! 前のフライングはマイナス点になる大減点なので要注意！',
        sub: 'ゴールラインを見てSTART!の瞬間に発進',
      },
      en: {
        badge: '⚠️ Watch Out',
        title: 'Variable Start: Don\'t False Start!',
        points: ['🚦 Start bar runs steadily for 1.35s–1.55s', '💥 Pushing early costs -750 pants / -550 seat', '📉 Voids +500 bonus & can go negative!'],
        line: 'Watch the start bar! Pushing before START! triggers heavy false-start stains, voids +500, and can drop your score negative!',
        sub: 'Wait for START!—unless you want the negative-score title!',
      },
    },
  },
  {
    id: 'mech_story_lb',
    accent: 'gold',
    icon: '🏆📊',
    copy: {
      'zh-HK': {
        badge: '🏆 排行榜情報',
        title: '故事模式每章都有 Top 10 排行榜！',
        points: ['📖 第一、二、三章各自獨立總分排名', '🔍 撳排行榜入面嘅玩家可展開睇明細', '🚀 過關、開機或同步時自動幫你上榜'],
        line: '除咗每日排行榜，故事模式每一章都有獨立 Top 10！撳每位玩家名仲可以展開睇佢哋每一關點拎高分！',
        sub: '去「📖 故事模式」撳「🏆 本章 Top 10」即睇',
      },
      ja: {
        badge: '🏆 ランキング情報',
        title: 'ストーリー各章トップ10ランキング！',
        points: ['📖 第1・2・3章それぞれの合計点で競争', '🔍 プレイヤー名をタップで詳細内訳を展開', '🚀 クリアや起動時に自動でスコア反映'],
        line: '毎日ランキングだけでなく、ストーリー各章にもトップ10が登場！各プレイヤーをタップすると詳細スコアも見られます！',
        sub: '「📖 ストーリー」の各章カードからすぐ確認！',
      },
      en: {
        badge: '🏆 Leaderboard Info',
        title: 'Story Chapter Top 10 Leaderboards!',
        points: ['📖 Separate Top 10 for Chapters 1, 2 & 3', '🔍 Tap any player to expand full breakdown', '🚀 Auto-syncs your cleared chapter totals'],
        line: 'Every Story chapter has its own Top 10 leaderboard! Tap any player on Daily or Chapter boards to inspect their score breakdown!',
        sub: 'Open "📖 Story Mode" and tap "🏆 Top 10"',
      },
    },
  },
  {
    id: 'mech_cloud_save',
    accent: 'mint',
    icon: '☁️🔄',
    copy: {
      'zh-HK': {
        badge: '☁️ 貼心功能',
        title: '雲端儲檔：換機跨網無損自動合併',
        points: ['☁️ 主頁右上撳「☁️儲檔」Email 免密碼登入', '🔄 故事關卡、56 個稱號、高分全部同步', '🛡️ 永遠保留較高分，唔會覆蓋舊紀錄'],
        line: '驚清快取或者換電話冇晒 56 個稱號？撳主頁右上「☁️儲檔」綁定 Email，所有進度同高分都會無損雲端合併！',
        sub: '訪客照常免費玩，隨時想儲先登入',
      },
      ja: {
        badge: '☁️ 便利機能',
        title: 'クラウドセーブで機種変更も安心！',
        points: ['☁️ 右上の「☁️セーブ」からメールで簡単ログイン', '🔄 ストーリー・称号56種・最高点を自動同期', '🛡️ 常に高スコア側を保持する無損失マージ'],
        line: '機種変更やキャッシュ削除が心配な方は右上の「☁️セーブ」へ！称号やハイスコアを自動で無損失同期できます！',
        sub: 'ログインなしでもゲストのまま遊べます',
      },
      en: {
        badge: '☁️ Handy Feature',
        title: 'Cloud Save: Lossless Cross-Device Sync',
        points: ['☁️ Tap "☁️Save" at top-right for passwordless login', '🔄 Syncs Story clears, 56 titles & best scores', '🛡️ Always keeps your highest scores safely'],
        line: 'Want to keep all 56 titles and high scores across devices? Tap "☁️Save" on the home menu for lossless cloud merging!',
        sub: 'Guest play is always free—sign in anytime',
      },
    },
  },
  {
    id: 'mech_reopen_tv',
    accent: 'gold',
    icon: '📺🔁',
    copy: {
      'zh-HK': {
        badge: '📺 電視台情報',
        title: '主頁「開📺」隨時重溫屎屎電視台！',
        points: ['📺 主頁標題下面左邊新增「開📺」掣', '🎬 隨時免重載重溫昨日三甲同第一名重播', '💡 每次重開仲會播多一條新廁所豆知識！'],
        line: '朝早撳太快錯過咗屎屎電視台？隨時撳主頁標題下面嘅「開📺」就可以即刻重溫，重開仲會換新豆知識！',
        sub: '每日都有新數據、新貼士同新豆知識',
      },
      ja: {
        badge: '📺 テレビ局情報',
        title: 'ホームの「📺開く」でいつでも再視聴！',
        points: ['📺 タイトル下の左に「📺開く」ボタン登場', '🎬 昨日のトップ3や1位リプレイを何度でも', '💡 見直すたびに新しいトイレ豆知識CMも！'],
        line: '朝のニュースを見逃しても大丈夫！ホーム画面のタイトル下にある「📺開く」からいつでも再放送が見られます！',
        sub: '毎日新しいデータ＆コツをお届け中！',
      },
      en: {
        badge: '📺 TV Tip',
        title: 'Tap "📺TV" Anytime to Rewatch!',
        points: ['📺 New "📺TV" button right under the title', '🎬 Rewatch podiums & #1 replay without reloading', '💡 Every rewatch serves a fresh Trivia ad!'],
        line: 'Skipped past the morning broadcast? Tap the "📺TV" button under the game title anytime to rewatch with fresh trivia!',
        sub: 'Tune in daily for stats, replays & tips!',
      },
    },
  },
];

// Date-pinned special broadcasts (HKT YYYY-MM-DD -> spotlight id)
export const PINNED_SPOTLIGHTS_BY_DATE = {
  '2026-12-28': 'guide_highscore_bonus',
};

function hktDayNumber(ymd) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || ''));
  if (!m) return 0;
  return Math.floor(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86400000);
}

/**
 * Picks today's spotlight deterministically for the given HKT date (YYYY-MM-DD).
 * Supports pinned special-announcement dates (e.g., 2026-12-28) and a non-repeating
 * daily rotation across the full catalog.
 */
export function pickDailySpotlight(todayYmd, forcedId = null) {
  if (forcedId) {
    const exact = SPOTLIGHT_CATALOG.find((item) => item.id === forcedId);
    if (exact) return exact;
  }
  const pinnedId = PINNED_SPOTLIGHTS_BY_DATE[todayYmd];
  if (pinnedId) {
    const pinned = SPOTLIGHT_CATALOG.find((item) => item.id === pinnedId);
    if (pinned) return pinned;
  }
  const n = SPOTLIGHT_CATALOG.length;
  // Coprime stride (7 is coprime with 18) gives a well-mixed, non-repeating full cycle every 18 days.
  const dayNum = hktDayNumber(todayYmd);
  const idx = ((dayNum * 7 + 5) % n + n) % n;
  return SPOTLIGHT_CATALOG[idx];
}
