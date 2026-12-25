# yonu.work

yonu のホームページ（https://yonu.work/ ）です。作ったもの・活動の記録・記事をまとめています。

Astro と Tailwind CSS で作った 1 ページの静的サイトで、Cloudflare Pages で公開しています。

日本語（`/`）のほかに、英語版（`/en/`）・韓国語版（`/ko/`）・中国語版（簡体字、`/zh/`）があります。

## 内容の更新

ほとんどの内容は `src/data/` のファイルを書き換えるだけで更新できます。プロフィール・作ったもの・これまでの記録の日本語を変えたときは、翻訳も直します（下の「翻訳」）。

| 変えたいもの | ファイル |
| --- | --- |
| プロフィール・技術スタック・資格・連絡先 | `src/data/profile.js`。技術スタックと資格のドット絵アイコンは `src/data/techIcons.js`（自分で描いたもの）、`~/stack` 末尾のミニコマンドラインは `src/lib/stackCli.js`（`sl` の蒸気機関車 AA は Masashi Toyoda 氏の `sl` をもとにした `src/lib/slTrain.js`）。`sameAs` は検索エンジンに「同じ人のアカウント」と伝える一覧で、ページには表示しない（下の「検索エンジン向けの情報」） |
| 作ったもの | `src/data/projects.js` |
| これまでの記録 | `src/data/history.js` |
| 足跡マップ（訪れた場所・旅のルート） | `src/data/travel.js`（日本・韓国の地図座標は `src/data/travelMap.js`）。`/travel/`・`/en/travel/`・`/ko/travel/`・`/zh/travel/` で公開 |
| GitHub のコントリビューション（草） | ビルド時に GitHub から自動で取得して SVG で描画（`src/lib/githubContributions.js`）。取得に失敗したら外部画像（`ghchart.rshah.org`） |
| GitHub の使用言語 | ビルド時に自分の公開リポジトリと `projects.js` の公開リポジトリから自動で集計（`src/lib/githubLanguages.js`）。CSS・HTML などは除く。取得に失敗したら `src/data/githubLanguages.js` の予備の値 |
| 作ったものの詳細のスター数・最新コミット | ビルド時に各リポジトリから自動で取得（`src/lib/githubRepos.js`）。取得に失敗したら出さない |
| 書いたもの（記事） | 自動で取得（下の「記事一覧」） |
| 相互リンク | `src/data/mutualLinks.js`。サイト名・紹介文・アイコンはビルド時に各サイトから自動で取得し、取れなければ `siteName` / `description` を使う（`keepSiteName: true` のサイトは、サイト名はいつも `siteName`。`src/lib/mutualLinks.js`）。アイコンは相手の画像への直リンクで、他の人の画像のコピーはリポジトリに置かない |
| このサイトへのリンク（相互リンクしてくれる人向けの情報） | `src/components/MutualLinks.astro` |
| トップのチケット（SNS リンク・発券情報） | `src/components/Hero.astro` |
| 猫のドット絵（ページに出る猫、サイトのアイコン、OGP 画像の猫） | `src/data/cat.js`（下の「猫のドット絵」） |
| 見出し・ボタンなどの文言と、サイトの説明文（検索結果や SNS で共有したときに出る文） | `src/i18n/ui.js` |
| ヘッダーの時計（会津＝日本時間。幅 390px より狭い画面では出さない） | `src/components/StationClock.astro` |
| 404 ページ（無効な切符） | `src/components/NotFoundPage.astro`（文言は `src/i18n/ui.js`） |
| フッター（切符の半券。最終更新日は最新の Git コミット日が自動で入る） | `src/components/Footer.astro` |

### 作ったもの（`projects.js`）

作った順に書きます。サイトでは新しい順に並び、カード左上の `LOG / 01` の番号は作った順のまま付きます。最初に表示するのは新しい 6 件だけで、それより古いものは「すべて表示」で開きます（件数は `src/components/HomePage.astro` の `VISIBLE_PROJECTS`）。

