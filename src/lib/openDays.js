/**
 * サイトの開設日と、開設から数えた日数（トップの切符の「ISSUE DATE」と「DAY-○○」）。
 * 開設日を DAY-1 とし、日本時間の 0 時に 1 増える。
 */
export const OPENED_ON = '2025-11-01';

const DAY = 24 * 60 * 60 * 1000;
const JAPAN = 9 * 60 * 60 * 1000; // 日本は夏時間がないので、いつも UTC+9

export function openDay(now = Date.now()) {
  return Math.floor((now + JAPAN) / DAY) - Date.parse(OPENED_ON) / DAY + 1;
}
