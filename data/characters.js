// 先生・おともだちのプロフィールと日常会話データ
// 添付されたキャラクターイメージをもとにした5人の設定です。

export const TIME_SETTINGS = {
  morning: {
    label: "さわやかな あさ",
    bgHex: 0xf7efe2,
    ambientColor: 0xfff4e4,
    ambientIntensity: 0.92,
    sunColor: 0xffe9c2,
    sunIntensity: 1.55,
    sunPos: [-10, 14, -7],
    tip: "朝の教室だよ。席にすわったり、黒板をけしたり、みんなとおしゃべりしてみよう！"
  },
  noon: {
    label: "ぽかぽか ひるやすみ",
    bgHex: 0xf8f3e8,
    ambientColor: 0xfff9f0,
    ambientIntensity: 1.05,
    sunColor: 0xfff6e0,
    sunIntensity: 1.7,
    sunPos: [-6, 17, -4],
    tip: "ひるやすみ！廊下をおさんぽしたり、気になった教科をクイズ感覚でやってみよう。"
  },
  sunset: {
    label: "オレンジ色の ほうかご",
    bgHex: 0xf3dfc8,
    ambientColor: 0xffd7b5,
    ambientIntensity: 0.85,
    sunColor: 0xffae6b,
    sunIntensity: 1.65,
    sunPos: [-13, 7, -5],
    tip: "夕焼けのほうかご。黒板をきれいにしたり、おもいで帳に今日のできごとを書いて帰ろう。"
  }
};

