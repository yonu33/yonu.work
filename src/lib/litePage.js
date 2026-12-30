// 超軽量版（/lite/ 配下）で共通利用する HTML 組み立てヘルパー。
// 外部CSS・外部JS・Webフォントを一切使わず、軽量なクラシックページを生成する。
import { execFileSync } from 'node:child_process';

export const esc = (s = '') =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

export const jstDateSlash = (nowMs = Date.now()) => {
  try {
    const sec = Number(execFileSync('git', ['log', '-1', '--format=%ct'], { encoding: 'utf8' }).trim());
    if (Number.isFinite(sec) && sec > 0) {
      return new Date((sec + 9 * 3600) * 1000).toISOString().slice(0, 10).replaceAll('-', '/');
    }
  } catch {}
  return new Date(nowMs + 9 * 60 * 60 * 1000).toISOString().slice(0, 10).replaceAll('-', '/');
};

export const formatHistoryLink = (item) =>
  item.href
    ? `<a href="${esc(item.href)}" target="_blank" rel="noopener noreferrer">${esc(item.text)}</a>`
    : item.trip
      ? `<a href="/travel/?trip=${esc(item.trip)}">${esc(item.text)}</a>`
      : esc(item.text);

const CSS = [
  '*{box-sizing:border-box}html,body{margin:0;padding:0}',
  'body{color:#000;background:#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'160\' height=\'64\'%3E%3Ctext x=\'14\' y=\'24\' fill=\'%23d8e4e3\' font-family=\'serif\' font-size=\'15\'%3Eyonu%3C/text%3E%3Ctext x=\'78\' y=\'54\' fill=\'%23d8e4e3\' font-family=\'serif\' font-size=\'15\'%3Eyonu.work%3C/text%3E%3C/svg%3E");font:15px/1.7 "MS PMincho","Hiragino Mincho ProN","Yu Mincho",serif}',
  'a:link{color:#00f}a:visited{color:#800080}',
  '.w{display:flex;min-height:100vh}',
  '.m{flex:0 0 248px;background:#008578;color:#fff;padding:20px 14px;border-right:3px ridge #c0c0c0}',
  '.mt{text-align:center;font-size:24px;font-weight:700;margin:0 0 10px;letter-spacing:.08em}',
  '.m ul{list-style:none;margin:14px 0;padding:0}.m li{margin:12px 0;font-size:16px}',
  '.m a:link{color:#fff}.m a:visited{color:#d8e8e6}',
  'main{flex:1;min-width:0;padding:18px 24px 36px;max-width:860px}',
  'h1{text-align:center;font-size:28px;margin:8px 0 18px}h2{font-size:19px;margin:26px 0 8px}',
  'hr{border:0;border-top:2px groove #ccc;margin:12px 0}',
  '.h{display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap}',
  '.hi{flex:0 0 216px}.hi p{margin:4px 0}',
  '.ic{display:block;width:192px;height:192px;margin:0 auto 10px;border:2px outset #ccc;background:#fff}',
  '.hn{flex:1 1 300px;min-width:0}.nl{padding-left:20px;margin:8px 0}.nl li{margin-bottom:8px}',
  '.s{font-size:13px}',
  'table{width:100%;border-collapse:collapse;background:rgba(255,255,255,.9);margin:10px 0}',
  'th,td{border:1px solid #666;padding:6px 10px;text-align:left;vertical-align:top}',
  'th{background:#e8f3f1;width:130px;white-space:nowrap}',
  'footer{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:13px;margin-top:12px}',
  '.vc{text-align:center;font-size:12px;margin:12px 0 0;line-height:1.8;white-space:nowrap}',
  '.mu{text-align:center;font-size:12px;margin:6px 0 0;opacity:.92}',
  '.cl{text-align:center;margin:10px 0 0}',
  '.cl button{font:13px "MS PMincho","Hiragino Mincho ProN","Yu Mincho",serif;padding:3px 12px;background:#e8f3f1;color:#000;border:2px outset #ccc;cursor:pointer}',
  '.cl button:active{border-style:inset}',
  '.cl button:disabled{opacity:.65;cursor:default}',
  '.cm{margin:4px 0 0;font-size:11px;min-height:1.4em}',
  '.cnt{display:inline-block;padding:0 5px;background:#000;color:#0f0;font-family:monospace;letter-spacing:.12em;border:1px inset #666}',
  '@media(max-width:719px){.w{flex-direction:column}.m{flex:none;border-right:0;border-bottom:3px ridge #c0c0c0;padding:10px 12px}.mt{font-size:18px;margin-bottom:6px}.m hr{margin:6px 0}.m ul{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 14px;margin:6px 0}.m li{margin:0;font-size:14px}.vc,.mu,.cl{margin:6px 0 0}main{padding:14px 12px 28px}h1{font-size:22px}.hi{margin:0 auto}.ic{width:144px;height:144px}th{width:92px}}',
].join('');

