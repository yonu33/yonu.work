/**
 * 言語切替（JA / EN / KO）のときに、画面に見えている翻訳テキストを
 * 駅の案内表示板のように左から一文字ずつ切り替える処理。
 *
 * - 旧ページと新ページで文字が変わらない要素（yonu・日付・英語見出しなど）はそのまま残す。
 * - アニメーション中は高さを固定してレイアウトのガタつきを防ぎ、完了後に元の DOM 構造（<wbr> や <span lang="ja"> 等）を戻す。
 * - 視差効果を減らす設定（prefers-reduced-motion: reduce）のときは実行しない。
 */
import { languages } from '../i18n/languages.js';

// '/en/' などを '/'（日本語）より先に調べるため、長い順に並べる
const languagePaths = languages.map((language) => language.path).sort((a, b) => b.length - a.length);

// 文字替えの対象（下の TARGET_GROUPS）があるページ。言語を除いたパスで書く（'' はトップページ、'travel/' は足跡マップ）
const FLIP_PAGES = ['', 'travel/'];

// どの言語のフォント（DotGothic16 / Galmuri14）でも崩れない ASCII 記号だけをフリップ中の中間文字に使う
const FLIP_GLYPHS = ['/', '-', ':', '+'];

const normalizePath = (pathname) => (pathname.endsWith('/') ? pathname : `${pathname}/`);

/** パスを、言語の部分（'/' や '/en/'）と、言語を除いた部分（トップページは ''）に分ける */
const splitPath = (pathname) => {
  const path = normalizePath(pathname);
  const language = languagePaths.find((prefix) => path.startsWith(prefix)) ?? '';
  return { language, page: path.slice(language.length) };
};

/** 同じページの別言語版への移動なら、言語を除いたパス（トップページは ''）を返す。それ以外の移動は null */
export function languageSwitchPage(fromPathname, toPathname) {
  const from = splitPath(fromPathname);
  const to = splitPath(toPathname);
  return from.language !== to.language && from.page === to.page && FLIP_PAGES.includes(to.page) ? to.page : null;
}

/**
 * progress（0〜1）に応じた途中フレームの文字列を作る。
 * 左から順に新テキストへ確定し、切り替わり先端の 1〜2 文字だけフリップ記号を挟む。
 */
export function flipFrame(oldChars, newChars, progress, step = 0) {
  if (progress <= 0) return oldChars.join('');
  if (progress >= 1) return newChars.join('');

  const total = Math.max(oldChars.length, newChars.length);
  if (total === 0) return '';

  const resolved = Math.floor(progress * total);
  const trail = total > 18 ? 2 : 1;
  let result = '';

  for (let i = 0; i < total; i++) {
    if (i < resolved) {
      if (i < newChars.length) result += newChars[i];
    } else if (i < resolved + trail) {
      const nextChar = newChars[i];
      if (nextChar && /\s/.test(nextChar)) {
        result += nextChar;
      } else if (i < newChars.length) {
        result += FLIP_GLYPHS[(step + i) % FLIP_GLYPHS.length];
      } else {
        result += '-';
      }
    } else if (i < oldChars.length) {
      result += oldChars[i];
    }
  }

  return result;
}

