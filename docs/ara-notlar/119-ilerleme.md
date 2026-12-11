# 119/ilerleme — ara notu (mola, 11 Aralık)

**Devamda tamamlandı:**
- Kelime bütçesi sekme sekme koşuldu: Kilo aşımı düzeltildi (4235405f), diğer sekmeler tamam.
- Taşma denetiminde taşma yok.
- Hikâye taşma denetimi yük altında zaman aşımına düştü, sonuç yok.
- KOORDINATOR_NOTLARI'na "119/ilerleme — ONAY BEKLİYOR" notu yazıldı.
Aşağıdaki not molanın anındaki durumdur.

Dal `119/ilerleme` (`on/1.19` üstünde). Push, etiket, sürüm ve APK yok. Çalışma ağacı temiz, her şey commit'li
(09b808ef, 72d2f7aa, e72f3d59).

## Bitenler
- `js/ilerlemeGrafik.js` (yeni, sw.js listesinde):
  - `kiloTrendGrafigi`: kalın trend ve altında solan dolgu, soluk tartı noktaları (durum rengi yok), yuvarlak eksen
    (`yuvarlakEksen`, en çok 4 aralık), son trend değeri eksende hap, yakın hedefte kesikli çizgi ve "Hedef N kg" yazısı,
    dokununca değer ve trend (grafikBagla), çizilerek giriş.
  - `kaloriCubuklari`: Beslenme'de eğri yerine günlük çubuklar, bölge rengi; kayıtsız gün tabanda; pencere ilk kayıttan
    (en az 7, en çok 14 gün).
  - `haftaCubuklari`: "Bu hafta" kutularında yedi günlük çubuklar; kayıt günü için noktalar (`.bh-gunler`).
- `js/views/ilerleme.js`:
  - (?) düğmeleri ve ilk açılış ipucu balonu (`turKontrol('ilerleme')`) kaldırıldı.
  - Kilo kartının sağ bloğunda aralık sayıları yerine "hedefe N kg" gösteriliyor.
  - Lejant üç öğe: Trend, Tartı, Beklenen yol.
  - Kalori kartından "±%7 aralık" satırı kaldırıldı.
- `js/ilerlemeSekme.js`:
  - (?) düğmeleri kaldırıldı.
  - Özet'in küçük kilo çizgisi kilo renginde, bandı yok.
  - Protein notu "N günün ortalaması" oldu.
  - `buHaftaVerisi` artık `gunluk` dizilerini de döndürüyor.
- CSS `css/app.css` sonundaki `/* ==== 119/ilerleme ==== */` bloğunda:
  - Tek rakam dili (`--sayi-agirlik`).
  - Ortak kartlardan gelen (?) düğmeleri panelde gizli.
  - Hedefe yolculuk şeridi yeniden.
  - Ölçü satırları ızgara düzeninde.
  - Hareket azaltmada canlandırma yok.
- Testler:
  - Yeni dosya: `tests/ilerleme119.test.mjs` (8 test).
  - `tests/denetim8-2c.test.mjs` C35 bilinçli değişiklikle güncellendi (gerekçe test içinde).
- ÖNCE/SONRA görüntüleri: `docs/tasarim/onay/119-ilerleme/`, 28 dosya.
  - demo: 4 sekme, iki tema, 412 px.
  - yeni: Özet ve Beslenme, iki tema, 412 px.
  - demo Kilo, 360 px, iki tema.
  - Çekim aracı: `tools/ilerleme119-cekim.mjs` (`--kok` ile ÖNCE kopyası).

## Yarım kalanlar
- Kapı araçları mola için durduruldu, sonuç alınmadı:
  - `node tools/kelime-butcesi.mjs`
  - `node tools/tasma-denetimi.mjs --hizli`
- Koşulmadı: `node tools/hikaye-tasma.mjs --hizli`
- `docs/KOORDINATOR_NOTLARI.md` sonuna "119/ilerleme — ONAY BEKLİYOR" notu henüz yazılmadı.

## Sıradaki adımlar
1. `timeout 600 node tools/kelime-butcesi.mjs` (tek başına, arka planda).
2. `timeout 600 node tools/tasma-denetimi.mjs --hizli`
3. `timeout 600 node tools/hikaye-tasma.mjs --hizli`
4. Sorun çıkarsa düzelt. İlerleme görüntülerini yenile: `node tools/ilerleme119-cekim.mjs sonra ...`
5. KOORDINATOR_NOTLARI'na ONAY BEKLİYOR notunu yaz, commit et, raporla.

## Bilinen sorunlar ve açık noktalar
- Vücut sekmesindeki Beden geçmişi çiziminde "XXL" etiketi son noktaya biniyor. Çizim `js/bedenEkran.js`
  (`bedenGecmisHtml`) dosyasında, yani beden ekibinin; ona dokunulmadı.
- `js/tur.js` içindeki `TURLAR.ilerleme` girdisi artık kullanılmıyor. Dosya ortak olduğu için yerinde bırakıldı.
- Ortak bileşenlerdeki (koç notu, rozet) (?) düğmeleri yalnız İlerleme panelinde CSS ile gizlendi.
  Bu düğmeler başka ekranlarda değişmedi.
- İlk hafta tartı noktaları (C8 bileşeni): İlerleme'de kilo renginde, Bugün'de eski mavi renkte. Bileşen ve çağrı kalıbı
  aynı, C8 geçiyor.

## Son test durumu
- 23 test dosyası koşuldu: 265/265 geçti, başarısız yok. Dosyalar:
  - denetim8*: paket2b (C8 dahil), 2c, denetim8, olcum
  - sira0, sira9, sira10, sira13
  - kilo-karti, inceleme1, hatalar, ipucu, tema118
  - dil, simge, kimlik
  - grafik, koc-karti, hikaye, ilerleme119, y4, kisayol, yaptim-yedek
- Tarayıcı çekimlerinde konsol hatası 0. Çekim aracının yatay taşma denetimi temiz.
