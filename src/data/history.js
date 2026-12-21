// 記録の種類（キー → 表示名）。年表の絞り込みボタンはこの順に並ぶ
// 記録を足すときは type にこのキーのどれかを入れる（入れ忘れるとビルドが止まる）
// 旅の記録は、trip に足跡マップの旅の id（src/data/travel.js）を書くと、押したときに足跡マップでその旅が開く
export const historyTypes = {
  organize: "運営",
  talk: "登壇・参加",
  compete: "出場",
  make: "制作・執筆",
  study: "学業・資格",
  hobby: "旅・趣味",
};

export const history = [
  { date: "2025.03.09", type: "organize", text: "Discordコミュニティサーバー『UoA Hub』を設立", href: "https://discord.com/invite/9ZCgqNzqF7" },
  { date: "2025.04.01", type: "study", text: "会津大学コンピュータ理工学部に入学" },
  { date: "2025.04.19", type: "talk", text: "『Zli 自己紹介LT 2025』に参加・登壇", href: "https://zli.connpass.com/event/351491/" },
  { date: "2025.05.10", type: "talk", text: "『Zli 大LT 2025 春 in Aizu』に参加", href: "https://zli.connpass.com/event/351157/" },
  { date: "2025.06.14", type: "compete", text: "『Aizu Hack / Re:Aizu Hack』に参加", href: "https://zli.connpass.com/event/349133/" },
  { date: "2025.08.25", type: "organize", text: "GDGoC Aizu Co-Organizerに就任", href: "https://gdg.community.dev/gdg-on-campus-university-of-aizu-fukushima-japan/" },
  { date: "2025.09.11 - 09.18", type: "hobby", text: "初の海外旅行で韓国に8日間滞在（ソウル・金浦・坡州・釜山・東灘・仁川）", trip: "korea-2025-autumn" },
  { date: "2025.10.18", type: "talk", text: "『Zli 大LT 2025 秋 in Aizu』に参加", href: "https://zli.connpass.com/event/367954/" },
  { date: "2025.10.31", type: "make", text: "自身のホームページを作成" },
  { date: "2025.11.24", type: "make", text: "独自ドメイン『yonu.work』を取得", href: "https://yonu.work" },
  { date: "2025.12.09", type: "make", text: "『Aizu Advent Calendar 2025』に参加", href: "https://adventar.org/calendars/12305" },
  { date: "2025.12.20", type: "talk", text: "『Zli 学内LT 2025/12』に参加・登壇", href: "https://zli.connpass.com/event/378936/" },
  { date: "2026.02.01", type: "compete", text: "『防衛省サイバーコンテスト2026』にチーム参加", href: "https://www.mod.go.jp/j/approach/defense/cyber/c_contest/2026.html" },
  { date: "2026.02.13", type: "talk", text: "『28卒,29卒学生あつまれ！ニックトレインAIZU』に参加", href: "https://techtrain.connpass.com/event/377936/" },
  { date: "2026.02.22", type: "organize", text: "『GDGoC Japan Hackathon 2026 Kickoff（Sendai）』にスタッフとして参加", href: "https://gdg.community.dev/events/details/google-gdg-on-campus-university-of-aizu-fukushima-japan-presents-gdgoc-japan-hackathon/cohost-gdg-on-campus-tokyo-metropolitan-university-tokyo-japan/" },
  { date: "2026.03.07 - 03.11", type: "hobby", text: "青春18きっぷで会津若松→別府→仙台を5日間で走破（滞在地：姫路・博多・別府・八幡浜・浜松）", trip: "seishun18-2026-spring" },
  { date: "2026.03.14", type: "organize", text: "『GDGoC Japan Hackathon 2026 Develop Begin（Sendai）』にスタッフとして参加", href: "https://gdg.community.dev/events/details/google-gdg-on-campus-university-of-aizu-fukushima-japan-presents-gdgoc-japan-hackathon/cohost-gdg-on-campus-tokyo-metropolitan-university-tokyo-japan/" },
  { date: "2026.03.19", type: "study", text: "基本情報技術者試験に合格" },
  { date: "2026.03.22", type: "organize", text: "『GDGoC Japan Hackathon 2026 Develop Preliminary Round（Sendai）』にスタッフとして参加", href: "https://gdg.community.dev/events/details/google-gdg-on-campus-university-of-aizu-fukushima-japan-presents-gdgoc-japan-hackathon/cohost-gdg-on-campus-tokyo-metropolitan-university-tokyo-japan/" },
  { date: "2026.03.29", type: "organize", text: "『GDGoC Japan Hackathon 2026 Develop Grand Final（Tokyo）』にスタッフ（司会）として参加", href: "https://gdg.community.dev/events/details/google-gdg-on-campus-university-of-aizu-fukushima-japan-presents-gdgoc-japan-hackathon/cohost-gdg-on-campus-tokyo-metropolitan-university-tokyo-japan/" },
  { date: "2026.04.01", type: "organize", text: "GDGoC Aizu Organizer（Main）に就任", href: "https://gdg.community.dev/gdg-on-campus-university-of-aizu-fukushima-japan/" },
  { date: "2026.04.18", type: "talk", text: "GDGoC Aizuとして『Zli 技術座談会 2026』に参加", href: "https://zli.connpass.com/event/389581/" },
  { date: "2026.04.24 - 11.13", type: "hobby", text: "AizuDMCの部内DJイベント『INNERSPACE』にDJとして出演（計3回）", href: "https://x.com/aizudmc" },
  { date: "2026.04.29", type: "organize", text: "『【新入生歓迎】GDGoC Aizu Vibe Coding Hackathon 〜ノリとAIで爆速アプリ開発！〜』にスタッフとして参加", href: "https://gdg.community.dev/events/details/google-gdg-on-campus-university-of-aizu-fukushima-japan-presents-xin-ru-sheng-huan-ying-gdgoc-aizu-vibe-coding-hackathon-noritoaidebao-su-apurikai-fa/" },
  { date: "2026.05.09", type: "organize", text: "『GDG on Campus Japan 関西合同新歓』の会津会場にスタッフとして参加", href: "https://gdg.community.dev/events/details/google-gdg-on-campus-university-of-osaka-osaka-japan-presents-gdg-on-campus-japan-guan-xi-he-tong-xin-huan/cohost-gdg-on-campus-university-of-aizu-fukushima-japan" },
  { date: "2026.07.12", type: "hobby", text: "AizuDMC主催『GLAZE 54』にDJとして出演（会場：karan堂）", href: "https://x.com/aizudmc/status/2074037209376948614" },
  { date: "2026.08.08", type: "organize", text: "『夏休みプランニングLT会2026』を主催", href: "https://gdg.community.dev/events/details/google-gdg-on-campus-university-of-aizu-fukushima-japan-presents-xia-xiu-mipuranningulthui-2026/" },
  { date: "2026.08.16", type: "make", text: "会津大学アニメ研究会の部誌に『日韓オタクカルチャー最前線ーー韓国における日本のオタク文化の流行と双方向の循環について』を寄稿し、『コミックマーケット108』に参加", href: "https://duani.booth.pm/items/8763624" },
  { date: "2026.08.28 - 09.08", type: "hobby", text: "韓国に12日間滞在（ソウル・義王・水原・釜山・全州・光州・益山・群山・大田・仁川）", trip: "korea-2026-summer" },
  { date: "2026.10.17 - 10.18", type: "compete", text: "『JPHACKS 2026 Hack Day』仙台会場にチーム参加、ブロックスポンサー賞を受賞", href: "https://jphacks.com/2026/hackday/sd/" },
  { date: "2026.11.01", type: "organize", text: "『TSKaigi Sendai 2026』にスタッフとして参加", href: "https://tskaigi.connpass.com/event/399797/" },
  { date: "2026.11.29", type: "compete", text: "『防衛省サイバーコンテストU-25学生大会』にチーム参加", href: "https://www.mod.go.jp/j/approach/defense/cyber/c_contest/modccu25.html" },
  { date: "2026.12.20", type: "hobby", text: "AizuDMC主催『GLAZE 55』にDJとして出演（会場：karan堂）", href: "https://x.com/aizudmc/status/2133102006625878268" }
];
