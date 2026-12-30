/**
 * 「自分について」の ~/stack パネル下部に置くミニコマンドラインの解釈・Tab 補完処理。
 *
 * - 1 回あたりの出力は最大 3 行（4 行固定のコマンド欄にエコーと合わせて一画面で収まる量）とし、
 *   過去の履歴は MAX_LOG_LINES 行まで保持してコマンド欄内をスクロールできるようにする。
 * - DOM には直接触れず、表示する行とページ側で行う操作（action）を返す純粋関数にしてテストしやすくする。
 */

export const MAX_OUTPUT_LINES = 3;
export const MAX_LOG_LINES = 50;

export const CLI_COMMANDS = [
  'help',
  'ls',
  'cat',
  'tree',
  'cd',
  'pwd',
  'whoami',
  'date',
  'theme',
  'travel',
  'lite',
  'sl',
  'omikuji',
  'echo',
  'clear',
];

const OMIKUJI = {
  ja: [
    ['[ 大吉 ]', 'ビルドは一発で通り、乗り換えも完璧。'],
    ['[ 中吉 ]', 'テストは全部グリーン。途中の駅でいい寄り道あり。'],
    ['[ 小吉 ]', '小さなバグに気づける日。コーヒーを一杯どうぞ。'],
    ['[ 吉 ]', '急がず各駅停車で。地道なコミットが実を結ぶ。'],
    ['[ 末吉 ]', 'キャッシュを消せば道が開ける。荷物は軽めに。'],
    ['[ 凶 ]', '本番前の force push に注意。まずバックアップを。'],
  ],
  en: [
    ['[ Daikichi / Great Luck ]', 'Builds pass on the first try; every transfer lines up.'],
    ['[ Chukichi / Good Luck ]', 'All tests green. Expect a nice detour along the way.'],
    ['[ Shokichi / Small Luck ]', 'A good day to catch subtle bugs. Grab a warm drink.'],
    ['[ Kichi / Luck ]', 'Take the local train. Steady commits will pay off.'],
    ['[ Suekichi / Future Luck ]', 'Clear the cache to find the path. Pack light.'],
    ['[ Kyo / Caution ]', 'Watch out for force pushes. Back up before shipping.'],
  ],
  ko: [
    ['[ 대길 ]', '빌드는 한 번에 통과하고, 환승도 딱 맞아떨어집니다.'],
    ['[ 중길 ]', '테스트는 전부 그린. 가는 길에 좋은 들름길이 있습니다.'],
    ['[ 소길 ]', '작은 버그를 잘 찾아내는 날. 따뜻한 음료 한 잔을.'],
    ['[ 길 ]', '서두르지 말고 완행열차로. 꾸준한 커밋이 결실을 맺습니다.'],
    ['[ 말길 ]', '캐시를 비우면 길이 열립니다. 짐은 가볍게.'],
    ['[ 흉 ]', '배포 전 force push 주의. 먼저 백업부터.'],
  ],
  zh: [
    ['[ 大吉 ]', '构建一次通过，换乘也严丝合缝。'],
    ['[ 中吉 ]', '测试全绿。旅途中会遇到不错的风景。'],
    ['[ 小吉 ]', '适合发现细小Bug的一天，来杯热饮吧。'],
    ['[ 吉 ]', '不必赶路，坐慢车前行。踏实提交终有收获。'],
    ['[ 末吉 ]', '清一下缓存就能豁然开朗，轻装上阵。'],
    ['[ 凶 ]', '小心上线前 force push，先做好备份。'],
  ],
};

/** 項目配列を横にはみ出しにくいよう最大 maxRows 行（既定 3 行）に均等割りする */
const splitIntoRows = (items, maxRows = MAX_OUTPUT_LINES) => {
  if (items.length === 0) return [];
  const rows = Math.min(maxRows, items.length);
  const perRow = Math.ceil(items.length / rows);
  const lines = [];
  for (let i = 0; i < items.length; i += perRow) {
    lines.push({ text: items.slice(i, i + perRow).join('  ') });
  }
  return lines;
};

