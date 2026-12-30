import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { catImages, catSvg } from '../scripts/cat-images.mjs';
import { travelOgData, travelOgImage, travelOgStamp } from '../scripts/travel-og.mjs';
import { fallbackArticles } from '../src/data/articles.js';
import { catColors, catFrames } from '../src/data/cat.js';
import { history, historyTypes } from '../src/data/history.js';
import { mutualLinks } from '../src/data/mutualLinks.js';
import { profile } from '../src/data/profile.js';
import { techIcons } from '../src/data/techIcons.js';
import { projects } from '../src/data/projects.js';
import { regionLevels, regionNotes, trips } from '../src/data/travel.js';
import { MAP_GRID, PHONE_KOREA_SHIFT, regionById, regions } from '../src/data/travelMap.js';
import { articleTitles } from '../src/i18n/articles.js';
import { content } from '../src/i18n/content.js';
import { historyTexts } from '../src/i18n/history.js';
import { format, splitCaption, splitJapaneseNames, translationEntries, useLanguage } from '../src/i18n/index.js';
import { languages } from '../src/i18n/languages.js';
import { ui } from '../src/i18n/ui.js';
import { fetchHatena, fetchNote, fetchQiita } from '../src/lib/articles.js';
import { collectLanguageUrls, summarizeLanguages } from '../src/lib/githubLanguages.js';
import { chineseCharacters, getChineseFont } from '../src/lib/chineseFont.js';
import { getKoreanFont, koreanCharacters } from '../src/lib/koreanFont.js';
import { unifontBaseCharacters } from '../src/lib/unifontBase.js';
import { buildSiteFont, charactersIn, siteFontHead, unicodeRange } from '../src/lib/siteFont.js';
import { descriptionOf, iconUrlOf, mergeSiteInfo, siteNameOf } from '../src/lib/mutualLinks.js';
import { isNewYearPeriod } from '../src/lib/newYear.js';
import { decodePng, encodePng, toPaths, toScanlines, toSvg } from '../src/lib/pixelArt.js';
import { flipFrame, languageSwitchPage } from '../src/lib/textFlip.js';
import {
  buildTravelSummary,
  CELL,
  GAP,
  MAP_HEIGHT,
  MAP_WIDTH,
  mapName,
  NAME_SIZE,
  nameLength,
  PHONE_NAME_SIZE,
  tileRect,
  viewBoxFor,
} from '../src/lib/travel.js';
import { isKiriban } from '../src/lib/kiriban.js';
import { OPENED_ON, openDay } from '../src/lib/openDays.js';
import { appendCliLog, completeStackCommand, MAX_LOG_LINES, MAX_OUTPUT_LINES, runStackCommand } from '../src/lib/stackCli.js';
import { buildSlFrames } from '../src/lib/slTrain.js';
import { walkingCatSize } from '../src/lib/walkingCat.js';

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
      if (item.trip) assert.ok(trips.some((trip) => trip.id === item.trip), `${item.date}: 足跡マップに旅「${item.trip}」がありません（src/data/travel.js の id）`);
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
    // 連絡先と切符のアイコンは本人のアカウントだけ（どれも sameAs にある。サーバーの招待リンクなどは置かない）
    const hero = readFileSync(join(root, 'src/components/Hero.astro'), 'utf8');
    const ticketLinks = [...(hero.match(/<nav class="ticket-socials"[\s\S]*?<\/nav>/)?.[0] ?? '').matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(ticketLinks.length > 0, '切符のアイコンが見つかりません');
    for (const href of [...profile.contacts.flatMap((contact) => contact.href ?? []), ...ticketLinks]) {
      assert.ok(profile.sameAs.includes(href), `${href} が profile.js の sameAs にありません`);
    }
    for (const article of fallbackArticles) {
      assert.ok(article.platform && article.title && /^https:\/\//.test(article.url));
    }
    // 全ページに HSTS を付けている（サブドメインは含めない）
    const headers = readFileSync(join(root, 'public/_headers'), 'utf8').replace(/\r\n/g, '\n');
    assert.match(headers, /^\/\*\n(?:  .+\n)*  Strict-Transport-Security: max-age=31536000\n/m, 'public/_headers の /* に HSTS がありません');
    assert.ok(!/includeSubDomains|preload/.test(headers.replace(/^#.*$/gm, '')), 'HSTS にサブドメインや事前登録を含めるときは、サブドメインがすべて https か確かめてください');

    for (const asset of ['og.png', 'og-travel.png', 'favicon.svg', 'favicon.png', 'favicon-192.png', 'apple-touch-icon.png']) {
      const p = join(root, 'public', asset);
      assert.ok(existsSync(p) && statSync(p).size > 0, `public/${asset} が存在しません`);
    }
  });

  it('技術スタック: アイコンは 16×16 で、使う文字は決まったものだけ。同じ技術を 2 回書いていない', () => {
    for (const [name, rows] of Object.entries(techIcons)) {
      assert.equal(rows.length, 16, `techIcons.js の ${name} が 16 行ではありません`);
      for (const row of rows) assert.match(row, /^[#+.]{16}$/, `techIcons.js の ${name} に、16 文字でない行か、使えない文字があります: ${row}`);
    }
    for (const { cat, icon } of profile.tech) assert.ok(techIcons[icon], `${cat} の icon「${icon}」が techIcons.js にありません`);
    const items = profile.tech.flatMap((group) => group.items);
    assert.deepEqual(items.filter((item, i) => items.indexOf(item) !== i), [], 'profile.js の tech に、2 回以上出てくる技術があります');
  });

  it('セクション見出しの英語表記と左右ナビ（tocItems / tocSections）が一致している', () => {
    const layoutSrc = readFileSync(join(root, 'src/layouts/Layout.astro'), 'utf8');
    const indexSrc = readFileSync(join(root, 'src/components/HomePage.astro'), 'utf8');
    const mutualSrc = readFileSync(join(root, 'src/components/MutualLinks.astro'), 'utf8');

    const tocItems = [...layoutSrc.matchAll(/\{\s*id:\s*'([^']+)',\s*name:\s*'([^']+)'\s*\}/g)].map((m) => [m[1], m[2]]);
    const tocSections = [...indexSrc.matchAll(/\{\s*id:\s*'([^']+)',\s*name:\s*'([^']+)'\s*\}/g)].map((m) => [m[1], m[2]]);
    assert.deepEqual(tocItems, tocSections, 'Layout.astro の tocItems と HomePage.astro の tocSections が食い違っています');

    const headings = [
      ...(indexSrc + '\n' + mutualSrc).matchAll(
        /<(?:section|div)\s+id="([^"]+)"[^>]*>\s*<div class="section-title[^"]*">\s*<span>\d+<\/span>\s*<div>\s*<p>([^<]+)<\/p>/g,
      ),
    ].map((m) => [m[1], m[2]]);
    assert.deepEqual(headings, tocItems.filter(([id]) => id !== 'top'), 'セクション見出しの英語と目次の英語が食い違っています');
  });
});

describe('翻訳（src/i18n）のチェック', () => {
  // かな・カナ・漢字と、日本語の文で使う全角の記号
  const hasJapanese = (text) => /[ぁ-んァ-ヶ一-龠（）「」『』、。・＆]/.test(text);
  // content.js で翻訳する日本語（年表の本文と記事の題名は、下の別のテストで調べる。相互リンクの紹介文は翻訳しない）
  const sourceTexts = [
    profile.bio,
    ...profile.personal.flatMap((item) => [item.label, item.value]),
    ...profile.certifications,
    ...profile.contacts.map((item) => item.note),
    ...projects.flatMap((p) => [p.title, p.summary, p.description, p.imageAlt, ...Object.values(p.stack)]),
    ...Object.values(historyTypes),
  ].filter((text) => text && hasJapanese(text));

  it('ui.js: どの言語にも同じ項目があり、{n} などの置き換えも同じ', () => {
    const placeholders = (text) => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const { code } of languages) {
      assert.deepEqual(Object.keys(ui[code]), Object.keys(ui.ja), `ui.js の ${code} と ja で、項目か並び順が違います`);
      for (const [key, text] of Object.entries(ui[code])) {
        if (key !== 'japaneseOnly') assert.ok(text.trim(), `ui.js の ${code}.${key} が空です`);
        assert.deepEqual(placeholders(text), placeholders(ui.ja[key]), `ui.js の ${code}.${key} の {…} が ja と違います`);
      }
    }
  });

  it('content.js: 翻訳し忘れ・使われていない翻訳・重複・空欄がない', () => {
    const keys = content.map((entry) => entry.ja);
    assert.equal(new Set(keys).size, keys.length, 'content.js に同じ日本語が 2 回以上あります');
    const missing = [...new Set(sourceTexts)].filter((text) => !keys.includes(text));
    assert.deepEqual(missing, [], 'content.js に翻訳がない日本語があります（日本語を変えたときは ja も直してください）');
    const unused = keys.filter((text) => !sourceTexts.includes(text));
    assert.deepEqual(unused, [], 'content.js に、今の日本語と一致しない（使われていない）翻訳があります');
  });

  it('history.js: すべての記録に翻訳があり、使われていない翻訳がなく、並び順も同じ', () => {
    assert.deepEqual(
      historyTexts.map((entry) => entry.ja),
      [...new Set(history.map((item) => item.text))],
      'src/i18n/history.js の ja が、src/data/history.js の text と違います（足し忘れ・直し忘れ・並び順を確認してください）',
    );
  });

  it('articles.js: 予備の記事の題名に翻訳がある', () => {
    const titles = articleTitles.map((entry) => entry.ja);
    assert.deepEqual(fallbackArticles.map((article) => article.title).filter((title) => !titles.includes(title)), []);
  });

  it('すべての翻訳: 同じ日本語が重複せず、空欄がない', () => {
    const keys = translationEntries.map((entry) => entry.ja);
    assert.deepEqual(keys.filter((key, i) => keys.indexOf(key) !== i), [], '同じ日本語の翻訳が 2 つ以上あります');
    for (const entry of translationEntries) {
      assert.ok(entry.en?.trim() && entry.ko?.trim() && entry.zh?.trim(), `空の翻訳があります: ${entry.ja}`);
    }
  });

  it('英語版・韓国語版・中国語版の年表 [[ ]] は閉じ忘れがなく、元の日本語と一致する', () => {
    for (const code of ['en', 'ko', 'zh']) {
      const texts = [...Object.values(ui[code]), ...[...content, ...articleTitles].map((entry) => entry[code])];
      assert.deepEqual(
        texts.filter((text) => (code !== 'zh' && hasJapanese(text)) || text.includes('[[')),
        [],
        `${code} の文言に、意図しない日本語か [[ が混ざっています`,
      );
      for (const entry of historyTexts) {
        const parts = splitJapaneseNames(entry[code]);
        const translated = parts.filter((part) => !part.japanese).map((part) => part.text).join('');
        if (code !== 'zh') {
          assert.ok(!hasJapanese(translated), `${code}: 日本語の名前は [[ ]] で囲んでください: ${entry[code]}`);
        }
        assert.ok(!translated.includes('[[') && !translated.includes(']]'), `${code}: [[ と ]] がそろっていません: ${entry[code]}`);
        for (const { text } of parts.filter((part) => part.japanese)) {
          assert.ok(entry.ja.includes(text), `${code}: [[${text}]] が、元の日本語の名前と違います: ${entry.ja}`);
        }
      }
    }
  });

  it('splitJapaneseNames: 日本語の名前とそれ以外に分け、[[ ]] を取り除く', () => {
    assert.deepEqual(splitJapaneseNames('A ([[名前]])'), [
      { text: 'A (', japanese: false },
      { text: '名前', japanese: true },
      { text: ')', japanese: false },
    ]);
    assert.deepEqual(splitJapaneseNames('[New] だけの文'), [{ text: '[New] だけの文', japanese: false }]);
  });

  it('useLanguage / format: 翻訳・予備の日本語・置き換えが働く', () => {
    assert.equal(useLanguage('en').tr('名前'), 'Name');
    assert.equal(useLanguage('ko').tr('まだ訳していない文'), 'まだ訳していない文');
    assert.equal(useLanguage('ja').tr('名前'), '名前');
    assert.equal(useLanguage('en').langOf('名前'), undefined);
    assert.equal(useLanguage('en').langOf('まだ訳していない文'), 'ja');
    assert.equal(useLanguage('ja').langOf('まだ訳していない文'), undefined);
    assert.equal(format('{title} の {n} 件目・{unknown}', { title: 'A', n: 2 }), 'A の 2 件目・{unknown}');
  });

  it('textFlip: 言語切替の判定と、一文字ずつ切り替わる途中文字列を作れる', () => {
    // トップページ（言語を除いたパスは ''）
    assert.equal(languageSwitchPage('/', '/en/'), '');
    assert.equal(languageSwitchPage('/en', '/ko/'), '');
    assert.equal(languageSwitchPage('/', '/'), null);
    assert.equal(languageSwitchPage('/404.html', '/'), null);
    // 足跡マップ
    assert.equal(languageSwitchPage('/travel/', '/en/travel/'), 'travel/');
    assert.equal(languageSwitchPage('/ko/travel', '/travel/'), 'travel/');
    assert.equal(languageSwitchPage('/travel/', '/travel/'), null);
    // 別のページへの移動や、文字替えの対象がないページでは動かさない
    assert.equal(languageSwitchPage('/travel/', '/en/'), null);
    assert.equal(languageSwitchPage('/', '/ko/travel/'), null);
    assert.equal(languageSwitchPage('/en/404/', '/ko/404/'), null);

    const oldChars = [...'自分について'];
    const newChars = [...'About Me'];
    assert.equal(flipFrame(oldChars, newChars, 0), '自分について');
    assert.equal(flipFrame(oldChars, newChars, 1), 'About Me');
    const mid = flipFrame(oldChars, newChars, 0.5, 0);
    assert.ok(mid.startsWith('Abou'), `途中フレームの先頭が新テキストになっていません: ${mid}`);
    assert.ok(mid.endsWith('て'), `途中フレームの末尾が旧テキストを残していません: ${mid}`);
    // 空白文字の位置はフリップ記号に置き換えない
    assert.equal(flipFrame([...'あいうえおか'], [...'A B'], 1 / 6, 0)[1], ' ');
  });

  it('切符の肩書き: | の位置でだけ折り返せる', () => {
    assert.deepEqual(splitCaption('旅好きな|学生エンジニア'), ['旅好きな', '学生エンジニア']);
    assert.deepEqual(splitCaption('Student engineer |who loves travel'), ['Student\u00a0engineer ', 'who\u00a0loves\u00a0travel']);
  });

  it('各言語の 404 ページ（src/pages）があり、その言語を指定している', () => {
    for (const { code, path } of languages) {
      const source = readFileSync(join(root, 'src/pages', path, '404.astro'), 'utf8');
      assert.ok(source.includes(`<NotFoundPage lang="${code}" />`), `src/pages${path}404.astro の lang が ${code} ではありません`);
    }
  });

  it('各言語のトップページ（src/pages）があり、その言語を指定している', () => {
    for (const { code, path } of languages) {
      const source = readFileSync(join(root, 'src/pages', path, 'index.astro'), 'utf8');
      assert.match(source, new RegExp(`<HomePage lang="${code}" />`), `src/pages${path}index.astro の lang が ${code} ではありません`);
    }
  });

  it('各言語の足跡マップ（src/pages/*/travel.astro）があり、その言語を指定している', () => {
    for (const { code, path } of languages) {
      const source = readFileSync(join(root, 'src/pages', path, 'travel.astro'), 'utf8');
      assert.match(source, new RegExp(`<TravelPage lang="${code}" />`), `src/pages${path}travel.astro の lang が ${code} ではありません`);
    }
  });

  it('足跡マップ: 地名が、PC でもスマホでもマスからはみ出さない', () => {
    assert.deepEqual(mapName('広島', 36), { lines: ['広島'], long: false });
    assert.deepEqual(mapName('神奈川', 36), { lines: ['神奈川'], long: true });
    assert.deepEqual(mapName('히로시마', 36), { lines: ['히로', '시마'], long: false });
    assert.deepEqual(mapName('北海道', 76), { lines: ['北海道'], long: false });
    for (const region of regions) {
      const { width } = tileRect(region);
      for (const { code } of languages) {
        const { lines, long } = mapName(region.short[code], width);
        assert.equal(lines.join(''), region.short[code]);
        for (const line of lines) {
          const size = long ? NAME_SIZE : PHONE_NAME_SIZE;
          assert.ok(nameLength(line) * size <= width, `${region.id}: ${code} の地名「${region.short[code]}」がマスからはみ出します`);
        }
      }
    }
  });

  it('足跡マップ: スマホの「日韓」で左上に移した韓国が、日本のマスと重ならず、表示範囲に入る', () => {
    const [left, top, width, height] = viewBoxFor('jp').split(' ').map(Number);
    // スマホの「日韓」は、左端だけを枠の外に出して、日本と同じ範囲を表示する
    assert.deepEqual([top, left + width, height], [0, MAP_WIDTH, MAP_HEIGHT], 'MAP_VIEWS.jp は、地図の上端・右端・下端までにしてください');
    const japan = regions.filter((r) => r.country === 'jp').map((r) => ({ id: r.id, ...tileRect(r) }));
    for (const region of regions.filter((r) => r.country === 'kr')) {
      const rect = tileRect(region);
      const x = rect.x + PHONE_KOREA_SHIFT.x * CELL;
      const y = rect.y + PHONE_KOREA_SHIFT.y * CELL;
      assert.ok(x >= left && y >= top && x + rect.width <= left + width && y + rect.height <= top + height, `${region.id}: 表示範囲からはみ出しています`);
      for (const tile of japan) {
        const apart = x + rect.width + GAP <= tile.x || tile.x + tile.width + GAP <= x || y + rect.height + GAP <= tile.y || tile.y + tile.height + GAP <= y;
        assert.ok(apart, `${region.id} と ${tile.id} が重なっています（PHONE_KOREA_SHIFT）`);
      }
    }
  });

  it('足跡マップ: 日韓 64 エリアの座標が重複せず、旅の記録の地域 ID と 3 言語の文言がそろっている', () => {
    assert.equal(regions.filter((r) => r.country === 'jp').length, 47, '日本の都道府県は 47 件にしてください');
    assert.equal(regions.filter((r) => r.country === 'kr').length, 17, '韓国の広域自治体は 17 件にしてください');

    const cells = new Set();
    for (const r of regions) {
      for (const code of ['ja', 'en', 'ko']) {
        assert.ok(r.short[code]?.trim() && r.name[code]?.trim(), `${r.id}: ${code} の名前が空です`);
      }
      for (let dy = 0; dy < (r.h ?? 1); dy++) {
        for (let dx = 0; dx < (r.w ?? 1); dx++) {
          const cx = r.x + dx;
          const cy = r.y + dy;
          assert.ok(cx >= 0 && cx < MAP_GRID.cols && cy >= 0 && cy < MAP_GRID.rows, `${r.id}: 座標がグリッド外です`);
          const key = `${cx},${cy}`;
          assert.ok(!cells.has(key), `座標 ${key} が重複しています（${r.id}）`);
          cells.add(key);
        }
      }
    }

    for (const [regionId, level] of Object.entries(regionLevels)) {
      assert.ok(regionById.has(regionId), `travel.js: 不明な地域 ID (${regionId})`);
      assert.ok(Number.isInteger(level) && level >= 0 && level <= 5, `travel.js: ${regionId} のレベルは 0〜5 の整数にしてください`);
    }

    for (const entry of regionNotes) {
      assert.ok(regionById.has(entry.region), `travel.js: 不明な地域 ID (${entry.region})`);
      for (const code of ['ja', 'en', 'ko']) {
        assert.ok(entry.city[code]?.trim() && entry.note[code]?.trim(), `${entry.region}: ${code} の文言が空です`);
      }
    }

    const tripIds = new Set();
    for (const trip of trips) {
      assert.ok(trip.id && !tripIds.has(trip.id), `travel.js: trip id が重複しています (${trip.id})`);
      tripIds.add(trip.id);
      assert.ok(trip.stops.length >= 2, `${trip.id}: stops は 2 箇所以上にしてください`);
      for (const code of ['ja', 'en', 'ko']) {
        assert.ok(trip.title[code]?.trim() && trip.summary[code]?.trim(), `${trip.id}: ${code} のタイトル・概要が空です`);
      }
      for (const stop of trip.stops) {
        assert.ok(regionById.has(stop.region), `${trip.id}: 不明な地域 ID (${stop.region})`);
        for (const code of ['ja', 'en', 'ko']) {
          assert.ok(stop.name[code]?.trim(), `${trip.id}/${stop.region}: ${code} の都市名が空です`);
        }
      }
      for (const { date, stations } of trip.transfers ?? []) {
        assert.match(date, /^\d{2}\.\d{2}$/, `${trip.id}: 乗換駅の日付は 03.07 のように書いてください（${date}）`);
        for (const station of stations) {
          assert.ok(regionById.has(station.region), `${trip.id}/${station.name.ja}: 不明な地域 ID (${station.region})`);
          for (const code of ['ja', 'en', 'ko']) {
            assert.ok(station.name[code]?.trim(), `${trip.id}/${station.name.ja}: ${code} の駅名が空です`);
          }
        }
      }
      if (trip.transfers) {
        const passed = new Set(trip.transfers.flatMap((day) => day.stations.map((station) => station.region)));
        for (const stop of trip.stops) {
          assert.ok(passed.has(stop.region), `${trip.id}: ${stop.name.ja}（${stop.region}）に乗換駅がなく、地図の線が通りません`);
        }
      }
    }

    const { stats, regionStates, tripRoutes } = buildTravelSummary();
    for (const { trip, pins, walk } of tripRoutes) {
      assert.ok(walk.length >= 2 && walk.every((point, i) => i === 0 || point.join() !== walk[i - 1].join()), `${trip.id}: 猫が通る道に、動かない区間があります`);
      for (const stop of trip.stops) {
        const related = regionStates.find(({ region }) => region.id === stop.region).relatedTrips.find((entry) => entry.trip === trip);
        assert.ok(related?.stops.includes(stop), `${trip.id}: ${stop.name.ja} が ${stop.region} の詳細に出ません`);
      }
      for (const { label, width, x, tile } of pins) {
        const inside = x - width / 2 >= tile.x - GAP && x + width / 2 <= tile.x + tile.width + GAP;
        assert.ok(inside, `${trip.id}: 番号 ${label} のピンが、となりのマスにはみ出しています`);
      }
      pins.forEach((a, i) => pins.slice(i + 1).forEach((b) => {
        const apart = Math.abs(a.x - b.x) >= (a.width + b.width) / 2 || Math.abs(a.y - b.y) >= 14;
        assert.ok(apart, `${trip.id}: 番号 ${a.label} と ${b.label} のピンが重なっています`);
      }));
    }
    assert.equal(stats.japanScore, 104, '日本の経県値合計が 104 点と一致しません');
    assert.ok(stats.japanVisited > 0 && stats.koreaVisited > 0 && stats.tripCount === trips.length);
  });

  it('足跡マップと各言語の共有画像がそろっており、足跡マップは今の訪問レベルと数字で作られている', () => {
    for (const file of [
      'public/og.png',
      'public/og-en.png',
      'public/og-ko.png',
      'public/og-zh.png',
      travelOgImage,
      'public/og-travel-en.png',
      'public/og-travel-ko.png',
      'public/og-travel-zh.png',
    ]) {
      assert.ok(existsSync(join(root, file)), `${file} がありません（npm run og）`);
    }
    const stamp = JSON.parse(readFileSync(join(root, travelOgStamp), 'utf8'));
    assert.deepEqual(stamp, travelOgData(), '足跡マップの共有画像が古くなっています。`npm run og -- travel` で作り直して、public/og-travel*.png と scripts/og/og-travel.json をコミットしてください');
  });

  it('llms.txt: プロフィール・作品・各言語ページの案内を text/plain で返す', async () => {
    const { GET } = await import('../src/pages/llms.txt.js');
    const res = await GET({ site: new URL('https://yonu.work') });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /^text\/plain/);
    const text = await res.text();
    assert.ok(text.startsWith('# yonu.work\n'));
    assert.ok(text.includes('## Tech Stack') && text.includes('## Projects'));
    assert.ok(text.includes('https://yonu.work/en/') && text.includes('https://yonu.work/zh/'));
    assert.ok(!text.includes('生年月日'), '生年月日は llms.txt に出さない');
  });

  it('lite: トップ・これまでの記録・書いたもの・足跡マップが外部CSS・外部JSなしの軽量HTMLで生成される', async () => {
    const { GET: getLite } = await import('../src/pages/lite/index.html.js');
    const { GET: getHistory } = await import('../src/pages/lite/history/index.html.js');
    const { GET: getLiteArticles } = await import('../src/pages/lite/articles/index.html.js');
    const { GET: getLiteTravel } = await import('../src/pages/lite/travel/index.html.js');
    const liteHtml = await getLite().text();
    const historyHtml = await getHistory().text();
    const articlesHtml = await (await getLiteArticles()).text();
    const travelHtml = await getLiteTravel().text();
    for (const html of [liteHtml, historyHtml, articlesHtml, travelHtml]) {
      assert.ok(!html.includes('<script src='), 'lite に外部JSを入れない');
      assert.ok(!html.includes('rel="stylesheet"'), 'lite に外部CSSを入れない');
      assert.ok(html.includes('/api/visits'), 'lite にアクセスカウンター連動を入れる');
      assert.ok(html.includes('/api/claps'), 'lite に拍手ボタン連動を入れる');
    }
    const { onRequestGet: getClaps, onRequestPost: postClaps } = await import('../functions/api/claps.js');
    const mockDb = {
      value: 5,
      prepare(sql) {
        return {
          first: async () => (sql.includes('INSERT') ? { value: ++this.value } : { value: this.value }),
        };
      },
    };
    const rGet = await getClaps({ env: { DB: mockDb } });
    assert.deepEqual(await rGet.json(), { count: 5 });
    const rPostBad = await postClaps({ request: new Request('https://yonu.work/api/claps', { method: 'POST', headers: { Origin: 'https://evil.example' } }), env: { DB: mockDb } });
    assert.equal(rPostBad.status, 403);
    const rPostOk = await postClaps({ request: new Request('https://yonu.work/api/claps', { method: 'POST', headers: { Origin: 'https://yonu.work' } }), env: { DB: mockDb } });
    assert.deepEqual(await rPostOk.json(), { count: 6 });
    assert.ok(liteHtml.includes('/lite/history/') && liteHtml.includes('/lite/articles/') && liteHtml.includes('/lite/travel/'));
    assert.ok(historyHtml.includes(`全${history.length}件`));
    assert.ok(articlesHtml.includes('書いたもの'));
    assert.ok(travelHtml.includes('足跡マップ') && travelHtml.includes('<svg'));
    assert.ok(travelHtml.includes('https://uub.jp/kkn/'), 'lite 足跡マップに経県値の出典表記が必要');
  });

  it('サイトのフォント: ページで使う文字を集めて、その文字だけのファイルを作る', async () => {
    // HTML の &#x2192; や JS の \u3042 も、元の文字として数える
    const points = charactersIn('<p title="&quot;">旅&#x2192;&amp;</p> "\\u3042"');
    for (const char of ['旅', '→', '&', '"', 'あ']) assert.ok(points.has(char.codePointAt(0)), `「${char}」を集めていません`);
    assert.equal(unicodeRange([0x20, 0x21, 0x22, 0x3042, 0x2192]), 'U+20-22,U+2192,U+3042');

    const faces = await buildSiteFont(charactersIn('旅→あ'));
    // 日本語のファイルと、そこにない「→」だけのファイル。どちらもフォントの形式（woff2）
    assert.ok(faces.length >= 2 && faces.every(({ data }) => data.subarray(0, 4).toString('latin1') === 'wOF2'));
    assert.equal(faces[0].unicodeRange, null);
    assert.ok(faces.slice(1).some(({ unicodeRange: range }) => range.split(',').includes('U+2192')), '「→」を受け持つファイルがありません');
    assert.ok(faces[0].data.length < 20 * 1024, `文字を絞れていません（${faces[0].data.length} バイト）`);
    const head = siteFontHead(faces);
    assert.ok(head.startsWith(`<link rel="preload" href="/fonts/${faces[0].fileName}"`) && head.includes('font-family:"DotGothic16"'));
  });

  it('韓国語フォント: 韓国語の文言に必要な文字だけに絞られている', async () => {
    const { data, fileName } = await getKoreanFont();
    assert.ok(koreanCharacters().length > 100);
    assert.match(fileName, /^galmuri14-ko\.[0-9a-f]{10}\.woff2$/);
    assert.equal(Buffer.from(data).subarray(0, 4).toString('latin1'), 'wOF2');
    assert.ok(data.length < 60 * 1024, `フォントが大きすぎます（${Math.round(data.length / 1024)}KB）。文字を絞れていない可能性があります`);
  });

  it('中国語フォント: 中国語の文言の字がすべて Unifont に入っていて、必要な文字だけに絞られている', async () => {
    const base = new Set(unifontBaseCharacters());
    const missing = [...chineseCharacters()].filter((char) => !base.has(char));
    assert.deepEqual(missing, [], `Unifont に入っていない字があります: ${missing.join('')}（src/lib/unifontBase.js の EXTRA に足して、scripts/unifont-zh.mjs で作り直す）`);
    const { data, fileName } = await getChineseFont();
    assert.ok(chineseCharacters().length > 100);
    assert.match(fileName, /^unifont-zh\.[0-9a-f]{10}\.woff2$/);
    assert.equal(Buffer.from(data).subarray(0, 4).toString('latin1'), 'wOF2');
    assert.ok(data.length < 60 * 1024, `フォントが大きすぎます（${Math.round(data.length / 1024)}KB）。文字を絞れていない可能性があります`);
  });
});

