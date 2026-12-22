# Besin değeri denetimi (22 Aralık 2026)

Kullanıcı kararı: hatalı bilgi, bilgi vermemekten kötü. **Türkiye verisi esas**: önce Türkiye'de satılan ürünün Türkçe etiketi ve Türk
akademik ya da resmî kaynağı; yabancı tablo yalnız Türk karşılığı yoksa ve ekranda "yabancı kaynak, tahmini" yazarak.

## Sayılar
| | Kayıt | |
|---|---|---|
| Taranan paketli ürün | 5.420 | 5.209 manifest ürünü + manifestte olmayan 211 eski Open Food Facts kaydı |
| Taranan temel besin ve yemek | 1.411 | `js/foods.js` |
| Ürün sayfası yeniden açılıp okunan paketli ürün | 770 | en şüpheliler, sonra en çok kullanılan raflar; rastgele örnek 58 üründe aktarım birebir tuttu |

**Paketli ürün sınıfları** (`dogrulama`, tools/veri/besin-denetim.json)
| Sınıf | Ürün | Anlamı |
|---|---|---|
| etiket | 3.230 | Değer Türkiye market sayfasındaki etiketten; tablo kendi içinde tutuyor |
| iki-kaynak | 497 | Türkçe etiket ayrıca açılıp karşılaştırıldı, gerekirse düzeltildi |
| gonullu | 1.211 | Yalnız Open Food Facts gönüllüsünün girdiği değer; tutarlı ama etiketle karşılaştırılmadı |
| tahmini | 186 | Etiketten çevrildi (porsiyon ya da hazırlanmış hâl) ya da aynı türün ortancası; ekranda "tahmini" |
| supheli | 85 | Değerler birbirini tutmuyor ya da iki kaynak farklı; ekranda "tahmini" ve nedeni |

Besin alanı düzeltilen ürün 383, alerjen ya da "iz" bilgisi eklenen 133, çelişkili vegan ya da glutensiz ibaresi kaldırılan 8, gizlenen 10.

**Temel besinler** (tools/veri/temel-denetim.json)
| Kaynak | Kayıt |
|---|---|
| Türkiye'de satılan ürünlerin etiketleri (ortanca) | 119 |
| Türk akademik çalışması | 20 |
| Yabancı resmî tablo (Norveç, Kanada, ABD, İngiltere) ile karşılaştırıldı | 118 |
| Uygulamadaki tarifin malzemelerinden hesap | 177 |
| Zincir kafenin kendi kcal tablosu | 75 |
| Zincir kafe, benzer tariflerin ortalaması | 272 |
| Bağımsız kaynakla doğrulanamadı, ekranda "tahmini" | 630 |

## En sık hatalar
1. **Porsiyon değeri 100 g diye yazılmış** (yaklaşık 50 ürün): Lay's Klasik 131 → 548 kcal, Damak kare 141 → 551.
2. **Suyla hazırlanmış değer kuru pakete uygulanmış** (92 ürün: çorba, noodle, 3'ü 1 arada): Knorr Tarhana 24 → 333 kcal.
3. **Tuz sodyum sanılıp 2,5 ile çarpılmış** ya da 0 bırakılmış: Eti Form 5,8 → 2,3 g; Namet pastırma 0,02 → 7,0 g.
4. **Değer başka üründen kopyalanmış:** kuru meyve karışımında meyve suyu, kuru incirde tuzlu fıstık, tel kadayıfta yufka değeri.
5. **Temel besinler yabancı ortalamaydı:** domates salçası sodyumu 1.200 → 280 mg, soda 120 → 18 mg, siyah zeytin 260 → 364 kcal,
   tam yağlı beyaz peynir 264 → 310 kcal, kuru fasulyede lif 15 → 28 g, et döner 280 → 345 kcal.
6. **Beyan alerjenle çelişiyordu:** süt ya da yumurta içeren ürünlerde "vegan", buğday içeren üründe "glutensiz".

## Yöntem
- Kendi içinde tutarlılık: makro toplamı, şeker ≤ karbonhidrat, doymuş yağ ≤ yağ, enerji = 4P + 4K + 9Y + 2 lif (tatlandırıcı ve alkol ayrı), kuru
  üründe besin öğelerinin alt sınırı, tuz ve sodyum, kJ ile kcal karışması.
- Porsiyon ya da hazırlanmış değer, ürünün kuru madde oranıyla çevrildi; aynı ürünün 100 g etiketi bulunanlarda çevrim %4 içinde tuttu.
- Temel besinde "Türkiye etiketi" = Türkiye'de satılan ürünlerin etiket ortancası; ürün sayısı ekranda yazar.
- Karbonhidrat: paketli üründe etiket gibi lif hariç, temel besinde lif dahil.
- Türk kaynakları: Karaağaoğlu 2008 (ekmek), Karabudak 2013 (pastane), Çimen ve Çiçek 2021 (döner, köfte), Türkmen ve Tiske İnan 2025 (tavuk döner),
  Şanlı ve Anlı 2020 (çökelek), Oruç ve İzgi 2020 (maden suyu), Kocatepe 2011 (hamsi), Yüksel 2020 (dut pestili), Çakmakçı ve Aydın 2001 (kadayıf),
  Fermente Süt Ürünleri Tebliği 2022/44.

## Açık kalanlar
- **TürKomp** (turkomp.tarimorman.gov.tr) bütün gün açılmadı. Açılınca önce: taze meyve ve sebze, pişmiş et, tavuk ve balık, alıç, dut, kuşburnu, kinoa.
- 1.211 gönüllü girişi ürünün Türkçe etiketi; 211 eski kayıt aynı durumda.
- 85 şüpheli ürün: paketin kendisi görülmeli.
- Dut (karbonhidrat 9,8 g; Türk çalışmalarında çözünür kuru madde %20) ve alıç düşük görünüyor; tam bileşim bulunamadı.
- Raf hatası (değer doğru): Heinz Acılı Mayonez bisküvide, Danone ve Pınar Kido süt çikolatada, bazı yoğurtlu cipsler yoğurtta.

## Yeniden üretim (sıra önemli)
```
python3 tools/besin-duzelt.py          # besin-denetim.json → urun-manifest.json (yalnız besin, alerjen, beyan alanları)
node tools/paketli-uret.mjs            # → js/paketli.js, js/urunDetay.js
node tools/besin-kaynak-uret.mjs       # temel-denetim.json → js/besinKaynak.js
node --test tests/besin-denetim.test.mjs
```
Manifest başka dalda yeniden üretilir ya da birleştirilirse ilk iki komut yeniden koşulur. Yeni ürün `besin-denetim.json`'a
sınıfıyla eklenmeden test geçmez.
