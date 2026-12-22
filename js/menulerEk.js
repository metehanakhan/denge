// Hazır menü genişletmesi (22 Aralık): bütün kalemleri uygulamadaki tariflerden kurulu günler ("t:<tarif kimliği>", js/tarifler.js).
// Bu yüzden her kalemin yapılışı açılır, malzemesi alışveriş listesine yazılır ve gün haftalık menüye konur.
// Kalem: ['t:tarif', 0, porsiyon, sabit?]; js/menuler.js ile aynı biçim. Vegan, glutensiz, bütçe gibi süzgeçler burada yazılmaz:
// tariflerin içeriğinden türetilir (menuler.js menuOzellikleri). aciklama: tek cümle, sağlık iddiası yok.
// tur 'ramazan': öğle yok; öğün payları Ramazan dağılımından (js/mod.js) ve yalnız Ramazan modunda listelenir.
const S = true;
const t = (id, mik = 1, sabit = false) => (sabit ? ['t:' + id, 0, mik, S] : ['t:' + id, 0, mik]);
export const EK_MENU_TURLERI = [{ id: 'mutfak', ad: 'Yöresel ve dünya' }, { id: 'ramazan', ad: 'Ramazan' }];

// Vegan günlerde tek not: B12 bitkisel besinlerde güvenilir miktarda bulunmaz (NHS, "The vegan diet")
const VEGAN_NOT = 'Bitkisel besinler B12 vitamini sağlamaz. Sürekli vegan besleniyorsan takviyeyi doktoruna ya da diyetisyenine sor.';

