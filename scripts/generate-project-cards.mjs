/**
 * 画面写真がない作品（Bot やハードウェア連携アプリ）向けのプレビュー画像（1200×630）を作るスクリプト。
 * `npm run cards` で public/projects/*.png に出力する。
 *
 * scripts/generate-og.mjs と同じく、手元の Edge か Chrome をヘッドレスで起動して撮影する（追加パッケージ不要）。
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public/projects');
mkdirSync(outDir, { recursive: true });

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

const commonCss = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body {
    padding: 40px 48px;
    font-family: "DotGothic16", sans-serif;
    color: #1b2f48;
    background-color: #dfeaf5;
    background-image:
      linear-gradient(90deg, rgba(89, 113, 137, 0.08) 1px, transparent 1px),
      linear-gradient(rgba(89, 113, 137, 0.08) 1px, transparent 1px);
    background-size: 32px 32px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .top-bar {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 24px;
    padding: 12px 22px;
    background: #ffffff;
    border: 2px solid #9db4ca;
    font-size: 18px;
    color: #62758a;
    letter-spacing: 0.04em;
    white-space: nowrap;
  }
  .top-bar strong {
    color: #0645ad;
    font-size: 22px;
    margin-right: 4px;
  }
  .panel {
    background: #ffffff;
    border: 2px solid #9db4ca;
  }
  .discord-window {
    background: #1e2938;
    border: 2px solid #3c5873;
    color: #eef6ff;
    padding: 26px 30px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 18px;
  }
  .discord-msg {
    display: flex;
    gap: 18px;
    align-items: flex-start;
  }
  .discord-avatar {
    width: 52px;
    height: 52px;
    flex: none;
    background: #0645ad;
    border: 2px solid #8bc7ff;
    display: grid;
    place-items: center;
    color: #ffffff;
    font-size: 24px;
  }
  .discord-head {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
  }
  .discord-name {
    font-size: 22px;
    color: #8bc7ff;
  }
  .discord-bot {
    padding: 2px 8px;
    background: #3b82f6;
    color: #fff;
    font-size: 14px;
    letter-spacing: 0.06em;
  }
  .discord-time {
    font-size: 16px;
    color: #a7b9cc;
  }
  .discord-embed {
    margin-top: 6px;
    padding: 16px 20px;
    background: #15202d;
    border-left: 5px solid #71d7e8;
  }
  .tag-row {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }
  .tag {
    padding: 4px 12px;
    border: 1.5px solid #9db4ca;
    background: #f3f8fd;
    color: #176f9f;
    font-size: 17px;
  }
`;

const cards = [
  {
    file: 'movegui-by-hand.png',
    body: `
      <div class="top-bar">
        <span><strong>MoveGUI by Hand</strong> / 非接触ハンドジェスチャ画面操作</span>
        <span>Python · MediaPipe · Raspberry Pi 4</span>
      </div>
      <div style="flex:1; display:grid; grid-template-columns: 440px 1fr; gap:24px;">
        <div class="panel" style="background:#172638; border-color:#3c5873; color:#eef6ff; padding:22px 26px; display:flex; flex-direction:column; justify-content:space-between;">
          <div style="display:flex; justify-content:space-between; color:#71d7e8; font-size:17px; border-bottom:1px dashed #3c5873; padding-bottom:10px;">
            <span>CAM 01 : 21 LANDMARKS</span>
            <span>POSE: SCROLL_UP</span>
          </div>
          <svg viewBox="0 0 320 270" width="320" height="270" style="margin:auto; display:block;">
            <!-- MediaPipe 21点の手の骨格モデル -->
            <g stroke="#71d7e8" stroke-width="3.5" fill="none" opacity="0.85">
              <path d="M130 245 L82 205 L56 168 L42 136" />
              <path d="M130 245 L104 152 L100 98 L98 56 L98 22" stroke="#8bc7ff" stroke-width="4.5" />
              <path d="M130 245 L132 148 L134 118 L134 142" />
              <path d="M130 245 L158 156 L160 128 L158 150" />
              <path d="M130 245 L182 170 L186 144 L182 164" />
              <path d="M104 152 L132 148 L158 156 L182 170" />
            </g>
            <g fill="#eef6ff" stroke="#0645ad" stroke-width="2.5">
              <circle cx="130" cy="245" r="6"/><circle cx="82" cy="205" r="5"/><circle cx="56" cy="168" r="5"/><circle cx="42" cy="136" r="6"/>
              <circle cx="104" cy="152" r="5"/><circle cx="100" cy="98" r="5"/><circle cx="98" cy="56" r="5"/>
              <circle cx="98" cy="22" r="8" fill="#fff3a6" stroke="#176f9f" stroke-width="3"/>
              <circle cx="132" cy="148" r="5"/><circle cx="134" cy="118" r="5"/><circle cx="134" cy="142" r="5"/>
              <circle cx="158" cy="156" r="5"/><circle cx="160" cy="128" r="5"/><circle cx="158" cy="150" r="5"/>
              <circle cx="182" cy="170" r="5"/><circle cx="186" cy="144" r="5"/><circle cx="182" cy="164" r="5"/>
            </g>
            <text x="116" y="29" fill="#fff3a6" font-family="DotGothic16" font-size="17">↑ 上スクロール認識中</text>
          </svg>
          <div style="font-size:16px; color:#a7b9cc; text-align:center;">Webカメラ → MediaPipe → RandomForest → PyAutoGUI</div>
        </div>
        <div class="panel" style="padding:26px 32px; display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <p style="color:#176f9f; font-size:18px; letter-spacing:0.08em; margin-bottom:14px;">GESTURE MAPPING / 操作一覧</p>
            <div style="display:grid; gap:12px;">
              <div style="display:grid; grid-template-columns: 230px 1fr; align-items:center; padding:12px 18px; border:2px solid #0645ad; background:#eef5fc;">
                <strong style="color:#0645ad; font-size:22px;">人差し指 ↑</strong>
                <span style="font-size:22px;">画面を上スクロール</span>
              </div>
              <div style="display:grid; grid-template-columns: 230px 1fr; align-items:center; padding:12px 18px; border:1.5px solid #9db4ca;">
                <strong style="font-size:21px;">人差し指 ↓</strong>
                <span style="font-size:21px;">画面を下スクロール</span>
              </div>
              <div style="display:grid; grid-template-columns: 230px 1fr; align-items:center; padding:12px 18px; border:1.5px solid #9db4ca;">
                <strong style="font-size:21px;">グー（握る）</strong>
                <span style="font-size:21px;">マウスクリック（1回）</span>
              </div>
              <div style="display:grid; grid-template-columns: 230px 1fr; align-items:center; padding:12px 18px; border:1.5px solid #9db4ca;">
                <strong style="font-size:21px;">パー（開く）</strong>
                <span style="font-size:21px;">クリック判定をリセット</span>
              </div>
            </div>
          </div>
          <div class="tag-row">
            <span class="tag">scikit-learn</span>
            <span class="tag">OpenCV</span>
            <span class="tag">Tkinter</span>
            <span class="tag">非接触UI</span>
          </div>
        </div>
      </div>
    `,
  },
  {
    file: 'gakushoku-bot.png',
    body: `
      <div class="top-bar">
        <span><strong>gakushoku-bot</strong> / 会津大学 学食メニュー定時通知 Bot</span>
        <span>Cloudflare Workers (Cron) · Discord Webhook</span>
      </div>
      <div style="flex:1; display:grid; grid-template-columns: 380px 1fr; gap:24px;">
        <div class="panel" style="padding:26px 28px; display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <p style="color:#176f9f; font-size:18px; letter-spacing:0.08em; margin-bottom:16px;">CRON SCHEDULE (JST)</p>
            <div style="display:grid; gap:14px;">
              <div style="padding:14px 16px; border:2px solid #0645ad; background:#eef5fc;">
                <div style="color:#0645ad; font-size:24px;">10:00</div>
                <div style="font-size:19px; margin-top:4px;">当日の「日替わりランチ」</div>
              </div>
              <div style="padding:14px 16px; border:1.5px solid #9db4ca;">
                <div style="color:#176f9f; font-size:24px;">15:30</div>
                <div style="font-size:19px; margin-top:4px;">当日の「夕食セット」</div>
              </div>
              <div style="padding:14px 16px; border:1.5px solid #9db4ca;">
                <div style="color:#176f9f; font-size:24px;">19:00</div>
                <div style="font-size:19px; margin-top:4px;">翌日のメニュー予告</div>
              </div>
            </div>
          </div>
          <p style="font-size:15px; color:#62758a; line-height:1.5;">※ 休日は自動スキップ・取得元への負荷配慮（1日最大6リクエスト）</p>
        </div>
        <div class="discord-window">
          <div class="discord-msg">
            <div class="discord-avatar">食</div>
            <div style="flex:1;">
              <div class="discord-head">
                <span class="discord-name">学食お知らせBot</span>
                <span class="discord-bot">APP</span>
                <span class="discord-time">今日 10:00</span>
              </div>
              <p style="font-size:20px; line-height:1.6;">きょうの学生食堂「日替わりランチ」をお知らせします！</p>
              <div class="discord-embed">
                <p style="color:#71d7e8; font-size:18px; margin-bottom:8px;">11/30（月） 日替わりランチ</p>
                <p style="font-size:26px; color:#ffffff; margin-bottom:10px;">鶏の唐揚げおろしポン酢 ＆ 小鉢セット</p>
                <p style="font-size:16px; color:#a7b9cc;">出典: 会津大学 学生食堂 週間メニュー表</p>
              </div>
            </div>
          </div>
          <div class="discord-msg" style="opacity:0.82; border-top:1px dashed #3c5873; padding-top:16px;">
            <div class="discord-avatar" style="width:42px; height:42px; font-size:18px;">食</div>
            <div>
              <div class="discord-head" style="margin-bottom:4px;">
                <span class="discord-name" style="font-size:19px;">学食お知らせBot</span>
                <span class="discord-bot">APP</span>
                <span class="discord-time">19:00</span>
              </div>
              <p style="font-size:18px; color:#d5e3f0;">明日の予告：ランチ「カツカレー」／ 夕食「サバの味噌煮定食」</p>
            </div>
          </div>
        </div>
      </div>
    `,
  },
  {
    file: 'uoa-hub-auth-bot.png',
    body: `
      <div class="top-bar">
        <span><strong>uoa-hub-auth-bot</strong> / 大学Discord メール認証＆自動ロール付与</span>
        <span>Cloudflare Workers · GAS · Discord API</span>
      </div>
      <div class="panel" style="flex:1; padding:32px 38px; display:flex; flex-direction:column; justify-content:space-between;">
        <p style="color:#176f9f; font-size:19px; letter-spacing:0.08em;">VERIFICATION FLOW / 学籍メールによる本人確認のしくみ</p>
        <div style="display:grid; grid-template-columns: 1fr 44px 1fr 44px 1fr; align-items:stretch;">
          <div style="border:2px solid #9db4ca; padding:22px; background:#f8fbff; display:flex; flex-direction:column; gap:10px;">
            <span style="color:#176f9f; font-size:17px;">STEP 01 / Discord</span>
            <strong style="font-size:25px; color:#1b2f48;">大学メールを入力</strong>
            <p style="font-size:18px; color:#62758a; line-height:1.55;">参加者がモーダルに学籍アドレスを入力</p>
            <div style="margin-top:auto; padding:8px 12px; background:#1e2938; color:#8bc7ff; font-size:17px;">s13xxxxx@u-aizu.ac.jp</div>
          </div>
          <div style="display:grid; place-items:center; font-size:30px; color:#0645ad;">→</div>
          <div style="border:2px solid #9db4ca; padding:22px; background:#f8fbff; display:flex; flex-direction:column; gap:10px;">
            <span style="color:#176f9f; font-size:17px;">STEP 02 / Workers + GAS</span>
            <strong style="font-size:25px; color:#1b2f48;">ワンタイムコード送信</strong>
            <p style="font-size:18px; color:#62758a; line-height:1.55;">ドメインを検証し、Gmail API で認証コードを送信</p>
            <div style="margin-top:auto; padding:8px 12px; border:1.5px dashed #0645ad; color:#0645ad; font-size:18px; text-align:center;">認証コード: 482910</div>
          </div>
          <div style="display:grid; place-items:center; font-size:30px; color:#0645ad;">→</div>
          <div style="border:2px solid #0645ad; padding:22px; background:#eef5fc; display:flex; flex-direction:column; gap:10px;">
            <span style="color:#0645ad; font-size:17px;">STEP 03 / 自動付与</span>
            <strong style="font-size:25px; color:#0645ad;">認証ロールを付与！</strong>
            <p style="font-size:18px; color:#1b2f48; line-height:1.55;">一致を確認し、学内限定チャンネルを開放</p>
            <div style="margin-top:auto; display:flex; gap:8px; flex-wrap:wrap;">
              <span style="padding:6px 12px; background:#0645ad; color:#fff; font-size:17px;">✓ 会津大生（認証済）</span>
            </div>
          </div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding-top:16px; border-top:2px dashed #9db4ca; font-size:18px; color:#62758a;">
          <span>導入先：大学コミュニティサーバー『UoA Hub』ほか関連団体</span>
          <span style="color:#0645ad;">手動確認ゼロで安全な学内空間を維持</span>
        </div>
      </div>
    `,
  },
  {
    file: 'akabeko-reminder-bot.png',
    body: `
      <div class="top-bar">
        <span><strong>akabeko-reminder-bot</strong> / 会津弁で喋る予定リマインダー Bot</span>
        <span>Python · discord.py · SQLite · Docker</span>
      </div>
      <div style="flex:1; display:flex; flex-direction:column; gap:20px;">
        <div class="panel" style="padding:20px 28px; display:flex; align-items:center; justify-content:space-between; gap:20px;">
          <div>
            <span style="font-size:16px; color:#176f9f; letter-spacing:0.08em;">SLASH COMMAND / 予定の登録</span>
            <p style="font-size:23px; margin-top:6px;"><span style="color:#0645ad;">/beko set</span> 予定:<strong>勉強会</strong> 日時:<strong>2026-01-24 15:00</strong> 対象:<strong>@運営 @参加者</strong></p>
          </div>
          <span class="tag" style="background:#eef5fc; border-color:#0645ad; color:#0645ad;">SQLite に永続化</span>
        </div>
        <div style="display:grid; grid-template-columns: repeat(5, 1fr); gap:12px;">
          <div class="panel" style="padding:10px; text-align:center; font-size:18px; color:#62758a;">1週間前</div>
          <div class="panel" style="padding:10px; text-align:center; font-size:18px; color:#62758a;">3日前</div>
          <div class="panel" style="padding:10px; text-align:center; font-size:18px; border:2px solid #0645ad; background:#eef5fc; color:#0645ad;">前日（24h前）</div>
          <div class="panel" style="padding:10px; text-align:center; font-size:18px; color:#62758a;">1時間前</div>
          <div class="panel" style="padding:10px; text-align:center; font-size:18px; color:#62758a;">当日（開始時刻）</div>
        </div>
        <div class="discord-window" style="flex:1;">
          <div class="discord-msg">
            <div class="discord-avatar" style="background:#b83b2b; border-color:#f29b8f;">べ</div>
            <div style="flex:1;">
              <div class="discord-head">
                <span class="discord-name" style="color:#ffb4a8;">Akabeko Reminder</span>
                <span class="discord-bot">APP</span>
                <span class="discord-time">2026/01/23 15:00</span>
              </div>
              <p style="font-size:25px; line-height:1.6; color:#ffffff;">
                【Akabeko Reminder】 <strong>勉強会</strong> (2026-01-24 15:00) は<strong>明日</strong>だぞい！準備はいいべか？
              </p>
              <div style="display:flex; gap:10px; margin-top:12px;">
                <span style="padding:4px 12px; background:rgba(139,199,255,0.2); color:#8bc7ff; font-size:19px;">@運営</span>
                <span style="padding:4px 12px; background:rgba(139,199,255,0.2); color:#8bc7ff; font-size:19px;">@参加者</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `,
  },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profileDir = mkdtempSync(join(tmpdir(), 'cards-'));
const browser = spawn(
  browserPath,
  ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profileDir}`, 'about:blank'],
  { stdio: 'ignore' },
);

try {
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

  for (const card of cards) {
    const tmpHtml = join(profileDir, card.file.replace(/\.png$/, '.html'));
    writeFileSync(
      tmpHtml,
      `<!doctype html><html lang="ja"><head><meta charset="utf-8"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DotGothic16&display=block" rel="stylesheet"><style>${commonCss}</style></head><body>${card.body}</body></html>`,
    );
    const loaded = new Promise((resolve) => events.push((m) => m.method === 'Page.loadEventFired' && resolve()));
    await send('Page.navigate', { url: pathToFileURL(tmpHtml).href });
    await loaded;

    const { result } = await send('Runtime.evaluate', {
      expression: `(async () => {
        await document.fonts.ready;
        return document.fonts.check('24px "DotGothic16"');
      })()`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (!result.value) throw new Error('DotGothic16 を読み込めませんでした');

    const { data } = await send('Page.captureScreenshot', {
      format: 'png',
      clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT, scale: 1 },
    });
    const outPath = join(outDir, card.file);
    writeFileSync(outPath, Buffer.from(data, 'base64'));
    console.log(`作成しました: public/projects/${card.file}`);
  }

  ws.close();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  browser.kill();
  await sleep(500);
  try {
    rmSync(profileDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  } catch {}
}
