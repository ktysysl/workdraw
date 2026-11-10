// ---- 1.9.0 · Elektronik ek semboller ve redresör (kendi çizimlerim) ----
const COILV=(x,y1,y2,n,sw)=>{const r=(y2-y1)/n/2;let d=`P M${x} ${y1}`;for(let i=1;i<=n;i++)d+=`A${r} ${r} 0 0 ${sw} ${x} ${y1+2*r*i}`;return d};
const COILH=(x1,x2,y,n)=>{const r=(x2-x1)/n/2;let d=`P M${x1} ${y}`;for(let i=1;i<=n;i++)d+=`A${r} ${r} 0 0 1 ${x1+2*r*i} ${y}`;return d};
const DIODE_AT=(mx,my,dx,dy)=>{const L=Math.hypot(dx,dy);dx/=L;dy/=L;const nx=-dy,ny=dx,s=8,w=7,f=v=>v.toFixed(1),t=[mx+dx*s,my+dy*s],a=[mx-dx*s+nx*w,my-dy*s+ny*w],b=[mx-dx*s-nx*w,my-dy*s-ny*w];
  return `PF M${f(t[0])} ${f(t[1])}L${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}Z;P M${f(t[0]+nx*w)} ${f(t[1]+ny*w)}L${f(t[0]-nx*w)} ${f(t[1]-ny*w)}`};
