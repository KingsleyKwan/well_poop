/**
 * Well Poop (順暢大師) — 廁所豆知識開場頁 (Startup Poop & Toilet Trivia Modal)
 * Shows a fresh, illustrated poop/toilet trivia fact on every game open,
 * with a one-tap Share (illustrated 1080x1080 PNG + trivia text + Well Poop link)
 * and Close button. Supports zh-HK, ja, and en via the shared i18n singleton.
 */
import { getLocale, onLocaleChange } from './i18n.js?v=20261215vs1';

const GAME_URL_BASE = 'https://well-poop.sley.workers.dev/';
const SEEN_STORAGE_KEY = 'well_poop_trivia_seen_v1';

const UI_STRINGS = {
  'zh-HK': {
    badge: '💡 廁所豆知識',
    nextBtn: '🎲 換一條',
    nextTitle: '睇另一條豆知識',
    shareBtn: '📤 分享豆知識',
    closeBtn: '關閉',
    closeAria: '關閉豆知識',
    modalAria: '廁所豆知識',
    artAlt: '廁所豆知識插畫',
    cardBrand: '順暢大師 Well Poop',
    cardSub: '邊睇豆知識 · 邊玩零水花如廁挑戰！',
    cardFooterUrl: 'well-poop.sley.workers.dev',
    cardHeaderTag: '廁所豆知識',
    shareTitle: '順暢大師 Well Poop · 廁所豆知識',
    shareInvite: '順手玩返局《順暢大師 Well Poop》挑戰零水花：',
    sharePrefix: '【廁所豆知識】',
    sharedBoth: '✅ 已開啟分享（圖片＋文字＋遊戲連結）！',
    sharedImgOnly: '✅ 已分享豆知識圖片！',
    sharedImgCopied: '✅ 已分享圖片！（豆知識文字同網址已複製，可直接貼上）',
    copiedText: '✅ 已複製豆知識文字＋遊戲連結！',
    copiedImg: '✅ 已複製豆知識圖片！可以直接貼上分享',
    savedImg: '✅ 已儲存豆知識圖片（PNG）！',
    copyFailed: '未能自動複製，請手動長按複製',
    altIntroFailed: '分享選單未能開啟，你可以用以下方式分享：',
    altIntroDesktop: '呢個瀏覽器未能直接傳圖去其他 App，你可以複製文字或圖片分享：',
    altBtnCopyText: '📋 複製文字＋網址',
    altBtnCopyImg: '🖼️ 複製圖片',
    altBtnShareText: '🔗 分享文字連結',
    altBtnSaveImg: '⬇️ 儲存圖片',
    altHintTouch: '或者長按上面張預覽圖儲存／分享',
    altHintMouse: '亦可以喺上面張預覽圖撳右鍵複製圖片',
    cats: {
      science: { label: '🔬 科學冷知識', bg: '#E0F2FE', fg: '#0369A1', accent: '#0284C7' },
      history: { label: '🏛️ 廁所歷史', bg: '#FEF3C7', fg: '#B45309', accent: '#D97706' },
      animal: { label: '🐾 動物奇觀', bg: '#DCFCE7', fg: '#15803D', accent: '#16A34A' },
      health: { label: '💡 如廁健康', bg: '#FCE7F3', fg: '#BE185D', accent: '#DB2777' },
    },
  },
  ja: {
    badge: '💡 トイレ豆知識',
    nextBtn: '🎲 もう1つ',
    nextTitle: '別の豆知識を見る',
    shareBtn: '📤 豆知識をシェア',
    closeBtn: '閉じる',
    closeAria: '豆知識を閉じる',
    modalAria: 'トイレ豆知識',
    artAlt: 'トイレ豆知識イラスト',
    cardBrand: '快腸マスター Well Poop',
    cardSub: '豆知識を読んで、水しぶきゼロに挑戦！',
    cardFooterUrl: 'well-poop.sley.workers.dev',
    cardHeaderTag: 'トイレ豆知識',
    shareTitle: '快腸マスター Well Poop・トイレ豆知識',
    shareInvite: 'ついでに『快腸マスター Well Poop』で水しぶきゼロに挑戦：',
    sharePrefix: '【トイレ豆知識】',
    sharedBoth: '✅ シェア画面を開きました（画像＋テキスト＋URL）！',
    sharedImgOnly: '✅ 豆知識画像をシェアしました！',
    sharedImgCopied: '✅ 画像をシェアしました！（文章とURLもコピー済み）',
    copiedText: '✅ 豆知識テキストとURLをコピーしました！',
    copiedImg: '✅ 豆知識画像をコピーしました！貼り付けてシェアできます',
    savedImg: '✅ 豆知識画像（PNG）を保存しました！',
    copyFailed: 'コピーに失敗しました。手動でコピーしてください',
    altIntroFailed: 'シェア画面を開けませんでした。下のボタンからシェアできます：',
    altIntroDesktop: 'このブラウザは画像の直接シェア非対応です。下のボタンからどうぞ：',
    altBtnCopyText: '📋 文章＋URLをコピー',
    altBtnCopyImg: '🖼️ 画像をコピー',
    altBtnShareText: '🔗 テキストをシェア',
    altBtnSaveImg: '⬇️ 画像を保存',
    altHintTouch: '上のプレビュー画像を長押しして保存・シェアもできます',
    altHintMouse: '上のプレビュー画像を右クリックしてコピーもできます',
    cats: {
      science: { label: '🔬 科学トリビア', bg: '#E0F2FE', fg: '#0369A1', accent: '#0284C7' },
      history: { label: '🏛️ トイレの歴史', bg: '#FEF3C7', fg: '#B45309', accent: '#D97706' },
      animal: { label: '🐾 どうぶつ雑学', bg: '#DCFCE7', fg: '#15803D', accent: '#16A34A' },
      health: { label: '💡 快腸のコツ', bg: '#FCE7F3', fg: '#BE185D', accent: '#DB2777' },
    },
  },
  en: {
    badge: '💡 Toilet Trivia',
    nextBtn: '🎲 Another',
    nextTitle: 'Show another fact',
    shareBtn: '📤 Share Fact',
    closeBtn: 'Close',
    closeAria: 'Close trivia',
    modalAria: 'Toilet Trivia',
    artAlt: 'Toilet trivia illustration',
    cardBrand: 'Well Poop',
    cardSub: 'Learn a fun fact, then try the zero-splash challenge!',
    cardFooterUrl: 'well-poop.sley.workers.dev',
    cardHeaderTag: 'TOILET TRIVIA',
    shareTitle: 'Well Poop · Toilet Trivia',
    shareInvite: 'Play Well Poop and try the zero-splash toilet challenge:',
    sharePrefix: '[Toilet Trivia] ',
    sharedBoth: '✅ Share sheet opened with image, fact & link!',
    sharedImgOnly: '✅ Trivia card image shared!',
    sharedImgCopied: '✅ Image shared! (Fact text & game URL also copied)',
    copiedText: '✅ Fact text & game URL copied!',
    copiedImg: '✅ Trivia card image copied! Ready to paste',
    savedImg: '✅ Saved trivia card image (PNG)!',
    copyFailed: 'Could not copy automatically. Please copy manually.',
    altIntroFailed: 'Share sheet could not open. Use an option below:',
    altIntroDesktop: 'This browser cannot share image files directly. Share using the buttons below:',
    altBtnCopyText: '📋 Copy Text & Link',
    altBtnCopyImg: '🖼️ Copy Image',
    altBtnShareText: '🔗 Share Text',
    altBtnSaveImg: '⬇️ Save PNG',
    altHintTouch: 'Or long-press the card preview above to save or share.',
    altHintMouse: 'Or right-click the card preview above to copy the image.',
    cats: {
      science: { label: '🔬 Poop Science', bg: '#E0F2FE', fg: '#0369A1', accent: '#0284C7' },
      history: { label: '🏛️ Toilet History', bg: '#FEF3C7', fg: '#B45309', accent: '#D97706' },
      animal: { label: '🐾 Wild Animals', bg: '#DCFCE7', fg: '#15803D', accent: '#16A34A' },
      health: { label: '💡 Gut Health', bg: '#FCE7F3', fg: '#BE185D', accent: '#DB2777' },
    },
  },
};

