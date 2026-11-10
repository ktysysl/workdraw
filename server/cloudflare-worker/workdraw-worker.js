// WorkDraw publishing server — Cloudflare Worker  (WorkDraw yayın sunucusu)
// Needs / Gerekenler:  KV binding  PAGES   ·   Secret  PUBLISH_TOKEN
// What it does: stores the drawing page sent by WorkDraw and serves the phone page opened via QR code.
// Hidden (*) text is never part of the page; it is sent in a separate request once the PIN is correct.
// Ne yapar: WorkDraw'dan gelen çizim sayfasını saklar, QR ile açılan telefon sayfasını gösterir.
// Messages are Turkish when the browser's Accept-Language starts with "tr", otherwise English.

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, content-type',
  'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
};
// ---- language: Turkish for Accept-Language tr*, English otherwise ----
const M = {
  setup: ['Kurulum eksik: PAGES (KV) bağlantısı ve PUBLISH_TOKEN gizli değeri tanımlanmalı.', 'Setup incomplete: the PAGES (KV) binding and the PUBLISH_TOKEN secret must be defined.'],
  badToken: ['Yayın parolası yanlış', 'Wrong publishing password'],
  badReq: ['Geçersiz istek', 'Invalid request'],
  noData: ['Çizim verisi eksik', 'Drawing data is missing'],
  pinLen: ['PIN 4–32 karakter olmalı', 'The PIN must be 4–32 characters'],
  noSecret: ['Bu sayfada gizli bilgi yok', 'This page has no hidden information'],
  tooMany: ['Çok fazla yanlış deneme. 15 dakika sonra tekrar dene.', 'Too many wrong attempts. Try again in 15 minutes.'],
  pinWrong: ['PIN yanlış. Kalan deneme: ', 'Wrong PIN. Attempts left: '],
  running: ['WorkDraw yayın sunucusu çalışıyor.', 'WorkDraw publishing server is running.'],
  untitled: ['Çizim', 'Drawing'],
  nf: ['Sayfa bulunamadı', 'Page not found'],
  nfd: ['Bu bağlantı kaldırılmış ya da hatalı olabilir.', 'This link may have been removed or is incorrect.'],
  zoomOut: ['Uzaklaştır', 'Zoom out'], zoomIn: ['Yakınlaştır', 'Zoom in'],
  hiddenBtn: ['🔒 Gizli bilgiler', '🔒 Hidden information'], hideAgain: ['🔓 Tekrar gizle', '🔓 Hide again'],
  dlgH: ['Gizli bilgileri göster', 'Show hidden information'],
  dlgP: ['Sayfadaki * ile gizlenmiş bilgileri görmek için PIN gir.', 'Enter the PIN to see the information hidden with * on this page.'],
  cancel: ['Vazgeç', 'Cancel'], show: ['Göster', 'Show'],
  err: ['Hata', 'Error'], conn: ['Bağlantı kurulamadı', 'Could not connect'],
};
const langOf = (req) => (/^\s*tr\b/i.test(req.headers.get('accept-language') || '') ? 0 : 1);
const tx = (req, k) => M[k][langOf(req)];
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CORS },
  });

const enc = new TextEncoder();
const b64url = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const newId = () => b64url(crypto.getRandomValues(new Uint8Array(12))); // 16 characters, unguessable
const ID_RE = /^[A-Za-z0-9_-]{16}$/;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function hmacHex(key, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
  return [...sig].map((b) => b.toString(16).padStart(2, '0')).join('');
}
// compares two strings in constant time
async function same(a, b, key) {
  return (await hmacHex(key, 'cmp|' + a)) === (await hmacHex(key, 'cmp|' + b));
}
async function authed(req, env) {
  const h = req.headers.get('authorization') || '';
  const t = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!env.PUBLISH_TOKEN || !t) return false;
  return same(t, env.PUBLISH_TOKEN, env.PUBLISH_TOKEN);
}
const pinHash = (env, id, pin) => hmacHex(env.PUBLISH_TOKEN, 'pin|' + id + '|' + pin);