| 項目 | 内容 |
| --- | --- |
| `id` | 作品の識別名。`https://yonu.work/#tecupid` のように URL に `#id` を付けると、その作品の詳細を開いた状態で共有できる |
| `tags` | カードの表面に出す主な技術（2〜3 個） |
| `stack` | 詳細に出す技術の表（`Frontend` などの見出しは自由） |
| `image` | 詳細の上部に出す画像の URL またはパス（任意。未指定で `site` があるときは、公開サイトの `og:image` をビルド時に自動で使う。出さないときは `false`） |
| `imageAlt` | `image` の代替テキスト（任意。省略時は「作品名の画面」） |
| `github` | リポジトリの URL。`"非公開"` にするとリンクを出さない。`https://github.com/持ち主/リポジトリ` の形なら、詳細にスター数（1 以上のとき）と最新コミットの日付も出る（ビルドした時点の情報） |
| `article` | 解説記事の URL（任意） |
| `site` | 公開中のサイトの URL（任意）。詳細に「サイトを開く」が出る |

### これまでの記録（`history.js`）

古い順に書きます。サイトでは新しい順に並び、年ごとに見出しが入ります。最初に表示するのは新しい 5 件だけで、それより古いものは「過去の履歴をすべて表示」で開きます（件数は `src/components/HomePage.astro` の `VISIBLE_HISTORY`）。

各記録には `type`（種類）を必ず入れます。年表の上の絞り込みボタンと、各記録のラベルに使います。入れ忘れたり綴りを間違えたりするとビルドが止まり、どの日付の記録かが表示されます。

```js
{ date: "2026.11.01", type: "organize", text: "『TSKaigi Sendai 2026』にスタッフとして参加", href: "https://..." }
```

| `type` | 表示 |
| --- | --- |
| `organize` | 運営（スタッフ・主催・就任・設立） |
| `talk` | 登壇・参加（LT 会・勉強会など） |
| `compete` | 出場（ハッカソン・コンテスト） |
| `make` | 制作・執筆（サイト・記事・寄稿など） |
| `study` | 学業・資格 |
| `hobby` | 旅・趣味 |

旅の記録は、`trip` に足跡マップの旅の `id`（`src/data/travel.js`）を書くと、押したときに足跡マップでその旅を選んだ状態で開きます（`/travel/?trip=korea-2026-summer` のような URL）。

種類を増やしたり名前を変えたりするときは、`history.js` の先頭の `historyTypes` を書き換えます（ボタンはこの順に並びます）。表示名を変えたら、翻訳も直します。

### 翻訳（日本語・英語・韓国語・中国語）

| ファイル | 内容 |
| --- | --- |
| `src/i18n/content.js` | プロフィール・作ったもの・記録の種類の翻訳。日本語・英語・韓国語・中国語を 1 組ずつ並べる |
| `src/i18n/history.js` | これまでの記録の翻訳。`src/data/history.js` と同じ順に並べる |
| `src/i18n/articles.js` | 記事の題名の翻訳。記事の中身は日本語のまま |
| `src/i18n/ui.js` | 見出し・ボタン・読み上げ用の説明など。すべての言語で同じ項目をそろえる |
| `src/i18n/languages.js` | 言語の一覧（ヘッダーの `JA / EN / KO / ZH`、サイトマップ、検索エンジン向けの hreflang に使う）。`tag` は HTML の lang と hreflang に書く言語タグで、中国語は簡体字なので `zh-Hans` |

相互リンクの紹介文は翻訳せず、元の言語のまま載せます。

年表のイベントなどの名前は、公式の訳があればそれを使います。韓国語は、公式の訳がなければナムウィキの表記を使います。どちらもなければ、元の名前で検索できるように「訳（日本語の名前）」の形で併記します。中国語は、公式の中国語名がなければ同じく「訳（日本語の名前）」にします。日本語の名前は、`ja` から 1 文字も変えずに `[[ ]]` で囲みます（表示するときに `[[ ]]` は消えます）。

```js
en: 'Took part in “Zli Tech Roundtable 2026” ([[Zli 技術座談会 2026]]) as part of GDGoC Aizu',
```

`src/data/` の日本語を変えたり、作品や記録を足したりしたときは、上のファイルにも同じ日本語（`ja`）と、その英語（`en`）・韓国語（`ko`）・中国語（`zh`）を書きます。

