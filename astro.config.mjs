import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import { languages } from './src/i18n/languages.js';
import { isChineseFontPoint } from './src/lib/chineseFontRange.js';
import { buildSiteFont, charactersIn, fullSiteFont, siteFontHead } from './src/lib/siteFont.js';

// 英語版・韓国語版・中国語版の 404 ページを、Cloudflare Pages が使える場所に移す（en/404/index.html → en/404.html）。
// Astro が 404.html として書き出すのは直下の 404 だけ。Cloudflare Pages は、開いた URL に一番近い 404.html を出す
const nestedNotFoundPages = {
  name: 'nested-not-found-pages',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      for (const { path } of languages.filter((language) => language.path !== '/')) {
        const folder = new URL(`.${path}404/`, dir);
        await rename(new URL('index.html', folder), new URL(`.${path}404.html`, dir));
        await rm(folder, { recursive: true });
      }
    },
  },
};

// サイト全体のドット文字（DotGothic16）。開発サーバーでは @fontsource の CSS をそのまま使う。
// ビルドでは、できたページ・スクリプト・CSS に出てくる文字だけのフォントを dist/fonts/ に作り、各ページの <head> で読む（src/lib/siteFont.js）。
// 404 ページを動かした後に文字を集めるので、integrations では nestedNotFoundPages より後に置く
const siteFont = {
  name: 'site-font',
  hooks: {
    'astro:config:setup': ({ command, injectScript }) => {
      if (command === 'dev') injectScript('page-ssr', "import '@fontsource/dotgothic16';");
    },
    'astro:build:done': async ({ dir, logger }) => {
      const root = fileURLToPath(dir);
      const liteRoot = join(root, 'lite') + sep;
      const files = (await readdir(root, { recursive: true })).map((file) => join(root, file));
      const pages = files.filter((file) => file.endsWith('.html') && !file.startsWith(liteRoot));
      const points = new Set();
      // 中国語版のページの漢字と中国語の記号は Unifont が受け持つので、DotGothic16 には入れない（src/lib/chineseFont.js）
      const chineseRoot = join(root, 'zh') + sep;
      const assetFiles = files.filter((file) => /\.(html|js|css)$/.test(file) && !file.startsWith(liteRoot));
      const assetContents = await Promise.all(assetFiles.map((file) => readFile(file, 'utf8')));
      assetFiles.forEach((file, i) => {
        const chinese = file.startsWith(chineseRoot);
        for (const point of charactersIn(assetContents[i])) {
          if (!(chinese && isChineseFontPoint(point))) points.add(point);
        }
      });
      let faces;
      try {
        faces = await buildSiteFont(points);
      } catch (error) {
        logger.warn(`文字を絞れなかったため、日本語のフォントをそのまま使います: ${error.message}`);
        faces = await fullSiteFont();
      }
      await mkdir(join(root, 'fonts'), { recursive: true });
      await Promise.all(faces.map(({ fileName, data }) => writeFile(join(root, 'fonts', fileName), data)));
      const head = siteFontHead(faces);
      await Promise.all(
        pages.map(async (page) => {
          const html = await readFile(page, 'utf8');
          if (html.includes('</head>')) await writeFile(page, html.replace('</head>', `${head}</head>`));
        }),
      );
      const size = faces.reduce((sum, { data }) => sum + data.length, 0);
      logger.info(`DotGothic16: ${faces.length} ファイル・${(size / 1024).toFixed(1)}KB（${pages.length} ページ）`);
    },
  },
};

export default defineConfig({
  site: 'https://yonu.work',
  integrations: [tailwind(), nestedNotFoundPages, siteFont],
});
