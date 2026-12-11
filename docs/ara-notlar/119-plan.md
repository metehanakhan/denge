# 119/plan: ara notu (mola, 11 Aralık)

**Durum (devamdan sonra): bitti.** Aşağıdaki sıradaki adımların hepsi yapıldı; ayrıntı ve kapı sonuçları
`docs/KOORDINATOR_NOTLARI.md` sonundaki "119/plan — ONAY BEKLİYOR" notunda. Bu dosya mola anının kaydı olarak kalır.

Dal: `119/plan` (temel `on/1.19`, d9548294). Son commit: 4afc1050. Çalışma ağacı temiz; yarım kalmış, commit edilmemiş bir değişiklik yok.

## Bitenler
- **js/plan.js** (çekirdek, DOM yok):
  - `planCoz` ayrıştırıcı: tablolar, akış, antrenman alt maddeleri, öğün havuzu ve makro, takviye, alışveriş, aşama, takip, klinik, profil ve ölçü önerisi. Bozuk girdide çökmez.
  - Plan oluşturma: `planOlustur(profil, cevaplar)`, EK SÖZLEŞME'nin bütün alanlarıyla; ayrıca `cevapNormalize` ve `alisverisTuret`.
  - Güvenlik:
    - `guvenlikDurumu` ve `guvenliEnAz`. Sınırlar calc.js `plan()` ile aynı; yuvarlama da aynı.
    - Hamilelikte ve yeme bozukluğu işaretinde oruç adımı ve yeme penceresi gizlenir.
  - Yoğun mod:
    - `yogunUygunluk`, `yogunOneri`, `yogunAc`, `yogunKapat`, `yogunSikayet`, `yogunKontrolGoruldu`, `hizliKayipVar`, `yogunDurumu`, `YOGUN_UYARI`, `YOGUN_RISKLER`, `sonSinyal`.
    - `guvenlikDurumu` ile birleşik.
  - Günlük kullanım: `simdikiAdim`, `gunlukIlerleme`, `adimIsaretle`, `asamaDurumu`, `ogunSecenekleri`, `secenekYaz`, `kalemSil`, alışveriş (haftalık sıfırlama), `profilFarki`, `profilUygula`, `tahlilEsle`, `tahlilAktar`.
  - Hatırlatma: `planHatirlatmalari` (kimlik 900–969) ve `hatirlatmaAyarla`.
  - Bugün kartı: `planBugunKarti` ve `planBugunTiklama`.
  - Olay dinleyicileri: `kiloa:planAc`, `kiloa:planOlustur`, belge düzeyinde tıklama.
- **js/calc.js**: `YOGUN_SINIR`, `yogunSinirlari` ve `yogunHedef` eklendi; kaynaklar dosyanın sonunda. `plan()` değişmedi.
- **tests/veri/ornek-plan.md**: yapay "Deniz" planı (demo profil; tahlil değerleri uydurma).
- **tests/plan.test.mjs**: 20 test, hepsi geçiyor. Ayrıştırıcı, bozuk girdi, güvenlik, hamilelik, yeme bozukluğu, oluşturma (cevaplı ve cevapsız, 5 profil), günlük, aşama, alışveriş, profil ve tahlil, hatırlatma, Bugün kartı, yoğun mod (3 test), kimlik.
- **js/views/bugun.js**: tek import, görev kartının hemen ardına tek ekleme.
- **İlk yükleme**:
  - index.html'e `modulepreload js/plan.js` eklendi.
  - sw.js'e `./js/plan.js` ve `./js/views/plan.js` eklendi.
  - tests/hesap.test.mjs'de modül sınırı 30'dan 31'e çıktı; bu test geçiyor.

## Yarım kalanlar / henüz yazılmayanlar
- **js/views/plan.js yok.** Çekirdek `ekranlar()` ile bu dosyayı tembel yüklüyor ve şu işlevleri bekliyor: `planimAc({bolum})`, `isaretBildir(tarih, id)`, `olusturOnizle(cevaplar)`. Dosya yazılana kadar Bugün kartına dokunmak ve olaylar sessizce boşa düşer.

