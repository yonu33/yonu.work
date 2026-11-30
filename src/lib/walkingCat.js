/**
 * 足跡マップで、線の上を進む猫の大きさ（px）を決める。
 *
 * - マスが 32px 以上のとき（パソコンなど）は 32px。
 * - スマホなどでマスが小さいときは、マスと同じくらいにする。大きくてもマスの 1.15 倍までで、
 *   見えにくくなるので 10px より小さくはしない。
 * - 猫は 16×16 ドットなので、1 ドットが画面の整数ピクセルになる大きさから選ぶ
 *   （そうでないと、ドットの大きさがばらついてガビガビに見える）。
 */
const DOTS = 16;
const LARGEST = 32;
const SMALLEST = 10;

/**
 * @param {number} tile 画面でのマスの大きさ（px）
 * @param {number} pixelRatio 画面の細かさ（window.devicePixelRatio。スマホは 2〜3 くらい）
 */
export function walkingCatSize(tile, pixelRatio = 1) {
  if (tile >= LARGEST) return LARGEST;
  const step = DOTS / Math.max(1, pixelRatio); // 1 ドットが画面の 1 ピクセルになる大きさ
  const fits = Math.floor((tile * 1.15) / step);
  return Math.min(Math.max(fits, Math.ceil(SMALLEST / step)), Math.floor(LARGEST / step)) * step;
}