const replaceVars = (template = '', vars = {}) =>
  template.replace(/\{(\w+)\}/g, (all, key) => (key in vars ? String(vars[key]) : all));

/** "~/stack/languages/" や "/home/yonu/stack/languages" を "languages" の形にそろえる */
const normalizeTarget = (raw = '') =>
  raw
    .trim()
    .replace(/^(?:~\/stack|\/home\/yonu\/stack)\/?/i, '')
    .replace(/^\.\//, '')
    .replace(/\/+$/, '');

/** 全角ハイフンやダッシュで入力されたオプション（－a など）も半角ハイフンにそろえる */
const normalizeFlag = (token = '') => token.replace(/^[－ー–—]+/, (m) => '-'.repeat(m.length));

const jstNowString = (nowMs = Date.now()) => {
  const iso = new Date(nowMs + 9 * 3600 * 1000).toISOString();
  return `${iso.slice(0, 10)} ${iso.slice(11, 19)} JST (Aizu)`;
};

/**
 * 入力中の文字列に対する Tab 補完候補を返す（候補が 1 つに決まるときはその文字列、なければ元の入力）。
 * dirs は ['languages/', 'web-frameworks/', ...] の配列。
 */
export function completeStackCommand(input, dirs = []) {
  const trimmedLeft = input.replace(/^\s+/, '');
  if (!trimmedLeft) return input;

  const parts = trimmedLeft.split(/\s+/);
  if (parts.length === 1 && !/\s$/.test(input)) {
    const prefix = parts[0].toLowerCase();
    const hits = CLI_COMMANDS.filter((cmd) => cmd.startsWith(prefix));
    return hits.length === 1 ? `${hits[0]} ` : input;
  }

  const cmd = parts[0].toLowerCase();
  if (!['ls', 'dir', 'll', 'cat', 'cd', 'open'].includes(cmd)) return input;

  const last = /\s$/.test(input) ? '' : parts[parts.length - 1];
  if (last.startsWith('-')) return input;

  const clean = normalizeTarget(last).toLowerCase();
  const candidates = [...dirs.map((d) => (d.endsWith('/') ? d : `${d}/`)), '.gift'];
  const hits = candidates.filter((c) => c.toLowerCase().startsWith(clean));
  if (hits.length !== 1) return input;

  const head = /\s$/.test(input) ? input : input.slice(0, input.length - last.length);
  return `${head}${hits[0]}`;
}

/**
 * 1 回分のコマンドを実行する。
 *
 * @param {string} rawInput 入力された文字列
 * @param {object} ctx
 * @param {Array<{ dir: string, items: string[] }>} ctx.groups フォルダと中身の一覧（certifications/ を含む）
 * @param {object} ctx.messages 言語ごとの文言
 * @param {string} ctx.travelHref 足跡マップの URL（/travel/ や /en/travel/ など）
 * @param {boolean} [ctx.isDark] いまダークモードかどうか
 * @param {number} [ctx.nowMs] 現在時刻（テスト用）
 * @returns {{ lines: Array<{ text: string, link?: { label: string, href: string, external?: boolean } }>, action?: string, dir?: string }}
 */
export function runStackCommand(rawInput, ctx) {
  const trimmed = rawInput.trim();
  if (!trimmed) return { lines: [] };

  const {
    lang = 'ja',
    groups = [],
    messages = {},
    travelHref = '/travel/',
    isDark = false,
    nowMs = Date.now(),
    random = Math.random,
  } = ctx;
  const dirs = groups.map((g) => (g.dir.endsWith('/') ? g.dir : `${g.dir}/`));
  const totalItems = groups.reduce((sum, g) => sum + g.items.length, 0);

  const tokens = trimmed.split(/\s+/);
  let cmd = tokens[0].toLowerCase();
  let args = tokens.slice(1).map(normalizeFlag);

  if (cmd === 'sudo') {
    const sub = (args[0] ?? '').toLowerCase();
    const restTarget = args.slice(1).find((a) => !a.startsWith('-'));
    if (sub === 'cat' && !restTarget) {
      return { action: 'cat-rampage', lines: [] };
    }
    return { lines: [{ text: 'yonu is not in the sudoers file.' }] };
  }

  if (cmd === 'clear' || cmd === 'cls' || cmd === 'reset') {
    return { action: 'clear', lines: [] };
  }

  if (cmd === 'help' || cmd === '?') {
    return {
      lines: [
        { text: 'ls [-a] [dir]  cat [name]  tree [-d]' },
        { text: 'cd <dir>  pwd  whoami  date  lite' },
        { text: 'theme  travel  sl  omikuji  clear' },
      ],
    };
  }

  if (cmd === 'pwd') {
    return { lines: [{ text: '/home/yonu/stack' }] };
  }

  if (cmd === 'whoami') {
    return { lines: [{ text: 'yonu' }] };
  }

  if (cmd === 'id') {
    return { lines: [{ text: 'uid=1000(yonu) gid=1000(yonu)' }] };
  }

  if (cmd === 'uname') {
    return { lines: [{ text: 'yonu.work astro/cloudflare aizu-jst' }] };
  }

  if (cmd === 'date') {
    return { lines: [{ text: jstNowString(nowMs) }] };
  }

  if (cmd === 'echo') {
    return { lines: [{ text: trimmed.slice(tokens[0].length).trimStart() }] };
  }

  if (cmd === 'sl') {
    const flags = args.filter((a) => a.startsWith('-')).join('');
    const accident = flags.includes('a');
    const fly = flags.includes('F');
    const mini = flags.includes('l');
    return {
      action: 'sl',
      slOptions: { accident, fly, mini },
      lines: [],
    };
  }

  if (cmd === 'omikuji') {
    const list = OMIKUJI[lang] ?? OMIKUJI.ja;
    const pick = list[Math.floor(random() * list.length) % list.length];
    return {
      lines: [{ text: pick[0] }, { text: pick[1] }],
    };
  }

  if (cmd === 'travel' || cmd === 'train') {
    return {
      lines: [
        { text: 'SENDAI ===[AIZU]===> TBD' },
        { text: '', link: { label: messages.travelMapLink ?? 'travel →', href: travelHref } },
      ],
    };
  }

  if (cmd === 'lite' || cmd === 'classic') {
    return {
      lines: [
        { text: '0 KB JS / 0 web fonts' },
        { text: '', link: { label: 'yonu.work/lite/ →', href: '/lite/' } },
      ],
    };
  }

  if (cmd === 'theme') {
    const arg = (args[0] ?? '').toLowerCase();
    const nextDark = arg === 'dark' ? true : arg === 'light' ? false : !isDark;
    return {
      action: nextDark ? 'theme-dark' : 'theme-light',
      lines: [{ text: nextDark ? (messages.cliThemeDark ?? 'dark') : (messages.cliThemeLight ?? 'light') }],
    };
  }

  if (cmd === 'tree') {
    const dirsOnly = args.some((a) => a === '-d' || a === '-L' || a === '1' || a === '-L1');
    const showHidden = args.some((a) => a === '--all' || (/^-[^-]/.test(a) && /a/i.test(a)));
    if (dirsOnly) {
      return { action: 'collapse', lines: [{ text: messages.cliCollapsed ?? 'collapsed' }] };
    }
    if (showHidden) {
      return {
        action: 'expand',
        lines: [{ text: `.gift  (${groups.length} directories, ${totalItems} items)` }],
      };
    }
    return {
      action: 'expand',
      lines: [{ text: `${groups.length} directories, ${totalItems} items` }],
    };
  }

  if (cmd === 'ls' || cmd === 'dir' || cmd === 'll' || cmd === 'la') {
    const almostAll =
      cmd === 'la' ||
      args.some((a) => a === '--almost-all' || (/^-[^-]/.test(a) && a.includes('A') && !a.includes('a')));
    const includeDots =
      cmd === 'll' ||
      args.some((a) => a === '--all' || (/^-[^-]/.test(a) && a.includes('a')) || /^\/a/i.test(a));
    const showHidden = almostAll || includeDots;
    const targetArg = args.find((a) => !a.startsWith('-') && !(cmd === 'dir' && a.startsWith('/'))) ?? '';
    const clean = normalizeTarget(targetArg);

    if (!clean || clean === '.' || clean === '~' || clean === '~/stack') {
      const list = includeDots
        ? ['.', '..', '.gift', ...dirs]
        : almostAll
          ? ['.gift', ...dirs]
          : dirs;
      return { lines: splitIntoRows(list) };
    }

    if (clean === '.gift') {
      return {
        lines: [{ text: '.gift -> ', link: { label: 'gift.yonu.work ↗', href: 'https://gift.yonu.work', external: true } }],
      };
    }

    const group = groups.find((g) => normalizeTarget(g.dir).toLowerCase() === clean.toLowerCase());
    if (!group) {
      return { lines: [{ text: replaceVars(messages.cliNotFound, { cmd: 'ls', arg: targetArg }) }] };
    }
    const items = includeDots ? ['.', '..', ...group.items] : group.items;
    return { lines: splitIntoRows(items) };
  }

  if (cmd === 'cd') {
    const targetArg = args[0] ?? '';
    const clean = normalizeTarget(targetArg);
    if (!clean || clean === '.' || clean === '~') {
      return { lines: [{ text: '/home/yonu/stack' }] };
    }
    if (clean.toLowerCase() === 'travel' || targetArg === '/travel' || targetArg === '/travel/') {
      return { lines: [{ text: '', link: { label: messages.travelMapLink ?? 'travel →', href: travelHref } }] };
    }
    const group = groups.find((g) => normalizeTarget(g.dir).toLowerCase() === clean.toLowerCase());
    if (!group) {
      return { lines: [{ text: replaceVars(messages.cliNotFound, { cmd: 'cd', arg: targetArg }) }] };
    }
    return {
      action: 'open-dir',
      dir: group.dir,
      lines: [{ text: `${group.dir} (${group.items.join(', ')})` }],
    };
  }

  if (cmd === 'cat' || cmd === 'open' || cmd === 'less') {
    const targetArg = args.find((a) => !a.startsWith('-')) ?? '';
    if (!targetArg && cmd === 'cat') {
      const rampage = args.includes('-f') || args.includes('--rampage');
      return { action: rampage ? 'cat-rampage' : 'cat', lines: [] };
    }
    const clean = normalizeTarget(targetArg);
    if (clean === '.gift') {
      return {
        lines: [{
          text: messages.cliGiftFound ?? '',
          link: { label: 'gift.yonu.work ↗', href: 'https://gift.yonu.work', external: true },
        }],
      };
    }
    const dirHit = groups.find((g) => normalizeTarget(g.dir).toLowerCase() === clean.toLowerCase());
    if (dirHit) {
      return { lines: [{ text: replaceVars(messages.cliIsDir, { arg: dirHit.dir }) }] };
    }
    for (const g of groups) {
      const itemHit = g.items.find((item) => item.toLowerCase() === clean.toLowerCase());
      if (itemHit) {
        return { lines: [{ text: `${itemHit} -> ~/stack/${g.dir}` }] };
      }
    }
    return { lines: [{ text: replaceVars(messages.cliNotFound, { cmd, arg: targetArg || '.' }) }] };
  }

  return { lines: [{ text: replaceVars(messages.cliUnknown, { cmd: tokens[0] }) }] };
}

/**
 * 既存のログ行配列に新しいコマンドと結果を追加し、末尾 MAX_LOG_LINES 行だけを返す。
 */
export function appendCliLog(prevLines, rawCommand, outputLines, maxLines = MAX_LOG_LINES) {
  const next = [...prevLines, { text: `$ ${rawCommand.trim()}`, isCmd: true }, ...outputLines];
  return next.slice(-maxLines);
}
