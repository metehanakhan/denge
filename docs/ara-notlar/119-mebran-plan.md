# 119/mebran-plan — ara notu (mola, 11 Aralık)

Dal: `119/mebran-plan` (on/1.19'dan). Son commit: `1857641d ARA: Mebran plan koçu çekirdeği`. Push, etiket, APK yok.

## Bitenler
- `tests/veri/plan-ornek.mjs`: yapay "Deniz" planı (`ornekPlan()`), gerçek kişisel veri yok.
- `js/mebraPlan.js` (yeni):
  - Plan okuma yardımcıları (saf): `akisDurumu`, `akisKesiti`, `pencereDurumu`, `ogunSecenekleri`, `gununKalani`, `alisverisEksik`, `takviyeBul`, `adimBul`, `trendDurumu`, `asamaDurumu`, `takipDurumu`, `homaIr`, `klinikHoma`, `planGuvenlik`.
  - `planNiyeti` ve `PLAN_CEVAP`:
    - Niyetler: planGenel, planSimdi, planAdimYap, planOgun, planYedim, planAntrenman, planTakviye, planAlisveris, planAlindiYap, planAsama, planKural, planSapma, planPencere, planTakip, planKlinik, homaIr, planHedef, planEkle.
    - Plan yoksa her niyet "Planımı ekle" düğmesiyle nazik bir cevap verir.
  - Rutin görüşmesi:
    - Parçalar: `RUTIN_SORULARI` (19 soru; tanışmada sorulanlar atlanır), `rutinNiyeti`, `RUTIN_CEVAP`, `rutinCevaplari`, `gunOnizleme`, `rutinKayit`.
    - Görüşme bitince `kiloa:planOlustur` olayı gönderilir.
  - Yoğun mod:
    - Parçalar: `hizliIstek`, `yogunMod`, `yogunUygun`, `yogunSinirlari`, `yogunKapat`, `yogunHizliKayip`, `YOGUN_SORU`.
    - Akış: ilk istekte güvenlik sınırı anlatılır; ısrar edilirse ve koşullar tutarsa `kiloa:planAc { bolum: 'yogun-mod' }` düğmesi gösterilir.
  - Haftalık kontrol: `planZorSorusu`, `yumusatmaTeklifi`.
  - Hazır sorular: "Planım" kategorisi, 29 soru.
- `js/mebraPlanBilgi.js` (yeni): 19 öğretici konu, KILAVUZ ekleri ve `ALANLAR.plan`. Konular:
  - aralikli-oruc, hdl-yukselt, b12-metilkobalamin, ferritin-demir
  - protein-kas-koruma, ogun-siralamasi, lif-hedef, eklenen-yag
  - haftalik-tarti-trend, asamali-hedef, bakim-kalorisi, sapma-yonetimi
  - kafein-su, uyku-kortizol, sabah-ac-yuruyus, direnc-kilo-verirken
  - agresif-acik, yogun-mod
- `js/mebraBilgi.js`: `konuEkle` eklendi.
- `js/mebra.js` bağlantıları:
  - rutin kancası (`D.gorusmeNiyeti`'nden önce);
  - plan kancası ve plan alanı bilgi yönlendirmesi (sağlıktan önce);
  - `planKanca` (rutin bağlamı, "Rutine devam edelim" çipi, ısrar için `plan.konu='hizli'`);
  - `yeni` içine `rutin`, `plan` ve `guvenlikGun` alanları;
  - `kayitUygula` içine `P.rutinKayit`.
- Elle deneme (planlı demo, saat 14:00): 15 plan niyeti doğru yere gidiyor ve doğru kartı veriyor.

## Yarım kalanlar
- `js/mebraPlan.js` saat ekleri:
  - `${x.saat}'de` biçimindeki ekler sesli uyuma uymuyor (ör. "14:30'deki").
  - Plan: okunuşa göre ek veren `saatDe(hm, ki)` yardımcısını eklemek; ilgili 7 yerde (planAntrenman, planSapma ×2, planPencere ×2, rutin `yansitma`, `rutinBitir`) kullanmak.
  - Düzenleme komutu yalıtım nedeniyle reddedildi; Edit aracıyla tek tek yapılacak.
- `planSapma` metni: "14:30'deki ara öğün öğününü" yerine "Sıradaki öğünün saat …: …; onu planındaki gibi ye." yazılacak.

## Sıradaki adımlar (sırayla)
1. Saat eki düzeltmesi (yukarıda).
2. `js/mebraEylem.js` (119 bloğu): yeni eylem türleri, her biri için `yollar`, `eylemUygula` ve `denetle` dalları; hepsi Geri al ile.
   - planAdim (`plan.gunluk`)
   - planAlindi (`plan.alisveris`)
   - planYedim (`kalemleriEkle` ile öğüne yazar ve rutin adımını işaretler)
   - planYumusat
   - yogunKapat
3. `js/mebraKart.js` kartları (`Object.assign(KARTLAR, …)`):
   - planAkis
   - planOgun ("Bunu yedim" düğmesi `planYedim` bağlamıyla sorar)
   - planHafta
   - planAsama
   - planAlisveris (dokununca "alındı" olur)
   - rutinSoru (ilerleme çubuğu, `gorusmeSec`)
   - rutinOzet ("Planımı aç")
4. `js/mebraEkran.js` `eylemYap` içine `case 'planAc'`: önce `await kapat()`, sonra `kiloa:planAc { bolum }` olayı.
5. `css/app.css` sonuna `/* ==== 119/mebran-plan ==== */` bloğu; iki tema.
6. `js/mebraDiyetisyen.js` haftalık kontrol eklemeleri:
   - zorluk sorusundan sonra `h-plan` sorusu ("Bu hafta en zor olan adım hangisiydi?"), ardından onaylı yumuşatma teklifi;
   - yoğun mod açıksa `h-yogun` sorusu (halsizlik ve baş dönmesi);
   - kayıp iki hafta üst üste haftada %1,5'i geçerse normal moda dönme önerisi.
7. Hazır sorular: "Plan bilgisi" kategorisi (8–20 soru, takip soruları listede olmalı: Eklenen yağ sınırı neden?, 16:8 aralıklı oruç nedir?, HDL nasıl yükselir? …). `mebra-sorular.test` içinde 'plan' kategorisi için 20 sınırı gevşetilecek.
8. Testler:
   - Derlem: `tests/veri/mebra-derlem.mjs` içine en az 120 plan cümlesi, ayrıca rutin ve yoğun mod cümleleri.
   - Bilgi soruları: `tests/mebra-bilgi-sorular.mjs` içine her yeni konu için en az 2 soru.
   - Yeni dosya `tests/mebra-plan.test.mjs`:
     - plan var ve yok;
     - rutin akışı ve olaylar;
     - eylemleri uygula ve geri al;
     - kayıt modu taraması;
     - yoğun mod: ilk istek sınır açıklaması, ısrar teklif, koşul dışı ve hamilede teklif yok.
9. Belgeler: `docs/saglik/KAYNAKLAR.md` kaynakları, `docs/tasarim/MEBRA.md` "17. Plan koçu", HOMA-IR kaynağının `calc.js` kaynaklar bölümüne eklenmesi.
10. Kapılar (tek tek, `timeout` ile): mebra* testleri, dil, kimlik, beden-sohbet, mebra-plan; ardından `tools/hamile-tarama.mjs`.
11. Ekran görüntüleri: `tools/mebra-cekim.mjs` için `--cikti` bayrağı ve plan enjeksiyonu; iki tema, 412 px; çıktı `docs/tasarim/onay/119-mebran-plan/`.
12. KOORDINATOR_NOTLARI'na "119/mebran-plan — ONAY BEKLİYOR"; son rapor.

## Bilinen sorunlar ve dikkat
- Testler henüz hiç koşulmadı. Riskli noktalar:
  - Derlemde "bakım kalorim kaç" sorusu `tdee` niyetine gitmeli.
  - "daha hızlı vermek istiyorum" sorusu `taban` niyetinde kalmalı; ısrar bundan sonra gelir.
  - Plan bilgi ön yönlendirmesi sağlık testlerini ("HDL ne demek", "Ferritin nedir?") bozmamalı.
  - Hazır sorular testi "Sıralama kuralı neden?" ve "Yoğun mod nedir?" sorularını `bilgi` niyetinde bekliyor.
- "Planım" kategorisi 29 soru; testteki 8–20 sınırı gevşetilmeli.
- Python yazımı bazı dosyaları CRLF yaptı; git LF'ye çeviriyor. Commit'te sorun yok, gerekirse satır sonları düzeltilecek.
- `tools/hamile-tarama.mjs` tarayıcı kullanan ağır bir araç; en sona bırakılacak.

## Son test durumu
- `node --check` geçiyor: `js/mebraPlan.js`, `js/mebra.js`.
- Test takımları henüz koşulmadı.
