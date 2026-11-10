# WorkDraw

Sistem ağacı, şema ve teknik çizim tahtası. Windows için Electron uygulaması (`.exe` kurulum dosyası); proje dosyaları `.wdf` uzantılıdır. Aynı uygulama tek bir HTML dosyası olarak tarayıcıda da çalışır.

Özellikler (kısaca): şekil/bağlantı tahtası, tablo, QR kod, mimari kroki, 688 sembol (elektrik, IT, broadcast, otomasyon…), katmanlar, Visio (.vsdx) içe/dışa aktarma, PNG/SVG/PDF çıktı, **çalışma alanları** (A0–A6, özel ölçü; sığdır/ger/taşı, çakışma kontrolü), **proje sekmeleri**, sayfayı QR ile telefondan açma.

Sürüm geçmişi: [RELEASES.md](RELEASES.md)

## Yapı

| Yol | İçerik |
| --- | --- |
| `main.js`, `preload.js` | Electron ana süreç ve köprü |
| `app/index.html` | Uygulamanın kendisi (tek dosya, derlenmiş) ve gömülü kütüphaneler |
| `build/` | Simgeler (uygulama ve `.wdf` dosya ikonu) |
| `server/cloudflare-worker/` | "Sayfayı yayınla" için Cloudflare Worker sunucusu |
| `server/fly/` | Aynı iş için Fly.io (Node) sunucusu, kurulum için `OKU-BENI.md` |

## Derleme (Windows kurulum dosyası)

```
npm install
npx electron-builder --win nsis --x64
```

Çıktı `dist/WorkDraw-Kurulum-<sürüm>.exe` olur. Hazır kurulum dosyaları **Releases** bölümündedir.

© 2026 Kutay Soysal

## Kaynak ve derleme zinciri

`app/index.html` ve `web/workdraw.html` elle düzenlenmez; `src/` içinden üretilir:

- `src/base/sistem-agaci-1.8.0.html` — 1.8.0 sürümünün temel arayüzü (tek dosya)
- `src/patches/*_patch.py`, `cat_*.js`, `reg.js` — sonraki özellikler (tablo, QR, sayfa yayını, çalışma alanı, proje sekmeleri, marka…) yama modülleri olarak
- `src/brand/` — logo ve amblem görselleri; `src/wrapper-head.html` — masaüstü sarmalayıcı sayfa
- `python3 src/build.py` hepsini sırayla uygular; sürüm numarası `package.json`'dan gelir
- Testler: [tests/README.md](tests/README.md)
