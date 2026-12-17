// Mebra hazır soru rehberi (118/sorular, docs/tasarim/MEBRA.md §11): kullanıcı "ne sorayım" diye düşünmesin; kategori →
// soru → cevap → takip soruları. Saf veri ve yardımcılar (DOM yok); arayüz js/mebraRehber.js'te.
// Her soru: { m: metin, n: anla()'nın bulması gereken niyet, t: [3 takip sorusu (metin)], k?: koşul }.
// Koşullar: 'kilo' kayıt modunda (hamilelik / emzirme) gizli: kilo verme odaklı ya da cevabı kayıt moduna henüz uymayan
// (ör. "Neler yapabilirsin?" ve Ayarlar cevabı "kalan kalori", "hedef kilo" der), 'olcu' ölçü girildiyse,
// 'tarti' en az iki tartı varsa, 'aksam' saat 15.00'ten sonra, 'sabah' 05.00–11.00.
// Doğruluk: her soru anla() ile kendi niyetine gider, cevapla() boş ya da "anlamadım" olmayan bir cevap verir
// (tests/mebra-sorular.test.mjs). Yeni yardımcı modüller kendi sorularını kategoriEkle() ile ekler (aynı id: sona eklenir).
// Kullanım kaydı s.mebra.sorular = { son: [metin…] (en çok 8), say: { metin: n } (en çok 30) }; küçük JSON.
import { ASISTAN_ADI } from './asistanAd.js';

export const SON_SINIR = 8;
export const SAY_SINIR = 30;
export const TAKIP_SAYISI = 3;
export const CIP_SINIR = 6;

const S = (m, n, t, k = null) => ({ m, n, t, ...(k ? { k } : {}) });

