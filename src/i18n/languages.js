/**
 * サイトの言語。ヘッダーの切り替えはこの順に並ぶ。
 *   code   … 翻訳（ui.js などの ja / en / ko / zh）とページの lang に使う名前
 *   tag    … HTML の lang と hreflang に書く言語タグ（中国語は簡体字なので zh-Hans）
 *   path   … その言語のトップページ（src/pages/ の場所と合わせる）
 *   locale … OGP の og:locale
 * サイトマップと hreflang（検索エンジン向けの「同じページの別言語版」）もここから作る。
 */
export const languages = [
  { code: 'ja', tag: 'ja', label: 'JA', name: '日本語', path: '/', locale: 'ja_JP' },
  { code: 'en', tag: 'en', label: 'EN', name: 'English', path: '/en/', locale: 'en_US' },
  { code: 'ko', tag: 'ko', label: 'KO', name: '한국어', path: '/ko/', locale: 'ko_KR' },
  { code: 'zh', tag: 'zh-Hans', label: 'ZH', name: '简体中文', path: '/zh/', locale: 'zh_CN' },
];

/** どの言語にも当てはまらない人に勧めるページ（hreflang の x-default） */
export const fallbackLanguage = 'en';

export const languageOf = (code) => languages.find((language) => language.code === code) ?? languages[0];
