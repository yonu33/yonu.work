// 超軽量版の記事一覧ページ（ビルドで dist/lite/articles/index.html になる）。
// Qiita / Zenn / note / はてなブログの最新記事をテキストリンクだけで軽量に表示する。
import { getArticles } from '../../../lib/articles.js';
import { esc, renderLiteHtml } from '../../../lib/litePage.js';

const articleSites = [
  { name: 'Qiita', href: 'https://qiita.com/yonu' },
  { name: 'Zenn', href: 'https://zenn.dev/yonu' },
  { name: 'note', href: 'https://note.com/yonu33' },
  { name: 'はてなブログ', href: 'https://yonu.hatenablog.jp/' },
];

export async function GET() {
  const articles = await getArticles().catch(() => []);
  const rows = articles
    .map(
      (a) =>
        `<tr><th>${esc(a.date)}</th><td>[${esc(a.source)}] <a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${esc(a.title)}</a></td></tr>`,
    )
    .join('');

  const siteLinks = articleSites
    .map((s) => `<a href="${esc(s.href)}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a>`)
    .join(' ／ ');

  const body = `<h1>書いたもの（最新${articles.length}件）</h1><p class="s"><a href="/lite/">← 軽量版トップへ戻る</a></p><hr><table><tbody>${rows}</tbody></table><p class="s">各サイトの過去記事：${siteLinks}</p><p class="s"><a href="/lite/">← 軽量版トップへ戻る</a></p>`;

  return renderLiteHtml({
    title: '書いたもの | yonuのホームページ（軽量版）',
    description: 'yonu.work 軽量版の書いたもの一覧（Qiita / Zenn / note / はてなブログ）。',
    canonical: 'https://yonu.work/lite/articles/',
    body,
  });
}
