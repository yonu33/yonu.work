/**
 * キリ番（アクセスカウンターの、区切りのいい数）の判定。フッターのカウンター（Footer.astro）で使う。
 * 100 以上で、次のどれかに当てはまる数をキリ番とする。
 *   - 100 の倍数      … 100, 200, 1000, 1500
 *   - ゾロ目          … 111, 222, 1111
 *   - 1 ずつ増える連番 … 123, 234, 1234, 3456
 */
export function isKiriban(count) {
  if (!Number.isInteger(count) || count < 100) return false;
  if (count % 100 === 0) return true;
  const digits = String(count).split('').map(Number);
  if (digits.every((digit) => digit === digits[0])) return true;
  return digits.every((digit, i) => i === 0 || digit === digits[i - 1] + 1);
}
