/**
 * サイトの言語。ヘッダーの切り替えはこの順に並ぶ。
 *   path   … その言語のトップページ（src/pages/ の場所と合わせる）
 *   locale … OGP の og:locale
 * サイトマップと hreflang（検索エンジン向けの「同じページの別言語版」）もここから作る。
 */
export const languages = [
  { code: 'ja', label: 'JA', name: '日本語', path: '/', locale: 'ja_JP' },
  { code: 'en', label: 'EN', name: 'English', path: '/en/', locale: 'en_US' },
  { code: 'ko', label: 'KO', name: '한국어', path: '/ko/', locale: 'ko_KR' },
];

/** どの言語にも当てはまらない人に勧めるページ（hreflang の x-default） */
export const fallbackLanguage = 'en';

export const languageOf = (code) => languages.find((language) => language.code === code) ?? languages[0];