// 言語切替で一文字ずつ差し替える対象。
//   element   … 要素全体の文字を差し替え、終了時に元の childNodes（<span lang="ja"> 等）を復元する
//   firstText … 先頭のテキストノードだけを差し替える（横の件数 <span> や <small> 注記を残すため）
//   textNodes … 要素内の各テキストノードをそのまま個別に差し替える（.ticket-caption の <wbr> 折り返しを崩さないため）
// lock を付けた要素は、文字替えの間だけ、大きさを新しい言語のときの大きさに固定する。
// 途中の文字数や折り返しの変化でカードや表の箱サイズが変わって画面がガタつくのを防ぐため、HTML の対象には基本すべて付ける。
const TARGET_GROUPS = [
  { selector: '.ticket-caption', mode: 'textNodes', lock: true },
  { selector: '.ticket-bio-stack > span:first-child', mode: 'element', lock: true },
  { selector: '.ticket-stamp-sub', mode: 'element', lock: true },
  { selector: '.section-title h2', mode: 'firstText', lock: true },
  { selector: '#next-section-sub', mode: 'element', lock: true },
  { selector: '#profile .resume-sheet dt', mode: 'element', lock: true },
  { selector: '#profile .resume-sheet dd', mode: 'element', lock: true },
  { selector: '#profile .cert-list li > span', mode: 'element', lock: true },
  { selector: '[data-project-card] h3', mode: 'element', lock: true },
  { selector: '[data-project-card] p', mode: 'element', lock: true },
  { selector: '[data-project-card] .project-toggle', mode: 'element', lock: true },
  { selector: '#history-filter button', mode: 'firstText', lock: true },
  { selector: '#history .marsu-row .history-type', mode: 'element', lock: true },
  { selector: '#history .marsu-row > a, #history .marsu-row > span:last-child', mode: 'element', lock: true },
  { selector: '#history-toggle', mode: 'element', lock: true },
  { selector: '#history a[href$="travel/"]', mode: 'element', lock: true },
  { selector: '#articles h3', mode: 'element', lock: true },
  { selector: '.articles-more > span', mode: 'element', lock: true },
  { selector: '.articles-more a:last-child', mode: 'element', lock: true },
  { selector: '#links .contact-copy-badge', mode: 'element', lock: true },
  { selector: '.link-kit h3', mode: 'element', lock: true },
  { selector: '.link-kit p', mode: 'element', lock: true },
  { selector: '.link-kit dt', mode: 'element', lock: true },
  { selector: '.link-kit dd code', mode: 'element', lock: true },
  { selector: '.link-kit button', mode: 'element', lock: true },
  // ---------- 足跡マップ（見出しの h2 は、上の .section-title h2 と同じ） ----------
  { selector: '.travel-back-link', mode: 'element', lock: true },
  { selector: '.travel-page .section-title h1', mode: 'element', lock: true },
  { selector: '.travel-page > header > p', mode: 'element', lock: true },
  { selector: '.travel-stat-card dt', mode: 'element', lock: true },
  { selector: '.travel-stat-card dd span', mode: 'element', lock: true },
  { selector: '.travel-route-bar button', mode: 'firstText', lock: true },
  { selector: '.travel-view-bar button', mode: 'element', lock: true },
  { selector: '.travel-tile text:first-of-type', mode: 'element' }, // 2 行の地名（韓国語）は、1 行目だけ
  { selector: '.travel-play', mode: 'element', lock: true },
  { selector: '.travel-legend span', mode: 'firstText', lock: true },
  { selector: '.travel-source', mode: 'firstText', lock: true },
  { selector: '.travel-inspector-hint', mode: 'element', lock: true },
  { selector: '.travel-inspector-head strong', mode: 'element', lock: true },
  { selector: '.travel-status-badge', mode: 'element', lock: true },
  { selector: '.travel-inspector-cities', mode: 'element', lock: true },
  { selector: '.travel-inspector-note', mode: 'element', lock: true },
  { selector: '.travel-inspector-trip-btn', mode: 'element', lock: true },
  { selector: '.travel-trip-card h3', mode: 'element', lock: true },
  { selector: '.travel-trip-card h3 + p', mode: 'element', lock: true },
  { selector: '.travel-stop-chip', mode: 'element', lock: true },
  { selector: '.travel-transfers summary', mode: 'element', lock: true },
  { selector: '.travel-transfers dd', mode: 'element', lock: true },
  { selector: '.travel-card-btn', mode: 'element', lock: true },
];

// 下のセクションから順に見て、現在表示しているセクションの画面上端からの位置を覚えておく
const SCROLL_ANCHOR_IDS = ['mutual-links', 'links', 'articles', 'history', 'projects', 'profile', 'top'];

// トップページ以外では、id と data-scroll-anchor を付けた要素のうち、画面の上から 2 割の高さに一番近いものを目印にする
// （まだ画面の下に隠れているものは除く。カードのように小さい要素が並ぶので、画面の中央より上のものに合わせると、見ている段がずれる）
const nearestAnchor = (root) => {
  const line = window.innerHeight * 0.2;
  const [nearest] = [...root.querySelectorAll('[id][data-scroll-anchor]')]
    .map((el) => ({ id: el.id, top: el.getBoundingClientRect().top }))
    .filter(({ top }) => top < window.innerHeight)
    .sort((a, b) => Math.abs(a.top - line) - Math.abs(b.top - line));
  return nearest ?? null;
};