export const EK_MENULER = [
  // ---------- Evde ----------
  { id: 'butce-ev', tur: 'ev', ad: 'Az malzemeyle, bütçe dostu', aciklama: 'Patates, mercimek, lahana ve yarım paket kıymayla bir gün.',
    ogunler: {
      kahvalti: [t('patatesli-yumurta-hafif'), t('yan-ekmek'), t('yan-sogus', 1, S)],
      ogle: [t('baharatli-mercimek'), t('pirinc-pilavi-hafif', 0.75), t('lahana-salatasi-limonlu', 1, S)],
      aksam: [t('kiymali-kapuska'), t('bulgur-pilavi'), t('yogurt-kase', 1, S)],
      ara: [t('firin-nohut-cerez'), t('yan-mandalina', 1, S)],
    } },
  { id: 'ogrenci-evi', tur: 'ev', ad: 'Öğrenci evi', aciklama: 'Tek tava, konserve fasulye ve dünden kalan pilav; her öğün 15 dakikada hazır.',
    ogunler: {
      kahvalti: [t('fistikli-muzlu-yulaf')],
      ogle: [t('yumurtali-piyaz'), t('yan-ekmek')],
      aksam: [t('yumurtali-sebzeli-pilav'), t('cacik')],
      ara: [t('muzlu-sut-ev'), t('yan-elma', 1, S)],
    } },
  { id: 'yirmi-dakika', tur: 'ev', ad: 'Yirmi dakikalık mutfak', aciklama: 'Hiçbir yemek 20 dakikayı geçmez: menemen, tavuklu salata, ıspanaklı makarna.',
    ogunler: {
      kahvalti: [t('menemen'), t('yan-ekmek', 2), t('yan-peynir', 1, S)],
      ogle: [t('tavuk-salata'), t('yan-ekmek', 2), t('yan-portakal', 0.5, S)],
      aksam: [t('lorlu-ispanakli-makarna'), t('coban-salata', 1, S)],
      ara: [t('elmali-yogurt')],
    } },
  { id: 'tencere-gunu', tur: 'ev', ad: 'Tek tencere günü', aciklama: 'Öğlen hindi sote, akşam kıymalı bezelye; bulaşığı az, artanı ertesi güne.',
    ogunler: {
      kahvalti: [t('ispanakli-yumurta'), t('yan-ekmek', 2)],
      ogle: [t('hindi-sote'), t('pirinc-pilavi-hafif'), t('yesil-salata', 1, S)],
      aksam: [t('kiymali-bezelye-hafif'), t('bulgur-pilavi', 0.5), t('yogurt-kase', 1, S)],
      ara: [t('yan-kefir'), t('cevizli-hurma', 0.5)],
    } },
  { id: 'proteinli-gun', tur: 'ev', ad: 'Protein ağırlıklı gün', aciklama: 'Lor, ton balığı, tavuk ve süzme yoğurt dört öğüne yayılıyor.',
    ogunler: {
      kahvalti: [t('protein-omlet'), t('yan-ekmek'), t('yan-sogus', 1, S)],
      ogle: [t('tonlu-piyaz'), t('yan-ekmek'), t('yesil-salata', 1, S)],
      aksam: [t('tavuk-sis'), t('mercimekli-bulgur-pilavi', 0.75), t('cacik', 1, S)],
      ara: [t('lorlu-dip'), t('yan-elma')],
    } },
  { id: 'lifli-gun', tur: 'ev', ad: 'Bol lifli gün', aciklama: 'Baklagil, bulgur, yulaf ve kabuklu meyve bir arada. Yanında bol su iç.',
    ogunler: {
      kahvalti: [t('gece-yulafi-elma')],
      ogle: [t('mercimek-salatasi-ev'), t('yan-ekmek', 2), t('yogurt-kase', 1, S)],
      aksam: [t('etli-nohut-hafif'), t('bulgur-pilavi', 0.5), t('lahana-salatasi-limonlu', 1, S)],
      ara: [t('tarcinli-meyve-salatasi'), t('yan-findik')],
    } },
  { id: 'etsiz-ev', tur: 'ev', ad: 'Etsiz ev günü', aciklama: 'Yulaf krep, nohutlu patlıcan ve fırında sebzeli yumurta.',
    ogunler: {
      kahvalti: [t('lorlu-yulaf-krep'), t('yan-sogus')],
      ogle: [t('nohutlu-patlican'), t('pirinc-pilavi-hafif', 0.75), t('cacik', 1, S)],
      aksam: [t('firin-sebzeli-yumurta'), t('mercimek-corbasi'), t('yan-ekmek')],
      ara: [t('cilekli-chia'), t('yan-mandalina', 1, S)],
    } },
  { id: 'vegan-ev', tur: 'ev', ad: 'Bütünüyle bitkisel gün', aciklama: 'Nohut unlu omlet, nohutlu ıspanak ve mercimekli bulgur; hayvansal ürün yok.',
    not: VEGAN_NOT,
    ogunler: {
      kahvalti: [t('nohut-omleti'), t('yan-ekmek'), t('yan-sogus', 1, S)],
      ogle: [t('nohutlu-ispanak'), t('pirinc-pilavi-hafif', 0.75), t('yan-portakal', 0.5, S)],
      aksam: [t('mercimekli-bulgur-pilavi'), t('kozlenmis-patlican-salatasi'), t('lahana-salatasi-limonlu', 1, S)],
      ara: [t('elma-fistik'), t('yan-leblebi', 0.5)],
    } },
  { id: 'glutensiz-ev', tur: 'ev', ad: 'Glutensiz malzemeli gün', aciklama: 'Ekmek, bulgur ve makarna yerine patates, pirinç ve baklagil.',
    ogunler: {
      kahvalti: [t('patatesli-yumurta-hafif'), t('yan-sogus'), t('yan-portakal', 0.5)],
      ogle: [t('tavuklu-nohutlu-pilav-ev'), t('coban-salata', 1, S)],
      aksam: [t('mezgit-patates'), t('brokoli-corbasi-hafif'), t('yesil-salata', 1, S)],
      ara: [t('elmali-yogurt'), t('yan-mandalina', 0.5)],
    } },
  { id: 'glutensiz-etsiz', tur: 'ev', ad: 'Glutensiz ve etsiz', aciklama: 'Nohut unlu omlet, yumurtalı piyaz ve pilavlı patlıcan.',
    ogunler: {
      kahvalti: [t('nohut-omleti'), t('yan-sogus', 1, S), t('yan-mandalina')],
      ogle: [t('yumurtali-piyaz'), t('yan-patates'), t('yan-portakal', 0.5, S)],
      aksam: [t('nohutlu-patlican'), t('pirinc-pilavi-hafif', 0.75), t('cacik')],
      ara: [t('suzme-cevizli'), t('yan-elma', 0.5, S)],
    } },
  { id: 'sutsuz-ev', tur: 'ev', ad: 'Sütsüz gün', aciklama: 'Süt, yoğurt ve peynir olmadan: hindi sote, sulu köfte, fıstık ezmeli elma.',
    ogunler: {
      kahvalti: [t('avokadolu-yumurta'), t('yan-ekmek'), t('yan-mandalina', 1, S)],
      ogle: [t('hindi-sote'), t('mercimekli-bulgur-pilavi', 0.75), t('lahana-salatasi-limonlu', 1, S)],
      aksam: [t('sulu-kofte-hafif'), t('yan-ekmek'), t('coban-salata', 1, S)],
      ara: [t('elma-fistik'), t('yan-leblebi', 0.5)],
    } },
  { id: 'somonlu-hizli', tur: 'ev', ad: 'Yarım saatte balıklı gün', aciklama: 'Ton balıklı salata, fırında somon; en uzunu 20 dakika.',
    ogunler: {
      kahvalti: [t('lorlu-yulaf-krep'), t('yan-sogus')],
      ogle: [t('ton-salata'), t('yan-ekmek', 2)],
      aksam: [t('firin-somon'), t('yan-pirinc', 0.5), t('yesil-salata', 1, S)],
      ara: [t('suzme-cevizli'), t('yan-elma', 0.5, S)],
    } },
  { id: 'balik-gunu', tur: 'ev', ad: 'Balık günü', aciklama: 'Akşam fırında hamsi ve fırın patates; öğlen mercimek çorbası.',
    ogunler: {
      kahvalti: [t('suzme-kase'), t('yan-findik')],
      ogle: [t('mercimek-corbasi', 1.5), t('yan-ekmek', 2), t('coban-salata', 1, S)],
      aksam: [t('firin-hamsi'), t('firin-patates-baharatli'), t('yesil-salata', 1, S)],
      ara: [t('muzlu-yulaf-kurabiyesi'), t('yan-portakal', 0.5, S)],
    } },
  // ---------- İş yeri ----------
  { id: 'kavanoz-is', tur: 'is', ad: 'Isıtmadan yenen öğle', aciklama: 'Mikrodalga gerekmez: kavanozda yulaf, soğuk yenen kinoa salatası.',
    ogunler: {
      kahvalti: [t('gece-yulafi-elma')],
      ogle: [t('kinoa-nohut-salata'), t('yan-ayran', 1, S)],
      aksam: [t('yogurtlu-baharatli-tavuk'), t('pirinc-pilavi-hafif'), t('yesil-salata', 1, S)],
      ara: [t('yan-armut', 1, S), t('yan-findik'), t('yan-kefir')],
    } },
  { id: 'ofise-lavas', tur: 'is', ad: 'Ofise lavaş', aciklama: 'Ton balıklı sandviç, tavuklu lavaş; akşam evde etli taze fasulye.',
    ogunler: {
      kahvalti: [t('ton-sandvic'), t('yan-elma', 0.5, S)],
      ogle: [t('tavuklu-kasarli-lavas'), t('lahana-salatasi-limonlu', 1.5, S)],
      aksam: [t('etli-taze-fasulye-hafif'), t('bulgur-pilavi'), t('yogurt-kase', 1, S)],
      ara: [t('muzlu-yulaf-kurabiyesi'), t('yan-mandalina', 1, S)],
    } },
  { id: 'vegan-is', tur: 'is', ad: 'Bitkisel iş günü', aciklama: 'Fırında falafel ve tabule kutuda; akşam ıspanaklı mercimek.',
    not: VEGAN_NOT,
    ogunler: {
      kahvalti: [t('tahinli-muzlu-ekmek'), t('yan-portakal', 0.5, S)],
      ogle: [t('firin-falafel'), t('tabule-ev'), t('yan-sogus', 1, S)],
      aksam: [t('baharatli-mercimek'), t('pirinc-pilavi-hafif', 0.75), t('yesil-salata', 1, S)],
      ara: [t('muzlu-yulaf-kurabiyesi'), t('yan-elma', 1, S)],
    } },
  { id: 'pazar-hazirlik', tur: 'is', ad: 'Pazardan hazırla, hafta içi ye', aciklama: 'Fırın yumurta, mercimekli bulgur ve tavuklu çorba buzdolabında bekler.',
    ogunler: {
      kahvalti: [t('firin-sebzeli-yumurta'), t('yan-ekmek', 2)],
      ogle: [t('mercimekli-bulgur-pilavi'), t('yogurtlu-havuc'), t('yan-mandalina', 1, S)],
      aksam: [t('tavuklu-sebze-corbasi', 1.5), t('firin-mevsim-sebze'), t('yan-ekmek', 2)],
      ara: [t('firin-nohut-cerez'), t('yan-elma', 1, S)],
    } },
  { id: 'glutensiz-is', tur: 'is', ad: 'Ekmeksiz iş günü', aciklama: 'Kutuda ton balıklı fasulye salatası; akşam etli bamya ve pilav.',
    ogunler: {
      kahvalti: [t('cilekli-chia'), t('yan-yumurta'), t('yan-muz', 0.5)],
      ogle: [t('tonlu-piyaz'), t('yan-patates', 0.5), t('yan-mandalina', 1, S)],
      aksam: [t('etli-bamya-hafif'), t('pirinc-pilavi-hafif'), t('cacik', 1, S)],
      ara: [t('elma-fistik'), t('yan-leblebi', 0.5)],
    } },
  { id: 'hizli-bitkisel', tur: 'is', ad: 'Hızlı bitkisel gün', aciklama: 'Humuslu tost, nohutlu kuskus ve on beş dakikada nohutlu ıspanak.',
    not: VEGAN_NOT,
    ogunler: {
      kahvalti: [t('humuslu-tost'), t('yan-muz', 0.5)],
      ogle: [t('nohutlu-kuskus'), t('yan-mandalina', 1, S)],
      aksam: [t('nohutlu-ispanak'), t('yan-ekmek'), t('yesil-salata', 1, S)],
      ara: [t('elma-fistik'), t('yan-leblebi', 0.5)],
    } },
  // ---------- Hafta sonu ----------
  { id: 'pankek-burger', tur: 'hafta-sonu', ad: 'Pankek ve ev burgeri', aciklama: 'Sabah muzlu pankek, akşam ızgara burger ve fırın patates. İkisi de evde.',
    ogunler: {
      kahvalti: [t('muzlu-yulaf-pankek'), t('yan-findik', 0.5)],
      ogle: [t('brokoli-corbasi-hafif'), t('peynirli-domates-salatasi'), t('yan-ekmek', 2)],
      aksam: [t('ev-burgeri'), t('firin-patates-baharatli', 0.5), t('yesil-salata', 1, S)],
      ara: [t('tarcinli-meyve-salatasi'), t('yan-suzme')],
    } },
  { id: 'film-gecesi', tur: 'hafta-sonu', ad: 'Film gecesi', aciklama: 'Lavaş pizza ve çoban salata; tatlı olarak az şekerli muhallebi.',
    ogunler: {
      kahvalti: [t('yulaf-lapasi'), t('yan-yumurta')],
      ogle: [t('mantar-corbasi-hafif'), t('kisir'), t('yan-yumurta'), t('yan-portakal', 0.5, S)],
      aksam: [t('lavas-pizza'), t('coban-salata', 1, S), t('yan-suzme')],
      ara: [t('muhallebi-az-sekerli'), t('yan-elma', 1, S)],
    } },
  // ---------- Misafirlik ----------
  { id: 'ev-daveti', tur: 'misafir', ad: 'Evde davet sofrası', aciklama: 'Mantarlı dana sote, pilav, közlenmiş patlıcan ve muhallebi; hepsi önceden yapılır.',
    ogunler: {
      kahvalti: [t('klasik-hafif'), t('yan-mandalina')],
      ogle: [t('mercimek-corbasi'), t('yan-ekmek', 2), t('yesil-salata', 1, S), t('yogurt-kase')],
      aksam: [t('mantarli-et-sote'), t('pirinc-pilavi-hafif'), t('kozlenmis-patlican-salatasi')],
      ara: [t('muhallebi-az-sekerli'), t('yan-mandalina', 1, S)],
    } },
  { id: 'cay-saati', tur: 'misafir', ad: 'Çay saatine misafir', aciklama: 'İkindide kısır ve şekersiz kurabiye; akşam hafif bir levrek buğulama.',
    ogunler: {
      kahvalti: [t('sebzeli-omlet'), t('yan-ekmek', 2)],
      ogle: [t('tavuklu-sebze-corbasi'), t('yan-ekmek', 2), t('yogurt-kase')],
      aksam: [t('levrek-bugulama'), t('yan-patates'), t('lahana-salatasi-limonlu', 1, S)],
      ara: [t('kisir'), t('muzlu-yulaf-kurabiyesi', 0.5)],
    } },
  // ---------- Yöresel ve dünya ----------
  { id: 'ege-sofrasi', tur: 'mutfak', ad: 'Ege sofrası', aciklama: 'Zeytinli kahvaltı, zeytinyağlı enginar ve levrek buğulama.',
    ogunler: {
      kahvalti: [t('zeytinli-vegan-tabak'), t('yan-lor', 1, S)],
      ogle: [t('enginar-hafif'), t('yan-ekmek', 2), t('cacik'), t('yan-yumurta', 1, S)],
      aksam: [t('levrek-bugulama'), t('firin-patates-baharatli', 0.5), t('yesil-salata', 1, S)],
      ara: [t('elmali-yogurt')],
    } },
  { id: 'karadeniz-sofrasi', tur: 'mutfak', ad: 'Karadeniz sofrası', aciklama: 'Kapuska, fırında hamsi ve fındık.',
    ogunler: {
      kahvalti: [t('cokelekli-biber'), t('yan-ekmek', 2), t('yan-yumurta', 1, S)],
      ogle: [t('kiymali-kapuska'), t('yan-ekmek', 2), t('yogurt-kase', 1, S)],
      aksam: [t('firin-hamsi'), t('pirinc-pilavi-hafif'), t('lahana-salatasi-limonlu', 1, S)],
      ara: [t('yan-findik'), t('yan-elma', 1, S), t('yan-kefir', 0.5)],
    } },
  { id: 'guneydogu-sofrasi', tur: 'mutfak', ad: 'Güneydoğu sofrası', aciklama: 'Mercimek köftesi, ev tantunisi ve leblebi.',
    ogunler: {
      kahvalti: [t('yumurtali-durum'), t('yan-sogus', 1, S)],
      ogle: [t('mercimek-koftesi', 1.5), t('cacik'), t('yesil-salata', 1, S)],
      aksam: [t('ev-tantunisi'), t('coban-salata')],
      ara: [t('yan-leblebi'), t('yan-mandalina'), t('yan-kefir')],
    } },
  { id: 'dogu-akdeniz', tur: 'mutfak', ad: 'Doğu Akdeniz tabağı', aciklama: 'Humuslu tost, tahin soslu fırın falafel ve tabule; akşam karides güveç.',
    ogunler: {
      kahvalti: [t('humuslu-tost'), t('yan-yumurta', 1, S)],
      ogle: [t('firin-falafel'), t('tabule-ev', 0.5), t('yan-sogus', 1, S)],
      aksam: [t('karides-guvec-hafif'), t('pirinc-pilavi-hafif', 0.75), t('yesil-salata', 1, S)],
      ara: [t('cevizli-hurma', 0.5), t('yan-suzme')],
    } },
  { id: 'dunya-mutfagi', tur: 'mutfak', ad: 'Dünya mutfağından', aciklama: 'Avokadolu yumurta, tavada sebzeli pilav ve yoğurtlu baharatlı tavuk.',
    ogunler: {
      kahvalti: [t('avokadolu-yumurta'), t('yan-elma', 0.5, S)],
      ogle: [t('yumurtali-sebzeli-pilav'), t('lahana-salatasi-limonlu')],
      aksam: [t('yogurtlu-baharatli-tavuk'), t('pirinc-pilavi-hafif', 0.75), t('yogurtlu-havuc', 0.5)],
      ara: [t('cilekli-chia'), t('yan-portakal', 0.5, S)],
    } },
  // ---------- Ramazan ----------
  // Glutensiz, bitkisel ve ikisi birden: tercih seçen kullanıcıya da birkaç seçenek kalsın
  { id: 'glutensiz-menemen', tur: 'ev', ad: 'Menemenli glutensiz gün', aciklama: 'Menemen, yumurtalı piyaz ve pilavlı falafel; un ve ekmek yok.',
    ogunler: {
      kahvalti: [t('menemen'), t('yan-patates'), t('yan-sogus', 1, S)],
      ogle: [t('yumurtali-piyaz'), t('mercimek-corbasi', 0.75), t('yan-mandalina', 1, S)],
      aksam: [t('firin-falafel'), t('pirinc-pilavi-hafif', 0.75), t('cacik', 1, S)],
      ara: [t('firin-elma'), t('yan-findik', 0.5)],
    } },
  { id: 'glutensiz-bitkisel', tur: 'ev', ad: 'Glutensiz bitkisel gün', aciklama: 'Nohut unlu omlet, kinoa salatası ve pilavlı kuru fasulye.',
    not: VEGAN_NOT,
    ogunler: {
      kahvalti: [t('nohut-omleti'), t('yan-patates'), t('yan-sogus', 1, S)],
      ogle: [t('kinoa-nohut-salata'), t('yan-portakal')],
      aksam: [t('kuru-fasulye'), t('pirinc-pilavi-hafif', 0.75), t('lahana-salatasi-limonlu', 1, S)],
      ara: [t('elma-fistik'), t('yan-leblebi', 0.5)],
    } },
  { id: 'glutensiz-is-etsiz', tur: 'is', ad: 'Etsiz ve ekmeksiz iş günü', aciklama: 'Kavanozda mercimek salatası, akşam fırında karnabahar ve nohut.',
    ogunler: {
      kahvalti: [t('ispanakli-yumurta'), t('yan-patates'), t('yan-portakal', 0.5, S)],
      ogle: [t('mercimek-salatasi-ev'), t('yan-ayran', 1, S), t('yan-ceviz'), t('yan-muz')],
      aksam: [t('karnabahar-nohut'), t('pirinc-pilavi-hafif'), t('yesil-salata', 1, S)],
      ara: [t('cilekli-chia'), t('yan-mandalina', 1, S)],
    } },
  { id: 'glutensiz-protein', tur: 'ev', ad: 'Glutensiz protein günü', aciklama: 'Ispanaklı yumurta, yoğurtlu tavuk ve fırında hamsi; ekmek yerine patates ve pirinç.',
    ogunler: {
      kahvalti: [t('ispanakli-yumurta'), t('yan-lor', 2), t('yan-patates')],
      ogle: [t('yogurtlu-baharatli-tavuk'), t('pirinc-pilavi-hafif', 0.5), t('coban-salata', 1, S)],
      aksam: [t('firin-hamsi'), t('yan-patates'), t('yesil-salata', 1, S)],
      ara: [t('yan-suzme'), t('yan-elma', 0.5)],
    } },
  { id: 'etsiz-protein', tur: 'is', ad: 'Etsiz protein günü', aciklama: 'Lorlu omlet, yumurtalı piyaz ve lorlu ıspanaklı makarna.',
    ogunler: {
      kahvalti: [t('protein-omlet'), t('yan-ekmek'), t('yan-lor', 2)],
      ogle: [t('yumurtali-piyaz'), t('yan-suzme'), t('yan-mandalina', 1, S)],
      aksam: [t('lorlu-ispanakli-makarna'), t('yan-suzme', 0.5), t('yesil-salata', 1, S)],
      ara: [t('yan-kefir'), t('yan-badem', 0.5)],
    } },
  { id: 'bitkisel-hafta-sonu', tur: 'hafta-sonu', ad: 'Bitkisel hafta sonu', aciklama: 'Zeytinli kahvaltı, ev çiğ köftesi ve sebzeli makarna.',
    not: VEGAN_NOT,
    ogunler: {
      kahvalti: [t('zeytinli-vegan-tabak'), t('yan-portakal', 1, S)],
      ogle: [t('cig-kofte-ev'), t('coban-salata', 1, S), t('yan-leblebi')],
      aksam: [t('sebzeli-makarna-tb'), t('firin-mevsim-sebze')],
      ara: [t('muzlu-yulaf-kurabiyesi'), t('yan-badem', 0.5)],
    } },
  { id: 'zeytinyagli-sofra', tur: 'misafir', ad: 'Zeytinyağlı sofrası', aciklama: 'Akşama yaprak sarma, barbunya ve tabule; bütün gün bitkisel.',
    not: VEGAN_NOT,
    ogunler: {
      kahvalti: [t('humuslu-tost'), t('yan-sogus', 1, S), t('yan-ceviz', 0.5)],
      ogle: [t('yesil-mercimek'), t('bulgur-pilavi', 0.75), t('yan-elma', 0.5, S)],
      aksam: [t('zeytinyagli-sarma-hafif'), t('barbunya-pilaki'), t('tabule-ev', 0.5)],
      ara: [t('kabak-tatlisi-az-sekerli'), t('yan-findik')],
    } },
  { id: 'bitkisel-dunya', tur: 'mutfak', ad: 'Bitkisel dünya mutfağı', aciklama: 'Nohutlu kuskus, fırında imam bayıldı ve humus.',
    not: VEGAN_NOT,
    ogunler: {
      kahvalti: [t('fistikli-muzlu-yulaf'), t('yan-mandalina', 1, S)],
      ogle: [t('nohutlu-kuskus'), t('yesil-salata', 1, S)],
      aksam: [t('imam-bayildi-firin'), t('ezogelin-hafif'), t('bulgur-pilavi', 0.5)],
      ara: [t('humus-havuc'), t('yan-kayisi', 0.5)],
    } },
  { id: 'ramazan-klasik', tur: 'ramazan', ad: 'Klasik iftar sofrası', aciklama: 'İftarda hurma, mercimek çorbası ve etli taze fasulye; sahurda yumurta ve yoğurt.',
    ogunler: {
      kahvalti: [t('sahur-tabagi'), t('yan-portakal', 0.5, S)],
      aksam: [t('yan-hurma', 1, S), t('mercimek-corbasi'), t('etli-taze-fasulye-hafif'), t('pirinc-pilavi-hafif'), t('cacik', 1, S)],
      ara: [t('muhallebi-az-sekerli'), t('tarcinli-meyve-salatasi')],
    } },
  { id: 'ramazan-hafif', tur: 'ramazan', ad: 'Hafif iftar', aciklama: 'İftarda sebze çorbası ve fırın tavuk; kızartma ve şerbetli tatlı yok.',
    ogunler: {
      kahvalti: [t('gece-yulafi-elma'), t('yan-yumurta')],
      aksam: [t('yan-hurma', 1, S), t('brokoli-corbasi-hafif'), t('firin-tavuk'), t('yan-ekmek'), t('yesil-salata', 1, S)],
      ara: [t('firin-sutlac-az-sekerli'), t('yan-elma', 1, S)],
    } },
  { id: 'ramazan-etsiz', tur: 'ramazan', ad: 'Etsiz iftar', aciklama: 'İftarda domates çorbası ve nohutlu patlıcan; sahurda lorlu yulaf krep.',
    ogunler: {
      kahvalti: [t('lorlu-yulaf-krep'), t('yan-sogus', 1, S), t('yan-ekmek')],
      aksam: [t('yan-hurma', 1, S), t('domates-corbasi-hafif'), t('nohutlu-patlican'), t('bulgur-pilavi'), t('cacik', 1, S)],
      ara: [t('yan-kefir'), t('cevizli-hurma'), t('yan-mandalina', 1, S)],
    } },
];
