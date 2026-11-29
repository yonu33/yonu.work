/**
 * 過去1年間の GitHub コントリビューション（草の表）をビルド時に取得し、SVG 描画用の座標を組み立てる。
 *
 * - GITHUB_TOKEN があれば GitHub GraphQL API を使い、ない場合や失敗時は公開カレンダーの HTML から読み取る。
 * - 同じ濃さ（0〜4）のマスを 1 本ずつの <path> にまとめることで、DOM 要素数を最小限に抑える。
 * - どちらも取得できなかったときは null を返し、ページ側で従来の外部画像（ghchart）に切り替える。
 */
const USER = 'yonu33';
const TIMEOUT_MS = 8000;
const CACHE_MS = 10 * 60 * 1000;

const CELL = 10;
const GAP = 3;
const PITCH = CELL + GAP;
const TOP_OFFSET = 18;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

async function fetchViaGraphql(token) {
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'yonu.work-build',
    },
    body: JSON.stringify({ query, variables: { login: USER } }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`GraphQL ${res.status}`);
  const json = await res.json();
  const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal?.weeks?.length) throw new Error('GraphQL empty calendar');
  const days = cal.weeks
    .flatMap((w) => w.contributionDays)
    .map((d) => ({ date: d.date, level: LEVEL_MAP[d.contributionLevel] ?? 0 }));
  return { total: cal.totalContributions ?? null, days };
}

async function fetchViaPublicHtml() {
  const res = await fetch(`https://github.com/users/${USER}/contributions`, {
    headers: { 'User-Agent': 'yonu.work-build', 'X-Requested-With': 'XMLHttpRequest' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTML ${res.status}`);
  const html = await res.text();
  const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
  const total = totalMatch ? Number(totalMatch[1].replaceAll(',', '')) : null;
  const days = [];
  for (const match of html.matchAll(/<td\b[^>]*class="[^"]*ContributionCalendar-day[^"]*"[^>]*>/g)) {
    const tag = match[0];
    const date = tag.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    const level = Number(tag.match(/\bdata-level="([0-4])"/)?.[1] ?? 0);
    if (date) days.push({ date, level });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  if (days.length === 0) throw new Error('no contribution days');
  return { total, days };
}

function buildSvgData({ total, days }) {
  const firstMs = Date.parse(`${days[0].date}T00:00:00Z`);
  const firstDow = new Date(firstMs).getUTCDay();
  const paths = ['', '', '', '', ''];
  const colFirstMonth = new Map();
  let maxCol = 0;

  for (const day of days) {
    const ms = Date.parse(`${day.date}T00:00:00Z`);
    const diffDays = Math.round((ms - firstMs) / 86400000);
    const col = Math.floor((firstDow + diffDays) / 7);
    const row = new Date(ms).getUTCDay();
    if (col > maxCol) maxCol = col;
    if (!colFirstMonth.has(col)) colFirstMonth.set(col, Number(day.date.slice(5, 7)) - 1);

    const x = col * PITCH;
    const y = TOP_OFFSET + row * PITCH;
    paths[day.level] += `M${x} ${y}h${CELL}v${CELL}h-${CELL}z`;
  }

  const months = [];
  let prevMonth = -1;
  let lastLabelCol = -10;
  for (let col = 0; col <= maxCol; col++) {
    const m = colFirstMonth.get(col);
    if (m === undefined || m === prevMonth) continue;
    prevMonth = m;
    // 左端の列が月末の数日だけのときは、すぐ右の月名と重なるので見出しを省く
    if (col === 0 && colFirstMonth.get(2) !== undefined && colFirstMonth.get(2) !== m) continue;
    if (col - lastLabelCol < 3) continue;
    months.push({ x: col * PITCH, label: MONTHS[m] });
    lastLabelCol = col;
  }

  return {
    total,
    width: (maxCol + 1) * PITCH - GAP,
    height: TOP_OFFSET + 7 * PITCH - GAP,
    paths,
    months,
  };
}

async function load() {
  // プロフィールページと同じ公開カレンダーを優先する（fine-grained token での GraphQL は、
  // トークンを制限している別組織へのコントリビューションが集計から抜けて少なくなるため）
  try {
    return buildSvgData(await fetchViaPublicHtml());
  } catch (error) {
    console.warn(`[githubContributions] 公開ページからの取得に失敗しました: ${error.message}`);
  }
  const token = typeof process !== 'undefined' ? process.env.GITHUB_TOKEN : undefined;
  if (token) {
    try {
      return buildSvgData(await fetchViaGraphql(token));
    } catch (error) {
      console.warn(`[githubContributions] GraphQL での取得にも失敗したため外部画像を使います: ${error.message}`);
    }
  }
  return null;
}

let cache = null;

export function getGithubContributions() {
  if (!cache || Date.now() - cache.at > CACHE_MS) {
    cache = { at: Date.now(), promise: load() };
  }
  return cache.promise;
}