const TRIVIA_BANK = [
  {
    id: 'wombat_cube',
    num: 1,
    cat: 'animal',
    scene: 'wombat',
    'zh-HK': {
      title: '袋熊痾出嚟嘅屎竟然係「正方體」！？',
      body: '澳洲袋熊每日可以痾近 100 粒骰仔咁方嘅大便！科學家發現佢腸道彈性唔均勻，令糞便被擠壓成方形，仲唔會喺石頭上轆走，方便用來霸地盤。',
    },
    ja: {
      title: 'ウォンバットのうんちは「サイコロ型」！？',
      body: 'オーストラリアのウォンバットは1日に約100個も四角いうんちをします。腸の壁の弾力が場所によって違うため角ばり、岩の上でも転がり落ちず縄張りの目印になります。',
    },
    en: {
      title: 'Wombats actually poop near-perfect cubes!',
      body: 'Australian wombats drop up to 100 cube-shaped poops a day. Varying elasticity along their intestine molds the flat sides—keeping them from rolling off rocks when marking territory.',
    },
  },
  {
    id: 'coriolis_myth',
    num: 2,
    cat: 'science',
    scene: 'vortex',
    'zh-HK': {
      title: '南北半球沖廁旋渦方向其實唔關地球自轉事！',
      body: '好多人以為北半球逆時針、南半球順時針，但科氏力對細細個馬桶根本微乎其微！真正決定水流轉邊邊嘅，其實係馬桶邊緣啲出水口角度設計。',
    },
    ja: {
      title: 'トイレの渦の向きは北半球・南半球で関係ない！',
      body: '地球の自転（コリオリの力）で逆回転するというのは有名な都市伝説。便器ほどの小さな水流にはほとんど影響せず、実際はフチの噴射口の角度で決まります。',
    },
    en: {
      title: 'Toilet swirls do NOT reverse in the Southern Hemisphere!',
      body: 'The Coriolis effect is way too weak to steer water in a small toilet bowl. The real boss of flush direction is simply the angle of the water jets under the rim.',
    },
  },
  {
    id: 'squat_35deg',
    num: 3,
    cat: 'health',
    scene: 'squat',
    'zh-HK': {
      title: '蹲姿 35° 角係人類最順暢嘅如廁姿勢！',
      body: '坐馬桶呈 90° 時，恥骨直腸肌會輕輕扯住直腸；改為蹲姿（或腳底墊張矮凳抬高膝頭）令角度收細至 35°，通道即時拉直，排便自然快又唔使點用力。',
    },
    ja: {
      title: 'いちばん快腸な角度は「35度」の前傾姿勢！',
      body: '普通に90度で座ると筋肉が直腸を軽く折り曲げます。しゃがむ姿勢や足台で膝を高くして35度にすると出口がまっすぐになり、力まずスムーズに出ます。',
    },
    en: {
      title: 'A 35° squat angle is nature’s express lane!',
      body: 'Sitting upright at 90° keeps a muscle lightly kinking the rectum. Squatting—or propping your feet on a small stool to hit 35°—straightens the exit for effortless smoothness.',
    },
  },
  {
    id: 'coffee_reflex',
    num: 4,
    cat: 'health',
    scene: 'coffee',
    'zh-HK': {
      title: '飲完咖啡想痾屎，唔一定係因為咖啡因！',
      body: '原來連無咖啡因（Decaf）咖啡都會令約三成人好快有便意！因為咖啡入面嘅酸性同化合物會觸發「胃結腸反射」，幾分鐘內喚醒大腸加速蠕動。',
    },
    ja: {
      title: 'コーヒーで便意が来るのはカフェインのせいじゃない！？',
      body: '実はデカフェ（カフェインレス）でも約3割の人がすぐトイレに行きたくなります。コーヒーの成分が「胃結腸反射」を刺激し、数分で大腸を動かすからです。',
    },
    en: {
      title: 'Coffee makes you poop—even when it’s decaf!',
      body: 'About 3 in 10 people feel the urge minutes after coffee, with or without caffeine. Compounds in coffee trigger the gastrocolic reflex, telling your colon to get moving fast.',
    },
  },
  {
    id: 'stool_water',
    num: 5,
    cat: 'science',
    scene: 'water_75',
    'zh-HK': {
      title: '健康大便入面，有成 75% 其實都係水！',
      body: '剩低約 25% 固體入面，大約一半係腸道細菌（死同生都有），其餘先係未消化纖維同黏液。所以飲夠水，真係成為順暢大師嘅第一步！',
    },
    ja: {
      title: '健康なうんちの約75%は、実は「水分」！',
      body: '残りの25%の固形成分のうち、半分ほどは腸内細菌、残りが未消化の食物繊維や粘液です。しっかり水分をとることが快腸マスターへの第一歩！',
    },
    en: {
      title: 'Healthy poop is actually about 75% water!',
      body: 'Of the remaining 25% solid matter, roughly half is gut bacteria (dead and alive), plus undigested fiber and mucus. Staying hydrated really is step one to smooth sailing!',
    },
  },
  {
    id: 'lid_plume',
    num: 6,
    cat: 'health',
    scene: 'lid_plume',
    'zh-HK': {
      title: '唔冚蓋沖廁，水霧可以彈到成個人咁高！',
      body: '實驗用雷射光拍到，馬桶沖水嗰一下會噴出肉眼睇唔到嘅氣溶膠水霧，每秒衝上逾 1.5 米高，仲會喺空氣浮幾分鐘。所以收尾步驟記得要閂廁板！',
    },
    ja: {
      title: 'フタを開けたまま流すと、水しぶきが1.5mも舞い上がる！',
      body: 'レーザー実験で、水を流す瞬間に目に見えない飛沫が秒速2m近い勢いで1.5m以上も噴き上がることが判明。流す前はフタを閉めるのが鉄則です！',
    },
    en: {
      title: 'Flushing lid-up blasts an invisible plume 1.5 m high!',
      body: 'Laser-imaging studies show an open flush launches microscopic aerosol droplets over 1.5 meters into the air in seconds. Always close the lid before you flush!',
    },
  },
  {
    id: 'brown_color',
    num: 7,
    cat: 'science',
    scene: 'science_brown',
    'zh-HK': {
      title: '點解大便係啡色？原來關紅血球事！',
      body: '衰老嘅紅血球被肝臟分解成膽紅素，經膽汁流入腸道後再俾腸道細菌轉化成「糞膽素」，就係呢種天然色素將大便染成經典啡色。',
    },
    ja: {
      title: 'うんちが茶色いのは、実は「赤血球」のおかげ！',
      body: '古くなった赤血球が肝臓で分解されて胆汁に入り、さらに腸内細菌が「ステルコビリン」という色素に変えることで、おなじみの茶色になります。',
    },
    en: {
      title: 'Poop is brown because of your old red blood cells!',
      body: 'Your liver recycles worn-out red blood cells into bilirubin in bile. Gut bacteria transform it into stercobilin—the natural pigment behind that classic golden-brown shade.',
    },
  },
  {
    id: 'float_vs_sink',
    num: 8,
    cat: 'science',
    scene: 'float_sink',
    'zh-HK': {
      title: '浮屎定沉屎先係正常？原來係睇氣體含量！',
      body: '大部分健康大便密度高過水會沉底；如果浮喺水面，多數係食咗較多高纖豆類、番薯等產氣食物令屎入面藏住氣泡，唔一定係身體出事。',
    },
    ja: {
      title: '浮くうんちと沈むうんち、違いは「ガス」の量！',
      body: '健康なうんちは水より少し重く沈むのが一般的。浮くときは豆類やイモ類などで腸内ガスが多く含まれているケースがほとんどで、必ずしも異常ではありません。',
    },
    en: {
      title: 'Floaters vs. sinkers: it’s mostly about trapped gas!',
      body: 'Most healthy stools are denser than water and sink. Floaters usually just hold extra harmless gas from high-fiber foods like beans or sweet potatoes—not necessarily a red flag.',
    },
  },
  {
    id: 'corn_skin',
    num: 9,
    cat: 'science',
    scene: 'food_corn',
    'zh-HK': {
      title: '尋晚食嘅粟米點解原粒重現？其實得個殼！',
      body: '人類腸胃缺少分解植物纖維素嘅酵素，所以粟米外層黃色硬皮消化唔到；但入面嘅澱粉同營養其實早已被吸收晒，你見到嘅多數係裝滿其他物質嘅空殼！',
    },
    ja: {
      title: 'トウモロコシがそのまま出るのは「皮だけ」！',
      body: '人間は粒の外側のセルロースを消化できないため皮が残ります。でも中身のデンプンや栄養はしっかり吸収されていて、見えているのは中身が入れ替わった空の殻なんです！',
    },
    en: {
      title: 'Those “whole” corn kernels are actually empty shells!',
      body: 'Humans lack the enzyme to break down corn’s tough cellulose outer skin. Your body digests all the tasty starch inside—what reappears is just the hollow yellow jacket.',
    },
  },
  {
    id: 'enoki_myth',
    num: 10,
    cat: 'science',
    scene: 'food_enoki',
    'zh-HK': {
      title: '金針菇點解叫「See You Tomorrow」？',
      body: '金針菇細胞壁含有豐富真菌多醣（甲殼素），人體胃酸同酵素難以分解。如果冇細嚼慢嚥就吞落肚，佢就會好似原裝正貨咁同你聽日廁所重逢！',
    },
    ja: {
      title: 'えのきが「See You Tomorrow」と呼ばれる理由！',
      body: 'えのきの細胞壁には胃酸でも溶けにくいキチン質がたっぷり。よく噛まずに飲み込むと、ほぼそのままの姿で翌日のトイレで再会することになります！',
    },
    en: {
      title: 'Why are enoki mushrooms called “See You Tomorrow”?',
      body: 'Enoki cell walls are packed with tough fungal chitin that stomach acid barely dents. Swallow them without chewing thoroughly, and they’ll wave hello again tomorrow!',
    },
  },
  {
    id: 'dragonfruit_red',
    num: 11,
    cat: 'health',
    scene: 'food_dragonfruit',
    'zh-HK': {
      title: '食完紅肉火龍果痾「紅屎」唔好嚇親！',
      body: '紅肉火龍果含有大量水溶性「甜菜紅素」，人體吸收率極低，未分解就直接排出，令大便甚至小便呈現驚人桃紅色，通常一兩日就會變返正常。',
    },
    ja: {
      title: '赤いドラゴンフルーツで真っ赤になっても慌てないで！',
      body: '赤肉ドラゴンフルーツに含まれる天然色素「ベタニン」は体にほとんど吸収されず、そのまま排出されます。びっくりするピンク色も1〜2日で元に戻ります。',
    },
    en: {
      title: 'Red dragonfruit can turn your poop neon pink—don’t panic!',
      body: 'Red dragonfruit is loaded with betanin, a vivid natural pigment our gut barely absorbs. It passes straight through for a dramatic—but totally harmless—1–2 day surprise.',
    },
  },
  {
    id: 'bristol_chart',
    num: 12,
    cat: 'health',
    scene: 'bristol',
    'zh-HK': {
      title: '醫學界真係有份「大便 7 級圖鑑」叫布里斯托分類法！',
      body: '1997 年英國布里斯托大學訂立咗 7 級大便形態表：第 1 型係乾硬羊屎粒、第 4 型「光滑香蕉」最理想、第 7 型係全水狀，全球醫生至今仍用來評估腸道健康。',
    },
    ja: {
      title: '医学界には公式の「うんち7段階図鑑」がある！',
      body: '1997年に英国で考案された「ブリストル便性状スケール」は、コロコロの1型から理想のバナナ4型、水状の7型まで分類し、今も世界中の病院で使われています。',
    },
    en: {
      title: 'Doctors use an official 7-type Poop Chart!',
      body: 'Created in 1997, the Bristol Stool Scale ranks poop from Type 1 (hard pellets) to Type 4 (the golden smooth banana) to Type 7 (liquid), and doctors worldwide still use it daily.',
    },
  },
  {
    id: 'space_toilet',
    num: 13,
    cat: 'science',
    scene: 'space',
    'zh-HK': {
      title: '太空人喺國際太空站痾屎係靠「吸塵機」吸走！',
      body: '零重力下大便唔會跌落去，所以太空馬桶座口只有約 10 厘米闊，要用腳扣固定身體，再靠強勁氣流將大便吸進密封袋。NASA 仲特登設過「瞄準練習廁所」訓練太空人！',
    },
    ja: {
      title: '宇宙ステーションのトイレは「掃除機」みたいに吸い込む！',
      body: '無重力では下に落ちないため、足を固定して直径約10cmの穴から強い空気流で吸い込みます。NASAにはカメラ付きの「狙い撃ち練習トイレ」まであるんです！',
    },
    en: {
      title: 'Astronauts poop using a high-tech vacuum toilet!',
      body: 'In zero gravity, nothing drops down—so the ISS toilet straps your feet in and uses strong suction through a ~10 cm opening. NASA even built a camera-guided “aim trainer” for astronauts!',
    },
  },
  {
    id: 'roman_sponge',
    num: 14,
    cat: 'history',
    scene: 'roman',
    'zh-HK': {
      title: '古羅馬公廁冇廁紙，大家共用一支「海綿棍」！？',
      body: '古羅馬人去公廁會用綁住天然海綿嘅木棍（Xylospongium）清潔，用完就浸喺溝咗醋同鹽水嘅水渠入面等下一個人用——睇完係咪覺得現代廁紙好幸福？',
    },
    ja: {
      title: '古代ローマの公衆トイレは「スポンジ棒」をみんなで共用！？',
      body: 'トイレットペーパーがなかった古代ローマでは、木の棒に海綿をつけた道具を塩水や酢に浸して使い回していました。現代の柔らかい紙に感謝したくなりますね！',
    },
    en: {
      title: 'Ancient Roman public toilets shared a “sponge on a stick”!',
      body: 'Long before toilet paper, Roman bathhouse toilets had a communal sea-sponge stick (xylospongium) rinsed in a trough of vinegar or salt water. Suddenly 3-ply paper feels like luxury!',
    },
  },
  {
    id: 'toilet_paper_patent',
    num: 15,
    cat: 'history',
    scene: 'tp_patent',
    'zh-HK': {
      title: '卷裝廁紙專利圖一早畫明：紙頭應該「向外」！',
      body: '世紀爭論其實早有官方答案！1891 年發明家 Seth Wheeler 申請帶虛線卷裝廁紙專利時，原始專利圖清清楚楚畫咗紙頭喺出面（Over）嗰邊。',
    },
    ja: {
      title: 'トイレットペーパーの向き、1891年の特許図で「手前」と判明！',
      body: '紙の端が前か後ろかという永遠の論争。実は1891年にミシン目入りロールの特許を出願したセス・ウィーラーの図面には、はっきり「手前（外側）」に描かれています！',
    },
    en: {
      title: 'The 1891 toilet paper patent settles it: OVER, not under!',
      body: 'The eternal bathroom debate has an official answer: Seth Wheeler’s original 1891 patent drawing for perforated toilet paper clearly shows the sheet hanging OVER the front.',
    },
  },
  {
    id: 's_trap_invention',
    num: 16,
    cat: 'history',
    scene: 's_trap',
    'zh-HK': {
      title: '馬桶條「S 形存水彎」係 1775 年嘅防臭神發明！',
      body: '蘇格蘭鐘錶匠 Alexander Cumming 喺 1775 年發明 S 形彎管，利用彎位永遠留住一灘水做「水封」，完美隔絕渠內沼氣同臭味倒灌入屋，至今用足 250 年！',
    },
    ja: {
      title: '便器の「S字トラップ」は1775年生まれの防臭マジック！',
      body: 'スコットランドの時計職人アレクサンダー・カミングが1775年に考案。曲がった管に常に水を溜めてフタにすることで、下水の悪臭やガスを250年間ブロックし続けています！',
    },
    en: {
      title: 'The toilet’s S-trap has blocked sewer gas since 1775!',
      body: 'Scottish watchmaker Alexander Cumming patented the S-bend pipe in 1775. That small pool of water trapped inside acts as an invisible plug keeping foul sewer gases out of homes for 250 years!',
    },
  },
  {
    id: 'airplane_vacuum',
    num: 17,
    cat: 'science',
    scene: 'airplane',
    'zh-HK': {
      title: '飛機馬桶唔係用水沖，而係靠「高壓真空」抽走！',
      body: '飛機唔可以載太多水，所以每次沖廁其實只噴少少防黏液，再靠機艙內外氣壓差以時速逾 200 公里真空吸力瞬間抽入儲污箱——亦絕唔會喺高空直接排落街！',
    },
    ja: {
      title: '飛行機のトイレは水じゃなく「時速200km超の真空吸引」！',
      body: '機体を軽くするため水はほんの少しだけ。機内外の気圧差を使った強力なバキュームで一気にタンクへ吸い込みます。もちろん空の上から捨てることは絶対にありません！',
    },
    en: {
      title: 'Airplane toilets suck waste away at over 200 km/h!',
      body: 'To save water weight, aircraft toilets spray just a mist and use cabin pressure difference to vacuum everything into a sealed holding tank—and no, it is NEVER dumped mid-flight!',
    },
  },
  {
    id: 'phone_toilet_time',
    num: 18,
    cat: 'health',
    scene: 'phone_time',
    'zh-HK': {
      title: '拎手機入廁所，平均會令你坐多 3 倍時間！',
      body: '醫生建議每次如廁最好控制喺 5 分鐘內；一邊碌手機一邊坐太耐，會令盆底同肛門靜脈長期受壓，大大增加生痔瘡風險——玩完《順暢大師》記得快手起身！',
    },
    ja: {
      title: 'スマホ持ち込みでトイレ滞在時間は平均3倍に！',
      body: '医師がすすめる理想のトイレ時間は5分以内。スマホを見ながら長く座り続けると血管に負担がかかり痔の原因に。ゲームが終わったらサッと立ち上がろう！',
    },
    en: {
      title: 'Bringing your phone triples your time on the toilet!',
      body: 'Doctors recommend wrapping up within 5 minutes. Scrolling too long puts steady pressure on pelvic veins and raises hemorrhoid risk—so finish your Well Poop run and stand up!',
    },
  },
  {
    id: 'golden_rule_3',
    num: 19,
    cat: 'health',
    scene: 'clock_33',
    'zh-HK': {
      title: '「一日三次」定「三日一次」？其實兩個都正常！',
      body: '腸胃科有個「三三法則」：由一日排便 3 次到每 3 日排便 1 次，只要排便輕鬆、唔硬唔爛、冇痛楚，都屬於正常節奏，唔一定要強迫自己日日定時定候。',
    },
    ja: {
      title: '「1日3回」も「3日に1回」も、どっちも正常！？',
      body: '消化器科では「1日3回〜3日に1回」が正常なペースの目安。毎日出なくても、硬すぎず痛みなくスッキリ出せていれば自分の快腸リズムでOKです。',
    },
    en: {
      title: 'Three times a day or once every three days? Both are normal!',
      body: 'Gastroenterologists call it the “3-and-3 rule”: anywhere from 3 times a day to once every 3 days is healthy, as long as it’s comfortable and effortless.',
    },
  },
  {
    id: 'viking_poop',
    num: 20,
    cat: 'history',
    scene: 'viking',
    'zh-HK': {
      title: '博物館珍藏住一條 1,100 年前嘅 20 厘米維京大便化石！',
      body: '英國約克維京中心展出嘅「勞埃德銀行糞化石」長約 20 厘米、闊 5 厘米，係考古史上最大條人類大便化石之一，連 2003 年唔小心跌斷咗都要搵專家細心修復！',
    },
    ja: {
      title: '博物館に展示される1,100年前の「長さ20cmバイキングうんち化石」！',
      body: '英国ヨークの博物館にある「ロイズバンク糞石」は長さ約20cm・幅5cmという史上最大級の人類うんち化石。2003年にうっかり3つに割れた時は専門家が丁寧に修復しました！',
    },
    en: {
      title: 'A UK museum displays a 20 cm, 1,100-year-old Viking poop!',
      body: 'The Lloyds Bank Coprolite in York is one of the largest fossilized human poops ever found (20 cm long, 5 cm wide). When dropped into three pieces in 2003, conservators lovingly glued it back!',
    },
  },
  {
    id: 'parrotfish_sand',
    num: 21,
    cat: 'animal',
    scene: 'parrotfish',
    'zh-HK': {
      title: '熱帶靚靚白沙灘，好多竟然係魚痾出嚟嘅屎！？',
      body: '鸚哥魚成日咬珊瑚礁食上面嘅藻類，咬碎嘅珊瑚骨骼消化唔到，就會變成雪白幼沙排出。一條大鸚哥魚一年可以「生產」超過 300 公斤白沙！',
    },
    ja: {
      title: '南国の白い砂浜、実は「魚のうんち」でできている！？',
      body: 'ブダイ（インコ魚）はサンゴをかじって藻を食べ、消化できないサンゴの骨格を真っ白な砂として排出します。大きな個体だと1年で300kg以上もの白砂を作ることも！',
    },
    en: {
      title: 'Dreamy tropical white-sand beaches are often… fish poop!',
      body: 'Parrotfish crunch on coral reefs to eat algae, grinding the calcium skeleton into fine white sand that passes right out. One large parrotfish can poop over 300 kg of beach sand a year!',
    },
  },
  {
    id: 'sloth_weekly',
    num: 22,
    cat: 'animal',
    scene: 'sloth',
    'zh-HK': {
      title: '樹懶一個星期先爬落樹痾一次屎，仲會一次減重三成！',
      body: '樹懶新陳代謝極慢，每星期先冒住俾天敵襲擊嘅風險落地面挖窿排便一次；單次排便量可以高達佢體重 30%，簡直係動物界極限大爆發！',
    },
    ja: {
      title: 'ナマケモノは週1回だけ木から降りて「体重の30%」を放出！',
      body: '代謝が超スローなナマケモノは、週に1回だけ天敵のリスクを冒して地上で用を足します。その量はなんと体重の最大3割にもなる大解放です！',
    },
    en: {
      title: 'Sloths poop once a week—and lose up to 30% of their body weight!',
      body: 'With an ultra-slow metabolism, a sloth climbs down to the forest floor just once a week to dig a little hole and drop a monumental load weighing nearly a third of its own body.',
    },
  },
  {
    id: 'japan_washlet',
    num: 23,
    cat: 'history',
    scene: 'washlet',
    'zh-HK': {
      title: '日式免治馬桶最初其實係為醫院病人而設計！',
      body: '1960 年代日本由美國引入醫療用坐浴馬桶座，TOTO 經過十幾年改良水溫同噴嘴角度，喺 1980 年推出家用「Washlet」，令溫水洗屁股文化紅遍全球。',
    },
    ja: {
      title: '温水洗浄便座はもともと「病院の患者さん用」だった！',
      body: '1960年代にアメリカから医療用として輸入されたのが始まり。日本のメーカーが水温やノズル角度を徹底研究し、1980年に家庭用「ウォシュレット」が誕生しました。',
    },
    en: {
      title: 'Japanese washlet bidets actually started as hospital gear!',
      body: 'First imported to Japan from the US in the 1960s for hospital patients, engineers spent over a decade perfecting warm-water nozzle angles before launching the home Washlet in 1980.',
    },
  },
  {
    id: 'world_toilet_day',
    num: 24,
    cat: 'history',
    scene: 'world_day',
    'zh-HK': {
      title: '聯合國真係定咗每年 11 月 19 日做「世界廁所日」！',
      body: '2013 年起聯合國將 11 月 19 日定為 World Toilet Day，提醒大家全球至今仍有超過 30 億人缺乏安全衛生廁所——能夠舒舒服服零水花，其實好值得珍惜！',
    },
    ja: {
      title: '国連が定めた「世界トイレの日」は毎年11月19日！',
      body: '2013年に国連が公式制定したWorld Toilet Day。世界には今も安全なトイレを使えない人が30億人以上います。快適に水しぶきゼロを楽しめる毎日、実はとても貴重です！',
    },
    en: {
      title: 'November 19 is officially UN World Toilet Day!',
      body: 'Established by the United Nations in 2013, World Toilet Day highlights that over 3 billion people still lack safe sanitation—a reminder to appreciate a clean, splash-free throne!',
    },
  },
];

