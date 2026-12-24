# WorkDraw sürüm notları

Masaüstü (Windows .exe, Electron) + tarayıcı sürümü. Proje dosyası: `.wdf` (eski `.cbs` ve `.json` açılır; kaydedince aynı adla `.wdf` olur).

## 2.13.0 (24 Aralık 2026)
- **Grup tek köşesinden boyutlandırılıyor.** Grubu seçince çerçevenin sağ alt köşesinde bir tutamaç çıkıyor; sürükleyince gruptaki her şey aynı oranda büyüyüp küçülüyor, oran yüzde olarak yazıyor.
  - Kutular, semboller, cihaz blokları, tablolar, resimler, **yazılar**, çizgi kalınlıkları, oklar, dirsekler ve köşe yuvarlaklıkları birlikte ölçekleniyor; satır düzeni ve bağlantılar değişmiyor.
  - Kilitli öğe içeren grupta tutamaç çıkmıyor. 800'den çok öğeli grupta sürüklerken yalnız çerçeve görünüyor, bırakınca uygulanıyor.
- **Tek öğede de yazı birlikte ölçekleniyor.** Köşeden büyütüp küçültünce yazı da büyüyüp küçülüyor. Yalnız genişletince ya da yalnız uzatınca yazı aynı kalıyor.
  - **Shift**: en–boy oranı korunur. **Alt**: yazı boyutu aynı kalır.
- **Serbest çizgiler artık gruba giriyor.** Önceden gruplayınca dışarıda kalıyor, grup taşınınca yerinde duruyorlardı. Gruptaki çizgiye ilk tık grubu, ikinci tık çizgiyi seçiyor.
- Kalabalık tabloda 60'tan çok öğe seçiliyken bağlantı noktaları çizilmiyor.
- Test: `tests/t350/resize.js`.

## 2.12.0 (22 Aralık 2026)
- **89 yeni sembol.** Gerçek bir yayın tesisi Visio çiziminde geçip WorkDraw'da olmayan cihaz, parça ve işaretler, tamamlayıcılarıyla birlikte eklendi (hepsi kendi çizimimiz, marka adı yok).
  - **Broadcast (8 → 67):** 40 cihaz bloğu (CCU, kamera, playout, CG, görüntü mikseri, ana kumanda, SDI router 12 / 32 / 96, video patch, multiviewer, frame senkronizör, up/down/cross ve HDMI / SDI dönüştürücüler, scan converter, ses gömücü / ayırıcı, dağıtıcılar, modüler kasa, encoder, decoder, IRD, IP decoder, bonding alıcısı, yazılım mikseri, ingest, videowall sunucusu, LED işlemcisi, WFM, ses monitörü, ses mikseri, senkron üreteci, genel cihaz) ve 19 küçük sembol (Jimmy jib, stüdyo ve PTZ kamera, prompter, LED duvar, SMPTE fiber, sinyal etiketleri…).
  - **IT (20 → 34):** iş istasyonu, klavye, fare, CPU, RAM, SSD, HDD, ekran kartı, DisplayPort, HDMI, RJ45, USB, SFP, ağ bağlantısı.
  - **Yeni kategori: Akış şeması, işaret (16):** gecikme, belge, elle giriş, sayfa dışı bağlantı, çarpı, onay, soru, dikkat, eksen çizgisi, ağaç dalları, dama tarama…
- **Cihaz bloklarının her girişi ve çıkışı gerçek bir bağlantı noktası.** Bloğa **çift tıklayınca** (ya da sağ tık → *Cihazı düzenle*) ad, marka / konum, IP / not ve port adları değişiyor; port sayısı 200'e kadar ayarlanıyor. Portlar değişince bağlı kablolar kendi portunda kalıyor.
  - Blok kenarından büyütülüp küçültülüyor, *Dolgu* gövde rengini değiştiriyor. PNG, PDF ve SVG çıktısında aynen çıkıyor; Visio'ya resim olarak gidiyor, WorkDraw'a geri alınınca yine düzenlenebiliyor.
- Test: `tests/t340/device.js`.

## 2.11.0 (22 Aralık 2026)
- **Kalabalık projelerde takılma giderildi.** Binlerce öğeli gerçek bir Visio çizimiyle (yaklaşık 6.700 öğe, 2.500 çizgi) ekran kartsız test ortamında ölçüldü:
  - Kutuya tıklayıp seçmek 9–15 kat, fareyle üzerinde gezinmek 2–6 kat, sürüklemek 2–3,5 kat, kaydırmak 1,5–3,5 kat hızlandı.
  - **Neden yavaştı:** her kutu, görünmese bile dört bağlantı noktası, boyutlandırma tutamacı ve bağlantı simgesiyle birlikte çiziliyordu; ekran dışındaki kutular da her karede işleniyor, sürüklerken bütün çizim baştan hesaplanıyordu.
  - Artık 400'den çok öğesi olan tablolarda ekran dışındakiler çizilmiyor, bağlantı noktaları yalnız üzerine gelince çiziliyor, sürüklerken yalnız taşınan öğeler ve onlara değen çizgiler yeniden hesaplanıyor. Görüntü değişmedi.
- **Shift + fare tekerleği** sayfayı sağa / sola kaydırıyor.
- **Otomatik kaydetme** (Windows sürümü): dosyası olan projeler, değişiklikten yaklaşık 10 saniye sonra ve pencereden çıkınca kendiliğinden `.wdf` dosyasına kaydediliyor.
  - Başlangıçta açık; *Dosya → Otomatik kaydet* ile kapatılıyor, seçim hatırlanıyor. Durum sekme şeridinin sağında yazıyor (“Kaydedildi 14:32”).
  - Hiç kaydedilmemiş projede pencere açmıyor: önce bir kez Ctrl+S gerekiyor. Eski `.cbs` / `.json` projeleri de ilk elle kayıttan sonra kapsama giriyor.
  - Dosya başka bir yerde değişmişse ya da yerinde yoksa üzerine yazmıyor, durup haber veriyor.
- Patch panel etiket sayfasındaki değişiklikler de artık “kaydedilmedi” sayılıyor.
- Test: `tests/t330/perf.js`, `tests/t330/autosave.js`.

