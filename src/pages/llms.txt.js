// AI エージェントや開発者向けのサイト概要（ビルドで dist/llms.txt になる。https://llmstxt.org/ 準拠）
// プロフィール・作品・記事・足跡マップ・ページ一覧を既存データから自動生成する。
import { profile } from '../data/profile.js';
import { projects } from '../data/projects.js';
import { languages } from '../i18n/languages.js';
import { getArticles } from '../lib/articles.js';
import { buildTravelSummary } from '../lib/travel.js';

export async function GET({ site }) {
  const baseUrl = site ?? new URL('https://yonu.work');
  const abs = (path) => new URL(path, baseUrl).href;

  const [articles, travel] = await Promise.all([
    getArticles().catch(() => []),
    Promise.resolve(buildTravelSummary()),
  ]);

  // 検索スニペット非表示（data-nosnippet）と同じ配慮で、生年月日は除外する
  const personalLines = profile.personal
    .filter((item) => item.label !== '生年月日')
    .map((item) => `- ${item.label}: ${item.value}`);
  const stackLines = [
    ...profile.tech.map((g) => `- ${g.cat}: ${g.items.join(', ')}`),
    `- Certifications: ${profile.certifications.join(', ')}`,
  ];

  const projectLines = [...projects].reverse().map((p) => {
    const links = [
      p.site ? `[Site](${p.site})` : null,
      p.github?.startsWith('http') ? `[GitHub](${p.github})` : null,
      p.article ? `[Article](${p.article})` : null,
    ].filter(Boolean);
    const suffix = links.length > 0 ? ` (${links.join(' / ')})` : '';
    return `- **${p.title}** (${p.period}) — ${p.summary} [${p.tags.join(', ')}]${suffix}`;
  });

  const articleLines = articles.slice(0, 8).map(
    (a) => `- [${a.title}](${a.url}) (${a.source}, ${a.date})`,
  );

  const pageLines = [
    ...languages.map((l) => `- [${l.label} Home](${abs(l.path)}): ${l.tag}`),
    ...languages.map((l) => `- [${l.label} Travel Map](${abs(`${l.path}travel/`)}): Japan ${travel.stats.japanVisited}/${travel.stats.japanTotal}, Korea ${travel.stats.koreaVisited}/${travel.stats.koreaTotal}`),
    `- [Sitemap](${abs('sitemap.xml')})`,
  ];

  const contactLines = profile.contacts.map((c) => (
    c.href ? `- ${c.label}: [${c.val}](${c.href}) — ${c.note}` : `- ${c.label}: ${c.val} — ${c.note}`
  ));

  const sections = [
    '# yonu.work',
    '',
    `> Personal homepage of ${profile.name} (yonu33) — ${profile.bio}. ${profile.role}.`,
    '',
    '## Profile',
    ...personalLines,
    '',
    '## Tech Stack',
    ...stackLines,
    '',
    '## Projects',
    ...projectLines,
  ];

  if (articleLines.length > 0) {
    sections.push('', '## Recent Articles', ...articleLines);
  }

  sections.push(
    '',
    '## Pages',
    ...pageLines,
    '',
    '## Contact',
    ...contactLines,
    '',
  );

  return new Response(sections.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
