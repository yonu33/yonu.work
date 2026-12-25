// 「自分について」の Languages は、ビルド時に GitHub から自動で集計する（src/lib/githubLanguages.js）。
// ここは取得に失敗したときだけ使う予備の値（2026-12-25 時点の集計）。
export const fallbackLanguages = [
  { name: "TypeScript", percent: 39.5 },
  { name: "JavaScript", percent: 35.3 },
  { name: "Astro", percent: 23.3 },
  { name: "Python", percent: 1.3 },
  { name: "Rust", percent: 0.6 },
];
