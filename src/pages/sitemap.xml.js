// 検索エンジン向けのサイトマップ（ビルドで dist/sitemap.xml になる）
// 各言語のトップページと足跡マップを載せる。ほかのページを増やしたら pagePaths に追加する。サイトの URL は astro.config.mjs の site を使う。
import { execFileSync } from 'node:child_process';
import { languages } from '../i18n/languages.js';

const pagePaths = ['', 'travel/'];
const paths = pagePaths.flatMap((page) => languages.map((language) => `${language.path}${page}`));

/** 最新の Git コミット日（日本時間 YYYY-MM-DD）。定期自動ビルドで毎日更新扱いにならないようにする */
function latestCommitDate() {
  try {
    const sec = Number(execFileSync('git', ['log', '-1', '--format=%ct'], { encoding: 'utf8' }).trim());
    if (Number.isFinite(sec) && sec > 0) {
      return new Date((sec + 9 * 3600) * 1000).toISOString().slice(0, 10);
    }
  } catch {}
  return new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function GET({ site }) {
  const lastmod = latestCommitDate();
  const urls = paths
    .map((path) => `  <url>\n    <loc>${new URL(path, site).href}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