export const NPC_PROFILES = [
  {
    id: "teacher",
    name: "やまもと先生",
    role: "たんにんの先生",
    avatar: "👨‍🏫",
    badge: "📖 じゅぎょう",
    position: { x: -3.25, z: -0.95 },
    rotationY: Math.PI * 0.45,
    // 先生が巡回するお気に入りスポット
    wanderSpots: [
      { x: -3.25, z: -0.95 },
      { x: -3.25, z: 1.55 },
      { x: -2.25, z: -0.85 },
      { x: -0.4, z: -0.9 },
      { x: -2.85, z: -2.4 }
    ],
    appearance: {
      height: 1.12,
      hairColor: 0x5c534c,
      hairStyle: "teacher",
      skinColor: 0xfce0c8,
      topColor: 0x7a6c49,
      shirtColor: 0xe9e1d2,
      tieColor: 0x9b907d,
      bottomColor: 0xc2b294,
      skirt: false,
      shoeColor: 0x625c58,
      glasses: true,
      headphones: false,
      holdingBook: 0x7c553b
    },
    dialogues: {
      morning: [
        "おはよう！今朝は校門のさくらがすごくきれいに咲いてたぞ。もう見たか？",
        "さあ、そろそろ授業をはじめようか。算数・国語・英語・理科、どれからやってみる？",
        "そうそう、黒板がチョークでいっぱいになったら、黒板消しできれいにしてくれると助かるよ！"
      ],
      noon: [
        "おっ、お昼ごはんはおいしかったか？今日の給食のスープ、なかなか良かったよなあ。",
        "昼休みのうちに1問だけクイズを解いていくのも楽しいぞ。いつでも声をかけてくれ！"
      ],
      sunset: [
        "ほうかごの教室は夕日が入って気持ちいいな。おっと、職員室に戻るまえにプリントをまとめないと。",
        "帰るまえにちょっとだけ授業の復習をしていくかい？それとも黒板消しを手伝ってくれるか？"
      ]
    },
    yardDialogues: [
      "校庭は風が気持ちいいな！さくらの木も今がいちばん満開だぞ。",
      "グラウンドでサッカーボールを蹴ったり、花だんに水をやったり、好きに遊んでいいぞ！",
      "昇降口からいつでも1くみの教室に戻れるよ。青空授業をやってみるかい？"
    ],
    yardPosition: { x: 0.4, z: 0.5 },
    yardWanderSpots: [
      { x: 0.4, z: 0.5 },
      { x: 2.2, z: 2.2 },
      { x: -1.2, z: 3.0 },
      { x: 4.5, z: 2.5 }
    ],
    libraryDialogues: [
      "おっ、図書室に来たんだな！気になる本棚をクリックすると、本当に本が読めるぞ。",
      "カウンターで『図書カード』を見ると、今まで読んだ本の記録もチェックできるよ。",
      "本を読むのは最高の勉強だ。授業のクイズをやってみたくなったら、ここでも声をかけてくれ！"
    ],
    libraryPosition: { x: -2.6, z: -1.1 },
    libraryWanderSpots: [
      { x: -2.6, z: -1.1 },
      { x: -2.4, z: 1.5 },
      { x: 0.2, z: -2.1 },
      { x: 3.4, z: -1.8 }
    ],
    gymDialogues: [
      "おお、体育館に来たな！右のバスケットゴールでフリースロー練習ができるぞ！",
      "タイミングゲージの真ん中（金色ゾーン）で止めると、リングに触れない『スウィッシュ』で2点入るんだぞ！",
      "体を動かしたあとに頭を使うのもいいよな。授業クイズをやりたくなったら声をかけてくれ！"
    ],
    gymPosition: { x: -2.1, z: -2.2 },
    gymWanderSpots: [
      { x: -2.1, z: -2.2 },
      { x: -0.5, z: -2.5 },
      { x: -2.6, z: 1.8 },
      { x: 0.4, z: 2.3 }
    ],
    nurseDialogues: [
      "おっ、保健室に来ていたか。視力検査のCマーク、一番下まで見えるか試してみるといいぞ！",
      "さとう先生と健康診断のプリントを打ち合わせしてたところなんだ。",
      "せっかく来たんだし、身長計で背が伸びたか測っていったらどうだ？"
    ],
    nursePosition: { x: -1.1, z: -1.9 },
    nurseWanderSpots: [
      { x: -1.1, z: -1.9 },
      { x: -0.3, z: -1.2 },
      { x: -1.5, z: 1.4 },
      { x: 0.4, z: 1.8 }
    ],
    corridorDialogues: [
      "ここが校舎の長いろうかだぞ！図書室と保健室はもう開いているから、好きな方に入ってみな。",
      "職員室や校長室、音楽室、アクティブラーニングラボ、美術室もこれからどんどん増えていく予定だぞ！",
      "左にもどると1くみの教室だ。授業を受けたくなったら、いつでも声をかけてくれ！"
    ],
    corridorPosition: { x: -1.8, z: 0.45 },
    corridorWanderSpots: [
      { x: -1.8, z: 0.45 },
      { x: 0.2, z: 0.5 },
      { x: -4.0, z: 0.7 },
      { x: 2.4, z: 0.4 }
    ],
    canStartLesson: true,
    stamp: { id: "talk_teacher", icon: "👨‍🏫", label: "先生とおしゃべり" }
  },
  {
    id: "akari",
    name: "あかり",
    role: "ほん好きのおともだち",
    avatar: "👧",
    badge: "💬 はなす",
    position: { x: -0.22, z: -2.65 },
    rotationY: 0.25,
    wanderSpots: [
      { x: -0.22, z: -2.65 },
      { x: 1.72, z: -0.9 },
      { x: 3.7, z: -0.3 },
      { x: -0.4, z: 0.9 },
      { x: -2.7, z: -4.2 }
    ],
    appearance: {
      height: 0.96,
      hairColor: 0xa6764c,
      hairStyle: "bob",
      hairpinColor: 0xf6d365,
      skinColor: 0xffe4ce,
      topColor: 0xd9b890,
      shirtColor: 0xfff8ee,
      tieColor: 0xe7a3b0,
      bottomColor: 0xb7997f,
      skirt: true,
      shoeColor: 0x5c85b8,
      glasses: false,
      headphones: false,
      holdingBook: 0x8ccab7
    },
    dialogues: {
      morning: [
        "おはよう！きのう図書室でかりた冒険小説、さいごの展開がすごくて一気に読んじゃった！",
        "あ、掲示板に今月の予定が貼ってあったよ！お花見ピクニック、たのしみだなあ。"
      ],
      noon: [
        "ねえねえ、さっき廊下の窓から桜の花びらがひらひら入ってきたんだよ！春っていいよね。",
        "こくごの漢字って、もとの絵を知るとちょっとパズルみたいでおもしろいんだよね。"
      ],
      sunset: [
        "夕日の光が机にあたってオレンジ色になってるね！なんだか映画のワンシーンみたい。",
        "あしたは図書室の新しい本が入る日なんだって。いっしょに見に行こうよ！"
      ]
    },
    yardDialogues: [
      "わあ、桜の花びらがひらひら舞ってるね！ベンチに座って本を読むのも最高なんだよ。",
      "丸い花だんのお花、色とりどりできれいだよ！よかったら一緒に水やりしようよ🌷",
      "校門の近くから校舎全体を見わたすの、なんだかミニチュアみたいで好きだなあ。"
    ],
    yardPosition: { x: 2.1, z: 2.15 },
    yardWanderSpots: [
      { x: 2.1, z: 2.15 },
      { x: 1.6, z: 3.6 },
      { x: 4.1, z: 2.1 },
      { x: -0.4, z: 2.2 }
    ],
    libraryDialogues: [
      "わあ、図書室にきたんだね！木のにおいと静かな空気、すごく落ち着くよね📚",
      "奥の『ものがたりの本棚』にある『さくら並木のしろねこ』、とっても素敵なお話だからおすすめだよ！",
      "手前のまるいラグの上にあるソファ、ふかふかで座りごこちがいいんだよ〜。"
    ],
    libraryPosition: { x: -1.1, z: -2.1 },
    libraryWanderSpots: [
      { x: -1.1, z: -2.1 },
      { x: 1.9, z: -2.1 },
      { x: 3.5, z: 0.4 },
      { x: 0.1, z: 1.6 }
    ],
    gymDialogues: [
      "体育館って広くて、ボールが弾む音がよく響くね！ベンチから応援してるよ〜📣",
      "奥にある跳び箱、小学生のときみんなで練習したの思い出しちゃうな。",
      "フリースロー、5球で何点とれるかな？ベストスコア更新めざしてがんばって！"
    ],
    gymPosition: { x: -0.8, z: 2.6 },
    gymWanderSpots: [
      { x: -0.8, z: 2.6 },
      { x: -2.4, z: 2.2 },
      { x: 1.2, z: 2.6 },
      { x: -1.8, z: -1.2 }
    ],
    nurseDialogues: [
      "保健室のカーテン、ミント色とクリーム色ですごくかわいいよね！",
      "さっき視力検査やってみたんだけど、最後の小さいCマークがけっこうむずかしかったよ〜。",
      "窓ぎわの多肉植物、さとう先生が毎日育ててるんだって！"
    ],
    nursePosition: { x: 0.2, z: 0.6 },
    nurseWanderSpots: [
      { x: 0.2, z: 0.6 },
      { x: -0.9, z: 1.9 },
      { x: 0.6, z: -1.4 },
      { x: -0.4, z: -0.3 }
    ],
    corridorDialogues: [
      "この廊下、奥にいろんな教室のドアがズラッと並んでてワクワクするね！",
      "左のほうにある図書室、もう行ってみた？物語の本がたくさんあるんだよ📚",
      "これから美術室や音楽室もできたら、放課後にみんなで遊びに行きたいな〜。"
    ],
    corridorPosition: { x: -5.2, z: 0.85 },
    corridorWanderSpots: [
      { x: -5.2, z: 0.85 },
      { x: -3.2, z: 0.9 },
      { x: 5.5, z: 0.6 },
      { x: -0.8, z: 0.95 }
    ],
    stamp: { id: "talk_akari", icon: "📚", label: "あかりと本の話" }
  },
  {
    id: "mio",
    name: "みお",
    role: "音楽だいすきなおともだち",
    avatar: "🎧",
    badge: "💬 はなす",
    position: { x: 1.72, z: 0.9 },
    rotationY: -0.85,
    wanderSpots: [
      { x: 1.72, z: 0.9 },
      { x: 1.72, z: -2.55 },
      { x: 3.65, z: 1.1 },
      { x: -0.4, z: 2.55 },
      { x: 2.6, z: -4.3 }
    ],
    appearance: {
      height: 0.98,
      hairColor: 0x593f32,
      hairStyle: "bun",
      skinColor: 0xffe4ce,
      topColor: 0x2f634f,
      shirtColor: 0xfffaf2,
      tieColor: 0xb94747,
      bottomColor: 0x8a8f96,
      skirt: true,
      shoeColor: 0x4c679c,
      glasses: true,
      headphones: true,
      holdingBook: null
    },
    dialogues: {
      morning: [
        "やっほー！おはよう！いまね、あたらしいメロディが頭にうかんで、忘れないうちにメモしてたんだ♪",
        "黒板消しでシュッシュッて消す音、なんだかリズムみたいでちょっと好きかも！"
      ],
      noon: [
        "ねえねえ、こんど音楽室や体育館もできたら、みんなでバンドとか合奏してみたいよね！",
        "英語の単語って、リズムにのせて声に出してみると意外とすぐ覚えられちゃうんだよ〜♪"
      ],
      sunset: [
        "ほうかごのチャイムって、なんかいい響きだよね。もうすぐ部活の時間かな？",
        "じゃあまた明日ね！次はどんな曲をつくろうかな〜♪"
      ]
    },
    yardDialogues: [
      "やっほー！体育館のカマボコ屋根、なんだか音がよく響きそうだよね〜♪",
      "春風にのって桜が舞ってるの見ると、あかるい曲が浮かんできちゃう！",
      "体育館の前でバスケットボールの音も聞こえそう！こんど中でライブもしてみたいな！"
    ],
    yardPosition: { x: 5.1, z: 2.1 },
    yardWanderSpots: [
      { x: 5.1, z: 2.1 },
      { x: 6.4, z: 3.1 },
      { x: 3.4, z: 2.5 },
      { x: 4.2, z: 3.8 }
    ],
    libraryDialogues: [
      "しーっ、やっほー♪ 図書室ってページをめくる『パラッ』って音がいいリズムだよね。",
      "『せかい・れきしの本棚』に学校のチャイムのヒミツが書いてあったよ！知ってた？",
      "窓からちらっと桜が見える席で本を読むの、お気に入りなんだ〜！"
    ],
    libraryPosition: { x: 3.4, z: 0.9 },
    libraryWanderSpots: [
      { x: 3.4, z: 0.9 },
      { x: 3.6, z: -1.5 },
      { x: 0.9, z: 2.2 },
      { x: -0.3, z: -1.9 }
    ],
    gymDialogues: [
      "やっほー！ステージのそばにピアノがあるの見つけた？文化祭で合奏したら盛り上がりそう♪",
      "シュートが決まったときの『スパッ』って音、最高に気持ちいいよね！",
      "タイミングゲージ、リズムゲームみたいでちょっとハマっちゃうよ〜！"
    ],
    gymPosition: { x: -3.2, z: -0.4 },
    gymWanderSpots: [
      { x: -3.2, z: -0.4 },
      { x: -2.5, z: -2.0 },
      { x: -1.2, z: 1.5 },
      { x: 0.5, z: -2.3 }
    ],
    nurseDialogues: [
      "やっほー！保健室って日差しがポカポカしてて、白いカーテンがゆれる感じが気持ちいいよね♪",
      "手洗い場できちんと手を洗って、身長も測ってみたよ！ちょっと伸びてたかも！？",
      "ベッドの仕切りカーテン、シャーッて開け閉めできるの見つけた？"
    ],
    nursePosition: { x: -0.4, z: 2.1 },
    nurseWanderSpots: [
      { x: -0.4, z: 2.1 },
      { x: 0.8, z: 2.2 },
      { x: -1.4, z: -1.0 },
      { x: 0.3, z: -1.7 }
    ],
    corridorDialogues: [
      "やっほー！見て見て、あそこに『音楽室』の入口ができてるよ♪ 早く中に入ってみたいな〜！",
      "保健室もすぐ入れるよ！視力検査とか身長計、けっこう楽しいから試してみてね。",
      "突き当たりの大きな窓から桜が見えて、なんだか気持ちいい廊下だよね🌸"
    ],
    corridorPosition: { x: 2.15, z: 0.55 },
    corridorWanderSpots: [
      { x: 2.15, z: 0.55 },
      { x: 4.3, z: 0.65 },
      { x: 6.2, z: 0.55 },
      { x: 0.4, z: 0.8 }
    ],
    stamp: { id: "talk_mio", icon: "🎵", label: "みおと音楽トーク" }
  },
  {
    id: "ren",
    name: "れん",
    role: "クラスメイト",
    avatar: "🧑",
    badge: "💬 はなす",
    position: { x: -2.35, z: 1.65 },
    rotationY: 0.75,
    wanderSpots: [
      { x: -2.35, z: 1.65 },
      { x: -0.4, z: 0.9 },
      { x: 1.72, z: 2.55 },
      { x: -2.35, z: -1.8 },
      { x: 0.2, z: -4.4 }
    ],
    appearance: {
      height: 1.0,
      hairColor: 0x3f4c63,
      hairStyle: "cool",
      skinColor: 0xfde2cc,
      topColor: 0x6f747a,
      shirtColor: 0xf7f8fa,
      tieColor: 0x5e9cd3,
      bottomColor: 0x3d434d,
      skirt: false,
      shoeColor: 0x5a85bc,
      glasses: false,
      headphones: false,
      holdingBook: null
    },
    dialogues: {
      morning: [
        "おっ、おはよう。今日の天気、外でサッカーしたら気持ちよさそうだな。",
        "真ん中の机の観葉植物、きのうよりちょっと葉っぱが元気になった気がする。"
      ],
      noon: [
        "算数とか数学って、解けた瞬間にパズルがハマったみたいにスッキリするよな。",
        "廊下の窓から外をのぞくと桜がけっこう見えるぞ。引き戸あけて出てみた？"
      ],
      sunset: [
        "夕方の校庭って、サッカーゴールの影が長くのびてカッコいいんだよな。",
        "おつかれ！今日はこのあと帰ってゲームでもするかな。また明日な！"
      ]
    },
    yardDialogues: [
      "おっ、校庭に出てきたな！そこにサッカーボールあるから、ゴールに向かって蹴ってみろよ！",
      "グラウンドのトラック、一周走ったら気持ちいいぞ。おれも今アップしてたとこだ。",
      "鉄棒と体育倉庫のあたりも懐かしいよな。放課後はここでシュート練習しようぜ！"
    ],
    yardPosition: { x: -3.2, z: 2.2 },
    yardWanderSpots: [
      { x: -3.2, z: 2.2 },
      { x: -5.4, z: 1.5 },
      { x: -2.0, z: 3.6 },
      { x: -4.8, z: 3.5 }
    ],
    libraryDialogues: [
      "おっ、図書室か。おれ今、宇宙と空のしくみの図鑑を読んでたところなんだ。",
      "夕焼けが赤く見える理由って、科学でちゃんと説明できるんだな。けっこう面白いぞ！",
      "地球儀のそばの本棚に世界の雑学もまとまってるから、読んでみなよ。"
    ],
    libraryPosition: { x: 1.8, z: -2.1 },
    libraryWanderSpots: [
      { x: 1.8, z: -2.1 },
      { x: 3.7, z: -0.6 },
      { x: -0.2, z: 0.3 },
      { x: -2.2, z: 2.3 }
    ],
    gymDialogues: [
      "おっ、バスケやりに来たのか！フリースローラインに立ったら勝負スタートだぞ🏀",
      "おれもさっきやってみたけど、真ん中の金ゾーンで『スウィッシュ』決めると一気に点数が伸びるぜ！",
      "よっしゃ、いいシュート見せてくれよ！"
    ],
    gymPosition: { x: 1.6, z: -2.2 },
    gymWanderSpots: [
      { x: 1.6, z: -2.2 },
      { x: 3.2, z: -2.2 },
      { x: 0.6, z: 1.8 },
      { x: 2.8, z: 2.3 }
    ],
    nurseDialogues: [
      "おっ、保健室に来てたのか。おれはさっき体育のあと、ちょっと身長測りに寄ったんだ。",
      "視力検査のランドルト環、意外とゲームっぽくて面白いぞ。全問正解いけるか？",
      "薬品棚の救急箱とか、なんか保健室って秘密基地みたいな安心感あるよな。"
    ],
    nursePosition: { x: 0.7, z: -1.5 },
    nurseWanderSpots: [
      { x: 0.7, z: -1.5 },
      { x: -0.2, z: 1.1 },
      { x: 0.9, z: 2.0 },
      { x: -1.3, z: -1.8 }
    ],
    corridorDialogues: [
      "おっ、こっちの廊下に来たのか。アクティブラーニングラボってどんな部屋になるんだろうな、楽しみだぜ！",
      "図書室も保健室も、ドアの前のマットに乗るだけでスッと入れるぞ。",
      "1くみの教室に戻るなら左のピンクのマットからすぐだぜ。"
    ],
    corridorPosition: { x: 4.5, z: 0.75 },
    corridorWanderSpots: [
      { x: 4.5, z: 0.75 },
      { x: 6.1, z: 0.9 },
      { x: 1.4, z: 0.95 },
      { x: -2.8, z: 0.8 }
    ],
    stamp: { id: "talk_ren", icon: "🌿", label: "れんとおしゃべり" }
  },
  {
    id: "nurse_teacher",
    name: "さとう先生",
    role: "ほけんの先生",
    avatar: "👩‍⚕️",
    badge: "🩹 ほけん",
    onlyInArea: "nurse",
    position: { x: -2.2, z: -0.45 },
    rotationY: 0.55,
    nursePosition: { x: -2.2, z: -0.45 },
    nurseWanderSpots: [
      { x: -2.2, z: -0.45 },
      { x: -1.3, z: -1.7 },
      { x: 0.1, z: -1.4 },
      { x: -1.4, z: 1.8 }
    ],
    appearance: {
      height: 1.04,
      hairColor: 0x6b4c3b,
      hairStyle: "bun",
      eyeStyle: "gentle",
      hairpinColor: 0x8ccab7,
      skinColor: 0xffe4ce,
      topColor: 0xfbfaf6, // 白衣
      shirtColor: 0xdff2ec,
      tieColor: 0x7ab89c,
      bottomColor: 0x6e8499,
      skirt: true,
      shoeColor: 0x7ab89c,
      glasses: false,
      headphones: false,
      holdingBook: 0xfff5e4
    },
    dialogues: {
      morning: [
        "おはよう！保健室のさとうです。身長を測ったり、視力検査ゲームもできるから試してみてね！",
        "窓からの風がきもちいいでしょう？白い薬品棚もきれいに整理したばかりなのよ。"
      ],
      noon: [
        "こんにちは！お昼休みに身長を測りに来る生徒、けっこう多いのよ。あなたも測ってみる？",
        "壁の視力検査表をクリックすると、楽しい視力チェックができるからやってみてね👁️"
      ],
      sunset: [
        "放課後の保健室って、夕日がカーテンに透けてきれいでしょう？",
        "またいつでも遊びに来てね！ベッドや丸スツールに座ってひと息ついていってもいいよ。"
      ]
    },
    nurseDialogues: [
      "いらっしゃい！保健室のさとうです。身長計や壁の視力検査表、よかったら試してみてね！",
      "ベッドの仕切りカーテンはクリックで開け閉めできるよ。手洗い場もピカピカにしてあるの。",
      "この丸いクリーム色のスツール、みんなのお気に入りなのよ。よかったら座っておしゃべりしよう！"
    ],
    stamp: { id: "talk_nurse", icon: "👩‍⚕️", label: "さとう先生とおしゃべり" }
  }
];