const SYMCAT_EK=[
['ek_anten','ek','Anten (Y tipi)',1,36,'P M50 100V45M50 45L18 6M50 45L82 6','Genel anten sembolü','Elektronik'],
['ek_anten_dipol','ek','Anten (dipol / üçgen)',1,36,'P M50 100V45;P M22 5H78L50 45Z','Üçgen başlıklı anten sembolü','Elektronik'],
['ek_igbt','ek','IGBT (N kanal)',1,50,'P M0 50H34M34 22V78;P M46 22V78;P M46 36H86V0;P M46 64H86V100;PF M76 64L64 58L64 70Z','Yalıtılmış kapılı bipolar transistör','Elektronik'],
['ek_termocift','ek','Termokupl',1,40,'P M10 0V34L50 92L90 34V0;PF M50 92L42 76L58 76Z','Isıl çift: sıcaklık ölçen sensör','Elektronik'],
['ek_komp_toplama','ek','Toplayıcı (Σ)',1,44,'C 50 50 36;P M0 50H14M86 50H100;T 50 56 40 Σ','Toplama bloğu','Elektronik'],
['ek_komp_integral','ek','İntegral alıcı (∫)',1,44,'C 50 50 36;P M0 50H14M86 50H100;T 50 56 44 ∫','İntegrasyon bloğu','Elektronik'],
['ek_komp_fonksiyon','ek','Fonksiyon bloğu (fn)',1,44,'C 50 50 36;P M0 50H14M86 50H100;T 50 56 30 fn','Genel fonksiyon bloğu','Elektronik'],
['ek_komp_toplam_artisi','ek','Toplam noktası (+)',1,44,'C 50 50 36;P M0 50H14M86 50H100;P M50 28V72M28 50H72','Sinyal toplama noktası','Elektronik'],
['ek_komp_carpim','ek','Çarpım noktası (×)',1,44,'C 50 50 36;P M0 50H14M86 50H100;P M34 34L66 66M66 34L34 66','Sinyal çarpma noktası','Elektronik'],
['ek_filtre_alcak','ek','Alçak geçiren filtre',1,50,'R 8 8 84 84;P M20 38H48C60 38 62 66 80 66','Alçak frekansları geçirir','Elektronik'],
['ek_filtre_yuksek','ek','Yüksek geçiren filtre',1,50,'R 8 8 84 84;P M20 66H40C56 66 54 38 80 38','Yüksek frekansları geçirir','Elektronik'],
['ek_filtre_bant','ek','Bant geçiren filtre',1,50,'R 8 8 84 84;P M20 68H34C42 68 40 36 50 36S58 68 66 68H80','Belirli frekans bandını geçirir','Elektronik'],
['ek_vdd','ek','Besleme (Vdd)',1,40,'P M50 100V36M24 36H76;T 50 18 24 Vdd','Pozitif besleme gerilimi','Elektronik'],
['ek_vss','ek','Besleme (Vss)',1,40,'P M50 0V64M24 64H76;T 50 86 24 Vss','Negatif / referans besleme','Elektronik'],
['ek_akim_kaynagi','ek','Akım kaynağı',1,44,'P M50 0V20M50 80V100;C 50 50 30;P M50 74V32;PF M50 26L43 42L57 42Z','Bağımsız akım kaynağı','Elektronik'],
['ek_gerilim_kaynagi','ek','Gerilim kaynağı (DA)',1,44,'P M50 0V20M50 80V100;C 50 50 30;P M50 32V44M44 38H56;P M44 64H56','Bağımsız doğru gerilim kaynağı','Elektronik'],
['ek_ac_kaynak','ek','Alternatif gerilim kaynağı',1,44,'P M50 0V20M50 80V100;C 50 50 30;P M32 50C38 36 44 36 50 50S62 64 68 50','Sinüs üreteci / AC kaynak','Elektronik'],
['ek_buzzer','ek','Buzzer / sesli uyarıcı',1,50,'PB M22 32H44L64 14V86L44 68H22Z;P M0 42H22M0 58H22;P M74 38A16 16 0 0 1 74 62;P M82 28A28 28 0 0 1 82 72','Elektronik ses vericisi','Elektronik'],
['ek_optokuplor','ek','Optokuplör',1,64,'R 4 6 92 88;P M26 0V24M26 76V100;PF M16 24H36L26 48Z;P M16 48H36;P M44 32L56 40M44 44L56 52;P M70 28V64;P M70 40L86 28V0;P M70 52L86 64V100;PF M86 64L76 62L82 54Z','Işık yoluyla yalıtılmış sinyal aktarımı','Elektronik'],
['ek_schottky','ek','Schottky diyot',.4,80,'P M0 20H38M62 20H100;PF M38 8V32L62 20Z;W 1.6;P M62 8V32M62 8H70M62 32H54','Düşük gerilim düşümlü diyot','Elektronik'],
['ek_varistor','ek','Varistör (VDR)',.7,70,'R 26 22 48 36;P M0 40H26M74 40H100;P M20 72L80 8','Gerilime bağlı direnç','Elektronik'],
['ek_toprak_sinyal','ek','Sinyal toprağı',.9,40,'P M50 0V36M20 36H80L50 80Z','Sinyal (ortak) toprak noktası','Elektronik'],
// ---- Redresör (MEB Tablo 1.18) ----
['ek_rd_tup','ek','Havası boşaltılmış cam tüp',1,44,'C 50 50 40','Redresör ve elektron tüplerinin cam gövdesi','MEB Tablo 1.18'],
['ek_rd_anot','ek','Anot',1,36,'P M50 0V80M24 80H76','Redresör anodu','MEB Tablo 1.18'],
['ek_rd_yardimci','ek','Yardımcı anot',1,36,'P M50 0V100','Yardımcı anot','MEB Tablo 1.18'],
['ek_rd_atesleme','ek','Ateşleme anodu',1,36,'P M50 0V84;PF M50 100L40 78L60 78Z','Ateşleme anodu','MEB Tablo 1.18'],
['ek_rd_katot_sicak','ek','Sıcak katot',1,36,'P M50 100V30;PF M50 6L40 32L60 32Z','Sıcak katot','MEB Tablo 1.18'],
['ek_rd_katot_soguk','ek','Soğuk katot',1,36,'P M50 100V26;CF 50 18 9','Soğuk katot','MEB Tablo 1.18'],
['ek_rd_katot_direkt','ek','Direkt ısıtılan katot',1,40,'P M24 100V46C24 -6 76 -6 76 46V100','Direkt ısıtılan katot','MEB Tablo 1.18'],
['ek_rd_katot_endirekt','ek','Endirekt ısıtılan katot',1,40,'P M20 100V50C20 8 80 8 80 50V100;P M36 100V62C36 38 64 38 64 62V100','Endirekt ısıtılan katot','MEB Tablo 1.18'],
['ek_rd_katot_civa','ek','Cıvalı katot',.6,44,'PF M10 12H90A40 40 0 0 1 10 12Z;P M50 48V60','Cıvalı (sıvı) katot','MEB Tablo 1.18'],
['ek_rd_lamba_direkt','ek','Flamanı direkt ısıtılan lamba',1,50,'C 50 50 42;P M50 0V30M30 30H70;PD M26 48H74;P M36 100V74C36 56 64 56 64 74V100','Flamanı doğrudan ısıtılan elektron lambası','MEB Tablo 1.18'],
['ek_rd_lamba_endirekt','ek','Flamanı endirekt ısıtılan lamba',1,50,'C 50 50 42;P M50 0V28M30 28H70;PD M26 44H74;P M32 64H68;P M38 100V82C38 70 62 70 62 82V100','Flamanı dolaylı ısıtılan elektron lambası','MEB Tablo 1.18'],
['ek_rd_civa','ek','Cıva buharlı redresör',1,50,'C 50 50 42;P M50 0V32M30 32H70;PF M16 72H84A34 22 0 0 1 16 72Z;P M50 100V92','Cıva buharlı doğrultucu tüp','MEB Tablo 1.18'],
['ek_rd_kuru','ek','Kuru redresör elemanı',.4,80,'P M0 20H38M62 20H100;PF M38 6V34L62 20Z;P M62 6V34','Kuru (yarı iletken) doğrultucu elemanı','MEB Tablo 1.18'],
['ek_rd_kopru','ek','Bir fazlı köprü bağlı tam dalga redresör',1,60,`P M50 14L86 50L50 86L14 50Z;P M0 50H14M86 50H100M50 0V14M50 86V100;${DIODE_AT(32,32,1,-1)};${DIODE_AT(68,32,-1,-1)};${DIODE_AT(32,68,1,-1)};${DIODE_AT(68,68,-1,-1)};T 6 38 11 ~;T 94 38 11 ~;T 60 8 12 +;T 60 94 12 -`,'Tam dalga kuru redresör (A.A. girişli, D.A. çıkışlı)','MEB Tablo 1.18'],
];