describe('キリ番のチェック', () => {
  it('isKiriban: 100 以上の、100 の倍数・ゾロ目・連番だけがキリ番', () => {
    for (const n of [100, 111, 123, 200, 222, 234, 345, 777, 1000, 1111, 1234, 1500, 3456, 12345]) assert.ok(isKiriban(n), `${n} はキリ番のはずです`);
    for (const n of [0, 1, 11, 12, 99, 101, 124, 129, 210, 321, 1001, 1235, 2468, -100, 1.5, NaN]) assert.ok(!isKiriban(n), `${n} はキリ番ではないはずです`);
  });
});

describe('GitHub 使用言語集計のチェック', () => {
  it('個人公開リポジトリに projects.js の外部公開リポジトリを重複なく足し、CSS/HTML を除いて集計できる', () => {
    const ownerRepos = [
      { full_name: 'yonu33/tecupid', fork: false, archived: false, languages_url: 'https://api.github.com/repos/yonu33/tecupid/languages' },
      { full_name: 'yonu33/forked', fork: true, archived: false, languages_url: 'https://api.github.com/repos/yonu33/forked/languages' },
    ];
    const sampleProjects = [
      { github: 'https://github.com/yonu33/tecupid' },
      { github: 'https://github.com/jphacks/sd_2604' },
      { github: '非公開' },
    ];
    assert.deepEqual(collectLanguageUrls(ownerRepos, sampleProjects), [
      'https://api.github.com/repos/yonu33/tecupid/languages',
      'https://api.github.com/repos/jphacks/sd_2604/languages',
    ]);
    assert.deepEqual(
      summarizeLanguages([{ TypeScript: 600, CSS: 500 }, { JavaScript: 400, HTML: 200 }]),
      [
        { name: 'TypeScript', percent: 60 },
        { name: 'JavaScript', percent: 40 },
      ],
    );
  });
});

