/**
 * 拍手カウンター（Cloudflare Pages Functions）。軽量版（/lite/）の左メニューで使う。
 *
 *   GET  /api/claps → いまの拍手数を返す               { "count": 42 }
 *   POST /api/claps → 1 増やして、増やした後の数を返す { "count": 43 }
 *
 * - アクセスカウンター（functions/api/visits.js）と同じ D1 の counters 表に name = 'claps' で保存する。
 * - 自由記述は受け付けず、単純なカウント加算のみを行う。
 */

const ALLOWED_ORIGIN = /^https:\/\/((www\.)?yonu\.work|([a-z0-9-]+\.)?yonu-astro-page\.pages\.dev)$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ error: 'counter is not configured' }, 503);
  try {
    const row = await env.DB.prepare("SELECT value FROM counters WHERE name = 'claps'").first();
    return json({ count: row?.value ?? 0 });
  } catch {
    return json({ error: 'counter unavailable' }, 503);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'counter is not configured' }, 503);
  if (!ALLOWED_ORIGIN.test(request.headers.get('Origin') ?? '')) return json({ error: 'forbidden' }, 403);
  try {
    const row = await env.DB.prepare(
      "INSERT INTO counters (name, value) VALUES ('claps', 1) ON CONFLICT(name) DO UPDATE SET value = value + 1 RETURNING value",
    ).first();
    return json({ count: row?.value ?? 0 });
  } catch {
    return json({ error: 'counter unavailable' }, 503);
  }
}
