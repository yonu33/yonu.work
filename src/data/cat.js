/**
 * 猫のドット絵（16×16）。1 文字が 1 ドットで、文字を書き換えると絵が変わる。
 *
 * - 文字と色の対応は catColors。色を足すときは、ここに 1 文字と色を足す（「.」は透明）。
 * - catFrames の normal がいつもの顔、pressed が切符の猫を押したときの顔。
 * - ページに出る猫は、すべてこのデータをそのまま SVG で描く（src/components/CatArt.astro）。
 * - ブラウザのタブなどに出るアイコンと OGP 画像の猫は、normal から作った PNG。normal か色を変えたら `npm run cat` で作り直す
 *   （作り忘れると npm test が知らせる）。OGP 画像にも反映するときは、続けて `npm run og` を実行する。
 *
 * 元の絵は GitHub（yonu33）のアイコン。GitHub のアイコンを変えても、ここは自動では変わらない。
 */
export const catColors = {
  '.': 'transparent',
  '#': '#000000', // 輪郭・黒い毛・黒目
  o: '#ffffff', // 白い毛
  e: '#f9b3b5', // 耳
  y: '#f6db6e', // 目
  m: '#f77c82', // 鼻と口
};

export const catFrames = {
  // いつもの顔
  normal: [
    '....###.....###.',
    '....#ee#...#ee#.',
    '....#ee#####ee#.',
    '....#eoooo###e#.',
    '...##ooooooo###.',
    '..##ooy#ooy#o##.',
    '..#ooooooooooo##',
    '..#ooooommmooo##',
    '..#ooomoomoomoo#',
    '..##ooommmmmooo#',
    '...##ooooooooo#.',
    '..####ooooooo##.',
    '.##oo##ooooo##..',
    '##ooooooooooo##.',
    '#ooooooooooooo##',
    '#oooooooooooooo#',
  ],
  // 押したときの顔（目を閉じて、口を開ける）
  pressed: [
    '....###.....###.',
    '....#ee#...#ee#.',
    '....#ee#####ee#.',
    '....#eoooo###e#.',
    '...##ooooooo###.',
    '..##oo##oo##o##.',
    '..#ooooooooooo##',
    '..#ooooommmooo##',
    '..#ooomoomoomoo#',
    '..##ooom###mooo#',
    '...##ooommmooo#.',
    '..####ooooooo##.',
    '.##oo##ooooo##..',
    '##ooooooooooo##.',
    '#ooooooooooooo##',
    '#oooooooooooooo#',
  ],
};
