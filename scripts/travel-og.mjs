// 足跡マップの共有画像（public/og-travel.png, 1200×630）に描く地図と数字。
// generate-og.mjs が画像を作るときに、test/site.test.js が作り直し忘れの確認に使う。
import { buildTravelSummary, MAP_HEIGHT, MAP_WIDTH } from '../src/lib/travel.js';

export const travelOgImage = 'public/og-travel.png';
// 画像を作ったときの地図の色と数字。今のデータと違えば、作り直し忘れ（npm run og で作り直すと書き換わる）
export const travelOgStamp = 'scripts/og/og-travel.json';

// サイトのライトテーマと同じ配色（src/components/TravelPage.astro の --lv*-bg / --lv*-bd）。[塗り, 枠]
const LEVEL_COLORS = {
  5: ['#f3b7c8', '#be5473'],
  4: ['#f4b795', '#c46233'],
  3: ['#f5db7f', '#aa8312'],
  2: ['#9ed9b7', '#347e54'],
  1: ['#a5d3ef', '#3274a4'],
  0: ['#ffffff', 'rgba(157, 180, 202, 0.75)'],
};

/** 画像に出る中身（地域ごとの訪問レベルと、日本・韓国・旅の数） */
export function travelOgData() {
  const { regionStates, stats } = buildTravelSummary();
  return {
    levels: Object.fromEntries(regionStates.map(({ region, level }) => [region.id, level])),
    stats: {
      japan: `${stats.japanVisited} / ${stats.japanTotal}`,
      korea: `${stats.koreaVisited} / ${stats.koreaTotal}`,
      trips: String(stats.tripCount),
    },
  };
}

/** 足跡マップの「日韓」と同じ並びの地図（SVG）。地名は小さすぎて読めないので、マスの色だけにする */
export function travelOgMap() {
  const { regionStates } = buildTravelSummary();
  const tiles = regionStates.map(({ rect, level }) => {
    const [fill, stroke] = LEVEL_COLORS[level];
    const inner = level === 5
      ? `<rect x="${rect.x + 3}" y="${rect.y + 3}" width="${rect.width - 6}" height="${rect.height - 6}" fill="none" stroke="${stroke}" stroke-opacity=".7" stroke-dasharray="2 2"/>`
      : '';
    return `<rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>${inner}`;
  });
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}">`,
    '<line x1="192" y1="168" x2="192" y2="480" stroke="rgba(157, 180, 202, 0.65)" stroke-width="1.5" stroke-dasharray="4 4"/>',
    '<text x="20" y="196" class="area">KOREA</text>',
    '<text x="220" y="42" class="area">JAPAN</text>',
    ...tiles,
    '</svg>',
  ].join('');
}