describe('~/stack コマンドラインのチェック', () => {
  const sampleCtx = {
    groups: [
      ...profile.tech.map((g) => ({ dir: g.dir, items: g.items })),
      { dir: 'certifications/', items: profile.certifications },
    ],
    travelHref: '/travel/',
    messages: ui.ja,
    isDark: false,
    nowMs: Date.parse('2026-12-25T03:00:00+09:00'),
  };

  it('各コマンドの 1 回の出力が 3 行以内に収まり、履歴も上限行数でスクロール保持される', () => {
    assert.equal(MAX_OUTPUT_LINES, 3);
    assert.ok(MAX_LOG_LINES >= 20);
    let log = [];
    for (const cmd of ['help', 'ls', 'ls -a', 'ls languages', 'cat', 'sudo cat', 'cat .gift', 'cat Astro', 'tree -d', 'tree', 'whoami', 'pwd', 'date', 'theme', 'travel', 'sl', 'sl -aF', 'unknown']) {
      const res = runStackCommand(cmd, sampleCtx);
      assert.ok(res.lines.length <= MAX_OUTPUT_LINES, `「${cmd}」の出力が ${res.lines.length} 行あり、1 画面枠からはみ出します`);
      log = appendCliLog(log, cmd, res.lines);
      assert.ok(log.length <= MAX_LOG_LINES, `ログが ${MAX_LOG_LINES} 行を超えています（${log.length} 行）`);
    }
    assert.equal(runStackCommand('whoami', sampleCtx).lines[0]?.text, 'yonu');
    assert.deepEqual(runStackCommand('cat', sampleCtx), { action: 'cat', lines: [] });
    assert.deepEqual(runStackCommand('sudo cat', sampleCtx), { action: 'cat-rampage', lines: [] });
    assert.equal(runStackCommand('nya', sampleCtx).action, undefined);
    assert.equal(runStackCommand('clear', sampleCtx).action, 'clear');
  });

  it('ls -a / ls --all / la / cat .gift で隠しギフトが見つかり、Tab 補完が働く', () => {
    const lineText = (lines) => lines.map((l) => l.text).join(' ');
    const lsNormal = lineText(runStackCommand('ls', sampleCtx).lines);
    assert.ok(!lsNormal.includes('.gift'), '通常の ls には .gift を出さない');
    for (const hiddenCmd of ['ls -a', 'ls -la', 'ls -1a', 'ls --all', 'ls --almost-all', 'ls -A', 'la', 'll', 'ls －a', 'tree -a']) {
      const out = runStackCommand(hiddenCmd, sampleCtx).lines;
      assert.ok(lineText(out).includes('.gift'), `${hiddenCmd} で .gift が出る`);
      assert.equal(out[0]?.link, undefined, `${hiddenCmd} では .gift をハイライト（リンク化）しない`);
    }
    assert.equal(runStackCommand('cat .gift', sampleCtx).lines[0]?.link?.href, 'https://gift.yonu.work');

    const dirs = sampleCtx.groups.map((g) => g.dir);
    assert.equal(completeStackCommand('wh', dirs), 'whoami ');
    assert.equal(completeStackCommand('omi', dirs), 'omikuji ');
    assert.equal(completeStackCommand('li', dirs), 'lite ');
    assert.equal(completeStackCommand('ls lang', dirs), 'ls languages/');
    assert.equal(completeStackCommand('cat .g', dirs), 'cat .gift');
    assert.equal(runStackCommand('lite', sampleCtx).lines[1]?.link?.href, '/lite/');

    for (const lang of ['ja', 'en', 'ko', 'zh']) {
      const res = runStackCommand('omikuji', { ...sampleCtx, lang, random: () => 0 });
      assert.equal(res.lines.length, 2, `omikuji (${lang}) は 2 行で返る`);
      assert.ok(res.lines.every((line) => line.text.trim().length > 0));
    }

    // sl コマンドのオプション判定と ASCII アートフレーム（半角 ASCII のみ・全コマ同じ行数）
    const slRes = runStackCommand('sl -aF', sampleCtx);
    assert.equal(slRes.action, 'sl');
    assert.deepEqual(slRes.slOptions, { accident: true, fly: true, mini: false });
    for (const opts of [{}, { accident: true }, { mini: true }, { accident: true, mini: true }]) {
      const frames = buildSlFrames(opts);
      assert.equal(frames.length, 6);
      const lineCount = frames[0].split('\n').length;
      for (const frame of frames) {
        assert.equal(frame.split('\n').length, lineCount, 'sl の各コマで行数がそろっていません');
        assert.match(frame, /^[\x20-\x7e\n]+$/, 'sl の AA に半角 ASCII 以外の文字が混ざっています');
      }
    }
  });
});

