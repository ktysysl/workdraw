// WorkDraw yayın sunucusu — Fly.io (Node) sürümü
// Aynı Worker kodunu (worker.mjs) çalıştırır; depolama için diskteki bir klasörü (Fly Volume) kullanır.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import worker from './worker.mjs';

// Cloudflare KV'ye benzeyen, dosya tabanlı basit depo
class FileKV {
  constructor(dir) { this.dir = dir; fs.mkdirSync(dir, { recursive: true }); }
  file(key) {
    // anahtar yalnızca harf, rakam, : _ - içerir; yine de dosya adını güvenli hale getir
    const safe = String(key).replace(/[^A-Za-z0-9:_-]/g, '_').replace(/:/g, '__');
    return path.join(this.dir, safe + '.json');
  }
  async get(key, type) {
    let raw;
    try { raw = JSON.parse(await fs.promises.readFile(this.file(key), 'utf8')); } catch (_) { return null; }
    if (raw.exp && raw.exp < Date.now()) { fs.promises.unlink(this.file(key)).catch(() => {}); return null; }
    return type === 'json' ? JSON.parse(raw.v) : raw.v;
  }
  async put(key, value, opt) {
    const f = this.file(key), tmp = f + '.' + crypto.randomBytes(4).toString('hex') + '.tmp';
    const exp = opt && opt.expirationTtl ? Date.now() + opt.expirationTtl * 1000 : 0;
    await fs.promises.writeFile(tmp, JSON.stringify({ v: String(value), exp }));
    await fs.promises.rename(tmp, f); // yarım dosya kalmasın
  }
  async delete(key) { await fs.promises.unlink(this.file(key)).catch(() => {}); }
}

const MAX_BODY = 30 * 1024 * 1024;

export function start({ port = 8080, dataDir = '/data', token = process.env.PUBLISH_TOKEN } = {}) {
  const env = { PAGES: new FileKV(dataDir), PUBLISH_TOKEN: token };
  const srv = http.createServer(async (req, res) => {
    try {
      const chunks = []; let size = 0;
      for await (const c of req) { size += c.length; if (size > MAX_BODY) { res.writeHead(413).end('Çok büyük'); return; } chunks.push(c); }
      const proto = (req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
      const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost';
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) if (v != null && k !== 'host' && !k.startsWith(':')) headers.set(k, Array.isArray(v) ? v.join(', ') : v);
      const r = new Request(`${proto}://${host}${req.url}`, {
        method: req.method, headers,
        body: ['GET', 'HEAD'].includes(req.method) || !chunks.length ? undefined : Buffer.concat(chunks),
      });
      const out = await worker.fetch(r, env);
      res.writeHead(out.status, Object.fromEntries(out.headers));
      res.end(Buffer.from(await out.arrayBuffer()));
    } catch (e) {
      console.error(e);
      if (!res.headersSent) res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Sunucu hatası');
    }
  });
  return new Promise((ok) => srv.listen(port, '0.0.0.0', () => ok({ srv, env })));
}

if (process.argv[1] && process.argv[1].endsWith('server.mjs')) {
  if (!process.env.PUBLISH_TOKEN) { console.error('PUBLISH_TOKEN tanımlı değil.'); process.exit(1); }
  start({ port: +process.env.PORT || 8080, dataDir: process.env.DATA_DIR || '/data' })
    .then(() => console.log('WorkDraw yayın sunucusu çalışıyor'));
}
