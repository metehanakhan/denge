# Sıra 10 — Denetim 8 Paket 3 (P2 cila): madde listesi

Dal `sira10/paket3-p2` (on/1.15.0 e90c985'ten). Hedef 1.15.1; sürüm numarası değişmedi. Push, etiket ve APK yok.
Her maddeden önce e90c985 kodunda hâlâ açık mı diye bakıldı. Anlatım cilası dalı (`claude/anlatim-cilasi-e6d14b`) `hikayeCizim.js` ve `hikayeler.js` için okundu.

Görüntüler bu klasörde: `<madde>-<once|sonra>-<360|390|412>-<gece|gun>-<profil>.png`. Önceler e90c985 ağacından (`git archive` + `--kok`). Araç: `node tools/sira10-cekim.mjs <once|sonra> [sahne...] [--kok <ağaç>]`. Sahte tarih 2026-12-09.

Durumlar: **yapıldı** · **zaten kapalı** (e90c985'te kapanmıştı) · **anlatım dalında yapıldı** (dokunulmadı) · **yapılmadı** (gerekçeli) · **kısmen**.

## Paket 1 teftişi P2 (koordinatör notu, 5 Aralık 18:50)

| # | Madde | Durum | Commit / gerekçe | Görüntü (sahne) |
|---|---|---|---|---|
| P1-1 | `kasik()` tava gibi | anlatım dalında yapıldı | `kasikSekli`: metal çanak, sivrilen sap, içinde yağ. Dokunulmadı | — |
| P1-2 | `kas()` kol çizimi kaba | anlatım dalında yapıldı | Bükülü kol tek siluet (manken teni), pazı protein moru. Dokunulmadı | — |
| P1-3 | Yoğunluk 1'de değerler hep sarı | yapıldı | 3def3b8. `liste()` renk noktalı satırda değer metin rengi. Anlatım dalında `liste()` aynı; düzeltme tek satır | `yogunluk-1` |
| P1-4 | Yetim "kcal." satırları (yoğunluk 2, yolculuk 2) | yapıldı | 6aaf53d. `hikaye.js birimBagla`: sayı ile birim bölünmez boşlukla; bütün kartlar | `yogunluk-2`, `yolculuk-2` |
| P1-5 | Harcama 2: "her gün" halkadan uzak, başlık sayıyı tekrarlıyor | zaten kapalı | e90c985'te halka altyazısı "günlük harcama", başlık "Senin harcaman". Anlatım dalı bu kartı ayrıca yeniden kuruyor | — |
| P1-6 | Bugün'de öğrenme notu "Hedef 2. haftada"yı tekrarlıyor | yapıldı | 499de7e. Not tek satır ve "Neden?" bağlantılı (kcal teriminin "1. hafta: sadece yaz" kartı). Bugün ve Öğünler aynı satır | `ogrenme-not` |
| P1-7 | İlerleme kalori grafiği 1. haftada bant ve "Altında 3 gün" | yapıldı | f318299. Bant soluk, noktalar tek renk, dağılım yok, "Hedef 2. haftada (≈N)" | `kalori-1hafta` |

## Paket 2 teftişi P2 (koordinatör notu, 5 Aralık 23:20)

| # | Madde | Durum | Commit / gerekçe | Görüntü |
|---|---|---|---|---|
| P2-1 | Gün'de Ölçüm kaydırıcısının rayı neredeyse siyah ve kalın | yapıldı | 49b3006. Bütün `input[type=range]` tek kalıp: 4 px ray `--cizgi` renginde, başparmak `--bas` | `kaydirici` |
| P2-2 | Bugün ve Öğünler'de yan yana 4 (?) | yapıldı | 499de7e. Makrolar için tek (?) (Protein'in yanında, "Protein, karbonhidrat ve yağ": üç terimin ilk kartı). Kilo (?) yerinde | `makro-bugun`, `makro-ogunler` |
| P2-3 | Kurulumun plan ekranında "x/10" sayacı yok | yapıldı | deaa980. Numarasız ekranlarda "10 / 10" (kayıt modunda "8 / 8") | `plan-sayac` |
| P2-4 | Saat seçilince markanın adı görünmüyor | yapıldı | 4da1e34. "Adımlarını ve uykunu **Huawei** saatinden alırız." | `saat-marka` |
| P2-5 | Su bardak çipleri 360'ta kesik ("300 m") | yapıldı | 5bc8f73. 4 eşit parça: 200, 250, 330, 500 ml. Listede olmayan eski seçim (150, 300) dokunulmadıkça korunur | `su-bardak` |

## DENETIM_8.md (P2) maddeleri

| # | Madde | Durum | Nerede kapandı |
|---|---|---|---|
| C11 | "Tebrikler" nedeni belli değil | zaten kapalı | Paket 2b: rozet satırı (`app.js` bb-neden, `rozet.js tebrikNedeni`) |
| C29 | Kan tahlilinde sarı "6" rozeti | zaten kapalı | Paket 2a: `saglikEkran.js tahlilOzeti` ("2 değer yüksek") |
| C34 | Kalori bandı son noktadan önce bitiyor | zaten kapalı | Paket 2c: `charts.js` bant tam genişlik |
| C35 | Kilo lejantı 4 öğe, "113,0 kg" balonu | zaten kapalı | Paket 2c: lejant ızgarası, `balonYeri` engelli yerleşim |
| C37 | Tek öğeli bölümler | zaten kapalı | Paket 2c: "Uygulama" grubu |
| C39 | "%1 yolun" | zaten kapalı | Paket 2c: "yolun %1'i" (`ui.js`) |
| C43 | Antrenmanda tarayıcının ▶ işareti | zaten kapalı | Paket 2c: `tk-ok` simgesi |
| C44 | "Kayıt 7/7 gün" kutusu yarı boş | zaten kapalı | Paket 2c: 7 nokta |
| C46 | Nabız alanı "—" | zaten kapalı | Paket 2c: "ör. 72" |
| C47 | Saat girişi tarayıcı biçimi | zaten kapalı | Paket 2c 24 saatlik giriş + Sıra 2 E1 (`saatDuzelt`) |

## 30 günlük yolculuk denetimi P2 (Şef notu)

| # | Madde | Durum | Commit / gerekçe | Görüntü |
|---|---|---|---|---|
| Y-1 | "4/4" sayacı | zaten kapalı | Sıra 3 P0-2: sayaç biten görev sayısı ("Bugünün görevi · 2/3 tamam"). Denetimin görüntüsü repoda yok; aynı hata olduğu varsayıldı | — |
| Y-2 | Kötü günde "Tebrikler" | yapıldı | 2a22c25. Aşım günü (`program.js kotuGunMu`) selam saate göre; rozet satırı yine görünür | `tebrik` |
| Y-3 | Tahmini gir tabanı | yapıldı | fbfb974. "Taban" kalori tabanı olarak okundu: Hafif K 1.200 / E 1.500 altına inmez; hedef tabandaysa Hafif yok; düğmedeki sayı kaydedilenle aynı | `tahmini-gir` |
| Y-4 | Hedefin her tartıda 10 kcal kayması | yapılmadı | `plan()` hedefi bugünkü kiloyla hesaplar. Sabitlemek ya da kaba yuvarlamak formül ve plan davranışı değişikliği; görev "formüller değişmesin" diyor. Koordinatör kararı gerekir | — |
| Y-5 | Protein sıçraması | yapılmadı | Kademeli protein (`calc.js PROTEIN_KADEME` 1,2 → 1,4 → 1,6 g/kg, Y4'te onaylı) bilinçli basamak; Bugün'de "Hedef N. haftadan sonra artacak" satırı var. Yumuşatmak formül değişikliği | — |
| Y-6 | Tartısız hafta notu | yapıldı | b2d5003. Tartı 0 ise "Güzel bir hafta, trend …" yerine "Bu hafta tartı yok" kartı | `tartisiz-hafta` |
| Y-7 | Yedek kartı kapanmıyor | yapıldı | 56e8db3. Koç kartına ×; kapatılınca 7 gün çıkmaz | `yedek` |
| Y-8 | Öğrenme haftasında öğün bütçeleri | yapıldı | 2ef524b. 1. haftada öğün başlığında yalnız yazılan kcal (A4). C16'nın "1. haftada da bütçe" kısmı geri çevrildi; test güncellendi | `ogun-butce` |
| Y-9 | Şeritte başlangıç öncesi günler | yapıldı | 2ef524b. Başlangıçtan önceki kaydı olmayan günler şeritte yok | `serit` |
| Y-10 | Manken yer tutucusu | yapılmadı | Tanım belirsiz. e90c985'te `yeni` ve `hamile` profilinde manken, "Ekle" etiketleri ve yükleme kutusu doğru görünüyor; denetimin görüntüleri repoda yok | — |
| — | "vb." | kapsam dışı | Listelenmeyen maddeler bilinmiyor | — |

## Paket 2 birleşik son K3 önerileri (Şef notu)

| # | Madde | Durum | Commit / gerekçe | Görüntü |
|---|---|---|---|---|
| K3-1 | Öğrenme sayaçlarının çokluğu | kısmen | P1-6 (not tekrar etmiyor) ve P1-7 (İlerleme kalori kartında 1. hafta sayımı yok). İlerleme "Tamamlanan gün n/7" harcama öğrenmesinin ayrı ölçüsü; kaldırmak tasarım kararı | — |
| K3-2 | İlerleme kalori kartı ve haftalık menüde 1. hafta tonu | yapıldı | f318299 (kalori kartı) + 3136c41 (menü: "≈N kcal, 2. haftadaki hedefine") | `kalori-1hafta`, `haftalik-menu` |
| K3-3 | Tonlu düğme tehlike kırmızısına yakın | yapıldı | 99b6f2f. `--tehlike-metin` eflatun kırmızı (Gece #FF96B4 8,3:1, Gün #B0153F 6,9:1); tonlu düğme ve marka rengi aynı | `tonlu`, `tehlike` |
| K3-4 | Haftanın özeti kutularında C2 kalıbı | yapıldı | ec3eb8d. Gün'deki doygun yeşil ve amber kutular kalktı | `ozet-kutu` |
| K3-5 | Hatırlatmalar Su seçicisi 360'ta "2 saa" | yapıldı | e276953. İki saat yan yana, aralık seçici altta | `hatirlatma-su` |
| K3-6 | Geçersiz saatte uyarı | zaten kapalı | Sıra 2 E1: `aria-invalid`, amber kenar, "Saat 08:30 gibi yazılır" | — |
| K3-7 | Hamilelikte plan çelişkisi | zaten kapalı | Sıra 0 ve 0b (kayıt modu) | — |

## Özet
- Yapıldı: 19 (P1-3, P1-4, P1-6, P1-7, P2-1…P2-5, Y-2, Y-3, Y-6, Y-7, Y-8, Y-9, K3-2…K3-5).
- Zaten kapalı: 14 (P1-5, C11, C29, C34, C35, C37, C39, C43, C44, C46, C47, Y-1, K3-6, K3-7).
- Anlatım dalında yapıldı: 2 (P1-1, P1-2).
- Yapılmadı: 3 (Y-4, Y-5 formül; Y-10 tanım belirsiz). Kısmen: 1 (K3-1).
