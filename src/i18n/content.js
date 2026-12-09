/**
 * プロフィール・作品・記録の種類の翻訳。
 *
 * - ja は src/data/ の日本語と 1 文字も違わないように書く。ここが一致した文だけが翻訳される。
 * - src/data/ の日本語を変えたら、ここの ja・en・ko も直す。直すまでは、英語版と韓国語版にも
 *   新しい日本語がそのまま出る（古い翻訳が残らないようにするため）。
 * - 翻訳がない文や、使われなくなった翻訳があると npm test が知らせる。
 * - 年表の本文は history.js、記事の題名は articles.js（同じフォルダ）に分けてある。相互リンクの紹介文は翻訳しない。
 */
export const content = [
  // ---------- プロフィール（profile.js） ----------
  {
    // トップの切符に出る。日本語と行数が違っても、猫の位置は Hero.astro がそろえる
    ja: '会津大学コンピュータ理工学部 2025年度入学生（UoA33）',
    en: 'School of Computer Science and Engineering, The University of Aizu (entered in 2025, UoA33)',
    ko: '아이즈대학 컴퓨터이공학부 2025년 입학(UoA33)',
  },
  { ja: '名前', en: 'Name', ko: '이름' },
  { ja: '生年月日', en: 'Born', ko: '생년월일' },
  { ja: '2006年10月12日', en: 'October 12, 2006', ko: '2006년 10월 12일' },
  { ja: '出身地', en: 'From', ko: '출신지' },
  { ja: '宮城県仙台市', en: 'Sendai, Miyagi, Japan', ko: '일본 미야기현 센다이시' },
  { ja: '所属', en: 'Affiliation', ko: '소속' },
  {
    ja: '会津大学コンピュータ理工学部（2025年度入学・33期生）、GDGoC Aizu（Main Organizer）',
    en: 'School of Computer Science and Engineering, The University of Aizu (entered in 2025, 33rd class); GDGoC Aizu (Main Organizer)',
    ko: '아이즈대학 컴퓨터이공학부(2025년 입학·33기), GDGoC Aizu(Main Organizer)',
  },
  { ja: 'サークル', en: 'Clubs', ko: '동아리' },
  {
    ja: 'カンフー部、DMC（DJ）、アニメ研究会、Zli（技術系）等',
    en: 'Kung Fu Club, DMC (DJ), Anime Club, Zli (tech), and others',
    ko: '쿵후부, DMC(DJ), 애니메이션 연구회, Zli(기술) 등',
  },
  { ja: '趣味', en: 'Hobbies', ko: '취미' },
  { ja: '旅行、音楽、韓国語', en: 'Travel, music, Korean', ko: '여행, 음악, 한국어' },
  { ja: '関心領域', en: 'Interests', ko: '관심 분야' },
  {
    ja: 'AI / LLM, Web開発, セキュリティ, 電子工作',
    en: 'AI / LLMs, web development, security, electronics',
    ko: 'AI / LLM, 웹 개발, 보안, 전자공작',
  },
  {
    ja: '基本情報技術者, 危険物取扱者乙種4類, 韓国語（旅行に十分な程度）',
    en: 'Fundamental Information Technology Engineer (Japan), Hazardous Materials Handler Class B Group 4 (Japan), Korean (enough for travel)',
    ko: '기본정보기술자(일본), 위험물취급자 을종 제4류(일본), 한국어(여행에 충분한 정도)',
  },

  // 連絡先のひとこと（profile.js の contacts の note）
  { ja: '作ったもののコード', en: 'Code for my projects', ko: '만든 것의 코드' },
  { ja: '日々のつぶやき', en: 'Everyday posts', ko: '일상 이야기' },
  { ja: 'お仕事・ご相談はこちら', en: 'For work and inquiries', ko: '업무·문의는 여기로' },
  { ja: 'DMもどうぞ', en: 'DMs welcome', ko: 'DM도 환영해요' },

  // ---------- 作ったもの（projects.js） ----------
  // MoveGUI by Hand
  {
    ja: 'MediaPipeを用いたハンドジェスチャ画面操作アプリ',
    en: 'An app for controlling the screen with hand gestures, built with MediaPipe',
    ko: 'MediaPipe를 사용한 손동작 화면 조작 앱',
  },
  {
    ja: '高校時代に課題研究で制作。MediaPipeを用いたハンドジェスチャ認識によって、上下スクロールやクリック操作のような画面操作をWebカメラを通して非接触で可能としたアプリケーション。',
    en: 'Made for a high school research project. It recognizes hand gestures with MediaPipe, so you can scroll up and down, click, and control the screen through a webcam without touching anything.',
    ko: '고등학교 과제 연구로 제작. MediaPipe로 손동작을 인식해, 위아래 스크롤이나 클릭 같은 화면 조작을 웹캠으로 비접촉으로 할 수 있게 한 애플리케이션.',
  },
  {
    ja: 'Raspberry Pi 4 Model B 4GB, RasTechカメラモジュール',
    en: 'Raspberry Pi 4 Model B 4GB, RasTech camera module',
    ko: 'Raspberry Pi 4 Model B 4GB, RasTech 카메라 모듈',
  },
  {
    ja: 'MoveGUI by Handの21点ハンドランドマーク認識とジェスチャ操作一覧',
    en: "MoveGUI by Hand's 21-point hand landmark recognition and its list of gestures",
    ko: 'MoveGUI by Hand의 손 랜드마크 21개 인식과 제스처 조작 목록',
  },

  // gakushoku-bot（「Discord に届く」ことが作った理由なので、訳でも Discord を残す）
  {
    ja: '毎日定時に会津大学の学食メニューをDiscordへ通知するBot',
    en: 'A bot that posts the University of Aizu cafeteria menu to Discord at set times every day',
    ko: '매일 정해진 시간에 아이즈대학 학식 메뉴를 Discord로 알려 주는 봇',
  },
  {
    ja: '献立がDiscordに自動で届くと便利だと思い制作。毎日定時に会津大学の学食メニューをDiscordへ通知するアプリケーション。10:00に『日替わりランチ』、15:30に『夕食セット』、19:00に『明日のメニュー予告』を通知する。',
    en: "Made because I thought it would be handy to have the menu delivered to Discord automatically. It posts the University of Aizu cafeteria menu to Discord at set times every day: the daily lunch at 10:00, the dinner set at 15:30, and a preview of the next day's menu at 19:00.",
    ko: '식단이 Discord로 자동으로 오면 편리할 것 같아 제작. 매일 정해진 시간에 아이즈대학 학식 메뉴를 Discord로 알려 주는 애플리케이션. 10:00에 ‘오늘의 런치’, 15:30에 ‘저녁 세트’, 19:00에 ‘내일 메뉴 예고’를 알려 준다.',
  },
  {
    ja: 'gakushoku-botの定時通知スケジュールとDiscord通知イメージ',
    en: "gakushoku-bot's posting schedule and a sample Discord post",
    ko: 'gakushoku-bot의 알림 시간표와 Discord 알림 예시',
  },

  // uoa-hub-auth-bot
  {
    ja: '大学Discordのメール認証＆自動ロール付与システム',
    en: 'Email verification and automatic role assignment for university Discord servers',
    ko: '대학 Discord 이메일 인증 및 자동 역할 부여 시스템',
  },
  {
    ja: '手作業だった会津大生の確認を自動化したくて制作。大学コミュニティや関連団体のDiscordサーバー参加者向けのメール認証システム。大学ドメインのメールアドレスで認証し、自動でロールを付与する。',
    en: 'Made to automate checking that members are University of Aizu students, which used to be done by hand. It is an email verification system for people joining the Discord servers of the university community and related groups. It verifies a university email address and assigns a role automatically.',
    ko: '수작업이던 아이즈대학 학생 확인을 자동화하고 싶어 제작. 대학 커뮤니티와 관련 단체의 Discord 서버 참가자를 위한 이메일 인증 시스템. 대학 도메인의 이메일 주소로 인증하면 역할을 자동으로 부여한다.',
  },
  {
    ja: 'uoa-hub-auth-botの学籍メール認証からロール自動付与までの流れ',
    en: 'How uoa-hub-auth-bot works, from verifying a university email address to assigning a role automatically',
    ko: 'uoa-hub-auth-bot의 학교 이메일 인증부터 역할 자동 부여까지의 흐름',
  },

  // akabeko-reminder-bot
  {
    ja: '会津弁で喋る中規模コミュニティ向けリマインダーBot',
    en: 'A reminder bot for mid-sized communities that speaks the Aizu dialect',
    ko: '아이즈 사투리로 말하는 중간 규모 커뮤니티용 리마인더 봇',
  },
  {
    ja: '全員に共通の予定を、まとめて自動で通知したくて制作。Discord上で登録した予定をロールまたはユーザ個人単位に向けて会津弁でメンションする、中規模コミュニティ向けリマインダーBot。',
    en: 'Made to automatically remind everyone at once about the events they share. It is a reminder bot for mid-sized communities: once an event is added in Discord, the bot mentions roles or individual users in the Aizu dialect.',
    ko: '모두에게 공통된 일정을 한꺼번에 자동으로 알리고 싶어 제작. Discord에 등록한 일정을 역할이나 개별 사용자에게 아이즈 사투리로 멘션해 알리는, 중간 규모 커뮤니티용 리마인더 봇.',
  },
  {
    ja: 'akabeko-reminder-botのスラッシュコマンドと会津弁リマインド通知イメージ',
    en: "akabeko-reminder-bot's slash commands and a sample reminder in the Aizu dialect",
    ko: 'akabeko-reminder-bot의 슬래시 명령어와 아이즈 사투리 알림 예시',
  },

  // もうつく（アプリの画面に出ているローマ字の名前に合わせる）
  { ja: 'もうつく', en: 'Motsuku', ko: 'Motsuku' },
  {
    ja: '位置情報で待ち合わせを支援するWebアプリ',
    en: 'A web app that uses location sharing to help people meet up',
    ko: '위치 정보로 만남을 돕는 웹 앱',
  },
  {
    ja: 'JPHACKS 2026 Hack Day（仙台会場）でチーム開発した、遅刻する側と待つ側の双方を支援する位置情報共有Webアプリ。バックエンドを主に担当し、ルーム管理や位置情報共有など、アプリの中核となる仕組みの構築に取り組んだ。',
    en: 'A location-sharing web app our team built at JPHACKS 2026 Hack Day (Sendai venue) to help both people who are running late and those waiting for them. I mainly worked on the backend, building core parts of the app such as room management and location sharing.',
    ko: 'JPHACKS 2026 Hack Day(센다이 행사장)에서 팀으로 개발한, 늦는 사람과 기다리는 사람을 모두 돕는 위치 정보 공유 웹 앱. 주로 백엔드를 맡아 방 관리와 위치 정보 공유 등 앱의 핵심이 되는 부분을 만들었다.',
  },
  {
    ja: 'もうつくの待ち合わせマップと到着予想時刻の画面',
    en: "Motsuku's screen with the meetup map and estimated arrival times",
    ko: 'Motsuku의 만남 장소 지도와 예상 도착 시간 화면',
  },

  // tecupid
  {
    ja: 'エンジニアのための技術マッチングアプリ',
    en: 'A tech matchmaking app for engineers',
    ko: '엔지니어를 위한 기술 매칭 앱',
  },
  {
    ja: '次に何を学ぶか選ぶための指標がほしくて制作。技術名を伏せた「特徴カード」に「すき」か「興味なし」で答えると、言語やフレームワークなど9部門から、次に学ぶ技術を推薦するWebアプリ。マッチングした結果は、サムネイル付きでXに共有できる。',
    en: 'Made because I wanted something to guide me in choosing what to learn next. In this web app, you answer “like” or “not interested” to feature cards that hide the name of each technology, and it recommends what to learn next from nine categories, including languages and frameworks. You can share your match on X with a thumbnail.',
    ko: '다음에 무엇을 배울지 고를 때 참고할 기준이 필요해 제작. 기술 이름을 숨긴 ‘특징 카드’에 ‘좋아요’나 ‘관심 없음’으로 답하면, 언어와 프레임워크 등 9개 부문에서 다음에 배울 기술을 추천하는 웹 앱. 매칭 결과는 섬네일과 함께 X에 공유할 수 있다.',
  },
  {
    ja: 'Cloudflare Workers（Static Assets）',
    en: 'Cloudflare Workers (Static Assets)',
    ko: 'Cloudflare Workers(Static Assets)',
  },

  // ---------- 記録の種類（history.js の historyTypes） ----------
  { ja: '運営', en: 'Organizing', ko: '운영' },
  { ja: '登壇・参加', en: 'Talks & Events', ko: '발표·참가' },
  { ja: '出場', en: 'Competitions', ko: '대회 출전' },
  { ja: '制作・執筆', en: 'Making & Writing', ko: '제작·집필' },
  { ja: '学業・資格', en: 'Education', ko: '학업·자격' },
  { ja: '旅・趣味', en: 'Travel & Hobbies', ko: '여행·취미' },
];
