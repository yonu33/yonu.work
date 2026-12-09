/**
 * ある言語の文言・すべての翻訳・足跡マップの文を、つなげた文字列にする。
 * 言語ごとのドット文字フォント（韓国語の Galmuri14、中国語の Unifont）を、使う字だけに絞るのに使う
 * （src/lib/koreanFont.js・src/lib/chineseFont.js）。
 */
import { regionNotes, trips } from '../data/travel.js';
import { regions } from '../data/travelMap.js';
import { translationEntries } from '../i18n/index.js';
import { ui } from '../i18n/ui.js';

export function translatedText(lang) {
  const travelText = [
    ...regions.flatMap((r) => [r.short[lang], r.name[lang]]),
    ...regionNotes.flatMap((entry) => [entry.city[lang], entry.note[lang]]),
    ...trips.flatMap((trip) => [trip.title[lang], trip.shortTitle?.[lang], trip.summary[lang], ...trip.stops.map((stop) => stop.name[lang])]),
    ...trips.flatMap((trip) => (trip.transfers ?? []).flatMap((day) => day.stations.map((station) => station.name[lang]))),
  ].join('');
  return JSON.stringify(ui[lang]) + translationEntries.map((entry) => entry[lang] ?? '').join('') + travelText;
}
