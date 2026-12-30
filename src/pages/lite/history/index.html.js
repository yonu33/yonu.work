// 超軽量版のこれまでの記録一覧ページ（ビルドで dist/lite/history/index.html になる）。
import { history, historyTypes } from '../../../data/history.js';
import { esc, formatHistoryLink, renderLiteHtml } from '../../../lib/litePage.js';

export function GET() {
  const allHistory = [...history].reverse();
  const rows = allHistory
    .map((item) => {
      const label = historyTypes[item.type] ?? item.type;
      return `<tr><th>${esc(item.date)}</th><td>[${esc(label)}] ${formatHistoryLink(item)}</td></tr>`;
    })
    .join('');

  const body = `<h1>これまでの記録（全${allHistory.length}件）</h1><p class="s"><a href="/lite/">← 軽量版トップへ戻る</a></p><hr><table><tbody>${rows}</tbody></table><p class="s"><a href="/lite/">← 軽量版トップへ戻る</a></p>`;

  return renderLiteHtml({
    title: 'これまでの記録 | yonuのホームページ（軽量版）',
    description: 'yonu.work 軽量版のこれまでの記録一覧。',
    canonical: 'https://yonu.work/lite/history/',
    body,
  });
}
