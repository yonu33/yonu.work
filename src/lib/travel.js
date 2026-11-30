/**
 * 足跡マップ（src/components/TravelPage.astro）で使う集計・SVG 座標計算。
 * データ本体は src/data/travel.js と src/data/travelMap.js。
 */
import { regionLevels, regionNotes, trips } from '../data/travel.js';
import { MAP_GRID, MAP_VIEWS, regionById, regions } from '../data/travelMap.js';

export const CELL = 40;
export const GAP = 4;
export const PAD = 12;

export const MAP_WIDTH = MAP_GRID.cols * CELL + PAD * 2;
export const MAP_HEIGHT = MAP_GRID.rows * CELL + PAD * 2;

/** タイル 1 枚の SVG 矩形と中心座標を計算する */
export function tileRect(region) {
  const wCells = region.w ?? 1;
  const hCells = region.h ?? 1;
  const x = PAD + region.x * CELL + GAP / 2;
  const y = PAD + region.y * CELL + GAP / 2;
  const width = wCells * CELL - GAP;
  const height = hCells * CELL - GAP;
  return { x, y, width, height, cx: x + width / 2, cy: y + height / 2 };
}

/**
 * 地点を順に結ぶ線（path の d）。点線は区間ごとに描き直されるので、どの区間も左から（同じ列なら上から）描き、
 * 同じ道を往復しても点線の切れ目がずれて実線に見えないようにする。まったく同じ区間は 1 回だけ描く
 */
function routePath(points) {
  const segments = points.slice(1).map((end, i) => [points[i], end].sort((a, b) => a.x - b.x || a.y - b.y));
  return [...new Set(segments.map(([a, b]) => `M${a.x},${a.y}L${b.x},${b.y}`))].join('');
}

/** 番号付きピンの間隔。同じ地域に 2 回行った旅では、ピンを横に並べる */
const PIN_STEP = 16;

/** ルート線の高さ。タイル中央の地名テキストに重ならないよう、少し下を通す */
const routeY = (rect) => rect.y + rect.height - 6;

/** 表示範囲キー（all / jp / kr）を SVG の viewBox 文字列に変換する */
export function viewBoxFor(key) {
  const box = MAP_VIEWS[key] ?? MAP_VIEWS.all;
  const x = Math.max(0, PAD + box.x * CELL - PAD);
  const y = Math.max(0, PAD + box.y * CELL - PAD);
  const w = Math.min(MAP_WIDTH - x, box.w * CELL + PAD * 2);
  const h = Math.min(MAP_HEIGHT - y, box.h * CELL + PAD * 2);
  return `${x} ${y} ${w} ${h}`;
}

/**
 * 経県値（regionLevels）・補足メモ（regionNotes）・旅の記録（trips）をまとめて、
 * エリア ID ごとのレベル・関連記録・統計を作る。
 */
export function buildTravelSummary() {
  const noteMap = new Map(regionNotes.map((item) => [item.region, item]));
  const tripsByRegion = new Map();

  for (const trip of trips) {
    // 同じ地域に 2 回行った旅も 1 件にまとめ、stops にはその地域で行った場所をすべて入れる
    for (const region of new Set(trip.stops.map((stop) => stop.region))) {
      const list = tripsByRegion.get(region) ?? [];
      list.push({ trip, stops: trip.stops.filter((stop) => stop.region === region) });
      tripsByRegion.set(region, list);
    }
  }

  const regionStates = regions.map((region) => {
    const note = noteMap.get(region.id) ?? null;
    const relatedTrips = tripsByRegion.get(region.id) ?? [];
    const explicit = regionLevels[region.id];
    const level = explicit !== undefined ? explicit : relatedTrips.length > 0 ? 3 : 0;
    return { region, rect: tileRect(region), level, note, relatedTrips };
  });

  const japanStates = regionStates.filter((s) => s.region.country === 'jp');
  const koreaStates = regionStates.filter((s) => s.region.country === 'kr');
  const japanScore = japanStates.reduce((sum, s) => sum + s.level, 0);
  const japanVisited = japanStates.filter((s) => s.level > 0).length;
  const koreaVisited = koreaStates.filter((s) => s.level > 0).length;

  const tripRoutes = trips.map((trip) => {
    // 同じ地域の中で続けて移動したところは、ピンを 1 つにまとめる
    const visits = trip.stops.filter((stop, i) => stop.region !== trip.stops[i - 1]?.region);
    const points = visits.map((stop, index) => {
      const region = regionById.get(stop.region);
      const rect = tileRect(region);
      const later = visits.slice(index + 1).filter((other) => other.region === stop.region).length;
      const pinX = rect.x + rect.width - 5 - later * PIN_STEP;
      return { index: index + 1, stop, region, cx: rect.cx, cy: rect.cy, lineY: routeY(rect), pinX, pinY: rect.y + 5 };
    });
    // 線は、乗換駅（transfers）があればその地域を順に通る。なければ stops をそのまま結ぶ
    const path = trip.transfers?.flatMap((day) => day.stations) ?? trip.stops;
    const route = path.map((place) => place.region).filter((id, i, ids) => id !== ids[i - 1]);
    const line = routePath(route.map((id) => tileRect(regionById.get(id))).map((rect) => ({ x: rect.cx, y: routeY(rect) })));
    return { trip, points, line, regionIds: [...new Set([...route, ...trip.stops.map((s) => s.region)])] };
  });

  return {
    regionStates,
    tripRoutes,
    stats: {
      japanScore,
      japanMaxScore: japanStates.length * 5,
      japanVisited,
      japanTotal: japanStates.length,
      koreaVisited,
      koreaTotal: koreaStates.length,
      tripCount: trips.length,
    },
  };
}
