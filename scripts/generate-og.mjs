/**
 * OGP 画像（1200×630）を作るスクリプト。`npm run og` で実行する。
 *   - public/og.png        … トップページなど（scripts/og/og.html）
 *   - public/og-travel.png … 足跡マップ（scripts/og/travel.html に、地図と数字を scripts/travel-og.mjs で入れる）
 * 片方だけ作るときは `npm run og -- top` か `npm run og -- travel`。
 *
 * ひな形を手元のブラウザ（Edge か Chrome）で開いて撮影する。追加のパッケージは使わない。
 * ブラウザの場所を変えるときは、環境変数 OG_BROWSER にブラウザの実行ファイルのパスを入れる。
 * フォント（DotGothic16）を Google Fonts から読むので、インターネットにつながった状態で実行する。
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ui } from '../src/i18n/ui.js';
import { travelOgData, travelOgImage, travelOgMap, travelOgStamp } from './travel-og.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const topVariants = [
  {
    code: 'ja',
    lang: 'ja',
    output: 'public/og.png',
    captionHtml: '旅好きな学生エンジニア',
    leadHtml: '作って、仲間を集めて、<br>ときどき旅に出る。',
    stamp: ui.ja.stamp,
    site: 'yonu.work',
  },
  {
    code: 'en',
    lang: 'en',
    output: 'public/og-en.png',
    captionHtml: 'Student engineer<br>who loves travel',
    leadHtml: 'Building things, bringing people<br>together, and traveling now and then.',
    stamp: ui.en.stamp,
    site: 'yonu.work/en/',
  },
  {
    code: 'ko',
    lang: 'ko',
    output: 'public/og-ko.png',
    captionHtml: '여행을 좋아하는<br>학생 엔지니어',
    leadHtml: '만들고, 사람들을 모으고,<br>가끔 여행을 떠납니다.',
    stamp: ui.ko.stamp,
    site: 'yonu.work/ko/',
    extraFont: '24px "Galmuri14"',
  },
  {
    code: 'zh',
    lang: 'zh-Hans',
    output: 'public/og-zh.png',
    captionHtml: '热爱旅行的学生工程师',
    leadHtml: '动手做东西，召集伙伴，<br>偶尔去旅行。',
    stamp: ui.zh.stamp,
    site: 'yonu.work/zh/',
    extraFont: '24px "UnifontZh"',
  },
];

const travelVariants = [
  { code: 'ja', lang: 'ja', output: travelOgImage, title: ui.ja.travelTitle, stamp: ui.ja.stamp, site: 'yonu.work' },
  { code: 'en', lang: 'en', output: 'public/og-travel-en.png', title: ui.en.travelTitle, stamp: ui.en.stamp, site: 'yonu.work/en/' },
  { code: 'ko', lang: 'ko', output: 'public/og-travel-ko.png', title: ui.ko.travelTitle, stamp: ui.ko.stamp, site: 'yonu.work/ko/', extraFont: '24px "Galmuri14"' },
  { code: 'zh', lang: 'zh-Hans', output: 'public/og-travel-zh.png', title: ui.zh.travelTitle, stamp: ui.zh.stamp, site: 'yonu.work/zh/', extraFont: '24px "UnifontZh"' },
];

const jobs = [
  ...topVariants.map((v) => ({
    name: 'top',
    template: 'scripts/og/og.html',
    output: v.output,
    extraFont: v.extraFont,
    prepare: `(() => {
      document.documentElement.lang = ${JSON.stringify(v.lang)};
      document.querySelector('[data-og="caption"]').innerHTML = ${JSON.stringify(v.captionHtml)};
      document.querySelector('[data-og="lead"]').innerHTML = ${JSON.stringify(v.leadHtml)};
      document.querySelector('[data-og="stamp"]').textContent = ${JSON.stringify(v.stamp)};
      document.querySelector('[data-og="site"]').textContent = ${JSON.stringify(v.site)};
      return true;
    })()`,
  })),
  ...travelVariants.map((v, idx) => ({
    name: 'travel',
    template: 'scripts/og/travel.html',
    output: v.output,
    extraFont: v.extraFont,
    // 撮影する前に、地図と数字と言語別の文言を入れる
    prepare: `(() => {
      document.documentElement.lang = ${JSON.stringify(v.lang)};
      document.getElementById('map').innerHTML = ${JSON.stringify(travelOgMap())};
      const stats = ${JSON.stringify(travelOgData().stats)};
      for (const el of document.querySelectorAll('[data-stat]')) el.textContent = stats[el.dataset.stat];
      document.querySelector('[data-og="title"]').textContent = ${JSON.stringify(v.title)};
      document.querySelector('[data-og="stamp"]').textContent = ${JSON.stringify(v.stamp)};
      document.querySelector('[data-og="site"]').textContent = ${JSON.stringify(v.site)};
      return true;
    })()`,
    // 作ったときの中身を残しておく（npm test が、今のデータと違えば作り直し忘れとして知らせる）
    done: idx === travelVariants.length - 1
      ? () => writeFileSync(join(root, travelOgStamp), `${JSON.stringify(travelOgData(), null, 2)}\n`)
      : undefined,
  })),
].filter((job) => !process.argv[2] || job.name === process.argv[2]);
if (jobs.length === 0) {
  console.error('作る画像は top か travel を指定してください（省略するとどちらも作る）');
  process.exit(1);
}
const WIDTH = 1200;
const HEIGHT = 630;
const PORT = 9400 + Math.floor(Math.random() * 400);

const candidates = [
  process.env.OG_BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const browserPath = candidates.find((p) => existsSync(p));
if (!browserPath) {
  console.error('Edge か Chrome が見つかりません。環境変数 OG_BROWSER にブラウザのパスを指定してください。');
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'og-'));
const browser = spawn(
  browserPath,
  ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, 'about:blank'],
  { stdio: 'ignore' },
);

try {
  // ブラウザの起動を待って、開いているタブにつなぐ
  let targets = [];
  for (let i = 0; i < 50 && !targets.some((t) => t.type === 'page'); i++) {
    await sleep(200);
    targets = await fetch(`http://127.0.0.1:${PORT}/json/list`).then((r) => r.json()).catch(() => []);
  }
  const page = targets.find((t) => t.type === 'page');
  if (!page) throw new Error('ブラウザに接続できませんでした');

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve);
    ws.addEventListener('error', reject);
  });
  let id = 0;
  const pending = new Map();
  const events = [];
  ws.addEventListener('message', (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    } else events.forEach((fn) => fn(msg));
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const n = ++id;
      pending.set(n, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
      ws.send(JSON.stringify({ id: n, method, params }));
    });

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });
  for (const job of jobs) {
    const loaded = new Promise((resolve) => events.push((m) => m.method === 'Page.loadEventFired' && resolve()));
    await send('Page.navigate', { url: pathToFileURL(join(root, job.template)).href });
    await loaded;
    if (job.prepare) await send('Runtime.evaluate', { expression: job.prepare, returnByValue: true });

    // フォントと画像の読み込みを待つ（フォントが読めないまま撮らないように確かめる）
    const { result } = await send('Runtime.evaluate', {
      expression: `(async () => {
        const extra = ${JSON.stringify(job.extraFont || '')};
        if (extra) await document.fonts.load(extra);
        await document.fonts.ready;
        await Promise.all([...document.images].map((img) => img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; })));
        return {
          font: document.fonts.check('96px "DotGothic16"'),
          extra: !extra || document.fonts.check(extra),
          images: [...document.images].every((img) => img.naturalWidth > 0),
        };
      })()`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (!result.value.font) throw new Error('DotGothic16 を読み込めませんでした（インターネットにつながっているか確認してください）');
    if (!result.value.extra) throw new Error(`${job.extraFont} を読み込めませんでした`);
    if (!result.value.images) throw new Error('画像を読み込めませんでした');

    const { data } = await send('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT, scale: 1 },
    });
    writeFileSync(join(root, job.output), Buffer.from(data, 'base64'));
    job.done?.();
    console.log(`作成しました: ${job.output} (${WIDTH}×${HEIGHT})`);
  }
  ws.close();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  browser.kill();
  await sleep(500);
  // ブラウザの終了処理中で一時フォルダを消せないことがあるが、画像の作成には関係ないので無視する
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  } catch {
    /* 一時フォルダは OS の一時領域にあるので、残っても問題ない */
  }
}
