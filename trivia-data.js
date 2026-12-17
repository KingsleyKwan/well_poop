/**
 * Well Poop (順暢大師) — 99 條廁所與大便豆知識圖鑑 (99 Poop & Toilet Trivia Facts)
 * Categories: 'science' | 'history' | 'animal' | 'health'
 * Languages: 'zh-HK' (Hong Kong Cantonese), 'ja' (Japanese), 'en' (English)
 */

export const TRIVIA_BANK = [
  // ===================== #01 - #24 (Original Core Set) =====================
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

  // ===================== #25 - #45 (Animal Kingdom Wonders) =====================
  {
    id: 'mammal_12s',
    num: 25,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#DCFCE7', '#FEF9C3'], icon: '🐘', icon2: '🐕', tag: '12 SEC', accent: '#16A34A', motif: 'poop' },
    'zh-HK': {
      title: '哺乳類「12 秒定律」：由狗仔到大象痾屎都係差唔多 12 秒！',
      body: '美國喬治亞理工學院研究發現，無論大象定貓狗，大部分哺乳類排便都只需約 12 秒！因為體型越大腸道黏液層越厚越滑，令大便可以用更高速度滑出，速戰速決避開天敵。',
    },
    ja: {
      title: '哺乳類の「12秒の法則」：ゾウも犬もうんち時間はほぼ同じ！',
      body: '米ジョージア工科大学の研究で、犬からゾウまでほとんどの哺乳類が約12秒で排便することが判明！体が大きいほど腸の粘液層が厚く滑らかになり、素早く済ませて外敵を避けるのです。',
    },
    en: {
      title: 'The 12-second rule: dogs and elephants take the same time to poop!',
      body: 'Georgia Tech physicists discovered most mammals—from dogs to elephants—finish pooping in ~12 seconds. Larger animals produce thicker slippery gut mucus so huge loads slide out just as fast!',
    },
  },
  {
    id: 'penguin_space',
    num: 26,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#0F172A', '#1D4ED8'], icon: '🛰️', icon2: '🐧', tag: 'SPACE VIEW', accent: '#38BDF8', dark: true },
    'zh-HK': {
      title: '南極企鵝痾屎多到連外太空衛星都影得一清二楚！',
      body: '白雪雪嘅南極冰原上，成群帝王企鵝留低嘅啡紅色糞便斑點超級顯眼！英國南極調查局科學家靠分析衛星相入面嘅「企鵝屎漬」，先後新發現咗幾十個從未記錄嘅企鵝聚落。',
    },
    ja: {
      title: '南極のペンギンのうんち、宇宙の人工衛星からも丸見え！',
      body: '真っ白な南極の氷原に残るペンギンの赤茶色のフン跡は、宇宙からでもはっきり確認できます。科学者たちはこの衛星写真を手がかりに、未知のペンギン繁殖地を次々と発見しています！',
    },
    en: {
      title: 'Antarctic penguin poop is so massive it’s visible from space!',
      body: 'Huge brownish-pink guano stains stand out sharply against pure white Antarctic ice. Scientists have actually discovered dozens of hidden emperor penguin colonies by spotting their poop via satellite!',
    },
  },
  {
    id: 'penguin_cannon',
    num: 27,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#E0F2FE', '#BAE6FD'], icon: '🐧', icon2: '💨', tag: '40+ CM!', accent: '#0284C7', motif: 'wave' },
    'zh-HK': {
      title: '企鵝係自然界「遠程炮手」，可以將屎射出逾 40 厘米遠！',
      body: '阿德利企鵝孵蛋時唔想離開個竇，又唔想整污糟自己，就會翹高屁股用強大腹壓以拋物線將屎射到巢外幾十厘米遠——呢項企鵝排便流體力學研究仲攞埋搞笑諾貝爾獎！',
    },
    ja: {
      title: 'ペンギンは自然界の「大砲」？フンを40cm以上も噴射！',
      body: 'アデリーペンギンは巣を汚さず卵を守るため、お尻を突き出して高い圧力でフンを遠くへ飛ばします。この圧力計算の研究はイグ・ノーベル賞を受賞しました！',
    },
    en: {
      title: 'Penguins fire projectile poop over 40 cm to keep their nests clean!',
      body: 'Adélie and chinstrap penguins stay on their eggs and blast poop in a clean arc far beyond the nest rim. The fluid-dynamics study measuring their rectal pressure even won an Ig Nobel Prize!',
    },
  },
  {
    id: 'whale_carbon',
    num: 28,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#DBEAFE', '#99F6E4'], icon: '🐳', icon2: '🌿', tag: 'CO₂ HERO', accent: '#0D9488', motif: 'wave' },
    'zh-HK': {
      title: '抹香鯨嘅屎竟然係地球海洋嘅「抗暖化神器」！？',
      body: '鯨魚喺深海搵食後游上水面排便，糞便含豐富鐵質同氮質，為表層浮游植物提供頂級肥料。浮游植物大量繁殖吸收幾十萬噸二氧化碳，幫地球大大減緩暖化！',
    },
    ja: {
      title: 'クジラのうんちは地球を救う「海のスーパー肥料」！',
      body: '深海でエサを食べたクジラが海面付近で出すフンには鉄分や窒素がたっぷり。これが植物プランクトンを増やし、大量のCO₂を吸収して温暖化対策に貢献しているんです！',
    },
    en: {
      title: 'Whale poop helps fight climate change!',
      body: 'Whales feed deep down and release iron-rich plumes of poop near the sunlit surface. This super-fertilizer sparks massive phytoplankton blooms that soak up hundreds of thousands of tons of CO₂!',
    },
  },
  {
    id: 'bird_white_poop',
    num: 29,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#F1F5F9', '#E0F2FE'], icon: '🐦', icon2: '💧', tag: 'URIC ACID', accent: '#0284C7' },
    'zh-HK': {
      title: '點解雀仔屎係白色？原來白色嗰層係佢哋嘅「尿」！',
      body: '雀仔為咗減輕飛行重量唔會儲尿，所以將尿液濃縮成白色糊狀尿酸，連埋中間深色嘅糞便一齊經泄殖腔排出。滴落你架車嗰嚿白色嘢，其實係「二合一」傑作！',
    },
    ja: {
      title: '鳥のフンが白いのは、実は「おしっこ」だった！',
      body: '空を飛ぶ鳥は体を軽くするため膀胱を持たず、尿を白いペースト状の尿酸にして黒い便と一緒にまとめて排出します。白い部分の正体はおしっこなんです！',
    },
    en: {
      title: 'The white part of bird poop is actually bird pee!',
      body: 'To stay light for flight, birds don’t store liquid urine. Instead they convert waste into white uric-acid paste and drop it together with dark feces—making every splat a 2-in-1 combo.',
    },
  },
  {
    id: 'koala_pap',
    num: 30,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#DCFCE7', '#E0F2FE'], icon: '🐨', icon2: '🌿', tag: 'GUT STARTER', accent: '#16A34A' },
    'zh-HK': {
      title: '樹熊 BB 成長必經一關：食阿媽痾嘅「特製軟屎」！',
      body: '尤加利葉有毒又難消化，剛出世嘅樹熊 BB 腸內冇分解毒素嘅細菌。斷奶前阿媽會特登排出營養豐富嘅綠色軟便（Pap）俾 BB 食，傳承全套「解毒腸道益生菌」！',
    },
    ja: {
      title: 'コアラの赤ちゃんは離乳食に「ママの特製うんち」を食べる！',
      body: 'ユーカリの葉には毒があり、赤ちゃんコアラはまだ消化できません。そこでママが特別な軟便「パップ」を食べさせ、毒を分解する腸内細菌をプレゼントするんです！',
    },
    en: {
      title: 'Baby koalas eat their mom’s special poop to survive!',
      body: 'Eucalyptus leaves are toxic and tough to digest. Before weaning, koala moms produce a nutrient-rich soft stool called “pap” to pass down the essential gut microbes joeys need to eat leaves.',
    },
  },
  {
    id: 'panda_40_times',
    num: 31,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#ECFCCB', '#DCFCE7'], icon: '🐼', icon2: '🎋', tag: '40× / DAY', accent: '#15803D' },
    'zh-HK': {
      title: '大熊貓每日要痾成 40 次屎，聞落仲似青草竹香！？',
      body: '大熊貓本質仲係食肉獸腸道，吸收竹葉營養效率極低，所以每日食足十幾個鐘竹子，同時排便約 40 次（逾 20 公斤）！因為幾乎全係未消化竹纖維，所以唔臭仲帶清香！',
    },
    ja: {
      title: 'ジャイアントパンダは1日約40回もうんち！しかも竹の香り！？',
      body: 'パンダは竹の消化効率が低いため、1日中食べ続けて1日約40回（20kg超）も排便します。ほとんどが未消化の竹繊維なので臭くなく、爽やかな青草のような香りなんです！',
    },
    en: {
      title: 'Giant pandas poop up to 40 times a day—and it smells like fresh grass!',
      body: 'Because bamboo is low in nutrients and hard for pandas to absorb, they eat almost nonstop and drop ~40 fibrous poops daily. Packed mostly with bamboo fibers, it barely smells at all!',
    },
  },
  {
    id: 'civet_coffee',
    num: 32,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#FDE68A'], icon: '☕', icon2: '🐾', tag: 'KOPI LUWAK', accent: '#B45309', motif: 'poop' },
    'zh-HK': {
      title: '全球最貴咖啡之一「貓屎咖啡」，真係由麝香貓屎度執出嚟！',
      body: '印尼「貓屎咖啡」（Kopi Luwak）嘅咖啡豆經椰子貓吞落肚，果肉被消化而咖啡豆經過腸道酵素發酵後完整排出，再徹底洗淨烘焙。記得揀野生認證，保護小動物！',
    },
    ja: {
      title: '世界最高級コーヒー「コピ・ルアク」はジャコウネコのうんち由来！',
      body: 'ジャコウネコが食べたコーヒーの実のうち、消化されず腸内の酵素で発酵して排出された豆を丁寧に洗浄・焙煎したもの。苦味がまろやかになると珍重されています。',
    },
    en: {
      title: 'One of the world’s priciest coffees is harvested from civet poop!',
      body: 'Kopi Luwak is made from coffee cherries eaten and passed by Asian palm civets. Digestive enzymes ferment the beans slightly inside the gut before they’re collected, washed, and roasted.',
    },
  },
  {
    id: 'hippo_propeller',
    num: 33,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#E0F2FE', '#FCE7F3'], icon: '🦛', icon2: '🌀', tag: 'HELICOPTER', accent: '#BE185D' },
    'zh-HK': {
      title: '河馬痾屎會瘋狂高速甩尾，將屎打到四圍飛嚟霸地盤！',
      body: '雄性河馬一排便就會好似直升機螺旋槳咁左右高速擺動條短尾，將糞便同尿液均勻射向周圍幾米遠嘅草叢同河岸，話晒俾全條河知：「呢度係我地頭！」',
    },
    ja: {
      title: 'カバはうんちの瞬間、しっぽをプロペラ回転させて周囲に撒き散らす！',
      body: 'オスのカバは排便と同時に短いしっぽを高速でブンブン振り回し、フンを数メートル四方に飛ばします。これは立派な縄張りアピールと求愛のサインなんです！',
    },
    en: {
      title: 'Hippos spin their tails like propellers to fling poop everywhere!',
      body: 'Called “muck-spreading,” male hippos whip their stubby tails at high speed while pooping, spraying territory markers meters across riverbanks to warn rivals and impress mates.',
    },
  },
  {
    id: 'rabbit_eat_poop',
    num: 34,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#DCFCE7'], icon: '🐰', icon2: '🥕', tag: '2× DIGEST', accent: '#16A34A' },
    'zh-HK': {
      title: '兔仔每日都會「回收再食」自己夜晚痾出嚟嘅軟屎！',
      body: '兔仔其實會痾兩種屎：一種係乾硬圓粒，另一種係深色亮面、充滿維他命 B 同益生菌嘅「盲腸便」。兔仔直接由屁股食返落肚做二次消化，先吸收到全部草料營養！',
    },
    ja: {
      title: 'ウサギは栄養満点の「特製うんち」を毎日食べ直している！',
      body: 'ウサギはコロコロの硬い便とは別に、ビタミンや善玉菌が詰まった柔らかい「盲腸便」を出します。これをそのまま食べて二度消化することで草の栄養をムダなく吸収するのです！',
    },
    en: {
      title: 'Rabbits eat their own special nutrient poop every day!',
      body: 'Alongside dry round pellets, rabbits pass soft shiny clusters called cecotropes packed with B vitamins and gut bacteria. Re-eating them lets rabbits extract maximum nutrition from grass.',
    },
  },
  {
    id: 'dung_beetle_milkyway',
    num: 35,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#0F172A', '#312E81'], icon: '🪲', icon2: '🌌', tag: 'MILKY WAY', accent: '#A78BFA', dark: true, motif: 'poop' },
    'zh-HK': {
      title: '糞金龜推住粒屎行夜路，竟然係靠「銀河星光」導航！',
      body: '瑞典隆德大學研究發現，非洲夜行糞金龜推住大便球走直線避開對手搶食時，就算冇月亮，佢哋都可以望住夜空嘅銀河光帶做天然 GPS！呢項研究亦奪得搞笑諾貝爾獎。',
    },
    ja: {
      title: 'フンコロガシは「天の川」をGPSにしてうんち玉を転がす！',
      body: 'スウェーデンの大学の研究で、夜行性のフンコロガシは月のない夜でも天の川の光の帯を目印にまっすぐ糞玉を運ぶことが判明！イグ・ノーベル賞を受賞しました。',
    },
    en: {
      title: 'Dung beetles navigate by the Milky Way while rolling poop!',
      body: 'Researchers discovered that nocturnal African dung beetles orient themselves using the starry band of the Milky Way to roll their precious dung balls in a straight line away from rivals!',
    },
  },
  {
    id: 'elephant_paper',
    num: 36,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#E7E5E4'], icon: '🐘', icon2: '📄', tag: '50 KG/DAY', accent: '#B45309' },
    'zh-HK': {
      title: '大象每日痾逾 50 公斤高纖屎，可以造出完全唔臭嘅「象屎紙」！',
      body: '大象腸胃只消化到一半植物纖維，所以排泄物滿佈長纖維。泰國同斯里蘭卡工坊將象屎高溫煲煮洗淨打漿，一隻象一日嘅屎就可以造出逾百張環保手工紙，完全零臭味！',
    },
    ja: {
      title: 'ゾウは1日50kg以上排便！臭わないエコな「ゾウうんち紙」に変身！',
      body: 'ゾウのフンは未消化の植物繊維がたっぷり。タイやスリランカでは煮沸・洗浄してパルプにし、木を切らずに丈夫で無臭のエコペーパーを作る工房が大人気です！',
    },
    en: {
      title: 'Elephant poop is turned into totally odor-free eco paper!',
      body: 'Elephants drop over 50 kg of fiber-rich dung daily. Workshops in Thailand and Sri Lanka boil, wash, and pulp those plant fibers into sturdy, completely scent-free handmade stationery!',
    },
  },
  {
    id: 'bat_gunpowder',
    num: 37,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#1E293B', '#475569'], icon: '🦇', icon2: '💥', tag: 'GUANO', accent: '#F59E0B', dark: true },
    'zh-HK': {
      title: '歷史上蝙蝠屎同海鳥糞竟然係造火藥嘅搶手戰略物資！',
      body: '蝙蝠洞同海島堆積千年嘅鳥糞石（Guano）含有超高濃度硝酸鉀（硝石），係古代同 19 世紀製造黑火藥同化肥嘅關鍵原料，南美甚至為搶海鳥糞島爆發過戰爭！',
    },
    ja: {
      title: '歴史上、コウモリや海鳥のフンは火薬を作る重要資源だった！',
      body: '洞窟や島に堆積したフン（グアノ）には火薬の原料となる硝石やリンが豊富。19世紀には肥料や火薬のため世界中で争奪戦が起き、戦争にまで発展しました！',
    },
    en: {
      title: 'Bat and seabird poop once powered gunpowder—and sparked wars!',
      body: 'Aged bat and seabird droppings (guano) are packed with nitrates used for fertilizer and black gunpowder. In the 19th century, nations literally fought wars over guano-covered islands!',
    },
  },
  {
    id: 'bee_clean_hive',
    num: 38,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#FEF9C3', '#FDE68A'], icon: '🐝', icon2: '🍯', tag: 'ULTRA CLEAN', accent: '#CA8A04' },
    'zh-HK': {
      title: '蜜蜂有極度潔癖：成世都堅持飛出蜂巢先會痾屎！',
      body: '蜜蜂幼蟲階段幾乎唔排便，長大做工蜂後亦絕唔會整污糟蜂巢同蜂蜜！每逢天氣回暖，成群工蜂會特登飛出去進行「清潔飛行」，喺半空集體解決先返歸。',
    },
    ja: {
      title: 'ミツバチは超キレイ好き！巣の中では絶対にうんちしない！',
      body: '働きバチは巣やハチミツを清潔に保つため、冬の間ずっと我慢し、暖かい日に一斉に外へ飛び出して空中で用を足す「脱糞飛行」を行うんです！',
    },
    en: {
      title: 'Honeybees refuse to poop inside their hive!',
      body: 'Obsessively hygienic, worker bees hold it in through cold spells and wait for a warm day to take a dedicated “cleansing flight” outdoors so their honeycombs stay spotless.',
    },
  },
  {
    id: 'bat_upside_down',
    num: 39,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#1E1B4B', '#312E81'], icon: '🦇', icon2: '🔄', tag: '180° FLIP', accent: '#818CF8', dark: true },
    'zh-HK': {
      title: '蝙蝠平時倒吊瞓覺，想痾屎點算？佢會特登反轉 180°！',
      body: '如果倒吊直接痾咪淋落自己塊面？聰明嘅蝙蝠想解決時會醒目地轉身，用前翼隻拇指爪勾住岩壁變成「頭上腳下」姿態，痾完抖一抖先再倒吊瞓返！',
    },
    ja: {
      title: '逆さ吊りのコウモリはどうやってうんちする？答えは「180度反転」！',
      body: '逆さまのまま出したら顔にかかってしまいますよね。実はコウモリは用を足す時だけクルッと向きを変え、翼の親指でぶら下がって頭を上にしてからスッキリするんです！',
    },
    en: {
      title: 'Upside-down bats flip right-side up just to poop!',
      body: 'Gravity would make pooping upside down a disaster. Instead, bats wake up, grab the rock with their wing thumbs, flip head-up, do their business cleanly, and flip back to sleep!',
    },
  },
  {
    id: 'caterpillar_shoot',
    num: 40,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#DCFCE7', '#BEF264'], icon: '🐛', icon2: '🎯', tag: '1 METER!', accent: '#15803D' },
    'zh-HK': {
      title: '有種毛毛蟲為咗隱身避敵，會將屎彈射飛出超過 1 米外！',
      body: '銀斑弄蝶嘅毛毛蟲識得利用體液壓力將一粒粒糞便以時速近 5 公里「彈射」到相當於自己身長 40 倍遠嘅地方，令靠屎味追蹤嘅寄生蜂完全搵唔到佢匿喺邊塊葉！',
    },
    ja: {
      title: '天敵にバレないため、うんちを1m先まで弾き飛ばすイモムシ！',
      body: 'セセリチョウの仲間の幼虫は、匂いで居場所を探るハチを欺くため、体長の約40倍もの距離（1m以上！）までフンを高速で弾き飛ばすスゴ技を持っています！',
    },
    en: {
      title: 'Some caterpillars catapult their poop over a meter away!',
      body: 'Silver-spotted skipper caterpillars use hydrostatic pressure to launch poop pellets up to 40 times their body length—hiding their scent trail from hungry predatory wasps!',
    },
  },
  {
    id: 'otter_spraint',
    num: 41,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#CCFBF1', '#E0F2FE'], icon: '🦦', icon2: '🍵', tag: 'SPRAINT', accent: '#0D9488' },
    'zh-HK': {
      title: '水獺啲屎唔止唔算好臭，仲有少少似茉莉花茶同魚味！？',
      body: '水獺嘅糞便有個專屬英文名「Spraint」，入面混有肛門腺分泌物，唔少自然學家形容聞落似魚腥夾雜淡淡茉莉花茶香！佢哋會擺喺河邊大石上當作「社交留言板」。',
    },
    ja: {
      title: 'カワウソのうんちは「ジャスミン茶」っぽい香り！？',
      body: 'カワウソのフンは「スプレイント」と呼ばれ、独特の分泌物が混ざるため「魚とジャスミン茶を混ぜた香り」と評されます。川辺の石に置いて仲間と情報交換するんです！',
    },
    en: {
      title: 'Otter poop has its own name—and smells faintly like jasmine tea!',
      body: 'Called “spraint,” otter droppings carry distinctive scent glands often described by naturalists as fishy jasmine tea. Otters leave them on riverside rocks like social-media status updates!',
    },
  },
  {
    id: 'whale_ambergris',
    num: 42,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#E0E7FF'], icon: '🐋', icon2: '✨', tag: 'AMBERGRIS', accent: '#6366F1' },
    'zh-HK': {
      title: '頂級香水珍寶「龍涎香」，其實係抹香鯨腸道嘅排泄物！',
      body: '抹香鯨食咗大量深海魷魚，堅硬嘅魷魚嘴會被腸道分泌嘅蠟質包住再排出。呢嚿蠟塊喺大海漂浮曬足幾年後，臭味會神奇轉化成迷人甜木香，身價貴過黃金！',
    },
    ja: {
      title: '高級香水の宝石「龍涎香」はマッコウクジラの腸の排泄物！',
      body: 'クジラが食べたイカの硬いくちばしを腸内のワックス成分が包み込んで排出された塊。海を何年も漂ううちに上品で甘い香りへと熟成し、金以上の高値がつくことも！',
    },
    en: {
      title: 'Luxury perfume treasure “ambergris” comes from sperm whale guts!',
      body: 'To protect their intestines from sharp squid beaks, sperm whales coat them in a waxy secretion and pass it out. Aged for years in salty seawater, it turns sweet and worth more than gold!',
    },
  },
  {
    id: 'dog_north_south',
    num: 43,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#DCFCE7'], icon: '🐕', icon2: '🧭', tag: 'N ↕ S', accent: '#059669' },
    'zh-HK': {
      title: '科學研究發現：狗仔痾屎時竟然鍾意對準「地球南北磁軸」！',
      body: '德國同捷克團隊追蹤 70 隻狗、記錄逾 1,800 次排便，發現喺地磁穩定嗰陣，狗仔轉完圈蹲低嘅方向明顯偏好南北軸線，唔鍾意東西向——原來汪星人內置指南針！',
    },
    ja: {
      title: '犬はうんちする時、地球の「南北の磁場」に体を合わせる！？',
      body: 'ドイツとチェコの研究チームが70匹の犬を2年間観察した結果、地磁気が安定している時は犬が南北方向に体を揃えて排便する傾向を発見！犬には天然コンパスがあるのかも？',
    },
    en: {
      title: 'Dogs prefer to align North–South with Earth’s magnetic field to poop!',
      body: 'After tracking 70 dogs across 1,800+ poops over two years, researchers found dogs consistently align their bodies along Earth’s North–South magnetic axis whenever geomagnetic fields are calm!',
    },
  },
  {
    id: 'fish_reef_fertilizer',
    num: 44,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#CFFAFE', '#BAE6FD'], icon: '🐠', icon2: '🪸', tag: 'REEF FOOD', accent: '#0284C7', motif: 'wave' },
    'zh-HK': {
      title: '珊瑚礁熱帶魚嘅尿同屎，係養大成片珊瑚礁嘅天然營養液！',
      body: '熱帶清澈海水其實好缺養分，全靠群居喺珊瑚礁嘅魚仔不停排出富含氮同磷嘅排泄物，珊瑚先至可以生得又密又靚——海底其實日日都上演緊生態大循環！',
    },
    ja: {
      title: 'サンゴ礁を育てているのは、熱帯魚の「うんちとおしっこ」！',
      body: '透明度の高い南国の海は実は栄養が少なめ。サンゴの周りに集まる熱帯魚たちの排泄物が窒素やリンを供給し、美しいサンゴ礁の成長を支えているんです！',
    },
    en: {
      title: 'Coral reefs stay vibrant thanks to tropical fish poop and pee!',
      body: 'Crystal-clear tropical seas are surprisingly nutrient-poor. Schools of reef fish constantly release nitrogen- and phosphorus-rich waste that acts as vital liquid fertilizer for growing corals!',
    },
  },
  {
    id: 'dinosaur_public_toilet',
    num: 45,
    cat: 'animal',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#FED7AA'], icon: '🦕', icon2: '🪨', tag: '240M YRS', accent: '#C2410C', motif: 'poop' },
    'zh-HK': {
      title: '地球最古老嘅「公廁」喺 2.4 億年前，係史前巨獸共用大便區！',
      body: '古生物學家喺阿根廷發掘出一個 2.4 億年前嘅超級「史前公廁」，面積橫跨幾百平方米，堆滿成千上萬嚿巨型草食動物（二齒獸）一齊去同一地點留低嘅糞便化石！',
    },
    ja: {
      title: '地球最古の「公衆トイレ」は2億4千万年前の恐竜時代！',
      body: 'アルゼンチンで発見された2.4億年前の遺跡には、サイほどの大きさの古代草食動物たちが集団で同じ場所をトイレにして残した数千個もの巨大な糞化石が眠っています！',
    },
    en: {
      title: 'Earth’s oldest “public toilet” is 240 million years old!',
      body: 'Paleontologists in Argentina uncovered a massive prehistoric communal latrine packed with thousands of giant fossilized poops—left by rhino-sized ancient herbivores sharing one giant bathroom!',
    },
  },

  // ===================== #46 - #66 (Toilet History & Culture) =====================
  {
    id: 'hk_gold_toilet',
    num: 46,
    cat: 'history',
    scene: 'gold_toilet',
    'zh-HK': {
      title: '全球最奢華「24K 純金馬桶」曾經喺香港展出，重逾 380 公斤！',
      body: '2001 年香港恆豐金業打造咗舉世矚目嘅「金廁所」，單計個純金座廁就用咗超過 380 公斤黃金，更創下健力士世界紀錄，當年吸引無數香港人同遊客排隊打卡！',
    },
    ja: {
      title: '世界一豪華な「純金トイレ」は香港に誕生！重さ380kg超の24金！',
      body: '2001年に香港の宝飾会社が製作した純金トイレは、便器だけで380kg以上の純金を使用しギネス世界記録に認定！当時、世界中から見物客が殺到しました。',
    },
    en: {
      title: 'The world’s most extravagant 24K solid-gold toilet was built in Hong Kong!',
      body: 'Crafted in Hong Kong in 2001, the famous Hall of Gold featured a working solid-gold toilet weighing over 380 kg—earning a Guinness World Record and drawing crowds from around the globe!',
    },
  },
  {
    id: 'iss_toilet_price',
    num: 47,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#0F172A', '#1E3A8A'], icon: '🚀', icon2: '💰', tag: '$23M USD', accent: '#FBBF24', dark: true },
    'zh-HK': {
      title: '國際太空站隻鈦金屬馬桶造價 2,300 萬美元，係宇宙最貴座廁！',
      body: 'NASA 喺 2020 年送上太空站嘅新一代鈦金屬真空馬桶（UWMS），重約 45 公斤但造價高達 2,300 萬美元（約 1.8 億港元），專為男女太空人更舒服使用同回收 90% 以上水份而設！',
    },
    ja: {
      title: '国際宇宙ステーションのトイレは1台約2,300万ドル（30億円超）！',
      body: 'NASAが2020年に打ち上げた新型チタン製宇宙トイレは、無重力でも男女ともに快適に使えるよう設計され、尿から水分を90%以上リサイクルする超ハイテク仕様です！',
    },
    en: {
      title: 'NASA’s newest space station toilet cost US$23 million!',
      body: 'Launched to the ISS in 2020, the sleek titanium Universal Waste Management System is lighter, better suited for female astronauts, and recycles over 90% of liquid waste back into clean water.',
    },
  },
  {
    id: 'first_flush_1596',
    num: 48,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#FDE68A'], icon: '👑', icon2: '🚽', tag: '1596 AJAX', accent: '#B45309' },
    'zh-HK': {
      title: '現代沖水馬桶嘅鼻祖，係 1596 年一位詩人為英女王發明！',
      body: '伊利沙伯一世嘅契仔、英國詩人 Sir John Harington 喺 1596 年設計出全球首個有水箱同閥門嘅沖水馬桶「Ajax」，不過因為當時仲未有 S 形存水彎防臭，要再等近二百年先普及！',
    },
    ja: {
      title: '現代の水洗トイレの元祖は、1596年に英国の詩人が女王のため発明！',
      body: 'エリザベス1世の名付け子だった詩人ジョン・ハリントンが1596年にタンク式水洗便器「エイジャックス」を考案。ただ防臭のS字管がなく、普及までさらに約200年かかりました。',
    },
    en: {
      title: 'The first modern flush toilet was invented by a poet for Queen Elizabeth I!',
      body: 'In 1596, poet Sir John Harington built “the Ajax,” a flushable toilet with a water tank and valve, for his godmother Queen Elizabeth I—though without an S-trap, odors delayed mass adoption!',
    },
  },
  {
    id: 'thomas_crapper_myth',
    num: 49,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#E7E5E4'], icon: '🔧', icon2: '🚽', tag: 'NOT INVENTOR!', accent: '#D97706' },
    'zh-HK': {
      title: '英文「Crapper」唔係因為 Thomas Crapper 發明馬桶，而係佢做咗馬桶大王！',
      body: '好多人誤會 19 世紀英國水喉匠 Thomas Crapper 發明沖水馬桶。其實馬桶早過佢二百年出現，但佢改良咗水箱浮球閥又大量印自己個名喺馬桶同渠蓋上，令一戰美軍記足成世！',
    },
    ja: {
      title: '英語でトイレを「クラッパー」と呼ぶのは発明者じゃなく名物社長の名！',
      body: '19世紀英国の配管工トーマス・クラッパーは水洗トイレの発明者ではありませんが、タンク部品を改良し自社名を大きく刻印して大ヒット！戦時中の米兵の間で広まりました。',
    },
    en: {
      title: 'Thomas Crapper didn’t invent the toilet—he was just its marketing king!',
      body: 'Though flush toilets existed centuries earlier, Victorian plumber Thomas Crapper perfected tank valves, built the first bathroom showroom, and stamped his name boldly on bowls—making it legendary!',
    },
  },
  {
    id: 'groom_of_stool',
    num: 50,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#FCE7F3', '#FEF3C7'], icon: '👑', icon2: '🧻', tag: 'TUDOR VIP', accent: '#BE185D' },
    'zh-HK': {
      title: '英國古代有份超搶手高薪肥缺叫「王室馬桶總管」！',
      body: '都鐸王朝時期「Groom of the Stool」專責服侍國王如廁、預備水同毛巾。聽落尷尬，但因為係少數可以日日同國王單獨傾密偈嘅人，全由貴族爭崩頭，權力大到可以左右朝政！',
    },
    ja: {
      title: '中世イングランドの超エリート官職は「国王のおトイレ係」！',
      body: 'テューダー朝の「グルーム・オブ・ザ・ストゥール」は王の排便に付き添う役職。毎日王と二人きりで話せる特権ポジションだったため、貴族たちがこぞって狙う超人気職でした！',
    },
    en: {
      title: 'In Tudor England, the King’s “Groom of the Stool” was a dream VIP job!',
      body: 'Assisting the monarch at the royal toilet sounds awkward, yet it meant daily private one-on-one time with the King. Noblemen fought fiercely for this hugely powerful, well-paid post!',
    },
  },
  {
    id: 'london_great_stink',
    num: 51,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#ECFCCB', '#FEF3C7'], icon: '🏛️', icon2: '💨', tag: '1858 LONDON', accent: '#65A30D' },
    'zh-HK': {
      title: '1858 年倫敦「大惡臭」臭到議會休會，結果催生現代下水道！',
      body: '1858 年夏天異常酷熱，吸納晒全城排泄物嘅泰晤士河發出恐怖惡臭，連河邊國會大廈用漂白水浸窗簾都頂唔順！結果政府火速批錢起龐大現代下水道，徹底改寫倫敦衛生史。',
    },
    ja: {
      title: '1858年ロンドン「大悪臭事件」で議会が休会→近代下水道が誕生！',
      body: '猛暑の1858年夏、汚水が流れ込むテムズ川の悪臭が耐えられず英国議会が大パニックに。この事件がきっかけで巨大な近代下水道網が整備され、ロンドンの衛生が劇的に改善しました！',
    },
    en: {
      title: 'London’s “Great Stink” of 1858 forced Parliament to invent modern sewers!',
      body: 'During a scorching 1858 summer, sewage in the River Thames smelled so horrific that Parliament couldn’t bear meeting—prompting an urgent megaproject that created London’s iconic sewer network!',
    },
  },
  {
    id: 'spend_a_penny',
    num: 52,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#E0F2FE'], icon: '🪙', icon2: '🚽', tag: '1 PENNY', accent: '#B45309' },
    'zh-HK': {
      title: '英國人話去廁所叫「Spend a penny」，源自 1851 年收費公廁！',
      body: '1851 年倫敦萬國博覽會首度引入收費沖水公廁，入場費正正係 1 便士（1 Penny），附送乾淨毛巾同梳，博覽會期間竟然吸引逾 82 萬人次排隊體驗，仲成為流傳至今嘅俚語！',
    },
    ja: {
      title: '英語でトイレを「1ペニー使う」と言うのは1851年の万博が由来！',
      body: '1851年のロンドン万博で世界初の有料水洗公衆トイレが登場し、利用料がちょうど1ペニーでした。82万人以上が利用した大ヒットから、今もトイレの婉曲表現として使われています！',
    },
    en: {
      title: 'The British phrase “spend a penny” comes from an 1851 public toilet!',
      body: 'At London’s 1851 Great Exhibition, engineer George Jennings debuted public flushing toilets charging one penny per visit. Over 820,000 visitors lined up—and the cheeky idiom stuck forever!',
    },
  },
  {
    id: 'psycho_first_flush',
    num: 53,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#18181B', '#3F3F46'], icon: '🎬', icon2: '🚽', tag: '1960 PSYCHO', accent: '#F43F5E', dark: true },
    'zh-HK': {
      title: '1960 年希治閣《觸目驚心》係荷里活首次拍出「馬桶沖水」畫面！',
      body: '舊時荷里活電檢條例認為馬桶太唔雅觀，連沖水聲都嚴禁播放！希治閣堅持為劇情撕碎紙條沖走證據，破天荒喺大銀幕播出馬桶沖水一幕，當時震驚晒成班審查官同觀眾！',
    },
    ja: {
      title: '1960年ヒッチコック映画『サイコ』がハリウッド初の「トイレ水洗シーン」！',
      body: '当時の厳格な映画倫理規定では便器を流す映像すらタブー。ヒッチコックは証拠隠滅の重要シーンとして押し切り、大スクリーンで初めてトイレを流して世間を驚かせました！',
    },
    en: {
      title: 'Hitchcock’s Psycho (1960) shocked Hollywood with the first on-screen flush!',
      body: 'Strict Hollywood censorship codes once treated toilets as indecent. Alfred Hitchcock broke the taboo by filming a torn note swirling down a flushing bowl—outraging censors and making cinema history!',
    },
  },
  {
    id: 'edo_night_soil',
    num: 54,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#DCFCE7'], icon: '🏯', icon2: '🌾', tag: 'EDO GOLD', accent: '#B45309' },
    'zh-HK': {
      title: '江戶時代日本大城市嘅人屎超值錢，甚至可以幫業主抵租金！',
      body: '17 至 19 世紀江戶（東京）同大阪農民爭住出銀兩買城市人嘅糞便做有機肥料。當年包租公甚至鍾意租客食得好啲、人多啲，因為收集返嚟嘅「下肥」夠幫補成棟屋租！',
    },
    ja: {
      title: '江戸時代のうんちは超お宝！長屋の大家さんの大事な副収入だった！',
      body: '江戸や大坂では人の排泄物が農作物の高級肥料「下肥」として高値で売買されていました。住人が多いほど儲かるため、大家さんは店子の家賃を安くできたほどなんです！',
    },
    en: {
      title: 'In Edo-period Japan, human poop was so valuable it helped pay rent!',
      body: 'Farmers in 18th-century Tokyo and Osaka paid silver to buy city dwellers’ waste as prized organic fertilizer. Landlords loved big households because selling “night soil” boosted their income!',
    },
  },
  {
    id: 'otohime_edo',
    num: 55,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#FCE7F3', '#E0F2FE'], icon: '🎵', icon2: '💧', tag: 'OTOHIME', accent: '#DB2777' },
    'zh-HK': {
      title: '日本公廁「音姬」嘅祖先，竟然係江戶時代貴族用嘅「消音壺」！',
      body: '今日日本女廁流行電子流水聲「音姬」嚟遮蓋尷尬聲兼慳水；其實早喺江戶時代，貴族小姐如廁時會叫侍女拔開水壺木塞放水做流水聲（「音消し壺」），優雅足幾百年！',
    },
    ja: {
      title: 'トイレの「音姫」のご先祖様は、江戸時代の「音消し壺」！',
      body: '用を足す音を隠す日本の「音姫」。実は江戸時代の大奥や武家の奥様も、侍女に水壺の栓を抜かせて流水音を鳴らす「音消し壺」を使っていたんです。歴史が深い！',
    },
    en: {
      title: 'Japan’s “Sound Princess” flush-masking gadget dates back to Edo pots!',
      body: 'Modern Japanese restrooms play electronic flush sounds (Otohime) to mask noise and save water—inspired by Edo-era noblewomen whose maids unplugged water jars (“otokeshi pots”) for privacy!',
    },
  },
  {
    id: 'zen_silent_toilet',
    num: 56,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#F5F5F4', '#DCFCE7'], icon: '⛩️', icon2: '🤫', tag: 'ZEN TOILET', accent: '#15803D' },
    'zh-HK': {
      title: '京都東福寺保存日本最古老廁所「東司」，入面竟然嚴禁講嘢！',
      body: '建於室町時代嘅東福寺「東司」被列為日本重要文化財，入面係一排百人共用長廊蹲廁；禪宗將廁所、浴室同禪堂並列「三默道場」，連痾屎都係靜心修行一部分！',
    },
    ja: {
      title: '京都・東福寺の日本最古のトイレ「東司」は私語厳禁の修行の場！',
      body: '室町時代に建てられた重要文化財の共同トイレ「東司（とうす）」。禅宗では禅堂・浴室と並ぶ「三黙道場」とされ、用を足す時間さえも静かに心と向き合う修行なのです！',
    },
    en: {
      title: 'Japan’s oldest surviving toilet at a Kyoto Zen temple forbids talking!',
      body: 'Built in the 14th century at Tofuku-ji Temple, the historic Tosu communal toilet is one of the “Three Silent Halls” alongside the meditation hall—treating every visit as quiet Zen practice!',
    },
  },
  {
    id: 'ancient_china_toilet_paper',
    num: 57,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#FEE2E2'], icon: '📜', icon2: '🧻', tag: '589 AD CHINA', accent: '#DC2626' },
    'zh-HK': {
      title: '人類最早用「紙」抹屁股嘅記載出現喺 6 世紀中國，早西方逾千年！',
      body: '南北朝顏之推喺公元 589 年《顏氏家訓》寫道「有五經詞義及賢達姓名，不敢穢用」，證明當時中國已用廢紙如廁；去到明朝宮廷更設有專廠，每年為皇室特製幾十萬張香軟草紙！',
    },
    ja: {
      title: '世界最古のトイレットペーパー記録は6世紀の中国！西洋より千年早い！',
      body: '589年の中国の書物に「聖人の名が書かれた紙はトイレで使わない」と記され、すでに紙で拭く習慣があったことが判明。明の時代には皇帝専用の香り付き高級紙まで量産されました！',
    },
    en: {
      title: 'China used toilet paper over 1,000 years before the West!',
      body: 'In 589 AD, Chinese scholar Yan Zhitui wrote against using paper bearing sages’ names for toilet purposes—proving paper wiping was already common! Ming emperors even had perfumed sheets mass-produced.',
    },
  },
  {
    id: 'ancient_china_chuugi',
    num: 58,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#ECFCCB'], icon: '🎋', icon2: '🪵', tag: 'CHUUGI', accent: '#B45309' },
    'zh-HK': {
      title: '廁紙未普及前，古代中國同日本人都係用「木片／竹片」刮乾淨！',
      body: '呢支磨到好滑嘅小木條或竹條叫「廁籌」（日文稱「籌木」），喺絲綢之路驛站同日本奈良遺址都有大量出土。好在現代人已經有雙層三層柔韌廁紙！',
    },
    ja: {
      title: '紙が普及する前、日本や中国では「籌木（ちゅうぎ）」という木のヘラで拭いた！',
      body: '奈良時代などの遺跡から大量に見つかる細長い木の棒「籌木」。滑らかに削った木片や竹片で拭き取っていました。今のふわふわトイレットペーパーのありがたみが身に染みますね！',
    },
    en: {
      title: 'Before toilet paper, ancient East Asia used smooth wooden spatulas!',
      body: 'Known as “cechou” in China and “chuugi” in Japan, polished bamboo or wooden sticks have been unearthed at Silk Road and Nara-era sites—used for scraping clean centuries before soft rolls existed!',
    },
  },
  {
    id: 'medieval_castle_garderobe',
    num: 59,
    cat: 'history',
    scene: 'castle',
    'zh-HK': {
      title: '中世紀歐洲城堡嘅廁所係突喺城牆外面，直跌落護城河！',
      body: '去歐洲睇古堡時，外牆突咗出嚟嘅細石屋（Garderobe）其實就係古代廁所！座位下面係垂直空心坑，排泄物直接高空自由落體跌入護城河——順便防敵人爬牆攻城！',
    },
    ja: {
      title: '中世ヨーロッパのお城のトイレは外壁から飛び出し、お堀へ直行！',
      body: 'お城の石壁から突き出た小部屋「ガルデローブ」の正体はトイレ。穴の下はそのまま地面やお堀へ真っ逆さま！なんと敵の侵入を防ぐ効果もあったとか！？',
    },
    en: {
      title: 'Medieval castle toilets jutted out over the walls—straight into the moat!',
      body: 'Those cozy little stone boxes sticking out from castle walls (garderobes) had an open shaft dropping waste straight down into the moat—doubling as a nasty surprise for any wall-climbing invaders!',
    },
  },
  {
    id: 'roman_toilet_social',
    num: 60,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#E7E5E4'], icon: '🏛️', icon2: '🗣️', tag: 'NO WALLS!', accent: '#A16207' },
    'zh-HK': {
      title: '古羅馬公廁完全冇隔板，市民會一字排開邊痾屎邊傾偈！',
      body: '古羅馬大型公廁一次可以坐廿幾五十人，石櫈一個緊貼一個完全零私隱。不過羅馬人當佢係社交俱樂部，一邊解決一邊講八卦傾生意，甚至喺牆壁寫滿搞笑塗鴉！',
    },
    ja: {
      title: '古代ローマの公衆トイレは仕切りゼロ！みんなで並んでおしゃべり！',
      body: '数十人がズラリと横並びで座る石のベンチに仕切りは一切なし。でも当時のローマ人にとっては大事な社交場で、世間話や商談をしながら楽しく用を足していたんです！',
    },
    en: {
      title: 'Ancient Roman public toilets had ZERO dividers—they were social clubs!',
      body: 'Long stone benches seated 20 to 50 people elbow-to-elbow with no stalls at all. Romans happily chatted, traded gossip, closed deals, and even scratched jokes onto the bathroom walls!',
    },
  },
  {
    id: 'roman_toilet_gods',
    num: 61,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#EDE9FE'], icon: '⚡', icon2: '🏛️', tag: 'CLOACINA', accent: '#7C3AED' },
    'zh-HK': {
      title: '古羅馬人連廁所同下水道都有神拜，包括「下水道女神 Cloacina」！',
      body: '古羅馬非常重視排水衛生，特登喺羅馬廣場立祠供奉下水道女神 Cloacina，保佑大渠唔好塞、唔好爆沼氣；另外仲有農肥之神 Sterquilinus 添！',
    },
    ja: {
      title: '古代ローマには「下水道の女神クロアキナ」が祀られていた！',
      body: '巨大な下水道網を誇ったローマ人は、詰まりや悪臭を防ぐ守り神として女神クロアキナの神殿まで建立！トイレの安全は古代から神頼みするほど大事だったんです。',
    },
    en: {
      title: 'Ancient Romans worshipped Cloacina, the official Goddess of the Sewer!',
      body: 'So vital was Rome’s giant sewer system (Cloaca Maxima) that citizens built a shrine in the Roman Forum to Cloacina, Goddess of the Sewer, praying for smooth, clog-free city drains!',
    },
  },
  {
    id: 'scotland_5000yr',
    num: 62,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#E0F2FE', '#E7E5E4'], icon: '🪨', icon2: '🌊', tag: '5,000 YRS AGO', accent: '#0369A1' },
    'zh-HK': {
      title: '蘇格蘭 5,000 年前嘅新石器時代石屋，已經有室內排水廁所！',
      body: '比英國巨石陣仲要早嘅蘇格蘭 Skara Brae 史前村落，考古學家發現每間石屋都有舖樹皮防水嘅石製暗渠，由屋內小室直駁出大海排水——石器時代已經好識享受！',
    },
    ja: {
      title: '5,000年前のスコットランド石器時代村にもう「室内排水トイレ」が！',
      body: 'ストーンヘンジより古いスカラ・ブレイ遺跡の石造りの家々には、樹皮で防水加工した排水溝が海へと伸びる原始的な室内トイレが備わっていたことが発見されています！',
    },
    en: {
      title: '5,000-year-old Stone Age homes in Scotland already had indoor drain toilets!',
      body: 'Older than Stonehenge, the Neolithic village of Skara Brae in Orkney featured bark-lined stone drainage channels running from inside each house straight out to the sea!',
    },
  },
  {
    id: 'first_commercial_tp_1857',
    num: 63,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#DCFCE7'], icon: '📦', icon2: '🌿', tag: '1857 NYC', accent: '#059669' },
    'zh-HK': {
      title: '西方第一款商品廁紙喺 1857 年紐約面世，當時係盒裝仲加咗蘆薈！',
      body: '發明家 Joseph Gayetty 喺 1857 年推出「醫用廁紙」，一張張疊好入盒、加咗蘆薈精華，每張紙仲印住佢自己個大名做防偽！至於捲成一筒嘅卷裝廁紙要等到 1879 年先出現。',
    },
    ja: {
      title: '西洋初の市販トイレットペーパーは1857年発売、アロエ入りで箱詰め！',
      body: 'ニューヨークの発明家ガイエティが売り出した「薬用ペーパー」はロール型ではなく四角いシートの箱入り。なんと紙1枚ごとに自分の名前を印刷していたそうです！',
    },
    en: {
      title: 'The first commercial toilet paper (1857) came in flat boxes—with aloe!',
      body: 'New York inventor Joseph Gayetty sold boxed “Medicated Paper” infused with aloe and printed with his own name on every sheet. Perforated toilet paper rolls didn’t arrive until 1879!',
    },
  },
  {
    id: 'ancient_pomander',
    num: 64,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#FFE4E6', '#FEF3C7'], icon: '🍎', icon2: '✨', tag: '1ST FRESHENER', accent: '#E11D48' },
    'zh-HK': {
      title: '古代最早嘅廁所空氣清新劑：係一粒插滿丁香嘅石榴！',
      body: '喺噴霧香薰出現之前幾百年，歐洲人會將乾丁香密密麻麻插滿成個石榴或者香橙（Pomander），掛喺茅廁入面用辛香蓋過異味，睇落仲好似聖誕裝飾品！',
    },
    ja: {
      title: '世界最古のトイレ芳香剤は「クローブをびっしり刺したザクロ」！',
      body: 'スプレー消臭剤がなかった時代、ヨーロッパではザクロやオレンジに香辛料のクローブ（丁子）をびっしり刺した香り玉をトイレに吊るして臭いを和らげていました！',
    },
    en: {
      title: 'Early toilet air fresheners were pomegranates studded with cloves!',
      body: 'Long before aerosol sprays, people hung spiced “pomanders”—pomegranates or oranges pierced with dozens of aromatic cloves—inside privies to fight foul bathroom smells naturally.',
    },
  },
  {
    id: 'taiwan_toilet_restaurant',
    num: 65,
    cat: 'history',
    scene: 'diorama',
    art: { pal: ['#FCE7F3', '#FEF3C7'], icon: '🍦', icon2: '🚽', tag: 'TOILET CAFE', accent: '#DB2777', motif: 'poop' },
    'zh-HK': {
      title: '台灣真係有間爆紅「便所主題餐廳」，成個馬桶裝咖喱同雪糕！',
      body: '2004 年由台灣起家嘅「便所主題餐廳」將成間舖裝修成浴室：食客坐喺真馬桶蓋上面，用迷你蹲廁碗食朱古力軟雪糕同濃郁咖喱飯，視覺衝擊滿分，仲紅到去香港開過分店！',
    },
    ja: {
      title: '台湾発の大人気「便所テーマレストラン」はミニ便器でカレーとソフトクリーム！',
      body: '2004年に台湾で誕生した「モダン・トイレ」は、客席がすべて便座で器もミニ便器！チョコソフトやカレーを便器から食べるユーモア満点の演出で世界中から観光客が訪れます。',
    },
    en: {
      title: 'Taiwan’s famous Modern Toilet Restaurant serves curry in mini toilets!',
      body: 'Launched in 2004, this wildly popular themed eatery seats diners on acrylic toilet lids and serves chocolate soft-serve and curry inside miniature ceramic toilet bowls—hilarious and delicious!',
    },
  },
  {
    id: 'everest_poop_bags',
    num: 66,
    cat: 'history',
    scene: 'everest',
    'zh-HK': {
      title: '2024 年起攀登珠穆朗瑪峰，登山者必須自備「屎袋」帶返落山！',
      body: '珠峰高海拔常年零下幾十度，大便喺冰雪入面根本唔會分解，多年來累積成數以噸計「冰封黃金」。2024 年起尼泊爾當局規定所有登山客必須帶專用除臭分解屎袋，自己屎自己孭落山！',
    },
    ja: {
      title: '2024年からエベレスト登山は「うんち持ち帰り袋」が義務化！',
      body: '極寒のエベレスト高所では排泄物が分解されず長年凍ったまま残ってしまうのが大問題に。2024年より登山者は専用の消臭凝固バッグで自分の便を持ち帰ることがルール化されました！',
    },
    en: {
      title: 'Since 2024, Mount Everest climbers must pack their own poop back down!',
      body: 'Extreme freezing cold on Everest stops human waste from decomposing for decades. Nepal now requires climbers to carry special odor-solidifying poo bags and bring every gram back to Base Camp!',
    },
  },

  // ===================== #67 - #84 (Science & Engineering) =====================
  {
    id: 'poo_bus_uk',
    num: 67,
    cat: 'science',
    scene: 'poo_bus',
    'zh-HK': {
      title: '英國真係行過一架「大便巴士」，靠人類排泄物發酵燃氣開動！',
      body: '2015 年英國布里斯托推出 40 座「Bio-Bus」，全車靠污水廠用人類排泄物同廚餘發酵出嚟嘅生物甲烷驅動。一缸氣夠行 300 公里，大約相等於 5 個人全年排泄物嘅能量！',
    },
    ja: {
      title: 'イギリスを走った「うんちバス」は人の排泄物ガスで走行！',
      body: '2015年に英国ブリストルで運行された「バイオバス」は、下水や生ごみから作ったバイオメタンガスが燃料。1回の満タン（約5人分の1年分）で300kmも走れました！',
    },
    en: {
      title: 'The UK actually ran a real “Poo Bus” powered by human waste!',
      body: 'Bristol’s 40-seat Bio-Bus ran on biomethane gas generated from treated sewage and food waste. One full tank—roughly the annual waste of just five people—drove the bus up to 300 km!',
    },
  },
  {
    id: 'gut_microbiome_weight',
    num: 68,
    cat: 'science',
    scene: 'diorama',
    art: { pal: ['#EDE9FE', '#E0F2FE'], icon: '🦠', icon2: '⚖️', tag: '1–2 KG!', accent: '#7C3AED' },
    'zh-HK': {
      title: '你條腸入面住咗幾十萬億隻微生物，夾埋重約 1 至 2 公斤！',
      body: '人體腸道菌群由數以百計不同細菌組成，總數量同你全身細胞差唔多，總重量隨時拍得住一個成年人大腦！佢哋幫你消化食物、製造維他命，更直接影響免疫力。',
    },
    ja: {
      title: 'お腹の腸内細菌をぜんぶ集めると、なんと重さ約1〜2kg！',
      body: '私たちの腸には数十兆個もの微生物が暮らしていて、その合計の重さは人間の脳とほぼ同じくらい！消化やビタミン合成、免疫力まで支えてくれる頼もしい相棒です。',
    },
    en: {
      title: 'The trillions of microbes in your gut weigh up to 1–2 kilograms!',
      body: 'Your large intestine hosts tens of trillions of bacteria across hundreds of species—roughly matching the weight of an adult human brain while helping digest food and train your immune system!',
    },
  },
  {
    id: 'lifespan_20_years',
    num: 69,
    cat: 'science',
    scene: 'diorama',
    art: { pal: ['#ECFDF5', '#E0F2FE'], icon: '🚽', icon2: '❤️', tag: '+20 YEARS', accent: '#059669' },
    'zh-HK': {
      title: '現代馬桶同下水道，被醫學界票選為幫人類延壽約 20 年嘅頭號發明！',
      body: '《英國醫學期刊》曾經請全球醫護同讀者票選自 1840 年以來最偉大醫學突破，結果「衛生廁所與排污系統」力壓抗生素同疫苗奪冠，令霍亂同傷寒大減，大幅拉長人類平均壽命！',
    },
    ja: {
      title: '近代トイレと下水道は、人類の寿命を約20年延ばした「史上最大の医学革命」！',
      body: '英医学誌BMJの投票で、抗生物質やワクチンを抑えて堂々1位に選ばれたのは「衛生的なトイレと下水道」。感染症を激減させ、人類の寿命を大きく押し上げました！',
    },
    en: {
      title: 'Modern toilets and sewers added ~20 years to human life expectancy!',
      body: 'In a landmark British Medical Journal poll, doctors voted sanitation—clean water and flush toilets—the #1 medical milestone since 1840, beating even antibiotics and vaccines!',
    },
  },
  {
    id: 'phone_vs_toilet_germs',
    num: 70,
    cat: 'science',
    scene: 'diorama',
    art: { pal: ['#FEF2F2', '#FEF3C7'], icon: '📱', icon2: '🦠', tag: '10× GERMS!', accent: '#DC2626' },
    'zh-HK': {
      title: '你日日拎喺手嘅電話，表面細菌量隨時比馬桶板多出十倍！',
      body: '研究測試發現，馬桶板每日定時會用漂白水清潔兼冰涼光滑，細菌其實唔易大量繁殖；反而暖笠笠又成日跟埋入廁所嘅手機熒幕好少消毒，記得定時用酒精抹一抹！',
    },
    ja: {
      title: '毎日触るスマホの画面、実はトイレの便座より菌が10倍多いことも！',
      body: '便座はこまめに消毒されますが、温かくて指紋がついたスマホはトイレにも持ち込まれがちで滅多に除菌されません。遊び終わったらスマホもサッと拭いてあげよう！',
    },
    en: {
      title: 'Your smartphone often carries 10× more bacteria than a toilet seat!',
      body: 'Toilet seats get disinfected regularly and stay cool and dry, while warm phones go everywhere—including the bathroom—and rarely get wiped down. Give your screen a quick sanitize!',
    },
  },
  {
    id: 'first_cubicle_cleanest',
    num: 71,
    cat: 'science',
    scene: 'diorama',
    art: { pal: ['#ECFDF5', '#E0F2FE'], icon: '🚪', icon2: '✨', tag: 'STALL #1', accent: '#10B981' },
    'zh-HK': {
      title: '公廁邊格最乾淨？行為研究發現竟然係「最出面第一格」！',
      body: '大多數人入公廁都出於私隱本能，會直行入中間或者最入面嗰格，結果靠近門口嘅「第一格」使用率反而最低、細菌最少，連廁紙都往往剩得最多！',
    },
    ja: {
      title: '公衆トイレでいちばん清潔なのは、実は「一番手前の個室」！',
      body: '人は無意識にプライバシーを求めて真ん中や奥の個室を選びがち。その結果、入口に一番近い1番目の個室は利用回数が最も少なく、一番キレイな確率が高いんです！',
    },
    en: {
      title: 'Which public restroom stall is cleanest? Usually the very FIRST one!',
      body: 'Behavior studies show most people instinctively skip the first stall for privacy and head for the middle or back—leaving stall #1 the least used, cleanest, and best stocked with paper!',
    },
  },
  {
    id: 'flush_water_liters',
    num: 72,
    cat: 'science',
    scene: 'diorama',
    art: { pal: ['#E0F2FE', '#CCFBF1'], icon: '💧', icon2: '🔘', tag: '3L / 6L', accent: '#0284C7', motif: 'wave' },
    'zh-HK': {
      title: '馬桶「大小雙掣」係 1980 年澳洲發明，一次可以慳逾一半水！',
      body: '舊式單掣馬桶沖一次要用 12 至 15 公升水；澳洲設計師 Bruce Thompson 喺乾旱期間發明「半沖／全沖」雙掣，令小便只需 3 公升、大便 6 公升，幫全球慳返億萬噸淡水！',
    },
    ja: {
      title: 'トイレの「大・小」レバーは1980年のオーストラリア発の節水革命！',
      body: '昔のトイレは1回15L近く使いましたが、干ばつに悩むオーストラリアで「小3L・大6L」の二段洗浄が誕生！使い分けるだけで家庭の節水に大貢献します。',
    },
    en: {
      title: 'Dual-flush toilet buttons were invented in Australia in 1980 to save water!',
      body: 'Older toilets burned 12–15 liters per flush. Australian designer Bruce Thompson introduced half-flush (3L) and full-flush (6L) buttons during a drought—slashing household water waste in half!',
    },
  },
  {
    id: 'hk_seawater_flush',
    num: 73,
    cat: 'science',
    scene: 'seawater_hk',
    'zh-HK': {
      title: '香港係全球極少數大規模用「海水沖廁」嘅城市，用足超過 65 年！',
      body: '自 1958 年起，香港建立全球獨一無二嘅獨立海水沖廁管網，覆蓋全港超過八成人口，每年為香港慳返超過 2.8 億立方米珍貴淡水，令唔少外國城市工程師專程嚟取經！',
    },
    ja: {
      title: '香港は世界でも超レアな「海水でトイレを流す都市」！1958年から継続！',
      body: '淡水資源が限られる香港では、1958年から専用の海水配管網を整備し人口の8割以上が海水で水洗！毎年2.8億立方メートルもの淡水を節約する世界注目のエコシステムです！',
    },
    en: {
      title: 'Hong Kong flushes over 80% of its toilets with pure SEAWATER!',
      body: 'Since 1958, Hong Kong has operated one of the world’s largest dedicated seawater flushing networks—saving over 280 million cubic meters of precious fresh water every single year!',
    },
  },
  {
    id: 'fmt_ancient_china',
    num: 74,
    cat: 'science',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#ECFDF5'], icon: '🧪', icon2: '📜', tag: '1,600 YRS', accent: '#059669' },
    'zh-HK': {
      title: '現代醫學「糞便菌群移植」（FMT）救命療法，1,600 年前中國已有記載！',
      body: '今日醫院會將健康捐贈者處理過嘅腸道益生菌移植入重症腸病病人體內，治癒率極高；其實早喺東晉葛洪《肘後備急方》就已經記載過用「黃龍湯」醫治嚴重食物中毒同腹瀉！',
    },
    ja: {
      title: '最新医療の「便微生物移植」、実は1,600年前の中国医学書に起源が！',
      body: '健康な人の腸内細菌を移植して難治性の腸炎を治す最新治療（FMT）。なんと4世紀の中国の医学書『肘後備急方』にも、重症の下痢に「黄龍湯」を使う記録が残っています！',
    },
    en: {
      title: 'Modern life-saving “poop transplants” (FMT) date back to 4th-century China!',
      body: 'Today doctors transplant purified healthy gut microbes to cure severe C. diff infections. Remarkably, 4th-century Chinese physician Ge Hong first documented a similar remedy called “yellow soup”!',
    },
  },
  {
    id: 'dna_diet_tracker',
    num: 75,
    cat: 'science',
    scene: 'diorama',
    art: { pal: ['#E0E7FF', '#DCFCE7'], icon: '🧬', icon2: '🥗', tag: 'FOOD DNA', accent: '#4F46E5' },
    'zh-HK': {
      title: '科學家驗一驗你嚿屎嘅 DNA，就知你過去幾日偷食過乜！',
      body: '就算食物已經消化，植物同動物嘅微量 DNA 碎片仍會留喺大便入面。研究人員用基因測序分析一粒樣本，連你食過漢堡包入面十幾種植物原料都照得一清二楚！',
    },
    ja: {
      title: 'うんちのDNAを調べれば、ここ数日何を食べたかバレてしまう！',
      body: '食べ物が消化されても微量の植物・動物DNAは便に残ります。最新の遺伝子解析を使えば、自己申告より正確に「何種類の食材を食べたか」を丸裸にできるんです！',
    },
    en: {
      title: 'Scientists can tell exactly what you ate from DNA left in your poop!',
      body: 'Even after digestion, tiny intact traces of plant and animal DNA survive in stool. DNA sequencing can pinpoint over a dozen distinct ingredients from a single meal—no food diary needed!',
    },
  },
  {
    id: 'poo_energy_10x',
    num: 76,
    cat: 'science',
    scene: 'diorama',
    art: { pal: ['#FEF9C3', '#DCFCE7'], icon: '⚡', icon2: '🔋', tag: 'BIO-POWER', accent: '#CA8A04', motif: 'poop' },
    'zh-HK': {
      title: '廁所污水唔係垃圾，佢入面蘊含嘅生化能量仲多過處理佢所需電量！',
      body: '科學家計算過，都市污水入面嘅有機物所含化學能，高出污水廠耗電量好幾倍！全球越來越多先進污水廠利用厭氧發酵發電，甚至將多餘電力倒輸返入城市電網！',
    },
    ja: {
      title: 'トイレの下水には、処理に使う電力の数倍ものエネルギーが眠っている！',
      body: '下水に含まれる有機物を発酵させてバイオガス発電をすると、処理場自身の電力をすべてまかなった上で街に電気を供給できる「発電する下水処理場」が世界で増えています！',
    },
    en: {
      title: 'Toilet wastewater packs several times more energy than it takes to treat!',
      body: 'Scientists found domestic sewage holds massive biochemical energy. Modern treatment plants capture biogas from sludge to power themselves—and even feed surplus clean electricity back to the grid!',
    },
  },
  {
    id: 'lifetime_toilet_time',
    num: 77,
    cat: 'science',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#E0F2FE'], icon: '⏳', icon2: '🚽', tag: '1–3 YEARS', accent: '#D97706' },
    'zh-HK': {
      title: '計埋成世人，普通人夾埋會喺馬桶上坐足 1 至 3 年時間！',
      body: '由細到大每日去幾次廁所，加埋碌手機發呆嘅時間，人一生平均有超過 1 年、甚至多達 3 年都係坐喺馬桶度過——難怪一個舒服企理嘅廁所咁影響幸福感！',
    },
    ja: {
      title: '人間が一生のうちトイレで過ごす時間は、合計なんと約1〜3年！',
      body: '毎日の積み重ねにスマホ時間も加わると、一生で1年から長い人は3年分もトイレに座っている計算に！快適で気持ちいいトイレ空間って、人生の幸福度に直結しますね。',
    },
    en: {
      title: 'The average person spends 1 to 3 whole YEARS of their life on the toilet!',
      body: 'Add up every daily visit across a lifetime—especially with smartphone scrolling—and you’ll spend years on the porcelain throne. No wonder bathroom comfort matters so much!',
    },
  },
  {
    id: 'yearly_poop_weight',
    num: 78,
    cat: 'science',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#DCFCE7'], icon: '⚖️', icon2: '🐼', tag: '100+ KG/YR', accent: '#B45309', motif: 'poop' },
    'zh-HK': {
      title: '普通成年人一年排出嘅大便總重量，重過一隻成年大熊貓！',
      body: '視乎飲食纖維量，成年人每日平均排便約 150 至 400 克，一年累積起來足足有約 100 至 140 公斤——相當於一隻肥嘟嘟嘅成年大熊貓或者一架綿羊仔電單車！',
    },
    ja: {
      title: '大人が1年間に出すうんちの総重量は、大人のパンダ1頭分より重い！？',
      body: '食事量や食物繊維にもよりますが、成人は1日平均約150〜400g、1年で約100kg前後の便を出します。積み上げると大人のパンダやスクーター並みの重さになるんです！',
    },
    en: {
      title: 'An adult produces more poop each year than the weight of an adult panda!',
      body: 'Depending on diet and fiber, the average adult passes roughly 100–140 kg (220–300+ lbs) of stool a year—about the weight of a full-grown giant panda or a motor scooter!',
    },
  },
  {
    id: 'digestion_transit_time',
    num: 79,
    cat: 'science',
    scene: 'diorama',
    art: { pal: ['#E0F2FE', '#FEF3C7'], icon: '🍜', icon2: '⏱️', tag: '24–72 HRS', accent: '#0284C7' },
    'zh-HK': {
      title: '一啖飯吞落肚到變成大便排出，旅程通常要行足 24 至 72 小時！',
      body: '食物喺胃同小腸只係停留大約 6 至 8 個鐘，其餘幾十個鐘都係喺長約 1.5 米嘅大腸入面慢慢吸收水份同發酵。所以你今日見到嘅作品，多數係前日或尋日嗰餐！',
    },
    ja: {
      title: '食べたごはんがうんちになる旅は、通常24〜72時間かかる！',
      body: '胃や小腸を通過するのはわずか6〜8時間ほど。残りの長い時間を大腸でゆっくり水分吸収しながら旅します。つまり今日の作品は、昨日かおととい食べたごはんなんです！',
    },
    en: {
      title: 'A meal takes 24 to 72 hours to travel from fork to flush!',
      body: 'Food zips through your stomach and small intestine in just 6–8 hours, then spends a day or two meandering through your colon as water is absorbed. Today’s output is usually yesterday’s lunch!',
    },
  },
  {
    id: 'smart_ai_toilet',
    num: 80,
    cat: 'science',
    scene: 'diorama',
    art: { pal: ['#0F172A', '#0E7490'], icon: '🤖', icon2: '🚽', tag: 'AI TOILET', accent: '#22D3EE', dark: true },
    'zh-HK': {
      title: '史丹福大學團隊真係研發過「AI 智能馬桶」，識自動評分做體檢！',
      body: '2020 年史丹福醫學院發表嘅智能馬桶內置鏡頭同感應器，識自動辨認大便布里斯托等級同尿流速度，仲用獨家「肛紋識別」分清邊個家庭成員坐緊落去（放心，畫面唔會公開）！',
    },
    ja: {
      title: 'スタンフォード大学が「AI健康診断トイレ」を開発！便の形を自動判定！',
      body: '2020年に発表されたスマートトイレは、センサーとAIで便の硬さや尿の勢いを自動チェックして健康管理。個人識別機能まで備えた未来の医療トイレなんです！',
    },
    en: {
      title: 'Stanford researchers built an AI “smart toilet” that grades your poop!',
      body: 'Unveiled in 2020, this medical prototype uses motion and optical sensors to classify stool on the Bristol Scale and track gut health automatically—turning every flush into a silent checkup!',
    },
  },
  {
    id: 'fart_speed_and_count',
    num: 81,
    cat: 'science',
    scene: 'diorama',
    art: { pal: ['#ECFCCB', '#E0F2FE'], icon: '💨', icon2: '🧪', tag: '99% ODORLESS', accent: '#16A34A' },
    'zh-HK': {
      title: '正常人每日會放 10 至 20 次屁，但 99% 氣體其實係完全冇味嘅！',
      body: '放屁絕大部分只係無色無味嘅氮氣、氫氣、二氧化碳同甲烷；真正令全場窒息嘅「臭味元兇」，只係佔唔夠 1% 嘅硫化氫等含硫化合物（食太多蛋同紅肉會特別多）！',
    },
    ja: {
      title: '人は1日10〜20回おならをするけど、99%は実は「無臭ガス」！',
      body: 'おならの大部分は無臭の窒素・水素・二酸化炭素。強烈なニオイの正体は、わずか1%未満の硫化水素などの硫黄化合物なんです！',
    },
    en: {
      title: 'Humans pass gas 10–20 times a day—and 99% of it is completely odorless!',
      body: 'Almost all flatulence is scentless nitrogen, hydrogen, CO₂, and methane. The notorious stink comes from less than 1% sulfur compounds like hydrogen sulfide (boosted by eggs and red meat)!',
    },
  },
  {
    id: 'chopping_board_germs',
    num: 82,
    cat: 'science',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#FEE2E2'], icon: '🔪', icon2: '🦠', tag: 'KITCHEN ALERT', accent: '#DC2626' },
    'zh-HK': {
      title: '研究發現：屋企廚房塊砧板嘅大腸桿菌數量，竟然隨時多過馬桶板！',
      body: '生肉帶嚟嘅細菌容易藏喺砧板刀痕裂縫入面滋生，唔少人切完生肉只係用水沖一沖。相比每日清潔嘅光滑陶瓷馬桶板，砧板其實先係屋企最要生熟分開同徹底洗淨嘅重災區！',
    },
    ja: {
      title: '台所のまな板、実はトイレの便座より大腸菌が多いことがある！',
      body: '生肉を切った包丁傷の隙間に菌が残りやすく、水洗いだけでは落ちにくいため。ツルツルで掃除しやすい便座より、まな板の方が生・調理済みで分ける＆熱湯消毒が大事なんです！',
    },
    en: {
      title: 'The average kitchen chopping board hosts more fecal bacteria than a toilet seat!',
      body: 'Tiny knife grooves trap raw-meat microbes that quick rinsing misses, whereas smooth porcelain toilet seats get disinfected far more often. Always separate raw-meat boards and scrub hot!',
    },
  },
  {
    id: 'submarine_toilet_sink',
    num: 83,
    cat: 'science',
    scene: 'submarine',
    'zh-HK': {
      title: '二戰有艘德國潛艇 U-1206，竟然因為「沖錯馬桶掣」搞到沉沒！',
      body: '1945 年德軍潛艇 U-1206 裝咗套超複雜高壓深海馬桶，需要專人依足步驟開關閥門。點知艦長自己操作失誤令海水倒灌浸壞電池釋出毒氣，被迫緊急上浮結果慘遭盟軍擊沉！',
    },
    ja: {
      title: '第二次大戦のドイツ潜水艦U-1206、なんと「トイレの誤操作」で沈没！',
      body: '1945年、深海の高水圧に耐える超複雑なトイレのバルブを艦長が誤って開けてしまい海水が逆流！バッテリーが浸水して有毒ガスが発生し、浮上したところを撃沈されました。',
    },
    en: {
      title: 'WWII submarine U-1206 was famously sunk by a toilet-flushing mistake!',
      body: 'In April 1945, its high-pressure deep-sea toilet required a specialist to operate. One wrong valve turn flooded the batteries with seawater, releasing toxic chlorine gas and forcing it to surface!',
    },
  },
  {
    id: 'astronaut_moon_bags',
    num: 84,
    cat: 'science',
    scene: 'moon_bags',
    'zh-HK': {
      title: '月球表面至今仲留低咗 96 袋阿波羅太空人嘅排泄物同垃圾！',
      body: '當年阿波羅登月任務為咗減輕登月艙返地球重量、騰出空間帶月球岩石樣本，太空人將 96 袋排泄物同裝備留低喺月球。科學家仲好好奇入面啲細菌休眠半世紀後有冇機會復活！',
    },
    ja: {
      title: '月の表面にはアポロ宇宙飛行士が残した「排泄物バッグ」が96袋眠っている！',
      body: '月の石を持ち帰るため帰還船を軽くする必要があり、計96袋の廃棄物や排泄物が月面に置かれました。科学者たちは中の微生物が半世紀後も休眠状態で生きているか注目しています！',
    },
    en: {
      title: 'There are still 96 bags of astronaut waste sitting on the Moon!',
      body: 'To save weight for bringing lunar rock samples home, Apollo astronauts left 96 bags of poop, pee, and trash on the Moon. Astrobiologists are dying to check if any gut microbes survived!',
    },
  },

  // ===================== #85 - #99 (Gut Health & Pro Tips) =====================
  {
    id: 'green_poop_reason',
    num: 85,
    cat: 'health',
    scene: 'diorama',
    art: { pal: ['#DCFCE7', '#BEF264'], icon: '🥬', icon2: '✨', tag: 'GREEN POOP', accent: '#15803D', motif: 'poop_green' },
    'zh-HK': {
      title: '痾出「綠色屎」未必係中毒！好多時只係膽汁行得太快！',
      body: '肝臟分泌嘅膽汁原本係黃綠色，經腸道慢慢消化先會轉成啡色。如果食咗大量菠菜羽衣甘藍，或者肚瀉令食物高速通過大腸，膽汁未嚟得及變色就會痾出「抹茶綠」大便！',
    },
    ja: {
      title: '緑色のうんちが出ても慌てないで！原因は葉物野菜か「通過スピード」！',
      body: '胆汁はもともと黄緑色で、腸をゆっくり通るうちに茶色に変わります。ほうれん草をたくさん食べた時や、腸の動きが速すぎて変色が間に合わないと緑色になることがあるんです！',
    },
    en: {
      title: 'Green poop usually isn’t scary—it’s often leafy greens or fast bile!',
      body: 'Bile starts out bright yellow-green and turns brown slowly along the gut. Eating lots of spinach, or having digestion zip through too fast for bile to change color, can produce a green surprise!',
    },
  },
  {
    id: 'iron_black_poop',
    num: 86,
    cat: 'health',
    scene: 'diorama',
    art: { pal: ['#F5F5F4', '#E0E7FF'], icon: '💊', icon2: '🩺', tag: 'COLOR CHECK', accent: '#475569' },
    'zh-HK': {
      title: '食補鐵丸、藍莓或者豬紅會令屎變深黑，但冇食過就要即睇醫生！',
      body: '鐵質補充劑、墨魚汁、竹炭麵包同藍莓都會令大便短暫變墨綠或深黑，屬完全正常；但如果冇食過呢啲食物，大便卻持續黑如瀝青帶異味，就可能係上消化道出血訊號，務必求醫！',
    },
    ja: {
      title: '鉄剤やイカスミで黒っぽくなるのは正常、でも心当たりがなければ受診！',
      body: '鉄サプリや竹炭・ブルーベリーで一時的に黒くなるのは無害です。ただし食べた覚えがないのにタール状の真っ黒な便が続く時は、胃などの出血サインなので必ず医師へ！',
    },
    en: {
      title: 'Iron pills and squid ink darken poop—otherwise, black stool needs a doctor!',
      body: 'Iron supplements, blueberries, and activated charcoal harmlessly turn stool very dark. But persistent tarry black stool without those foods can signal upper-GI bleeding and deserves prompt medical care.',
    },
  },
  {
    id: 'wash_hands_peer_pressure',
    num: 87,
    cat: 'health',
    scene: 'diorama',
    art: { pal: ['#E0F2FE', '#CCFBF1'], icon: '🧼', icon2: '👀', tag: '20 SEC WASH', accent: '#0284C7' },
    'zh-HK': {
      title: '研究發現：公廁只要旁邊企多一個人，大家洗手率即刻飆升至八九成！',
      body: '多個公共衛生暗訪觀察發現，獨自用公廁時唔少人會偷懶唔洗手（甚至唔落梘液）；但只要洗手盆隔離有陌生人，社會壓力即刻發揮作用——無論有冇人睇住，記得用梘液捽足 20 秒！',
    },
    ja: {
      title: '公衆トイレに「誰かもう1人」いるだけで、手洗い率が8〜9割に急上昇！',
      body: '観察調査では、一人の時は手洗いをサボる人も、近くに誰かがいると一気にしっかり洗うことが判明。誰も見ていなくても石けんで20秒しっかり洗いましょう！',
    },
    en: {
      title: 'Just ONE other person in a public restroom makes handwashing skyrocket!',
      body: 'Observational studies show people wash up far less when alone, yet compliance jumps to ~80–90% the moment someone else is at the sink. Nobody watching? Still scrub with soap for 20 seconds!',
    },
  },
  {
    id: 'soluble_vs_insoluble',
    num: 88,
    cat: 'health',
    scene: 'diorama',
    art: { pal: ['#FEF3C7', '#DCFCE7'], icon: '🥣', icon2: '🥦', tag: 'FIBER DUO', accent: '#16A34A' },
    'zh-HK': {
      title: '想日日痾出「黃金香蕉」？秘訣係兩種膳食纖維拍住上！',
      body: '「水溶性纖維」（燕麥、奇亞籽、蘋果）吸水後變凝膠令大便軟滑；「非水溶性纖維」（綠葉菜、全穀、豆類）負責增加體積推郁腸道。兩款一齊食再配夠水，包保順暢零卡關！',
    },
    ja: {
      title: '理想のバナナ便の秘訣は「2種類の食物繊維」のタッグ！',
      body: '海藻やオートミールの「水溶性」が便を柔らかくし、野菜や全粒穀物の「不溶性」がカサを増やして腸を動かします。両方バランスよく摂って水を飲めば快腸間違いなし！',
    },
    en: {
      title: 'The secret to golden Type-4 poop: pairing BOTH kinds of fiber!',
      body: 'Soluble fiber (oats, chia, apples) forms a smooth gel that softens stool, while insoluble fiber (leafy greens, whole grains) adds bulk to keep it moving. Pair both with water for perfection!',
    },
  },
  {
    id: 'morning_colon_alarm',
    num: 89,
    cat: 'health',
    scene: 'diorama',
    art: { pal: ['#FEF9C3', '#FFEDD5'], icon: '🌅', icon2: '⏰', tag: '3× MORNING', accent: '#EA580C' },
    'zh-HK': {
      title: '點解朝早一起身就特別想痾屎？因為大腸內置咗「晨早鬧鐘」！',
      body: '瞓覺期間大腸蠕動幾乎靜止，免得你半夜三更爬起身；但當你早上擘大眼兼食早餐，生理時鐘會令大腸收縮力突然暴增近 3 倍，提醒你清空庫存迎接新一日！',
    },
    ja: {
      title: '朝起きると急に便意が来るのは、大腸に「目覚まし時計」があるから！',
      body: '寝ている間は静かに休んでいる大腸ですが、目覚めと朝食を合図に体内時計がスイッチオン！動きが一気に約3倍へ急加速し、スッキリ朝活を促してくれるんです！',
    },
    en: {
      title: 'Your colon has a built-in morning alarm clock!',
      body: 'Colonic movement nearly pauses while you sleep so you can rest undisturbed. The moment you wake up and eat breakfast, circadian rhythms surge colon contractions nearly 3× stronger!',
    },
  },
  {
    id: 'travel_constipation',
    num: 90,
    cat: 'health',
    scene: 'diorama',
    art: { pal: ['#E0F2FE', '#FEF3C7'], icon: '🧳', icon2: '✈️', tag: 'TRAVEL GUT', accent: '#0284C7' },
    'zh-HK': {
      title: '去旅行頭兩日特別難痾屎？醫學上真係叫「旅行者便秘」！',
      body: '一飛外地，生理時鐘打亂、搭機飲水少、食多咗美食少咗青菜，再加上大腦面對陌生酒店廁所會潛意識保持警覺，腸道就會自動「按暫停」——記得帶定多飲水同多行路！',
    },
    ja: {
      title: '旅行の最初の数日だけ便秘になるのは医学的にも有名な「旅行者便秘」！',
      body: '時差や水分不足、野菜不足に加え、慣れないホテルのトイレでは脳が無意識に緊張して腸がストップしがち。旅先こそ水分と食物繊維、リラックスがカギです！',
    },
    en: {
      title: 'Can’t poop on vacation? “Traveler’s constipation” is a real thing!',
      body: 'Jet lag, dry airplane air, different meals, and your brain staying subtly guarded in an unfamiliar hotel bathroom can temporarily hit pause on your colon. Hydrate, walk, and relax!',
    },
  },
  {
    id: 'holding_it_in',
    num: 91,
    cat: 'health',
    scene: 'diorama',
    art: { pal: ['#FFEDD5', '#FEE2E2'], icon: '🚫', icon2: '🪨', tag: 'DON’T HOLD!', accent: '#EA580C' },
    'zh-HK': {
      title: '成日開會打機忍屎唔去？大腸會不斷抽乾水份令佢變「羊屎粒」！',
      body: '大腸嘅主要工作就係吸水。當便意嚟咗但你硬係忍住唔去，大便滯留喺大腸越耐，水份就被抽得越乾，結果變得又乾又硬，下次真係要谷到面紅耳赤先出到！',
    },
    ja: {
      title: '便意を我慢し続けると、大腸が水分を吸い続けてコロコロ硬便に！',
      body: '大腸の役割は水分を吸収すること。便意を先延ばしにするほど便が長く留まってカラカラに乾き、次に出すときカチカチで大変になります。行ける時はすぐGO！',
    },
    en: {
      title: 'Holding poop in lets your colon dry it into hard little pebbles!',
      body: 'Your colon’s job is absorbing water. Every hour you ignore the urge, stool sits longer and loses more moisture—turning an easy Type-4 glide into a rock-hard struggle later!',
    },
  },
  {
    id: 'gut_second_brain',
    num: 92,
    cat: 'health',
    scene: 'brain_gut',
    'zh-HK': {
      title: '腸道藏住逾 1 億個神經元，叫「人體第二大腦」，所以一緊張就想痾！',
      body: '腸道神經系統可以獨立運作，仲同大腦透過迷走神經 24 小時熱線溝通。面試、考試或者大件事前突然「緊張到肚痛」，就係腦同腸互相傳遞壓力訊號嘅「腦腸軸」反應！',
    },
    ja: {
      title: '腸には1億個以上の神経細胞！まさに「第二の脳」だから緊張でお腹が痛む！',
      body: '腸は脳と迷走神経で24時間つながっており、プレッシャーや不安を感じると瞬時に腸の動きが乱れます。試験前にお腹がゴロゴロするのは「脳腸相関」の立派な証拠です！',
    },
    en: {
      title: 'Your gut has over 100 million neurons—making it your “second brain”!',
      body: 'Connected to your head via the vagus nerve, the enteric nervous system chats nonstop with your brain. That’s why exam jitters or big interviews can instantly send you running for the toilet!',
    },
  },
  {
    id: 'serotonin_in_gut',
    num: 93,
    cat: 'health',
    scene: 'diorama',
    art: { pal: ['#FCE7F3', '#FEF9C3'], icon: '😊', icon2: '✨', tag: '90% IN GUT', accent: '#DB2777' },
    'zh-HK': {
      title: '令人心情愉快嘅「血清素」，竟然有超過 90% 係喺腸道製造！',
      body: '好多人都以為快樂荷爾蒙血清素只喺大腦產生，其實人體超過九成血清素都由腸道細胞分泌，除咗調節腸道蠕動節奏，腸道健康同情緒好壞原來亦息息相關！',
    },
    ja: {
      title: '幸せホルモン「セロトニン」の90%以上は、実は脳じゃなく腸で作られる！',
      body: '気分を安定させることで有名なセロトニンですが、体内の9割以上は腸の細胞で合成され、腸のぜん動運動もコントロールしています。腸を整えることはご機嫌の秘訣！',
    },
    en: {
      title: 'Over 90% of your body’s serotonin is actually made in your GUT!',
      body: 'Famous as a mood chemical, more than 90% of the body’s serotonin is produced by specialized gut cells—helping coordinate smooth intestinal waves while keeping your gut-brain axis happy!',
    },
  },
  {
    id: 'exercise_helps_poop',
    num: 94,
    cat: 'health',
    scene: 'diorama',
    art: { pal: ['#DCFCE7', '#E0F2FE'], icon: '🏃', icon2: '💨', tag: '20 MIN WALK', accent: '#16A34A' },
    'zh-HK': {
      title: '每日快行或慢跑 20 分鐘，係最免費又見效嘅「天然通便良藥」！',
      body: '郁動身體時核心肌群收縮、血液循環加快加埋輕微震動，都會幫大腸做天然按摩加速蠕動——呢個亦係點解唔少馬拉松跑手起跑前特別想衝去臨時廁所嘅原因！',
    },
    ja: {
      title: '1日20分のウォーキングやジョギングは、最強の「天然お通じ薬」！',
      body: '体を動かすと腹筋と血流が刺激され、腸に自然なマッサージ効果が生まれて動きが活発に！マラソン前にトイレに行きたくなるのも、体がしっかり目覚めた証拠です！',
    },
    en: {
      title: 'A brisk 20-minute walk or jog is one of nature’s best laxatives!',
      body: 'Movement boosts blood flow, gently massages the intestines, and wakes up colon contractions—which is also why marathon runners know pre-race porta-potty lines so well!',
    },
  },
  {
    id: 'cold_vs_warm_water',
    num: 95,
    cat: 'health',
    scene: 'diorama',
    art: { pal: ['#E0F2FE', '#FEF3C7'], icon: '🥛', icon2: '☀️', tag: 'WARM WATER', accent: '#0284C7' },
    'zh-HK': {
      title: '朝早空肚飲一杯暖水，可以溫和喚醒大腸幫你輕鬆晨早順暢！',
      body: '經過成晚呼吸排汗，身體朝早輕微缺水。起身後慢慢飲一杯約 250–300ml 溫水，既可即時補充水份軟化便便，又能溫和觸發胃結腸反射，比凍飲更錫腸胃！',
    },
    ja: {
      title: '朝一番のコップ1杯の白湯（ぬるま湯）が、腸をやさしく起こす！',
      body: '寝ている間に失われた水分を補給しつつ、温かい水が胃をやさしく刺激して「胃結腸反射」をオンに！冷たい飲み物よりお腹に優しく、朝の快腸リズムを作ってくれます。',
    },
    en: {
      title: 'A glass of warm water first thing in the morning gently wakes up your gut!',
      body: 'After a night of sleep, rehydrating with warm water softens stool and gently nudges the gastrocolic reflex into gear—setting you up for an effortless morning victory!',
    },
  },
  {
    id: 'spicy_burn_ring',
    num: 96,
    cat: 'health',
    scene: 'chili_fire',
    'zh-HK': {
      title: '點解食完麻辣第二日屁股都會辣？因為肛門同條脷有同一種受體！',
      body: '辣椒素唔會被腸胃完全分解，排出時會直接接觸肛門黏膜；而人體肛門同口腔竟然一樣佈滿「TRPV1 痛熱受體」，令大腦誤以為屁股著火！食辣前記得飲杯奶或乳酪打底！',
    },
    ja: {
      title: '激辛料理の翌日に「お尻がヒリヒリ」するのは、口と同じセンサーがあるから！',
      body: '唐辛子のカプサイシンは完全には分解されず排出されます。しかもお尻の粘膜には口の中と同じ熱痛センサー（TRPV1）があるため、脳が「熱い！」と錯覚してしまうんです！',
    },
    en: {
      title: 'Why does spicy food burn on the way out? Your butt has spice sensors too!',
      body: 'Capsaicin passes through digestion partly intact, and your lower end shares the exact same TRPV1 heat-pain receptors as your mouth—tricking your brain into feeling a fiery encore!',
    },
  },
  {
    id: 'valsalva_straining',
    num: 97,
    cat: 'health',
    scene: 'diorama',
    art: { pal: ['#FEF2F2', '#FEF3C7'], icon: '😮‍💨', icon2: '💓', tag: 'BREATHE OUT!', accent: '#E11D48' },
    'zh-HK': {
      title: '痾屎忍氣死谷會令血壓瞬間飆升！正確做法係配合呼氣慢慢用力！',
      body: '閉氣狂谷（伐氏動作）會令胸腔同腹壓暴升、血壓急升急跌，嚴重時甚至會頭暈休克！同《順暢大師》入面控好腹壓一樣，慢慢吹氣放鬆盆底肌先係最安全順暢嘅秘技！',
    },
    ja: {
      title: '息を止めて思いっきり力むと血圧が急上昇！息を吐きながらが正解！',
      body: '息を止めて強くいきむと腹圧と血圧が一気に跳ね上がり、めまいや負担の原因に。ゲームと同じく腹圧を保ち、フーッと息を吐きながらリラックスして出すのが安全です！',
    },
    en: {
      title: 'Holding your breath and straining spikes blood pressure—exhale instead!',
      body: 'Straining hard while holding your breath (the Valsalva maneuver) causes sharp blood-pressure swings and dizziness. Just like managing Strain in Well Poop, breathe out gently as you go!',
    },
  },
  {
    id: 'probiotics_fermented',
    num: 98,
    cat: 'health',
    scene: 'diorama',
    art: { pal: ['#FCE7F3', '#ECFDF5'], icon: '🥣', icon2: '🥬', tag: 'PROBIOTICS', accent: '#059669' },
    'zh-HK': {
      title: '乳酪、泡菜、味噌等天然發酵食物，係幫腸道益生菌「增援」嘅好拍檔！',
      body: '史丹福大學臨床研究發現，持續食天然發酵食物可以顯著提升腸道微生物多樣性、降低身體發炎指標。間中配杯無糖乳酪或者味噌湯，幫你條腸越養越順暢！',
    },
    ja: {
      title: 'ヨーグルト・キムチ・味噌などの発酵食品は腸内フローラの最強の味方！',
      body: 'スタンフォード大学の臨床研究でも、発酵食品を継続して食べると腸内細菌の多様性がアップし炎症指標が下がることが判明。毎日の味噌汁やヨーグルトが快腸を支えます！',
    },
    en: {
      title: 'Yogurt, kimchi, and miso actively boost your gut microbiome diversity!',
      body: 'A Stanford clinical study found eating naturally fermented foods steadily increased gut microbe diversity and lowered inflammation—great fuel for smooth, happy daily runs!',
    },
  },
  {
    id: 'check_before_flush',
    num: 99,
    cat: 'health',
    scene: 'diorama',
    art: { pal: ['#FEF9C3', '#E0F2FE'], icon: '👀', icon2: '📋', tag: 'FREE CHECKUP', accent: '#0284C7', motif: 'poop' },
    'zh-HK': {
      title: '超過四成人沖廁前會望一眼自己「作品」——其實醫生好鼓勵你咁做！',
      body: '調查顯示超過 43% 人習慣沖廁前望多眼，完全唔使覺得奇怪！大便嘅顏色、形狀同軟硬度就係身體每日免費派畀你嘅「腸胃健康成績表」，早發現異常就可以早照顧自己！',
    },
    ja: {
      title: '4割以上の人が流す前にうんちをチェック！実はお医者さんも大推奨！',
      body: '流す前にチラッと確認するのは恥ずかしいことじゃありません。色・形・硬さは毎日タダで届く「腸からの健康レポート」。変化に早く気づく最高のお手軽習慣です！',
    },
    en: {
      title: 'Over 43% of people look before they flush—and doctors actually recommend it!',
      body: 'A quick glance before flushing isn’t weird at all: stool color, shape, and texture are your body’s free daily health report card—helping you spot dehydration, diet tweaks, or warning signs early!',
    },
  },
];
