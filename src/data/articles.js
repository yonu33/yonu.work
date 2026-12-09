// 記事の欄で「旅行」に分ける記事の URL。ここに書いていない記事は、すべて「技術」になる。
// 旅行の記事を書いたら、その URL をここに足す（どのサービスの記事でもよい）。
export const travelArticleUrls = [
  "https://yonu.hatenablog.jp/entry/korea-trip-2026-part1",
];

// 記事一覧は src/lib/articles.js がビルド時に Qiita / Zenn / note / はてなブログ から自動で取得する。
// ここは取得に失敗したときだけ使う予備リスト（新しい記事を書いても通常は更新不要）。
export const fallbackArticles = [
  {
    platform: "Qiita",
    title: "大学メールアドレスによるメール認証システムを作ってDiscordの大学コミュニティに導入した話",
    url: "https://qiita.com/yonu/items/fcaac74ca97eb41835b7",
    date: "2025.12.09",
    thumbnail: "https://qiita-user-contents.imgix.net/https%3A%2F%2Fqiita-user-contents.imgix.net%2Fhttps%253A%252F%252Fcdn.qiita.com%252Fassets%252Fpublic%252Farticle-ogp-background-afbab5eb44e0b055cce1258705637a91.png%3Fixlib%3Drb-4.1.1%26w%3D1200%26blend64%3DaHR0cHM6Ly9xaWl0YS11c2VyLXByb2ZpbGUtaW1hZ2VzLmltZ2l4Lm5ldC9odHRwcyUzQSUyRiUyRnMzLWFwLW5vcnRoZWFzdC0xLmFtYXpvbmF3cy5jb20lMkZxaWl0YS1pbWFnZS1zdG9yZSUyRjAlMkY0MjgxMTYwJTJGY2Q0ZTY1MDY0NDMxYTA1ZDY0YjhiMDI0MjVhOTEyMjA0ZmI5ZTMxNCUyRnhfbGFyZ2UucG5nJTNGMTc3MTY1MzE3MT9peGxpYj1yYi00LjEuMSZhcj0xJTNBMSZmaXQ9Y3JvcCZtYXNrPWVsbGlwc2UmYmc9RkZGRkZGJmZtPXBuZzMyJnM9OGI5N2ZiNTM0MzJhOTBlMjgzMDcwNzRkODVhNmU0NWM%26blend-x%3D120%26blend-y%3D467%26blend-w%3D82%26blend-h%3D82%26blend-mode%3Dnormal%26s%3De43bcfe93dc8a20b7a8841f51cb69c2f?ixlib=rb-4.1.1&w=1200&fm=jpg&mark64=aHR0cHM6Ly9xaWl0YS11c2VyLWNvbnRlbnRzLmltZ2l4Lm5ldC9-dGV4dD9peGxpYj1yYi00LjEuMSZ3PTk2MCZoPTMyNCZ0eHQ9JUU1JUE0JUE3JUU1JUFEJUE2JUUzJTgzJUExJUUzJTgzJUJDJUUzJTgzJUFCJUUzJTgyJUEyJUUzJTgzJTg5JUUzJTgzJUFDJUUzJTgyJUI5JUUzJTgxJUFCJUUzJTgyJTg4JUUzJTgyJThCJUUzJTgzJUExJUUzJTgzJUJDJUUzJTgzJUFCJUU4JUFBJThEJUU4JUE4JUJDJUUzJTgyJUI3JUUzJTgyJUI5JUUzJTgzJTg2JUUzJTgzJUEwJUUzJTgyJTkyJUU0JUJEJTlDJUUzJTgxJUEzJUUzJTgxJUE2RGlzY29yZCVFMyU4MSVBRSVFNSVBNCVBNyVFNSVBRCVBNiVFMyU4MiVCMyVFMyU4MyU5RiVFMyU4MyVBNSVFMyU4MyU4QiVFMyU4MyU4NiVFMyU4MiVBMyVFMyU4MSVBQiVFNSVCMCU4RSVFNSU4NSVBNSVFMyU4MSU5NyVFMyU4MSU5RiVFOCVBOSVCMSZ0eHQtYWxpZ249bGVmdCUyQ3RvcCZ0eHQtY29sb3I9JTIzMUUyMTIxJnR4dC1mb250PUhpcmFnaW5vJTIwU2FucyUyMFc2JnR4dC1zaXplPTU2JnR4dC1wYWQ9MCZzPWQ0MTQxMjZkZjA0ZDhjODFjZWEyZDkwYWI2NmE1Yzcx&mark-x=120&mark-y=112&blend64=aHR0cHM6Ly9xaWl0YS11c2VyLWNvbnRlbnRzLmltZ2l4Lm5ldC9-dGV4dD9peGxpYj1yYi00LjEuMSZ3PTgzOCZoPTU4JnR4dD0lNDB5b251JnR4dC1jb2xvcj0lMjMxRTIxMjEmdHh0LWZvbnQ9SGlyYWdpbm8lMjBTYW5zJTIwVzYmdHh0LXNpemU9MzYmdHh0LXBhZD0wJnM9NjJjZDQ2Y2ExZDM5N2I1YzU5YzJlYWI0MWZkZDg5ODE&blend-x=242&blend-y=480&blend-w=838&blend-h=46&blend-fit=crop&blend-crop=left%2Cbottom&blend-mode=normal&s=1568e3510ca0c569ae5ee1837d86d2fd"
  },
  {
    platform: "note",
    title: "Visual Studio CodeでRemote SSHのすすめ～自宅でも大学の課題をする方法～【会津大生向け】",
    url: "https://note.com/yonu33/n/n2391204a1fbe",
    date: "2025.11.15",
    thumbnail: "https://assets.st-note.com/production/uploads/images/229398634/rectangle_large_type_2_1f13574cfc3f0f93c4462d0d78cebe99.png?width=800"
  }
];
