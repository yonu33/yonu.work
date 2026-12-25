/**
 * サイト全体のドット文字（DotGothic16）を、ビルドしたページで使っている文字だけに絞る（astro.config.mjs の siteFont）。
 *
 * - 元のフォントは npm の @fontsource/dotgothic16（SIL Open Font License 1.1）。
 *   日本語の文字は、日本語をまとめたファイル（japanese）から取る。そこにない文字（→ ← ～ など）は、
 *   その文字を含む番号つきのファイルから取って、別の小さいファイルにする。
 * - 文字は、ビルドしたページ（HTML）・スクリプト・CSS から集める。記事や相互リンクの紹介文が変わっても、
 *   ビルドのたびに作り直される。ハングルは DotGothic16 にないので入らない（韓国語版は Galmuri14、src/lib/koreanFont.js）。
 * - ファイル名に中身のハッシュを入れるので、長期間キャッシュしてよい（public/_headers の /fonts/*）。
 * - 開発サーバー（astro dev）では、今までどおり @fontsource の CSS をそのまま使う。
 */
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import subsetFont from 'subset-font';

const FAMILY = 'DotGothic16';
const fontsourceDir = () => dirname(createRequire(import.meta.url).resolve('@fontsource/dotgothic16/package.json'));

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** ページ・スクリプト・CSS の中身に出てくる文字（HTML の &#x2192; や JS の → も、元の文字として数える） */
export function charactersIn(text) {
  const decoded = text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(Number(num)))
    .replace(/&([a-z]+);/gi, (all, name) => ENTITIES[name.toLowerCase()] ?? all)
    .replace(/\\u\{([0-9a-f]+)\}/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/\\u([0-9a-f]{4})/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
  const points = new Set();
  for (const char of decoded) {
    const point = char.codePointAt(0);
    if (point >= 0x20) points.add(point);
  }
  return points;
}

/** 文字の番号の一覧を、@font-face の unicode-range の書き方（U+20-7E,U+3042）にする */
export function unicodeRange(points) {
  const sorted = [...new Set(points)].sort((a, b) => a - b);
  const parts = [];
  for (let i = 0; i < sorted.length; i++) {
    let end = i;
    while (end + 1 < sorted.length && sorted[end + 1] === sorted[end] + 1) end++;
    const hex = (point) => point.toString(16).toUpperCase();
    parts.push(end > i ? `U+${hex(sorted[i])}-${hex(sorted[end])}` : `U+${hex(sorted[i])}`);
    i = end;
  }
  return parts.join(',');
}

/** TrueType のフォントに入っている文字の番号（cmap の format 4 と 12 を読む） */
function charactersOfFont(font) {
  const u16 = (offset) => font.readUInt16BE(offset);
  const u32 = (offset) => font.readUInt32BE(offset);
  let cmap = 0;
  for (let i = 0; i < u16(4); i++) {
    if (font.toString('latin1', 12 + i * 16, 16 + i * 16) === 'cmap') cmap = u32(12 + i * 16 + 8);
  }
  const points = new Set();
  for (let i = 0; i < u16(cmap + 2); i++) {
    const sub = cmap + u32(cmap + 4 + i * 8 + 4);
    const format = u16(sub);
    if (format === 12) {
      for (let g = 0; g < u32(sub + 12); g++) {
        for (let point = u32(sub + 16 + g * 12); point <= u32(sub + 20 + g * 12); point++) points.add(point);
      }
    }
    if (format === 4) {
      const segments = u16(sub + 6) / 2;
      for (let s = 0; s < segments; s++) {
        const end = u16(sub + 14 + s * 2);
        const start = u16(sub + 16 + segments * 2 + s * 2);
        for (let point = start; point <= end && point !== 0xffff; point++) points.add(point);
      }
    }
  }
  return points;
}