// Sıra: rehberde görünen sıra. simge: js/mebraRehber.js SIMGE anahtarı.
export const KATEGORILER = [
  {
    id: 'bugun', ad: 'Bugün ve ilerleme', simge: 'bugun', sorular: [
      S('Bugün ne yapayım?', 'bugunNe', ['Kaç kalorim kaldı?', 'Suyum ne durumda?', 'Bugün ne yedim?']),
      S('Kaç kalorim kaldı?', 'kalanKalori', ['Akşama ne yesem?', 'Bugün ne yedim?', 'Proteinim yetti mi?'], 'kilo'),
      S('Bugün ne yedim?', 'ogunDurum', ['Kaç kalorim kaldı?', 'Bugün nasıldı?', 'Dün ne yedim?']),
      S('Dün ne yedim?', 'ogunDurum', ['Bugün ne yedim?', 'Haftam nasıl geçti?', 'Bugün ne yapayım?']),
      S('Bugün nasıldı?', 'ozet', ['Haftam nasıl geçti?', 'Küçük zaferlerim', 'Alışkanlıklarım neler?']),
      S('Haftam nasıl geçti?', 'ozet', ['Alışkanlıklarım neler?', 'Serim kaç gün?', 'Haftalık ortalamam ne?']),
      S('Serim kaç gün?', 'seri', ['Küçük zaferlerim', 'Bugün ne yapayım?', 'Haftam nasıl geçti?']),
      S('Küçük zaferlerim', 'zafer', ['Serim kaç gün?', 'Kilom nasıl gidiyor?', 'Bugün nasıldı?']),
      S('Alışkanlıklarım neler?', 'aliskanlik', ['Haftam nasıl geçti?', 'Bugün ne yapayım?', 'Ruh hâlim nasıl gidiyor?']),
      S('Proteinim yetti mi?', 'protein', ['Protein nereden alırım?', 'Kaç kalorim kaldı?', 'Ara öğün fikri']),
      S('Bugün çok yedim', 'zorGun', ['Bugün ne yapayım?', 'Yarının menüsü', 'Tok tutan ne var?']),
      S('Ruh hâlimi kaydet', 'ruhSor', ['Ruh hâlim nasıl gidiyor?', 'Bugün nasıldı?', 'Bana bir şey söyle']),
      S('Ruh hâlim nasıl gidiyor?', 'ruhOzet', ['Ruh hâlimi kaydet', 'Alışkanlıklarım neler?', 'Haftam nasıl geçti?']),
    ],
  },
  {
    id: 'yemek', ad: 'Yemek ve kalori', simge: 'yemek', sorular: [
      S('Mercimek çorbası kaç kalori?', 'kacKalori', ['Mercimek çorbası tarifi', 'Pilav kaç kalori?', 'Kaç kalorim kaldı?']),
      S('Bir simit kaç kalori?', 'kacKalori', ['Kahvaltıda ne yesem?', 'Bir muz kaç kalori?', 'Tok tutan ne var?']),
      S('Bir muz kaç kalori?', 'kacKalori', ['Ara öğün fikri', 'Bir elma kaç kalori?', 'Bir simit kaç kalori?']),
      S('Bir elma kaç kalori?', 'kacKalori', ['Bir muz kaç kalori?', 'Ara öğün fikri', 'Tatlı krizim var']),
      S('Pilav kaç kalori?', 'kacKalori', ['Bulgur pilavı kaç kalori?', 'Makro nedir?', 'Ne pişireyim?']),
      S('Bulgur pilavı kaç kalori?', 'kacKalori', ['Pilav kaç kalori?', 'Lif dersi', 'Kısır tarifi']),
      S('Ayran kaç kalori?', 'kacKalori', ['İçecek dersi', 'Lahmacun kaç kalori?', 'Suyum ne durumda?']),
      S('Protein nereden alırım?', 'protein', ['Proteinim yetti mi?', 'Protein dersi', 'Tok tutan ne var?']),
      S('Kahvaltıda ne yesem?', 'tarifTur', ['Menemen nasıl yapılır?', 'Bir simit kaç kalori?', 'Protein nereden alırım?']),
      S('Ara öğün fikri', 'ogunFikri', ['Tok tutan ne var?', 'Tatlı krizim var', 'Bir muz kaç kalori?']),
      S('Tok tutan ne var?', 'ogunFikri', ['Lif dersi', 'Protein nereden alırım?', 'Çok acıktım']),
      S('Tatlı krizim var', 'tatliCekti', ['Tatlı dersi', 'Ara öğün fikri', 'Bir elma kaç kalori?']),
      S('Çok acıktım', 'acim', ['Tok tutan ne var?', 'Ne pişireyim?', 'Kaç kalorim kaldı?']),
      S('Tuz neden önemli?', 'sodyum', ['Tuz dersi', 'Tartı neden arttı?', 'Ne kadar tuz yemeliyim?']),
      S('Tercihlerim neler?', 'tercihListe', ['Ne pişireyim?', 'Yarının menüsü', 'Salata öner']),
    ],
  },
  {
    id: 'tarif', ad: 'Tarifler ve menü', simge: 'tarif', sorular: [
      S('Ne pişireyim?', 'tarifOner', ['Salata öner', 'Yarının menüsü', 'Elimde tavuk, brokoli ve yoğurt var']),
      S('Akşama ne yesem?', 'tarifOner', ['Çorba öner', 'Kaç kalorim kaldı?', 'Hafif yemek öner']),
      S('Hafif yemek öner', 'tarifOner', ['Salata öner', 'Çorba öner', 'Yarının menüsü']),
      S('Salata öner', 'tarifTur', ['Çorba öner', 'Kısır tarifi', 'Ne pişireyim?']),
      S('Çorba öner', 'tarifTur', ['Mercimek çorbası tarifi', 'Salata öner', 'Mercimek çorbası kaç kalori?']),
      S('Tatlı öner', 'tarifTur', ['Tatlı krizim var', 'Tatlı dersi', 'Ara öğün fikri']),
      S('Mercimek çorbası tarifi', 'tarifDetay', ['Mercimek çorbası kaç kalori?', 'Alışveriş listesi', 'Çorba öner']),
      S('Menemen nasıl yapılır?', 'tarifDetay', ['Kahvaltıda ne yesem?', 'Kısır tarifi', 'Ne pişireyim?']),
      S('Kısır tarifi', 'tarifDetay', ['Bulgur pilavı kaç kalori?', 'Salata öner', 'Ne pişireyim?']),
      S('Kuru fasulye tarifi', 'tarifDetay', ['Pilav kaç kalori?', 'Protein nereden alırım?', 'Çorba öner']),
      S('Yarının menüsü', 'yarinMenu', ['Alışveriş listesi', 'Ne pişireyim?', 'Tercihlerim neler?']),
      S('Alışveriş listesi', 'alisveris', ['Yarının menüsü', 'Ne pişireyim?', 'Elimde tavuk, brokoli ve yoğurt var']),
      S('Elimde tavuk, brokoli ve yoğurt var', 'malzemeTarif', ['Ne pişireyim?', 'Alışveriş listesi', 'Yarının menüsü']),
    ],
  },
  {
    id: 'disarida', ad: 'Dışarıda yemek', simge: 'disarida', sorular: [
      S('Dışarıda ne yesem?', 'disarida', ['Kebapçıdayım, ne yesem?', 'Fast food yiyeceğim', 'Dışarıda yemek dersi']),
      S('Kebapçıdayım, ne yesem?', 'disarida', ['Adana kebap kaç kalori?', 'Ayran kaç kalori?', 'Dışarıda yemek dersi']),
      S('Pidecideyim', 'disarida', ['Lahmacun kaç kalori?', 'Lahmacun dersi', 'Ayran kaç kalori?']),
      S('Dönercideyim', 'disarida', ['Döner kaç kalori?', 'Ayran kaç kalori?', 'Kaç kalorim kaldı?']),
      S('Esnaf lokantasındayım', 'disarida', ['Kuru fasulye tarifi', 'Pilav kaç kalori?', 'Porsiyon dersi']),
      S('Fast food yiyeceğim', 'disarida', ['İçecek dersi', 'Kızartma dersi', 'Kaç kalorim kaldı?']),
      S('Balıkçıdayım', 'disarida', ['Protein nereden alırım?', 'Salata öner', 'Dışarıda ne yesem?']),
      S('Kafedeyim', 'disarida', ['Pastanedeyim', 'Tatlı krizim var', 'İçecek dersi']),
      S('Pastanedeyim', 'disarida', ['Tatlı dersi', 'Kafedeyim', 'Tatlı krizim var']),
      S('Lahmacun kaç kalori?', 'kacKalori', ['Pidecideyim', 'Lahmacun dersi', 'Ayran kaç kalori?']),
      S('Adana kebap kaç kalori?', 'kacKalori', ['Kebapçıdayım, ne yesem?', 'Döner kaç kalori?', 'Kaç kalorim kaldı?']),
      S('Döner kaç kalori?', 'kacKalori', ['Dönercideyim', 'Adana kebap kaç kalori?', 'Dışarıda yemek dersi']),
      S('Dışarıda yemek dersi', 'ders', ['Dışarıda ne yesem?', 'Porsiyon dersi', 'İçecek dersi']),
    ],
  },
  {
    id: 'kilo', ad: 'Kilo ve tartı', simge: 'kilo', sorular: [
      S('Kilom nasıl gidiyor?', 'kiloTrend', ['Haftalık ortalamam ne?', 'Hedefime ne zaman ulaşırım?', 'Tartı neden arttı?'], 'kilo'),
      S('Kaç kilo verdim?', 'kiloTrend', ['Kilom nasıl gidiyor?', 'Küçük zaferlerim', 'Hedefime ne zaman ulaşırım?'], 'kilo'),
      S('Haftalık ortalamam ne?', 'haftalikOrt', ['Kilom nasıl gidiyor?', 'Tartı neden arttı?', 'Ne zaman tartılmalıyım?'], 'kilo'),
      S('Hedefime ne zaman ulaşırım?', 'hedefTarih', ['Kilom nasıl gidiyor?', 'Kalori açığı ne?', 'Hızlı kilo vermek istiyorum'], 'kilo'),
      S('Neden kilo vermiyorum?', 'durgunluk', ['Tartı neden arttı?', 'Kalori açığı ne?', 'Bugün ne yapayım?'], 'kilo'),
      S('Kilom neden durdu?', 'durgunluk', ['Haftalık ortalamam ne?', 'Tartı dersi', 'Neden kilo vermiyorum?'], 'kilo'),
      S('Tartı neden arttı?', 'suTutma', ['Tuz neden önemli?', 'Haftalık ortalamam ne?', 'Tartı dersi'], 'kilo'),
      S('Bir gecede neden kilo aldım?', 'suTutma', ['Tartı neden arttı?', 'Tuz dersi', 'Ne zaman tartılmalıyım?'], 'kilo'),
      S('Hızlı kilo vermek istiyorum', 'taban', ['Neden 1500\'ün altına inmiyoruz?', 'Kalori açığı ne?', 'Hedefime ne zaman ulaşırım?'], 'kilo'),
      S('Ne zaman tartılmalıyım?', 'rehberTarti', ['Her gün tartılmalı mıyım?', 'Kilomu nasıl girerim?', 'Tartı dersi']),
      S('Her gün tartılmalı mıyım?', 'rehberTarti', ['Ne zaman tartılmalıyım?', 'Haftalık ortalamam ne?', 'Tartı dersi']),
      S('Kilomu nasıl girerim?', 'rehberTarti', ['Ne zaman tartılmalıyım?', 'Kilom nasıl gidiyor?', 'Fotoğraf nasıl eklenir?']),
      S('Tartı dersi', 'ders', ['Her gün tartılmalı mıyım?', 'Tartı neden arttı?', 'Sıradaki ders']),
    ],
  },
  {
    id: 'olcu', ad: 'Ölçü ve beden', simge: 'olcu', sorular: [
      S('Bedenim ne?', 'genelBeden', ["Zara'da bedenim ne?", 'İki beden arasında kaldım', 'Nasıl ölçerim?']),
      S("Zara'da bedenim ne?", 'markaBeden', ['Bedenim ne?', 'Favori markalarım', 'Slim ne demek?']),
      S('Favori markalarım', 'favori', ["Zara'da bedenim ne?", 'Mağazadayım', 'Kendi tablomu ekle']),
      S('Nasıl ölçerim?', 'olcme', ['Tek başıma nasıl ölçerim?', 'Yeni ölçü gireceğim', 'Mezuram yok, bedenimi bul']),
      S('Tek başıma nasıl ölçerim?', 'tekBasina', ['Nasıl ölçerim?', 'Yeni ölçü gireceğim', 'Bedenim ne?']),
      S('Mezuram yok, bedenimi bul', 'mezuraYok', ['Bedenim ne?', 'Nasıl ölçerim?', 'Ayakkabı numaram']),
      S('Yeni ölçü gireceğim', 'olcuGir', ['Nasıl ölçerim?', 'Ölçülerim değişti mi?', 'Bedenim ne?']),
      S('Ölçülerim değişti mi?', 'olculerDegisti', ['Bir beden küçüldüm mü?', 'Yeni ölçü gireceğim', 'Bedenim ne?'], 'olcu'),
      S('Bir beden küçüldüm mü?', 'kuculdumMu', ['Ölçülerim değişti mi?', 'Ne zaman bir beden küçülürüm?', 'Bedenim ne?'], 'kilo'),
      S('Ne zaman bir beden küçülürüm?', 'takvim', ['Hedef kıyafetim ne durumda?', 'Bir beden küçüldüm mü?', 'Kilom nasıl gidiyor?'], 'kilo'),
      S('Hedef kıyafetim ne durumda?', 'hedefKiyafetDurum', ['Ne zaman bir beden küçülürüm?', 'Ölçülerim değişti mi?', 'Bedenim ne?'], 'kilo'),
      S('Mağazadayım', 'magaza', ['İki beden arasında kaldım', 'Yıkayınca çeker mi?', 'Favori markalarım']),
      S('İki beden arasında kaldım', 'arada', ['Slim ne demek?', 'Yıkayınca çeker mi?', 'Bedenim ne?']),
      S('Slim ne demek?', 'kalipBilgi', ['Likralı kumaş ne demek?', 'İki beden arasında kaldım', 'EU 50 kaç beden?']),
      S('Likralı kumaş ne demek?', 'kumasBilgi', ['Yıkayınca çeker mi?', 'Slim ne demek?', 'Bedenim ne?']),
      S('Yıkayınca çeker mi?', 'cekme', ['Likralı kumaş ne demek?', 'İki beden arasında kaldım', 'Mağazadayım']),
      S('EU 50 kaç beden?', 'numara', ['Bedenim ne?', 'Ayakkabı numaram', "Zara'da bedenim ne?"]),
      S('Ayakkabı numaram', 'ayakkabi', ['Bedenim ne?', 'EU 50 kaç beden?', 'Mağazadayım']),
      S('Kendi tablomu ekle', 'tabloEkle', ['Favori markalarım', "Zara'da bedenim ne?", 'Bedenim ne?']),
    ],
  },
  {
    id: 'hareket', ad: 'Su, adım ve hareket', simge: 'hareket', sorular: [
      S('Suyum ne durumda?', 'su', ['Günde kaç bardak su içmeliyim?', 'Su nasıl eklenir?', 'Bugün ne yapayım?']),
      S('Günde kaç bardak su içmeliyim?', 'su', ['Suyum ne durumda?', 'Su nasıl eklenir?', 'Su hedefim nasıl hesaplanıyor?']),
      S('Su hedefim nasıl hesaplanıyor?', 'su', ['Günde kaç bardak su içmeliyim?', 'Bardak boyunu nasıl değiştiririm?', 'İçecek dersi']),
      S('Su nasıl eklenir?', 'rehberSu', ['Bardak boyunu nasıl değiştiririm?', 'Suyum ne durumda?', 'Hareket nasıl eklenir?']),
      S('Bardak boyunu nasıl değiştiririm?', 'rehberSu', ['Su nasıl eklenir?', 'Suyum ne durumda?', 'Hatırlatmaları nasıl açarım?']),
      S('Hareket nasıl eklenir?', 'rehberHareket', ['Yürüyüş nasıl eklenir?', 'Kaç adım yürüdüm?', 'Günde kaç kalori yakıyorum?']),
      S('Yürüyüş nasıl eklenir?', 'rehberHareket', ['Hareket nasıl eklenir?', 'Kaç adım yürüdüm?', 'Adım sayar nasıl çalışır?']),
      S('Spor ekle', 'rehberHareket', ['Hareket nasıl eklenir?', 'Kas dersi', 'Protein nereden alırım?']),
      S('Kaç adım yürüdüm?', 'rehberHareket', ['Adım sayar nasıl çalışır?', 'Yürüyüş nasıl eklenir?', 'Bugün ne yapayım?']),
      S('Adım sayar nasıl çalışır?', 'rehberHareket', ['Kaç adım yürüdüm?', 'Hareket nasıl eklenir?', 'Verilerim nerede?']),
      S('Kas dersi', 'ders', ['Protein nereden alırım?', 'Spor ekle', 'Sıradaki ders']),
      S('Enerjim yok', 'yorgun', ['Uyku dersi', 'Suyum ne durumda?', 'Bana bir şey söyle']),
    ],
  },
  {
    id: 'saglik', ad: 'Sağlık bilgisi', simge: 'saglik', sorular: [
      S('İlaç kullanıyorum', 'saglik', ['Şeker hastasıyım', 'Tansiyonum var', 'Verilerim nerede?']),
      S('Şeker hastasıyım', 'saglik', ['İlaç kullanıyorum', 'Şeker dersi', 'Makro nedir?']),
      S('Tansiyonum var', 'saglik', ['Tuz neden önemli?', 'Ne kadar tuz yemeliyim?', 'İlaç kullanıyorum']),
      S('Tiroidim var', 'saglik', ['İlaç kullanıyorum', 'Neden kilo vermiyorum?', 'BMR nedir?']),
      S('Zayıflama hapı işe yarar mı?', 'saglikBilgi', ['Hızlı kilo vermek istiyorum', 'Kalori açığı ne?', 'Detoks çayı içsem mi?'], 'kilo'),
      S('Detoks çayı içsem mi?', 'saglikBilgi', ['Suyum ne durumda?', 'İçecek dersi', 'Vitamin almalı mıyım?']),
      S('Vitamin almalı mıyım?', 'saglikBilgi', ['Protein nereden alırım?', 'İlaç kullanıyorum', 'Lif dersi']),
      S('Ne kadar tuz yemeliyim?', 'sodyum', ['Tuz dersi', 'Tansiyonum var', 'Tartı neden arttı?']),
      S('Öğün atlasam olur mu?', 'taban', ['Tok tutan ne var?', 'Neden 1500\'ün altına inmiyoruz?', 'Çok acıktım'], 'kilo'),
      S('Hamileyim', 'hamile', ['Emziriyorum', 'Verilerim nerede?', 'Suyum ne durumda?']),
      S('Emziriyorum', 'hamile', ['Hamileyim', 'Suyum ne durumda?', 'Protein nereden alırım?']),
      S('Uyuyamıyorum', 'uyuyamiyorum', ['Uyku dersi', 'Enerjim yok', 'Bana bir şey söyle']),
    ],
  },
  {
    id: 'hesap', ad: 'Hesaplar ve formüller', simge: 'hesap', sorular: [
      S('Kalori nedir?', 'kavramKalori', ['Kalori açığı ne?', 'TDEE nedir?', 'Kalori nasıl hesaplanır?']),
      S('Kalori nasıl hesaplanır?', 'kavramKalori', ['TDEE nedir?', 'BMR nedir?', 'Makro nedir?']),
      S('Kalori açığı ne?', 'kaloriAcigi', ['Açığım kaç?', 'TDEE nedir?', 'Neden 1500\'ün altına inmiyoruz?'], 'kilo'),
      S('Açığım kaç?', 'kaloriAcigi', ['Kaç kalorim kaldı?', 'Hedefime ne zaman ulaşırım?', 'Kalori açığı ne?'], 'kilo'),
      S('TDEE nedir?', 'tdee', ['Günde kaç kalori yakıyorum?', 'BMR nedir?', 'Kalori açığı ne?']),
      S('Günde kaç kalori yakıyorum?', 'tdee', ['TDEE nedir?', 'Hareket nasıl eklenir?', 'BMR nedir?']),
      S('BMR nedir?', 'bmr', ['Bazal metabolizma nedir?', 'TDEE nedir?', 'Kalori nedir?']),
      S('Bazal metabolizma nedir?', 'bmr', ['BMR nedir?', 'Günde kaç kalori yakıyorum?', 'Kas dersi']),
      S('Neden 1500\'ün altına inmiyoruz?', 'taban', ['En az kaç kalori yemeliyim?', 'Kalori açığı ne?', 'Öğün atlasam olur mu?'], 'kilo'),
      S('En az kaç kalori yemeliyim?', 'taban', ['Neden 1500\'ün altına inmiyoruz?', 'TDEE nedir?', 'Kaç kalorim kaldı?'], 'kilo'),
      S('Makro nedir?', 'makro', ['Karbonhidrat nedir?', 'Protein nereden alırım?', 'Proteinim yetti mi?']),
      S('Karbonhidrat nedir?', 'makro', ['Makro nedir?', 'Ekmek dersi', 'Lif dersi']),
      S('Öğrenme haftası ne?', 'ogrenmeHaftasi', ['Kalori nedir?', 'Bugün ne yapayım?', 'Öğün nasıl eklenir?'], 'kilo'),
      S('BMR nasıl hesaplanıyor?', 'bilgi', ['Başka BMR formülü var mı?', 'TDEE nasıl hesaplanıyor?', 'BMR nedir?']),
      S('Başka BMR formülü var mı?', 'bilgi', ['BMR nasıl hesaplanıyor?', 'TDEE nasıl hesaplanıyor?', 'BKİ nasıl hesaplanır?']),
      S('TDEE nasıl hesaplanıyor?', 'bilgi', ['BMR nasıl hesaplanıyor?', 'TDEE nedir?', 'Başka BMR formülü var mı?']),
      S('BKİ nasıl hesaplanır?', 'bilgi', ['BMR nasıl hesaplanıyor?', 'Kalori nedir?', 'TDEE nasıl hesaplanıyor?']),
    ],
  },
  {
    id: 'uygulama', ad: 'Uygulamayı kullanma', simge: 'uygulama', sorular: [
      S('Neler yapabilirsin?', 'yardim', ['Öğün nasıl eklenir?', 'Bugün ne yapayım?', 'Verilerim nerede?'], 'kilo'),
      S('Öğün nasıl eklenir?', 'rehberOgun', ['Barkod nasıl okutulur?', '2 yumurta 1 simit yedim', 'Fotoğraf nasıl eklenir?']),
      S('2 yumurta 1 simit yedim', 'yazKayit', ['Bugün ne yedim?', 'Kaç kalorim kaldı?', 'Öğün nasıl eklenir?']),
      S('Barkod nasıl okutulur?', 'rehberOgun', ['Öğün nasıl eklenir?', 'Bir simit kaç kalori?', 'Neler yapabilirsin?']),
      S('Fotoğraf nasıl eklenir?', 'rehberFoto', ['Yedek nasıl alınır?', 'Verilerim nerede?', 'Kilomu nasıl girerim?']),
      S('Hatırlatmaları nasıl açarım?', 'rehberHatirlatma', ['Bildirim gelmiyor', 'Su nasıl eklenir?', 'Ne zaman tartılmalıyım?']),
      S('Bildirim gelmiyor', 'rehberHatirlatma', ['Hatırlatmaları nasıl açarım?', 'Neler yapabilirsin?', 'Yedek nasıl alınır?']),
      S('Yedek nasıl alınır?', 'rehberYedek', ['Telefon değiştireceğim', 'Verilerim nerede?', 'Fotoğraf nasıl eklenir?']),
      S('Telefon değiştireceğim', 'rehberYedek', ['Yedek nasıl alınır?', 'Verilerim nerede?', 'Neler yapabilirsin?']),
      S('Hedefimi nasıl değiştiririm?', 'rehberAyar', ['Karanlık mod nasıl açılır?', 'Hedefime ne zaman ulaşırım?', 'Adımı nasıl değiştiririm?'], 'kilo'),
      S('Karanlık mod nasıl açılır?', 'rehberAyar', ['Hedefimi nasıl değiştiririm?', 'Hatırlatmaları nasıl açarım?', 'Neler yapabilirsin?'], 'kilo'),
      S('Adımı nasıl değiştiririm?', 'rehberAyar', ['Hedefimi nasıl değiştiririm?', 'Karanlık mod nasıl açılır?', 'Verilerim nerede?'], 'kilo'),
      S('Beden kartlarını aç', 'rehberBeden', ['Bedenim ne?', 'Nasıl ölçerim?', 'Favori markalarım']),
      S('Verilerim nerede?', 'gizlilik', ['Yedek nasıl alınır?', 'Yapay zekâ mısın?', 'İnternetsiz çalışıyor musun?']),
      S('İnternetsiz çalışıyor musun?', 'gizlilik', ['Verilerim nerede?', 'Yapay zekâ mısın?', 'Neler yapabilirsin?']),
      S('2 bardak su ekle', 'eylem', ['Bu hafta kaç bardak su içtim?', 'Suyum ne durumda?', 'En son ne zaman tartıldım?']),
      S('Bu hafta kaç bardak su içtim?', 'eylem', ['2 bardak su ekle', 'Suyum ne durumda?', 'En son ne zaman tartıldım?']),
      S('En son ne zaman tartıldım?', 'eylem', ['Bu hafta kaç bardak su içtim?', '2 bardak su ekle', 'Koyu temaya geç']),
      S('Koyu temaya geç', 'eylem', ['Karanlık mod nasıl açılır?', 'Hatırlatmaları nasıl açarım?', 'Neler yapabilirsin?']),
    ],
  },
  {
    id: 'oyun', ad: 'Oyunlar ve dersler', simge: 'oyun', sorular: [
      S('Bana bir şey öğret', 'ders', ['Sıradaki ders', 'Bugünün dersi', 'Şaka yap']),
      S('Bugünün dersi', 'ders', ['Sıradaki ders', 'Bana bir şey öğret', 'Tuz dersi']),
      S('Sıradaki ders', 'ders', ['Bugünün dersi', 'Protein dersi', 'Beni şaşırt']),
      S('Tuz dersi', 'ders', ['Tuz neden önemli?', 'Şeker dersi', 'Sıradaki ders']),
      S('Şeker dersi', 'ders', ['Tatlı dersi', 'İçecek dersi', 'Tatlı krizim var']),
      S('Protein dersi', 'ders', ['Protein nereden alırım?', 'Kas dersi', 'Proteinim yetti mi?']),
      S('Lif dersi', 'ders', ['Tok tutan ne var?', 'Ekmek dersi', 'Sıradaki ders']),
      S('Ekmek dersi', 'ders', ['Karbonhidrat nedir?', 'Lif dersi', 'Porsiyon dersi']),
      S('Porsiyon dersi', 'ders', ['Kızartma dersi', 'Dışarıda yemek dersi', 'Sıradaki ders']),
      S('Kızartma dersi', 'ders', ['Yağ dersi', 'Porsiyon dersi', 'Fast food yiyeceğim']),
      S('Yağ dersi', 'ders', ['Kızartma dersi', 'Makro nedir?', 'Sıradaki ders']),
      S('İçecek dersi', 'ders', ['Şeker dersi', 'Suyum ne durumda?', 'Ayran kaç kalori?']),
      S('Tatlı dersi', 'ders', ['Tatlı krizim var', 'Şeker dersi', 'Tatlı öner']),
      S('Lahmacun dersi', 'ders', ['Lahmacun kaç kalori?', 'Pidecideyim', 'Dışarıda yemek dersi']),
      S('Uyku dersi', 'ders', ['Enerjim yok', 'Uyuyamıyorum', 'Sıradaki ders']),
      S('Şaka yap', 'saka', ['Fıkra anlat', 'Bana bir şey söyle', 'Beni şaşırt']),
      S('Fıkra anlat', 'fikra', ['Şaka yap', 'Beni şaşırt', 'Bana bir şey öğret']),
      S('Bana bir şey söyle', 'birSeySoyle', ['Beni şaşırt', 'Şaka yap', 'Bana bir şey öğret']),
      S('Beni şaşırt', 'birSeySoyle', ['Bana bir şey söyle', 'Fıkra anlat', 'Sıradaki ders']),
      S('Sıkıldım', 'sikildim', ['Şaka yap', 'Bana bir şey öğret', 'Beni şaşırt']),
    ],
  },
  {
    id: 'kontrol', ad: 'Kontroller ve testler', simge: 'saglik', sorular: [
      S('Hangi tahlilleri yaptırmalıyım?', 'kontrolListesi', ['Kontrollerim', 'HbA1c nedir?', 'Tansiyon kaç olmalı?']),
      S('Kontrollerim', 'kontrolListesi', ['Hangi tahlilleri yaptırmalıyım?', 'Ne zaman doktora gitmeliyim?', 'Sağlık dersi']),
      S('HbA1c nedir?', 'saglikBilgi', ['Açlık şekeri kaç olmalı?', 'Hangi tahlilleri yaptırmalıyım?', 'Kontrollerim']),
      S('Açlık şekeri kaç olmalı?', 'saglikBilgi', ['HbA1c nedir?', 'Kontrollerim', 'Ne zaman doktora gitmeliyim?']),
      S('Kolesterol testi nedir?', 'saglikBilgi', ['Yağlı karaciğer nedir?', 'Hangi tahlilleri yaptırmalıyım?', 'Kontrollerim']),
      S('Tansiyon kaç olmalı?', 'saglikBilgi', ['Tansiyon nasıl doğru ölçülür?', 'Kontrollerim', 'Ne zaman doktora gitmeliyim?']),
      S('Tansiyon nasıl doğru ölçülür?', 'saglikBilgi', ['Tansiyon kaç olmalı?', 'Kontrollerim', 'Sağlık dersi']),
      S('Tiroid testi ne işe yarar?', 'saglikBilgi', ['Hangi tahlilleri yaptırmalıyım?', 'B12 eksikliği nedir?', 'Kontrollerim']),
      S('Yağlı karaciğer nedir?', 'saglikBilgi', ['Kolesterol testi nedir?', 'Böbrek testleri neler?', 'Hangi tahlilleri yaptırmalıyım?']),
      S('Böbrek testleri neler?', 'saglikBilgi', ['Yağlı karaciğer nedir?', 'Tansiyon kaç olmalı?', 'Kontrollerim']),
      S('D vitamini testi gerekli mi?', 'saglikBilgi', ['B12 eksikliği nedir?', 'Ferritin nedir?', 'Takviye almalı mıyım?']),
      S('B12 eksikliği nedir?', 'saglikBilgi', ['D vitamini testi gerekli mi?', 'Ferritin nedir?', 'Takviye almalı mıyım?']),
      S('Ferritin nedir?', 'saglikBilgi', ['B12 eksikliği nedir?', 'D vitamini testi gerekli mi?', 'Hangi tahlilleri yaptırmalıyım?']),
      S('Uyku apnesi belirtileri neler?', 'saglikBilgi', ['Ne zaman doktora gitmeliyim?', 'Tansiyon kaç olmalı?', 'Sağlık dersi']),
      S('Takviye almalı mıyım?', 'saglikBilgi', ['D vitamini testi gerekli mi?', 'B12 eksikliği nedir?', 'Ne zaman doktora gitmeliyim?']),
      S('Ne zaman doktora gitmeliyim?', 'saglikBilgi', ['Sebepsiz kilo kaybı ne zaman tehlikeli?', 'Hangi tahlilleri yaptırmalıyım?', 'Kontrollerim']),
      S('Sebepsiz kilo kaybı ne zaman tehlikeli?', 'saglikBilgi', ['Ne zaman doktora gitmeliyim?', 'Hangi tahlilleri yaptırmalıyım?', 'Tiroid testi ne işe yarar?']),
      S('Klinik obezite nedir?', 'saglikBilgi', ['Zayıflama iğneleri nedir?', 'Hangi tahlilleri yaptırmalıyım?', 'Ne zaman doktora gitmeliyim?'], 'kilo'),
      S('Zayıflama iğneleri nedir?', 'saglikBilgi', ['Klinik obezite nedir?', 'Takviye almalı mıyım?', 'Ne zaman doktora gitmeliyim?'], 'kilo'),
      S('Sağlık dersi', 'saglikDers', ['Kontrollerim', 'Tansiyon nasıl doğru ölçülür?', 'Hangi tahlilleri yaptırmalıyım?']),
    ],
  },
  {
    id: 'bilgi', ad: 'Beslenme bilgisi', simge: 'yemek', sorular: [
      S('Bulgur mu pirinç mi?', 'karsilastir', ['Muz mu elma mı?', 'Ayran mı kola mı?', 'Etiket nasıl okunur?']),
      S('Muz mu elma mı?', 'karsilastir', ['Bulgur mu pirinç mi?', 'Ayran mı kola mı?', 'Çaya şeker koymak çok mu?']),
      S('Ayran mı kola mı?', 'karsilastir', ['Muz mu elma mı?', 'Çaya şeker koymak çok mu?', 'Etiket nasıl okunur?']),
      S('Etiket nasıl okunur?', 'bilgi', ['Çaya şeker koymak çok mu?', 'Bulgur mu pirinç mi?', 'Uyku kiloyu etkiler mi?']),
      S('Çaya şeker koymak çok mu?', 'bilgi', ['Etiket nasıl okunur?', 'Ayran mı kola mı?', 'Uyku kiloyu etkiler mi?']),
      S('Uyku kiloyu etkiler mi?', 'bilgi', ['Kas kaybı nasıl önlenir?', 'Etiket nasıl okunur?', 'Muz mu elma mı?']),
      S('Kas kaybı nasıl önlenir?', 'bilgi', ['Uyku kiloyu etkiler mi?', 'Bulgur mu pirinç mi?', 'Etiket nasıl okunur?']),
      S('Gece yemek kilo aldırır mı?', 'bilgi', ['Ekmek kilo aldırır mı?', 'Limonlu su yağ yakar mı?', 'Uyku kiloyu etkiler mi?'], 'kilo'),
      S('Ekmek kilo aldırır mı?', 'bilgi', ['Gece yemek kilo aldırır mı?', 'Bulgur mu pirinç mi?', 'Etiket nasıl okunur?'], 'kilo'),
      S('Limonlu su yağ yakar mı?', 'bilgi', ['Terlemek yağ yakar mı?', 'Gece yemek kilo aldırır mı?', 'Aç karnına spor yağ yakar mı?'], 'kilo'),
      S('Terlemek yağ yakar mı?', 'bilgi', ['Limonlu su yağ yakar mı?', 'Aç karnına spor yağ yakar mı?', 'Kas kaybı nasıl önlenir?'], 'kilo'),
      S('Aç karnına spor yağ yakar mı?', 'bilgi', ['Terlemek yağ yakar mı?', 'Kas kaybı nasıl önlenir?', 'Plato nedir?'], 'kilo'),
      S('Plato nedir?', 'bilgi', ['Uyku kiloyu etkiler mi?', 'Kas kaybı nasıl önlenir?', 'Gece yemek kilo aldırır mı?'], 'kilo'),
    ],
  },
  {
    id: 'etkilesim', ad: 'Oyun ve görüşme', simge: 'oyun', sorular: [
      S('Oyun oynayalım', 'oyun', ['Doğru mu yanlış mı oynayalım', 'Porsiyon oyunu', 'Oyun skorlarım']),
      S('Doğru mu yanlış mı oynayalım', 'oyun', ['Oyun oynayalım', 'Porsiyon oyunu', 'Günün sorusu']),
      S('Porsiyon oyunu', 'oyun', ['Oyun oynayalım', 'Doğru mu yanlış mı oynayalım', 'Oyun skorlarım']),
      S('Oyun skorlarım', 'oyunSkor', ['Oyun oynayalım', 'Günün sorusu', 'Bana bir meydan okuma ver']),
      S('Günün sorusu', 'gununSorusu', ['Oyun oynayalım', 'Bilmece sor', 'Doğru mu yanlış mı oynayalım']),
      S('Bana bir meydan okuma ver', 'meydan', ['Meydan okumam nasıl gidiyor?', '5 dakikalık yürüyüş molası', 'Oyun oynayalım']),
      S('Meydan okumam nasıl gidiyor?', 'meydanDurum', ['Bana bir meydan okuma ver', 'Haftamı değerlendir', 'Oyun skorlarım']),
      S('Nefes egzersizi', 'nefes', ['5 dakikalık yürüyüş molası', 'Bilmece sor', 'Günün sorusu']),
      S('5 dakikalık yürüyüş molası', 'mola', ['Nefes egzersizi', 'Bana bir meydan okuma ver', 'Oyun oynayalım']),
      S('Beni tanı', 'tanismaBasla', ['Haftamı değerlendir', 'Bana bir meydan okuma ver', 'Nefes egzersizi']),
      S('Haftamı değerlendir', 'haftalikGorusme', ['Beni tanı', 'Meydan okumam nasıl gidiyor?', 'Oyun skorlarım']),
      S('Bilmece sor', 'bilmece', ['Oyun oynayalım', 'Günün sorusu', 'Nefes egzersizi']),
    ],
  },
  {
    id: 'asistan', ad: `${ASISTAN_ADI} hakkında`, simge: 'asistan', sorular: [
      S('Sen kimsin?', 'kimsin', ['Seni kim yaptı?', 'Yapay zekâ mısın?', 'Neler yapabilirsin?']),
      S('Seni kim yaptı?', 'kimYapti', ['Sen kimsin?', 'Nasıl çalışıyorsun?', 'Gerçek misin?']),
      S('Yapay zekâ mısın?', 'yapayZeka', ['Nasıl çalışıyorsun?', 'Verilerim nerede?', 'Gerçek misin?']),
      S('Nasıl çalışıyorsun?', 'yapayZeka', ['Yapay zekâ mısın?', 'İnternetsiz çalışıyor musun?', 'Neler sorabilirim?']),
      S('Verilerimi kim görebilir?', 'gizlilik', ['Verilerim nerede?', 'Yedek nasıl alınır?', 'Yapay zekâ mısın?']),
      S('Neler sorabilirim?', 'yardim', ['Neler yapabilirsin?', 'Bugün ne yapayım?', 'Bana bir şey öğret'], 'kilo'),
      S('Gerçek misin?', 'gercekMisin', ['Duyguların var mı?', 'Yapay zekâ mısın?', 'Sen kimsin?']),
      S('Duyguların var mı?', 'gercekMisin', ['Gerçek misin?', 'Nasılsın?', 'Uyuyor musun?']),
      S('Nasılsın?', 'nasilsin', ['Ne yapıyorsun?', 'Şaka yap', 'Bugün ne yapayım?']),
      S('Ne yapıyorsun?', 'neYapiyorsun', ['Nasılsın?', 'Uyuyor musun?', 'Bana bir şey söyle']),
      S('Uyuyor musun?', 'uyuyorMusun', ['Ne yapıyorsun?', 'Gerçek misin?', 'Saat kaç?']),
      S('Saat kaç?', 'saat', ['Bugün günlerden ne?', 'Bugün ne yapayım?', 'Uyuyor musun?']),
      S('Bugün günlerden ne?', 'gun', ['Saat kaç?', 'Bugünün dersi', 'Bugün ne yapayım?']),
    ],
  },
];