// ---- Helpers ----

function locKey() {
  const l = getLocale();
  return UI_STRINGS[l] ? l : 'zh-HK';
}

function ui() {
  return UI_STRINGS[locKey()];
}

function getGameShareUrl() {
  const loc = locKey();
  if (loc === 'zh-HK') return GAME_URL_BASE;
  return `${GAME_URL_BASE}?lang=${encodeURIComponent(loc)}`;
}

function isBlockedAutoOpenContext() {
  try {
    const path = String(window.location.pathname || '');
    const search = String(window.location.search || '');
    const hash = String(window.location.hash || '');
    // Skip on Cloudflare Worker shared challenge/card pages
    if (/\/(?:c|p)\/[A-Za-z0-9_-]+/.test(path)) return true;
    if (window.__WELL_POOP_SHARE__) return true;
    const params = new URLSearchParams(search);
    // Skip on legacy friend challenge links (?s=...&t=...)
    if (params.get('s') && params.get('t')) return true;
    // Skip on OAuth / Magic Link auth callbacks so login flow isn't interrupted
    if (params.get('code') || params.get('error_description')) return true;
    if (/(?:access_token|refresh_token|type=magiclink|type=recovery)=/i.test(hash)) return true;
  } catch (_) {}
  return false;
}

function loadSeenIds() {
  try {
    const raw = localStorage.getItem(SEEN_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function saveSeenIds(ids) {
  try {
    localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(ids.slice(-TRIVIA_BANK.length)));
  } catch (_) {}
}

function pickNextTrivia(excludeId = null) {
  let seen = loadSeenIds();
  let pool = TRIVIA_BANK.filter((item) => !seen.includes(item.id) && item.id !== excludeId);
  if (!pool.length) {
    // Completed a full cycle — reset history while avoiding immediate repeat
    seen = excludeId ? [excludeId] : [];
    pool = TRIVIA_BANK.filter((item) => item.id !== excludeId);
  }
  const picked = pool[Math.floor(Math.random() * pool.length)] || TRIVIA_BANK[0];
  seen.push(picked.id);
  saveSeenIds(seen);
  return picked;
}

// ---- Mascot Icon Preload ----
let mascotImg = null;
let mascotReady = false;
function preloadMascot(onReady) {
  if (mascotImg) return;
  try {
    mascotImg = new Image();
    mascotImg.decoding = 'async';
    mascotImg.onload = () => {
      mascotReady = true;
      if (typeof onReady === 'function') onReady();
    };
    mascotImg.onerror = () => { mascotReady = false; };
    mascotImg.src = './assets/icon-192.png';
  } catch (_) {}
}

// ---- Canvas Drawing Helpers ----

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawCutePoop(ctx, cx, cy, size, opts = {}) {
  const color = opts.color || '#8B5A2B';
  const hi = opts.highlight || '#B67C46';
  const stroke = opts.stroke || '#4A2C11';
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Bottom tier
  ctx.fillStyle = color;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(2.2, size * 0.055);
  ctx.beginPath();
  ctx.ellipse(0, size * 0.28, size * 0.52, size * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Middle tier
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.4, size * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Top swirl
  ctx.beginPath();
  ctx.moveTo(-size * 0.22, -size * 0.14);
  ctx.quadraticCurveTo(-size * 0.08, -size * 0.56, size * 0.1, -size * 0.42);
  ctx.quadraticCurveTo(size * 0.26, -size * 0.28, size * 0.22, -size * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gloss highlight
  ctx.fillStyle = hi;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.ellipse(-size * 0.14, -size * 0.02, size * 0.08, size * 0.04, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Cute eyes & smile
  if (!opts.noFace) {
    ctx.fillStyle = '#291708';
    ctx.beginPath();
    ctx.arc(-size * 0.13, size * 0.06, size * 0.055, 0, Math.PI * 2);
    ctx.arc(size * 0.13, size * 0.06, size * 0.055, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-size * 0.145, size * 0.042, size * 0.02, 0, Math.PI * 2);
    ctx.arc(size * 0.115, size * 0.042, size * 0.02, 0, Math.PI * 2);
    ctx.fill();
    // Rosy cheeks
    ctx.fillStyle = 'rgba(244, 114, 182, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-size * 0.24, size * 0.13, size * 0.065, size * 0.038, 0, 0, Math.PI * 2);
    ctx.ellipse(size * 0.24, size * 0.13, size * 0.065, size * 0.038, 0, 0, Math.PI * 2);
    ctx.fill();
    // Smile
    ctx.strokeStyle = '#291708';
    ctx.lineWidth = Math.max(2, size * 0.045);
    ctx.beginPath();
    ctx.arc(0, size * 0.11, size * 0.1, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMiniToilet(ctx, cx, cy, s, opts = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#57534E';
  ctx.lineWidth = Math.max(2, s * 0.045);
  ctx.lineJoin = 'round';
  // Tank
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, -s * 0.48, -s * 0.55, s * 0.3, s * 0.62, s * 0.06);
  ctx.fill();
  ctx.stroke();
  // Tank lid
  roundRectPath(ctx, -s * 0.52, -s * 0.6, s * 0.38, s * 0.09, s * 0.04);
  ctx.fill();
  ctx.stroke();
  // Bowl pedestal
  ctx.beginPath();
  ctx.moveTo(-s * 0.22, s * 0.05);
  ctx.lineTo(s * 0.42, s * 0.05);
  ctx.quadraticCurveTo(s * 0.38, s * 0.38, s * 0.16, s * 0.42);
  ctx.lineTo(s * 0.24, s * 0.62);
  ctx.lineTo(-s * 0.28, s * 0.62);
  ctx.lineTo(-s * 0.22, s * 0.36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Rim
  ctx.fillStyle = opts.seatColor || '#F5F5F4';
  roundRectPath(ctx, -s * 0.24, -s * 0.03, s * 0.7, s * 0.1, s * 0.05);
  ctx.fill();
  ctx.stroke();
  // Open lid (optional)
  if (opts.lidOpen !== false) {
    ctx.fillStyle = '#FFFDF9';
    roundRectPath(ctx, -s * 0.19, -s * 0.48, s * 0.1, s * 0.46, s * 0.04);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawSparkle(ctx, x, y, r, color = '#FBBF24') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
  ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
  ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
  ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
  ctx.fill();
  ctx.restore();
}

function drawCubePoop(ctx, cx, cy, sz) {
  ctx.save();
  ctx.translate(cx, cy);
  const dx = sz * 0.34;
  const dy = sz * 0.2;
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(2, sz * 0.07);
  ctx.strokeStyle = '#4A2C11';
  // Top face
  ctx.fillStyle = '#A66D3B';
  ctx.beginPath();
  ctx.moveTo(0, -sz * 0.5);
  ctx.lineTo(dx + sz * 0.28, -sz * 0.5 + dy);
  ctx.lineTo(sz * 0.28 - dx, -sz * 0.5 + dy * 2);
  ctx.lineTo(-sz * 0.34, -sz * 0.5 + dy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Left face
  ctx.fillStyle = '#7C4A1F';
  ctx.beginPath();
  ctx.moveTo(-sz * 0.34, -sz * 0.5 + dy);
  ctx.lineTo(sz * 0.28 - dx, -sz * 0.5 + dy * 2);
  ctx.lineTo(sz * 0.28 - dx, sz * 0.4);
  ctx.lineTo(-sz * 0.34, sz * 0.4 - dy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Right face
  ctx.fillStyle = '#925B2A';
  ctx.beginPath();
  ctx.moveTo(sz * 0.28 - dx, -sz * 0.5 + dy * 2);
  ctx.lineTo(dx + sz * 0.28, -sz * 0.5 + dy);
  ctx.lineTo(dx + sz * 0.28, sz * 0.4 - dy);
  ctx.lineTo(sz * 0.28 - dx, sz * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws the custom editorial illustration for each trivia topic into rect (x, y, w, h).
 */
function drawTriviaScene(ctx, x, y, w, h, item) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, Math.round(h * 0.07));
  ctx.clip();

  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const sc = item.scene;

  // Soft themed background gradient
  const palMap = {
    wombat: ['#FEF3C7', '#D9F99D'],
    vortex: ['#E0F2FE', '#BAE6FD'],
    squat: ['#ECFDF5', '#D1FAE5'],
    coffee: ['#FEF3C7', '#FDE68A'],
    water_75: ['#E0F2FE', '#CCFBF1'],
    lid_plume: ['#FFF1F2', '#FFE4E6'],
    science_brown: ['#FEF3C7', '#FFEDD5'],
    float_sink: ['#E0F2FE', '#DBEAFE'],
    food_corn: ['#FEF9C3', '#FDE68A'],
    food_enoki: ['#FEF3C7', '#ECFCCB'],
    food_dragonfruit: ['#FCE7F3', '#FBCFE8'],
    bristol: ['#FFFBEB', '#FEF3C7'],
    space: ['#0F172A', '#1E3A8A'],
    roman: ['#FEF3C7', '#E7E5E4'],
    tp_patent: ['#1E3A8A', '#1D4ED8'],
    s_trap: ['#F0F9FF', '#E0F2FE'],
    airplane: ['#DBEAFE', '#BAE6FD'],
    phone_time: ['#FEF2F2', '#FEE2E2'],
    clock_33: ['#ECFDF5', '#FEF9C3'],
    viking: ['#292524', '#44403C'],
    parrotfish: ['#CFFAFE', '#A5F3FC'],
    sloth: ['#DCFCE7', '#BBF7D0'],
    washlet: ['#FDF2F8', '#E0F2FE'],
    world_day: ['#DBEAFE', '#DCFCE7'],
  };
  const [bg1, bg2] = palMap[sc] || ['#FEF3C7', '#FFEDD5'];
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, bg1);
  grad.addColorStop(1, bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Subtle decorative background circles
  ctx.fillStyle = sc === 'space' || sc === 'viking' || sc === 'tp_patent'
    ? 'rgba(255,255,255,0.06)'
    : 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.arc(x + w * 0.14, y + h * 0.22, h * 0.24, 0, Math.PI * 2);
  ctx.arc(x + w * 0.86, y + h * 0.78, h * 0.28, 0, Math.PI * 2);
  ctx.fill();

  const u = Math.min(w, h); // base unit

  switch (sc) {
    case 'wombat': {
      // Grassy hill & rock
      ctx.fillStyle = '#86EFAC';
      ctx.beginPath();
      ctx.ellipse(cx, y + h * 1.02, w * 0.65, h * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#A8A29E';
      ctx.strokeStyle = '#57534E';
      ctx.lineWidth = u * 0.015;
      roundRectPath(ctx, cx + u * 0.08, cy + u * 0.16, u * 0.62, u * 0.24, u * 0.08);
      ctx.fill();
      ctx.stroke();
      // Cute wombat on left
      const wx = cx - u * 0.42;
      const wy = cy + u * 0.08;
      ctx.fillStyle = '#92735B';
      ctx.strokeStyle = '#443326';
      ctx.lineWidth = u * 0.018;
      ctx.beginPath();
      ctx.ellipse(wx, wy, u * 0.3, u * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Wombat head & ears
      ctx.beginPath();
      ctx.arc(wx - u * 0.16, wy - u * 0.16, u * 0.075, 0, Math.PI * 2);
      ctx.arc(wx - u * 0.01, wy - u * 0.18, u * 0.075, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(wx - u * 0.12, wy - u * 0.05, u * 0.19, u * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Nose & eyes
      ctx.fillStyle = '#291D14';
      ctx.beginPath();
      ctx.ellipse(wx - u * 0.22, wy - u * 0.02, u * 0.05, u * 0.036, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(wx - u * 0.15, wy - u * 0.09, u * 0.022, 0, Math.PI * 2);
      ctx.fill();
      // Stacked cube poops on rock
      drawCubePoop(ctx, cx + u * 0.25, cy + u * 0.06, u * 0.2);
      drawCubePoop(ctx, cx + u * 0.48, cy + u * 0.06, u * 0.2);
      drawCubePoop(ctx, cx + u * 0.36, cy - u * 0.14, u * 0.2);
      drawSparkle(ctx, cx + u * 0.62, cy - u * 0.22, u * 0.06, '#F59E0B');
      break;
    }

    case 'vortex': {
      // Top-down porcelain bowl
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = u * 0.02;
      ctx.beginPath();
      ctx.ellipse(cx, cy, u * 0.44, u * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.ellipse(cx, cy, u * 0.33, u * 0.27, 0, 0, Math.PI * 2);
      ctx.fill();
      // Swirl arcs
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = u * 0.026;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const a0 = i * (Math.PI * 2 / 3);
        ctx.beginPath();
        ctx.arc(cx, cy, u * 0.19, a0, a0 + 1.15);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, u * 0.1, a0 + 0.6, a0 + 1.5);
        ctx.stroke();
      }
      // Small globe on left with cross
      const gx = cx - u * 0.62;
      const gy = cy - u * 0.05;
      ctx.fillStyle = '#60A5FA';
      ctx.strokeStyle = '#1E40AF';
      ctx.lineWidth = u * 0.016;
      ctx.beginPath();
      ctx.arc(gx, gy, u * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.ellipse(gx - u * 0.04, gy - u * 0.04, u * 0.07, u * 0.05, 0.3, 0, Math.PI * 2);
      ctx.ellipse(gx + u * 0.05, gy + u * 0.05, u * 0.06, u * 0.05, -0.4, 0, Math.PI * 2);
      ctx.fill();
      // Rim jet arrow on right
      ctx.fillStyle = '#0284C7';
      ctx.font = `900 ${Math.round(u * 0.12)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('JET ↻', cx + u * 0.64, cy + u * 0.04);
      break;
    }

    case 'squat': {
      // Left box: 90° vs Right box: 35°
      const drawBadge = (bx, angleText, good) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = good ? '#16A34A' : '#EF4444';
        ctx.lineWidth = u * 0.02;
        roundRectPath(ctx, bx - u * 0.34, cy - u * 0.34, u * 0.68, u * 0.68, u * 0.09);
        ctx.fill();
        ctx.stroke();
        // Stick figure posture
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = u * 0.036;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        // Head
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.arc(bx - u * 0.08 + (good ? u * 0.06 : 0), cy - u * 0.18, u * 0.065, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        if (good) {
          // Leaning forward 35° with raised knees
          ctx.moveTo(bx - u * 0.02, cy - u * 0.11);
          ctx.lineTo(bx - u * 0.1, cy + u * 0.08);
          ctx.lineTo(bx + u * 0.08, cy - u * 0.02);
          ctx.lineTo(bx + u * 0.14, cy + u * 0.17);
        } else {
          // Upright 90°
          ctx.moveTo(bx - u * 0.08, cy - u * 0.1);
          ctx.lineTo(bx - u * 0.08, cy + u * 0.08);
          ctx.lineTo(bx + u * 0.1, cy + u * 0.08);
          ctx.lineTo(bx + u * 0.1, cy + u * 0.24);
        }
        ctx.stroke();
        if (good) {
          // Foot stool
          ctx.fillStyle = '#F59E0B';
          roundRectPath(ctx, bx + u * 0.06, cy + u * 0.17, u * 0.18, u * 0.08, u * 0.02);
          ctx.fill();
        }
        ctx.fillStyle = good ? '#15803D' : '#DC2626';
        ctx.font = `900 ${Math.round(u * 0.125)}px "Noto Sans TC", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(angleText, bx, cy + u * 0.31);
      };
      drawBadge(cx - u * 0.42, '90° ✕', false);
      drawBadge(cx + u * 0.42, '35° ✓', true);
      // Center arrow
      ctx.fillStyle = '#059669';
      ctx.font = `900 ${Math.round(u * 0.16)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('→', cx, cy + u * 0.04);
      break;
    }

    case 'coffee': {
      // Coffee mug
      const mx = cx - u * 0.34;
      const my = cy + u * 0.06;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = u * 0.022;
      // Handle
      ctx.beginPath();
      ctx.arc(mx + u * 0.2, my, u * 0.11, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      // Cup body
      roundRectPath(ctx, mx - u * 0.22, my - u * 0.18, u * 0.44, u * 0.38, u * 0.08);
      ctx.fill();
      ctx.stroke();
      // Coffee top
      ctx.fillStyle = '#78350F';
      ctx.beginPath();
      ctx.ellipse(mx, my - u * 0.14, u * 0.19, u * 0.055, 0, 0, Math.PI * 2);
      ctx.fill();
      // Steam waves
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = u * 0.018;
      ctx.lineCap = 'round';
      for (const ox of [-0.09, 0, 0.09]) {
        ctx.beginPath();
        ctx.moveTo(mx + u * ox, my - u * 0.24);
        ctx.quadraticCurveTo(mx + u * (ox - 0.04), my - u * 0.33, mx + u * ox, my - u * 0.4);
        ctx.stroke();
      }
      // Lightning arrow -> happy poop
      ctx.fillStyle = '#EA580C';
      ctx.font = `900 ${Math.round(u * 0.17)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('⚡', cx + u * 0.09, cy + u * 0.06);
      drawCutePoop(ctx, cx + u * 0.44, cy + u * 0.04, u * 0.48);
      break;
    }

    case 'water_75': {
      // Big water droplet (75%) + poop (25%)
      const r = u * 0.33;
      // Pie chart circle
      ctx.save();
      ctx.translate(cx - u * 0.3, cy);
      // 75% water slice
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = u * 0.018;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, -Math.PI / 2, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 25% brown slice
      ctx.fillStyle = '#925B2A';
      ctx.strokeStyle = '#4A2C11';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, Math.PI, Math.PI * 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 75% label
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(u * 0.14)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('75%', u * 0.07, u * 0.12);
      ctx.restore();

      // Right side water drop + cute poop
      ctx.fillStyle = '#0284C7';
      ctx.font = `900 ${Math.round(u * 0.13)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('💧 H₂O', cx + u * 0.38, cy - u * 0.18);
      drawCutePoop(ctx, cx + u * 0.38, cy + u * 0.12, u * 0.42);
      break;
    }

    case 'lid_plume': {
      drawMiniToilet(ctx, cx - u * 0.16, cy + u * 0.14, u * 0.56);
      // Aerosol spray dots shooting up
      const sprayColors = ['#38BDF8', '#FB7185', '#F43F5E', '#7DD3FC'];
      for (let i = 0; i < 24; i++) {
        const ang = -Math.PI * 0.5 + (Math.sin(i * 2.1) * 0.42);
        const dist = u * (0.12 + ((i * 37) % 100) / 100 * 0.44);
        const px = cx - u * 0.08 + Math.cos(ang) * dist;
        const py = cy + u * 0.06 + Math.sin(ang) * dist;
        ctx.fillStyle = sprayColors[i % sprayColors.length];
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.arc(px, py, u * (0.016 + (i % 3) * 0.008), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Height gauge 1.5m!
      const gx = cx + u * 0.46;
      ctx.strokeStyle = '#E11D48';
      ctx.lineWidth = u * 0.022;
      ctx.beginPath();
      ctx.moveTo(gx, cy - u * 0.34);
      ctx.lineTo(gx, cy + u * 0.36);
      ctx.moveTo(gx - u * 0.06, cy - u * 0.34);
      ctx.lineTo(gx + u * 0.06, cy - u * 0.34);
      ctx.moveTo(gx - u * 0.06, cy + u * 0.36);
      ctx.lineTo(gx + u * 0.06, cy + u * 0.36);
      ctx.stroke();
      ctx.fillStyle = '#BE123C';
      ctx.font = `900 ${Math.round(u * 0.135)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('1.5m!', gx, cy - u * 0.02);
      break;
    }

    case 'science_brown': {
      // Red blood cell -> Arrow -> Cute brown poop
      const rx = cx - u * 0.42;
      ctx.fillStyle = '#EF4444';
      ctx.strokeStyle = '#991B1B';
      ctx.lineWidth = u * 0.02;
      ctx.beginPath();
      ctx.ellipse(rx, cy, u * 0.24, u * 0.19, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.ellipse(rx, cy, u * 0.11, u * 0.08, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Chemical arrow
      ctx.fillStyle = '#D97706';
      ctx.font = `900 ${Math.round(u * 0.16)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('🧪 →', cx - u * 0.02, cy + u * 0.06);

      drawCutePoop(ctx, cx + u * 0.42, cy + u * 0.02, u * 0.56);
      drawSparkle(ctx, cx + u * 0.68, cy - u * 0.22, u * 0.06, '#F59E0B');
      break;
    }

    case 'float_sink': {
      // Water tank
      const tx = cx - u * 0.64;
      const ty = cy - u * 0.26;
      const tw = u * 1.28;
      const th = u * 0.62;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = u * 0.018;
      roundRectPath(ctx, tx, ty, tw, th, u * 0.07);
      ctx.fill();
      ctx.stroke();
      // Wavy surface
      ctx.strokeStyle = '#0EA5E9';
      ctx.lineWidth = u * 0.02;
      ctx.beginPath();
      ctx.moveTo(tx + u * 0.04, ty + u * 0.12);
      ctx.quadraticCurveTo(cx - u * 0.3, ty + u * 0.06, cx, ty + u * 0.12);
      ctx.quadraticCurveTo(cx + u * 0.3, ty + u * 0.18, tx + tw - u * 0.04, ty + u * 0.12);
      ctx.stroke();
      // Left: Floating poop with bubbles
      drawCutePoop(ctx, cx - u * 0.3, ty + u * 0.14, u * 0.36);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = u * 0.012;
      for (const [bx, by, br] of [[-0.48, -0.02, 0.03], [-0.14, -0.06, 0.025], [-0.3, -0.1, 0.02]]) {
        ctx.beginPath();
        ctx.arc(cx + u * bx, cy + u * by, u * br, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Right: Sinking poop at bottom
      drawCutePoop(ctx, cx + u * 0.3, ty + th - u * 0.15, u * 0.36);
      break;
    }

    case 'food_corn':
    case 'food_enoki':
    case 'food_dragonfruit': {
      const isPink = sc === 'food_dragonfruit';
      drawCutePoop(ctx, cx, cy + u * 0.03, u * 0.66, isPink
        ? { color: '#DB2777', highlight: '#F472B6', stroke: '#831843' }
        : {});
      if (sc === 'food_corn') {
        // Golden corn kernels studded on & around poop
        const pts = [[-0.16, 0.16], [0.16, 0.18], [0.02, -0.16], [-0.24, 0.02], [0.22, -0.02]];
        for (const [ox, oy] of pts) {
          ctx.fillStyle = '#FACC15';
          ctx.strokeStyle = '#A16207';
          ctx.lineWidth = u * 0.012;
          ctx.beginPath();
          ctx.ellipse(cx + u * ox, cy + u * oy, u * 0.055, u * 0.042, 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        drawSparkle(ctx, cx - u * 0.48, cy - u * 0.2, u * 0.07, '#EAB308');
        drawSparkle(ctx, cx + u * 0.5, cy - u * 0.14, u * 0.06, '#EAB308');
      } else if (sc === 'food_enoki') {
        // Cute enoki mushrooms popping out the sides
        for (const dir of [-1, 1]) {
          for (let i = 0; i < 3; i++) {
            const sx = cx + dir * u * (0.34 + i * 0.08);
            const sy = cy + u * (0.14 - i * 0.08);
            ctx.strokeStyle = '#FEFCE8';
            ctx.lineWidth = u * 0.026;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx + dir * u * 0.2, cy + u * 0.16);
            ctx.quadraticCurveTo(sx, sy + u * 0.06, sx + dir * u * 0.05, sy - u * 0.18);
            ctx.stroke();
            ctx.fillStyle = '#FEF9C3';
            ctx.strokeStyle = '#CA8A04';
            ctx.lineWidth = u * 0.014;
            ctx.beginPath();
            ctx.arc(sx + dir * u * 0.05, sy - u * 0.19, u * 0.048, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
      } else {
        // Dragonfruit halves on left & right
        for (const ox of [-0.52, 0.52]) {
          ctx.fillStyle = '#EC4899';
          ctx.strokeStyle = '#831843';
          ctx.lineWidth = u * 0.018;
          ctx.beginPath();
          ctx.arc(cx + u * ox, cy + u * 0.06, u * 0.16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#BE185D';
          ctx.beginPath();
          ctx.arc(cx + u * ox, cy + u * 0.06, u * 0.125, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1F2937';
          for (let s = 0; s < 6; s++) {
            const a = s * 1.05;
            ctx.beginPath();
            ctx.arc(cx + u * ox + Math.cos(a) * u * 0.06, cy + u * 0.06 + Math.sin(a) * u * 0.06, u * 0.011, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      break;
    }

    case 'bristol': {
      // 7-stage Bristol mini cards across the banner, highlighting #4
      const cardW = (w * 0.86) / 7;
      const startX = x + w * 0.07;
      for (let i = 0; i < 7; i++) {
        const bx = startX + i * cardW + cardW * 0.06;
        const bw = cardW * 0.88;
        const isBest = i === 3;
        const by = isBest ? cy - u * 0.3 : cy - u * 0.22;
        const bh = isBest ? u * 0.62 : u * 0.48;
        ctx.fillStyle = isBest ? '#FEF08A' : '#FFFFFF';
        ctx.strokeStyle = isBest ? '#D97706' : '#D6D3D1';
        ctx.lineWidth = isBest ? u * 0.022 : u * 0.014;
        roundRectPath(ctx, bx, by, bw, bh, u * 0.045);
        ctx.fill();
        ctx.stroke();
        const midX = bx + bw / 2;
        const midY = by + bh * 0.45;
        ctx.fillStyle = '#8B5A2B';
        if (i === 0) {
          for (const [px, py] of [[-0.03, -0.04], [0.03, 0], [-0.02, 0.05]]) {
            ctx.beginPath();
            ctx.arc(midX + u * px, midY + u * py, u * 0.025, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (i === 3) {
          // Golden smooth banana!
          ctx.strokeStyle = '#8B5A2B';
          ctx.lineWidth = u * 0.065;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(midX - u * 0.03, midY - u * 0.11);
          ctx.quadraticCurveTo(midX + u * 0.04, midY, midX - u * 0.02, midY + u * 0.11);
          ctx.stroke();
          ctx.fillStyle = '#D97706';
          ctx.font = `${Math.round(u * 0.1)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText('👑', midX, by - u * 0.02);
        } else if (i === 6) {
          // Liquid splash
          ctx.fillStyle = '#A16207';
          ctx.beginPath();
          ctx.ellipse(midX, midY + u * 0.03, u * 0.055, u * 0.03, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(midX - u * 0.04, midY - u * 0.04, u * 0.016, 0, Math.PI * 2);
          ctx.arc(midX + u * 0.04, midY - u * 0.03, u * 0.014, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = i < 3 ? '#78350F' : '#A16207';
          ctx.lineWidth = u * (0.048 - Math.abs(i - 3) * 0.005);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(midX, midY - u * 0.07);
          ctx.lineTo(midX, midY + u * 0.07);
          ctx.stroke();
        }
        ctx.fillStyle = isBest ? '#B45309' : '#78716C';
        ctx.font = `900 ${Math.round(u * 0.095)}px "Noto Sans TC", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(String(i + 1), midX, by + bh - u * 0.04);
      }
      break;
    }

    case 'space': {
      // Stars
      ctx.fillStyle = '#F8FAFC';
      for (let i = 0; i < 26; i++) {
        const sx = x + ((i * 97) % 100) / 100 * w;
        const sy = y + ((i * 53) % 100) / 100 * h;
        ctx.globalAlpha = 0.45 + (i % 3) * 0.2;
        ctx.beginPath();
        ctx.arc(sx, sy, u * (0.007 + (i % 2) * 0.006), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Earth in corner
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(x + w * 0.16, y + h * 0.24, u * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.ellipse(x + w * 0.14, y + h * 0.22, u * 0.08, u * 0.05, 0.3, 0, Math.PI * 2);
      ctx.fill();
      // Floating astronaut poop with helmet!
      drawCutePoop(ctx, cx - u * 0.16, cy + u * 0.02, u * 0.44);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = u * 0.02;
      ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
      ctx.beginPath();
      ctx.arc(cx - u * 0.16, cy - u * 0.02, u * 0.31, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Vacuum suction hose on right
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = u * 0.06;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + u * 0.65, cy + u * 0.28);
      ctx.quadraticCurveTo(cx + u * 0.46, cy + u * 0.05, cx + u * 0.28, cy + u * 0.05);
      ctx.stroke();
      // Suction swoosh lines
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = u * 0.018;
      for (const oy of [-0.06, 0, 0.06]) {
        ctx.beginPath();
        ctx.moveTo(cx + u * 0.16, cy + u * (0.05 + oy));
        ctx.lineTo(cx + u * 0.25, cy + u * (0.05 + oy * 0.5));
        ctx.stroke();
      }
      break;
    }

    case 'roman': {
      // Marble pillars & stone bench
      ctx.fillStyle = '#F5F5F4';
      ctx.strokeStyle = '#A8A29E';
      ctx.lineWidth = u * 0.016;
      for (const px of [x + w * 0.12, x + w * 0.82]) {
        roundRectPath(ctx, px, y + h * 0.08, u * 0.14, h * 0.84, u * 0.02);
        ctx.fill();
        ctx.stroke();
      }
      // Stone bench
      ctx.fillStyle = '#E7E5E4';
      roundRectPath(ctx, cx - u * 0.45, cy + u * 0.08, u * 0.9, u * 0.24, u * 0.04);
      ctx.fill();
      ctx.stroke();
      // Water channel
      ctx.fillStyle = '#7DD3FC';
      ctx.fillRect(cx - u * 0.45, cy + u * 0.28, u * 0.9, u * 0.09);
      // Sponge on a stick!
      ctx.save();
      ctx.translate(cx, cy - u * 0.05);
      ctx.rotate(-0.45);
      ctx.fillStyle = '#B45309';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = u * 0.016;
      roundRectPath(ctx, -u * 0.035, -u * 0.08, u * 0.07, u * 0.46, u * 0.03);
      ctx.fill();
      ctx.stroke();
      // Sea sponge head
      ctx.fillStyle = '#FCD34D';
      ctx.strokeStyle = '#B45309';
      ctx.beginPath();
      ctx.ellipse(0, -u * 0.14, u * 0.15, u * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D97706';
      for (const [hx, hy] of [[-0.06, -0.15], [0.05, -0.18], [0.02, -0.1], [-0.04, -0.1]]) {
        ctx.beginPath();
        ctx.arc(u * hx, u * hy, u * 0.018, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'tp_patent': {
      // Blueprint grid
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      const step = u * 0.11;
      for (let gx = x; gx < x + w; gx += step) {
        ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke();
      }
      for (let gy = y; gy < y + h; gy += step) {
        ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke();
      }
      // 1891 Patent stamp
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = `900 ${Math.round(u * 0.085)}px monospace`;
      ctx.textAlign = 'left';
      ctx.fillText('PATENT 1891', x + u * 0.08, y + u * 0.14);
      // Side-view toilet paper roll (OVER!)
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#93C5FD';
      ctx.lineWidth = u * 0.02;
      ctx.beginPath();
      ctx.arc(cx - u * 0.08, cy - u * 0.04, u * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Inner cardboard tube
      ctx.fillStyle = '#1E3A8A';
      ctx.beginPath();
      ctx.arc(cx - u * 0.08, cy - u * 0.04, u * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Sheet hanging OVER the right front
      ctx.fillStyle = '#FFFFFF';
      roundRectPath(ctx, cx + u * 0.1, cy - u * 0.04, u * 0.08, u * 0.36, u * 0.02);
      ctx.fill();
      ctx.stroke();
      // Green check badge
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.arc(cx + u * 0.38, cy - u * 0.1, u * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(u * 0.14)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('✓', cx + u * 0.38, cy - u * 0.05);
      break;
    }

    case 's_trap': {
      // Cutaway S-bend pipe with blue water seal blocking green stink lines!
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Pipe outer wall
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = u * 0.22;
      ctx.beginPath();
      ctx.moveTo(cx - u * 0.42, cy - u * 0.26);
      ctx.lineTo(cx - u * 0.42, cy + u * 0.16);
      ctx.bezierCurveTo(cx - u * 0.42, cy + u * 0.34, cx - u * 0.02, cy + u * 0.34, cx - u * 0.02, cy + u * 0.02);
      ctx.bezierCurveTo(cx - u * 0.02, cy - u * 0.24, cx + u * 0.38, cy - u * 0.24, cx + u * 0.38, cy + u * 0.1);
      ctx.lineTo(cx + u * 0.38, cy + u * 0.32);
      ctx.stroke();
      // Inner cavity
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = u * 0.15;
      ctx.stroke();
      // Blue water plug in the lower U bend!
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = u * 0.145;
      ctx.beginPath();
      ctx.moveTo(cx - u * 0.42, cy + u * 0.06);
      ctx.lineTo(cx - u * 0.42, cy + u * 0.16);
      ctx.bezierCurveTo(cx - u * 0.42, cy + u * 0.34, cx - u * 0.02, cy + u * 0.34, cx - u * 0.02, cy + u * 0.02);
      ctx.stroke();
      // Green stink waves blocked on the right
      ctx.strokeStyle = '#22C55E';
      ctx.lineWidth = u * 0.02;
      for (const ox of [0.33, 0.43]) {
        ctx.beginPath();
        ctx.moveTo(cx + u * ox, cy + u * 0.32);
        ctx.quadraticCurveTo(cx + u * (ox - 0.04), cy + u * 0.2, cx + u * ox, cy + u * 0.1);
        ctx.stroke();
      }
      ctx.fillStyle = '#0369A1';
      ctx.font = `900 ${Math.round(u * 0.095)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('1775 S-TRAP', cx - u * 0.02, cy - u * 0.26);
      break;
    }

    case 'airplane': {
      // Cabin window with clouds
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = u * 0.03;
      roundRectPath(ctx, cx - u * 0.62, cy - u * 0.28, u * 0.36, u * 0.48, u * 0.16);
      ctx.fill();
      ctx.stroke();
      // Cloud inside window
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx - u * 0.48, cy + u * 0.02, u * 0.07, 0, Math.PI * 2);
      ctx.arc(cx - u * 0.4, cy + u * 0.02, u * 0.08, 0, Math.PI * 2);
      ctx.fill();
      // Metallic vacuum toilet + 200 km/h swoosh
      drawMiniToilet(ctx, cx + u * 0.14, cy + u * 0.06, u * 0.58, { seatColor: '#CBD5E1' });
      ctx.fillStyle = '#0369A1';
      ctx.font = `900 ${Math.round(u * 0.11)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('💨 200km/h', cx + u * 0.42, cy - u * 0.24);
      break;
    }

    case 'phone_time': {
      // Glowing smartphone + 5 min alarm clock
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = u * 0.02;
      roundRectPath(ctx, cx - u * 0.46, cy - u * 0.32, u * 0.36, u * 0.64, u * 0.06);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      roundRectPath(ctx, cx - u * 0.42, cy - u * 0.25, u * 0.28, u * 0.48, u * 0.03);
      ctx.fill();
      drawCutePoop(ctx, cx - u * 0.28, cy - u * 0.01, u * 0.2);

      // Alarm clock on right
      const ax = cx + u * 0.3;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = u * 0.028;
      ctx.beginPath();
      ctx.arc(ax, cy + u * 0.02, u * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Clock bells
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(ax - u * 0.2, cy - u * 0.2, u * 0.075, 0, Math.PI * 2);
      ctx.arc(ax + u * 0.2, cy - u * 0.2, u * 0.075, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#DC2626';
      ctx.font = `900 ${Math.round(u * 0.125)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('≤5m', ax, cy + u * 0.07);
      break;
    }

    case 'clock_33': {
      // Balanced scale: 3x/day  <->  1x/3d
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = u * 0.026;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - u * 0.5, cy + u * 0.06);
      ctx.lineTo(cx + u * 0.5, cy + u * 0.06);
      ctx.moveTo(cx, cy + u * 0.06);
      ctx.lineTo(cx, cy + u * 0.34);
      ctx.moveTo(cx - u * 0.16, cy + u * 0.34);
      ctx.lineTo(cx + u * 0.16, cy + u * 0.34);
      ctx.stroke();
      for (const [bx, label] of [[cx - u * 0.44, '3×/1d'], [cx + u * 0.44, '1×/3d']]) {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = u * 0.02;
        roundRectPath(ctx, bx - u * 0.24, cy - u * 0.24, u * 0.48, u * 0.28, u * 0.06);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#047857';
        ctx.font = `900 ${Math.round(u * 0.11)}px "Noto Sans TC", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(label, bx, cy - u * 0.06);
      }
      ctx.fillStyle = '#16A34A';
      ctx.font = `900 ${Math.round(u * 0.14)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('OK!', cx, cy - u * 0.08);
      break;
    }

    case 'viking': {
      // Museum spotlight beam
      const beam = ctx.createLinearGradient(cx, y, cx, y + h);
      beam.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
      beam.addColorStop(1, 'rgba(253, 224, 71, 0.02)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(cx - u * 0.18, y);
      ctx.lineTo(cx + u * 0.18, y);
      ctx.lineTo(cx + u * 0.62, y + h);
      ctx.lineTo(cx - u * 0.62, y + h);
      ctx.closePath();
      ctx.fill();
      // Museum pedestal & velvet pillow
      ctx.fillStyle = '#78716C';
      roundRectPath(ctx, cx - u * 0.44, cy + u * 0.18, u * 0.88, u * 0.24, u * 0.03);
      ctx.fill();
      ctx.fillStyle = '#B91C1C';
      ctx.beginPath();
      ctx.ellipse(cx, cy + u * 0.16, u * 0.38, u * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();
      // Giant 20cm ancient fossil log
      ctx.fillStyle = '#A16207';
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = u * 0.02;
      roundRectPath(ctx, cx - u * 0.34, cy - u * 0.04, u * 0.68, u * 0.18, u * 0.09);
      ctx.fill();
      ctx.stroke();
      // Glass dome
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = u * 0.018;
      ctx.beginPath();
      ctx.arc(cx, cy + u * 0.16, u * 0.44, Math.PI, 0);
      ctx.stroke();
      // Brass plaque
      ctx.fillStyle = '#FBBF24';
      ctx.font = `900 ${Math.round(u * 0.1)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('20 cm · 900 AD', cx, cy + u * 0.34);
      break;
    }

    case 'parrotfish': {
      // White sandy island bottom right
      ctx.fillStyle = '#FEF9C3';
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = u * 0.015;
      ctx.beginPath();
      ctx.ellipse(cx + u * 0.46, y + h * 0.92, u * 0.56, u * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Colorful parrotfish on left
      const fx = cx - u * 0.24;
      const fy = cy - u * 0.04;
      ctx.fillStyle = '#06B6D4';
      ctx.strokeStyle = '#0E7490';
      ctx.lineWidth = u * 0.02;
      ctx.beginPath();
      ctx.ellipse(fx, fy, u * 0.3, u * 0.19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tail
      ctx.fillStyle = '#F472B6';
      ctx.beginPath();
      ctx.moveTo(fx + u * 0.26, fy);
      ctx.lineTo(fx + u * 0.42, fy - u * 0.14);
      ctx.lineTo(fx + u * 0.42, fy + u * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Eye & beak
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(fx - u * 0.14, fy - u * 0.04, u * 0.048, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(fx - u * 0.15, fy - u * 0.04, u * 0.024, 0, Math.PI * 2);
      ctx.fill();
      // White sand trail!
      ctx.fillStyle = '#FFFFFF';
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.arc(fx + u * (0.44 + i * 0.04), fy + u * (0.04 + i * 0.022 + Math.sin(i * 2) * 0.03), u * 0.018, 0, Math.PI * 2);
        ctx.fill();
      }
      drawSparkle(ctx, cx + u * 0.56, cy + u * 0.12, u * 0.06, '#F59E0B');
      break;
    }

    case 'sloth': {
      // Tree trunk on left
      ctx.fillStyle = '#92400E';
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = u * 0.018;
      roundRectPath(ctx, cx - u * 0.54, y - u * 0.05, u * 0.22, h + u * 0.1, u * 0.04);
      ctx.fill();
      ctx.stroke();
      // Cute sloth clinging to trunk
      const sx = cx - u * 0.24;
      const sy = cy - u * 0.04;
      ctx.fillStyle = '#A8A29E';
      ctx.strokeStyle = '#44403C';
      ctx.beginPath();
      ctx.ellipse(sx, sy + u * 0.06, u * 0.19, u * 0.24, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Face mask
      ctx.fillStyle = '#F5F5F4';
      ctx.beginPath();
      ctx.arc(sx + u * 0.02, sy - u * 0.14, u * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#57534E';
      ctx.beginPath();
      ctx.ellipse(sx - u * 0.03, sy - u * 0.14, u * 0.04, u * 0.025, 0.2, 0, Math.PI * 2);
      ctx.ellipse(sx + u * 0.07, sy - u * 0.14, u * 0.04, u * 0.025, -0.2, 0, Math.PI * 2);
      ctx.fill();
      // -30% badge on right
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#16A34A';
      ctx.lineWidth = u * 0.022;
      roundRectPath(ctx, cx + u * 0.12, cy - u * 0.22, u * 0.54, u * 0.44, u * 0.09);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#15803D';
      ctx.font = `900 ${Math.round(u * 0.15)}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('-30%', cx + u * 0.39, cy + u * 0.02);
      ctx.fillStyle = '#78716C';
      ctx.font = `800 ${Math.round(u * 0.085)}px "Noto Sans TC", sans-serif`;
      ctx.fillText('1× / WEEK', cx + u * 0.39, cy + u * 0.15);
      break;
    }

    case 'washlet': {
      drawMiniToilet(ctx, cx - u * 0.14, cy + u * 0.08, u * 0.62);
      // Warm sparkling water arc
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = u * 0.026;
      ctx.lineCap = 'round';
      ctx.setLineDash([u * 0.04, u * 0.03]);
      ctx.beginPath();
      ctx.moveTo(cx - u * 0.16, cy + u * 0.05);
      ctx.quadraticCurveTo(cx + u * 0.02, cy - u * 0.26, cx + u * 0.14, cy - u * 0.06);
      ctx.stroke();
      ctx.setLineDash([]);
      // Washlet side control panel
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = u * 0.016;
      roundRectPath(ctx, cx + u * 0.32, cy - u * 0.16, u * 0.3, u * 0.34, u * 0.05);
      ctx.fill();
      ctx.stroke();
      const btnCols = ['#F43F5E', '#38BDF8', '#EC4899', '#22C55E'];
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = btnCols[i];
        ctx.beginPath();
        ctx.arc(cx + u * (0.4 + (i % 2) * 0.14), cy - u * 0.05 + Math.floor(i / 2) * u * 0.13, u * 0.042, 0, Math.PI * 2);
        ctx.fill();
      }
      drawSparkle(ctx, cx + u * 0.05, cy - u * 0.26, u * 0.065, '#F472B6');
      break;
    }

    case 'world_day':
    default: {
      // Happy Earth globe + NOV 19 badge
      const gx = cx - u * 0.22;
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = u * 0.022;
      ctx.beginPath();
      ctx.arc(gx, cy + u * 0.02, u * 0.31, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.ellipse(gx - u * 0.1, cy - u * 0.08, u * 0.13, u * 0.08, 0.3, 0, Math.PI * 2);
      ctx.ellipse(gx + u * 0.1, cy + u * 0.1, u * 0.12, u * 0.09, -0.4, 0, Math.PI * 2);
      ctx.fill();
      // Calendar tile NOV 19
      const kx = cx + u * 0.22;
      const ky = cy - u * 0.24;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = u * 0.02;
      roundRectPath(ctx, kx, ky, u * 0.44, u * 0.48, u * 0.06);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0284C7';
      roundRectPath(ctx, kx, ky, u * 0.44, u * 0.16, u * 0.05);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(u * 0.09)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('NOV', kx + u * 0.22, ky + u * 0.115);
      ctx.fillStyle = '#0F172A';
      ctx.font = `900 ${Math.round(u * 0.2)}px sans-serif`;
      ctx.fillText('19', kx + u * 0.22, ky + u * 0.38);
      drawSparkle(ctx, gx + u * 0.26, cy - u * 0.24, u * 0.06, '#F59E0B');
      break;
    }
  }

  // Subtle glossy inner frame border
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  ctx.lineWidth = Math.max(2, u * 0.012);
  roundRectPath(ctx, x + 1, y + 1, w - 2, h - 2, Math.round(h * 0.07));
  ctx.stroke();
  ctx.restore();
}

// ---- Canvas Text Wrapping (CJK + Latin friendly) ----

function wrapCanvasText(ctx, text, maxWidth, maxLines) {
  const str = String(text || '').trim();
  if (!str) return [];
  const isLatinSpacey = /[A-Za-z]{4,}/.test(str) && str.includes(' ');
  const tokens = isLatinSpacey ? str.split(/(\s+)/) : Array.from(str);
  const lines = [];
  let current = '';

  for (const tok of tokens) {
    const candidate = current + tok;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current.trim()) lines.push(current.trim());
      current = tok.trimStart();
      if (maxLines && lines.length >= maxLines - 1) {
        // Fit remaining onto last line cleanly
        continue;
      }
    }
  }
  if (current.trim()) lines.push(current.trim());
  if (maxLines && lines.length > maxLines) {
    const trimmed = lines.slice(0, maxLines);
    let last = trimmed[maxLines - 1];
    while (last.length > 2 && ctx.measureText(last + '…').width > maxWidth) {
      last = last.slice(0, -1);
    }
    trimmed[maxLines - 1] = last + '…';
    return trimmed;
  }
  return lines;
}

// ---- Build Banner Preview (for Modal) & Full 1080x1080 Share Card ----

function buildArtBannerDataUrl(item) {
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 380;
  const ctx = canvas.getContext('2d');
  drawTriviaScene(ctx, 0, 0, 760, 380, item);
  return canvas.toDataURL('image/png');
}

function buildShareCardCanvas(item) {
  const S = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  const u = ui();
  const loc = locKey();
  const content = item[loc] || item['zh-HK'];
  const catStyle = u.cats[item.cat] || u.cats.science;
  const fontFamily = loc === 'en'
    ? '"Noto Sans", system-ui, -apple-system, "Noto Sans TC", sans-serif'
    : loc === 'ja'
      ? '"Noto Sans JP", "Noto Sans", system-ui, -apple-system, sans-serif'
      : '"Noto Sans TC", "Noto Sans", system-ui, -apple-system, sans-serif';

  // Warm paper-cream backdrop
  const bg = ctx.createLinearGradient(0, 0, S, S);
  bg.addColorStop(0, '#FFFDF9');
  bg.addColorStop(1, '#F5EFE6');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  // Subtle playful polka accents in corners
  ctx.fillStyle = 'rgba(217, 119, 6, 0.06)';
  ctx.beginPath();
  ctx.arc(90, 90, 170, 0, Math.PI * 2);
  ctx.arc(S - 80, S - 90, 210, 0, Math.PI * 2);
  ctx.fill();

  // Outer card frame
  const pad = 42;
  ctx.save();
  ctx.shadowColor = 'rgba(41, 37, 36, 0.10)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, pad, pad, S - pad * 2, S - pad * 2, 42);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#E7DDD0';
  ctx.lineWidth = 3;
  roundRectPath(ctx, pad, pad, S - pad * 2, S - pad * 2, 42);
  ctx.stroke();

  const innerX = pad + 44;
  const innerW = S - innerX * 2;

  // Top Header Strip: Badge + Category Pill + Issue #
  const topY = pad + 38;
  ctx.fillStyle = '#FEF3C7';
  roundRectPath(ctx, innerX, topY, 270, 52, 26);
  ctx.fill();
  ctx.fillStyle = '#B45309';
  ctx.font = `900 26px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`💡 ${u.cardHeaderTag}`, innerX + 135, topY + 27);

  // Category Pill
  ctx.font = `800 25px ${fontFamily}`;
  const catW = Math.min(320, Math.max(190, ctx.measureText(catStyle.label).width + 44));
  ctx.fillStyle = catStyle.bg;
  roundRectPath(ctx, innerX + 286, topY, catW, 52, 26);
  ctx.fill();
  ctx.fillStyle = catStyle.fg;
  ctx.fillText(catStyle.label, innerX + 286 + catW / 2, topY + 27);

  // Fact number on right
  ctx.fillStyle = '#A8A29E';
  ctx.font = `900 26px ${fontFamily}`;
  ctx.textAlign = 'right';
  ctx.fillText(`#${String(item.num).padStart(2, '0')}`, innerX + innerW, topY + 27);

  // Hero Custom Illustration Box
  const artY = topY + 76;
  const artH = 384;
  drawTriviaScene(ctx, innerX, artY, innerW, artH, item);

  // Headline
  let curY = artY + artH + 46;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#1C1917';
  const titleFontSize = loc === 'en' ? 38 : 42;
  ctx.font = `900 ${titleFontSize}px ${fontFamily}`;
  const titleLines = wrapCanvasText(ctx, content.title, innerW, 2);
  const titleLineH = Math.round(titleFontSize * 1.32);
  for (const line of titleLines) {
    ctx.fillText(line, innerX, curY);
    curY += titleLineH;
  }

  // Divider accent bar
  curY += 12;
  ctx.fillStyle = catStyle.accent;
  roundRectPath(ctx, innerX, curY, 84, 7, 4);
  ctx.fill();
  curY += 24;

  // Body Text
  ctx.fillStyle = '#44403C';
  const bodyFontSize = loc === 'en' ? 28 : 30;
  ctx.font = `600 ${bodyFontSize}px ${fontFamily}`;
  const bodyLines = wrapCanvasText(ctx, content.body, innerW, 4);
  const bodyLineH = Math.round(bodyFontSize * 1.48);
  for (const line of bodyLines) {
    ctx.fillText(line, innerX, curY);
    curY += bodyLineH;
  }

  // Bottom Branding & Call-To-Action Strip
  const footH = 122;
  const footY = S - pad - footH - 22;
  ctx.fillStyle = '#FBF7F0';
  ctx.strokeStyle = '#E7DDD0';
  ctx.lineWidth = 2.5;
  roundRectPath(ctx, innerX, footY, innerW, footH, 26);
  ctx.fill();
  ctx.stroke();

  // Mascot Icon
  const iconSz = 82;
  const iconX = innerX + 20;
  const iconY = footY + (footH - iconSz) / 2;
  if (mascotReady && mascotImg) {
    ctx.save();
    roundRectPath(ctx, iconX, iconY, iconSz, iconSz, 18);
    ctx.clip();
    ctx.drawImage(mascotImg, iconX, iconY, iconSz, iconSz);
    ctx.restore();
  } else {
    ctx.fillStyle = '#FEF3C7';
    roundRectPath(ctx, iconX, iconY, iconSz, iconSz, 18);
    ctx.fill();
    drawCutePoop(ctx, iconX + iconSz / 2, iconY + iconSz / 2 + 4, iconSz * 0.72);
  }

  // Brand + Invite + URL
  const textX = iconX + iconSz + 22;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1C1917';
  ctx.font = `900 30px ${fontFamily}`;
  ctx.fillText(u.cardBrand, textX, footY + 18);

  ctx.fillStyle = '#78716C';
  ctx.font = `700 22px ${fontFamily}`;
  ctx.fillText(u.cardSub, textX, footY + 56);

  ctx.fillStyle = '#0284C7';
  ctx.font = `800 22px ${fontFamily}`;
  ctx.fillText(u.cardFooterUrl, textX, footY + 86);

  return canvas;
}

function canvasToPngFileSync(canvas, fileName) {
  const dataUrl = canvas.toDataURL('image/png');
  const b64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { file: new File([bytes], fileName, { type: 'image/png' }), dataUrl };
}

// ---- Controller ----

class TriviaController {
  constructor() {
    this.currentItem = null;
    this.cachedFile = null;
    this.cachedPreviewUrl = null;
    this.cachedKey = null;
    this.probeFile = null;

    this.modal = document.getElementById('trivia-modal');
    if (!this.modal) return;

    this.elBadge = document.getElementById('trivia-badge');
    this.elCat = document.getElementById('trivia-cat-pill');
    this.elNextBtn = document.getElementById('trivia-next-btn');
    this.elXBtn = document.getElementById('trivia-x-btn');
    this.elArtImg = document.getElementById('trivia-art-img');
    this.elTitle = document.getElementById('trivia-title');
    this.elBody = document.getElementById('trivia-body');
    this.elShareBtn = document.getElementById('trivia-share-btn');
    this.elCloseBtn = document.getElementById('trivia-close-btn');
    this.elStatus = document.getElementById('trivia-share-status');
    this.elAlt = document.getElementById('trivia-share-alt');

    preloadMascot(() => {
      // Refresh cached share card once mascot icon finishes decoding
      if (this.currentItem) {
        this.cachedKey = null;
        this.prepareShareAsset();
      }
    });

    this.bindEvents();
    onLocaleChange(() => {
      if (this.currentItem && !this.modal.classList.contains('hidden')) {
        this.renderCurrent();
      }
    });

    // Show on every normal game open
    if (!isBlockedAutoOpenContext()) {
      // Wait a tick so initial locale & layout settle cleanly
      setTimeout(() => this.open(), 40);
    }
  }

  bindEvents() {
    const closeHandler = () => this.close();
    if (this.elCloseBtn) this.elCloseBtn.addEventListener('click', closeHandler);
    if (this.elXBtn) this.elXBtn.addEventListener('click', closeHandler);
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) this.close();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.modal.classList.contains('hidden')) {
        this.close();
      }
    });

    if (this.elNextBtn) {
      this.elNextBtn.addEventListener('click', () => this.next());
    }
    if (this.elShareBtn) {
      this.elShareBtn.addEventListener('click', () => this.shareCurrent());
    }
  }

  open(specificItem = null) {
    if (!this.modal) return;
    this.currentItem = specificItem || pickNextTrivia(this.currentItem ? this.currentItem.id : null);
    this.renderCurrent();
    this.modal.classList.remove('hidden');
  }

  close() {
    if (!this.modal) return;
    this.modal.classList.add('hidden');
    this.hideAlt();
    this.hideStatus();
  }

  next() {
    this.currentItem = pickNextTrivia(this.currentItem ? this.currentItem.id : null);
    this.renderCurrent();
  }

  renderCurrent() {
    if (!this.currentItem) return;
    const u = ui();
    const loc = locKey();
    const content = this.currentItem[loc] || this.currentItem['zh-HK'];
    const catStyle = u.cats[this.currentItem.cat] || u.cats.science;

    this.modal.setAttribute('aria-label', u.modalAria);
    if (this.elBadge) this.elBadge.textContent = `${u.badge} #${String(this.currentItem.num).padStart(2, '0')}`;
    if (this.elCat) {
      this.elCat.textContent = catStyle.label;
      this.elCat.style.background = catStyle.bg;
      this.elCat.style.color = catStyle.fg;
    }
    if (this.elNextBtn) {
      this.elNextBtn.textContent = u.nextBtn;
      this.elNextBtn.title = u.nextTitle;
    }
    if (this.elXBtn) this.elXBtn.setAttribute('aria-label', u.closeAria);
    if (this.elTitle) this.elTitle.textContent = content.title;
    if (this.elBody) this.elBody.textContent = content.body;
    if (this.elShareBtn) this.elShareBtn.textContent = u.shareBtn;
    if (this.elCloseBtn) this.elCloseBtn.textContent = u.closeBtn;

    if (this.elArtImg) {
      this.elArtImg.alt = `${u.artAlt}: ${content.title}`;
      this.elArtImg.src = buildArtBannerDataUrl(this.currentItem);
    }

    this.hideAlt();
    this.hideStatus();

    // Pre-build 1080x1080 PNG ahead of tap so navigator.share keeps click activation
    this.cachedKey = null;
    setTimeout(() => this.prepareShareAsset(), 30);
  }

  buildShareText() {
    if (!this.currentItem) return '';
    const u = ui();
    const loc = locKey();
    const content = this.currentItem[loc] || this.currentItem['zh-HK'];
    return `${u.sharePrefix}${content.title}\n${content.body}\n\n${u.shareInvite}\n${getGameShareUrl()}`;
  }

  prepareShareAsset() {
    if (!this.currentItem) return null;
    const key = `${this.currentItem.id}|${locKey()}|${mascotReady ? 'm1' : 'm0'}`;
    if (this.cachedFile && this.cachedKey === key) {
      return { file: this.cachedFile, previewUrl: this.cachedPreviewUrl };
    }
    try {
      const canvas = buildShareCardCanvas(this.currentItem);
      const fileName = `well-poop-trivia-${this.currentItem.id}.png`;
      const { file, dataUrl } = canvasToPngFileSync(canvas, fileName);
      this.cachedFile = file;
      this.cachedPreviewUrl = dataUrl;
      this.cachedKey = key;
      return { file, previewUrl: dataUrl };
    } catch (_) {
      return null;
    }
  }

  canShareImageFiles() {
    try {
      if (typeof navigator.share !== 'function') return false;
      if (typeof navigator.canShare !== 'function') return false;
      if (!this.probeFile) {
        this.probeFile = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], 'trivia.png', { type: 'image/png' });
      }
      return Boolean(navigator.canShare({ files: [this.probeFile] }));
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

  async copyText(text) {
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
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  }

  showStatus(msg) {
    if (!this.elStatus) return;
    this.elStatus.textContent = msg;
    this.elStatus.classList.remove('hidden');
  }

  hideStatus() {
    if (!this.elStatus) return;
    this.elStatus.classList.add('hidden');
    this.elStatus.textContent = '';
  }

  hideAlt() {
    if (!this.elAlt) return;
    this.elAlt.classList.add('hidden');
    this.elAlt.textContent = '';
  }

  shareCurrent() {
    if (!this.currentItem) return;
    const u = ui();
    const shareText = this.buildShareText();
    this.hideAlt();
    this.hideStatus();

    const asset = this.prepareShareAsset();
    const file = asset ? asset.file : null;
    const previewUrl = asset ? asset.previewUrl : null;

    // Synchronous call to navigator.share() inside the click gesture
    if (file && this.canShareImageFiles()) {
      let withText = false;
      try {
        withText = Boolean(shareText) && navigator.canShare({ files: [file], text: shareText });
      } catch (_) {
        withText = false;
      }
      const payload = withText
        ? { files: [file], title: u.shareTitle, text: shareText }
        : { files: [file], title: u.shareTitle };
      let sharePromise;
      try {
        sharePromise = navigator.share(payload);
      } catch (err) {
        sharePromise = Promise.reject(err);
      }
      sharePromise.then(() => {
        if (withText) {
          this.showStatus(u.sharedBoth);
        } else {
          this.showStatus(u.sharedImgOnly);
          this.copyText(shareText).then((copied) => {
            if (copied) this.showStatus(u.sharedImgCopied);
          });
        }
      }).catch((err) => {
        if (err && err.name === 'AbortError') return;
        this.showAlt({ file, previewUrl, shareText, failed: true });
      });
      return;
    }

    // Fallback panel (desktop or browsers without file-share support)
    this.showAlt({ file, previewUrl, shareText, failed: false });
  }

  showAlt({ file, previewUrl, shareText, failed }) {
    if (!this.elAlt) return;
    const u = ui();
    const coarse = (() => { try { return window.matchMedia('(pointer: coarse)').matches; } catch (_) { return false; } })();
    const canCopyImg = Boolean(file) && this.canCopyImageToClipboard();
    const canTextShare = typeof navigator.share === 'function';

    this.elAlt.textContent = '';

    if (previewUrl) {
      const img = document.createElement('img');
      img.className = 'trivia-alt-preview';
      img.src = previewUrl;
      img.alt = u.shareTitle;
      this.elAlt.appendChild(img);
    }

    const p = document.createElement('p');
    p.className = 'share-alt-text';
    p.textContent = failed ? u.altIntroFailed : u.altIntroDesktop;
    this.elAlt.appendChild(p);

    const actions = document.createElement('div');
    actions.className = 'share-alt-actions';
    const mkBtn = (label, cls, fn) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'share-alt-btn' + (cls ? ' ' + cls : '');
      b.textContent = label;
      b.addEventListener('click', fn);
      actions.appendChild(b);
      return b;
    };

    mkBtn(u.altBtnCopyText, 'share-alt-primary', async () => {
      const ok = await this.copyText(shareText);
      this.showStatus(ok ? u.copiedText : u.copyFailed);
    });

    if (canCopyImg) {
      mkBtn(u.altBtnCopyImg, '', async () => {
        try {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': Promise.resolve(file) })]);
          this.showStatus(u.copiedImg);
        } catch (_) {
          this.showStatus(u.copyFailed);
        }
      });
    }

    if (canTextShare) {
      mkBtn(u.altBtnShareText, '', async () => {
        try {
          await navigator.share({ title: u.shareTitle, text: shareText });
          this.showStatus(u.sharedBoth);
        } catch (err) {
          if (err && err.name === 'AbortError') return;
          const ok = await this.copyText(shareText);
          this.showStatus(ok ? u.copiedText : u.copyFailed);
        }
      });
    }

    if (file) {
      mkBtn(u.altBtnSaveImg, 'share-alt-minor', () => {
        try {
          const url = URL.createObjectURL(file);
          const a = document.createElement('a');
          a.href = url;
          a.download = file.name || 'well-poop-trivia.png';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          this.showStatus(u.savedImg);
        } catch (_) {}
      });
    }

    this.elAlt.appendChild(actions);

    const hint = document.createElement('p');
    hint.className = 'trivia-alt-hint';
    hint.textContent = coarse ? u.altHintTouch : u.altHintMouse;
    this.elAlt.appendChild(hint);

    this.elAlt.classList.remove('hidden');
    try { this.elAlt.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (_) {}
  }
}

function initTrivia() {
  const ctrl = new TriviaController();
  window.WellPoopTrivia = {
    open: (item) => ctrl.open(item),
    close: () => ctrl.close(),
    next: () => ctrl.next(),
    getCurrent: () => ctrl.currentItem,
    getBank: () => TRIVIA_BANK,
    getShareText: () => ctrl.buildShareText(),
    buildPreviewCard: () => (ctrl.currentItem ? buildShareCardCanvas(ctrl.currentItem).toDataURL('image/png') : null),
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTrivia, { once: true });
} else {
  initTrivia();
}