const MAX_TRY = 5, LOCK_S = 900;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (!env.PAGES || !env.PUBLISH_TOKEN) {
      return new Response(tx(req, 'setup'), { status: 500 });
    }

    // ---- owner operations ----
    if (path === '/api/ping') {
      if (!(await authed(req, env))) return json({ ok: false, hata: tx(req, 'badToken') }, 401);
      return json({ ok: true });
    }
    if (path === '/api/publish' && req.method === 'POST') {
      if (!(await authed(req, env))) return json({ ok: false, hata: tx(req, 'badToken') }, 401);
      let b;
      try { b = await req.json(); } catch (_) { return json({ ok: false, hata: tx(req, 'badReq') }, 400); }
      if (!b || typeof b.svg !== 'string' || !b.svg.startsWith('<svg')) return json({ ok: false, hata: tx(req, 'noData') }, 400);
      const secrets = b.secrets && typeof b.secrets === 'object' ? b.secrets : {};
      const nSec = Object.keys(secrets).length;
      const pin = typeof b.pin === 'string' ? b.pin : '';
      if (nSec && (pin.length < 4 || pin.length > 32)) return json({ ok: false, hata: tx(req, 'pinLen') }, 400);
      let id = typeof b.id === 'string' && ID_RE.test(b.id) ? b.id : '';
      if (id && !(await env.PAGES.get('p:' + id, 'text'))) id = ''; // deleted meanwhile: issue a new address
      let created = Date.now();
      if (id) { try { created = JSON.parse(await env.PAGES.get('p:' + id)).created || created; } catch (_) {} }
      else id = newId();
      const title = String(b.title || tx(req, 'untitled')).slice(0, 120);
      await env.PAGES.put('p:' + id, JSON.stringify({ title, svg: b.svg, sec: nSec, created, updated: Date.now() }));
      if (nSec) await env.PAGES.put('s:' + id, JSON.stringify({ ph: await pinHash(env, id, pin), secrets }));
      else await env.PAGES.delete('s:' + id);
      await env.PAGES.delete('f:' + id);
      return json({ ok: true, id, url: url.origin + '/t/' + id, gizli: nSec });
    }
    let m = path.match(/^\/api\/pages\/([A-Za-z0-9_-]{16})$/);
    if (m && req.method === 'DELETE') {
      if (!(await authed(req, env))) return json({ ok: false, hata: tx(req, 'badToken') }, 401);
      await Promise.all(['p:', 's:', 'f:'].map((p) => env.PAGES.delete(p + m[1])));
      return json({ ok: true });
    }

    // ---- visitor who scanned the QR code ----
    m = path.match(/^\/api\/unlock\/([A-Za-z0-9_-]{16})$/);
    if (m && req.method === 'POST') {
      const id = m[1];
      let b; try { b = await req.json(); } catch (_) { return json({ ok: false, hata: tx(req, 'badReq') }, 400); }
      const pin = typeof b.pin === 'string' ? b.pin.slice(0, 64) : '';
      const rec = await env.PAGES.get('s:' + id, 'json');
      if (!rec) return json({ ok: false, hata: tx(req, 'noSecret') }, 404);
      const fk = 'f:' + id;
      const tries = parseInt((await env.PAGES.get(fk)) || '0', 10);
      if (tries >= MAX_TRY) return json({ ok: false, hata: tx(req, 'tooMany') }, 429);
      if (!(await same(await pinHash(env, id, pin), rec.ph, env.PUBLISH_TOKEN))) {
        await env.PAGES.put(fk, String(tries + 1), { expirationTtl: LOCK_S });
        const left = MAX_TRY - tries - 1;
        return json({ ok: false, hata: left > 0 ? tx(req, 'pinWrong') + left : tx(req, 'tooMany') }, 401);
      }
      if (tries) await env.PAGES.delete(fk);
      return json({ ok: true, secrets: rec.secrets });
    }
    m = path.match(/^\/t\/([A-Za-z0-9_-]{16})$/);
    if (m && req.method === 'GET') {
      const rec = await env.PAGES.get('p:' + m[1], 'json');
      if (!rec) return page404(req);
      return viewer(m[1], rec, req);
    }
    if (path === '/') return new Response(tx(req, 'running'), { headers: { 'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex' } });
    return page404(req);
  },
};