/** @fontsource の CSS から、番号つきのファイルと、それぞれが受け持つ文字の範囲を読む */
async function numberedFiles(dir) {
  const css = await readFile(join(dir, 'index.css'), 'utf8');
  return [...css.matchAll(/url\(\.\/files\/([^)]+\.woff2)\)[^;]*;\s*unicode-range:\s*([^;]+);/g)].map(([, file, ranges]) => ({
    file,
    ranges: ranges.split(',').map((range) => {
      const [start, end] = range.trim().replace(/^U\+/i, '').split('-').map((hex) => parseInt(hex, 16));
      return [start, end ?? start];
    }),
  }));
}

/** 元のフォントを、使う文字だけに絞る。{ data: woff2, points: 実際に入った文字 } */
async function subset(source, points) {
  const text = String.fromCodePoint(...points);
  const truetype = await subsetFont(source, text, { targetFormat: 'truetype' });
  const included = [...charactersOfFont(truetype)].filter((point) => points.has(point));
  return { data: await subsetFont(source, text, { targetFormat: 'woff2' }), points: included };
}

/**
 * 使う文字（charactersIn の結果）から、フォントのファイルを作る。
 * 戻り値は [{ fileName, data, unicodeRange }]。1 つ目が日本語のファイル（unicodeRange なし）で、
 * 2 つ目からは、日本語のファイルにない文字を、その文字だけ受け持つファイル。
 */
export async function buildSiteFont(points) {
  const dir = fontsourceDir();
  const needed = new Set(points);
  for (let point = 0x20; point < 0x7f; point++) needed.add(point); // 半角の英数字と記号は、いつも入れておく
  needed.add(0x2026); // 長い文を途中で切ったとき、ブラウザーが付ける「…」（ページの文字には出てこない）

  const faces = [];
  const name = (data, part) => `dotgothic16${part}.${createHash('sha256').update(data).digest('hex').slice(0, 10)}.woff2`;

  const main = await subset(await readFile(join(dir, 'files', 'dotgothic16-japanese-400-normal.woff2')), needed);
  faces.push({ fileName: name(main.data, ''), data: main.data, unicodeRange: null });

  const covered = new Set(main.points);
  const rest = [...needed].filter((point) => !covered.has(point));
  const groups = new Map();
  for (const { file, ranges } of await numberedFiles(dir)) {
    const mine = rest.filter((point) => ranges.some(([start, end]) => point >= start && point <= end));
    if (mine.length > 0) groups.set(file, mine);
  }
  const extras = await Promise.all(
    [...groups].map(async ([file, mine]) => subset(await readFile(join(dir, 'files', file)), new Set(mine))),
  );
  for (const extra of extras) {
    if (extra.points.length === 0) continue;
    faces.push({ fileName: name(extra.data, `-${faces.length}`), data: extra.data, unicodeRange: unicodeRange(extra.points) });
  }
  return faces;
}

/** 文字を絞れなかったときの予備: 日本語のファイルをそのまま使う（→ などは端末のフォントで出る） */
export async function fullSiteFont() {
  const data = await readFile(join(fontsourceDir(), 'files', 'dotgothic16-japanese-400-normal.woff2'));
  return [{ fileName: `dotgothic16.${createHash('sha256').update(data).digest('hex').slice(0, 10)}.woff2`, data, unicodeRange: null }];
}

/** ページの <head> に入れる、フォントの指定（日本語のファイルは、ページと一緒に読み始める） */
export function siteFontHead(faces) {
  const rules = faces.map(({ fileName, unicodeRange: range }) =>
    `@font-face{font-family:"${FAMILY}";font-style:normal;font-weight:400;font-display:swap;src:url("/fonts/${fileName}") format("woff2")${range ? `;unicode-range:${range}` : ''}}`,
  );
  return `<link rel="preload" href="/fonts/${faces[0].fileName}" as="font" type="font/woff2" crossorigin><style data-site-font>${rules.join('')}</style>`;
}
