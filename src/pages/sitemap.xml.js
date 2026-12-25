// 検索エンジン向けのサイトマップ（ビルドで dist/sitemap.xml になる）
// 各言語のトップページと足跡マップを載せる。ほかのページを増やしたら pagePaths に追加する。サイトの URL は astro.config.mjs の site を使う。
import { execFileSync } from 'node:child_process';
import { fallbackLanguage, languageOf, languages } from '../i18n/languages.js';

const pagePaths = ['', 'travel/'];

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
  const defaultPrefix = languageOf(fallbackLanguage).path;
  const urls = pagePaths
    .flatMap((page) => {
      const alternates = [
        ...languages.map(({ tag, path }) => `    <xhtml:link rel="alternate" hreflang="${tag}" href="${new URL(`${path}${page}`, site).href}" />`),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${new URL(`${defaultPrefix}${page}`, site).href}" />`,
      ].join('\n');
      return languages.map((language) => {
        const loc = new URL(`${language.path}${page}`, site).href;
        return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n${alternates}\n  </url>`;
      });
    })
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