/** 言語切替前のスクロール位置（見ているセクションの上端との相対位置）を記録する */
export function captureScrollAnchor(root = document) {
  if (window.scrollY < 40) return { id: null, offset: window.scrollY };
  const nearest = nearestAnchor(root);
  if (nearest) return nearest;
  for (const id of SCROLL_ANCHOR_IDS) {
    const el = root.getElementById(id);
    if (!el) continue;
    const top = el.getBoundingClientRect().top;
    if (top <= window.innerHeight * 0.5) return { id, top };
  }
  return { id: null, offset: window.scrollY };
}

/** 言語切替後に、見ているセクションが画面上の同じ位置に来るよう即座に合わせる */
export function restoreScrollAnchor(anchor, root = document) {
  if (!anchor) return;
  if (anchor.id) {
    const el = root.getElementById(anchor.id);
    if (el) {
      const delta = el.getBoundingClientRect().top - anchor.top;
      if (Math.abs(delta) >= 1) {
        window.scrollBy({ top: delta, left: 0, behavior: 'instant' });
      }
      return;
    }
  }
  window.scrollTo({ top: anchor.offset ?? 0, left: 0, behavior: 'instant' });
}

const firstTextNodeOf = (el) => [...el.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0) ?? null;

const textNodesOf = (el) => [...el.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE && node.textContent.length > 0);

const readTargetText = (el, mode) => {
  if (mode === 'firstText') return firstTextNodeOf(el)?.textContent ?? '';
  if (mode === 'textNodes') return textNodesOf(el).map((node) => node.textContent ?? '');
  return el.textContent ?? '';
};

const isInViewport = (el) => {
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
};

/** 文字が 1 行に収まっているかどうか */
const isOneLine = (el) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  const style = getComputedStyle(el);
  const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5;
  return range.getBoundingClientRect().height < lineHeight * 1.6;
};

/** lock を付けた要素の大きさを、今（新しい言語）の大きさに固定するスタイル。SVG の文字は大きさが変わらないので要らない */
const lockedSize = (el, rect) => {
  if (!(el instanceof HTMLElement)) return {};
  const style = getComputedStyle(el);
  const size = {
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    overflow: 'clip',
    boxSizing: 'border-box',
    ...(style.display === 'inline' ? { display: 'inline-block', verticalAlign: 'bottom' } : {}),
  };
  return isOneLine(el) ? { ...size, whiteSpace: 'nowrap' } : size;
};

/** 現在のページの対象要素のテキストをグループごとに記録する */
export function captureTextSnapshot(root = document) {
  return TARGET_GROUPS.map(({ selector, mode }) =>
    [...root.querySelectorAll(selector)].map((el) => readTargetText(el, mode)),
  );
}

/**
 * スナップショット（旧言語）から現在の DOM（新言語）へ、
 * 画面に見えている要素だけを左から一文字ずつ切り替える。
 * 戻り値は進行中のアニメーションを中断・復元するクリーンアップ関数。
 */