## 2.10.0 (22 Aralık 2026)
- **Büyük Visio çizimleri artık karışmadan, Visio'daki yerleşimiyle açılıyor.**
  - **Neden karışıyordu:** içe aktarma 20 px'ten küçük her kutuyu 20 px'e büyütüyor, sığmayan yazı da kutuyu uzatıyordu. Sık yerleşimli çizimlerde kutular birbirinin üstüne biniyordu. Artık kutular Visio'daki gerçek boyutunda kalıyor; yazı sığmazsa kutu büyümüyor, yazı biraz küçülüyor.
  - **Çizgi uçları yerinde kalıyor.** Önceden en yakın kutunun kenar ortasına çekiliyordu. Kutunun kenarına değen uçlar kutuya bağlanıyor ve kutuyla birlikte taşınıyor.
  - **Grupların içindeki yazılar geliyor.** Yazı içeren gruplar düzenlenebilir parçalar olarak, gruplu açılıyor. Yazısız çizimler tek resim olarak kalıyor.
  - Döndürülmüş yazılar, ana şekilden gelen resimler (ör. kamera simgeleri), nokta biçimli çizgi uçları, çizgi yazıları, Visio'nun numaralı renkleri ve stilden gelen çizgi/dolgu ayarları da geliyor. Kılavuz çizgileri ve gizli katmanlar alınmıyor.
  - Şekillerin üstünden geçen çizgiler ve nokta uçlu çizgiler “Üst çizgiler” katmanına konuyor.
- **Büyük çizimlerde hız**: binlerce öğeli çizimde ekran yenilemesi yaklaşık 10 kat hızlandı.
- Yazı tiplerine Calibri eklendi (bilgisayarda yüklüyse kullanılır).
- Bilinen sınırlar: önceden içe aktarılmış projeler kendiliğinden düzelmez, .vsdx dosyasını yeniden içe aktarmak gerekir. Visio'nun degrade ve yarı saydam desen dolguları sadeleştirilir.
- Test: `tests/t320/visio.js`.

## 2.9.2 (1 Aralık 2026)
- **Dirsek koyarken çizgi artık çevreleyen çerçeveye bağlanmıyor.** 2.9.1'de şeklin *içine* tıklamak da bağlantı sayılıyordu; büyük bir çerçevenin (kapsayıcı kutunun) içinde dirsek koymak için tıklayınca çizgi o çerçeveye bağlanıyordu. Artık şeklin içi hedef değil: çizgi yalnız bir **noktaya / bağlantı noktasına** ya da şeklin **kenarına** (içeriden ya da dışarıdan en çok 8 ekran pikseli) tıklayınca bağlanıyor. Başka her yere tıklamak dirsek (köşe noktası) koyuyor.
- Test: `tests/t310/line.js` (çerçeve içinde dirsek senaryosu eklendi).

## 2.9.1 (1 Aralık 2026)
- **Elle çizgi çizerken artık kendiliğinden bağlanmıyor.** Önceden imleç bir kutuya 40 px kadar yaklaşınca çizgi o kutunun bağlantı noktasına “zıplıyor”, tıklayınca da oraya bağlanıyordu. Artık:
  - Çizginin önizlemesi her zaman imleci izliyor (seçili açı kuralıyla: 90° / 45°, Shift ile değişir).
  - Bağlanacak bir yerin üstündeyken yalnız küçük bir **halka** o noktayı gösteriyor; çizgi oraya çekilmiyor.
  - Bağlantı yalnız **tıklayınca** (sürükleyerek çiziyorsan bırakınca) ve imleç bir **noktanın / bağlantı noktasının üstündeyse, şeklin kenarındaysa** (en çok 8 ekran pikseli) ya da **şeklin içindeyse** oluyor. Biraz uzağa tıklamak bağlamak yerine köşe noktası ekliyor.
  - Çizgiye başlarken de aynı kural geçerli: bir kutunun yakınından (ama kenarından değil) başlayan çizgi o kutudan değil, tıkladığın yerden başlıyor.
  - Çizgi uçlarını sürükleyip başka kutuya taşırken de aynı kural geçerli.
- Test: `tests/t310/line.js`.

