export const profile = {
  name: "yonu",
  bio: "会津大学コンピュータ理工学部 2025年度入学生（UoA33）",
  role: "GDGoC Aizu Organizer / UoA Hub Administrator",
  avatar: "https://avatars.githubusercontent.com/u/175496140",
  email: "contact[at]yonu.work",
  // 連絡先の欄。icon は src/assets/icons/ のファイル名、note はひとこと（翻訳は src/i18n/content.js）
  contacts: [
    { label: "GitHub", val: "@yonu33", href: "https://github.com/yonu33", icon: "github", note: "作ったもののコード" },
    { label: "X (Twitter)", val: "@yonu33", href: "https://x.com/i/user/1898003250068262912", icon: "x", note: "日々のつぶやき" },
    { label: "Email", val: "contact[at]yonu.work", icon: "mail", note: "お仕事・ご相談はこちら" },
    { label: "Discord", val: "@yonu33", href: "https://discord.com/users/1347610481233494139", icon: "discord", note: "DMもどうぞ" }
  ],
  // 検索エンジンに「同じ人のアカウント」と伝える一覧（ページには表示しない。Layout.astro の JSON-LD で使う）
  // Discord は本人のプロフィール。UoA Hub（コミュニティサーバー）の招待リンクは年表にだけ載せ、ここには入れない
  sameAs: [
    "https://github.com/yonu33",
    "https://x.com/i/user/1898003250068262912",
    "https://discord.com/users/1347610481233494139",
    "https://qiita.com/yonu",
    "https://zenn.dev/yonu",
    "https://note.com/yonu33",
    "https://yonu.hatenablog.jp/"
  ],
  personal: [
    { label: "名前", value: "yonu" },
    { label: "生年月日", value: "2006年10月12日" },
    { label: "出身地", value: "宮城県仙台市" },
    { label: "所属", value: "会津大学コンピュータ理工学部（2025年度入学・33期生）、GDGoC Aizu（Main Organizer）" },
    { label: "サークル", value: "カンフー部、DMC（DJ）、アニメ研究会、Zli（技術系）等" },
    { label: "趣味", value: "旅行、音楽、韓国語" },
    { label: "関心領域", value: "AI / LLM、Web開発、セキュリティ、電子工作" }
  ],
  // 技術スタック。icon は src/data/techIcons.js の名前、dir はツリー表示のフォルダ名。メインで使うものを上・左に置く
  tech: [
    { cat: "Languages", dir: "languages/", icon: "code", items: ["JavaScript", "Python", "C#", "C"] },
    { cat: "Web / Frameworks", dir: "web-frameworks/", icon: "window", items: ["Astro", "React", "Hono", "HTML / CSS", "Vite", ".NET (WPF)"] },
    { cat: "Cloud / Infra", dir: "cloud-infra/", icon: "cloud", items: ["Cloudflare (Workers / Pages / D1 / KV)", "SQLite", "Docker", "Raspberry Pi"] },
    { cat: "Tools", dir: "tools/", icon: "toolbox", items: ["Git / GitHub", "GitHub Actions", "Discord API", "Vitest", "GAS", "MediaPipe"] },
    { cat: "Learning", dir: "learning/", icon: "book", items: ["TypeScript", "Rust"] }
  ],
  // 資格（翻訳は src/i18n/content.js）
  certifications: ["基本情報技術者", "危険物取扱者乙種4類"]
};
