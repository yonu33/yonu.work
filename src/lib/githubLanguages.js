/**
 * 公開リポジトリで使っている言語の割合を、ビルド時に GitHub から集計する（「自分について」の Languages 用）。
 *
 * - 対象は自分が持っている公開リポジトリ（フォークとアーカイブは除く）に加え、
 *   projects.js に載せている公開チーム開発リポジトリ（jphacks/sd_2604 など。重複は 1 回だけ数える）。
 * - 割合はコードの量（バイト数）で、GitHub と同じ数え方。
 * - CSS・HTML・Dockerfile のような、プログラミング言語とは言いにくいものは除いてから割合を出す。
 * - 取得に失敗したら src/data/githubLanguages.js の予備の値を使う（ビルドは止めない）。
 * - GitHub への問い合わせは src/lib/github.js（環境変数 GITHUB_TOKEN があれば使う）。
 */
import { fallbackLanguages } from '../data/githubLanguages.js';
import { projects } from '../data/projects.js';
import { fetchGithubJson } from './github.js';

const USER = 'yonu33';
const REPO_URL = /^https:\/\/github\.com\/([^/]+)\/([^/?#]+?)\/?$/;
/** 表示する言語の数（多い順） */
const LIMIT = 5;
const EXCLUDE = new Set(['CSS', 'SCSS', 'HTML', 'Dockerfile', 'Makefile', 'Procfile']);
const CACHE_MS = 10 * 60 * 1000;

/**
 * 自分の公開リポジトリ一覧と projects.js の一覧から、言語を取得する API URL を重複なく集める。
 */
export function collectLanguageUrls(ownerRepos = [], projectList = projects) {
  const urlByRepo = new Map();
  for (const repo of ownerRepos) {
    if (repo.fork || repo.archived || !repo.full_name) continue;
    urlByRepo.set(
      repo.full_name.toLowerCase(),
      repo.languages_url || `https://api.github.com/repos/${repo.full_name}/languages`,
    );
  }
  for (const project of projectList) {
    const match = typeof project?.github === 'string' ? project.github.match(REPO_URL) : null;
    if (!match) continue;
    const fullName = `${match[1]}/${match[2]}`;
    const key = fullName.toLowerCase();
    if (!urlByRepo.has(key)) {
      urlByRepo.set(key, `https://api.github.com/repos/${fullName}/languages`);
    }
  }
  return [...urlByRepo.values()];
}

/**
 * 各リポジトリの言語別バイト数の配列から、除外言語を除いた上位 LIMIT 件の割合（%）を計算する。
 */
export function summarizeLanguages(languageLists, limit = LIMIT) {
  const totals = {};
  for (const languages of languageLists) {
    for (const [name, bytes] of Object.entries(languages)) {
      if (!EXCLUDE.has(name)) totals[name] = (totals[name] ?? 0) + bytes;
    }
  }
  const sum = Object.values(totals).reduce((a, b) => a + b, 0);
  if (sum === 0) throw new Error('no languages');
  return Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, bytes]) => ({ name, percent: Math.round((bytes / sum) * 1000) / 10 }));
}

async function load() {
  try {
    const repos = await fetchGithubJson(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner`);
    const urls = collectLanguageUrls(repos, projects);
    const settled = await Promise.allSettled(urls.map((url) => fetchGithubJson(url)));
    const languageLists = [];
    settled.forEach((result, i) => {
      if (result.status === 'fulfilled') {
        languageLists.push(result.value);
      } else {
        console.warn(`[githubLanguages] ${urls[i]} の取得に失敗しました: ${result.reason?.message ?? result.reason}`);
      }
    });
    if (languageLists.length === 0) throw new Error('all language fetches failed');
    return summarizeLanguages(languageLists);
  } catch (error) {
    console.warn(`[githubLanguages] 取得に失敗したため予備の値を使います: ${error.message}`);
    return fallbackLanguages;
  }
}

let cache = null;

/** 多い順の言語と割合（%）。最大 LIMIT 件 */
export function getGithubLanguages() {
  if (!cache || Date.now() - cache.at > CACHE_MS) {
    cache = { at: Date.now(), promise: load() };
  }
  return cache.promise;
}
