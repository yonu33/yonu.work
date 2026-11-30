/**
 * ページやコンポーネントから使う、言語ごとの文言の取り出し口。
 *
 *   const { t, tr } = useLanguage('en');
 *   t.close                          → 'Close'（ui.js の文言）
 *   format(t.imageAlt, { title })    → {title} を置き換える
 *   tr('旅行、音楽、韓国語')          → 'Travel, music, Korean'（content.js の翻訳。なければ元の日本語）
 */
import { content } from './content.js';
import { languageOf } from './languages.js';
import { ui } from './ui.js';

const translations = new Map(content.map((entry) => [entry.ja, entry]));

/** 文言の {名前} を値に置き換える */
export const format = (text, values) =>
  text.replace(/\{(\w+)\}/g, (placeholder, name) => (name in values ? String(values[name]) : placeholder));

/**
 * 切符の肩書き（ui.js の caption）を | で分ける。分けたところでだけ折り返せるように、
 * 途中の空白は「改行しない空白」に変える（| の直前の空白だけは、折り返せるように残す）
 */
export const splitCaption = (caption) =>
  caption.split('|').map((part) => part.replace(/ (?=\S)/g, '\u00a0'));

export function useLanguage(code) {
  const language = languageOf(code);
  return {
    language,
    t: ui[language.code],
    tr: (text) => translations.get(text)?.[language.code] ?? text,
  };
}
