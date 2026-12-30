// 超軽量版の足跡マップページ（ビルドで dist/lite/travel/index.html になる）。
// 日本47都道府県＋韓国17広域自治体の色分けSVG地図と旅の記録を、JS 0 KB・1リクエストで表示する。
import { esc, renderLiteHtml } from '../../../lib/litePage.js';
import { buildTravelSummary, MAP_HEIGHT, MAP_WIDTH } from '../../../lib/travel.js';

const LEVEL_COLORS = {
  5: ['#f3b7c8', '#be5473', '居住'],
  4: ['#f4b795', '#c46233', '宿泊'],
  3: ['#f5db7f', '#aa8312', '訪問'],
  2: ['#9ed9b7', '#347e54', '接地'],
  1: ['#a5d3ef', '#3274a4', '通過'],
  0: ['#ffffff', '#9db4ca', '未踏'],
};

export function GET() {
  const { regionStates, tripRoutes, stats } = buildTravelSummary();

  const tiles = regionStates
    .map(({ region, rect, level }) => {
      const [fill, stroke, label] = LEVEL_COLORS[level];
      const name = region.name.ja;
      const inner =
        level === 5
          ? `<rect x="${rect.x + 3}" y="${rect.y + 3}" width="${rect.width - 6}" height="${rect.height - 6}" fill="none" stroke="${stroke}" stroke-opacity=".7" stroke-dasharray="2 2"/>`
          : '';
      return `<rect x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"><title>${esc(name)}（${label}）</title></rect>${inner}`;
    })
    .join('');

  const mapSvg = `<svg viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}" style="display:block;width:100%;max-width:680px;height:auto;background:#f4f8fc;border:1px solid #666;padding:8px" role="img" aria-label="日本と韓国の足跡マップ"><line x1="192" y1="168" x2="192" y2="480" stroke="#9db4ca" stroke-width="1.5" stroke-dasharray="4 4"/><text x="20" y="196" fill="#576a7f" font-size="16" font-family="serif">KOREA</text><text x="220" y="42" fill="#576a7f" font-size="16" font-family="serif">JAPAN</text>${tiles}</svg>`;

  const legend = [5, 4, 3, 2, 1, 0]
    .map((lv) => {
      const [fill, stroke, label] = LEVEL_COLORS[lv];
      return `<span style="display:inline-block;margin-right:10px"><span style="display:inline-block;width:12px;height:12px;vertical-align:middle;margin-right:4px;background:${fill};border:1px solid ${stroke}"></span>${label}</span>`;
    })
    .join('');

  const tripRows = tripRoutes
    .map(({ trip }) => {
      const stops = trip.stops.map((s) => s.name.ja).join(' → ');
      return `<tr><th>${esc(trip.date)}</th><td><b>${esc(trip.title.ja)}</b><br>${esc(trip.summary.ja)}<br><span class="s">経路：${esc(stops)}</span></td></tr>`;
    })
    .join('');

  const body = `<h1>足跡マップ</h1><p class="s"><a href="/lite/">← 軽量版トップへ戻る</a> ／ <a href="/travel/">操作できる通常版マップを開く →</a></p><hr>${mapSvg}<p class="s" style="margin:8px 0">${legend}</p><table><tbody><tr><th>経県値（日本）</th><td>${stats.japanScore}点</td></tr><tr><th>日本</th><td>${stats.japanVisited} / ${stats.japanTotal} 都道府県</td></tr><tr><th>韓国</th><td>${stats.koreaVisited} / ${stats.koreaTotal} 広域自治体</td></tr><tr><th>旅の記録</th><td>${stats.tripCount}件</td></tr></tbody></table><p class="s">出典：<a href="https://uub.jp/kkn/" target="_blank" rel="noopener noreferrer">経県値（都道府県市区町村 https://uub.jp/kkn/）</a></p><h2>■ 旅の記録</h2><hr><table><tbody>${tripRows}</tbody></table><p class="s"><a href="/lite/">← 軽量版トップへ戻る</a></p>`;

  return renderLiteHtml({
    title: '足跡マップ | yonuのホームページ（軽量版）',
    description: 'yonu.work 軽量版の足跡マップ（日本47都道府県＋韓国17広域自治体）。',
    canonical: 'https://yonu.work/lite/travel/',
    body,
  });
}
