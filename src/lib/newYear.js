/**
 * 日本時間で三が日（1月1日〜1月3日）かどうかを判定する。
 * 切符の朱色スタンプや、頭にみかんを乗せた猫の切り替えに使う。
 */
export function isNewYearPeriod(nowMs = Date.now()) {
  const jst = new Date(nowMs + 9 * 60 * 60 * 1000);
  return jst.getUTCMonth() === 0 && jst.getUTCDate() >= 1 && jst.getUTCDate() <= 3;
}