// Sonradan büyüyecek kategoriler için: yeni modül kendi sorularını ekler. Aynı id varsa sorular sona eklenir
// (aynı metin iki kez eklenmez); yoksa kategori `once` id'sinin önüne, o da yoksa en sona konur.
export function kategoriEkle({ id, ad, simge, sorular = [], once = null }) {
  const var_ = KATEGORILER.find((k) => k.id === id);
  if (var_) {
    const l = new Set(var_.sorular.map((x) => sade(x.m)));
    for (const x of sorular) if (!l.has(sade(x.m))) { var_.sorular.push(x); l.add(sade(x.m)); }
    return var_;
  }
  const k = { id, ad, simge: simge || 'soru', sorular: [...sorular] };
  const i = once ? KATEGORILER.findIndex((x) => x.id === once) : -1;
  KATEGORILER.splice(i < 0 ? KATEGORILER.length : i, 0, k);
  return k;
}

// Eşleştirme için sade metin: küçük harf, Türkçe harfler düz, noktalama yok, tek boşluk
const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export const sade = (x) => String(x ?? '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => HARF[c]).replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

export const tumSorular = () => KATEGORILER.flatMap((k) => k.sorular.map((x) => ({ ...x, kat: k.id })));
let dizin = null, dizinN = -1;
export function soruBul(metin) {
  const n = KATEGORILER.reduce((a, k) => a + k.sorular.length, 0);
  if (!dizin || dizinN !== n) { dizin = new Map(tumSorular().map((x) => [sade(x.m), x])); dizinN = n; }
  return dizin.get(sade(metin)) || null;
}

// Durum: { kayit: hamilelik/emzirme, olcu: ölçü girilmiş mi, tarti: tartı sayısı, saat }
export function kosulUyar(k, d = {}) {
  if (!k) return true;
  if (k === 'kilo') return !d.kayit;
  if (k === 'olcu') return !!d.olcu;
  if (k === 'tarti') return (d.tarti || 0) >= 2;
  if (k === 'aksam') return (d.saat ?? 12) >= 15;
  if (k === 'sabah') return (d.saat ?? 12) >= 5 && (d.saat ?? 12) < 11;
  return true;
}
const gorunurMu = (x, d) => !!x && kosulUyar(x.k, d);

// Rehberdeki kategoriler: görünür soruları olanlar, her biri { id, ad, simge, sorular }
export function gorunurKategoriler(d = {}) {
  return KATEGORILER.map((k) => ({ ...k, sorular: k.sorular.filter((x) => gorunurMu(x, d)) })).filter((k) => k.sorular.length);
}

// Sorunun takipleri: görünür olanlar, yetmezse aynı kategoriden sıradakiler; en çok TAKIP_SAYISI, sorunun kendisi yok
export function takipler(metin, d = {}) {
  const x = soruBul(metin);
  if (!x) return [];
  const l = [];
  const ekle = (m) => { const y = soruBul(m); if (y && gorunurMu(y, d) && sade(y.m) !== sade(x.m) && !l.some((z) => sade(z) === sade(y.m))) l.push(y.m); };
  x.t.forEach(ekle);
  const kat = KATEGORILER.find((k) => k.id === x.kat)?.sorular || [];
  const i = kat.findIndex((y) => sade(y.m) === sade(x.m));
  for (let j = 1; l.length < TAKIP_SAYISI && j < kat.length; j++) ekle(kat[(i + j) % kat.length].m);
  return l.slice(0, TAKIP_SAYISI);
}

// Cevabın çipleri: önce takip soruları, sonra cevabın kendi çipleri; tekrarsız (sade metinle), sorulan soru yok.
// Çip { metin, ek } nesnesi de olabilir (ruh hâli seçenekleri); onlar olduğu gibi kalır.
export function cipBirlestir(takip, ciplar, metin = '', sinir = CIP_SINIR) {
  const gor = new Set([sade(metin)]);
  const l = [];
  for (const c of [...(ciplar || []).filter((c) => c && typeof c === 'object'), ...(takip || []), ...(ciplar || []).filter((c) => typeof c === 'string')]) {
    const a = sade(c?.metin ?? c);
    if (!a || gor.has(a)) continue;
    gor.add(a); l.push(c);
  }
  return l.slice(0, Math.max(sinir, (ciplar || []).filter((c) => c && typeof c === 'object').length));
}

// Kullanım kaydı (saf): yalnız hazır sorular sayılır. Döner yeni kayıt ya da (hazır soru değilse) aynısı.
export function kayitEkle(k, metin) {
  const x = soruBul(metin);
  const eski = { son: [], say: {}, ...(k || {}) };
  if (!x) return eski;
  const son = [x.m, ...eski.son.filter((m) => sade(m) !== sade(x.m))].slice(0, SON_SINIR);
  const say = { ...eski.say, [x.m]: (eski.say[x.m] || 0) + 1 };
  const sirali = Object.entries(say).sort((a, b) => b[1] - a[1]).slice(0, SAY_SINIR);
  return { son, say: Object.fromEntries(sirali) };
}
// Son sorulanlar ve en çok sorulanlar: hâlâ var olan ve görünür hazır sorular
export const sonSorulanlar = (k, d = {}, n = 5) => (k?.son || []).map(soruBul).filter((x) => gorunurMu(x, d)).map((x) => x.m).slice(0, n);
export function enCokSorulanlar(k, d = {}, n = 8) {
  return Object.entries(k?.say || {}).filter(([, v]) => v >= 2).sort((a, b) => b[1] - a[1])
    .map(([m]) => soruBul(m)).filter((x) => gorunurMu(x, d)).map((x) => x.m).slice(0, n);
}
export const soruSayisi = (d) => gorunurKategoriler(d).reduce((a, k) => a + k.sorular.length, 0);

// ==== 119/bilgi: genişletilmiş bilgi bankası hazır soruları (js/mebraBilgiEk.js; dört yeni kategori, "Oyun ve görüşme"nin önünde) ====
// Kilo verme odaklı sorular kayıt modunda gizli ('kilo'); diğerleri görünür (cevapları kayıt modunda ky metniyle gelir).
// Her kategoride kayıt modunda en az dört görünür soru kalır (gizli sorunun takipleri aynı kategoriden tamamlanır).
kategoriEkle({ id: 'turkMutfagi', ad: 'Türk mutfağı', simge: 'yemek', once: 'etkilesim', sorular: [
  S('Lahmacun diyette yenir mi?', 'bilgi', ['Pide diyette yenir mi?', 'Hangi kebap daha hafif?', 'Döner diyette yenir mi?'], 'kilo'),
  S('Pide diyette yenir mi?', 'bilgi', ['Lahmacun diyette yenir mi?', 'Mantı diyette yenir mi?', 'Hangi kebap daha hafif?'], 'kilo'),
  S('Döner diyette yenir mi?', 'bilgi', ['Hangi kebap daha hafif?', 'Lahmacun diyette yenir mi?', 'Köfteyi nasıl hafif yaparım?'], 'kilo'),
  S('Hangi kebap daha hafif?', 'bilgi', ['Döner diyette yenir mi?', 'Köfteyi nasıl hafif yaparım?', 'Mantı diyette yenir mi?'], 'kilo'),
  S('Köfteyi nasıl hafif yaparım?', 'bilgi', ['Yağsız kıyma nasıl seçilir?', 'Hangi kebap daha hafif?', 'Mantı diyette yenir mi?'], 'kilo'),
  S('Mantı diyette yenir mi?', 'bilgi', ['Köfteyi nasıl hafif yaparım?', 'Kuru fasulye pilav ağır mı?', 'Baklava diyette yenir mi?'], 'kilo'),
  S('Kuru fasulye pilav ağır mı?', 'bilgi', ['Mantı diyette yenir mi?', 'Hangi peynir daha hafif?', 'Köfteyi nasıl hafif yaparım?']),
  S('Hangi peynir daha hafif?', 'bilgi', ['Günde kaç zeytin yiyebilirim?', 'Menemen diyette yenir mi?', 'Sütlaç diyette yenir mi?']),
  S('Günde kaç zeytin yiyebilirim?', 'bilgi', ['Hangi peynir daha hafif?', 'Menemen diyette yenir mi?', 'Kuru fasulye pilav ağır mı?']),
  S('Menemen diyette yenir mi?', 'bilgi', ['Hangi peynir daha hafif?', 'Günde kaç zeytin yiyebilirim?', 'Baklava diyette yenir mi?'], 'kilo'),
  S('Baklava diyette yenir mi?', 'bilgi', ['Sütlaç diyette yenir mi?', 'Evde tatlıyı nasıl hafifletirim?', 'Mantı diyette yenir mi?'], 'kilo'),
  S('Sütlaç diyette yenir mi?', 'bilgi', ['Baklava diyette yenir mi?', 'Evde tatlıyı nasıl hafifletirim?', 'Hangi peynir daha hafif?'], 'kilo'),
  S('Evde tatlıyı nasıl hafifletirim?', 'bilgi', ['Baklava diyette yenir mi?', 'Sütlaç diyette yenir mi?', 'Yağsız kıyma nasıl seçilir?']),
  S('Yağsız kıyma nasıl seçilir?', 'bilgi', ['Köfteyi nasıl hafif yaparım?', 'Evde tatlıyı nasıl hafifletirim?', 'Hangi kebap daha hafif?']),
] });
kategoriEkle({ id: 'aliskanlik', ad: 'Alışkanlık ve motivasyon', simge: 'bugun', once: 'etkilesim', sorular: [
  S('Tetikleyici nedir?', 'bilgi', ['Televizyon karşısında atıştırıyorum', 'Yeme isteği ne kadar sürer?', 'Farkındalıkla yemek nedir?']),
  S('Televizyon karşısında atıştırıyorum', 'bilgi', ['Farkındalıkla yemek nedir?', 'Tetikleyici nedir?', 'Akşam rutini nasıl olmalı?']),
  S('Yeme isteği ne kadar sürer?', 'bilgi', ['Tetikleyici nedir?', 'Kendime kızıyorum', 'Farkındalıkla yemek nedir?']),
  S('Farkındalıkla yemek nedir?', 'bilgi', ['Açlık ölçeği nedir?', 'Yeme isteği ne kadar sürer?', 'Televizyon karşısında atıştırıyorum']),
  S('Açlık ölçeği nedir?', 'bilgi', ['Farkındalıkla yemek nedir?', 'Tetikleyici nedir?', 'Sabah rutini nasıl olmalı?']),
  S('Kendime kızıyorum', 'bilgi', ['Mükemmel olmak zorunda mıyım?', 'Yeme isteği ne kadar sürer?', 'Alışkanlık zinciri nedir?']),
  S('Mükemmel olmak zorunda mıyım?', 'bilgi', ['Kendime kızıyorum', 'Alışkanlık zinciri nedir?', 'Sabah rutini nasıl olmalı?']),
  S('Alışkanlık zinciri nedir?', 'bilgi', ['Sabah rutini nasıl olmalı?', 'Akşam rutini nasıl olmalı?', 'Mükemmel olmak zorunda mıyım?']),
  S('Sabah rutini nasıl olmalı?', 'bilgi', ['Akşam rutini nasıl olmalı?', 'Alışkanlık zinciri nedir?', 'Açlık ölçeği nedir?']),
  S('Akşam rutini nasıl olmalı?', 'bilgi', ['Sabah rutini nasıl olmalı?', 'Televizyon karşısında atıştırıyorum', 'Alışkanlık zinciri nedir?']),
  S('İkramlara nasıl hayır derim?', 'bilgi', ['Kendime kızıyorum', 'Tetikleyici nedir?', 'Mükemmel olmak zorunda mıyım?']),
  S('Kiloyu nasıl korurum?', 'bilgi', ['Yo-yo etkisi nedir?', 'Tartı dışı ilerleme nedir?', 'Kendime kızıyorum'], 'kilo'),
  S('Yo-yo etkisi nedir?', 'bilgi', ['Kiloyu nasıl korurum?', 'Tartı dışı ilerleme nedir?', 'Mükemmel olmak zorunda mıyım?'], 'kilo'),
  S('Tartı dışı ilerleme nedir?', 'bilgi', ['Kiloyu nasıl korurum?', 'Yo-yo etkisi nedir?', 'Kendime kızıyorum'], 'kilo'),
] });
kategoriEkle({ id: 'egzersiz', ad: 'Egzersiz', simge: 'hareket', once: 'etkilesim', sorular: [
  S('Yürüyüşe nasıl başlarım?', 'bilgi', ['Tempolu yürüyüş nedir?', 'Adımımı nasıl artırırım?', 'Haftalık egzersiz programı']),
  S('Tempolu yürüyüş nedir?', 'bilgi', ['Yürüyüşe nasıl başlarım?', 'Nabız bölgeleri nedir?', 'Esneme hareketleri nasıl yapılır?']),
  S('Adımımı nasıl artırırım?', 'bilgi', ['NEAT nedir?', 'Yürüyüşe nasıl başlarım?', 'Masa başında hangi hareketler?']),
  S('NEAT nedir?', 'bilgi', ['Adımımı nasıl artırırım?', 'Masa başında hangi hareketler?', 'Yürüyüşe nasıl başlarım?']),
  S('Masa başında hangi hareketler?', 'bilgi', ['NEAT nedir?', 'Esneme hareketleri nasıl yapılır?', 'Squat nasıl yapılır?']),
  S('Squat nasıl yapılır?', 'bilgi', ['Şınav nasıl çekilir?', 'Evde tam vücut antrenmanı', 'Köprü hareketi nasıl yapılır?']),
  S('Şınav nasıl çekilir?', 'bilgi', ['Squat nasıl yapılır?', 'Köprü hareketi nasıl yapılır?', 'Evde tam vücut antrenmanı']),
  S('Köprü hareketi nasıl yapılır?', 'bilgi', ['Bel ağrısında hangi egzersiz?', 'Squat nasıl yapılır?', 'Esneme hareketleri nasıl yapılır?']),
  S('Evde tam vücut antrenmanı', 'bilgi', ['Squat nasıl yapılır?', 'Şınav nasıl çekilir?', 'Haftalık egzersiz programı']),
  S('Haftalık egzersiz programı', 'bilgi', ['Evde tam vücut antrenmanı', 'Yürüyüşe nasıl başlarım?', 'Kardiyo mu ağırlık mı?']),
  S('Kardiyo mu ağırlık mı?', 'bilgi', ['Haftalık egzersiz programı', 'Nabız bölgeleri nedir?', 'Evde tam vücut antrenmanı']),
  S('Nabız bölgeleri nedir?', 'bilgi', ['Tempolu yürüyüş nedir?', 'Kardiyo mu ağırlık mı?', 'Egzersizi ne zaman bırakmalıyım?']),
  S('Esneme hareketleri nasıl yapılır?', 'bilgi', ['Masa başında hangi hareketler?', 'Köprü hareketi nasıl yapılır?', 'Bel ağrısında hangi egzersiz?']),
  S('Bel ağrısında hangi egzersiz?', 'bilgi', ['Köprü hareketi nasıl yapılır?', 'Esneme hareketleri nasıl yapılır?', 'Egzersizi ne zaman bırakmalıyım?']),
  S('Egzersizi ne zaman bırakmalıyım?', 'bilgi', ['Bel ağrısında hangi egzersiz?', 'Nabız bölgeleri nedir?', 'Yürüyüşe nasıl başlarım?']),
] });
kategoriEkle({ id: 'guvenliKilo', ad: 'Güvenlik ve sınırlar', simge: 'saglik', once: 'etkilesim', sorular: [
  S('Haftada kaç kilo vermek sağlıklı?', 'bilgi', ['Hızlı kilo vermenin zararları neler?', 'Uygulamanın güvenlik sınırları neler?', 'İlk ay ne beklemeliyim?'], 'kilo'),
  S('Hızlı kilo vermenin zararları neler?', 'bilgi', ['Çok düşük kalorili diyet zararlı mı?', 'Haftada kaç kilo vermek sağlıklı?', 'Diyette halsizlik normal mi?'], 'kilo'),
  S('Çok düşük kalorili diyet zararlı mı?', 'bilgi', ['Uygulamanın güvenlik sınırları neler?', 'Hızlı kilo vermenin zararları neler?', 'Moda diyetler işe yarar mı?'], 'kilo'),
  S('Uygulamanın güvenlik sınırları neler?', 'bilgi', ['Haftada kaç kilo vermek sağlıklı?', 'Çok düşük kalorili diyet zararlı mı?', 'Diyete başlamadan doktora gitmeli miyim?'], 'kilo'),
  S('Diyete başlamadan doktora gitmeli miyim?', 'bilgi', ['Uygulamanın güvenlik sınırları neler?', 'Hastalık kilo vermeyi engeller mi?', 'Diyette halsizlik normal mi?']),
  S('Diyette halsizlik normal mi?', 'bilgi', ['Saç dökülmesi neden olur?', 'Çok düşük kalorili diyet zararlı mı?', 'Diyete başlamadan doktora gitmeli miyim?'], 'kilo'),
  S('Saç dökülmesi neden olur?', 'bilgi', ['Diyette halsizlik normal mi?', 'Hızlı kilo vermenin zararları neler?', 'Hastalık kilo vermeyi engeller mi?']),
  S('Hastalık kilo vermeyi engeller mi?', 'bilgi', ['Diyete başlamadan doktora gitmeli miyim?', 'Biraz kilo vermek işe yarar mı?', 'Haftada kaç kilo vermek sağlıklı?'], 'kilo'),
  S('Biraz kilo vermek işe yarar mı?', 'bilgi', ['Haftada kaç kilo vermek sağlıklı?', 'İlk ay ne beklemeliyim?', 'Hızlı verilen kilo geri gelir mi?'], 'kilo'),
  S('İlk ay ne beklemeliyim?', 'bilgi', ['Glikojen nedir?', 'Haftada kaç kilo vermek sağlıklı?', 'Biraz kilo vermek işe yarar mı?'], 'kilo'),
  S('Glikojen nedir?', 'bilgi', ['İlk ay ne beklemeliyim?', 'Tuzlu yedim, tartı arttı', 'Hızlı verilen kilo geri gelir mi?']),
  S('Tuzlu yedim, tartı arttı', 'bilgi', ['Glikojen nedir?', 'İlk ay ne beklemeliyim?', 'Moda diyetler işe yarar mı?']),
  S('Hızlı verilen kilo geri gelir mi?', 'bilgi', ['Biraz kilo vermek işe yarar mı?', 'Moda diyetler işe yarar mı?', 'Haftada kaç kilo vermek sağlıklı?'], 'kilo'),
  S('Moda diyetler işe yarar mı?', 'bilgi', ['Çok düşük kalorili diyet zararlı mı?', 'Hızlı verilen kilo geri gelir mi?', 'Hızlı kilo vermenin zararları neler?'], 'kilo'),
] });
// ==== /119/bilgi ====

// ==== 120/mebran: senaryo ve etiket hazır soruları (js/mebraSenaryo.js, js/mebraIcerik.js; MEBRA.md §19) ====
// Zincirler birbirine bağlıdır: her sorunun ilk takibi senaryodaki sıradaki adımdır. Bağlam isteyen adımlar ("İkisini
// karşılaştır", "Bunu ara öğüne ekle") hazır soru değildir; cevabın kendi çipiyle gelir. Kalori odaklılar kayıt modunda gizli.
kategoriEkle({ id: 'senaryoGunluk', ad: 'Atıştırmalık, kahve ve market', simge: 'yemek', once: 'etkilesim', sorular: [
  S('Canım tatlı çekti', 'tatliCekti', ['Kalan kalorime ne sığar?', 'Ara öğün fikri', 'Tatlı dersi']),
  S('Kalan kalorime ne sığar?', 'urun', ['Bunların en proteinlisi hangisi?', 'Proteinli atıştırmalık öner', 'Kaç kalorim kaldı?'], 'kilo'),
  S('Bunların en proteinlisi hangisi?', 'senaryo', ['Proteinli atıştırmalık öner', 'Kalan kalorime ne sığar?', 'Ara öğün fikri']),
  S('Proteinli atıştırmalık öner', 'urun', ['Bunların en proteinlisi hangisi?', 'Proteinim yetti mi?', 'Ara öğün fikri']),
  S('Markette neye bakmalıyım?', 'bilgi', ['Etiket nasıl okunur?', 'Paket arkasını nasıl okurum?', 'Alışveriş listesi']),
  S('Şekerin gizli adları neler?', 'bilgi', ['Daha az şekerli bisküvi öner', 'Etiket nasıl okunur?', 'Markette neye bakmalıyım?']),
  S('Daha az şekerli bisküvi öner', 'urun', ['Bunların en proteinlisi hangisi?', 'Şekerin gizli adları neler?', 'Markette neye bakmalıyım?']),
  S('Latte kaç kalori?', 'kacKalori', ['Sütü değiştirsem?', 'Boy farkı ne kadar?', 'Kaç kalorim kaldı?']),
  S('Sütü değiştirsem?', 'bilgi', ['Boy farkı ne kadar?', 'Latte kaç kalori?', 'Kaç kalorim kaldı?']),
  S('Boy farkı ne kadar?', 'bilgi', ['Latte kaç kalori?', 'Sütü değiştirsem?', 'Kaç kalorim kaldı?']),
  S('Gece ne yesem?', 'senaryo', ['Uyku kiloyu etkiler mi?', 'Çok acıktım', 'Ara öğün fikri']),
  S('Spordan sonra ne yesem?', 'bilgi', ['Proteinim yetti mi?', 'Proteinli atıştırmalık öner', 'Protein nereden alırım?']),
  S('Daha proteinli kahvaltı öner', 'senaryo', ['Kahvaltı kaç kalori olmalı?', 'Proteinim yetti mi?', 'Yarının menüsü']),
  S('Kahvaltı kaç kalori olmalı?', 'senaryo', ['Daha proteinli kahvaltı öner', 'Yarının menüsü', 'Kaç kalorim kaldı?'], 'kilo'),
] });
kategoriEkle({ id: 'senaryoDisari', ad: 'Davet, yol ve tatil', simge: 'disarida', once: 'etkilesim', sorular: [
  S('Davete gidiyorum', 'bilgi', ['Davetten önce ne yesem?', 'Davette tatlı yesem olur mu?', 'Yarın nasıl dengelerim?']),
  S('Davetten önce ne yesem?', 'senaryo', ['Davette tatlı yesem olur mu?', 'Yarın nasıl dengelerim?', 'Davete gidiyorum']),
  S('Davette tatlı yesem olur mu?', 'senaryo', ['Yarın nasıl dengelerim?', 'Davetten önce ne yesem?', 'Davete gidiyorum']),
  S('Yarın nasıl dengelerim?', 'senaryo', ['Yarının menüsü', 'Bugün çok yedim', 'Davete gidiyorum']),
  S('Sinemaya gidiyorum', 'bilgi', ['Mısır yerine ne alayım?', 'Patlamış mısır kaç kalori?', 'Kaç kalorim kaldı?']),
  S('Patlamış mısır kaç kalori?', 'kacKalori', ['Mısır yerine ne alayım?', 'Sinemaya gidiyorum', 'Kaç kalorim kaldı?']),
  S('Mısır yerine ne alayım?', 'senaryo', ['Patlamış mısır kaç kalori?', 'Sinemaya gidiyorum', 'Ara öğün fikri']),
  S('Yola çıkıyorum', 'senaryo', ['Yanıma hangi atıştırmalığı alayım?', 'Mola yerinde ne yesem?', 'Suyum ne durumda?']),
  S('Yanıma hangi atıştırmalığı alayım?', 'senaryo', ['Mola yerinde ne yesem?', 'Yola çıkıyorum', 'Suyum ne durumda?']),
  S('Mola yerinde ne yesem?', 'senaryo', ['Yanıma hangi atıştırmalığı alayım?', 'Ayran kaç kalori?', 'Suyum ne durumda?']),
  S('Tatile gidiyorum', 'bilgi', ['Tatil büfesinde ne yesem?', 'Tatilde nasıl hareket ederim?', 'Tatilden dönünce ne yapayım?']),
  S('Tatil büfesinde ne yesem?', 'bilgi', ['Tatilde nasıl hareket ederim?', 'Tatilden dönünce ne yapayım?', 'Tatile gidiyorum']),
  S('Tatilde nasıl hareket ederim?', 'bilgi', ['Tatilden dönünce ne yapayım?', 'Tatil büfesinde ne yesem?', 'Tatile gidiyorum']),
  S('Tatilden dönünce ne yapayım?', 'bilgi', ['Haftalık ortalamam ne?', 'Tatile gidiyorum', 'Tatil büfesinde ne yesem?']),
  S('Kilom durdu', 'durgunluk', ['Plato ne kadar sürer?', 'Platoyu nasıl kırarım?', 'Haftalık ortalamam ne?'], 'kilo'),
  S('Plato ne kadar sürer?', 'bilgi', ['Platoyu nasıl kırarım?', 'Kilom durdu', 'Haftalık ortalamam ne?'], 'kilo'),
  S('Platoyu nasıl kırarım?', 'bilgi', ['Haftalık ortalamam ne?', 'Plato ne kadar sürer?', 'Kilom durdu'], 'kilo'),
] });
kategoriEkle({ id: 'etiketKatki', ad: 'Etiket ve katkılar', simge: 'yemek', once: 'etkilesim', sorular: [
  S('Paket arkasını nasıl okurum?', 'bilgi', ['Trafik ışığı etiketi nasıl okunur?', 'Şekerin gizli adları neler?', 'Nutri-Score ne?']),
  S('Trafik ışığı etiketi nasıl okunur?', 'bilgi', ['Nutri-Score ne?', 'NOVA ne demek?', 'Paket arkasını nasıl okurum?']),
  S('Nutri-Score ne?', 'bilgi', ['NOVA ne demek?', 'Trafik ışığı etiketi nasıl okunur?', 'Paket arkasını nasıl okurum?']),
  S('NOVA ne demek?', 'bilgi', ['Nutri-Score ne?', 'Katkı maddesi nedir?', 'Paket arkasını nasıl okurum?']),
  S('Ülker Çokonat içinde ne var?', 'urunIcerik', ['Paket arkasını nasıl okurum?', 'Katkı maddesi nedir?', 'Palm yağı zararlı mı?']),
  S('E471 nedir?', 'katki', ['E330 zararlı mı?', 'Katkı maddesi nedir?', 'Kabul edilebilir günlük alım ne?']),
  S('E330 zararlı mı?', 'katki', ['Katkı maddesi nedir?', 'Kabul edilebilir günlük alım ne?', 'E471 nedir?']),
  S('Katkı maddesi nedir?', 'bilgi', ['Kabul edilebilir günlük alım ne?', 'E330 zararlı mı?', 'E471 nedir?']),
  S('Kabul edilebilir günlük alım ne?', 'bilgi', ['Katkı maddesi nedir?', 'E471 nedir?', 'E330 zararlı mı?']),
  S('Şekersiz ne demek?', 'bilgi', ['Doğal yazan ürün sağlıklı mı?', 'Şekerin gizli adları neler?', 'Paket arkasını nasıl okurum?']),
  S('Doğal yazan ürün sağlıklı mı?', 'bilgi', ['Şekersiz ne demek?', 'Katkı maddesi nedir?', 'Paket arkasını nasıl okurum?']),
  S('Palm yağı zararlı mı?', 'bilgi', ['Paket arkasını nasıl okurum?', 'Ülker Çokonat içinde ne var?', 'Katkı maddesi nedir?']),
  S('İz miktarda içerebilir ne demek?', 'bilgi', ['Ürün vegan mı nasıl anlarım?', 'Paket arkasını nasıl okurum?', 'Katkı maddesi nedir?']),
  S('Ürün vegan mı nasıl anlarım?', 'bilgi', ['İz miktarda içerebilir ne demek?', 'Katkı maddesi nedir?', 'Paket arkasını nasıl okurum?']),
  S('Besin çeşitliliği nedir?', 'bilgi', ['Öğün başına kaç gram protein?', 'Günde kaç gram lif yemeliyim?', 'Paket arkasını nasıl okurum?']),
  S('Öğün başına kaç gram protein?', 'bilgi', ['Besin çeşitliliği nedir?', 'Proteinim yetti mi?', 'Protein nereden alırım?']),
] });
// ==== /120/mebran ====

// 120/mebran gece (js/mebraSohbet.js): sohbet ve plan, uygulamayı tanıma. Her soru bağlamsız ve bağlam içinde kendi niyetine gider.
kategoriEkle({ id: 'sohbetPlan', ad: 'Sohbet ve plan', simge: 'yemek', once: 'etkilesim', sorular: [
  S('Seni kim tasarladı?', 'kimYapti', ['Sen kimsin?', 'Nerede çalışıyorsun?', 'Günün sözü']),
  S('Neden adın bu?', 'sohbetEk', ['Seni kim tasarladı?', 'Nerede çalışıyorsun?', 'Uygulamayı tanıt']),
  S('Nerede çalışıyorsun?', 'sohbetEk', ['Seni kim tasarladı?', 'Sen kimsin?', 'Uygulamayı tanıt']),
  S('Günün sözü', 'sohbetEk', ['Motive et', 'Bugün çok iyiydi', 'Ne yesem?']),
  S('Motive et', 'sohbetEk', ['Günün sözü', 'Bugünü planla', 'Bir haftalık menü hazırla']),
  S('Bugün çok iyiydi', 'sohbetEk', ['Günün sözü', 'Motive et', 'Bugünü planla']),
  S('Ne yesem?', 'tarifOner', ['Bugünü planla', 'Menü hazırla', 'Bir haftalık menü hazırla']),
  S('Kilo veremiyorum', 'durgunluk', ['Motive et', 'Bir haftalık menü hazırla', 'Bugünü planla'], 'kilo'),
  S('Menü hazırla', 'yarinMenu', ['Bir haftalık menü hazırla', 'Bugünü planla', 'Ne yesem?']),
  S('Bir haftalık menü hazırla', 'menuGorusme', ['Haftalık menüm', 'Bugünü planla', 'Menü hazırla']),
  S('Haftalık menüm', 'menuGorusme', ['Bir haftalık menü hazırla', 'Bugünü planla', 'Menü hazırla']),
  S('Bugünü planla', 'gunPlan', ['Spor gününe göre plan yap', 'Dışarıda yiyeceğim, günü dengele', 'Ne yesem?']),
  S('Spor gününe göre plan yap', 'gunPlan', ['Bugünü planla', 'Dışarıda yiyeceğim, günü dengele', 'Bir haftalık menü hazırla']),
  S('Dışarıda yiyeceğim, günü dengele', 'gunPlan', ['Bugünü planla', 'Spor gününe göre plan yap', 'Ne yesem?']),
  S('İş yerinde ne yesem?', 'bilgi', ['Hava çok sıcak ne yesem?', 'Bugünü planla', 'Ne yesem?']),
  S('Hava çok sıcak ne yesem?', 'bilgi', ['İş yerinde ne yesem?', 'Bugünü planla', 'Günün sözü']),
] });
kategoriEkle({ id: 'uygulamaTur', ad: 'Uygulamayı tanı', simge: 'bugun', once: 'etkilesim', sorular: [
  S('Uygulamayı tanıt', 'ekranAnlat', ['Bana tur at', 'Bugün ekranı ne işe yarar?', 'Öğünler ekranı ne işe yarar?']),
  S('Bana tur at', 'tur', ['Uygulamayı tanıt', 'Bugün ekranı ne işe yarar?', 'İlerleme özeti ne gösteriyor?']),
  S('Bugün ekranı ne işe yarar?', 'ekranAnlat', ['Öğünler ekranı ne işe yarar?', 'İlerleme özeti ne gösteriyor?', 'Bana tur at']),
  S('Öğünler ekranı ne işe yarar?', 'ekranAnlat', ['Bugün ekranı ne işe yarar?', 'Beslenme sekmesi ne işe yarar?', 'Bana tur at']),
  S('İlerleme özeti ne gösteriyor?', 'ekranAnlat', ['Kilo sekmesi ne işe yarar?', 'Beslenme sekmesi ne işe yarar?', 'Vücut sekmesi ne işe yarar?']),
  S('Kilo sekmesi ne işe yarar?', 'ekranAnlat', ['Trend neden tartıdan farklı?', 'Beklenen yol ne demek?', 'Beslenme sekmesi ne işe yarar?']),
  S('Beslenme sekmesi ne işe yarar?', 'ekranAnlat', ['Vücut sekmesi ne işe yarar?', 'Öğünler ekranı ne işe yarar?', 'İlerleme özeti ne gösteriyor?']),
  S('Vücut sekmesi ne işe yarar?', 'ekranAnlat', ['Ölçüm ekranı ne işe yarar?', 'Kilo sekmesi ne işe yarar?', 'İlerleme özeti ne gösteriyor?']),
  S('Ölçüm ekranı ne işe yarar?', 'ekranAnlat', ['Vücut sekmesi ne işe yarar?', 'Bugün ekranı ne işe yarar?', 'Uygulamayı tanıt']),
  S('Beklenen yol ne demek?', 'bilgi', ['Trend neden tartıdan farklı?', 'Kilo sekmesi ne işe yarar?', 'Bana tur at'], 'kilo'),
  S('Trend neden tartıdan farklı?', 'bilgi', ['Beklenen yol ne demek?', 'Kilo sekmesi ne işe yarar?', 'İlerleme özeti ne gösteriyor?']),
] });
