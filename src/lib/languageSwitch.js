/**
 * 言語を切り替えたときに、見ている位置を保ったまま、文字だけを一文字ずつ差し替える（文字替えの中身は textFlip.js）。
 *
 * トップページと足跡マップのスクリプトが使う。ページ移動の監視はここで 1 回だけ登録し、
 * 各ページのスクリプトは、自分の準備が終わったところで restoreView → flipText の順に呼ぶ。
 *
 * pagePath は、言語を除いたパス（トップページは ''、足跡マップは 'travel/'）。
 * 別のページのスクリプトから呼ばれても何もしないように、どのページの切り替えかを覚えておく。
 */
import {
  captureScrollAnchor,
  captureTextSnapshot,
  languageSwitchPage,
  playTextFlip,
  restoreScrollAnchor,
} from './textFlip.js';

let switchingPage = null; // 今の移動が言語の切り替えなら、そのページの pagePath
let pending = null; // 切り替える前の文字と、見ていた位置
let stopFlip = () => {};

const FONT_WAIT = 500; // フォントを待つ時間の上限（ミリ秒）

/**
 * 新しいページだけで使うフォント（韓国語の Galmuri14、中国語の Unifont）を、ページを差し替える前に読み込む。
 * 差し替えた後に読み込まれると、文字の幅が変わって、行の折り返しや地図の位置がずれるため。
 * 中身が同じ <style> は、Astro がページを差し替えるときにそのまま残すので、読み込んだフォントもすぐに使える。
 */
const loadFonts = async (newDocument) => {
  const selector = 'style[data-preload-font]';
  const current = [...document.head.querySelectorAll(selector)].map((style) => style.textContent);
  const loading = [...newDocument.head.querySelectorAll(selector)]
    .filter((style) => !current.includes(style.textContent))
    .map((style) => {
      document.head.append(document.importNode(style, true));
      return document.fonts.load(`16px "${style.dataset.preloadFont}"`, style.dataset.preloadSample ?? '가');
    });
  if (loading.length === 0) return;
  await Promise.race([Promise.allSettled(loading), new Promise((done) => setTimeout(done, FONT_WAIT))]);
};

document.addEventListener('astro:before-preparation', (event) => {
  switchingPage = languageSwitchPage(event.from.pathname, event.to.pathname);
  if (switchingPage === null) {
    delete document.documentElement.dataset.langSwitch;
    return;
  }
  document.documentElement.dataset.langSwitch = '';
  const loadPage = event.loader;
  event.loader = async () => {
    await loadPage();
    if (!event.defaultPrevented && !event.signal.aborted) await loadFonts(event.newDocument);
  };
});

document.addEventListener('astro:before-swap', (event) => {
  const newRoot = event.newDocument.documentElement;
  if (switchingPage !== null) {
    pending = {
      pagePath: switchingPage,
      anchor: captureScrollAnchor(document),
      snapshot: captureTextSnapshot(document),
    };
    newRoot.dataset.langSwitch = '';
    // 言語切替は枠を動かさず文字だけ差し替えるため、View Transition の画面合成（残像）をスキップする。
    // スキップすると ready が失敗になるので、コンソールにエラーが出ないように受け止めておく
    event.viewTransition?.ready?.catch(() => {});
    event.viewTransition?.skipTransition();
    stopFlip(false);
  } else {
    pending = null;
    delete newRoot.dataset.langSwitch;
    stopFlip(true);
  }
  stopFlip = () => {};
});

document.addEventListener('astro:page-load', () => {
  switchingPage = null;
  pending = null;
  delete document.documentElement.dataset.langSwitch;
});

/** このページの言語を切り替えた直後（文字替えを始める前）かどうか */
export const justSwitchedLanguage = (pagePath) => pending?.pagePath === pagePath;

/** 言語を切り替えた直後なら、見ていたところを画面の同じ位置に戻す */
export function restoreView(pagePath) {
  if (justSwitchedLanguage(pagePath)) restoreScrollAnchor(pending.anchor);
}

/** 言語を切り替えた直後なら、文字替えを始める */
export function flipText(pagePath) {
  if (!justSwitchedLanguage(pagePath)) return;
  const { snapshot } = pending;
  pending = null;
  stopFlip = playTextFlip(snapshot);
}

/** 文字替えの途中なら、すぐに終わらせる（スクリプトが同じ文字を書き換える前に呼ぶ） */
export function finishFlip() {
  stopFlip(true);
  stopFlip = () => {};
}
