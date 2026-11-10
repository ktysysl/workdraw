# Testler

Playwright (Chromium) ile çalışan tarayıcı testleri. Uygulama tek dosya olduğu için test kopyasına `window.__t` kancası eklenir.

```
npm i playwright            # bir kez
python3 src/build.py        # web/workdraw.html ve app/index.html üretir
python3 tests/make_test_app.py
cd tests
node t250/pt1.js $PWD/app.html     # proje sekmeleri
node t240/wa1.js $PWD/app.html     # çalışma alanı, sığdırma, çakışma
node t180/run.js $PWD/app.html     # eski paketler (run2…run5, tbl*, qr*, al*, rc, hop, brand…)
```

Dosyalar: `t152/` ve `t170/` ilk büyük paketler (menüler, çizim araçları, dışa aktarma), `t180/` tablo/QR/mimari/şablon testleri, `t240/` çalışma alanı (2.4.0), `t250/` proje sekmeleri (2.5.0).

Ortam değişkenleri: `WD_APP` (uygulama klasörü, varsayılan `../../app`), `WD_OUT` (ekran görüntüsü klasörü, varsayılan `/tmp`).
Testler cwd = `tests/` iken çalıştırılmalıdır (bazı ekran görüntüsü yolları göreli). Dış ağ isteklerini keser; yalnızca yerel `app/` kütüphanelerini kullanır.