- `ja` は、`src/data/` の日本語や記事の題名と 1 文字も違わないように書きます。
- 一致する翻訳がない文は、英語版・韓国語版・中国語版でも日本語のまま表示します（古い翻訳が残らないようにするため。ビルドは止まりません）。
- 作品や記録の翻訳し忘れや、使われなくなった翻訳があると、`npm test` が失敗して、どの文かを表示します。
- 記事は自動で増えるので、新しい記事の題名は `articles.js` に足すまで日本語のまま表示します。翻訳がない題名は、ビルドのログに `[i18n]` として出ます。

ドット文字のフォント（[DotGothic16](https://fonts.google.com/specimen/DotGothic16)、SIL Open Font License 1.1）は、npm の `@fontsource/dotgothic16` から作って yonu.work から配信します。ビルドのたびに、できたページ・スクリプト・CSS に出てくる文字だけに自動で絞ります（約 40KB。`src/lib/siteFont.js` と `astro.config.mjs` の `siteFont`）。文や記事が増えても、作り直すだけで足りない文字は出ません。開発サーバーでは、絞らずにそのまま使います。

ハングルは DotGothic16 にないので、韓国語版だけドット文字フォントの [Galmuri14](https://github.com/quiple/galmuri)（SIL Open Font License 1.1）を使います。元のフォント（`src/assets/fonts/`）は約 550KB ありますが、ビルドのたびに `src/i18n/` の韓国語で使う文字だけに自動で絞ります（約 10KB。`src/lib/koreanFont.js`）。日本語版・英語版・中国語版では読み込みません。

中国語版では、漢字と中国語の記号を [GNU Unifont](https://unifoundry.com/unifont/)（SIL Open Font License 1.1 と GPLv2+（フォント埋め込みの例外つき）の二重ライセンス）で表示します。DotGothic16 は日本語の字形で、簡体字にしかない字（们・这 など）がないためです。Unifont も 1 文字 16 ドットなので、ドットの大きさがそろいます。元のフォントは約 5MB あるので、よく使う簡体字（GB2312 の漢字 6,763 字）と記号に絞ったもの（約 170KB）を `src/assets/fonts/unifont-zh-hans.woff2` に置き、ビルドのたびに中国語版で使う字だけに自動で絞ります（約 20KB。`src/lib/chineseFont.js`）。英数字とかな、日本語のまま載せているところ（`lang="ja"`）は DotGothic16 のままです。中国語の文に Unifont に入っていない字を使うと `npm test` が知らせるので、`src/lib/unifontBase.js` の `EXTRA` に足して、`node scripts/unifont-zh.mjs <unifont の .otf>` で作り直します。

### 猫のドット絵（`cat.js`）

猫は 16×16 のドット絵で、`src/data/cat.js` に文字で書いています。**1 文字が 1 ドット**なので、文字を書き換えると絵が変わります。文字と色の対応は `catColors` です（`.` は透明）。

```js
'..##ooy#ooy#o##.', // 目のある行（y が黄色、# が黒、o が白）
```

- `normal` がいつもの顔、`pressed` が切符の猫を押したときの顔です。
- ページに出る猫（ヘッダー、切符、相互リンク、404）は、このデータから SVG で直接描くので、書き換えるだけで変わります（`src/components/CatArt.astro`）。大きさを変えるときは **16 の倍数** にします。そうしないとドットの大きさがばらつき、ガビガビに見えます。足跡マップの線の上を進む猫だけは、マスの大きさに合わせて自動で決まります（`src/lib/walkingCat.js`）。この猫は、左に進む間だけ左右を反転して左を向くので、`normal` は右向きに描きます。
- ブラウザのタブなどに出るアイコン（`public/favicon.svg`・`public/favicon.png` など）と OGP 画像用の猫は、`normal` から自動で作ります。`normal` や色を変えたら `npm run cat` で作り直してコミットします（作り忘れると `npm test` が知らせます）。OGP 画像にも反映するときは、続けて `npm run og` を実行します。画像の一覧と大きさは `scripts/cat-images.mjs` です。
- 元の絵は GitHub のアイコンです。GitHub のアイコンを変えても自動では変わらないので、`cat.js` も書き換えます。

### 記事一覧

記事はビルド時に Qiita（`yonu`）・Zenn（`yonu`）・note（`yonu33`）・はてなブログ（`yonu.hatenablog.jp`）から自動で取得し、新しい順に最大 8 件を、PC では 2 件ずつ、スマホでは 1 件ずつ出し、← → で切り替えます（スマホはスワイプでも。`src/lib/articles.js`）。

- 記事が 2 つ以上のサイトにあるときは、サイトで絞り込むボタン（すべて・Qiita・note など、記事があるサイトだけ）が出ます。

- 記事を書いたら、サイトを再デプロイすると反映されます。コードを変えずに再デプロイするには、空のコミットを push するか、Cloudflare のダッシュボードからデプロイをやり直します。

  ```sh
  git commit --allow-empty -m "rebuild: refresh articles"
  git push
  ```

- 取得に失敗したサービスの分は、`src/data/articles.js` の予備リストで表示します（ビルドは止まりません）。

## 開発

Node.js 22.12 以上が必要です。

```sh
npm install
npm run dev       # 開発サーバー（http://localhost:4321）
npm test          # データと翻訳の整合性、RSS・HTML 読み取りのテスト
npm run build     # dist/ に静的ビルド
npm run preview   # ビルド結果をローカルで確認
npm run og        # リンクを貼ったときの画像（public/og.png）を作り直す
npm run cat       # 猫のドット絵（src/data/cat.js）から、サイトのアイコンと OGP 画像用の猫を作り直す
```

`npm run build` は、Cloudflare Pages でのビルドのために、最初に `npm install --legacy-peer-deps` を実行します。

### リンクを貼ったときの画像（OGP 画像）

`public/og.png`（1200×630）は、`scripts/og/og.html` を手元のブラウザ（Edge か Chrome）で撮影して作ります。文言やデザインを変えたら `npm run og` で作り直し、`public/og.png` をコミットしてください。フォントを Google Fonts から読むので、インターネットにつながった状態で実行します。ブラウザが見つからないときは、環境変数 `OG_BROWSER` にブラウザのパスを指定します。

足跡マップのページだけは、専用の `public/og-travel.png` を使います（`scripts/og/travel.html` に、データから描いた地図と数字を入れて撮影。`scripts/travel-og.mjs`）。訪問レベルや旅を変えたら、`npm run og -- travel` で作り直して、`public/og-travel.png` と `scripts/og/og-travel.json` をコミットします（作り忘れると `npm test` が知らせます）。`npm run og` だけなら、どちらの画像も作ります。

## 公開

`main` に push すると、Cloudflare Pages が自動でビルドして公開します。

| ファイル | 内容 |
| --- | --- |
| `public/_headers` | セキュリティ関連のヘッダー（HSTS で https を使い続けさせる設定を含む）と、`/_astro/`（CSS・JS など）と `/fonts/`（ドット文字のフォント）の長期キャッシュ |
| `public/_redirects` | 以前の構成のページ（`/top`・`/about`・`/projects`）を、トップページの該当セクションへ転送する |
| `public/robots.txt` | 検索エンジン向けの設定 |
| `src/pages/sitemap.xml.js` | `sitemap.xml` をビルド時に作る。各言語のトップページは自動で入る。ほかのページを増やしたら `paths` に追加する |
| `src/pages/404.astro`・`en/404.astro`・`ko/404.astro`・`zh/404.astro` | 存在しない URL のときのページ。英語版・韓国語版・中国語版は、ビルドの最後に `en/404.html` などに移す（`astro.config.mjs`）。Cloudflare Pages は、開いた URL に一番近い `404.html` を出す |

アクセス解析は Cloudflare Web Analytics を使っています（ダッシュボードで設定。コードの変更は不要）。

GitHub からの取得（使用言語・リポジトリの情報）は、トークンがなくても動きますが、取得回数の制限に当たると予備の値になったり表示が消えたりします。Cloudflare Pages の環境変数に `GITHUB_TOKEN`（公開リポジトリを読むだけなので、権限なしの fine-grained token で十分）を設定すると安定します（`src/lib/github.js`）。トークンで断られたとき（期限切れ、ほかの組織がトークンでの読み取りを制限している、など）は、トークンなしで取り直します。

### 定期自動更新（GitHub Actions）

`.github/workflows/rebuild.yml` が毎日 04:15（日本時間）に Cloudflare Pages の Deploy Hook を呼び出し、記事一覧・GitHub の草や言語割合・リポジトリ情報・相互リンク先の画像 URL を自動で最新にします（フッターの `LAST UPDATE` は Git の最終コミット日を見るため、自動再ビルドでは変わりません）。

有効にする手順：
1. Cloudflare Pages のダッシュボード（Settings → Build → Add deploy hook）で、ブランチを `main` にしてフックを作成し、URL をコピーする（URL を知っている人は誰でも再ビルドできるので、公開しない）
2. GitHub リポジトリの Settings → Secrets and variables → Actions → New repository secret で、名前を `CF_DEPLOY_HOOK_URL` にして貼り付ける（未登録の間はスキップして正常終了します）

### アクセスカウンター

フッターの半券の「No. 000123」は訪問者数です。

| 場所 | 内容 |
| --- | --- |
| `functions/api/visits.js` | Cloudflare Pages Functions の API。`GET /api/visits` で数を返し、`POST` で 1 増やす（POST は yonu.work からだけ受け付ける） |
| `db/schema.sql` | 数を入れる表。D1 データベース `yonu-work-counter`（yonu33 のアカウント）に入っている |
| `src/components/Footer.astro` | 表示。各言語のトップページを開いたときに、同じブラウザからは 1 日 1 回だけ数える（言語を切り替えても増えない。ブラウザには数えた日付だけを残す） |

Pages の設定（Settings → Bindings）で、D1 データベース `yonu-work-counter` を変数名 `DB` でつないでいます。つながっていないときや数が取れないときは、番号を出さないだけでページは普通に表示されます。

今の数を見る・直すときは、wrangler で D1 に直接問い合わせます（Cloudflare のアカウントが複数あるので、`npx wrangler whoami` で yonu33 のアカウント ID を確認して指定します）。

```sh
export CLOUDFLARE_ACCOUNT_ID=<yonu33 のアカウント ID>
npx wrangler d1 execute yonu-work-counter --remote --command "SELECT * FROM counters"
npx wrangler d1 execute yonu-work-counter --remote --command "UPDATE counters SET value = 0 WHERE name = 'visits'"
```

`npm run dev`（Astro の開発サーバー）では API が動かないので、番号は出ません。

### 検索エンジン向けの情報

各言語のトップページの `<head>` に、別の言語版の URL（hreflang）を入れています。どの言語にも当てはまらない人には英語版を勧めます（`src/i18n/languages.js` の `fallbackLanguage`）。

また、日本語版のトップページの `<head>` に、構造化データ（JSON-LD）を入れています（`src/layouts/Layout.astro`）。ページには表示されません。

- `WebSite`：検索結果に出すサイト名（`yonu.work`）と説明文
- `Person`：このサイトの持ち主（名前・アイコン・所属）と、同じ人のほかのアカウント（`src/data/profile.js` の `sameAs`）

SNS やブログを増やしたら `sameAs` に URL を足します。公開後は [リッチリザルト テスト](https://search.google.com/test/rich-results) で読み取れているかを確認できます。

## 構成

```
src/
  pages/        各言語のトップ（index.astro・en/・ko/・zh/）、404、sitemap.xml、韓国語版・中国語版のフォントの配信
  layouts/      ページ共通の枠（ヘッダー、左右の目次、スマホの下部ナビ、<head>）
  components/   トップページの中身（HomePage.astro。全言語で共通）、チケット、記事、相互リンク、フッター、時計、言語とテーマの切り替え
  i18n/         翻訳と、言語の一覧
  data/         サイトの内容（プロフィール・作ったもの・記録・相互リンク・記事などの予備の値）
  lib/          ビルド時の取得（記事一覧、GitHub の使用言語とリポジトリの情報、相互リンクのサイト名・紹介文・アイコン）と、ドット文字のフォント作り（siteFont.js・koreanFont.js）
  styles/       見た目（末尾の「文字サイズの底上げ」で文字の大きさをまとめて調整）
  assets/       SNS のアイコン（icons/）、韓国語版・中国語版のフォントとライセンス（fonts/）
functions/      Cloudflare Pages Functions（アクセスカウンターの API）
db/             アクセスカウンター用の D1 データベースの表の定義
public/         そのまま配信するファイル（アイコン画像、OGP 画像、_headers、_redirects、robots.txt）
scripts/        OGP 画像・猫のアイコンを作るスクリプトと、OGP 画像のひな形（og/og.html・og/cat.png）
```
