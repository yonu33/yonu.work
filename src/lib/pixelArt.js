/**
 * 文字で書いたドット絵（src/data/cat.js）を、SVG や PNG にするための共通処理。
 *
 *   rows   … 1 文字が 1 ドットの文字列を、上の行から並べたもの
 *   colors … 文字と色（#rrggbb か transparent）の対応
 */
import { crc32, deflateSync, inflateSync } from 'node:zlib';

const isTransparent = (color) => color === 'transparent';

/** SVG 用：色ごとに 1 本の <path> にまとめる。横に並んだ同じ色のドットは、1 つの長方形にする */
export function toPaths(rows, colors) {
  const paths = new Map();
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/(.)\1*/g)) {
      const color = colors[run[1]];
      if (isTransparent(color)) continue;
      const width = run[0].length;
      paths.set(color, `${paths.get(color) ?? ''}M${run.index} ${y}h${width}v1h-${width}z`);
    }
  });
  return [...paths].map(([color, d]) => ({ color, d }));
}

/** SVG ファイル用：背景透明の独立した .svg ファイルの中身を作る */
export function toSvg(rows, colors) {
  const paths = toPaths(rows, colors).map(({ color, d }) => `<path fill="${color}" d="${d}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges">${paths}</svg>`;
}

/**
 * PNG 用：size × size の正方形の真ん中に、1 ドットを dot × dot の大きさで並べた画素データ（余りは透明な余白）。
 * 1 行ごとに先頭に 0 を付ける（PNG で「加工なし」を表す印）
 */
export function toScanlines(rows, colors, { size, dot }) {
  const offsetX = Math.floor((size - rows[0].length * dot) / 2);
  const offsetY = Math.floor((size - rows.length * dot) / 2);
  const stride = 1 + size * 4;
  const data = Buffer.alloc(stride * size); // 0 で埋まっている＝すべて透明
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const color = colors[rows[Math.floor((y - offsetY) / dot)]?.[Math.floor((x - offsetX) / dot)]];
      if (!color || isTransparent(color)) continue;
      data.writeUInt32BE(((parseInt(color.slice(1), 16) << 8) | 0xff) >>> 0, y * stride + 1 + x * 4); // 赤・緑・青・不透明度
    }
  }
  return data;
}

const SIGNATURE = Buffer.from('89504e470d0a1a0a', 'hex');

const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const length = Buffer.alloc(4);
  const checksum = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  checksum.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, checksum]);
};

/** toScanlines の画素データを PNG ファイルの中身にする */
export function encodePng(scanlines, size) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0); // 幅
  header.writeUInt32BE(size, 4); // 高さ
  header.set([8, 6, 0, 0, 0], 8); // 1 色 8 ビット、赤・緑・青・不透明度、標準の形式
  return Buffer.concat([
    SIGNATURE,
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(scanlines, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** encodePng で作った PNG から画素データを取り出す（テスト用。ほかの方法で作った PNG は読めないことがある） */
export function decodePng(png) {
  const parts = [];
  for (let at = SIGNATURE.length; at < png.length; ) {
    const length = png.readUInt32BE(at);
    if (png.toString('latin1', at + 4, at + 8) === 'IDAT') parts.push(png.subarray(at + 8, at + 8 + length));
    at += length + 12;
  }
  return inflateSync(Buffer.concat(parts));
}
