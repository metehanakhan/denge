# Görsel arama görevi (Kiloa 1.20.1)

Amaç: Bir besin uygulamasında her yemek kaydının görseli, adıyla birebir uyan, lisanslı bir fotoğraf olmalı. Sana verilen listedeki (`liste-N.json`) her "tür" için TEK uygun fotoğraf bul, kaynağı indir, işleme ayarını yaz. Uygulama koduna dokunma.

## Her tür için
- `tur`: dosya kimliği (çıktıda `kaynak` adı bundan türetilir), `ara`: İngilizce arama ipucu, `adlar`: bu görseli kullanacak Türkçe kayıt adları.
- Fotoğraf adlardaki belirleyici malzemeyi GÖRÜNÜR biçimde göstermeli (limonlu cheesecake: limon ya da limon kreması görünür; havuçlu kek: havuçlu kek dokusu; frambuazlı: frambuaz). Adla çelişen belirgin malzeme olmasın (limonlu yerine çilekli değil).
- Tek porsiyon / tek ürün; insan, yüz, el, logo, marka yazısı, filigran yok. Çözünürlük en az ~1000 px.
- İki uygun biçim:
  - `mod: "daire"`: yemek yuvarlak tabak/kâse içinde ve tabak kadrajda TAM görünüyor (kesilmemiş), tam üstten ya da üstten yakın. `daire: [cx, cy, r]` tabağın merkezi ve yarıçapı, KAYNAK GENİŞLİĞİNE oranla (cx = x/genişlik, cy = y/genişlik, r = r/genişlik). OpenCV HoughCircles kullanabilirsin; sonra daireyi resmin üstüne çizip GÖZLE doğrula.
  - `mod: "nesne"`: tek ürün düz/sade zeminde (dilim pasta, kurabiye, muffin, kruvasan, kuru meyve, içecek bardağı). Arka plan rembg ile kesilecek; zemin sade ve ürünle zıt olsun, çevrede başka nesne olmasın.

## Kaynaklar (sırayla)
1. Wikimedia Commons (tercih): API `https://commons.wikimedia.org/w/api.php` (User-Agent: `KiloaGorselArama/1.0 (yerel proje)`; "too busy" hatasında birkaç saniye bekleyip yeniden dene). Arama: `action=query&list=search&srnamespace=6&srsearch=...`; bilgi: `prop=imageinfo&iiprop=url|size|extmetadata&iiextmetadatafilter=LicenseShortName|Artist&iiurlwidth=2400`. Lisans: CC0, Public domain (yaz: "Kamu malı"), CC BY x.x, CC BY-SA x.x. Fotoğrafçı adı: Artist alanının düz metni (HTML'siz).
2. Pexels: WebSearch ile `pexels.com` sayfası bul; görseli `https://images.pexels.com/photos/<ID>/pexels-photo-<ID>.jpeg?auto=compress&cs=tinysrgb&w=2400` ile indir. Fotoğrafçı adını (WebSearch sonucu ya da sayfa başlığı) kesin bilmiyorsan Pexels'i KULLANMA. `sayfa` biçimi tam olarak `https://www.pexels.com/photo/<slug>-<ID>/`. Lisans: "Pexels License".
3. Unsplash ve zincir kafe siteleri: kullanma.

## İndirme
- Kaynağı JPEG olarak `<depo>\gorsel-kaynak\<kaynak>.jpg` yoluna kaydet (PNG ise RGB JPEG'e çevir, kalite 92). `kaynak` adı: Commons için `commons-<tur>`, Pexels için `pexels-<ID>`.
- İndirdiğin her adayı gözle incele (Read aracıyla küçültülmüş hâlini aç). Uymayanı ele.

## Çıktı
`liste-N.sonuc.json` (aynı klasörde), dizi; her tür için:
```json
{"tur": "...", "bulundu": true, "kaynak": "commons-...", "sayfa": "https://commons.wikimedia.org/wiki/File:...", "foto": "Fotoğrafçı", "lisans": "CC BY-SA 4.0", "mod": "nesne", "daire": null, "alt": "Türkçe kısa açıklama: görünen yemek, ör. 'Bir dilim limonlu cheesecake' ya da 'Beyaz tabakta tavuklu bulgur pilavı, tam üstten'", "not": "gerekirse kısa not"}
```
Bulamazsan: `{"tur": "...", "bulundu": false, "neden": "kısa neden (ne arandı)"}`. Bir tür için en çok ~4 dakika harca; ilk uygun adayı al, bulamadığında geç. `ara` boşsa Türkçe adlardan kendin İngilizce arama terimi çıkar (Türk yemeklerinde Türkçe adla da Commons'ta ara).
Kısa bir özetle bitir: bulunan / bulunamayan sayısı.

## Ek (akşam turu, liste 31–34)
- Birebir fotoğraf yoksa aynı yemek türünün adla ÇELİŞMEYEN genel fotoğrafı kabul edilir (ör. "Fındıklı pasta" için üstünde fındık görünmese de çelişen malzemesi olmayan kremalı pasta dilimi; "Pırasa çorbası" için yeşilimsi kremalı çorba). Bu durumda `not` alanına "genel" yaz. Çelişen malzeme (adda olmayan meyve, sos, et) görünüyorsa kabul etme.
- `onceki` alanı varsa o tür daha önce denenip bulunamamıştır; nedenini oku, aynı yolu tekrarlama.
- Bir tür için en çok 3 dakika. Commons'a istekleri sırayla at (paralel istek yok); 429 ya da "too busy" alırsan 30 saniye bekle. Bilgisayar yorgun: aynı anda tek indirme, büyük işlem yok.
- `mod` "daire" ise daire yarıçapı kaynak genişliğinin en az %20'si olsun (küçük daire bulanık çıkar); değilse "nesne" seç.
