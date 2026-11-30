/**
 * 韓国語版で使うハングルのドット文字フォント（Galmuri14）を、ビルド時に必要な文字だけに絞る。
 *
 * - DotGothic16 にはハングルがないので、ハングルだけ Galmuri14 で表示する。
 * - 対象は src/i18n/ の韓国語（文言とすべての翻訳）に出てくるハングル。文を変えれば自動で作り直される。
 *   相互リンクの紹介文など、ほかのところに出てくるハングルは端末のフォントで表示される。
 * - ファイル名に中身のハッシュを入れるので、長期間キャッシュしてよい（public/_headers の /fonts/*）。
 * - 絞り込みに失敗したら、元のフォント（約 550KB）をそのまま使う（ビルドは止めない）。
 *
 * 元のフォント: src/assets/fonts/Galmuri14.woff2（npm の galmuri 2.40.3 と同じもの）
 * ライセンス: SIL Open Font License 1.1（src/assets/fonts/Galmuri-OFL.md）
 */
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import subsetFont from 'subset-font';

import { regionNotes, trips } from '../data/travel.js';
import { regions } from '../data/travelMap.js';
import { translationEntries } from '../i18n/index.js';
import { ui } from '../i18n/ui.js';

const SOURCE = join(process.cwd(), 'src', 'assets', 'fonts', 'Galmuri14.woff2');
const HANGUL = /[ᄀ-ᇿ㄰-㆏가-힯]/g;

/** 韓国語の文言に出てくるハングル（重複なし） */
export function koreanCharacters() {
  const travelText = [
    ...regions.flatMap((r) => [r.short.ko, r.name.ko]),
    ...regionNotes.flatMap((entry) => [entry.city.ko, entry.note.ko]),
    ...trips.flatMap((trip) => [trip.title.ko, trip.shortTitle?.ko ?? '', trip.summary.ko, ...trip.stops.map((stop) => stop.name.ko)]),
    ...trips.flatMap((trip) => (trip.transfers ?? []).flatMap((day) => day.stations.map((station) => station.name.ko))),
  ].join('');
  const text = JSON.stringify(ui.ko) + translationEntries.map((entry) => entry.ko).join('') + travelText;
  return [...new Set(text.match(HANGUL) ?? [])].sort().join('');
}

async function build() {
  const source = await readFile(SOURCE);
  let data = source;
  try {
    data = await subsetFont(source, koreanCharacters(), { targetFormat: 'woff2' });
  } catch (error) {
    console.warn(`[koreanFont] 文字を絞れなかったため、元のフォントを使います: ${error.message}`);
  }
  const hash = createHash('sha256').update(data).digest('hex').slice(0, 10);
  return { data, fileName: `galmuri14-ko.${hash}.woff2` };
}

let promise = null;

/** { data: フォントの中身, fileName: /fonts/ に置くファイル名 } */
export function getKoreanFont() {
  promise ??= build();
  return promise;
}