describe('開設からの日数のチェック', () => {
  it('openDay: 開設日が DAY-1 で、日本時間の 0 時に 1 増える', () => {
    assert.equal(OPENED_ON, '2025-10-31');
    assert.equal(openDay(Date.parse('2025-10-31T00:00:00+09:00')), 1);
    assert.equal(openDay(Date.parse('2025-10-31T23:59:59+09:00')), 1);
    assert.equal(openDay(Date.parse('2025-11-01T00:00:00+09:00')), 2);
    assert.equal(openDay(Date.parse('2026-10-31T12:00:00+09:00')), 366);
    assert.equal(openDay(Date.parse('2026-12-01T00:00:00+09:00')), 397);
  });

  it('isNewYearPeriod: 日本時間の 1/1〜1/3（三が日）だけ true を返す', () => {
    assert.equal(isNewYearPeriod(Date.parse('2026-12-31T23:59:59+09:00')), false);
    assert.equal(isNewYearPeriod(Date.parse('2027-01-01T00:00:00+09:00')), true);
    assert.equal(isNewYearPeriod(Date.parse('2027-01-03T23:59:59+09:00')), true);
    assert.equal(isNewYearPeriod(Date.parse('2027-01-04T00:00:00+09:00')), false);
  });
});

describe('猫のドット絵のチェック', () => {
  it('walkingCatSize: 足跡マップの猫が、マスと同じくらいの大きさで、どのドットも同じ大きさになる', () => {
    // マスが 32px 以上なら、パソコンではいつも 32px。細かさが 2〜4 の画面でも、ドットがそろうなら 32px
    for (const tile of [32, 33.1, 55.6]) for (const ratio of [1, 1.25, 1.75, 2, 2.5, 3, 4]) assert.equal(walkingCatSize(tile, ratio), 32);
    // 32px だとドットがそろわないスマホ（Pixel など）では、そろう大きさまで小さくする
    for (const tile of [32, 36.9, 55.6]) {
      for (const ratio of [2.25, 2.625, 2.75, 2.8125, 3.5]) {
        const size = walkingCatSize(tile, ratio);
        const dot = (size / 16) * ratio;
        assert.ok(size > 28 && size <= 32 && Math.abs(dot - Math.round(dot)) < 1e-9, `マス ${tile}px・画面 ${ratio} 倍: 猫が ${size}px、1 ドットが ${dot} ピクセルです`);
      }
    }
    // 幅 390px のスマホ（日本の地図のマスは約 20.6px）
    assert.equal(walkingCatSize(20.6, 2), 16);
    assert.ok(Math.abs(walkingCatSize(20.6, 3) - 64 / 3) < 1e-9);
    for (const ratio of [0.5, 1, 1.25, 1.5, 2, 2.625, 3, 3.5]) {
      for (let tile = 8; tile < 32; tile += 0.5) {
        const size = walkingCatSize(tile, ratio);
        const dot = (size / 16) * Math.max(1, ratio);
        assert.ok(dot >= 1 && Math.abs(dot - Math.round(dot)) < 1e-9, `マス ${tile}px・画面 ${ratio} 倍: 1 ドットが ${dot} ピクセルです`);
        assert.ok(size <= 32 && size >= 10, `マス ${tile}px・画面 ${ratio} 倍: 猫が ${size}px です`);
        // 1.15 倍を超えてよいのは、それより小さくすると 10px を下回るときだけ
        const smaller = size - 16 / Math.max(1, ratio);
        assert.ok(size <= tile * 1.15 + 1e-9 || smaller < 10, `マス ${tile}px・画面 ${ratio} 倍: 猫が ${size}px で大きすぎます`);
      }
    }
  });

  it('cat.js: どの顔も 16×16 で、色を決めた文字だけを使っている', () => {
    for (const [char, color] of Object.entries(catColors)) {
      assert.equal([...char].length, 1, `catColors の「${char}」は 1 文字にしてください`);
      assert.match(color, /^(transparent|#[0-9a-f]{6})$/, `catColors の「${char}」の色は #rrggbb か transparent にしてください`);
    }
    for (const [name, rows] of Object.entries(catFrames)) {
      assert.equal(rows.length, 16, `cat.js の ${name} が 16 行ではありません（${rows.length} 行）`);
      rows.forEach((row, y) => {
        assert.equal(row.length, 16, `cat.js の ${name} の ${y + 1} 行目が 16 文字ではありません（${row.length} 文字）`);
        const unknown = [...row].filter((char) => !(char in catColors));
        assert.deepEqual(unknown, [], `cat.js の ${name} の ${y + 1} 行目に、catColors にない文字があります`);
      });
    }
  });

  it('アイコン（SVG・PNG）と OGP 用の猫が、今の cat.js から作られている（違うときは npm run cat）', () => {
    const svg = readFileSync(join(root, catSvg), 'utf8');
    assert.equal(svg, toSvg(catFrames.normal, catColors), `${catSvg} が今の cat.js と違います。npm run cat で作り直してください`);
    for (const { file, size, dot } of catImages) {
      assert.ok(Number.isInteger(dot) && dot * 16 <= size, `${file}: 16 ドットが画像に収まりません`);
      const png = readFileSync(join(root, file));
      assert.equal(png.readUInt32BE(16), size, `${file} の大きさが違います。npm run cat で作り直してください`);
      const same = decodePng(png).equals(toScanlines(catFrames.normal, catColors, { size, dot }));
      assert.ok(same, `${file} が今の cat.js と違います。npm run cat で作り直してください`);
    }
  });

  it('pixelArt: 文字から SVG と PNG を作れる', () => {
    const colors = { '.': 'transparent', a: '#ff0000', b: '#0000ff' };
    assert.deepEqual(toPaths(['aa.', '.ba'], colors), [
      { color: '#ff0000', d: 'M0 0h2v1h-2zM2 1h1v1h-1z' },
      { color: '#0000ff', d: 'M1 1h1v1h-1z' },
    ]);
    assert.equal(
      toSvg(['aa.', '.ba'], colors),
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2" shape-rendering="crispEdges"><path fill="#ff0000" d="M0 0h2v1h-2zM2 1h1v1h-1z"/><path fill="#0000ff" d="M1 1h1v1h-1z"/></svg>',
    );
    // 2×2 ドットの絵を、1 ドット 1px で 4×4 の真ん中に置く
    const scanlines = toScanlines(['a.', '.b'], colors, { size: 4, dot: 1 });
    const pixel = (x, y) => scanlines.toString('hex', y * 17 + 1 + x * 4, y * 17 + 5 + x * 4);
    assert.deepEqual([pixel(0, 0), pixel(1, 1), pixel(2, 1), pixel(2, 2)], ['00000000', 'ff0000ff', '00000000', '0000ffff']);
    assert.ok(decodePng(encodePng(scanlines, 4)).equals(scanlines));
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

    // 取得できたサイト名を優先し、keepSiteName のサイトだけ mutualLinks.js の siteName を使う
    const fetched = { siteName: 'ページ名 | サイト名', description: '取得した紹介文', icon: '' };
    assert.equal(mergeSiteInfo({ siteName: '予備の名前' }, fetched).siteName, 'ページ名 | サイト名');
    assert.equal(mergeSiteInfo({ siteName: 'サイト名', keepSiteName: true }, fetched).siteName, 'サイト名');
    assert.equal(mergeSiteInfo({ siteName: '予備の名前' }, { siteName: '', description: '', icon: '' }).description, '');
    for (const link of mutualLinks) {
      assert.ok(!link.keepSiteName || link.siteName, `${link.name}: keepSiteName には siteName が必要です`);
    }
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

  it('articles: note の RSS から、見出し画像があればそれを、なければ記事ページの OGP 画像を使う', async () => {
    const ogPage = '<html><head><meta property="og:image" content="https://note.example/og/sample.png"/></head></html>';
    const realFetch = globalThis.fetch;
    globalThis.fetch = async (url) => (String(url) === 'https://note.example/n/no-image'
      ? new Response(ogPage, { status: 200 })
      : new Response('', { status: 404 }));
    try {
      const xml = `<?xml version="1.0" encoding="UTF-8"?>
        <rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
          <channel>
            <item>
              <title>見出し画像のある記事</title>
              <link>https://note.example/n/with-image</link>
              <pubDate>Wed, 11 Mar 2026 16:30:00 +0000</pubDate>
              <media:thumbnail>https://assets.note.example/thumb.png</media:thumbnail>
            </item>
            <item>
              <title>見出し画像のない記事</title>
              <link>https://note.example/n/no-image</link>
              <pubDate>Thu, 12 Mar 2026 01:00:00 +0000</pubDate>
            </item>
          </channel>
        </rss>`;
      const items = await fetchNote(xml);
      assert.deepEqual(items.map((item) => [item.title, item.date, item.thumbnail]), [
        ['見出し画像のある記事', '2026.03.12', 'https://assets.note.example/thumb.png'],
        ['見出し画像のない記事', '2026.03.12', 'https://note.example/og/sample.png'],
      ]);
    } finally {
      globalThis.fetch = realFetch;
    }
  });

  it('articles: Qiita のフィード（Atom）からタイトル・URL・日本時間の日付を取り出せる', async () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
      <feed xml:lang="ja-JP" xmlns="http://www.w3.org/2005/Atom">
        <title>サンプルの記事 - Qiita</title>
        <entry>
          <published>2026-03-11T16:30:00Z</published>
          <link rel="alternate" type="text/html" href="https://qiita.example/items/sample"/>
          <url>https://qiita.example/items/sample</url>
          <title>Atom &amp; フィードの読み方</title>
        </entry>
      </feed>`;
    const items = await fetchQiita(xml);
    assert.equal(items.length, 1);
    assert.deepEqual(items[0], {
      platform: 'Qiita',
      title: 'Atom & フィードの読み方',
      url: 'https://qiita.example/items/sample',
      date: '2026.03.12',
      thumbnail: '',
    });
  });
});
