// 猫のドット絵（src/data/cat.js の normal）から作る画像ファイルの一覧。
// generate-cat.mjs が書き出しに、test/site.test.js が作り忘れの確認に使う。
//   size … 画像の 1 辺（px）、dot … 1 ドットの大きさ（px）。どのドットも同じ大きさになるように、dot は整数にする
export const catSvg = 'public/favicon.svg'; // ブラウザのタブ用（SVG 対応ブラウザ向け）と、相互リンクでほかのサイトに使ってもらうアイコン（SVG）

export const catImages = [
  { file: 'public/favicon.png', size: 256, dot: 16 }, // PNG 版のタブ用アイコンと、相互リンクでほかのサイトに使ってもらうアイコン
  { file: 'public/favicon-192.png', size: 192, dot: 10 }, // 検索結果のアイコン（まわりに 16px の余白）
  { file: 'public/apple-touch-icon.png', size: 180, dot: 9 }, // iPhone の「ホーム画面に追加」（まわりに 18px の余白）
  { file: 'scripts/og/cat.png', size: 128, dot: 8 }, // OGP 画像（npm run og）の猫
];
