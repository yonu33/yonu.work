// 中国語版で GNU Unifont が受け持つ文字の範囲（CJK の記号・漢字・全角の英数字と記号）。
// フォントの @font-face（unicode-range）と、日本語のドット文字（DotGothic16）の絞り込み（astro.config.mjs）で使う。
// 詳しくは src/lib/chineseFont.js
export const CHINESE_FONT_RANGES = [
  [0x3000, 0x303f],
  [0x3400, 0x4dbf],
  [0x4e00, 0x9fff],
  [0xf900, 0xfaff],
  [0xff01, 0xff5e],
];

/** @font-face の unicode-range の書き方（U+3000-303F,…） */
export const chineseFontUnicodeRange = CHINESE_FONT_RANGES
  .map(([from, to]) => `U+${from.toString(16).toUpperCase()}-${to.toString(16).toUpperCase()}`)
  .join(',');

/** この文字を中国語版で Unifont が受け持つか */
export const isChineseFontPoint = (point) => CHINESE_FONT_RANGES.some(([from, to]) => point >= from && point <= to);
