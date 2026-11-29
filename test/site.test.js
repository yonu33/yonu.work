import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { fallbackArticles } from '../src/data/articles.js';
import { history, historyTypes } from '../src/data/history.js';
import { mutualLinks } from '../src/data/mutualLinks.js';
import { profile } from '../src/data/profile.js';
import { projects } from '../src/data/projects.js';
import { fetchHatena } from '../src/lib/articles.js';
import { descriptionOf, iconUrlOf, siteNameOf } from '../src/lib/mutualLinks.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sectionIds = new Set(['top', 'profile', 'projects', 'history', 'articles', 'links', 'mutual-links']);

describe('src/data の整合性チェック', () => {
  it('projects.js: ID の重複・予約語衝突がなく、ローカル画像が実在する', () => {
    const ids = new Set();
    for (const p of projects) {
      assert.ok(p.id && typeof p.id === 'string', 'id が必要');
      assert.ok(!ids.has(p.id), `projects.js の id が重複しています: ${p.id}`);
      assert.ok(!sectionIds.has(p.id), `projects.js の id がセクション id と衝突しています: ${p.id}`);
      ids.add(p.id);

      assert.ok(p.title && p.period && p.summary && p.description, `${p.id}: 基本項目が不足しています`);
      assert.ok(Array.isArray(p.tags) && p.tags.length > 0, `${p.id}: tags が必要です`);
      assert.ok(p.stack && Object.keys(p.stack).length > 0, `${p.id}: stack が必要です`);

      if (typeof p.image === 'string' && p.image.startsWith('/')) {
        const filePath = join(root, 'public', p.image);
        assert.ok(existsSync(filePath), `${p.id}: public${p.image} が見つかりません`);
        assert.ok(statSync(filePath).size > 0, `${p.id}: public${p.image} が空ファイルです`);
      }
    }
  });

  it('history.js: 種類（type）が定義済みで、日付が古い順に並んでいる', () => {
    let prevStartDate = '';
    for (const item of history) {
      assert.ok(item.type in historyTypes, `不明な type (${item.type}): ${item.date}`);
      const startMatch = item.date.match(/^\d{4}\.\d{2}\.\d{2}/);
      assert.ok(startMatch, `日付は YYYY.MM.DD で始めてください: ${item.date}`);
      const startDate = startMatch[0];
      assert.ok(startDate >= prevStartDate, `history.js が古い順になっていません: ${prevStartDate} -> ${item.date}`);
      prevStartDate = startDate;
      assert.ok(item.text && item.text.trim().length > 0, `${item.date}: text が空です`);
    }
  });

  it('mutualLinks.js / profile.js / fallbackArticles: URL と公開アセットが妥当である', () => {
    const urls = new Set();
    for (const link of mutualLinks) {
      assert.ok(link.name, 'name が必要です');
      assert.match(link.url, /^https:\/\//, `${link.name}: https URL が必要です`);
      assert.ok(!urls.has(link.url), `相互リンクの URL が重複しています: ${link.url}`);
      urls.add(link.url);
    }

    assert.ok(profile.name && profile.bio && profile.avatar);
    for (const article of fallbackArticles) {
      assert.ok(article.platform && article.title && /^https:\/\//.test(article.url));
    }

    for (const asset of ['og.png', 'favicon.png', 'favicon-192.png', 'apple-touch-icon.png']) {
      const p = join(root, 'public', asset);
      assert.ok(existsSync(p) && statSync(p).size > 0, `public/${asset} が存在しません`);
    }
  });

  it('セクション見出しの英語表記と左右ナビ（tocItems / tocSections）が一致している', () => {
    const layoutSrc = readFileSync(join(root, 'src/layouts/Layout.astro'), 'utf8');
    const indexSrc = readFileSync(join(root, 'src/pages/index.astro'), 'utf8');
    const mutualSrc = readFileSync(join(root, 'src/components/MutualLinks.astro'), 'utf8');

    const tocItems = [...layoutSrc.matchAll(/\{\s*id:\s*'([^']+)',\s*name:\s*'([^']+)'\s*\}/g)].map((m) => [m[1], m[2]]);
    const tocSections = [...indexSrc.matchAll(/\{\s*scene:\s*'[^']+',\s*id:\s*'([^']+)',\s*name:\s*'([^']+)'/g)].map((m) => [m[1], m[2]]);
    assert.deepEqual(tocItems, tocSections, 'Layout.astro の tocItems と index.astro の tocSections が食い違っています');

    const headings = [
      ...(indexSrc + '\n' + mutualSrc).matchAll(
        /<(?:section|div)\s+id="([^"]+)"[^>]*>\s*<div class="section-title[^"]*">\s*<span>\d+<\/span>\s*<div>\s*<p>([^<]+)<\/p>/g,
      ),
    ].map((m) => [m[1], m[2]]);
    assert.deepEqual(headings, tocItems.filter(([id]) => id !== 'top'), 'セクション見出しの英語と目次の英語が食い違っています');
  });
});

describe('HTML / RSS 読み取り処理のテスト', () => {
  it('mutualLinks: タイトル・説明文・アイコン URL（相対→絶対・実体参照）を取り出せる', () => {
    const html = `
      <!doctype html>
      <html>
        <head>
          <title>テスト &amp; サイト &#33;</title>
          <meta name="description" content="日々の開発メモ &quot;Astro&quot;">
          <meta property="og:image" content="/images/ogp.png">
        </head>
        <body>
          <img class="avatar site-logo" src="./assets/icon.webp" alt="">
        </body>
      </html>
    `;
    assert.equal(siteNameOf(html), 'テスト & サイト !');
    assert.equal(descriptionOf(html), '日々の開発メモ "Astro"');
    assert.equal(iconUrlOf(html, { meta: 'og:image' }, 'https://example.com/sub/page'), 'https://example.com/images/ogp.png');
    assert.equal(iconUrlOf(html, { img: 'site-logo' }, 'https://example.com/sub/page'), 'https://example.com/sub/assets/icon.webp');
    assert.equal(iconUrlOf(html, { img: 'missing' }, 'https://example.com/'), '');
  });

  it('articles: はてなブログ RSS からタイトル・日本時間日付・アイキャッチ画像を取り出せる', async () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0">
        <channel>
          <item>
            <title><![CDATA[青春18きっぷ旅行記 & メモ]]></title>
            <link>https://yonu.hatenablog.jp/entry/2026/03/12/000000</link>
            <pubDate>Wed, 11 Mar 2026 16:30:00 +0000</pubDate>
            <enclosure url="https://cdn-ak.f.st-hatena.com/images/fotolife/y/yonu/sample.png" length="12345" type="image/png" />
          </item>
        </channel>
      </rss>`;
    const items = await fetchHatena(xml);
    assert.equal(items.length, 1);
    assert.deepEqual(items[0], {
      platform: 'はてなブログ',
      title: '青春18きっぷ旅行記 & メモ',
      url: 'https://yonu.hatenablog.jp/entry/2026/03/12/000000',
      date: '2026.03.12',
      thumbnail: 'https://cdn-ak.f.st-hatena.com/images/fotolife/y/yonu/sample.png',
    });
  });
});
