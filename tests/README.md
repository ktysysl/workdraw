# Testler

Playwright (Chromium) ile çalışan tarayıcı testleri. Uygulama tek dosya olduğu için test kopyasına `window.__t` kancası eklenir.

```
npm i playwright            # bir kez
python3 src/build.py        # web/workdraw.html ve app/index.html üretir
python3 tests/make_test_app.py      # Turkish test copy (WD_LANG=en for English; WD_OUTFILE=name.html to keep several)
cd tests
node t250/pt1.js $PWD/app.html     # proje sekmeleri
node t240/wa1.js $PWD/app.html     # çalışma alanı, sığdırma, çakışma
node t180/run.js $PWD/app.html     # eski paketler (run2…run5, tbl*, qr*, al*, rc, hop, brand…)
```

Dosyalar: `t152/` ve `t170/` ilk büyük paketler (menüler, çizim araçları, dışa aktarma), `t180/` tablo/QR/mimari/şablon testleri, `t240/` çalışma alanı (2.4.0), `t250/` proje sekmeleri (2.5.0), `t260/` ölçek kalıcılığı (2.6.1).

Ortam değişkenleri: `WD_APP` (uygulama klasörü, varsayılan `../../app`), `WD_OUT` (ekran görüntüsü klasörü, varsayılan `/tmp`).
Testler cwd = `tests/` iken çalıştırılmalıdır (bazı ekran görüntüsü yolları göreli). Dış ağ isteklerini keser; yalnızca yerel `app/` kütüphanelerini kullanır.

## Language (i18n) tests

The legacy suites assert Turkish texts, so they run against a Turkish copy (`WD_LANG=tr`, the default). `./run_all.sh [app_tr.html]` runs them all (3 in parallel; results in `/tmp/wd-res`). Several of the oldest suites (`t152/*`, `t170/menu`, `t180/qr*`) target UI that no longer exists or need extra npm modules; they fail identically with and without the language layer and are kept only for reference.

Language-layer suites (English copy: `WD_LANG=en WD_OUTFILE=app_en.html python3 make_test_app.py`):

```
node i18n/audit.js  $PWD/app_en.html [start|tpl|menu|sym|ref|ctx|dlg|fmt]   # looks for untranslated Turkish in English mode
node i18n/canary.js $PWD/app_en.html     # user content equal to a dictionary entry must never be translated
node i18n/coverage.js $PWD/app_en.html i18n/candidates.txt   # static: every extracted Turkish string changes in English mode (i18n/extract.js regenerates the candidates; needs `acorn`)
node i18n/switch.js $PWD/../web/workdraw.html     # default language, persistence, TR→EN→TR round trip (needs the plain web build)
python3 i18n/add.py < new-lines.tsv      # append dictionary lines (turkish<TAB>english[<TAB>context])
```
