# WorkDraw

**English** · [Türkçe](#türkçe)

A diagram, system-tree and technical drawing board. It ships as an Electron app for Windows (`.exe` installer; project files use the `.wdf` extension) and the very same app also runs in a browser as a single HTML file.

**Languages:** the interface is available in **English** and **Turkish**. Switch at any time from *View → Türkçe / English* (or the TR / EN buttons at the top right of the start screen); no restart needed. On first launch the system language is used (Turkish → Turkish, anything else → English). What you draw (box text, board / layer / project / area names) is never translated.

Features in short: shape and connector board, tables, QR codes, architectural sketching, 688 symbols (electrical, IT, broadcast, automation…), layers, Visio (`.vsdx`) import / export, PNG / SVG / PDF output, **work areas** (A0–A6, custom sizes; fit / stretch / move, overlap check), **project tabs**, and publishing a page that opens on a phone via QR code.

Release notes: [RELEASES.en.md](RELEASES.en.md) (English) · [RELEASES.md](RELEASES.md) (Türkçe)

## Layout

| Path | Contents |
| --- | --- |
| `main.js`, `preload.js` | Electron main process and bridge (dialogs follow the app language) |
| `app/index.html` | The app itself (single compiled file) with embedded libraries |
| `web/workdraw.html` | Browser build of the same app |
| `build/` | Icons (app icon and `.wdf` file icon) |
| `server/cloudflare-worker/` | Cloudflare Worker server for “Publish page” |
| `server/fly/` | The same server for Fly.io (Node); setup in `README.md` (English) / `OKU-BENI.md` (Türkçe) |
| `src/` | Sources and build chain (see below) |
| `tests/` | Playwright test suites (see `tests/README.md`) |

## Build (Windows installer)

```
npm install
npx electron-builder --win nsis --x64
```

The output is `dist/WorkDraw-Setup-<version>.exe` (the installer follows the system language: Turkish or English). Ready-made installers are published in the public [downloads repository](https://github.com/ktysysl/workdraw-app/releases); this repository holds the source and is private.

## Source and build chain

`app/index.html` and `web/workdraw.html` are not edited by hand; they are generated from `src/`:

- `src/base/sistem-agaci-1.8.0.html`: the base UI of version 1.8.0 (single file)
- `src/patches/*_patch.py`, `cat_*.js`, `reg.js`: later features (tables, QR, page publishing, work areas, project tabs, brand…) as patch modules
- `src/i18n/en.tsv` + `src/patches/i18n_patch.py` + `i18n_runtime.js`: the language layer. The source strings are Turkish; `en.tsv` maps them to English (`turkish<TAB>english[<TAB>CSS-context]`). The runtime translates the DOM on the fly, so adding another language means adding another dictionary column of this file and a locale entry
- `src/brand/`: logo and emblem artwork; `src/wrapper-head.html`: desktop wrapper page
- `python3 src/build.py` applies everything in order; the version number comes from `package.json`
- Tests: [tests/README.md](tests/README.md)

## License

WorkDraw is licensed under the [Apache License 2.0](LICENSE). Copyright © 2026 Kutay Soysal. Third-party libraries bundled in `app/` keep their own licenses, listed in [NOTICE](NOTICE). The name “WorkDraw” and its logo are not covered by the license.

---

<a id="türkçe"></a>

# WorkDraw (Türkçe)

Sistem ağacı, şema ve teknik çizim tahtası. Windows için Electron uygulaması (`.exe` kurulum dosyası); proje dosyaları `.wdf` uzantılıdır. Aynı uygulama tek bir HTML dosyası olarak tarayıcıda da çalışır.

Özellikler (kısaca): şekil/bağlantı tahtası, tablo, QR kod, mimari kroki, 688 sembol (elektrik, IT, broadcast, otomasyon…), katmanlar, Visio (.vsdx) içe/dışa aktarma, PNG/SVG/PDF çıktı, **çalışma alanları** (A0–A6, özel ölçü; sığdır/ger/taşı, çakışma kontrolü), **proje sekmeleri**, sayfayı QR ile telefondan açma.

Arayüz **Türkçe** ve **English**: *Görünüm → Türkçe / English* menüsünden ya da açılış ekranının sağ üstündeki TR / EN düğmelerinden, yeniden başlatmadan değişir. İlk açılışta sistem dili kullanılır. Çizdiklerin (kutu yazıları, tablo / katman / proje / alan adları) hiçbir zaman çevrilmez.

Sürüm geçmişi: [RELEASES.md](RELEASES.md) (Türkçe) · [RELEASES.en.md](RELEASES.en.md) (English)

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

Çıktı `dist/WorkDraw-Setup-<sürüm>.exe` olur. Hazır kurulum dosyaları herkese açık [indirme deposunda](https://github.com/ktysysl/workdraw-app/releases) yayınlanır; bu depo kaynak kodu tutar ve özeldir.

## Kaynak ve derleme zinciri

`app/index.html` ve `web/workdraw.html` elle düzenlenmez; `src/` içinden üretilir:

- `src/base/sistem-agaci-1.8.0.html` — 1.8.0 sürümünün temel arayüzü (tek dosya)
- `src/patches/*_patch.py`, `cat_*.js`, `reg.js` — sonraki özellikler (tablo, QR, sayfa yayını, çalışma alanı, proje sekmeleri, marka…) yama modülleri olarak
- `src/i18n/en.tsv` + `src/patches/i18n_patch.py` + `i18n_runtime.js` — dil katmanı: kaynak metinler Türkçedir, `en.tsv` İngilizce karşılıklarını verir; çalışma zamanı arayüzü anında çevirir
- `src/brand/` — logo ve amblem görselleri; `src/wrapper-head.html` — masaüstü sarmalayıcı sayfa
- `python3 src/build.py` hepsini sırayla uygular; sürüm numarası `package.json`'dan gelir
- Testler: [tests/README.md](tests/README.md)

## Lisans

WorkDraw, [Apache License 2.0](LICENSE) ile lisanslanmıştır. Telif © 2026 Kutay Soysal. `app/` içindeki üçüncü taraf kütüphaneler kendi lisanslarını korur; [NOTICE](NOTICE) dosyasında listelenmiştir. “WorkDraw” adı ve logosu lisans kapsamında değildir.
