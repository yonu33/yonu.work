/**
 * 中国語版の漢字に使う Unifont（src/assets/fonts/unifont-zh-hans.woff2）に入れてある文字。
 * フォントを作り直すスクリプト（scripts/unifont-zh.mjs）と、中国語の文の字がすべて入っているかのテストで使う。
 *   - GB2312 の漢字（第一水準・第二水準の 6,763 字）
 *   - GB2312 の 1 区（中国語の句読点・記号）
 *   - CJK の記号と句読点（U+3000〜303F）、全角の英数字・記号（U+FF01〜FF5E）
 *   - GB2312 にない、日本の地名の字（EXTRA）
 * 中国語の文に、ここにない字を使うと npm test が知らせる。そのときは EXTRA に足して、scripts/unifont-zh.mjs で作り直す
 */

/** GB2312 にない、日本の地名の字（埼玉・平塚・新潟） */
const EXTRA = '埼塚潟';

/** GB2312 の区（0xA1〜0xFE）の文字を、GBK として読んで取り出す */
const gbRows = (from, to) => {
  const decoder = new TextDecoder('gbk');
  let text = '';
  for (let row = from; row <= to; row++) {
    for (let cell = 0xa1; cell <= 0xfe; cell++) text += decoder.decode(new Uint8Array([row, cell]));
  }
  return text;
};
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => String.fromCodePoint(from + i)).join('');

/** Unifont に入れてある文字（重複なし） */
export function unifontBaseCharacters() {
  const characters = [gbRows(0xb0, 0xf7), gbRows(0xa1, 0xa1), range(0x3000, 0x303f), range(0xff01, 0xff5e), EXTRA].join('');
  return [...new Set(characters)].filter((char) => char !== '�').join('');
}
