# WorkDraw yayın sunucusu — Fly.io kurulumu

Bu klasör, WorkDraw'daki "Sayfayı yayınla" özelliğinin sunucu tarafıdır (Cloudflare Worker ile aynı işi yapar).
QR okutan telefon sayfayı buradan açar; gizli yazılar PIN girilene kadar telefona hiç gönderilmez.

## Hazırlık (bir kez)
1. https://fly.io adresinde hesap aç (kayıtta kart isteyebilir).
2. Windows PowerShell'i aç ve flyctl'i kur:
   `iwr https://fly.io/install.ps1 -useb | iex`
   Sonra PowerShell'i kapatıp yeniden aç.
3. Giriş yap: `fly auth login` (tarayıcı açılır).

## Kurulum
Bu klasörü bir yere çıkar ve PowerShell'de içine gir: `cd C:\...\workdraw-fly`

1. Uygulamayı oluştur (adı benzersiz olmalı; "kutay" yerine kendi adını yaz):
   `fly launch --no-deploy --copy-config --name workdraw-kutay --region fra`
   (Sorarsa veritabanı vb. ekleme: hepsine "No" de.)
2. Veri diski oluştur (1 GB yeter):
   `fly volumes create workdraw_data --size 1 --region fra`
3. Yayın parolasını belirle (uzun ve rastgele bir şey yaz; WorkDraw'a aynısını gireceksin):
   `fly secrets set PUBLISH_TOKEN="BURAYA-UZUN-RASTGELE-PAROLA"`
4. Yayına al (tek makine, çünkü disk tek makineye bağlı):
   `fly deploy --ha=false`
5. Adresi kontrol et: tarayıcıda `https://workdraw-kutay.fly.dev` aç.
   "WorkDraw yayın sunucusu çalışıyor." yazısını görmelisin.

## WorkDraw'da
Dosya → Sayfayı yayınla… → Sunucu adresi: `https://workdraw-kutay.fly.dev`,
Yayın parolası: 3. adımdaki parola → "Bağlantıyı dene" → PIN yaz → Yayınla.

## Bilmen gerekenler
- Makine kullanılmayınca durur (maliyeti düşürmek için). QR'ı uzun süre sonra ilk okutan 2–5 saniye bekleyebilir;
  sonra hızlıdır. Beklemeyi istemezsen `fly.toml` içinde `min_machines_running = 1` yap ve `fly deploy --ha=false` çalıştır.
- Güncelleme (kod değişirse): klasörde `fly deploy --ha=false`.
- Yayın parolasını değiştirmek: `fly secrets set PUBLISH_TOKEN="yeni"` ve WorkDraw'da yeni parolayı gir.
  (PIN'ler parolaya bağlı saklandığı için parola değişince eski yayınların PIN'i çalışmaz; sayfaları yeniden yayınla.)
- Kaldırmak: `fly apps destroy workdraw-kutay`