export function playTextFlip(snapshot, root = document) {
  if (!snapshot || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return () => {};
  }

  const items = [];
  const pushTextNodeItem = (el, textNode, oldText, newText, top, styles = {}) => {
    if (!oldText || !newText || oldText === newText) return;
    const oldChars = [...oldText];
    const newChars = [...newText];
    const total = Math.max(oldChars.length, newChars.length);
    const duration = Math.min(480, Math.max(260, 180 + total * 12));
    items.push({
      el,
      mode: 'firstText',
      textNode,
      savedNodes: null,
      styles,
      prevStyles: {},
      oldChars,
      newChars,
      duration,
      top,
      delay: 0,
      done: false,
    });
  };

  TARGET_GROUPS.forEach(({ selector, mode, lock }, groupIndex) => {
    const prevTexts = snapshot[groupIndex];
    if (!prevTexts) return;
    const elements = [...root.querySelectorAll(selector)];
    elements.forEach((el, index) => {
      if (!(el instanceof HTMLElement || el instanceof SVGElement) || !isInViewport(el)) return;
      const rect = el.getBoundingClientRect();

      if (mode === 'textNodes') {
        const oldParts = Array.isArray(prevTexts[index]) ? prevTexts[index] : [];
        const nodes = textNodesOf(el);
        const startCount = items.length;
        nodes.forEach((node, partIndex) => {
          pushTextNodeItem(el, node, oldParts[partIndex] ?? '', node.textContent ?? '', rect.top);
        });
        // 途中フレームで一時的に縮んだり伸びたりして箱がガタつかないよう、要素全体の大きさを固定する
        if (items.length > startCount && rect.height > 0) {
          items[startCount].styles = lock ? lockedSize(el, rect) : { minHeight: `${Math.ceil(rect.height)}px` };
        }
        return;
      }

      const oldText = prevTexts[index];
      const newText = readTargetText(el, mode);
      if (typeof oldText !== 'string' || typeof newText !== 'string' || !oldText || !newText || oldText === newText) return;

      if (mode === 'firstText') {
        const textNode = firstTextNodeOf(el);
        if (textNode) pushTextNodeItem(el, textNode, oldText, newText, rect.top, lock ? lockedSize(el, rect) : {});
        return;
      }

      const oldChars = [...oldText];
      const newChars = [...newText];
      const total = Math.max(oldChars.length, newChars.length);
      // 短い見出しはきびきび、長めの文章も 0.48 秒以内で気持ちよく終わるように調整
      const duration = Math.min(480, Math.max(260, 180 + total * 12));

      items.push({
        el,
        mode,
        textNode: null,
        savedNodes: [...el.childNodes],
        styles: lock || el instanceof SVGElement ? lockedSize(el, rect) : { minHeight: `${Math.ceil(rect.height)}px` },
        prevStyles: {},
        oldChars,
        newChars,
        duration,
        top: rect.top,
        delay: 0,
        done: false,
      });
    });
  });

  if (items.length === 0) return () => {};

  // 読み上げる欄（aria-live）の中の文字を差し替える間は、途中の文字が読み上げられないように止めておく
  const liveRegions = new Map();
  for (const { el } of items) {
    const region = el.closest('[aria-live]');
    if (region && !liveRegions.has(region)) liveRegions.set(region, region.getAttribute('aria-live'));
  }
  for (const region of liveRegions.keys()) region.setAttribute('aria-live', 'off');
  const restoreLiveRegions = () => {
    for (const [region, value] of liveRegions) region.setAttribute('aria-live', value);
    liveRegions.clear();
  };

  // 画面の上から下へごくわずかな時差を付けて、案内板が波打つように切り替える
  items.sort((a, b) => a.top - b.top);
  items.forEach((item, index) => {
    item.delay = Math.min(120, index * 16);
    for (const [name, value] of Object.entries(item.styles)) {
      item.prevStyles[name] = item.el.style[name];
      item.el.style[name] = value;
    }
    // スワップ直後の初回ペイントで新テキストが一瞬見えないよう、フレーム 0 に旧テキストをセットしておく
    const initial = item.oldChars.join('');
    if (item.mode === 'firstText' && item.textNode) item.textNode.textContent = initial;
    else item.el.textContent = initial;
  });

  const restoreItem = (item) => {
    if (item.done) return;
    item.done = true;
    if (item.mode === 'firstText' && item.textNode) {
      item.textNode.textContent = item.newChars.join('');
    } else if (item.savedNodes) {
      item.el.replaceChildren(...item.savedNodes);
    }
    Object.assign(item.el.style, item.prevStyles);
  };

  let rafId = 0;
  let cancelled = false;
  const startTime = performance.now();

  const tick = (now) => {
    if (cancelled) return;
    const elapsed = now - startTime;
    const step = Math.floor(elapsed / 32);
    let remaining = 0;

    for (const item of items) {
      if (item.done) continue;
      const localElapsed = elapsed - item.delay;
      if (localElapsed <= 0) {
        remaining++;
        continue;
      }
      const progress = localElapsed / item.duration;
      if (progress >= 1) {
        restoreItem(item);
        continue;
      }
      const frame = flipFrame(item.oldChars, item.newChars, progress, step);
      if (item.mode === 'firstText' && item.textNode) item.textNode.textContent = frame;
      else item.el.textContent = frame;
      remaining++;
    }

    if (remaining > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
      restoreLiveRegions();
    }
  };

  rafId = requestAnimationFrame(tick);

  return (restore = true) => {
    cancelled = true;
    cancelAnimationFrame(rafId);
    rafId = 0;
    if (restore) items.forEach(restoreItem);
    restoreLiveRegions();
  };
}
