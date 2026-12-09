/**
 * 中国語版（簡体字）で使う漢字のドット文字フォント（GNU Unifont）を、ビルド時に必要な文字だけに絞る。
 *
 * - DotGothic16 は日本語の字形で、簡体字にしかない字（们・这・说 など）がない。そこで中国語版では、
 *   漢字と中国語の記号を Unifont で表示する。Unifont も 1 文字 16 ドットなので、ドットの大きさがそろう。
 *   英数字とかな、日本語のまま載せているところ（lang="ja"）は DotGothic16 のまま（src/styles/global.css）。
 * - 対象は src/i18n/ の中国語（文言とすべての翻訳）と、足跡マップの中国語に出てくる漢字・記号。
 * - ファイル名に中身のハッシュを入れるので、長期間キャッシュしてよい（public/_headers の /fonts/*）。
 * - 絞り込みに失敗したら、元のフォント（約 170KB）をそのまま使う（ビルドは止めない）。
 *
 * 元のフォント: src/assets/fonts/unifont-zh-hans.woff2
 *   （GNU Unifont 18.0.02 を GB2312 の漢字と中国語の記号に絞ったもの。作り方は scripts/unifont-zh.mjs）
 * ライセンス: SIL OFL 1.1 と GPLv2+（フォント埋め込みの例外つき）の二重ライセンス
 *   （src/assets/fonts/Unifont-OFL-1.1.txt・Unifont-COPYING.txt）
 */
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import subsetFont from 'subset-font';

import { isChineseFontPoint } from './chineseFontRange.js';
import { translatedText } from './translatedText.js';

export { chineseFontUnicodeRange, isChineseFontPoint } from './chineseFontRange.js';

const SOURCE = join(process.cwd(), 'src', 'assets', 'fonts', 'unifont-zh-hans.woff2');

/**
 * 中国語の文言に出てくる、Unifont で表示する文字（重複なし）。
 * [[ ]] で囲んだ日本語の名前は日本語（lang="ja"）として DotGothic16 で表示するので、数えない
 */
export function chineseCharacters() {
  const text = translatedText('zh').replace(/\[\[[\s\S]*?\]\]/g, '');
  const chars = [...text].filter((char) => isChineseFontPoint(char.codePointAt(0)));
  return [...new Set(chars)].sort().join('');
}

async function build() {
  const source = await readFile(SOURCE);
  let data = source;
  try {
    data = await subsetFont(source, chineseCharacters(), { targetFormat: 'woff2' });
  } catch (error) {
    console.warn(`[chineseFont] 文字を絞れなかったため、元のフォントを使います: ${error.message}`);
  }
  const hash = createHash('sha256').update(data).digest('hex').slice(0, 10);
  return { data, fileName: `unifont-zh.${hash}.woff2` };
}

let promise = null;

/** { data: フォントの中身, fileName: /fonts/ に置くファイル名 } */
export function getChineseFont() {
  promise ??= build();
  return promise;
}