// プレイヤーキャラクターの初期見た目
export const PLAYER_APPEARANCE = {
  name: "ハル",
  height: 0.99,
  hairColor: 0xa97449,
  hairStyle: "spiky",
  eyeStyle: "bright",
  skinColor: 0xffe2ca,
  topColor: 0x314a75,
  shirtColor: 0xf2e4c9,
  tieColor: 0xb9443e,
  bottomColor: 0x9fa3a8,
  skirt: false,
  shoeColor: 0x5d88be,
  glasses: false,
  headphones: false,
  hairpinColor: null,
  holdingBook: null
};

// きせかえカスタマイズ選択肢
export const CUSTOMIZE_OPTIONS = {
  hairStyles: [
    { id: "spiky", label: "ツンツン" },
    { id: "cool", label: "ショート" },
    { id: "bob", label: "ボブ" },
    { id: "long", label: "ロング" },
    { id: "bun", label: "おだんご" },
    { id: "twin", label: "ツイン" }
  ],
  hairColors: [
    { hex: 0xa97449, label: "ライトブラウン" },
    { hex: 0x593f32, label: "こげちゃ" },
    { hex: 0x2f3440, label: "くろかみ" },
    { hex: 0x3f4c63, label: "ネイビー" },
    { hex: 0xdab384, label: "ミルクティー" },
    { hex: 0xe39aa9, label: "さくらピンク" },
    { hex: 0x6ea684, label: "ミントグリーン" },
    { hex: 0x6c96c7, label: "そらブルー" }
  ],
  eyeStyles: [
    { id: "bright", label: "😊 ぱっちり笑顔" },
    { id: "gentle", label: "🙂 ほほえみ" },
    { id: "cool", label: "😎 クール" }
  ],
  uniforms: [
    { id: "navy", label: "紺ブレザー", topColor: 0x314a75, shirtColor: 0xf2e4c9, bottomColor: 0x9fa3a8 },
    { id: "green", label: "深緑ブレザー", topColor: 0x2f634f, shirtColor: 0xfffaf2, bottomColor: 0x8a8f96 },
    { id: "gray", label: "グレーブレザー", topColor: 0x6f747a, shirtColor: 0xf7f8fa, bottomColor: 0x3d434d },
    { id: "beige", label: "ベージュニット", topColor: 0xd9b890, shirtColor: 0xfff8ee, bottomColor: 0xb7997f },
    { id: "cream", label: "クリームカーデ", topColor: 0xefe2c6, shirtColor: 0xffffff, bottomColor: 0x7c8ca3 },
    { id: "wine", label: "エンジブレザー", topColor: 0x8c3f4a, shirtColor: 0xfff8ee, bottomColor: 0x6f747c }
  ],
  tieColors: [
    { hex: 0xb9443e, label: "あか" },
    { hex: 0x5e9cd3, label: "みずいろ" },
    { hex: 0xe7a3b0, label: "ピンク" },
    { hex: 0xe5b953, label: "きいろ" },
    { hex: 0x5a9e7c, label: "みどり" },
    { hex: 0x3d5178, label: "こんいろ" }
  ]
};
