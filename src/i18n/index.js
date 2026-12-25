/**
 * ページやコンポーネントから使う、言語ごとの文言の取り出し口。
 *
 *   const { t, tr, langOf } = useLanguage('en');
 *   t.close                          → 'Close'（ui.js の文言）
 *   format(t.imageAlt, { title })    → {title} を置き換える
 *   tr('旅行、音楽、韓国語')          → 'Travel, music, Korean'（翻訳。なければ元の日本語）
 *   langOf('まだ訳していない文')      → 'ja'（日本語のまま出す文に lang="ja" を付ける。翻訳があれば undefined）
 */
import { articleTitles } from './articles.js';
import { content } from './content.js';
import { historyTexts } from './history.js';
import { languageOf } from './languages.js';
import { ui } from './ui.js';

/** 日本語・英語・韓国語を 1 組にした、すべての翻訳 */
export const translationEntries = [...content, ...historyTexts, ...articleTitles];

const translations = new Map(translationEntries.map((entry) => [entry.ja, entry]));

/** 文言の {名前} を値に置き換える */
export const format = (text, values) =>
  text.replace(/\{(\w+)\}/g, (placeholder, name) => (name in values ? String(values[name]) : placeholder));

/**
 * 年表の訳を、[[ ]] で囲んだ日本語の名前（japanese: true）と、それ以外に分ける。[[ ]] 自体は取り除く
 *   'A ([[名前]])' → [{ text: 'A (', japanese: false }, { text: '名前', japanese: true }, { text: ')', japanese: false }]
 */
export const splitJapaneseNames = (text) =>
  text
    .split(/\[\[(.+?)\]\]/)
    .map((part, i) => ({ text: part, japanese: i % 2 === 1 }))
    .filter((part) => part.text);

/** 改行しない空白（見た目は普通の空白と同じなので、文字そのものではなく番号で書く） */
const NO_BREAK_SPACE = String.fromCharCode(160);

/**
 * 切符の肩書き（ui.js の caption）を | で分ける。分けたところでだけ折り返せるように、
 * 途中の空白は「改行しない空白」に変える（| の直前の空白だけは、折り返せるように残す）
 */
export const splitCaption = (caption) =>
  caption.split('|').map((part) => part.trimEnd().replaceAll(' ', NO_BREAK_SPACE) + (part.endsWith(' ') ? ' ' : ''));

export function useLanguage(code) {
  const language = languageOf(code);
  return {
    language,
    t: ui[language.code],
    tr: (text) => translations.get(text)?.[language.code] ?? text,
    langOf: (text) => (language.code === 'ja' || translations.get(text)?.[language.code] ? undefined : 'ja'),
  };
}
