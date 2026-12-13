/**
 * OGP 画像（1200×630）と、相互リンク用のバナーを作るスクリプト。`npm run og` で実行する。
 *   - public/og.png         … トップページなど（scripts/og/og.html）
 *   - public/og-travel.png  … 足跡マップ（scripts/og/travel.html に、地図と数字を scripts/travel-og.mjs で入れる）
 *   - public/banner.png     … 相互リンク用のバナー 200×40（scripts/og/banner.html。切り欠きは透明）
 *   - public/banner-88.png  … 相互リンク用のバナー 88×31（scripts/og/banner-88.html。切り欠きは透明）
 * 1 つだけ作るときは `npm run og -- top`（travel・banner・banner-88 も同じ）。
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
import { travelOgData, travelOgImage, travelOgMap, travelOgStamp } from './travel-og.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const jobs = [
  { name: 'top', template: 'scripts/og/og.html', output: 'public/og.png' },
  // バナーは小さいので、4 倍で描いてから補間なしで縮める（pixelate）。そのまま 16px で描くと、ドット文字の輪郭がぼやけるため
  { name: 'banner', template: 'scripts/og/banner.html', output: 'public/banner.png', width: 200, height: 40, transparent: true, pixelate: 4 },
  { name: 'banner-88', template: 'scripts/og/banner-88.html', output: 'public/banner-88.png', width: 88, height: 31, transparent: true, pixelate: 4 },
  {
    name: 'travel',
    template: 'scripts/og/travel.html',
    output: travelOgImage,
    // 撮影する前に、地図と数字を入れる
    prepare: `(() => {
      document.getElementById('map').innerHTML = ${JSON.stringify(travelOgMap())};
      const stats = ${JSON.stringify(travelOgData().stats)};
      for (const el of document.querySelectorAll('[data-stat]')) el.textContent = stats[el.dataset.stat];
      return true;
    })()`,
    // 作ったときの中身を残しておく（npm test が、今のデータと違えば作り直し忘れとして知らせる）
    done: () => writeFileSync(join(root, travelOgStamp), `${JSON.stringify(travelOgData(), null, 2)}\n`),
  },
].filter((job) => !process.argv[2] || job.name === process.argv[2]);
if (jobs.length === 0) {
  console.error('作る画像は top・travel・banner・banner-88 のどれかを指定してください（省略するとすべて作る）');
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
  // ブラウザの起動を待って、開いているタブにつなぐ（起動に 10 秒ほどかかることがあるので、20 秒まで待つ）
  let targets = [];
  for (let i = 0; i < 100 && !targets.some((t) => t.type === 'page'); i++) {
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
  for (const job of jobs) {
    const width = job.width ?? WIDTH;
    const height = job.height ?? HEIGHT;
    const scale = job.pixelate ?? 1;
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
    // 背景を透明にして撮る（バナーの切り欠きを、貼る先のサイトの背景色に溶け込ませるため）
    await send('Emulation.setDefaultBackgroundColorOverride', job.transparent ? { color: { r: 0, g: 0, b: 0, a: 0 } } : {});
    const loaded = new Promise((resolve) => events.push((m) => m.method === 'Page.loadEventFired' && resolve()));
    await send('Page.navigate', { url: pathToFileURL(join(root, job.template)).href });
    await loaded;
    if (job.prepare) await send('Runtime.evaluate', { expression: job.prepare, returnByValue: true });

    // フォントと画像の読み込みを待つ（フォントが読めないまま撮らないように確かめる）
    const { result } = await send('Runtime.evaluate', {
      expression: `(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((img) => img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; })));
        // ページに出ている文字で確かめる（Google Fonts は文字ごとにファイルが分かれていて、使わない文字の分は読み込まれないため）
        const text = document.body.innerText.replace(/\s/g, '');
        await document.fonts.load('16px "DotGothic16"', text);
        return { font: document.fonts.check('16px "DotGothic16"', text), images: [...document.images].every((img) => img.naturalWidth > 0) };
      })()`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (!result.value.font) throw new Error('DotGothic16 を読み込めませんでした（インターネットにつながっているか確認してください）');
    if (!result.value.images) throw new Error('画像を読み込めませんでした');

    let { data } = await send('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 0, width, height, scale: 1 },
    });
    if (scale > 1) {
      // scale 倍の画像を、各 scale×scale マスの真ん中の色だけを拾って縮める（ドットの境目のぼかしを捨てる）
      const { result: shrunk } = await send('Runtime.evaluate', {
        expression: `(async () => {
          const img = new Image();
          img.src = 'data:image/png;base64,${data}';
          await img.decode();
          const canvas = document.createElement('canvas');
          canvas.width = ${width};
          canvas.height = ${height};
          const ctx = canvas.getContext('2d');
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(img, 0, 0, ${width}, ${height});
          return canvas.toDataURL('image/png').split(',')[1];
        })()`,
        awaitPromise: true,
        returnByValue: true,
      });
      data = shrunk.value;
    }
    writeFileSync(join(root, job.output), Buffer.from(data, 'base64'));
    job.done?.();
    console.log(`作成しました: ${job.output} (${width}×${height})`);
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
