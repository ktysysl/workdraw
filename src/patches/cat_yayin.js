// ---- 2.12.0 · Yayın (broadcast) cihazları, bilgisayar parçaları, akış işaretleri (kendi çizimlerim) ----
SCATS.push(['ak','Akış şeması, işaret']);SYMCATS.ak=[];
const SYMCAT_YY=[
// yayın
['bc_jib','bc','Jimmy jib (kamera vinci)',.62,90,'W 1.4;P M8 14L72 34;P M8 20L70 39;PB M62 33H80V44H62Z;PB M66 44H76L84 60H58Z;P M71 60L58 62M71 60L84 62;PB M2 9H14V25H2Z;PF M2 25L-1 31H7L10 25Z;RB 82 36 14 10 1;P M80 39H82','Uzun kollu, uzaktan kumandalı kamera vinci','Stüdyo'],
['bc_kamera_stu','bc','Stüdyo kamerası (ayaklı)',1.05,70,'W 1.4;RB 30 18 40 24 3;PB M70 24L88 18V42L70 36Z;RB 34 4 24 11 2;P M46 15V18;P M30 32H14L8 40;RB 40 42 20 8 1;PB M44 50H56V80H44Z;P M50 80L22 96M50 80L78 96M50 80V97;CF 22 98 3;CF 78 98 3;CF 50 98 3','Vizörlü, pedestal üstünde stüdyo kamerası','Stüdyo'],
['bc_ptz','bc','PTZ kamera',1,60,'W 1.4;PB M22 82H78L72 96H28Z;PB M24 42V82H32V58H68V82H76V42Z;CB 50 36 27;C 50 36 14;CF 50 36 6;P M36 19A22 22 0 0 1 48 13','Uzaktan yönlendirilen (pan, tilt, zoom) kamera','Stüdyo'],
['bc_prompter','bc','Prompter',.95,70,'W 1.4;PB M10 12L66 6V58L10 62Z;P M20 24L56 20M20 34L56 31M20 44L46 42;RB 10 66 58 8 1;RB 72 26 24 22 2;P M66 36H72;P M40 74V92M22 94H58','Sunucu metnini yansıtan ekran','Stüdyo'],
['bc_isik','bc','Stüdyo ışığı (softlight)',.9,60,'W 1.4;P M50 0V16M30 0H70;RB 18 16 64 34 3;P M18 27H82M18 39H82M39 16V50M61 16V50;P M26 58L20 72M42 58L39 74M58 58L61 74M74 58L80 72','Tavandan asılı stüdyo aydınlatması','Stüdyo'],
['bc_led_duvar','bc','LED ekran / videowall',.62,110,'W 1.4;RB 2 2 96 56 2;P M26 2V58M50 2V58M74 2V58M2 21H98M2 39.5H98;PF M40 20V41L60 30.5Z','Modüllerden oluşan LED duvar veya videowall','Görüntüleme'],
['bc_quad','bc','Dörtlü ekran (quad split)',.62,90,'W 1.4;RB 2 2 96 58 2;P M50 2V60M2 31H98;T 26 17 14 1;T 74 17 14 2;T 26 46 14 3;T 74 46 14 4','Dört kaynağı tek ekranda gösterir','Görüntüleme'],
['bc_wfm','bc','Dalga formu monitörü (WFM)',.7,80,'W 1.4;RB 2 2 96 66 3;P M10 14H90M10 28H90M10 42H90M10 56H90;W 2;P M12 54L18 54L22 20L34 24L40 38L48 18L58 30L66 46L74 22L80 54H88','Parlaklık seviyesi (waveform) ölçümü','Ölçüm'],
['bc_vektor','bc','Vektörskop',1,70,'W 1.4;RB 2 2 96 96 3;CB 50 50 40;P M50 10V90M10 50H90;R 29 17 8 8;R 72 34 8 8;R 63 72 8 8;R 20 58 8 8;PF M50 50L36 24L58 42L74 40L56 56L66 74L48 58L26 62Z','Renk doygunluğu ve ton ölçümü','Ölçüm'],
['bc_vu','bc','Ses seviyesi göstergesi (VU / PPM)',.8,60,'W 1.4;RB 2 2 96 76 3;RF 18 30 12 40;RF 36 18 12 52;RF 54 38 12 32;RF 72 24 12 46;PD M10 16H90','Çok kanallı ses seviyesi göstergesi','Ölçüm'],
['bc_fiber','bc','Hibrit fiber konektör (SMPTE 304M)',1,45,'W 1.4;RB 6 6 88 88 8;CB 50 50 36;C 50 50 25;CF 41 50 5;CF 59 50 5;C 50 36 3.5;C 50 64 3.5;RF 46 12 8 6','Kamera ile CCU arasındaki fiber + enerji konektörü','Konektör'],
['bc_aes','bc','AES / EBU dijital ses',.6,55,'W 1.4;RB 2 2 96 56 4;T 50 24 22 AES;P M14 46H24V38H34V46H44V38H54V46H64V38H74V46H86','Dijital ses bağlantısı','Konektör'],
['bc_sdi_kart','bc','SDI giriş / çıkış kartı',.7,80,'W 1.4;PB M4 6H96V54H84V62H34V54H4Z;PB M50 14L68 31L50 48L32 31Z;C 14 16 5;C 14 31 5;C 14 46 5;CF 14 16 1.6;CF 14 31 1.6;CF 14 46 1.6;P M42 54V62M50 54V62M58 54V62M66 54V62M74 54V62;R 76 14 14 10','Bilgisayara takılan SDI görüntü kartı','Donanım'],
['bc_bonding','bc','Bonding verici (mobil canlı yayın)',.95,60,'W 1.4;RB 14 34 72 56 5;RB 24 44 36 22 2;C 73 50 5;C 73 66 5;P M24 78H60;P M24 34V14M40 34V8M56 34V8M72 34V14;CF 24 12 3;CF 40 6 3;CF 56 6 3;CF 72 12 3','Birden çok 4G / 5G hattını birleştiren canlı yayın çantası','Canlı yayın'],
['bc_uydu','bc','Uydu anteni (çanak)',1,60,'W 1.4;PB M16 14A46 46 0 0 0 78 76Z;P M47 45L74 18;CF 76 16 5;P M50 68L38 96M50 68L66 96M28 96H76','Uydu alıcı veya verici anteni','Canlı yayın'],
['bc_dagitici','bc','Dağıtıcı (DA)',.8,70,'W 1.4;PB M24 8V72L72 40Z;P M0 40H24;P M72 40H84M84 10V70M84 10H100M84 30H100M84 50H100M84 70H100','Bir sinyali birden çok çıkışa dağıtır','Sinyal'],
['bc_etiket_giris','bc','Sinyal etiketi (gelen)',.24,110,'W 1.4;PB M0 2H84L98 12L84 22H0Z','Başka yerden gelen sinyalin adı','Sinyal'],
['bc_etiket_cikis','bc','Sinyal etiketi (giden)',.24,110,'W 1.4;PB M2 2H98V22H2L16 12Z','Başka yere giden sinyalin adı','Sinyal'],
['bc_sinyal_oku','bc','Sinyal oku',.2,90,'W 1.4;P M0 10H82;PF M80 2L100 10L80 18Z','Sinyalin yönü','Sinyal'],
// bilgisayar parçaları
['it_istasyon','it','İş istasyonu (ekran, klavye, fare)',.92,80,'W 1.4;RB 14 2 72 48 3;R 20 8 60 36;PB M44 50H56V58H44Z;P M34 58H66;PB M12 68H74L80 88H6Z;P M14 75H75M11 82H78M26 68L23 88M42 68L41 88M58 68L60 88;PB M86 74A6 8 0 0 1 98 74V82A6 8 0 0 1 86 82Z;P M92 66V74','Ekranı, klavyesi ve faresiyle iş istasyonu','Bilgisayar'],
['it_klavye','it','Klavye',.36,80,'W 1.4;RB 2 2 96 32 3;P M8 10H92M8 18H92M8 26H20M28 26H72M80 26H92;P M18 6V14M32 6V14M46 6V14M60 6V14M74 6V14M25 14V22M39 14V22M53 14V22M67 14V22M81 14V22','Klavye','Bilgisayar'],
['it_fare','it','Fare',1.5,30,'W 2;PB M12 62A38 38 0 0 1 88 62V104A38 38 0 0 1 12 104Z;P M12 72H88M50 24V72;RF 45 40 10 20;P M50 24C50 8 62 12 62 0','Fare','Bilgisayar'],
['it_cpu','it','İşlemci (CPU)',1,60,'W 1.4;RB 20 20 60 60 3;R 32 32 36 36;T 50 50 13 CPU;P M30 20V8M43 20V8M57 20V8M70 20V8M30 92V80M43 92V80M57 92V80M70 92V80M8 30H20M8 43H20M8 57H20M8 70H20M80 30H92M80 43H92M80 57H92M80 70H92','İşlemci','Bilgisayar'],
['it_ram','it','Bellek (RAM)',.34,90,'W 1.4;PB M2 4H98V30H54V26H48V30H2Z;RF 9 9 14 11;RF 29 9 14 11;RF 57 9 14 11;RF 77 9 14 11;P M8 26V30M14 26V30M20 26V30M26 26V30M32 26V30M38 26V30M62 26V30M68 26V30M74 26V30M80 26V30M86 26V30M92 26V30','Bellek modülü','Bilgisayar'],
['it_ssd','it','SSD disk',1.25,50,'W 1.6;RB 6 4 88 116 6;R 16 26 68 54;T 50 53 24 SSD;C 14 12 2.5;C 86 12 2.5;P M24 120V108M34 120V108M44 120V108M54 120V108M64 120V108M74 120V108','Yarı iletken disk','Bilgisayar'],
['it_hdd','it','Sabit disk (HDD)',1.25,50,'W 1.6;RB 6 4 88 116 6;CB 50 48 32;C 50 48 8;P M76 100L56 60;CF 78 102 5','Sabit disk','Bilgisayar'],
['it_gpu','it','Ekran kartı (GPU)',.52,100,'W 1.4;RB 8 6 90 36 3;P M8 2V50M4 2H8;C 34 24 14;C 72 24 14;CF 34 24 4;CF 72 24 4;P M34 10V20M34 28V38M20 24H30M38 24H48M72 10V20M72 28V38M58 24H68M76 24H86;R 26 42 40 6','Ekran kartı','Bilgisayar'],
['it_dp','it','DisplayPort',.42,45,'W 2;PB M4 6H96V26L86 38H4Z;P M16 18H82;P M20 18V26M32 18V26M44 18V26M56 18V26M68 18V26M80 18V26','DisplayPort bağlantısı','Konektör'],
['it_hdmi','it','HDMI',.42,45,'W 2;PB M4 6H96V22L82 38H18L4 22Z;P M22 18H78','HDMI bağlantısı','Konektör'],
['it_rj45','it','Ethernet portu (RJ45)',.95,40,'W 2;RB 4 4 92 86 5;PB M18 20H82V64H68V74H58V82H42V74H32V64H18Z;P M28 20V34M36 20V34M44 20V34M52 20V34M60 20V34M68 20V34M74 20V34','Ağ portu','Konektör'],
['it_usb','it','USB portu',.45,45,'W 2;RB 4 4 92 36 3;RF 14 22 72 9;P M24 22V14M41 22V14M59 22V14M76 22V14','USB-A portu','Konektör'],
['it_sfp','it','SFP modülü (fiber)',.42,70,'W 1.6;RB 4 6 72 30 2;PB M76 10H96V32H76Z;C 83 21 4;C 91 21 2;P M12 14H40M12 21H40M12 28H40;RF 50 14 16 14','Fiber veya bakır SFP / SFP+ modülü','Konektör'],
['it_ag_baglantisi','it','Ağ bağlantısı',.85,45,'W 1.8;RB 2 2 96 81 4;RB 38 14 24 18 1;RB 14 52 24 18 1;RB 62 52 24 18 1;P M50 32V42M26 52V42H74V52','Yerel ağ bağlantısı','Network'],
// akış, işaret
['ak_gecikme','ak','Gecikme',.62,110,'W 1.4;PB M2 2H68A29 29 0 0 1 68 60H2Z','Akış şemasında bekleme / gecikme adımı','Akış şeması'],
['ak_belge','ak','Belge',.66,110,'W 1.4;PB M2 2H98V54C74 42 58 70 34 62C20 57 10 58 2 62Z','Belge veya rapor','Akış şeması'],
['ak_elle_giris','ak','Elle giriş',.6,110,'W 1.4;PB M2 18L98 2V58H2Z','Elle girilen veri','Akış şeması'],
['ak_hazirlik','ak','Hazırlık',.6,110,'W 1.4;PB M18 2H82L98 30L82 58H18L2 30Z','Hazırlık adımı','Akış şeması'],
['ak_alt_surec','ak','Alt süreç',.6,110,'W 1.4;RB 2 2 96 56;P M14 2V58M86 2V58','Başka yerde ayrıntılanan süreç','Akış şeması'],
['ak_sayfa_ici','ak','Sayfa içi bağlantı',1,45,'W 2;CB 50 50 46','Aynı sayfadaki devam noktası','Akış şeması'],
['ak_sayfa_disi','ak','Sayfa dışı bağlantı',1,50,'W 2;PB M4 4H96V60L50 96L4 60Z','Başka sayfadaki devam noktası','Akış şeması'],
['ak_carpi','ak','Çarpı işareti (iptal / arıza)',1,45,'W 3;P M14 14L86 86M86 14L14 86','İptal, arıza veya kullanılmıyor','İşaret'],
['ak_onay','ak','Onay işareti',.8,45,'W 3;P M10 44L36 68L90 10','Tamam / onaylandı','İşaret'],
['ak_soru','ak','Soru işareti',1,45,'W 2;CB 50 50 46;T 50 53 58 ?','Belirsiz veya sorulacak nokta','İşaret'],
['ak_unlem','ak','Dikkat işareti',.88,50,'W 2;PB M50 4L97 85H3Z;RF 46.5 32 7 28;CF 50 71 4.5','Dikkat','İşaret'],
['ak_eksen','ak','Eksen çizgisi',.1,140,'W 1.2;P M0 5H38M43 5H46M54 5H57M62 5H100;P M48.5 5H51.5','Simetri veya bölüm ekseni','Çizgi'],
['ak_agac','ak','Çift dallı ağaç',.6,110,'W 1.4;P M0 30H30M30 6V54M30 6H100M30 54H100','Bir hattı iki dala ayırır','Çizgi'],
['ak_agac_cok','ak','Çok dallı ağaç',.8,110,'W 1.4;P M0 40H30M30 6V74M30 6H100M30 28H100M30 52H100M30 74H100','Bir hattı dört dala ayırır','Çizgi'],
['ak_iki_yon','ak','Çift yönlü ok',.24,100,'W 1.6;P M14 12H86;PF M0 12L17 3V21Z;PF M100 12L83 3V21Z','İki yönlü sinyal veya akış','Çizgi'],
['ak_dama','ak','Dama taralı bölge',1,60,'W 1.2;RB 2 2 96 96;RF 2 2 24 24;RF 50 2 24 24;RF 26 26 24 24;RF 74 26 24 24;RF 2 50 24 24;RF 50 50 24 24;RF 26 74 24 24;RF 74 74 24 24','Test deseni veya taralı alan','İşaret'],
];
const YN=(p,n,k)=>Array.from({length:n},(_,i)=>p+String(i+1).padStart(k||1,'0'));
const DC={vid:['#1f5f8b','#e6f2f8'],ply:['#4f7a28','#eef5e3'],cg:['#b4611a','#fdeede'],ing:['#8f2f2b','#fbeae9'],con:['#5b4a86','#f0ecf8'],kart:['#4a5568','#f3f4f6'],mon:['#2b3a55','#e9edf5'],net:['#0f6e6e','#e3f3f2'],cam:['#7a5b00','#fbf4dc']};
// cihaz blokları: [kimlik, ad, renk, girişler (sol), çıkışlar (sağ), orta simge, açıklama]; "# …" yeni bölüm açar
const DEVS=[
['dv_ccu','Kamera kontrol ünitesi (CCU)','cam',['REFERENCE','PROMPTER','RETURN 1','RETURN 2','','CAMERA (FIBER)'],YN('HD-SDI ',4),'RB 20 30 42 26 3;PB M62 36L82 28V58L62 50Z;P M40 56L26 80M42 56L58 80','Kameranın ana ünitesi: dönüş, prompter ve referans girişleri'],
['dv_kamera','Kamera (bağlantılı)','cam',['REFERENCE','RETURN'],['SDI OUT','PROMPTER','CCU (FIBER)'],'RB 20 30 42 26 3;PB M62 36L82 28V58L62 50Z;P M40 56L26 80M42 56L58 80','Bağlantı noktalı kamera bloğu'],
['dv_playout','Playout sunucusu','ply',['REFERENCE'],['SDI OUT',...YN('A. CH',4)],'CB 50 50 34;PF M40 32V68L70 50Z','Tek kanallı yayın sunucusu'],
['dv_playout2','Playout sunucusu (2 kanal)','ply',['# PLAYOUT 1','REFERENCE','# PLAYOUT 2','REFERENCE'],['# ','SDI OUT',...YN('A. CH',4),'# ','SDI OUT',...YN('A. CH',4)],'','İki kanallı yayın sunucusu'],
['dv_cg','Karakter jeneratörü (CG)','cg',['REFERENCE'],['FILL','KEY'],'RB 14 24 72 50 3;T 50 44 24 Aa;RF 22 62 56 6','Altyazı, KJ ve logo üretir (fill + key)'],
['dv_cg2','Karakter jeneratörü (2 kanal)','cg',['# CG 1','REFERENCE','# CG 2','REFERENCE'],['# ','FILL','KEY','# ','FILL','KEY'],'','İki kanallı karakter jeneratörü'],
['dv_mikser','Görüntü mikseri (switcher)','vid',[...YN('IN ',24,2),'REFERENCE'],['PGM','PVW','CLEAN','ME1 PGM','ME1 PVW','ME2 PGM','ME2 PVW',...YN('AUX ',6)],'','Reji görüntü mikseri; giriş ve çıkış sayısı değiştirilebilir'],
['dv_mcr','Ana kumanda mikseri (MCR)','vid',[...YN('IN ',16,2),'EMG','AES IN','LTC','REFERENCE'],['PGM','PVW','CLEAN','AUX 1','AUX 2','AES OUT'],'','Yayın çıkışını yöneten ana kumanda mikseri'],
['dv_router32','SDI router (32 × 32)','vid',YN('IN ',32,2),YN('OUT ',32,2),'','SDI matris anahtar'],
['dv_router96','SDI router (96 × 96)','vid',YN('IN ',96,3),YN('OUT ',96,3),'','Büyük SDI matris anahtar'],
['dv_router12','SDI router (12 × 12)','vid',[...YN('IN ',12,2),'REFERENCE'],YN('OUT ',12,2),'','Küçük temiz geçişli SDI matris'],
['dv_vpatch','Video patch panel (blok)','net',YN('A',24,2),YN('B',24,2),'','Arkadan giriş (A), önden çıkış (B) patch bloğu'],
['dv_multiview','Multiviewer (16 giriş)','vid',[...YN('SDI IN ',16),'REFERENCE'],['SDI OUT 1','SDI OUT 2','6G-SDI OUT','HDMI OUT'],'RB 8 18 84 64 2;P M36 18V82M64 18V82M8 39H92M8 61H92','Birçok kaynağı tek ekranda gösterir'],
['dv_quad','Dörtlü multiviewer','vid',YN('SDI IN ',4),['SDI OUT','HDMI OUT'],'RB 8 22 84 56 2;P M50 22V78M8 50H92','Dört kaynağı tek ekranda gösterir'],
['dv_fsync','Frame senkronizör','con',['REFERENCE','SDI IN 1','SDI IN 2','',...YN('AES IN ',4),...YN('AUDIO IN ',4)],['OUT 1A','OUT 1B','OUT 2A','',...YN('AES OUT ',4),...YN('AUDIO OUT ',4)],'','Dış sinyali yayın referansına kilitler; ses gömme / ayırma'],
['dv_udc','Up / down / cross converter','con',['REFERENCE','SDI IN','HDMI IN'],['SDI OUT','HDMI OUT','LOOP OUT'],'R 8 32 34 24;R 52 18 40 52;P M20 70V82H72M72 82L64 76M72 82L64 88','Çözünürlük ve kare hızı dönüştürür'],
['dv_hdmi_sdi','HDMI → SDI dönüştürücü','con',['HDMI IN'],['SDI OUT 1','SDI OUT 2'],'PB M8 36H40V54L32 64H16L8 54Z;P M46 50H64M64 50L57 44M64 50L57 56;C 80 50 13;CF 80 50 3','HDMI görüntüyü SDI yapar'],
['dv_sdi_hdmi','SDI → HDMI dönüştürücü','con',['SDI IN'],['HDMI OUT','LOOP OUT'],'C 20 50 13;CF 20 50 3;P M36 50H54M54 50L47 44M54 50L47 56;PB M60 36H92V54L84 64H68L60 54Z','SDI görüntüyü HDMI yapar'],
['dv_scan','Scan converter','con',['DP / HDMI IN','REFERENCE'],['SDI OUT 1','SDI OUT 2'],'RB 8 20 60 42 3;P M38 62V72M26 72H50;P M74 50H92M92 50L85 44M92 50L85 56','Bilgisayar ekranını yayın sinyaline çevirir'],
['dv_sdi_ses','SDI ses ayırıcı (SDI → audio)','con',['SDI IN','ALT SDI'],['SDI OUT',...YN('CH ',4)],'PB M18 40H34L54 24V76L34 60H18Z;P M64 38A17 17 0 0 1 64 62M74 28A30 30 0 0 1 74 72','SDI içindeki sesi ayırır'],
['dv_embedder','Ses gömücü (embedder / MUX)','kart',['SDI IN',...YN('AES IN ',4)],['SDI OUT 1','SDI OUT 2'],'PB M26 16L74 34V66L26 84Z','Sesi SDI sinyaline gömer'],
['dv_deembedder','Ses ayırıcı kart (de-embedder / DEMUX)','kart',['SDI IN'],['SDI OUT',...YN('AES OUT ',4)],'PB M74 16L26 34V66L74 84Z','SDI sinyalindeki sesi AES çıkışlarına ayırır'],
['dv_da','SDI dağıtıcı (1 → 8)','kart',['SDI IN'],YN('OUT ',8),'PB M28 20V80L74 50Z','Bir SDI sinyalini sekiz çıkışa dağıtır'],
['dv_da3','SDI dağıtıcı kart (3 × 1 → 4)','kart',['# A','IN A','# B','IN B','# C','IN C'],['# ',...YN('A',4),'# ',...YN('B',4),'# ',...YN('C',4)],'','Üç ayrı girişli modüler dağıtıcı kart'],
['dv_modul_kasa','Modüler kart kasası','kart',YN('SLOT ',10,2),['PSU 1','PSU 2','LAN','REF 1','REF 2'],'RB 14 14 72 72 2;P M26 14V86M38 14V86M50 14V86M62 14V86M74 14V86','Modüler yayın kartlarının takıldığı kasa'],
['dv_encoder','Encoder','net',['REFERENCE','SDI IN A','SDI IN B'],['GE1','GE2','ASI OUT'],'P M10 50H34;RB 34 32 32 36 3;PD M66 50H92','Görüntüyü sıkıştırıp ağa verir'],
['dv_decoder','Decoder','net',['GE1','GE2','REFERENCE'],['SDI OUT 1','SDI OUT 2'],'PD M8 50H34;RB 34 32 32 36 3;P M66 50H90','Ağdan gelen yayını SDI yapar'],
['dv_ird','Uydu alıcısı (IRD)','net',['RF IN 1','RF IN 2','REFERENCE'],['SDI OUT 1','SDI OUT 2','ASI OUT'],'PB M24 26A36 36 0 0 0 72 74Z;P M48 50L68 30;CF 70 28 5','Uydu yayınını çözer'],
['dv_ipdec','IP decoder','net',['LAN','REFERENCE'],['SDI OUT'],'RB 38 18 24 16 1;RB 14 62 24 16 1;RB 62 62 24 16 1;P M50 34V48M26 62V48H74V62','IP yayınını (SRT, RTMP, NDI…) SDI yapar'],
['dv_bonding','Bonding alıcısı (canlı yayın sunucusu)','net',['LAN','REFERENCE'],YN('SDI OUT ',4),'P M50 84V48;CF 50 44 6;P M34 58A22 22 0 0 1 34 30M66 58A22 22 0 0 0 66 30M22 68A38 38 0 0 1 22 20M78 68A38 38 0 0 0 78 20','Sahadaki bonding vericilerin yayınını alır'],
['dv_yazilim','Yazılım mikseri (PC)','ply',['REFERENCE',...YN('SDI IN ',4),'LAN'],[...YN('SDI OUT ',3),'HDMI OUT'],'RB 14 20 72 46 3;P M50 66V78M34 78H66;R 22 28 26 16;R 54 28 24 7;R 54 38 24 6;P M22 54H78','Bilgisayarda çalışan görüntü mikseri / yayın yazılımı'],
['dv_ingest','Ingest iş istasyonu','ing',['REFERENCE',...YN('SDI IN ',8)],['LAN 1','LAN 2'],'RB 16 14 68 42 3;P M50 56V64M36 64H64;PB M18 72H70L74 86H14Z;RB 82 72 9 13 4','Gelen görüntüyü kaydeden iş istasyonu'],
['dv_vw_sunucu','Videowall / grafik sunucusu','mon',['REFERENCE',...YN('SDI IN ',4)],[...YN('DP ',4),'LAN 1','LAN 2'],'RB 6 26 88 48 2;P M35 26V74M65 26V74M6 50H94','Videowall görüntüsünü üreten sunucu'],
['dv_led_islemci','LED ekran işlemcisi','mon',['HDMI IN','DP IN','SDI IN'],YN('PORT ',16,2),'RB 12 20 76 60 2;CF 26 34 3;CF 38 34 3;CF 50 34 3;CF 62 34 3;CF 74 34 3;CF 26 50 3;CF 38 50 3;CF 50 50 3;CF 62 50 3;CF 74 50 3;CF 26 66 3;CF 38 66 3;CF 50 66 3;CF 62 66 3;CF 74 66 3','Görüntüyü LED modüllerine dağıtır'],
['dv_led_player','LED medya oynatıcı','mon',['HDMI IN','LAN','USB'],YN('PORT ',4,2),'RB 12 24 76 52 3;PF M42 36V64L66 50Z','LED ekranda dosya oynatır'],
['dv_wfm','Dalga formu monitörü (bağlantılı)','mon',['SDI IN A','SDI IN B','REFERENCE'],['SDI OUT'],'RB 6 22 88 56 3;P M14 66H20L26 34L38 40L46 56L54 32L64 44L72 60L80 36L86 66','Bağlantı noktalı ölçüm monitörü'],
['dv_ses_mon','Ses monitörü (bağlantılı)','mon',['SDI IN','AES IN'],['SDI OUT','AUDIO OUT'],'RF 18 40 9 36;RF 32 26 9 50;RF 46 48 9 28;PB M64 42H72L84 32V68L72 58H64Z','SDI içindeki sesi dinletir ve gösterir'],
['dv_ses_mikser','Ses mikseri','con',[...YN('MIC ',8),...YN('LINE ',4)],['PGM L','PGM R','AUX 1','AUX 2','AES OUT'],'P M24 18V82M42 18V82M60 18V82M78 18V82;RF 18 54 12 10;RF 36 34 12 10;RF 54 60 12 10;RF 72 42 12 10','Reji ses mikseri'],
['dv_sync','Senkron üreteci (SPG)','con',['GPS','10 MHz IN'],[...YN('BB ',4),'TRI-LEVEL','WORDCLOCK','LTC'],'P M8 60H24V30H34V60H50V30H60V60H76V30H86V60H94','Bütün tesisin referans (black burst) kaynağı'],
['dv_genel','Genel cihaz (portları ayarlanabilir)','kart',YN('IN ',4),YN('OUT ',4),'','Adını, markasını ve portlarını kendin yazdığın cihaz bloğu'],
];
for(const r of SYMCAT_YY){const [id,cat,name,a,w,draw,mean,src]=r;XS[id]={l:name,a,w,d(g){dslRun(g,draw)}};SYMMETA[id]={c:cat,m:mean||'',s:src||''};(cat==='bc'?BC_SYMS:cat==='it'?IT_SYMS:SYMCATS[cat]).push(id);SYMS.push(id);SYM_L[id]=name;SYMDEF[id]={w,text:name,fill:'none',stroke:'#1c2230',sw:1.4,fs:13}}
const DEV={};
for(const [id,name,c,l,r,ic,mean] of DEVS){DEV[id]={l,r,c,ic};XS[id]={l:name,a:1,w:230,d(){}};SYMMETA[id]={c:'bc',m:mean+' · çift tıkla: adı ve portları düzenle',s:'Cihaz bloğu'};BC_SYMS.push(id);SYMS.push(id);SYM_L[id]=name;SYMDEF[id]={w:230,text:name,fill:'none',stroke:'#1c2230',sw:1,fs:13}}
const isDev=n=>!!n&&!!DEV[n.shape];
// gruplar: "# başlık" satırları iki tarafı birlikte böler; satır yüksekliği 16 birim, blok genişliği 230 birim
const devLists=n=>{const D=DEV[n.shape],v=n.dv||{};return {l:Array.isArray(v.l)?v.l:D.l,r:Array.isArray(v.r)?v.r:D.r}};
let devGC=new WeakMap();
function devGeo(n){
  const {l,r}=devLists(n),c0=devGC.get(l);let G=c0&&c0.r===r?c0:null;
  if(!G){const sp=A=>{const o=[{t:null,p:[]}];for(const s of A){if(/^#/.test(s))o.push({t:s.slice(1).trim(),p:[]});else o[o.length-1].p.push(s)}if(!o[0].p.length&&o.length>1)o.shift();return o};
    const a=sp(l),b=sp(r),N=Math.max(a.length,b.length),L=[],R=[],S=[];let y=27;
    for(let i=0;i<N;i++){const p=a[i]||{t:null,p:[]},q=b[i]||{t:null,p:[]},t=p.t||q.t;
      if(t){S.push({t,y});y+=17}else if(i)y+=6;
      p.p.forEach((s,k)=>{if(s.trim())L.push({t:s.trim(),y:y+k*16+8})});q.p.forEach((s,k)=>{if(s.trim())R.push({t:s.trim(),y:y+k*16+8})});y+=16*Math.max(p.p.length,q.p.length)+(i<N-1?2:0)}
    G={r,L,R,S,U:Math.max(y,58)+4+15};devGC.set(l,G)}
  const k=n.w/230;return {k,H:G.U*k,G}}
const devSides=n=>{const {G}=devGeo(n),f=y=>Math.round(y/G.U*1e5)/1e5;return [...G.L.map(p=>'s:left:'+f(p.y)),...G.R.map(p=>'s:right:'+f(p.y))]};
const devPortName=(n,sd)=>{const {G}=devGeo(n),[,a,f]=String(sd).split(':'),p=(a==='left'?G.L:G.R).find(p=>Math.abs(p.y/G.U-f)<1e-4);return p?p.t:''};
// yalnız mutlak komutlar kaydırılır (küçük harfli komutlar göreli)
function shiftD(d,dx,dy){let c='',i=0;return d.replace(/([A-Za-z])|(-?\d*\.?\d+)/g,(m,q,v)=>{if(q){c=q;i=0;return q}const j=i++;if(c==='H')return r1(+v+dx);if(c==='V')return r1(+v+dy);if(c==='A')return j%7===5?r1(+v+dx):j%7===6?r1(+v+dy):v;return /[MLCSQT]/.test(c)?r1(+v+(j%2?dy:dx)):v})}
const devPortCol=(t,out)=>/^(AES|AUDIO|A\. ?CH|CH |MIC|LINE|PGM [LR]$|WORD)/i.test(t)?['#2f6fc0','#ffffff']:/^(GE\d|LAN|IP|NDI|SRT|ETH)/i.test(t)?['#5b4a86','#ffffff']:/FIBER|CAMERA/i.test(t)?['#f2b632','#1c2230']:/^(REF|GENLOCK|BB |TRI|LTC)/i.test(t)?['#ffffff','#1c2230']:out?['#33373f','#ffffff']:['#ffffff','#1c2230'];
function devPrims(n,P,ink,body,sw){
  const D=DEV[n.shape],{k,H,G}=devGeo(n),W=n.w,icon=ink==='currentColor',[hc,bt]=DC[D.c],v=n.dv||{};
  const box=(x,y,w,h,f,s,q)=>P.push({p:'path',d:RR(x*k,y*k,w*k,h*k,(q||0)*k),fill:f||'none',stroke:s?ink:'none',sw:s||0}),dot=(x,y,r)=>P.push({p:'path',d:CIR(x*k,y*k,r*k),fill:ink,stroke:'none',sw:0});
  const txt=(t,x,y,s,f,an,mw,b)=>P.push({p:'text',x:x*k,y:y*k,t,size:r1(fitSize(t,s*k,mw*k,b?700:400)),fill:f,anchor:an,weight:b?700:400});
  const art=(x,y,s)=>{if(!D.ic)return;const Q=[],q=s*k/100,g={W:s*k,H:s*k,n,P:Q,ink,body:icon?'none':'#ffffff',sw:icon?sw*.8:Math.max(.6,1.1*k),L:(d,w,f)=>Q.push({p:'path',d,fill:f||'none',stroke:ink,sw:w==null?g.sw:w}),F:d=>Q.push({p:'path',d,fill:ink,stroke:'none',sw:0}),T:(t,tx,ty,z,w)=>Q.push({p:'text',x:tx,y:ty,t,size:z,fill:ink,anchor:'middle',weight:w||400})};
    dslRun(g,D.ic);for(const z of Q){if(z.p==='path')z.d=shiftD(z.d,x*k,y*k);else{z.x+=x*k;z.y+=y*k}P.push(z)}};
  if(icon){ // menü simgesi: sadeleştirilmiş blok
    const h=n.h/k;box(14,3,202,h-6,'none',sw,6);box(14,3,202,h*.17,ink,0,4);
    const rows=(m,x)=>{for(let i=0;i<m;i++){const y=h*(.34+.56*(i+.5)/m);P.push({p:'path',d:`M${r1((x?216:0)*k)} ${r1(y*k)}H${r1((x?230:14)*k)}`,fill:'none',stroke:ink,sw});}};
    rows(Math.min(4,G.L.length),0);rows(Math.min(4,G.R.length),1);if(D.ic)art(115-h*.32,h*.24,h*.64);else for(let i=0;i<3;i++)P.push({p:'path',d:`M${r1(60*k)} ${r1(h*(.42+.2*i)*k)}H${r1(170*k)}`,fill:'none',stroke:ink,sw:sw*.8});return}
  const U=G.U;box(0,0,230,U,body!=='none'?body:bt,sw,2);
  box(0,0,230,21,hc,sw,2);const nm=n.dt!=null?n.dt:n.hide==='full'?maskT(n.text||''):n.text||'',br=String(v.b||'');
  txt(nm,7,11,11,'#ffffff','start',br?138:216,true);if(br)txt(br,223,11,9.5,'#ffffff','end',74);
  for(const s of G.S){box(0,s.y,230,14,hc,0);txt(s.t,115,s.y+7.3,9,'#ffffff','middle',200,true)}
  const mid=G.L.length&&G.R.length,lw=mid?(D.ic?80:98):150;
  for(const [A,x,o] of [[G.L,0,false],[G.R,1,true]])for(const p of A){const [f,c]=devPortCol(p.t,o),x0=x?230-7-lw:7;
    P.push({p:'path',d:`M${r1((x?223:0)*k)} ${r1(p.y*k)}H${r1((x?230:7)*k)}`,fill:'none',stroke:ink,sw:Math.max(.5,sw*.8)});box(x0,p.y-6.2,lw,12.4,f,Math.max(.4,sw*.5));txt(p.t,x?x0+lw-5:x0+5,p.y+.4,8.6,c,x?'end':'start',lw-10);dot(x?230:0,p.y,2.8)}
  if(D.ic&&mid){const h=U-21-15,s=Math.min(48,h-4);art(115-s/2,21+(h-s)/2,s)}
  box(0,U-13,230,13,'#2b7f8f',sw*.6);if(v.f)txt(String(v.f),223,U-6.3,8.4,'#ffffff','end',210);
}
