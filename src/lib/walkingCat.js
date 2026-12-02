/**
 * 足跡マップで、線の上を進む猫の大きさ（px）を決める。
 *
 * - マスと同じくらいにする。大きくてもマスの 1.15 倍までで、32px より大きくはしない。
 *   見えにくくなるので、10px より小さくもしない。
 * - 猫は 16×16 ドットなので、1 ドットが画面の整数ピクセルになる大きさから選ぶ
 *   （そうでないと、ドットの大きさがばらついてガビガビに見える）。
 * - ただし、パソコン（画面の細かさが 2 未満）でマスが 32px 以上のときは、いつも 32px にする。
 *   125% 表示などではドットが少しばらつくが、そろえると 26px くらいまで小さくなるため。
 */
const DOTS = 16;
const LARGEST = 32;
const SMALLEST = 10;

/**
 * @param {number} tile 画面でのマスの大きさ（px）
 * @param {number} pixelRatio 画面の細かさ（window.devicePixelRatio。スマホは 2〜3 くらい）
 */
export function walkingCatSize(tile, pixelRatio = 1) {
  const ratio = Math.max(1, pixelRatio);
  if (tile >= LARGEST && ratio < 2) return LARGEST;
  const pixelsPerDot = (size) => (size * ratio) / DOTS; // その大きさのとき、1 ドットが画面の何ピクセルになるか
  const fits = Math.floor(pixelsPerDot(tile * 1.15));
  const dot = Math.min(Math.max(fits, Math.ceil(pixelsPerDot(SMALLEST))), Math.floor(pixelsPerDot(LARGEST)));
  return (dot * DOTS) / ratio;
}
