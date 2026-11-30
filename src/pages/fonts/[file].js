// 韓国語版のフォント（ビルドで dist/fonts/galmuri14-ko.<ハッシュ>.woff2 になる）。中身は src/lib/koreanFont.js で作る
import { getKoreanFont } from '../../lib/koreanFont.js';

export async function getStaticPaths() {
  const { fileName } = await getKoreanFont();
  return [{ params: { file: fileName } }];
}

export async function GET() {
  const { data } = await getKoreanFont();
  return new Response(data, { headers: { 'Content-Type': 'font/woff2' } });
}