function secHeaders(nonce) {
  return {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-store',
    'x-robots-tag': 'noindex, nofollow',
    'referrer-policy': 'no-referrer',
    'x-content-type-options': 'nosniff',
    'content-security-policy':
      `default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src data: blob:; script-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
  };
}
function page404(req) {
  const lg = langOf(req);
  const nonce = b64url(crypto.getRandomValues(new Uint8Array(12)));
  return new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + M.nf[lg] + '</title><body style="font-family:system-ui;padding:32px;text-align:center;color:#334"><h2>' + M.nf[lg] + '</h2><p>' + M.nfd[lg] + '</p>',
    { status: 404, headers: secHeaders(nonce) }
  );
}

function viewer(id, rec, req) {
  const lg = langOf(req), T = (k) => M[k][lg];
  const nonce = b64url(crypto.getRandomValues(new Uint8Array(12)));
  const lock = rec.sec > 0;
  const html = `<!doctype html><html lang="${lg ? 'en' : 'tr'}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow">
<title>${esc(rec.title)}</title>
<style>
:root{color-scheme:light dark;--bg:#eef1f6;--card:#fff;--ink:#1c2230;--mute:#5b6475;--line:#d5dae5;--acc:#2a56c6}
@media (prefers-color-scheme:dark){:root{--bg:#141925;--card:#1d2434;--ink:#e8ecf5;--mute:#9aa4b8;--line:#2f384c;--acc:#7da2ff}}
*{box-sizing:border-box}html,body{margin:0;height:100%}
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--ink);display:flex;flex-direction:column}
header{display:flex;align-items:center;gap:8px;padding:10px 12px calc(10px);background:var(--card);border-bottom:1px solid var(--line)}
h1{font-size:16px;margin:0;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
button{font:inherit;font-size:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:8px;padding:8px 12px;min-height:40px}
button.pri{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:600}
#stage{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:8px;background:#fff}
#stage svg{display:block;width:100%;height:auto;max-width:none}
.zb{display:flex;gap:6px}.zb button{padding:6px 10px;min-width:40px}
dialog{border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);width:min(340px,calc(100vw - 32px));padding:18px}
dialog::backdrop{background:rgba(10,14,22,.45)}
dialog h2{margin:0 0 6px;font-size:17px}dialog p{margin:0 0 12px;color:var(--mute);font-size:14px}
input{width:100%;font:inherit;font-size:18px;letter-spacing:.2em;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink)}
.row{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}
#err{color:#c0392b;font-size:13px;min-height:18px;margin-top:8px}
</style></head><body>
<header><h1>${esc(rec.title)}</h1><div class="zb"><button id="zo" aria-label="${T('zoomOut')}">−</button><button id="zi" aria-label="${T('zoomIn')}">+</button></div>
${lock ? '<button class="pri" id="lk">' + T('hiddenBtn') + '</button>' : ''}</header>
<div id="stage">${rec.svg}</div>
<dialog id="pd"><form method="dialog" id="pf"><h2>${T('dlgH')}</h2><p>${T('dlgP')}</p>
<input id="pin" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="PIN"><div id="err"></div>
<div class="row"><button type="button" id="pc">${T('cancel')}</button><button class="pri" type="submit" id="pg">${T('show')}</button></div></form></dialog>
<script nonce="${nonce}">
(function(){
var TXT=${JSON.stringify({ hidden: T('hiddenBtn'), again: T('hideAgain'), err: T('err'), conn: T('conn') })};
var ID=${JSON.stringify(id)},stage=document.getElementById('stage'),svg=stage.querySelector('svg'),zoom=1;
function setZ(z){zoom=Math.max(1,Math.min(6,z));svg.style.width=(zoom*100)+'%'}
document.getElementById('zi').onclick=function(){setZ(zoom*1.4)};document.getElementById('zo').onclick=function(){setZ(zoom/1.4)};
var lk=document.getElementById('lk'),pd=document.getElementById('pd'),pin=document.getElementById('pin'),err=document.getElementById('err'),orig={},open=false,timer=null;
function mask(){for(var k in orig){var g=svg.querySelector('g[data-m="'+CSS.escape(k)+'"]');if(g)g.innerHTML=orig[k]}orig={};open=false;if(lk){lk.textContent=TXT.hidden;lk.className='pri'}clearTimeout(timer)}
if(lk){
 lk.onclick=function(){if(open){mask();return}err.textContent='';pin.value='';pd.showModal();setTimeout(function(){pin.focus()},50)};
 document.getElementById('pc').onclick=function(){pd.close()};
 document.getElementById('pf').onsubmit=function(e){e.preventDefault();var b=document.getElementById('pg');b.disabled=true;err.textContent='';
  fetch('/api/unlock/'+ID,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({pin:pin.value})})
  .then(function(r){return r.json().then(function(j){return {r:r,j:j}})})
  .then(function(x){b.disabled=false;
    if(!x.j.ok){err.textContent=x.j.hata||TXT.err;return}
    var s=x.j.secrets;for(var k in s){var g=svg.querySelector('g[data-m="'+CSS.escape(k)+'"]');if(g){orig[k]=g.innerHTML;g.innerHTML=s[k]}}
    pin.value='';pd.close();open=true;lk.textContent=TXT.again;lk.className='';
    clearTimeout(timer);timer=setTimeout(mask,120000)})
  .catch(function(){b.disabled=false;err.textContent=TXT.conn})}
}
})();
</script></body></html>`;
  return new Response(html, { headers: secHeaders(nonce) });
}
