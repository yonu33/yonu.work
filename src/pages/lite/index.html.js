// 90〜00年代風の超軽量版トップページ（ビルドで dist/lite/index.html になる）。
import { catColors, catFrames } from '../../data/cat.js';
import { history } from '../../data/history.js';
import { mutualLinks } from '../../data/mutualLinks.js';
import { profile } from '../../data/profile.js';
import { projects } from '../../data/projects.js';
import { esc, formatHistoryLink, renderLiteHtml } from '../../lib/litePage.js';
import { toPaths } from '../../lib/pixelArt.js';

const catSvgInline = () => {
  const paths = toPaths(catFrames.normal, catColors)
    .map(({ color, d }) => `<path fill="${color}" d="${d}"/>`)
    .join('');
  return `<svg viewBox="0 0 16 16" width="192" height="192" class="ic" role="img" aria-label="yonuのアイコン" shape-rendering="crispEdges">${paths}</svg>`;
};

export function GET() {
  const latestNews = history.slice(-5).reverse();
  const projectList = [...projects].reverse();

  const newsHtml = latestNews
    .map((item) => `<li><b>${esc(item.date)}</b>：${formatHistoryLink(item)}</li>`)
    .join('');

  const profileRows = [
    ...profile.personal.map((i) => `<tr><th>${esc(i.label)}</th><td>${esc(i.value)}</td></tr>`),
    ...profile.tech.map((g) => `<tr><th>${esc(g.cat)}</th><td>${esc(g.items.join(' / '))}</td></tr>`),
    `<tr><th>資格</th><td>${esc(profile.certifications.join(' / '))}</td></tr>`,
  ].join('');

  const workRows = projectList
    .map((p) => {
      const links = [
        p.site ? `<a href="${esc(p.site)}" target="_blank" rel="noopener noreferrer">サイト</a>` : '',
        p.github?.startsWith('http') ? `<a href="${esc(p.github)}" target="_blank" rel="noopener noreferrer">GitHub</a>` : '',
        p.article ? `<a href="${esc(p.article)}" target="_blank" rel="noopener noreferrer">記事</a>` : '',
      ]
        .filter(Boolean)
        .join(' ／ ');
      return `<tr><th>${esc(p.title)}<br><span class="s">${esc(p.period)}</span></th><td><b>${esc(p.summary)}</b><br>${esc(p.description)}<br><span class="s">[${esc(p.tags.join(', '))}]${links ? ` ／ ${links}` : ''}</span></td></tr>`;
    })
    .join('');

  const contactRows = profile.contacts
    .map((c) => {
      const val = c.href
        ? `<a href="${esc(c.href)}" target="_blank" rel="noopener noreferrer">${esc(c.val)}</a>`
        : esc(c.val);
      return `<tr><th>${esc(c.label)}</th><td>${val}（${esc(c.note)}）</td></tr>`;
    })
    .join('');

  const mutualItems = mutualLinks
    .map(
      (m) =>
        `<li><a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${esc(m.siteName)}</a>（${esc(m.name)}） — ${esc(m.description)}</li>`,
    )
    .join('');

  const body = `<h1>yonuのホームページ</h1><div class="h"><div class="hi">${catSvgInline()}<p><b>yonu</b></p><p class="s">${esc(profile.bio)}</p><p class="s">${esc(profile.role)}</p><p class="s">${esc(profile.email)}</p></div><div class="hn"><h2>■ これまでの記録（最新5件）</h2><hr><ul class="nl">${newsHtml}</ul><p class="s">» <a href="/lite/history/">これまでの記録をすべて見る（全${history.length}件）</a></p><hr><p class="s">※軽量版（Webフォント・外部CSSなし）で表示しています。<a href="/">通常版はこちら</a></p></div></div><h2 id="profile">■ 自分について</h2><hr><table><tbody>${profileRows}</tbody></table><h2 id="works">■ 作ったもの</h2><hr><table><tbody>${workRows}</tbody></table><h2 id="links">■ 連絡先</h2><hr><table><tbody>${contactRows}</tbody></table><h2 id="mutual-links">■ 相互リンク</h2><hr><ul>${mutualItems}</ul>`;

  return renderLiteHtml({
    title: 'yonuのホームページ（軽量版）',
    description: 'yonu.work の超軽量・クラシック版ページ。',
    canonical: 'https://yonu.work/lite/',
    body,
    countVisit: true,
  });
}
