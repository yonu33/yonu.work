/**
 * これまでの記録（src/data/history.js）の翻訳。書き方は content.js と同じ。
 *
 * - 並び順は history.js と同じ（古い順）。ja は history.js の text と 1 文字も違わないように書く。
 * - 翻訳がない記録は、英語版・韓国語版・中国語版でも日本語のまま表示する（npm test が知らせる）。
 *
 * イベントなどの名前の書き方:
 * - 公式の訳があれば、それを使う（例: Comic Market 108 / 코믹마켓 108）。
 * - 韓国語は、公式の訳がなければナムウィキの表記を使う（例: 청춘 18 티켓。地名の아이즈와카마츠・하마마츠も同じ）。
 * - どちらもなければ、訳のうしろに日本語の名前を併記する。元の名前で検索できるようにするため。
 *   日本語の名前は、ja から 1 文字も変えずに [[ ]] で囲む。表示するときに [[ ]] は消え、
 *   その部分だけ日本語（lang="ja"）として扱われる。
 */
export const historyTexts = [
  // ---------- 2025 ----------
  {
    ja: 'Discordコミュニティサーバー『UoA Hub』を設立',
    en: 'Founded the Discord community server “UoA Hub”',
    ko: 'Discord 커뮤니티 서버 ‘UoA Hub’ 설립',
    zh: '创建Discord社群服务器“UoA Hub”',
  },
  {
    ja: '会津大学コンピュータ理工学部に入学',
    en: 'Entered the School of Computer Science and Engineering at the University of Aizu',
    ko: '아이즈대학 컴퓨터이공학부 입학',
    zh: '进入会津大学计算机理工学部',
  },
  {
    ja: '『Zli 自己紹介LT 2025』に参加・登壇',
    en: 'Attended and spoke at “Zli Self-Introduction Lightning Talks 2025” ([[Zli 自己紹介LT 2025]])',
    ko: '‘Zli 자기소개 라이트닝 토크 2025’([[Zli 自己紹介LT 2025]]) 참가 및 발표',
    zh: '参加“Zli自我介绍闪电演讲2025”（[[Zli 自己紹介LT 2025]]）并登台演讲',
  },
  {
    ja: '『Zli 大LT 2025 春 in Aizu』に参加',
    en: 'Attended “Zli Big Lightning Talks 2025 Spring in Aizu” ([[Zli 大LT 2025 春 in Aizu]])',
    ko: '‘Zli 대규모 라이트닝 토크 2025 봄 in Aizu’([[Zli 大LT 2025 春 in Aizu]]) 참가',
    zh: '参加“Zli大型闪电演讲2025春 in Aizu”（[[Zli 大LT 2025 春 in Aizu]]）',
  },
  {
    ja: '『Aizu Hack / Re:Aizu Hack』に参加',
    en: 'Took part in “Aizu Hack / Re:Aizu Hack”',
    ko: '‘Aizu Hack / Re:Aizu Hack’ 참가',
    zh: '参加“Aizu Hack / Re:Aizu Hack”',
  },
  {
    ja: 'GDGoC Aizu Co-Organizerに就任',
    en: 'Became a Co-Organizer of GDGoC Aizu',
    ko: 'GDGoC Aizu Co-Organizer 취임',
    zh: '出任GDGoC Aizu的Co-Organizer',
  },
  {
    ja: '初の海外旅行で韓国に8日間滞在（ソウル・金浦・坡州・釜山・東灘・仁川）',
    en: 'First trip abroad: 8 days in South Korea (Seoul, Gimpo, Paju, Busan, Dongtan, and Incheon)',
    ko: '첫 해외여행으로 한국에 8일간 체류(서울·김포·파주·부산·동탄·인천)',
    zh: '首次出国旅行，在韩国停留8天（首尔、金浦、坡州、釜山、东滩、仁川）',
  },
  {
    ja: '『Zli 大LT 2025 秋 in Aizu』に参加',
    en: 'Attended “Zli Big Lightning Talks 2025 Autumn in Aizu” ([[Zli 大LT 2025 秋 in Aizu]])',
    ko: '‘Zli 대규모 라이트닝 토크 2025 가을 in Aizu’([[Zli 大LT 2025 秋 in Aizu]]) 참가',
    zh: '参加“Zli大型闪电演讲2025秋 in Aizu”（[[Zli 大LT 2025 秋 in Aizu]]）',
  },
  {
    ja: '自身のホームページを作成',
    en: 'Created my personal homepage',
    ko: '개인 홈페이지 제작',
    zh: '制作个人主页',
  },
  {
    ja: '独自ドメイン『yonu.work』を取得',
    en: 'Registered my own domain, “yonu.work”',
    ko: '개인 도메인 ‘yonu.work’ 등록',
    zh: '注册个人域名“yonu.work”',
  },
  {
    ja: '『Aizu Advent Calendar 2025』に参加',
    en: 'Took part in “Aizu Advent Calendar 2025”',
    ko: '‘Aizu Advent Calendar 2025’ 참가',
    zh: '参加“Aizu Advent Calendar 2025”',
  },
  {
    ja: '『Zli 学内LT 2025/12』に参加・登壇',
    en: 'Attended and spoke at “Zli On-Campus Lightning Talks 2025/12” ([[Zli 学内LT 2025/12]])',
    ko: '‘Zli 교내 라이트닝 토크 2025/12’([[Zli 学内LT 2025/12]]) 참가 및 발표',
    zh: '参加“Zli校内闪电演讲2025/12”（[[Zli 学内LT 2025/12]]）并登台演讲',
  },

  // ---------- 2026 ----------
  {
    ja: '『防衛省サイバーコンテスト2026』にチーム参加',
    en: 'Competed as a team in Japan’s “Ministry of Defense Cyber Contest 2026” ([[防衛省サイバーコンテスト2026]])',
    ko: '일본 ‘방위성 사이버 콘테스트 2026’([[防衛省サイバーコンテスト2026]])에 팀으로 참가',
    zh: '以团队身份参加日本“防卫省网络安全竞赛2026”（[[防衛省サイバーコンテスト2026]]）',
  },
  {
    // 「肉」と TechTrain をかけた名前のようなので、訳さず発音に合わせる
    ja: '『28卒,29卒学生あつまれ！ニックトレインAIZU』に参加',
    en: 'Attended “Nikku Train AIZU” ([[28卒,29卒学生あつまれ！ニックトレインAIZU]]), an event for students graduating in 2028 and 2029',
    ko: '2028년·2029년 졸업 예정 학생을 위한 행사 ‘닛쿠 트레인 AIZU’([[28卒,29卒学生あつまれ！ニックトレインAIZU]]) 참가',
    zh: '参加面向2028、2029届毕业生的活动“Nikku Train AIZU”（[[28卒,29卒学生あつまれ！ニックトレインAIZU]]）',
  },
  {
    ja: '『GDGoC Japan Hackathon 2026 Kickoff（Sendai）』にスタッフとして参加',
    en: 'Joined “GDGoC Japan Hackathon 2026 Kickoff (Sendai)” as a staff member',
    ko: '‘GDGoC Japan Hackathon 2026 Kickoff(Sendai)’에 스태프로 참가',
    zh: '以工作人员身份参加“GDGoC Japan Hackathon 2026 Kickoff（Sendai）”',
  },
  {
    // 韓国語はナムウィキの表記
    ja: '青春18きっぷで会津若松→別府→仙台を5日間で走破（滞在地：姫路・博多・別府・八幡浜・浜松）',
    en: 'Traveled from Aizuwakamatsu to Beppu and on to Sendai in 5 days with the Seishun 18 Ticket ([[青春18きっぷ]]), stopping in Himeji, Hakata, Beppu, Yawatahama, and Hamamatsu',
    ko: '청춘 18 티켓으로 아이즈와카마츠→벳푸→센다이를 5일 만에 완주(머문 곳: 히메지·하카타·벳푸·야와타하마·하마마츠)',
    zh: '用青春18车票（[[青春18きっぷ]]）在5天内走完会津若松→别府→仙台（停留地：姬路、博多、别府、八幡滨、滨松）',
  },
  {
    ja: '『GDGoC Japan Hackathon 2026 Develop Begin（Sendai）』にスタッフとして参加',
    en: 'Joined “GDGoC Japan Hackathon 2026 Develop Begin (Sendai)” as a staff member',
    ko: '‘GDGoC Japan Hackathon 2026 Develop Begin(Sendai)’에 스태프로 참가',
    zh: '以工作人员身份参加“GDGoC Japan Hackathon 2026 Develop Begin（Sendai）”',
  },
  {
    // 英語は、試験を実施する IPA の公式の名前
    ja: '基本情報技術者試験に合格',
    en: 'Passed the Fundamental Information Technology Engineer Examination',
    ko: '일본 기본정보기술자시험([[基本情報技術者試験]]) 합격',
    zh: '通过日本基本信息技术者考试（[[基本情報技術者試験]]）',
  },
  {
    ja: '『GDGoC Japan Hackathon 2026 Develop Preliminary Round（Sendai）』にスタッフとして参加',
    en: 'Joined “GDGoC Japan Hackathon 2026 Develop Preliminary Round (Sendai)” as a staff member',
    ko: '‘GDGoC Japan Hackathon 2026 Develop Preliminary Round(Sendai)’에 스태프로 참가',
    zh: '以工作人员身份参加“GDGoC Japan Hackathon 2026 Develop Preliminary Round（Sendai）”',
  },
  {
    ja: '『GDGoC Japan Hackathon 2026 Develop Grand Final（Tokyo）』にスタッフ（司会）として参加',
    en: 'Joined “GDGoC Japan Hackathon 2026 Develop Grand Final (Tokyo)” as a staff member (MC)',
    ko: '‘GDGoC Japan Hackathon 2026 Develop Grand Final(Tokyo)’에 스태프(사회)로 참가',
    zh: '以工作人员（主持人）身份参加“GDGoC Japan Hackathon 2026 Develop Grand Final（Tokyo）”',
  },
  {
    ja: 'GDGoC Aizu Organizer（Main）に就任',
    en: 'Became the Organizer (Main) of GDGoC Aizu',
    ko: 'GDGoC Aizu Organizer(Main) 취임',
    zh: '出任GDGoC Aizu的Organizer（Main）',
  },
  {
    ja: 'GDGoC Aizuとして『Zli 技術座談会 2026』に参加',
    en: 'Took part in “Zli Tech Roundtable 2026” ([[Zli 技術座談会 2026]]) as part of GDGoC Aizu',
    ko: 'GDGoC Aizu로서 ‘Zli 기술 좌담회 2026’([[Zli 技術座談会 2026]]) 참가',
    zh: '作为GDGoC Aizu的成员参加“Zli技术座谈会2026”（[[Zli 技術座談会 2026]]）',
  },
  {
    ja: 'AizuDMCの部内DJイベント『INNERSPACE』にDJとして出演（計3回）',
    en: 'Performed as a DJ at “INNERSPACE,” AizuDMC’s in-house DJ event (3 times in total)',
    ko: 'AizuDMC 동아리 내 DJ 행사 ‘INNERSPACE’에 DJ로 출연(총 3회)',
    zh: '以DJ身份参加AizuDMC社团内部的DJ活动“INNERSPACE”（共3次）',
  },
  {
    ja: '『【新入生歓迎】GDGoC Aizu Vibe Coding Hackathon 〜ノリとAIで爆速アプリ開発！〜』にスタッフとして参加',
    en: 'Joined “[New Students Welcome] GDGoC Aizu Vibe Coding Hackathon: Super-Fast App Development with Vibes and AI!” ([[【新入生歓迎】GDGoC Aizu Vibe Coding Hackathon 〜ノリとAIで爆速アプリ開発！〜]]) as a staff member',
    ko: '‘[신입생 환영] GDGoC Aizu Vibe Coding Hackathon: 느낌과 AI로 초고속 앱 개발!’([[【新入生歓迎】GDGoC Aizu Vibe Coding Hackathon 〜ノリとAIで爆速アプリ開発！〜]])에 스태프로 참가',
    zh: '以工作人员身份参加“【欢迎新生】GDGoC Aizu Vibe Coding Hackathon：靠感觉和AI极速开发应用！”（[[【新入生歓迎】GDGoC Aizu Vibe Coding Hackathon 〜ノリとAIで爆速アプリ開発！〜]]）',
  },
  {
    ja: '『GDG on Campus Japan 関西合同新歓』の会津会場にスタッフとして参加',
    en: 'Joined the Aizu venue of the “GDG on Campus Japan Kansai Joint Welcome Event” ([[GDG on Campus Japan 関西合同新歓]]) as a staff member',
    ko: '‘GDG on Campus Japan 간사이 합동 신입생 환영회’([[GDG on Campus Japan 関西合同新歓]]) 아이즈 행사장에 스태프로 참가',
    zh: '以工作人员身份参加“GDG on Campus Japan关西联合迎新会”（[[GDG on Campus Japan 関西合同新歓]]）的会津会场',
  },
  {
    // 会場の名前は、検索できるようにそのまま載せる
    ja: 'AizuDMC主催『GLAZE 54』にDJとして出演（会場：karan堂）',
    en: 'Performed as a DJ at “GLAZE 54,” hosted by AizuDMC (venue: [[karan堂]])',
    ko: 'AizuDMC 주최 ‘GLAZE 54’에 DJ로 출연(장소: [[karan堂]])',
    zh: '以DJ身份参加AizuDMC主办的“GLAZE 54”（场地：[[karan堂]]）',
  },
  {
    ja: '『夏休みプランニングLT会2026』を主催',
    en: 'Organized “Summer Vacation Planning Lightning Talks 2026” ([[夏休みプランニングLT会2026]])',
    ko: '‘여름방학 계획 라이트닝 토크 2026’([[夏休みプランニングLT会2026]]) 주최',
    zh: '主办“暑假计划闪电演讲会2026”（[[夏休みプランニングLT会2026]]）',
  },
  {
    // コミックマーケットは公式の英語名・韓国語名。寄稿した記事の題名は長いので、訳だけを載せる
    ja: '会津大学アニメ研究会の部誌に『日韓オタクカルチャー最前線ーー韓国における日本のオタク文化の流行と双方向の循環について』を寄稿し、『コミックマーケット108』に参加',
    en: 'Contributed “The Front Line of Japanese and Korean Otaku Culture: On the Popularity of Japanese Otaku Culture in Korea and Its Two-Way Circulation” to the University of Aizu Anime Club’s magazine, and took part in “Comic Market 108”',
    ko: '아이즈대학 애니메이션 연구회 회지에 ‘한일 오타쿠 문화 최전선: 한국에서의 일본 오타쿠 문화 유행과 양방향 순환에 대하여’를 기고하고 ‘코믹마켓 108’에 참가',
    zh: '在会津大学动漫研究会的会刊上发表《日韩御宅文化最前线——日本御宅文化在韩国的流行与双向循环》，并参加“Comic Market 108”',
  },
  {
    ja: '韓国に12日間滞在（ソウル・義王・水原・釜山・全州・光州・益山・群山・大田・仁川）',
    en: 'Spent 12 days in South Korea (Seoul, Uiwang, Suwon, Busan, Jeonju, Gwangju, Iksan, Gunsan, Daejeon, and Incheon)',
    ko: '한국에 12일간 체류(서울·의왕·수원·부산·전주·광주·익산·군산·대전·인천)',
    zh: '在韩国停留12天（首尔、义王、水原、釜山、全州、光州、益山、群山、大田、仁川）',
  },
  {
    ja: '『JPHACKS 2026 Hack Day』仙台会場にチーム参加、ブロックスポンサー賞を受賞',
    en: 'Competed as a team at the Sendai venue of “JPHACKS 2026 Hack Day” and won a Block Sponsor Award ([[ブロックスポンサー賞]])',
    ko: '‘JPHACKS 2026 Hack Day’ 센다이 행사장에 팀으로 참가해 블록 스폰서상([[ブロックスポンサー賞]]) 수상',
    zh: '以团队身份参加“JPHACKS 2026 Hack Day”仙台会场，获得赛区赞助商奖（[[ブロックスポンサー賞]]）',
  },
  {
    ja: '『TSKaigi Sendai 2026』にスタッフとして参加',
    en: 'Joined “TSKaigi Sendai 2026” as a staff member',
    ko: '‘TSKaigi Sendai 2026’에 스태프로 참가',
    zh: '以工作人员身份参加“TSKaigi Sendai 2026”',
  },
  {
    ja: '『防衛省サイバーコンテストU-25学生大会』にチーム参加',
    en: 'Competed as a team in Japan’s “Ministry of Defense Cyber Contest U-25 Student Competition” ([[防衛省サイバーコンテストU-25学生大会]])',
    ko: '일본 ‘방위성 사이버 콘테스트 U-25 학생 대회’([[防衛省サイバーコンテストU-25学生大会]])에 팀으로 참가',
    zh: '以团队身份参加日本“防卫省网络安全竞赛U-25学生大赛”（[[防衛省サイバーコンテストU-25学生大会]]）',
  },
  {
    ja: 'AizuDMC主催『GLAZE 55』にDJとして出演（会場：karan堂）',
    en: 'Performed as a DJ at “GLAZE 55,” hosted by AizuDMC (venue: [[karan堂]])',
    ko: 'AizuDMC 주최 ‘GLAZE 55’에 DJ로 출연(장소: [[karan堂]])',
    zh: '以DJ身份参加AizuDMC主办的“GLAZE 55”（场地：[[karan堂]]）',
  },
];
