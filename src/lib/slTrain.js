/**
 * ~/stack のミニコマンドラインで `sl` を実行したときに、
 * 本家 Unix の sl コマンド風に蒸気機関車（D51 + 炭水車）が画面を右から左へ走り抜ける演出。
 *
 * - `-a`（乗客が助けを求める）、`-F`（斜め上へ飛んでいく）、`-l`（ミニ列車）に対応。
 * - すべて半角 ASCII 文字（0x20〜0x7E）だけで構成し、等幅フォントで描画する。
 *
 * D51 蒸気機関車のアスキーアートは Masashi Toyoda 氏による `sl` をもとにしています。
 *
 *   Copyright 1993,1998,2014 Masashi Toyoda (mtoyoda@acm.org)
 *   Everyone is permitted to do anything on this program including copying,
 *   modifying, and improving, unless you try to pretend that you wrote it.
 *   i.e., the above copyright notice has to appear in all copies.
 *   THE AUTHOR PROVIDES NO WARRANTY WITH THIS SOFTWARE.
 */

const SMOKE = [
  [
    '                      (  ) (@@) ( )  (@)  ()    @@    O     @     O',
    '                 (@@@)',
    '             (    )',
    '          (@@@@)',
  ],
  [
    '                      (@@) (  ) (@)  ( )  @@    ()    @     O     @',
    '                 (   )',
    '             (@@@@)',
    '          (    )',
  ],
];

const BODY_TOP_NORMAL = '  _D _|  |_______/        \\__I_I_____===__|_________|';
const BODY_TOP_ACCIDENT = [
  '  _D _|  |_______/        \\__I_I_____===__|_________|       \\o/ Help!',
  '  _D _|  |_______/        \\__I_I_____===__|_________|       /o\\ Help!',
];

const BODY_COMMON = [
  '      ====        ________                ___________',
  null, // BODY_TOP_* が入る
  '   |(_)---  |   H\\________/ |   |        =|___ ___|      _________________',
  '   /     |  |   H  |  |     |   |         ||_| |_||     _|                \\_____A',
  '  |      |  |   H  |__--------------------| [___] |   =|                        |',
  '  | ________|___H__/__|_____/[][]~\\_______|       |   -|                        |',
  '  |/ |   |-----------I_____I [][] []  D   |=======|____|________________________|_',
];

const TENDER_WHEELS = [
  '____|________________________|_',
  '     |_D__D__D_|  |_D__D__D_|  ',
  '      \\_/   \\_/    \\_/   \\_/   ',
];

const D51_WHEELS = [
  [
    '__/ =| o |=-~~\\  /~~\\  /~~\\  /~~\\ ____Y___________|',
    ' |/-=|___|=    ||    ||    ||    |_____/~\\___/     ',
    '  \\_/      \\O=====O=====O=====O_/      \\_/         ',
  ],
  [
    '__/ =| o |=-~~\\  /~~\\  /~~\\  /~~\\ ____Y___________|',
    ' |/-=|___|=O=====O=====O=====O   |_____/~\\___/     ',
    '  \\_/      \\__/  \\__/  \\__/  \\__/      \\_/         ',
  ],
  [
    '__/ =| o |=-O=====O=====O=====O \\ ____Y___________|',
    ' |/-=|___|=    ||    ||    ||    |_____/~\\___/     ',
    '  \\_/      \\__/  \\__/  \\__/  \\__/      \\_/         ',
  ],
  [
    '__/ =| o |=-~O=====O=====O=====O\\ ____Y___________|',
    ' |/-=|___|=    ||    ||    ||    |_____/~\\___/     ',
    '  \\_/      \\__/  \\__/  \\__/  \\__/      \\_/         ',
  ],
  [
    '__/ =| o |=-~~\\  /~~\\  /~~\\  /~~\\ ____Y___________|',
    ' |/-=|___|=   O=====O=====O=====O|_____/~\\___/     ',
    '  \\_/      \\__/  \\__/  \\__/  \\__/      \\_/         ',
  ],
  [
    '__/ =| o |=-~~\\  /~~\\  /~~\\  /~~\\ ____Y___________|',
    ' |/-=|___|=    ||    ||    ||    |_____/~\\___/     ',
    '  \\_/      \\_O=====O=====O=====O/      \\_/         ',
  ],
];

const MINI_SMOKE = [
  ['        (  ) (@@) ( )  ()   @', '     (@@)'],
  ['        (@@) (  ) (@)  @@   O', '     (  )'],
];

const MINI_WHEELS = [
  '   \\_/      \\O===O/     \\_/          \\_/',
  '   \\_/      \\_O=O_/     \\_/          \\_/',
];

