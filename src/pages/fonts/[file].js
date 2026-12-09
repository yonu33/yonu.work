// 言語ごとのドット文字フォント（ビルドで dist/fonts/ に置く）。
//   韓国語版：galmuri14-ko.<ハッシュ>.woff2（src/lib/koreanFont.js）
//   中国語版：unifont-zh.<ハッシュ>.woff2（src/lib/chineseFont.js）
import { getChineseFont } from '../../lib/chineseFont.js';
import { getKoreanFont } from '../../lib/koreanFont.js';

const fonts = [getKoreanFont, getChineseFont];

export async function getStaticPaths() {
  return Promise.all(fonts.map(async (getFont) => ({ params: { file: (await getFont()).fileName }, props: { getFont } })));
}

export async function GET({ props }) {
  const { data } = await props.getFont();
  return new Response(data, { headers: { 'Content-Type': 'font/woff2' } });
}
