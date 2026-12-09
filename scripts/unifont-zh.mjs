// 中国語版の漢字に使う GNU Unifont を、よく使う簡体字（GB2312 の漢字 6,763 字）と中国語の記号だけに絞って
// src/assets/fonts/unifont-zh-hans.woff2 を作る。元のフォント（約 5MB）はリポジトリに置かない。
// 入れる字の一覧は src/lib/unifontBase.js。ビルドのときは、ここからさらに中国語版で使う字だけに絞る（src/lib/chineseFont.js）。
//
// 使い方：https://unifoundry.com/unifont/ から unifont-<版>.otf を取ってきて
//   node scripts/unifont-zh.mjs <unifont-<版>.otf のパス>
// ライセンス：SIL OFL 1.1 と GPLv2+（フォント埋め込みの例外つき）の二重ライセンス
//   （src/assets/fonts/Unifont-OFL-1.1.txt・Unifont-COPYING.txt）
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

import { unifontBaseCharacters } from '../src/lib/unifontBase.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = process.argv[2];
if (!source) {
  console.error('使い方: node scripts/unifont-zh.mjs <unifont-<版>.otf のパス>');
  process.exit(1);
}

const characters = unifontBaseCharacters();
const data = await subsetFont(readFileSync(source), characters, { targetFormat: 'woff2' });
const target = join(root, 'src/assets/fonts/unifont-zh-hans.woff2');
writeFileSync(target, data);
console.log(`${[...characters].length} 字 → ${target}（${(data.length / 1024).toFixed(0)}KB）`);