## Sıradaki adımlar (sırayla)
1. **js/views/plan.js**:
   - Tam boy sayfa, `sayfaAc` sınıfı `tam-boy pl-sayfa`.
   - Üst kartta ilerleme halkası ve şu anki adım.
   - Çip sekmeleri: Bugün (zaman çizelgesi, işaret, bugünün antrenmanı), Öğünler ("Bunu yedim" ve Geri al), Takviye, Alışveriş, Aşamalar, Kurallar ve "Uzak durulacaklar", Tahlil (Kontrollerim'e bağlantı: `saglikEkran.saglikAc('tahlil')`), Yoğun mod (onay kartı: "Anladım, yoğun modu aç"; tek dokunuşla kapat).
   - İçe aktarma ekranı `iceAktarAc`: dosya ya da yapıştırma, önizleme, üzerine yazma onayı, sonra ayrı profil ve ölçü onayı.
   - `olusturOnizle`, hatırlatma alt sayfası, eski 30 günlük plana bağlantı (`planEkran.planAc`).
   - Kayıt modunda kcal hedefi, aşama, oruç, pencere ve yoğun mod gizlenir.
   - `bugun?plan=1` rotası `js/plan.js` içinde `hashchange` ile işlenecek.
2. css/app.css sonuna `/* ==== 119/plan ==== */` bloğu:
   - `.pl-bugun`, `.pl-hk-iz` ve `.pl-hk-dolu`, zaman çizelgesi, kartlar.
   - Kırmızı yalnız `.guvenlik` içinde; büyük harf dönüşümü yok; dokunma alanı 44 px; iki tema.
3. js/views/daha.js: `planim` satırı yeni Planım'ı açar, satır kimliği aynı kalır. "Yoğun modu kapat" satırı yalnız mod açıkken görünür.
4. js/bildirim.js: `bildirimPlani` çıktısına `planHatirlatmalari()` eklenecek.
5. Belgeler:
   - CLAUDE.md "Güvenlik sınırları" maddesine yoğun mod istisnası için tek cümle.
   - docs/KOORDINASYON.md §4'e kaynaklı kısa not.
6. tools/hamile-tarama.mjs ve tools/tasma-denetimi.mjs `YERLER` listesine Planım girdileri; örnek plan fetch ile yüklenir.
7. tools/plan-cekim.mjs ile 412 px gece ve gündüz görüntüleri `docs/tasarim/onay/119-plan/` altına; KOORDINATOR_NOTLARI'na "119/plan — ONAY BEKLİYOR" notu.
8. Kapılar sırayla, her biri `timeout 900` ile:
   - kendi testlerim
   - dil, simge, kimlik ve sira3 testleri
   - `tasma-denetimi --hizli`
   - `kelime-butcesi`
   - `hamile-tarama`
9. Son rapor (EK SÖZLEŞME'nin son hâli dahil).

## Bilinen sorunlar ve açık noktalar
- İlk yükleme 31 modüle çıktı, çünkü Bugün kartı çekirdeği ilk yüklemede istiyor; ekranlar tembel kalıyor.
- Yoğun mod yalnız Planım'ın kalori hedefini etkiliyor. Uygulamanın genel `plan()` hedefine bağlanmadı; bu bilerek böyle.
- Yeme bozukluğu ve kriz işareti için bir veri sözleşmesi gerekiyor. Okunan yerler:
  - `s.mebra.sinyaller [{tur:'yemeSinyali'|'kriz', t}]`
  - sohbet mesajlarındaki `niyet`
  - `profil.saglik.yemeBozuklugu`
  - `s.mebra.rutin.yemeBozuklugu`

  Mebran ekibi bu alanları yazmalı.
- Ad çakışması: eski 30 günlük rutin de "Planım" adını taşıyor. Ayarlar'daki satır yeni ekranı açacak; eski rutine yeni ekranın içinden gidilecek.

## Son test durumu
- `node --test tests/plan.test.mjs`: 20/20 geçiyor.
- hesap.test'teki ilk yükleme testi geçiyor.
- Öteki kapılar henüz çalıştırılmadı.