export function renderLiteHtml({ title, description, canonical, body, countVisit = false, jstToday = jstDateSlash() }) {
  const year = jstToday.slice(0, 4);
  const counterScript = `<script>(()=>{const d=new Date(Date.now()+324e5).toISOString().slice(0,10);const e=document.getElementById('vc');if(e){const show=n=>{e.innerHTML='あなたは <span class="cnt">'+String(n).padStart(6,'0')+'</span> 人目の訪問者です';e.hidden=false};const k='visit-counted-on';let c=false,s=0;try{c=localStorage.getItem(k)===d;s=Number(sessionStorage.getItem('vc'))}catch{}const p=${countVisit ? 'true' : 'false'}&&!c;if(s>0&&!p){show(s)}else{fetch('/api/visits',{method:p?'POST':'GET'}).then(r=>r.ok?r.json():null).then(j=>{if(!j||!Number.isFinite(j.count)||j.count<=0)return;try{if(p)localStorage.setItem(k,d);sessionStorage.setItem('vc',String(j.count))}catch{}show(j.count)}).catch(()=>{})}}const b=document.getElementById('cb'),m=document.getElementById('cm');if(b&&m){const msgs=['拍手ありがとうございます！','パチパチパチ！','励みになります！','また遊びに来てください！'],ck='clap-day',MAX=10;const setN=n=>{if(Number.isFinite(n)&&n>=0)b.textContent='拍手する ('+n+')'};let cs=-1;try{const v=sessionStorage.getItem('cc');if(v!==null)cs=Number(v)}catch{}if(cs>=0){setN(cs)}else{fetch('/api/claps').then(r=>r.ok?r.json():null).then(j=>{if(!j||!Number.isFinite(j.count))return;try{sessionStorage.setItem('cc',String(j.count))}catch{}setN(j.count)}).catch(()=>{})}let idx=0;b.onclick=()=>{let used=0;try{const raw=localStorage.getItem(ck)||'';const [day,n]=raw.split(':');used=day===d?Number(n)||0:0}catch{}if(used>=MAX){m.textContent='本日はたくさん拍手いただきました！';b.disabled=true;return}b.disabled=true;fetch('/api/claps',{method:'POST'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&Number.isFinite(j.count)){setN(j.count);try{sessionStorage.setItem('cc',String(j.count));localStorage.setItem(ck,d+':'+(used+1))}catch{}}m.textContent=msgs[idx++%msgs.length]}).catch(()=>{m.textContent=msgs[idx++%msgs.length]}).finally(()=>{b.disabled=used+1>=MAX})}}})()</script>`;
  const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${esc(canonical)}"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><style>${CSS}</style></head><body><div class="w"><nav class="m" aria-label="メニュー"><p class="mt">MENU</p><hr><ul><li>● <a href="/lite/#top">トップ</a></li><li>● <a href="/lite/#profile">自分について</a></li><li>● <a href="/lite/#works">作ったもの</a></li><li>● <a href="/lite/#links">連絡先</a></li><li>● <a href="/lite/#mutual-links">相互リンク</a></li></ul><hr><ul><li>● <a href="/lite/articles/">書いたもの</a></li><li>● <a href="/lite/history/">これまでの記録</a></li><li>● <a href="/lite/travel/">足跡マップ</a></li><li>● <a href="/">通常版へ戻る</a></li></ul><hr><p id="vc" class="vc" hidden></p><p class="mu">最終更新日：${esc(jstToday)}</p><div class="cl"><button type="button" id="cb">拍手する</button><p id="cm" class="cm" aria-live="polite"></p></div></nav><main id="top">${body}<hr><footer><span>最終更新日：${esc(jstToday)}</span><span>(C) 2025 - ${esc(year)} yonu</span></footer></main></div>${counterScript}</body></html>`;
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
