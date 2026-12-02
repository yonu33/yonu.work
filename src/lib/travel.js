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

/** マスに書く地名の文字の大きさ（地図の座標）。スマホでは、入りきる地名だけを大きくする */
export const NAME_SIZE = 10.5;
export const PHONE_NAME_SIZE = 14;

/** 文字の並びの幅（文字の大きさの何倍か）。半角の英数字は 0.5 と数える（ハングルは 0.94 くらいだが、1 と数える） */
export const nameLength = (text) => [...text].reduce((sum, char) => sum + (char <= '~' ? 0.5 : 1), 0);

/**
 * マスに書く地名を、行に分けて返す。マスの幅に入りきらない名前（韓国語の 4 文字など）は、半分ずつ 2 行にする。
 * long は、大きくした文字（PHONE_NAME_SIZE）だと入りきらないので、スマホでも大きさを変えない（神奈川など）という印
 */
export function mapName(name, width) {
  const chars = [...name];
  const half = Math.ceil(chars.length / 2);
  const lines = nameLength(name) * NAME_SIZE > width ? [chars.slice(0, half), chars.slice(half)].map((line) => line.join('')) : [name];
  return { lines, long: Math.max(...lines.map(nameLength)) * PHONE_NAME_SIZE > width - 4 };
}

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

/** 番号付きピンの幅。1 文字は約 4.75px（9.5px の DotGothic16）。番号が 1 つだけのピンは 14px の正方形 */
const pinWidth = (label) => Math.max(14, Math.ceil(label.length * 4.75 + 4));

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
    // 同じ地域の中で続けて移動したところは、1 回と数える
    const visits = trip.stops.map((stop) => stop.region).filter((id, i, ids) => id !== ids[i - 1]);
    // ピンは地域ごとに 1 つ。何度も行った地域は番号をまとめ、右端をそろえて左に伸ばす（マスより広いときは中央に置く）
    const pins = [...new Set(visits)].map((id) => {
      const rect = tileRect(regionById.get(id));
      const label = visits.flatMap((visit, i) => (visit === id ? [i + 1] : [])).join('·');
      const width = pinWidth(label);
      const x = Math.max(rect.cx, rect.x + rect.width + 2 - width / 2);
      return { label, width, x, y: rect.y + 5, cx: rect.cx, lineY: routeY(rect), tile: rect };
    });
    // 右どなりのマスのピンと重なるときは、左のピンをマスの左上に寄せる（仁川「1·12」とソウル「2·4·6·11」など）
    for (const pin of pins) {
      const touches = (other) => Math.abs(other.y - pin.y) < 14 && Math.abs(other.x - pin.x) < (other.width + pin.width) / 2;
      if (pins.some((other) => other.tile.x > pin.tile.x && touches(other))) pin.x = Math.min(pin.x, pin.tile.x - 2 + pin.width / 2);
    }
    // 線は、乗換駅（transfers）があればその地域を順に通る。なければ stops をそのまま結ぶ
    const path = trip.transfers?.flatMap((day) => day.stations) ?? trip.stops;
    const route = path.map((place) => place.region).filter((id, i, ids) => id !== ids[i - 1]);
    const stations = route.map((id) => tileRect(regionById.get(id))).map((rect) => ({ x: rect.cx, y: routeY(rect) }));
    const line = routePath(stations);
    // 再生ボタンで猫が通る順番（line は見た目のために向きをそろえ、重なりを省いているので、順番には使えない）
    const walk = stations.map(({ x, y }) => [x, y]);
    return { trip, pins, line, walk, regionIds: [...new Set([...route, ...trip.stops.map((s) => s.region)])] };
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
