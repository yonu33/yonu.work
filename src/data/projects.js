export const projects = [
  {
    id: "MoveGUI-by-Hand",
    title: "MoveGUI by Hand",
    // カードの表面に出す主な技術（2〜3個）
    tags: ["Python", "MediaPipe", "Raspberry Pi"],
    period: "2024.03 - 2025.01",
    summary: "MediaPipeを用いたハンドジェスチャ画面操作アプリ",
    description: "高校時代に課題研究で制作。MediaPipeを用いたハンドジェスチャ認識によって、上下スクロールやクリック操作のような画面操作をWebカメラを通して非接触で可能としたアプリケーション。",
    stack: {
      Frontend: "Tkinter",
      Backend: "Python (MediaPipe, scikit-learn, NumPy, PyAutoGUI, OpenCV, Joblib)",
      Infrastructure: "Raspberry Pi 4 Model B 4GB, RasTechカメラモジュール"
    },
    github: "非公開",
    image: "/projects/movegui-by-hand.png",
    imageAlt: "MoveGUI by Handの21点ハンドランドマーク認識とジェスチャ操作一覧"
  },
  {
    id: "gakushoku-bot",
    title: "gakushoku-bot",
    tags: ["JavaScript", "Cloudflare Workers", "Discord"],
    period: "2025.11 -",
    summary: "毎日定時に会津大学の学食メニューをDiscordへ通知するBot",
    description: "Discordで学食が分かると便利だと思い制作。毎日定時に会津大学の学食メニューをDiscordへ通知するアプリケーション。10:00に『日替わりランチ』、15:30に『夕食セット』、19:00に『明日のメニュー予告』を通知する。",
    stack: {
      Frontend: "Discord Client",
      Backend: "Discord Webhook API, JavaScript",
      Infrastructure: "Cloudflare Workers (Cron Triggers)",
      Test: "Node.js test runner, GitHub Actions"
    },
    github: "https://github.com/yonu33/gakushoku-bot",
    image: "/projects/gakushoku-bot.png",
    imageAlt: "gakushoku-botの定時通知スケジュールとDiscord通知イメージ"
  },
  {
    id: "uoa-hub-auth-bot",
    title: "uoa-hub-auth-bot",
    tags: ["JavaScript", "Cloudflare Workers", "GAS"],
    period: "2025.11",
    summary: "大学Discordのメール認証＆自動ロール付与システム",
    description: "手作業での会津大生の確認に限界があったため制作。大学コミュニティや関連団体のDiscordサーバー参加者向けのメール認証システム。大学ドメインのメールアドレスで認証し、自動でロールを付与する。",
    stack: {
      Frontend: "Discord Client, HTML, CSS",
      Backend: "JavaScript (Discord API, Gmail API)",
      Database: "Google Sheets",
      Infrastructure: "Cloudflare Workers, Google Apps Script"
    },
    github: "非公開",
    article: "https://qiita.com/yonu/items/fcaac74ca97eb41835b7",
    image: "/projects/uoa-hub-auth-bot.png",
    imageAlt: "uoa-hub-auth-botの学籍メール認証からロール自動付与までの流れ"
  },
  {
    id: "akabeko-reminder-bot",
    title: "akabeko-reminder-bot",
    tags: ["Python", "discord.py", "Docker"],
    period: "2026.01",
    summary: "会津弁で喋る中規模コミュニティ向けリマインダーBot",
    description: "全員に共通の予定は、一度に通知できたほうが便利だと思い制作。Discord上で登録した予定をロールまたはユーザ個人単位に向けて会津弁でメンションする、中規模コミュニティ向けリマインダーBot。",
    stack: {
      Frontend: "Discord Client",
      Backend: "Python 3.11 (discord.py, python-dateutil)",
      Database: "SQLite",
      Infrastructure: "Docker, Docker Compose, Raspberry Pi 4 Model B"
    },
    github: "https://github.com/yonu33/akabeko-reminder-bot",
    image: "/projects/akabeko-reminder-bot.png",
    imageAlt: "akabeko-reminder-botのスラッシュコマンドと会津弁リマインド通知イメージ"
  },
  {
    id: "motsuku",
    title: "もうつく",
    tags: ["TypeScript", "React", "Hono"],
    period: "2026.10",
    summary: "位置情報で待ち合わせを支援するWebアプリ",
    description: "JPHACKS 2026 Hack Day（仙台会場）でチーム開発した、遅刻する側と待つ側の双方を支援する位置情報共有Webアプリ。バックエンドを主に担当し、ルーム管理や位置情報共有など、アプリの中核となる仕組みの構築に取り組んだ。",
    stack: {
      Frontend: "React 19, TypeScript, Vite, react-map-gl, MapLibre GL",
      Backend: "Hono, TypeScript",
      Database: "Cloudflare Workers KV",
      Infrastructure: "Cloudflare Workers, Cloudflare Pages"
    },
    github: "https://github.com/jphacks/sd_2604",
    // リポジトリの README に載せているアプリの画面
    image: "https://github.com/user-attachments/assets/da46d28b-b139-4ccf-bbec-172ce1c2f16e",
    imageAlt: "もうつくの待ち合わせマップと到着予想時刻の画面"
  },
  {
    id: "tecupid",
    title: "tecupid",
    tags: ["TypeScript", "Astro", "Cloudflare Workers"],
    period: "2026.11",
    summary: "エンジニアのための技術マッチングアプリ",
    description: "次に何を学ぶか選ぶための指標がほしくて制作。技術名を伏せた「特徴カード」に「すき」か「興味なし」で答えると、言語やフレームワークなど9部門から、次に学ぶ技術を推薦するWebアプリ。マッチングした結果は、サムネイル付きでXに共有できる。",
    stack: {
      Frontend: "Astro 7, React 19, TypeScript",
      Infrastructure: "Cloudflare Workers（Static Assets）",
      Test: "Vitest"
    },
    github: "https://github.com/yonu33/tecupid",
    // 公開中のサイト（詳細に「サイトを開く」として出す）
    site: "https://tecupid.yonu.work"
  }
];