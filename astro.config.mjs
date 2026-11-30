import { rename, rm } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import { languages } from './src/i18n/languages.js';

// @fontsource のフォント CSS から、古いブラウザ向けの .woff の指定を外す（今のブラウザは .woff2 だけ読む）。
// 指定が残っていると、使われない .woff ファイルまでビルド結果に入り、CSS も長くなる
const woff2Only = {
  name: 'fontsource-woff2-only',
  enforce: 'pre',
  transform(code, id) {
    if (!id.includes('@fontsource/') || !id.endsWith('.css')) return null;
    return { code: code.replace(/,\s*url\([^)]*\.woff\) format\('woff'\)/g, ''), map: null };
  },
};

// 英語版と韓国語版の 404 ページを、Cloudflare Pages が使える場所に移す（en/404/index.html → en/404.html）。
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

export default defineConfig({
  site: 'https://yonu.work',
  integrations: [tailwind(), nestedNotFoundPages],
  vite: {
    plugins: [woff2Only],
    build: {
      // フォントは小さくても CSS に埋め込まない（埋め込むと、最初に読む CSS が大きくなって表示が遅れる）
      assetsInlineLimit: (filePath) => (/\.woff2?$/.test(filePath) ? false : undefined),
    },
  },
});
