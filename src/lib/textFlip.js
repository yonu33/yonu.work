/**
 * 言語切替（JA / EN / KO）のときに、画面に見えている翻訳テキストを
 * 駅の案内表示板のように左から一文字ずつ切り替える処理。
 *
 * - 旧ページと新ページで文字が変わらない要素（yonu・日付・英語見出しなど）はそのまま残す。
 * - アニメーション中は高さを固定してレイアウトのガタつきを防ぎ、完了後に元の DOM 構造（<wbr> や <span lang="ja"> 等）を戻す。
 * - 視差効果を減らす設定（prefers-reduced-motion: reduce）のときは実行しない。
 */
import { languages } from '../i18n/languages.js';

const languagePaths = new Set(languages.map((language) => language.path));

// どの言語のフォント（DotGothic16 / Galmuri14）でも崩れない ASCII 記号だけをフリップ中の中間文字に使う
const FLIP_GLYPHS = ['/', '-', ':', '+'];

const normalizePath = (pathname) => (pathname.endsWith('/') ? pathname : `${pathname}/`);

/** トップページ同士の別言語への移動かどうかを判定する */
export function isLanguageSwitch(fromPathname, toPathname) {
  const from = normalizePath(fromPathname);
  const to = normalizePath(toPathname);
  return from !== to && languagePaths.has(from) && languagePaths.has(to);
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
const TARGET_GROUPS = [
  { selector: '.ticket-caption', mode: 'textNodes' },
  { selector: '.ticket-bio-stack > span:first-child', mode: 'element' },
  { selector: '.ticket-stamp-sub', mode: 'element' },
  { selector: '.section-title h2', mode: 'firstText' },
  { selector: '#scene-right-sub', mode: 'element' },
  { selector: '#profile .resume-sheet dt', mode: 'element' },
  { selector: '#profile .resume-sheet dd', mode: 'element' },
  { selector: '#profile .space-y-2 dd', mode: 'element' },
  { selector: '[data-project-card] h3', mode: 'element' },
  { selector: '[data-project-card] p', mode: 'element' },
  { selector: '[data-project-card] .project-toggle', mode: 'element' },
  { selector: '[data-project-card] .project-live', mode: 'element' },
  { selector: '#history-filter button', mode: 'firstText' },
  { selector: '#history .marsu-row .history-type', mode: 'element' },
  { selector: '#history .marsu-row > a, #history .marsu-row > span:last-child', mode: 'element' },
  { selector: '#history-toggle', mode: 'element' },
  { selector: '#history a[href$="travel/"]', mode: 'element' },
  { selector: '#articles h3', mode: 'element' },
  { selector: '.articles-more > span', mode: 'element' },
  { selector: '.articles-more a:last-child', mode: 'element' },
  { selector: '#links .contact-copy-badge', mode: 'element' },
  { selector: '.link-kit h3', mode: 'element' },
  { selector: '.link-kit p', mode: 'element' },
  { selector: '.link-kit dt', mode: 'element' },
  { selector: '.link-kit dd code', mode: 'element' },
  { selector: '.link-kit button', mode: 'element' },
];

// 下のセクションから順に見て、現在表示しているセクションの画面上端からの位置を覚えておく
const SCROLL_ANCHOR_IDS = ['mutual-links', 'links', 'articles', 'history', 'projects', 'profile', 'top'];

/** 言語切替前のスクロール位置（見ているセクションの上端との相対位置）を記録する */
export function captureScrollAnchor(root = document) {
  if (window.scrollY < 40) return { id: null, offset: window.scrollY };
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
  const pushTextNodeItem = (el, textNode, oldText, newText, top) => {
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
      prevMinHeight: '',
      lockHeight: '',
      oldChars,
      newChars,
      duration,
      top,
      delay: 0,
      done: false,
    });
  };

  TARGET_GROUPS.forEach(({ selector, mode }, groupIndex) => {
    const prevTexts = snapshot[groupIndex];
    if (!prevTexts) return;
    const elements = [...root.querySelectorAll(selector)];
    elements.forEach((el, index) => {
      if (!(el instanceof HTMLElement) || !isInViewport(el)) return;
      const rect = el.getBoundingClientRect();

      if (mode === 'textNodes') {
        const oldParts = Array.isArray(prevTexts[index]) ? prevTexts[index] : [];
        const nodes = textNodesOf(el);
        const startCount = items.length;
        nodes.forEach((node, partIndex) => {
          pushTextNodeItem(el, node, oldParts[partIndex] ?? '', node.textContent ?? '', rect.top);
        });
        // 途中フレームで一時的に 1 行に縮んで猫が上下しないよう、要素全体の高さを固定する
        if (items.length > startCount && rect.height > 0) {
          const prevMinHeight = el.style.minHeight;
          const lockHeight = `${Math.ceil(rect.height)}px`;
          items[startCount].prevMinHeight = prevMinHeight;
          items[startCount].lockHeight = lockHeight;
        }
        return;
      }

      const oldText = prevTexts[index];
      const newText = readTargetText(el, mode);
      if (typeof oldText !== 'string' || typeof newText !== 'string' || !oldText || !newText || oldText === newText) return;

      if (mode === 'firstText') {
        const textNode = firstTextNodeOf(el);
        if (textNode) pushTextNodeItem(el, textNode, oldText, newText, rect.top);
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
        prevMinHeight: el.style.minHeight,
        lockHeight: rect.height > 0 ? `${Math.ceil(rect.height)}px` : '',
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

  // 画面の上から下へごくわずかな時差を付けて、案内板が波打つように切り替える
  items.sort((a, b) => a.top - b.top);
  items.forEach((item, index) => {
    item.delay = Math.min(120, index * 16);
    if (item.lockHeight) item.el.style.minHeight = item.lockHeight;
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
    if (item.lockHeight) item.el.style.minHeight = item.prevMinHeight;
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
    }
  };

  rafId = requestAnimationFrame(tick);

  return (restore = true) => {
    cancelled = true;
    cancelAnimationFrame(rafId);
    rafId = 0;
    if (restore) items.forEach(restoreItem);
  };
}
