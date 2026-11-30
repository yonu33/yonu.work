// 猫のドット絵（src/data/cat.js）から、サイトのアイコン（SVG・PNG）と OGP 画像用の猫の PNG を作り直す。
// 使い方: npm run cat（できた画像をコミットする。OGP 画像にも反映するときは、続けて npm run og）
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { catColors, catFrames } from '../src/data/cat.js';
import { encodePng, toScanlines, toSvg } from '../src/lib/pixelArt.js';
import { catImages, catSvg } from './cat-images.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const svg = toSvg(catFrames.normal, catColors);
await writeFile(join(root, catSvg), svg);
console.log(`${catSvg}（SVG、${Buffer.byteLength(svg)} バイト）`);

for (const { file, size, dot } of catImages) {
  const png = encodePng(toScanlines(catFrames.normal, catColors, { size, dot }), size);
  await writeFile(join(root, file), png);
  console.log(`${file}（${size}×${size}、1 ドット ${dot}px、${png.length} バイト）`);
}
