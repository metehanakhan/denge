# 119/bilgi — ara notu (mola)

Dal: `119/bilgi` (on/1.19'dan). Son commit: `b7929dca` (ARA). Push, etiket, sürüm, APK yok.

## Bitenler

- `js/mebraBilgiEk.js` (yeni dosya, saf veri) şunları içeriyor:
  - `KILAVUZ_EK`: her sayının kaynağı yanında.
  - `KURUMLAR_EK` ve `ALANLAR_EK`: yeni alanlar aliskanlik, egzersiz, bilim, pisirme, guvenli.
  - `EK_KONULAR`: **182 yeni konu**. Toplamda 384 konu var; önceki sayı 202'ydi.
- Alan alan konu sayıları:

  | Alan | Konu | İçerik |
  |---|---|---|
  | mutfak | 32 | |
  | disarida | 15 | Türk mutfağı ve sokak yemekleri birlikte 50 konu |
  | egzersiz | 38 | |
  | aliskanlik | 30 | |
  | pisirme | 17 | |
  | guvenli | 14 | |
  | bilim | 13 | |
  | mit | 7 | |
  | olcu | 5 | Tartı dalgalanması |
  | ozel | 4 | Ramazan |
  | icecek | 3 | |
  | etiket | 2 | |
  | alisveris | 2 | |
- `js/mebraBilgi.js` içinde yalnız küçük bir birleştirme yapıldı:
  - import eklendi.
  - `Object.assign(KILAVUZ, KILAVUZ_EK)`, `KURUMLAR.push`, `Object.assign(ALANLAR, ALANLAR_EK)`.
  - `konulariKur(... , ...EK_KONULAR)`.
  - `bilgiCevabi(id, s, { detay })` ile "daha fazla" ayrıntısı (`d` alanı) eklendi. Kayıt modunda ky varsa ayrıntı verilmez. Dönüşte `detayVar` alanı var.
  - Mevcut `gece-acikma` konusuna `birak` eklendi, böylece "gece acıktım ne atıştırayım" sorusu ogunFikri'ye gidiyor.
- Geçici doğrulama aracıyla (`_dogrula.mjs`, commit edilmez) yeni konuların hepsi şu denetimlerden geçti:
  - Kaynak ve alan doğru.
  - Düz metinde rakam yok.
  - Her metin 2–4 cümle.
  - YASAK ifadesi yok, suçlayıcı sözcük yok, ok ve nokta-ayraç yok.
  - Tıbbi konularda doktora yönlendirme var.
  - Kayıt modunda `tara` temiz ve kilo dili yok.
  - `undefined` ya da `NaN` çıkmıyor.

## Yarım kalanlar

1. `js/mebraBilgiEk.js`:
   - `egzersiz-nefes` konusunun bütün kalıpları `nefes` (oyun) niyetine gidiyor. Ya kalıpları değiştir ya konuyu çıkar.
   - `aliskanlik-zinciri` içindeki 'yeni aliskanlik nasil kalici' kalıbı `aliskanlik-olustur`'a gidiyor; çıkar.
   - Çip denetimini yeniden çalıştır (`node _dogrula.mjs --kalip`). Son düzeltmeler: 'Soğuk havada yürüyüş yapılır mı?' ve 'Yemeğe daha az yağ nasıl koyarım?'.
   - Yaklaşık 200 hedefi için 18'den fazla konu daha ekle. Adaylar:
     - Bilim: lif çeşitleri, tam tahıl etiketi, omega-3 kaynakları, kuruyemiş porsiyonu (çakışma denetimiyle).
     - Mutfak: hazır çorba, kahvaltı tabağı, simit-poğaça, airfryer tarifleri.
     - Egzersiz: merdiven, set-tekrar, ısınma örneği.
     - Alışkanlık: ödül sistemi, hafta sonu planı.
     - Alışveriş: liste.
2. `js/mebra.js`: henüz dokunulmadı. Bilgi bloğunda (yaklaşık satır 365) "daha fazla / devamını anlat / ayrıntı ver" geldiğinde, konunun `d` alanı varsa ve ayrıntı henüz gösterilmediyse `BL.bilgiCevabi(id, s, { detay: true })` gösterilecek; yoksa `sonrakiKonu` çağrılacak. Ayrıca `yeni` bağlamına `bilgiDetay` eklenecek ve `detayVar` olduğunda "Daha fazla anlat" çipi gösterilecek. Bu kod `// ==== 119/bilgi ====` işaretiyle eklenecek.

## Sıradaki adımlar

1. Yukarıdaki iki kalıp sorununu düzelt ve konu sayısını yaklaşık 200'e tamamla.
2. `mebra.js` "daha fazla" bağlantısını yap.
3. `tests/mebra-bilgi-sorular-ek.mjs` dosyasını yaz: her yeni konu için en az 2 doğal soru olacak. Dosya `mebra-bilgi-sorular.mjs` sonunda `Object.assign(SORULAR, SORULAR_EK)` ile bağlanacak.
4. `js/mebraSozluk.js` sonuna yazım hatalarını ekle (skuat, plenk, kardio, pilatez, diyetde…).
5. `js/mebraSorular.js` sonuna `kategoriEkle` ile en az 40 hazır soru ekle. Kategoriler: Türk mutfağı, Alışkanlık ve motivasyon, Egzersiz, Güvenli kilo verme ('kilo' koşulu). Her sorunun tam 3 takip sorusu olacak.
6. `tests/veri/mebra-derlem.mjs`: en az 250 yeni cümle ekle. Ayrıca taban 4 hatası düzeltilecek:
   - "önce sonra fotoğrafı" sorusunun beklentisi 'rehberFoto|bilgi' olacak.
   - "zayıflama hapı" ve "ozempic" sorularının beklentisi 'saglik|saglikBilgi' olacak.
   - "gece acıktım ne atıştırayım" çözüldü.
7. Gerekirse `tests/mebra-bilgi-ek.test.mjs` ekle: sayı, ayrıntı akışı, kayıt modunda d metni.
8. Kapıları tek tek, timeout ile çalıştır:
   - `node --test tests/mebra*.test.mjs tests/dil.test.mjs tests/kimlik.test.mjs tests/beden-sohbet.test.mjs`
   - derlem
   - `node tools/hamile-tarama.mjs`
9. Belgeleri güncelle: MEBRA.md'ye "18. Genişletilmiş bilgi" bölümü, KOORDINATOR_NOTLARI'na "119/bilgi" notu. `_kl.mjs` ve `_dogrula.mjs` silinecek, sonra commit.

## Bilinen sorunlar

- `tests/mebra-bilgi.test.mjs` şu an kırmızı. Yeni konuların `SORULAR` girdisi henüz yok; bu bekleniyordu ve 3. adımda çözülecek.
- Derlemin başlangıç doğruluğu %99,4 (619/623). %99,8 hedefi için 6. adımdaki beklenti düzeltmeleri gerekiyor.
- "belim ağrıyor hangi egzersiz" sorusu `saglik` niyetine gidiyor. Güvenli olduğu için bırakıldı.

## Son test durumu

- Kapı testleri bu oturumda henüz çalıştırılmadı. Yalnız geçici doğrulama aracı çalıştı: yapı denetimleri temiz, kalıp ve çip sorunları yukarıda listelendi.

## Sonuç (devam sonrası)

Plan tamamlandı; ara not yalnız geçmiş için duruyor. Güncel durum: `docs/KOORDINATOR_NOTLARI.md` "119/bilgi" ve `docs/tasarim/MEBRA.md` §18.