/**
 * アニメーション用の全 6 コマ（複数行の ASCII 文字列配列）を組み立てる。
 */
export function buildSlFrames({ accident = false, mini = false } = {}) {
  if (mini) {
    return Array.from({ length: 6 }, (_, i) => {
      const smoke = MINI_SMOKE[Math.floor(i / 2) % 2];
      const top = accident
        ? `   _][__|_________|     ${i % 2 === 0 ? '\\o/ Help!' : '/o\\ Help!'}`
        : '   _][__|_________|   ____________________';
      const second = accident
        ? '  |(_)---  | [___] | =|__________________|'
        : '  |(_)---  | [___] | =|                  |';
      return [
        ...smoke,
        top,
        second,
        ' / |   |---|=======|__|__________________|_',
        MINI_WHEELS[i % 2],
      ].join('\n');
    });
  }

  return D51_WHEELS.map((wheelRows, i) => {
    const smoke = SMOKE[Math.floor(i / 2) % 2];
    const body = BODY_COMMON.map((line, idx) => {
      if (idx !== 1) return line;
      return accident ? BODY_TOP_ACCIDENT[i % 2] : BODY_TOP_NORMAL;
    });
    const wheels = wheelRows.map((row, idx) => `${row}${TENDER_WHEELS[idx]}`);
    return [...smoke, ...body, ...wheels].join('\n');
  });
}

/**
 * 画面上に蒸気機関車を走らせる。戻り値は途中停止・DOM 撤去用のクリーンアップ関数。
 */
export function launchSlTrain({ accident = false, fly = false, mini = false, anchorEl = null } = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const frames = buildSlFrames({ accident, mini });

  const stage = document.createElement('div');
  stage.className = fly ? 'sl-stage sl-stage-fly' : 'sl-stage';
  stage.setAttribute('aria-hidden', 'true');

  const pre = document.createElement('pre');
  pre.className = mini ? 'sl-train sl-train-mini' : 'sl-train';
  pre.textContent = frames[0];
  stage.append(pre);
  document.body.append(stage);

  // 列車サイズを測り、スマホなどの狭い画面では見やすい倍率に調整する
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rawRect = pre.getBoundingClientRect();
  const scale = vw < 560 ? 0.72 : vw < 820 ? 0.86 : 1;
  const trainWidth = rawRect.width * scale;
  const trainHeight = rawRect.height * scale;

  // 通常走行は ~/stack パネル付近の高さ（画面内に収まる位置）に線路帯を敷く
  const anchorRect = anchorEl instanceof HTMLElement ? anchorEl.getBoundingClientRect() : null;
  const targetCenterY = anchorRect ? anchorRect.top + anchorRect.height * 0.55 : vh * 0.5;
  const minY = 24;
  const maxY = Math.max(minY, vh - trainHeight - 72);
  const baseY = Math.min(maxY, Math.max(minY, targetCenterY - trainHeight / 2));

  if (!fly) {
    stage.style.top = `${Math.round(baseY - 10)}px`;
    stage.style.height = `${Math.round(trainHeight + 20)}px`;
  }

  const startX = vw + 24;
  const endX = -trainWidth - 40;
  const distance = startX - endX;
  const durationMs = Math.min(4400, Math.max(2800, distance * 2.3));
  const flyStartY = Math.min(vh - trainHeight - 36, Math.max(baseY, vh * 0.62));
  const flyEndY = Math.max(16, Math.min(flyStartY - 180, vh * 0.12));

  let rafId = 0;
  let fadeTimer = 0;
  let stopped = false;
  const t0 = performance.now();

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(rafId);
    clearTimeout(fadeTimer);
    stage.remove();
  };

  const tick = (now) => {
    if (stopped) return;
    const elapsed = now - t0;
    const p = Math.min(1, elapsed / durationMs);
    const frameIdx = Math.floor(elapsed / 70) % frames.length;
    if (pre.textContent !== frames[frameIdx]) {
      pre.textContent = frames[frameIdx];
    }

    const x = startX - distance * p;
    if (fly) {
      const y = flyStartY + (flyEndY - flyStartY) * p;
      pre.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(8deg) scale(${scale})`;
    } else {
      pre.style.transform = `translate3d(${x.toFixed(1)}px, 10px, 0) scale(${scale})`;
    }

    if (p < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      stage.classList.add('is-leaving');
      fadeTimer = window.setTimeout(cleanup, 180);
    }
  };

  rafId = requestAnimationFrame(tick);
  return cleanup;
}