## 2.9.0 (26 Kasım 2026)
- **İçeri alınan resimlere opaklık ayarı.** Bir resim (JPG, PNG vb.) seçince biçim çubuğunda **Opaklık** sürgüsü çıkar (%5–%100, 5'er adım). Sürüklerken canlı görünür; bırakınca tek adımda geri alınır. Birden çok resim seçiliyse hepsine birlikte uygulanır. Ekranda, PNG / PDF / yazdırmada, SVG çıktısında ve yayınlanan sayfada görünür; `.wdf` dosyasına kaydedilir. Visio'ya resim zaten görüntü olarak gittiği için opaklık görüntüye işlenmiş olarak gider.
- **Tablo hücresi resimleri** için de aynı sürgü çalışır: resimli hücreleri seçince Opaklık çıkar.
- Kilitli resimlerde opaklık değişmez (uyarı çıkar, sürgü eski değerine döner).
- Test: `tests/t300/opacity.js`.

## 2.8.0 (24 Kasım 2026)
- **Tablo hücreleri tek tek biçimlendirilebiliyor.**
  - **Hücre seçimi**: tabloyu seç, sonra bir hücreye tıkla (Word / PowerPoint'teki gibi). **Shift+tık** aralık seçer; ok tuşları seçili hücreyi değiştirir (Shift+ok aralığı genişletir), Tab sonraki hücreye geçer, **Esc** hücre seçimini bırakır (tablo seçili kalır). Seçiliyken yazmaya başlamak ya da Enter / F2 o hücreyi düzenler; **Delete** yalnız seçili hücrelerin yazısını siler (tabloyu değil).
  - **Biçim çubuğu seçili hücrelere uygulanır**: Dolgu, Yazı rengi, Kalın (K) ve **Tarama** (desen, renk, aralık, kalınlık). Hücre seçili değilken tüm tabloya uygulanır.
  - **Hücreye resim**: biçim çubuğundaki **Hücre resmi** düğmesi ya da sağ tık → **Hücre → Resim ekle…**. “Hücreye sığdır” (tamamı görünür) ya da “Hücreyi doldur (kırp)” seçilir; resim yazının altında durur. Resim proje dosyasına kaydedilir, kopyala-yapıştırla (başka projeye de) taşınır.
  - Sağ tık → **Hücre** menüsü: dolgu rengi, yazı rengi, kalın, tarama, resim ekle / değiştir / kaldır, hücre biçimini temizle, satırı / sütunu / tüm hücreleri seç.
  - **Başlık satırı rengi artık değişiyor**: başlık hücrelerini seçip Dolgu ile istediğin rengi ver. Hücre seçmeden tüm tabloya dolgu verirsen başlık satırı da aynı renk olur (eski davranışta başlık hep açık maviydi ve yalnız gizli bir menüden değişiyordu).
  - Satır / sütun ekleyip silince hücre biçimleri hücreleriyle birlikte kayar. Geri al tek adımda çalışır.
- **Hata düzeltmesi: tablolar PNG, PDF ve yazdırmada boş çıkıyordu.** Yalnız dış çerçeve çiziliyor, hücre çizgileri, yazılar ve başlık rengi gelmiyordu. Artık hepsi (hücre dolgusu, tarama, resim dahil) çıkıyor. SVG dışa aktarma zaten doğruydu; o da hücre biçimlerini içeriyor. Visio'ya hücre dolgusu, yazı rengi ve kalınlık gider; tarama ve hücre resimleri gitmez.
- Siyah-beyaz yazdırmada hücre dolguları beyaz, tarama ve hücre yazıları siyah olur.
- Test: `tests/t290/cells.js`.

## 2.7.1 (23 Kasım 2026)
- **Katman düzeltmeleri.**
  - **Çizgiler artık katman sırasına uyuyor.** Önceden tüm çizgiler, hangi katmanda olurlarsa olsunlar, tek bir düzlemde çiziliyordu. Bu yüzden üst katmandaki bir çizgi alt katmandaki şekillerin altında kalıyordu. Artık her katman kendi çizgilerini taşıyor: üst katmandaki çizgi alt katmandaki şeklin üstünde, alt katmandaki çizgi üst katmandaki şeklin altında. Aynı katmanın içinde çizgiler yine o katmanın şekillerinin altında kalıyor. Tek katmanlı çizimlerde değişiklik yok. Ekran, PNG/PDF/yazdırma ve SVG çıktısı aynı sırayı kullanıyor.
  - **Öne getir / arkaya gönder (Ctrl+] / Ctrl+[) tek basışta çalışıyor.** Önceden adım, başka katmandaki öğelerle de yer değiştiriyordu. Bu yüzden ekranda hiçbir şey değişmiyor, birkaç kez basmak gerekiyordu. Artık yalnız aynı katmanda ve üst üste binen öğelerin arasında hareket ediyor. Üstte (ya da altta) çakışan öğe yoksa “Zaten en önde / en arkada” deniyor. Altlık gibi “kabloların arkasında” duran katmanlarda da doğru sırayla çalışıyor.
  - **Serbest çizgiyi katmana taşımak uç noktalarını da taşıyor.** Önceden yalnız çizgi taşınıyor, uç noktaları eski katmanda kalıyordu. Bu yüzden eski katman gizlenince çizgi de kayboluyordu. Birbirine bağlı çok parçalı serbest çizgiler bütün olarak taşınıyor.
  - **“Bu katmandakileri seç” serbest çizgileri de seçiyor**, böylece katman içeriği eksiksiz başka katmana taşınabiliyor. Katman panelindeki öğe sayısı serbest çizgileri de sayıyor.
  - **Yapıştırma / çoğaltma**: kopyalanan öğenin katmanı bu arada gizlendiyse, kilitlendiyse ya da başka projeden geliyorsa yapıştırılan öğe artık görünmez/kilitli katmana değil, etkin katmana gidiyor.
- Test: `tests/t280/layers.js`.

## 2.7.0 (18 Kasım 2026)
- **Şekillerin içine tarama dolgusu.** Şekil seçilince biçim çubuğundaki yeni **Tarama** menüsünden desen seçilir: eğik (/), ters eğik (\), çapraz tarama (×), kare ızgara (+), yatay, dikey ve noktalı. Tarama, dolgu renginin üstüne çizilir (dolgu rengi arka plan olarak kalır). Tarama rengi, aralığı (çok sık → çok seyrek) ve çizgi kalınlığı ayrı ayrı seçilebilir. Ekranda, PNG/PDF/yazdırma ve SVG dışa aktarmada görünür; `.wdf` dosyasında saklanır, geri al / kopyala-yapıştır ile uyumludur. Siyah-beyaz yazdırmada tarama siyah olur. Tarama yeni çizilen şekillere otomatik taşınmaz. Semboller ve görseller için tarama yoktur. (Visio .vsdx dışa aktarmada tarama düz dolgu olarak çıkar.)
- **İnce hareket: şekiller, çizgiler ve noktalar artık 10 px'lik adımlarla atlamıyor.** Sürükleme, çizgi/bölüm taşıma, boyutlandırma ve yeni öğe yerleştirme fare hassasiyetinde (0,1 px) çalışır; fare 3 px giderse şekil de 3 px gider. Taşıma eşiği 4 px'ten 2 px'e indi. Eski 10 px'lik davranış **Arka plan menüsünde “Izgaraya yapış”** işaretiyle geri açılır (seçim hatırlanır). Akıllı kılavuzlar (diğer öğelere hizalama mıknatısı) aynen duruyor; geçici kapatmak için sürüklerken Alt basılı tutulur.
- Testler: `tests/t270/hatch.js`, `tests/t270/move.js`.

## 2.6.1 (18 Kasım 2026)
- **Hata düzeltmesi: çizim ölçeği artık dosyayla birlikte açılıyor.** Bir tahtanın ölçeği (cetvele sağ tık → 1:25, 1:50…) `.wdf` dosyasına yazılıyordu ama dosya açılırken okunmuyor, tahta 1:1'e dönüyordu. Ölçeğe bağlı mimari kroki öğeleri (kapı, pencere, duvar kalınlığı, ölçü çizgisi, oda alanı) bu yüzden yanlış boyutta görünüyordu. Artık ölçek kayıtlı kalıyor ve geri yükleniyor.
- İngilizce modda ızgara/jak hücrelerinin ekran okuyucu etiketi (“Jak 28”) “Jack 28” olarak çevriliyor.
- Test: `tests/t260/scale.js` (ölçek kaydet → aç → aynı ölçek).

## 2.6.0 (10 Kasım 2026)
- **İngilizce arayüz** (Türkçe'nin yanında). *Görünüm → Türkçe / English* menüsü ya da açılış ekranının sağ üstündeki TR / EN düğmeleri tüm uygulamayı anında değiştirir: yeniden başlatma yok, seçim hatırlanır. İlk açılışta sistem diline bakılır (Türkçe → Türkçe, diğerleri → İngilizce). Masaüstü uygulamanın kendi pencereleri (kaydet / aç / dışa aktar, “değişiklikler kaydedilsin mi?”, hata kutuları, pencere başlığı) da aynı dili izler.
  - **Çevrilenler**: menüler, düğmeler, ipuçları, pencereler, bildirimler ve hata iletileri, tüm açılış ekranı şablonları ve örnek projeler, 688 sembolün adı ve açıklaması, sembol sözlüğü, teknik tablolar, hesaplar, QR hazır metinleri, çalışma alanı / çakışma kontrolü metinleri.
  - **Hiçbir zaman çevrilmeyenler**: senin çizdiğin ve adlandırdığın her şey: kutu yazıları, tablo hücreleri, tablo / katman / proje / alan adları, bağlantı yazıları. Yalnız *uygulamanın senin için oluşturduğu varsayılanlar* geçerli dili izler: şablon ve sembol eklerken gelen yazılar ve “Tablo 2”, “Katman 1”, “Adsız proje” gibi varsayılan adlar (Türkçe oluşturulmuş varsayılan ad İngilizce modda İngilizce görünür; dosyadaki değer değişmez).
  - **Çıktılar oluşturulduğu andaki dili izler**: Excel yük tablosu (sayfa adları, başlıklar, tür etiketleri), baskı / PDF sayfa altbilgisi, varsayılan dosya adları, QR hazır metinleri (Cihaz / IP / Konum / Seri no), dışa aktarmaya giden sembol adları. İngilizce modda sayılar ondalık nokta kullanır.
  - **Yayın sunucusu** (Cloudflare Worker / Fly.io): sunucu iletileri ve telefon sayfası, tarayıcının `Accept-Language` başlığına göre Türkçe ya da İngilizce olur. Var olan kurulumlar aynen çalışır; sunucuyu güncellemek isteğe bağlıdır (yalnız İngilizce telefon sayfası için gerekir).
  - Dosya biçimi değişmedi: `.wdf` dosyaları iki dil arasında sorunsuz taşınır.
- **Depo herkese açık yayın için hazırlandı**: İngilizce öncelikli `README.md`, `RELEASES.en.md`, Fly.io sunucusu için İngilizce kurulum kılavuzu (`server/fly/README.md`). Dil katmanı: `src/i18n/en.tsv` (Türkçe → İngilizce sözlük) + `src/patches/i18n_patch.py` + `i18n_runtime.js`.
- Test: çıkarılan 3.489 Türkçe metnin statik kapsam taraması; dinamik İngilizce denetim (açılış ekranı, her şablon, her menü öğesi, her sembol, başvuru pencereleri, bağlam menüleri, pencereler); “kanarya” testi (kullanıcı içeriği sözlükteki bir metne eşit olsa bile çevrilmez: sekmeler, katmanlar, alanlar, bağlantılar, bildirimler); mevcut paketler Türkçe modda, dil katmansız yapıyla karşılaştırılarak.
- Bilinen sınırlar (dil): Windows kurulum sihirbazı sistem dilini izler (Türkçe / İngilizce) ve kurulum dosyasının adı artık `WorkDraw-Setup-<sürüm>.exe`; İngilizce modda sembol ve şablon araması hem Türkçe hem İngilizce adlarla eşleşir; teknik tablolardaki bazı değerler (DIN alıntılarındaki ondalık virgüller gibi) özgün yazımıyla kalır.

## 2.5.0 (5 Kasım 2026)
- **Proje sekmeleri (üstte)**: pencerenin en üstünde tarayıcı gibi bir sekme şeridi; her sekme ayrı bir **açık proje**. (Alttaki "Tablolar" sekmeleri hâlâ bir projenin içindeki tablolardır.) Her projenin kendi geri alma geçmişi, dosya yolu, "kaydedilmemiş" noktası ve çalışma alanları vardır; sekme değiştirince çizim kaldığı yerden (yakınlaştırma dahil) açılır.
  - **+ düğmesi / Dosya → Yeni proje**: açılan pencerede proje adı, **çalışma alanı** (Yok, A0–A6, B4, B5, Letter, Legal, Tabloid, Full HD, 4:3 ya da **Özel**: cm / mm / inç / px), yön, "alanın dışına çıkmasın" ve "dışa aktarmayı bu alanla sınırla" seçilir. Örn. A3 yatay seçince yeni sekmede A3 çerçevesi hazır gelir. Son seçim hatırlanır. "Şablondan başla…" yeni sekmede şablon ekranını açar.
  - **Dosya aç / şablon / örnek proje / Visio'dan yeni proje** boş olmayan bir projenin üstüne yazmaz, **yeni sekmede** açılır (geçerli sekme boşsa onun yerine geçer). Aynı dosya zaten açıksa o sekmeye geçilir. Dosyaya çift tıklayınca (masaüstü) yeni sekmede açılır; eski "değişiklikler kaybolabilir" uyarısı kalktı.
  - **Sekme**: tıkla = geç; × (ya da orta tuş, Ctrl+W) = kapat (kaydedilmemişse sorar); sağ tık = Yeniden adlandır, Projeyi çoğalt (yeni sekmede kopya), Kapat, Diğerlerini kapat. Ctrl+Tab / Ctrl+Shift+Tab sekmeler arasında gezer. Başlıktaki turuncu nokta kaydedilmemiş değişiklik demektir. Son sekme kapanınca açılış ekranı gelir.
  - **Pencereyi kapatırken**: herhangi bir sekmede kaydedilmemiş değişiklik varsa tek soru çıkar; "Kaydet" hepsini sırayla kaydeder (dosyası olmayanlar için kaydetme penceresi açılır).
  - **Otomatik kayıt**: açık tüm sekmeler (geçerli proje ve diğerleri) kapanıp açılınca geri gelir; geri alma geçmişi geri gelmez. Tarayıcı sürümünde depolama sınırı (~5 MB) dolarsa yalnızca geçerli proje yedeklenir.
- **Projeler arası kopyala–yapıştır**: bir projede şekilleri seç, Ctrl+C; başka sekmeye geç, Ctrl+V. Görseller, tablolar, QR, bağlantılar, gruplar ve alt kutular gelir; görsel verisi hedef projeye de aktarılır; eski projedeki tablolara giden bağlantılar (ve etiket kaynakları) temizlenir. Yapıştırılan öğeler ekranın ortasına gelir ve hedef projede çalışma alanı varsa **"Alana sığdır" penceresi** kendiliğinden açılır (seçili öğeler, orantılı sığdır; "Vazgeç" dersen olduğu gibi kalır). Böylece A4'te çizilmiş şemayı A3 projesine tek hamlede alıp sığdırabilirsin; tablolar bozulmadan ölçeklenir.
- Test: 3 yeni paket (sekme geçişi, yeni proje + A3, yapıştırma + sığdırma, ayrı geri alma, yeniden açılışta sekmelerin dönmesi, aynı dosya iki kez, kapatma soruları, pencere kapanırken toplu kaydetme, görsel/bağlantı aktarımı, şablonun yeni sekmede açılması) ve eski 25 paket geçti.
- Bilinen sınırlar (sekmeler): sekmeler sürüklenerek yeniden sıralanamaz; her proje kendi çizim ölçeğini (1:50 gibi) korur, farklı ölçekli iki mimari projeden yapıştırılan mimari öğeler (oda, duvar, kapı) gerçek ölçüsünü değil piksel boyutunu taşır; sekmeler arası geri al yoktur (her proje ayrı).

## 2.4.0 (5 Kasım 2026)
- **Çalışma alanı**: üst menüde yeni **Alan** menüsü (Ekle menüsünde de "Çalışma alanı…"). Tahtada çerçeveli bir alan çizer; kağıt ya da ekran boyutunu temsil eder. Her tahtada birden fazla alan olabilir; proje dosyasına kaydedilir.
  - **Ölçüler**: A0, A1, A2, A3, A4, A5, A6, B4, B5, Letter, Legal, Tabloid, Full HD (1920×1080), 4:3 (1024×768) ya da **Özel ölçü**. Dikey/yatay seçilir. Genişlik ve yükseklik **cm, mm, inç ya da px** cinsinden yazılır; birim değişince değerler dönüştürülür (1 inç = 96 px). Alt satırda px karşılığı görünür. **İç boşluk** (kenar payı) ayarlanır; sığdırma bu payın içine yapılır.
  - **Çerçeve**: mavi çerçeve, kesikli iç boşluk çizgisi ve sol üstte başlık (ad + ölçü). **Başlığı sürükle** = alan ve içindeki çizim birlikte taşınır (bağlantıların ara noktaları da gider); **Alt + sürükle** = yalnız alan. Başlığa tıkla = ayarlar penceresi (ölçü değiştir, sil, içindekileri seç). Sağ alt köşe tutamacı alanı boyutlandırır (Shift: oran korunur).
  - **Sınırla**: "Sürüklerken şekiller alanın dışına çıkmasın" işaretliyse kutular alanın iç boşluğunun içinde kalır. **Dışa aktarmayı bu alanla sınırla** işaretliyse PNG / SVG / PDF ve baskı yalnız bu alanı verir (alan bir sayfa gibi çıkar).
- **Çizimi alana sığdır / ger / taşı** (Alan menüsü): hedef alan, kaynak (tüm çizim ya da seçili öğeler) ve işlem seçilir. Pencerede ölçek ve en küçük yazı boyutu önceden gösterilir.
  - **Orantılı sığdır**: tüm çizim aynı oranda ölçeklenir ve alanın ortasına (ya da sol üste) yerleşir. Varsayılan olarak küçük çizimi büyütmez; "Küçükse büyüt" ile büyütür.
  - **Ger**: en ve boy ayrı ölçeklenerek alan doldurulur. Görsel, QR ve semboller oranını korur.
  - **Yüzde ile ölçekle**: yazılan yüzdeyle ölçekler.
  - **Yalnız taşı**: boyutlar değişmez.
  - **Yapı korunur**: tablolarda satır/sütun sayısı, hücre yazıları ve hücre oranları aynı kalır (sütun ve satırlar ölçeklenir); bağlantılar aynı kutuları bağlar, elle çizilmiş çizgilerin ara noktaları birlikte ölçeklenir; QR/görsel kare/oranlı kalır; döndürülmüş kutular ve gizli yazılar korunur. Yazı boyutu, çizgi kalınlığı ve kutu iç boşlukları ölçeğe uyar; sığmayan yazı otomatik küçültülür. Ölçekli (mimari) çizimlerde çizim ölçeği (1:50 gibi) gerçek uzunluklar bozulmasın diye otomatik ayarlanır. Tek adımda **geri alınır** (Ctrl+Z).
  - Alan ölçüsünü değiştirirken "içindeki çizimi yeni ölçüye sığdır" kutusu işaretlenebilir. "Seçili öğeleri alana taşı…" seçilenleri alanın ortasına getirir. Kilitli öğeler de birlikte ölçeklenir (yapı bozulmasın diye); tahtanın tamamı kilitliyse işlem yapılmaz.
- **Çakışma kontrolü** (Alan → Çakışma kontrolü…): sol tarafta panel. Üç tür sorun bulur ve tuvalde işaretler: **şekiller üst üste** (kırmızı; iç içe duran kapsayıcı çerçeve, aynı grup ve altlık sayılmaz), **çizgi şeklin içinden geçiyor** (turuncu), **alan dışında** (mavi; hangi alana göre bakılacağı seçilir). Satıra tıklayınca öğe seçilir ve ekranda gösterilir. "Hafif örtüşmeleri yoksay (en çok %30)" seçeneği vardır.
  - **Düzeltme**: elle sürükle ya da **Çakışanları ayır** (şekilleri en az hareketle ayırır, alt kutular ve gruplar birlikte gider, 12 px boşluk; geri alınabilir) ya da **Alana çek** (alan dışındakileri içeri alır). Çizgi-şekil çakışmaları otomatik düzeltilmez; şekli ya da çizginin kırılma noktasını elle kaydır.
  - Sığdırma sonrası **yeni** çakışma çıkarsa panel kendiliğinden açılır; önceden var olanlar yalnız bildirilir.
- **Tablo düzeltmesi**: tablo küçültüldükten sonra (örn. geri al ile) satırlar eski yüksekliğe şişebiliyordu; düzeltildi.
- Test: 12 şablon ve tablo/QR/görsel/döndürülmüş kutu/elle çizilmiş çizgi içeren zor çizimle A0–A6 sığdırma (konum sapması ≤ 0,01 px, bağlantılar ve tablo yapısı aynı, yeni çakışma yok), germe, geri alma, 1.500 kutulu çizim (tarama 0,2 sn, sığdırma 2,6 sn) ve eski 19 test paketi geçti.

## 2.3.0 (5 Kasım 2026)
- **Sayfayı yayınla (QR ile telefondan aç)**: Dosya → "Sayfayı yayınla…". Açık çizim sayfası kendi sunucuna (Cloudflare Worker ya da Fly.io) yüklenir; QR kodu okutan telefonda açılır (yakınlaştır −/+ düğmeleri, parmakla büyütme). Sonradan **Güncelle** dersen bağlantı aynı kalır, basılı QR güncel içeriği gösterir. Pencerede: sunucu adresi, yayın parolası, PIN, "Bağlantıyı dene", bağlantıyı kopyala, "QR kod olarak tahtaya ekle", "Yayını kaldır". QR penceresinde "Yayınlanan sayfa" hazır düğmesi var.
- **Gizli yazılar**: yazıya sağ tık → Yazıyı gizle. Artık gizlenen yazı **ekrandan kaybolmaz**; harf/hane sayısı kadar `*` görünür (boşluklar korunur). "Baskıda gizle": ekranda açık, baskı/dışa aktarma/yayında `*`. "Tamamen gizle": programda da `*`; düzenlemek için çift tık gerçek yazıyı gösterir. Dışa aktarmalar (PNG, PDF, SVG, Visio, baskı) da aynı sayıda `*` kullanır.
- **PIN ile açma**: yayınlanan sayfada `*` görünür; "🔒 Gizli bilgiler" düğmesi → PIN. Gerçek yazılar **sayfa kaynağında hiç yoktur**, doğru PIN girilince ayrı istekle gelir. 5 yanlış denemede 15 dk kilitlenir. 2 dk sonra otomatik yeniden gizlenir. Sayfa arama motorlarına kapalıdır (noindex), adres tahmin edilemez (16 karakter rastgele).
- **QR ortasında WD logosu**: programın amblemindeki Wd harfleri (sarı zemin olmadan) QR'ın ortasına konur. Renk: **Siyah**, **Kod rengi** ya da **Yok**. "Logo çevresini temizle" işaretliyken logonun altındaki kare noktalar silinir (okunaklı olur); kapatılırsa harfler noktaların üstüne biner. Logo açıkken hata düzeltme otomatik En yüksek olur. 24 farklı denemede (içerik uzunluğu, renk, temizleme açık/kapalı) kodlar ayrı bir çözücüyle okundu.
- Sunucu seçenekleri: **Cloudflare Worker** (`workdraw-worker.js`; KV bağlantısı `PAGES`, gizli değer `PUBLISH_TOKEN`) ya da **Fly.io** (`workdraw-fly.zip`: Node sunucusu + Dockerfile + `fly.toml` + `OKU-BENI.md`; veri `/data` diskinde; gizli değer `PUBLISH_TOKEN`; bölge fra). Kurulum (kısa): `fly launch --no-deploy --copy-config --name workdraw --region fra` → `fly volumes create workdraw_data --size 1 --region fra` → `fly secrets set PUBLISH_TOKEN="…"` → `fly deploy --ha=false`; adres `https://workdraw.fly.dev`. Yayın parolası uzun ve rastgele seçilmeli. Yayın bilgisi (adres, PIN) proje dosyasına yazılır; yayın parolası yalnızca bilgisayardaki uygulama ayarında durur.
- Sınır: gizleme yalnızca kutu yazılarında; tablo hücreleri gizlenemez.

## 2.2.0 (5 Kasım 2026)
- **QR kod**: araç çubuğunda **Ekle → QR kod** ve üst menüde **Ekle → QR kod…**. Açılan pencerede içerik yazılır; yanda canlı önizleme görünür. Hazır şablonlar: **Web bağlantısı** (https://), **Cihaz etiketi** (Cihaz / IP / Konum / Seri no satırları), **Serbest metin**.
- Ayarlar: hata düzeltme düzeyi (Düşük %7, Orta %15, Yüksek %25, En yüksek %30), kod rengi, zemin rengi. Kod rengi zeminden açıksa (ters renk) uyarı çıkar. İçerik çok uzunsa "Tahtaya ekle" kapanır ve uyarı gösterir.
- **Yerleştirme**: "Tahtaya ekle"den sonra tahtada tıkla (140 px) ya da sürükleyerek boyutunu belirle; sürüklerken önizleme görünür. Kare kalır.
- **Düzenleme**: QR'a çift tık ya da sağ tık → "QR içeriğini düzenle…". Tek adımda geri alınır. Boyutlandırma köşe tutamacıyla, oran korunarak yapılır.
- Türkçe karakterler (ç, ğ, ş, ı, ö, ü) doğru kodlanır; internet gerekmez (kod üretici uygulamanın içinde).
- QR bir görsel öğesi gibi davranır: kopyala/yapıştır, taşı, kilitle, döndür, katman. **SVG, PNG, PDF** çıktılarında net gelir; **Visio (.vsdx)** çıktısına resim olarak gider.
- Test: dört hata düzeltme düzeyinde, 28–900 karakterlik içerikle üretilen kodlar ayrı bir QR çözücüyle okunup içerik birebir doğrulandı.

## 2.1.0 (4 Kasım 2026)
- **Tablo (draw.io tarzı)**: araç çubuğunda yeni **Tablo** menüsü (Ekle menüsünde de "Tablo…"). 10×10 ızgarada fareyi gezdirerek satır × sütun seçilir (örn. 3 × 4), **Başlık satırı** ve **Kapsayıcı** kutucukları vardır. Seçtikten sonra tahtada tıkla (varsayılan boyut) ya da sürükleyerek tablonun boyutunu belirle; sürüklerken önizleme görünür.
- **Boyutlandırma**: tablo seçiliyken hücre çizgilerinin üstüne gelince çıkan tutamaçlarla **sütun genişliği / satır yüksekliği** sürüklenir (Shift: toplam boyut değişmesin, komşu hücre telafi etsin). Köşe tutamacı tüm tabloyu orantılı ölçekler. Yazısı sığmayan satır otomatik büyür.
- **Hücre düzenleme**: hücreye çift tık; **Tab / Shift+Tab** hücreler arası geçer (son hücrede Tab yeni satır ekler), Ctrl+Enter ya da Esc bitirir. Yazı tipi, boyut, kalın/italik, hizalama, yazı/dolgu/kenar rengi ve kenar kalınlığı üst biçim çubuğundan tüm tabloya uygulanır.
- **Sağ tık → Tablo**: hücreyi düzenle, üstüne/altına satır ekle, soluna/sağına sütun ekle, satırı/sütunu sil, başlık satırı aç/kapat, başlık rengi, satır/sütun boyutlarını eşitle.
- **Kapsayıcı**: işaretliyse tablo arkada durur; üstüne konan öğeler tabloyla birlikte taşınır.
- Kopyala/yapıştır/çoğalt, geri al, kilitleme, döndürme, katmanlar çalışır; kopyalar bağımsızdır. **SVG, PNG, PDF** çıktılarında hücre çizgileri ve yazılar gelir; **Visio (.vsdx)** çıktısında her hücre ayrı dikdörtgen olarak gider.

## 2.0.1 (3 Kasım 2026)
- Sürüm numarası 2.0.1 oldu (1.10.1'e göre yeni özellik yok; yeni logo/ikon, hizala/eşit aralık, akıllı kılavuzlar ve özel renk geçmişi bu sürümde).

## 1.10.1 (3 Kasım 2026)
- **Yeni logo, ikon ve amblem**: sarı zeminli **WORKDRAW yazı logosu** üst çubukta ve açılış ekranında (açık/koyu temada aynı); sarı zeminli **Wd amblemi** masaüstü/başlat menüsü/görev çubuğu ikonu, pencere ve tarayıcı sekmesi ikonu, Hakkında penceresi ve yükleyici ikonu. **.wdf dosya ikonu** da yeni Wd amblemiyle (altında WDF bandı).
- Kaynak görseller: `build/icon.ico`, `build/icon.png`, `build/file.ico`, `build/file.png`, `app/icon.png` (Electron projesi).

## 1.10.0 (3 Kasım 2026)
- **Hizala / eşit aralık**: iki veya daha fazla kutu seçilince üst çubuktaki **Hizala** düğmesi, Yerleşim menüsü ve sağ tık menüsünde: sola / yatay ortala / sağa / üste / dikey ortala / alta hizala; **yatay ve dikey eşit aralık** (3+ kutu; kutuların kenarları arası boşluk eşitlenir, uçtakiler yerinde kalır; farklı boyutlu kutularda da çalışır). Alt kutular ve gruplar birlikte gider, kilitliler yerinde kalır. Tek adımda geri alınır.
- **Akıllı kılavuzlar**: kutu sürüklerken diğer kutularla kenar/orta hizasına yaklaşınca mıknatıs gibi oturur ve pembe kılavuz çıkar; iki kutu arasında ya da bir sıranın devamında boşluk eşitleniyorsa mesafe etiketiyle gösterilir. Bağlı olduğu kutuya göre ortalanınca çizgi düzleşir. **Alt** basılıysa kılavuz yok.
- **Hafif eğim düzleştirme**: iki kutuyu çizgiyle bağlayınca (ve çizgi ucu başka kutuya taşınınca) karşılıklı yüzler arasındaki 14 px'e kadar kayma otomatik giderilir; kutu kaydırılır, Ctrl+Z ile geri alınır. Mevcut çizimler için Hizala menüsü / Yerleşim → **Çizgileri düzleştir** (seçili kutuların çizgileri, seçim yoksa tümü; 16 px'e kadar).
- Düzleştirme yalnızca başka çizgileri bozmayacak kutuyu (ve alt kutularını) kaydırır; kilitli ya da başka çizgilere bağlı kutulara dokunmaz.

## 1.9.2 (1 Kasım 2026)
- **Özel renk geçmişi**: renk penceresinde (yazı, dolgu, kenar, çizgi rengi) ve arka plan penceresinde seçtiğin her özel renk "Özel renklerim" bölümüne eklenir (en son kullanılan başta, en çok 16). Tıklayınca o renk uygulanır; sağ tık tek rengi siler; "Temizle" hepsini siler. Etiket sayfasındaki yazı/şerit rengi kutularında da son özel renkler öneri olarak çıkar. Liste uygulamayı kapatıp açınca da durur.

## 1.9.1 (1 Kasım 2026)
- **Çizgi atlaması düzeltildi**: bir kutunun yan bağlantı noktasından çıkan, kısa kırılmalı (dirsekli) çizgi, kırılma köşesine yakın bir yerde başka çizgiyle kesişiyorsa artık sonradan çizilen çizgi öncekinin üzerinden atlıyor. Önceden bu kesişimler köşe payı yüzünden atlanmıyordu.
- Bilinen sınır: kesişim kırılma köşesine yaklaşık 3 px'ten daha yakınsa atlama çizilmez.

## 1.9.0 (1 Kasım 2026)
- **285 yeni sembol** (kendi çizimlerim; dışarıdan aktarma yok), Semboller menüsünde toplam 688:
  - Yeni kategoriler: **Mantık kapıları, dijital** (AND/OR/NOT/NAND/NOR/XOR/XNOR, IEC dikdörtgen kapılar, flip-flop'lar, MUX/DEMUX, sayıcı, DIP entegre, ADC/DAC, 7 segment), **Santral, şalt, OG** (güç/akım/gerilim trafosu, direkler, OG/AG hatları, SF6 ayırıcı, prafuda, santral türleri), **Otomasyon, sensör** (PLC ve G/Ç modülleri, HMI, sürücü, sensörler, şalterler, pnömatik), **Boru, vana, armatür** (boru parçaları, vanalar, pompalar, tanklar, radyatör, sayaç, sprinkler).
  - Mevcut kategorilere: redresör tüpleri ve köprü, trafo/şok bobin çeşitleri, doğru akım makineleri, jog butonu, klemens, sıhhi tesisat detayları, gaz, paratoner ve topraklama, DIN alıcılar, kat planı eşyaları (ağaç, halı, yemek masası, otomobil, havuz…).
  - Elektronik ek semboller: anten, IGBT, termokupl, filtre blokları, besleme/kaynak, buzzer, optokuplör, Schottky, varistör.

## 1.8.0 (29 Ekim 2026)
- **Mimari kroki**: Mimari menüsünde oda, duvar, bölme, L duvar, kolon, kapı (tek/çift/sürme), pencere, merdiven, ölçü çizgisi, kuzey oku. Gerçek ölçekli (1:20–1:200); ilk mimari öğede ölçek 1:50 olur. Kapı ve pencere duvara oturur.
- **Altlık**: Katman → Altlık yap ile oda soluk ve kilitli olur; elektrik/tesisat üstüne çizilir.
- **Katman sistemi**: katman paneli, gizle/kilitle/açıklık/kabloların arkasına al, öğeleri katmana taşı, katmanları birleştir. Çıktılara (PNG, PDF, SVG, Visio) yansır.
- **Sigorta panosu**: şalter sayısı ayarlanır; her şalterin üstünde giriş, altında çıkış noktası. Tekli sigorta şalteri.
- **Elektrik yük tablosu**: çizimdeki lamba, priz, hat ve gücü devre devre çıkarır; Excel (.xlsx) olarak dışa aktarır (yük tablosu, cihaz listesi, özet).
- **Yeni açılış ekranı**: Boş çizim · Çalışma şeması · Teknik çizim · Yerleşim krokisi · IT · Broadcast · Etiket · Örnek proje; 16 şablon.
- Menüler araç çubuğunun altında kalmıyor; yakınlaştırma 16 kata çıktı; çok küçük sembollerin yazısı kolay seçiliyor; Broadcast/IT sembolleri ana Semboller menüsünde.

## 1.7.0
- **Semboller menüsü**: 354 sembol, 9 kategori; arama. Sembol sözlüğü, teknik tablolar ve hesap yardımcıları (referans penceresi).
- **cm cetvelleri** ve çizim ölçeği; cetveller yazdırma ve dışa aktarmada da çıkar.

## 1.6.x
- Şebeke logosu ve gruplama (Ctrl+G); yazıyı gizle.

## 1.5.0 (28 Ekim 2026)
- **Elektrik menüsü** ve açılışta **Elektrik şeması** şablonu, 27 sembolle: sigorta, otomatik sigorta, kaçak akım rölesi, şalter, röle/kontaktör, elektrik panosu, sayaç, priz, ikili priz, grup priz (priz sayısı 1–12), fiş, anahtar, çift anahtar, ampul, lamba (şema), spot, LED panel/floresan, fan, UPS, PDU (rack priz, kabine oturur), akü, jeneratör, motor, transformatör, güneş paneli, buat, topraklama.
- **IT menüsüne eklenenler**: kullanıcı, kullanıcı grubu, dizüstü, monitör, yazıcı, IP telefon, akıllı telefon, tablet, kablosuz erişim noktası, router (ağ), güvenlik duvarı, bulut/internet, veritabanı, NAS, IP kamera, modem.
- **Yeni araç çubuğu** (üstte): Çizgi · Şekil · Yazı · Broadcast · IT · Elektrik · Kütüphane · Ekle. Menüler aşağı açılır. Çizgi menüsünde "Çizgi çiz (L)" ve yeni çizgi ayarları var. Ekle menüsünde Görsel ve Dosya var. Biçim çubuğu yalnızca bir şey seçiliyken görünür; açılıp kapanınca tahta kaymaz.
- **Döndür**: başlıktaki Döndür düğmesi, sağ tık menüsü ve Düzen menüsü üzerinden sağa/sola 90° ve 180°. Sembol, yazı, görsel ve kutularda çalışır. Bağlantılar dönen noktayla birlikte gider; PNG, PDF, SVG ve Visio çıktılarına (Angle) yansır.
- **Çizgileri sürükleme**: çizgiye basılı tutup sürükle. Bağlı dirsek çizgide tutulan parça kayar; uçları serbest çizgi bütün olarak taşınır.
- Broadcast **router** sade ve simetrik yeniden çizildi.
- Küçük sembollerde etiket sembolden geniş olabilir; artık harf harf kırılmıyor.

## 1.4.8
- Visio dışa aktarımı Visio'nun kendi dosya düzenine getirildi: zip'te klasör kaydı yok, `[Content_Types].xml` başta, yazı tipi Calibri. Önceden dosyalar yalnızca LibreOffice'te açılıyordu.

## 1.4.2 – 1.4.7
- Boyuta göre ek bağlantı noktaları (kenar başına 1/3/5).
- Switch'te port başına bağlantı noktası (portun ortasında).
- Yayımcı: Kutay Soysal.
- Koyu temada çizim alanı açık renkte kalır.
- Kısayollar paneli kapalı başlar.
- PDF dışa aktarmada kaydırırken bozulma düzeltildi (JPEG, 16 MP sınırı).

## 1.4.1
- **Şekli değiştir**: bir şekle sağ tıkla → "Şekli değiştir…" (Düzen menüsünde de var). Yazı, renk ve bağlantılar korunur.
- Şekillerin etrafındaki + düğmeleri kaldırıldı. Alt kutu Tab veya sağ tık → "Alt kutu ekle" ile açılır.
- Yazı boyutu kutusu 3 haneli değerlere sığıyor.

## 1.4.0
- PC piktogramı monitörsüz kasa.
- Network switch: portlar ön yüzün tamamına; yazı altta veya üstte; 4–52 port, 1–42U, 19″/10″.
- Rack kabine mıknatıs (Alt+sürükle: oturtmadan bırak).
- Visio cihaz çizimleri vektör olarak gelir (EMF dahil). Kütüphane: .vssx şablonları.

## 1.3.0
- IT menüsü: Network switch, Server, PC, Rack kabin. "IT / network şeması" ve "Rack kabin planı" şablonları.
- Visio .vsdx içe ve dışa aktarma (her tablo bir sayfa).

## Bilinen sınırlar
- Eski ikili .vsd / .vss biçimi açılmaz → Visio'da "Farklı Kaydet → .vsdx/.vssx".
- Visio'ya giden çizgiler yapışık bağlayıcı değil, çizildiği haliyle durur. Semboller ve QR kodlar Visio'ya resim olarak gider.
- Döndürme 90° adımlarla yapılır (serbest açı yok).
- Tablolarda hücre birleştirme yok; satır/sütun kenar çizgisi tüm tabloda tek renk ve kalınlıktadır; tablo hücreleri gizlenemez.
- QR kod en çok yaklaşık 2.000–2.900 karakter taşır (logo açıkken ve hata düzeltme yükseldikçe daha az); QR okuma (görselden çözme) özelliği yok.
- Yayınlanan sayfa salt okunur bir anlık görüntüdür (SVG); çizim değişince "Güncelle" gerekir. Cloudflare ücretsiz planında günde 100.000 görüntüleme, 1.000 yayın/güncelleme sınırı var; Fly.io'da aylık fatura 5 doların altında kalırsa alınmaz.
- Çalışma alanı: bir tahtada alan sınırı yoktur ama çok büyük alanlar (8.000 px üstü) dışa aktarırken yavaşlar. Küçültmede yazı en az 4 px'e iner; çok küçük alanlara büyük çizim sığdırınca yazı okunmaz olabilir (pencere uyarır). Ok başı boyutu ve kutu köşe yuvarlaklığı ölçeklenmez. Çakışma kontrolü sezgiseldir: dar aralıklı sembol dizilerinde (etiket kutuları birbirine biner) önceden var olan örtüşmeleri de bulabilir; "Hafif örtüşmeleri yoksay" bunları eler. Çizgi–şekil çakışmaları otomatik düzeltilmez. Etiket sayfalarında çalışma alanı yoktur.
