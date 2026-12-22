// Paketli ürün → tür (1.20.2; kullanıcı kararı 22 Aralık: ambalaj fotoğrafı yok, bütün ürünler türünü doğru gösteren ortak
// görselle). Saf eşleyici, yalnız derleme anında çalışır (tools/paketli-uret.mjs); uygulama yalnız sonucu (kayıttaki `gt`) taşır.
// Türler ve görselleri: tools/veri/urun-tur.json. Kural: yanlış görsel görselsizden kötüdür; tür belli değilse 'belirsiz',
// türün görseli yoksa sözlükte gorsel null (ürün çizilmiş ambalaj kartında kalır, docs/gorsel/EKSIK_URUN.md).
import { sadeAs } from './paketli-ortak.mjs';

const duz = (s) => ` ${sadeAs(String(s || '')).replace(/-/g, ' ').trim()} `;
// Marka adın başından düşer ("Kahve Dünyası Sütlü Çikolata" kahve sayılmasın); harf dışı işaret farkı önemsiz
function markasiz(ad, marka) {
  const a = duz(ad).trim(), m = duz(marka).trim();
  if (m && (a === m || a.startsWith(m + ' '))) return ` ${a.slice(m.length).trim()} `;
  return ` ${a} `;
}

// Manifest kategorisi yoksa (Open Food Facts aramasından gelen eski kayıt) uygulama kategorisinden bölüm
const KAT_BOLUM = { 'İçecekler': 'meyveli-icecek', 'Kahve & Çay': 'hazir-kahve', 'Süt Ürünleri': 'yogurt', 'Kahvaltılık': 'kahvaltilik', 'Ekmek & Tahıl': 'ekmek-tahil',
  'Tatlılar': 'dondurma', 'Kek & Kurabiye': 'kek', 'Kuruyemiş & Atıştırmalık': 'kuruyemis', 'Paketli Atıştırmalık': 'cikolata', 'Baklagil': 'temel-gida',
  'Ev Yemekleri': 'hazir-yemek', 'Yağ, Sos & Ek': 'konserve', 'Et, Tavuk & Balık': 'sarkuteri' };

// ---------- İçecekler ----------
const MEYVE = [['portakal', /portakal|orange|portocale/], ['elma', /\belma(li)?\b|pomme|apple/], ['visne', /visne/], ['seftali', /seftali|peach|seftuli/], ['kayisi', /kayisi/],
  ['nar', /\bnar(li)?\b|narsuyu|pomegranate/], ['uzum', /\buzum/], ['ananas', /ananas/], ['mango', /mango/], ['cilek', /cilek|strawberry/],
  ['limon', /limon|lemon|lime|yuzu|koruk/], ['mandalina', /mandalina|satsuma/], ['diger', /greyfurt|karpuz|kavun|bogurtlen|karadut|frenk|ahududu|frambuaz|rasp?berry|kizilcik|yaban mersin|orman mey|berry|tropi|narenciye|turuncgil|armut|pear|guava|lici|litchi|kivi|incir|karisik|karma|meyveli|hibis|erik|acai|carkifelek|passion|egzotik|muz\b|havuc|kusburnu|agac cilegi|gul\b|lavanta|kiraz|murver|ejder|atom|multi|jalapeno|elderflower/]];
const meyveler = (s) => MEYVE.filter(([, re]) => re.test(s)).map(([a]) => a);
function meyveSuyu(s) {
  if (/domates/.test(s)) return 'icecek-domates';
  const m = meyveler(s);
  if (/limonat/.test(s) || (m.length === 1 && m[0] === 'limon')) return 'icecek-limonata';
  const asil = m.length > 1 ? m.filter((x) => x !== 'elma') : m; // elma suyu çoğu karışımın tabanı: rengi öbür meyve verir
  if (asil.length === 1 && !['diger', 'mandalina', 'limon'].includes(asil[0])) return `icecek-${asil[0]}`;
  return 'icecek-karisik';
}
const GAZLI_MARKA = { 'coca cola': 'icecek-kola', coca: 'icecek-kola', pepsi: 'icecek-kola', fanta: 'gazoz-portakal', yedigun: 'gazoz-portakal', sprite: 'icecek-gazoz', '7up': 'icecek-gazoz', '7 up': 'icecek-gazoz', fruko: 'icecek-gazoz', sevenup: 'icecek-gazoz', 'kola turka': 'icecek-kola' };
function icecek(s0, tam, kategori, marka) {
  // "Portakal meyveli içecek": meyveli sözü çeşit değil
  const s = s0.replace(/ meyveli (?=icecek|gazoz)| meyvelim /g, ' ');
  if (/matcha|salatalik ispanak/.test(s)) return 'belirsiz';
  if (/kayisi kola/.test(marka) && /orijinal/.test(s)) return 'belirsiz';
  if (/ayran/.test(s)) return 'icecek-ayran';
  if (/sporcu|vitaminli mineralli|aromali vitaminli|vitamin mineralli/.test(s)) return 'icecek-sporcu';
  if (/malt|bruin|kvas/.test(s)) return 'icecek-malt';
  if (/mocktail|cocktail|signature|kokteyl/.test(tam)) return 'icecek-kokteyl';
  if (/\bboza/.test(s)) return 'boza';
  if (/salgam/.test(s)) return 'icecek-salgam';
  if (/milkshake/.test(s)) return /cilek/.test(s) ? 'icecek-cilekli-sut' : 'icecek-milkshake';
  if (/^ sut /.test(s)) return 'icecek-sut';
  if (/hindistan cevizi suyu/.test(s)) return 'icecek-hindistan-cevizi';
  if (/smoothie/.test(s)) return 'icecek-smoothie';
  if (/kahveli/.test(s)) return 'icecek-soguk-kahve';
  if (kategori === 'enerji-icecegi' || /enerji icecegi|energy drink|energy (ultra|zero)|ultra (sunrise|tropical)|red bull/.test(tam) || /^(monster|red bull|burn|black bruin)/.test(marka)) return 'icecek-enerji';
  if (/soguk cay|ice tea|iced tea|fuse ?tea|buzlu cay|cayli|\bcayi? (cam|pet)|hibis\w* cayi|soguk demleme|^ di ?di /.test(tam) || /^(fuse tea|lipton|didi)/.test(marka)) return 'icecek-soguk-cay';
  if (/limonata\b/.test(s)) return /cilek|karadut/.test(s) ? 'icecek-karisik' : 'icecek-limonata';
  if (/tarhun/.test(s)) return 'belirsiz';
  const markali = Object.keys(GAZLI_MARKA).find((m) => tam.includes(` ${m} `));
  const gazli = markali || /kola\b|\bcola\b/.test(s) || kategori === 'gazli-icecek' || /gazoz|gazli|\bsoda\b|maden su/.test(s);
  if (gazli) {
    const m = meyveler(s);
    if (/gazoz/.test(s) && !m.length) return 'icecek-gazoz';
    if (/maden su|mineralli|mineral water|\bsoda\b|sparkling water|churchill|aromali dogal zengin/.test(s) || /^(kizilay|beypazari|avoya|sirma|akmina|uludag premium)/.test(marka)) {
      return m.length || /churchill|c\+|vitamin|bagisiklik|premium orman/.test(s) ? 'icecek-meyveli-soda' : 'icecek-soda';
    }
    if (/kola\b|\bcola\b/.test(s)) return 'icecek-kola';
    if (/tonik|tonic/.test(tam)) return m.length || /kiraz/.test(s) ? 'icecek-meyveli-soda' : 'tonik';
    if (GAZLI_MARKA[markali] === 'icecek-kola' && !/fanta|sprite/.test(s)) return 'icecek-kola';
    if (m.length === 1 && m[0] === 'portakal') return 'gazoz-portakal';
    if (m.length === 1 && m[0] === 'mandalina') return 'gazoz-mandalina';
    if (GAZLI_MARKA[markali] && (!m.length || (m.length === 1 && m[0] === 'limon'))) return GAZLI_MARKA[markali];
    if (!m.length || (m.length === 1 && m[0] === 'limon' && !/karpuz/.test(s))) return /gazoz|limon|lemon|lime|gazli|sekersiz|pet|zero|light|sugar/.test(s) ? 'icecek-gazoz' : 'belirsiz';
    return 'icecek-meyveli-soda';
  }
  if (/cool lime/.test(s)) return 'icecek-limonata';
  if (/konsantre|toz karisim|pure/.test(s)) return 'belirsiz';
  if (!meyveler(s).length && !/meyve|nektar|suyu|serin|vitamin/.test(s)) return /shot|kolajen|collagen|libido|defen[cs]e|perisi|vai vai|sebze/.test(s) ? 'belirsiz' : 'icecek-karisik';
  return meyveSuyu(s);
}
function cay(s) {
  if (/matcha/.test(s)) return 'matcha';
  if (/yesil (cay|kahve)|yesilcay/.test(s)) return 'icecek-yesil-cay';
  if (/beyaz cay/.test(s)) return 'beyaz-cay';
  if (/siyah cay|earl grey|english breakfast|black tea|tomurcuk|ceylon|rize|filiz/.test(s)) return 'icecek-cay';
  return null;
}
function kahve(s, tam, kategori, marka, birim) {
  if (/salep/.test(s)) return 'salep';
  const c = cay(s); if (c) return c;
  if (/papatya|ihlamur|bitki cay/.test(s)) return 'icecek-bitki-cayi';
  if (/sicak cikolata/.test(s)) return 'icecek-sicak-cikolata';
  if (kategori === 'kahve') return /karamel|vanilya|caramel/.test(s) ? 'icecek-kahve' : 'icecek-kahve';
  if (/soguk kahve|\bice\b|iced|frappuccino|xpress|chilled|sutlu icecek|gazli/.test(s)) return 'icecek-soguk-kahve';
  if (/3 ?u ?1|3 ?u ?bir|2 ?si ?1|2 ?si ?bir|latte|mocha|cappuccino|macchiato|creamy|toffee|sutlu|caramel|express pear/.test(s)) {
    return birim === 'hazir' ? 'icecek-soguk-kahve' : 'icecek-sutlu-kahve';
  }
  if (/classic|gold|kahve|aroma|coffee|blend|kavanoz/.test(s)) return 'icecek-kahve';
  return 'belirsiz';
}

// ---------- Süt ürünleri ve peynir ----------
const KIRMIZI_MEYVE = /cilek|orman mey|ahududu|frambuaz|bogurtlen|karadut|aronya|kirmizi mey|berry|\bnar\b/;
const MEYVELI = /cilek|orman|mey?ve|ahududu|frambuaz|bogurtlen|karadut|yaban mersin|seftali|kayisi|ananas|mango|incir|hurma|elma|muz|murver|\bnar\b|marvel|stitch|disney|toy story|danino|hupper|yocrush|topcuk|halka|gevrek|granola|bowl|hibiskus|cevizli|kinoa|tarcin|cesnili|cikolata|bisk/;
function sut(s) {
  if (/kahve|coffee/.test(s)) return 'icecek-soguk-kahve';
  if (/cikolata|kakao/.test(s)) return 'icecek-kakaolu-sut';
  if (/cilek|strawberry/.test(s)) return 'icecek-cilekli-sut';
  if (/muz/.test(s)) return 'icecek-muzlu-sut';
  if (/badem|yulaf|soya|hindistan|mandel/.test(s)) return 'icecek-bitkisel-sut';
  return 'icecek-sut';
}
function sutUrunu(s, tam, kategori) {
  if (/ayran/.test(s)) return 'icecek-ayran';
  if (/kefir/.test(s)) {
    if (!MEYVELI.test(s) && !/zerdecal|pancar|portakal|kereviz/.test(s)) return 'icecek-kefir';
    return KIRMIZI_MEYVE.test(s) && !/chia/.test(s) ? 'kefir-cilekli' : 'kefir-meyveli';
  }
  if (/chia/.test(s) && kategori === 'kefir-ayran') return 'kefir-meyveli';
  if (/milkshake/.test(s)) return /cilek/.test(s) ? 'icecek-cilekli-sut' : 'icecek-milkshake';
  if (/sut dilimi|cizgi/.test(s)) return 'sut-dilimi';
  if (/pro (plus)?$/.test(s.trim())) return 'belirsiz';
  if (/\bsut\b|\bsutu\b|milk/.test(s) && !/yogurt/.test(s)) return sut(s);
  if (/shot|icecek|icilebilir/.test(s)) return 'yogurt-icecek';
  if (/icecream|icecre/.test(s)) return 'dondurma-sade';
  if (/labne/.test(s)) return 'krem-peynir';
  if (/quark/.test(s)) return MEYVELI.test(s) ? 'yogurt-meyveli' : 'quark';
  if (MEYVELI.test(s)) return /cilek/.test(s) && !/muz|vanil|mango/.test(s) ? 'yogurt-cilekli' : 'yogurt-meyveli';
  if (/yogu?rt|yogurd|probiyo|skyr|babymix|cocuk/.test(s)) return 'yogurt';
  if (/fit protein|protein (sade|vanil|pro)/.test(s)) return /kahve/.test(s) ? 'icecek-soguk-kahve' : 'icecek-sut';
  return kategori === 'yogurt' && !s.trim() ? 'yogurt' : 'belirsiz';
}
function puding(s) {
  if (/sutlac/.test(s)) return 'sutlac';
  if (/muhallebi/.test(s)) return 'muhallebi';
  if (/profiterol/.test(s)) return 'profiterol';
  if (/kazandibi/.test(s)) return 'kazandibi';
  if (/supangle/.test(s)) return 'puding-cikolatali';
  if (/puding/.test(s)) return /cikolata|kakao/.test(s) && !/hindistan/.test(s) ? 'puding-cikolatali' : 'puding-sade';
  if (/burger|dilimi|delice|pingui|snack|dolgulu|krema/.test(s)) return 'sut-dilimi';
  return 'belirsiz';
}
function peynir(s, tam) {
  if (/^ (philadelphia|kiri) /.test(tam) && !/cikolata|xl/.test(s)) return 'krem-peynir';
  if (/pesto|taze blok/.test(s)) return 'belirsiz';
  if (/^ (parmesanli hazir)|topi|lezzetli peynir top|misto|tabagi|dilimli peynir|peynir dilim|burger/.test(s) && !/tost|kasar|beyaz/.test(s)) return /burger|cheddar/.test(s) ? 'peynir-cheddar' : 'belirsiz';
  if (/surmix|milka|cikolata|rozbif|kuru fume/.test(s)) return 'belirsiz';
  if (/ucgen|eritme/.test(s)) return 'peynir-eritme';
  if (/krem peynir|labne|philadelphia|krem kahvalti/.test(s)) return /cheddar|parmesan|rokfor|pesto/.test(s) ? 'belirsiz' : 'krem-peynir';
  if (/\blor|ricotta/.test(s)) return 'peynir-lor';
  if (/tulum/.test(s)) return 'peynir-tulum';
  if (/mozzarella/.test(s)) return 'peynir-mozzarella';
  if (/cheddar/.test(s)) return 'peynir-cheddar';
  if (/parmesan|grana/.test(s)) return 'peynir-parmesan';
  if (/\bdil pey|cecil|orgu|\btel|burgu/.test(s)) return 'peynir-lif';
  if (/hellim/.test(s)) return 'peynir-hellim';
  if (/rokfor|mavi damar|blue|gorgonzola|camembert|brie|\bbus\b|champignon/.test(s)) return 'peynir-kuflu';
  if (/cerkez|manyas|mihalic|surmene|fume|isli|kolot|saganaki|sepet/.test(s)) return 'peynir-yoresel';
  if (/kasar|tost|gouda|edam|gravyer|maasdam|kaskaval/.test(s)) return 'peynir-kasar';
  if (/beyaz|ezine|edirne|inek|keci|koyun|suzme|taze blok|taze peynir|dilimli/.test(s)) return 'peynir-beyaz';
  return 'belirsiz';
}
function sarkuteri(s) {
  if (/kavurma/.test(s)) return 'kavurma';
  if (/sosis/.test(s)) return 'sosis';
  if (/sucu[kg]|kangal/.test(s)) return 'sucuk';
  if (/pastirma|cemeni siyrilmis/.test(s)) return 'pastirma';
  if (/salam/.test(s)) return /macar|italyan|balkan/.test(s) ? 'salam' : 'salam-dilim';
  if (/jambon|mortedella|(hindi|pilic|tavuk).*fum|fume (hindi|pilic|tavuk)/.test(s)) return 'jambon';
  if (/fume|kuru et|rozbif|roast ?beef|\bdil\b|kaburga/.test(s)) return 'fume-et';
  return 'belirsiz';
}

// ---------- Kahvaltılık ----------
function ezme(s, tam) {
  const kakao = /kakao|cikolata|nutella|sarelle|cokokrem|nutzilla|nuga|chokella|krem cikolata|findux/.test(tam);
  if (/antep fisti/.test(s) && !kakao) return 'ezme-antep';
  if (/beyaz badem|kabak cekird|ballı badem|balli badem/.test(s)) return 'belirsiz';
  if (/grissini/.test(s)) return 'belirsiz';
  if (/kakao|nutella|sarelle|cokokrem|nutzilla|findux/.test(tam) && !/antep|tahin/.test(s)) return 'findik-kremasi';
  if (/krema|spread|cikolata/.test(s) && !/yer fistig|fistik|badem|kaju|karameliz|biscoff|protein/.test(s)) return /findik|cikolata/.test(s) ? 'findik-kremasi' : 'belirsiz';
  if (/(yer ?fistig\w*|fistik|badem|findik|kaju|kabak cekirdegi).*(ezme|krema|pure|butter)|peanut butter|haselnusspaste|hazelnut spread/.test(s)) return kakao ? 'findik-kremasi' : 'kuruyemis-ezmesi';
  return null;
}
function zeytin(s) {
  if (/ezme|salata|kanape/.test(s)) return 'zeytin-ezmesi';
  if (/yesil|cizik|kirma|domat|halhali|dolgulu|izgara|grill|kokteyl/.test(s) && !/siyah/.test(s)) return 'yesil-zeytin';
  return 'siyah-zeytin';
}
function recel(s) {
  if (/visne|bogurtlen|yaban mersin|karadut|aronya|orman|frenk/.test(s)) return 'recel-koyu';
  if (/cilek|frambuaz|ahududu|kizilcik|\bgul\b|dort meyve|kirmizi|\bnar\b/.test(s)) return 'recel-kirmizi';
  if (/kayisi|portakal|turunc|seftali|mango|limon|ayva|kamkat|turuncu/.test(s)) return 'recel-turuncu';
  return 'belirsiz';
}
function kahvaltilik(s, tam, marka) {
  if (/granola|musli|patlak/.test(s)) return tahil(s, tam);
  if (/helva/.test(s)) return /cekme|kurek|kopuk/.test(s) ? 'helva-cekme' : 'helva';
  if (/recel|marmelat|kirmizi meyve|dort meyve|orman meyveli|meyve reel/.test(s)) return recel(s);
  if (/zeytin(?!yag)|zeytn|olives?\b|siyah ze/.test(s) && !/margarin|kreman|surme/.test(s)) return zeytin(s);
  if (/margarin/.test(s) || /^terem/.test(marka)) return 'margarin';
  if (/tereyag|sade yag|surulebilir yag/.test(s) || /^ terem /.test(s)) return 'tereyagi';
  if (/kaymak|kaymag/.test(s)) return 'kaymak';
  if (/tatlisi|bademli?$/.test(s.trim()) && /kabak|incir|ceviz/.test(s)) return 'belirsiz';
  if (/tahin.*pekmez|pekmez.*tahin/.test(s)) return 'tahin-pekmez';
  if (/pekmez|keciboynuz|harnup|dut ozu/.test(s)) return /shot|cocuk/.test(s) ? 'belirsiz' : 'pekmez';
  if (/tahin/.test(s)) return 'tahin';
  if (/propolis|polen|ari sutu|ginseng|shot/.test(s)) return 'belirsiz';
  if (/\bbali?\b/.test(s) && !/ezme|badem|fistik/.test(s)) return 'bal';
  const z = ezme(s, tam); if (z) return z;
  if (/kahvaltilik.*sos|kahvaltilik aci/.test(s)) return 'kahvaltilik-sos';
  if (/^(marmarabirlik|gemlik)/.test(marka)) return 'siyah-zeytin';
  return 'belirsiz';
}

// ---------- Ekmek ve tahıl ----------
function tahil(s, tam = s) {
  if (/\bbar\b/.test(s)) return 'bar-tahil';
  if (/granola|musli|knusper/.test(s)) return 'granola';
  if (/yulaf ezme/.test(s)) return 'yulaf-ezmesi';
  if (/patlag|patlak/.test(s) && !/gevre/.test(s)) return /cikolata|kakao/.test(s) ? 'patlak-cikolatali' : / bugday/.test(s) ? 'belirsiz' : 'pirinc-patlagi';
  if (/kakao|cikolata|coco pops|cocopops|cokokare|choco|nesquik|chokella/.test(tam)) return 'gevrek-kakaolu';
  if (/halka|ring|cheerios|loop|cilekkare|cookie/.test(s)) return 'gevrek-renkli';
  if (/corn ?flakes|misir gevre|honey flakes|special k|pirinc gevre|bugday gevre|tahil ve pirinc/.test(s)) return 'misir-gevregi';
  return 'belirsiz';
}
function ekmek(s, tam, marka, kategori) {
  if (/granola|musli|gevregi|corn ?flakes|special k|coco pops|yulaf ezme|weet|patlag|patlak|cereal|rings|crunch gevrek|chokella|nestle|nesfit|tahil gevre|kahvaltilik gevrek/.test(s)) return tahil(s, tam);
  if (/grissini|\bgriss/.test(s)) return 'grissini';
  if (/galeta/.test(s)) return /lokma/.test(s) ? 'belirsiz' : 'galeta';
  if (/lavas|lavash|tortilla/.test(s)) return 'lavas';
  if (/bazlama/.test(s)) return 'bazlama';
  if (/gevrek ekmek|crispbread|cavdar gevrek/.test(s)) return 'gevrek-ekmek';
  if (/kizarmis|kitir|bruschett|etimek/.test(s)) return 'ekmek-kizarmis';
  if (/hamburger/.test(s)) return 'ekmek-hamburger';
  if (/sandvic|sandwich|kanepe|baget/.test(s) && !/dolgulu/.test(s)) return 'ekmek-sandvic';
  if (/ayvalik tost/.test(s)) return 'belirsiz';
  if (/ekmek|ekmegi|\bpan\b|tam bugday|tahilli|cavdarli|multigrano|siyez/.test(s)) {
    if (/cicibebe|uzumlu|susamli ekmek|domates/.test(s)) return 'belirsiz';
    if (/cavda?r/.test(s)) return 'ekmek-cavdar';
    if (/tam bugday|kepek|tahilli|siyez|esmer|protein|lifli|tohum|multigrano|tahil ekme/.test(s)) return 'ekmek-tam-bugday';
    if (/koy|eksi may|\btava\b|ev ekmegi|tandir/.test(s)) return 'ekmek-koy';
    return 'ekmek-beyaz';
  }
  return tahil(s, tam);
}

// ---------- Cips, kraker, bisküvi ----------
const CIPS_MARKA = { lays: 'cips', 'lay s': 'cips', ruffles: 'cips', pringles: 'cips', cipso: 'cips', 'long chips': 'cips', cheetos: 'misir-cerezi', cerezza: 'misir-cerezi', doritos: 'cips-misir', 'a la turca': 'cips-misir' };
function cips(s, tam, marka) {
  if (/cizi|cracker/.test(tam)) return 'kraker';
  if (/erdnuss/.test(s)) return 'kuruyemis-soslu';
  if (/bicak|dip sos|salsa dip/.test(s)) return 'belirsiz';
  if (/nohut|mercimek|baklagil|bezelye cips|noutos/.test(s) && !/kraker/.test(s)) return 'cips-baklagil';
  if (/tarhana/.test(s)) return 'cips-tarhana';
  if (/patlayan misir|patlatmal|patlamalik/.test(s)) return 'misir-patlatmalik';
  if (/cikolata/.test(s)) return /patlag/.test(s) ? 'patlak-cikolatali' : 'belirsiz';
  if (/popcorn/.test(s) && !/kakao/.test(s)) return 'patlamis-misir';
  if (/patlak|patlag|\bgong\b|popnays/.test(tam) && !/yerfistig|yer fistig/.test(s)) return /kakao/.test(s) ? 'patlak-cikolatali' : 'pirinc-patlagi';
  if (/misir cips|nacho|\btaco\b|tortilla|hot corn|turca|critos nacho/.test(tam)) return /cerez/.test(s) && !/cips/.test(s) ? 'misir-cerezi' : 'cips-misir';
  if (/misir\w* cerez|cerezi|cerez\b|hitos|puff biftek|sut misir/.test(s) && !/patates/.test(s)) return 'misir-cerezi';
  if (/kraker/.test(s)) return 'kraker';
  if (/bugday cips|tahil cips|kinoa cips|protein cips|vegan peynir|sebzeli cips|sea salt organik|vegee|proteinli?/.test(s) && !/patates/.test(s)) return 'cips-tahil';
  if (/patates|potato|tirtikli|originals/.test(s)) return 'cips';
  for (const [m, t] of Object.entries(CIPS_MARKA)) if (marka.startsWith(m)) return t;
  if (/patos/.test(marka)) return 'cips-misir';
  if (/pomstick|cips\b/.test(s)) return 'cips';
  return 'belirsiz';
}
function kraker(s, tam, marka) {
  if (/cubuk/.test(s)) return 'cubuk-kraker';
  if (/grissini/.test(s)) return 'grissini';
  if (/galeta/.test(s)) return /lokma/.test(s) ? 'belirsiz' : 'galeta';
  if (/cips|cerez|patlag/.test(s) && !/kraker/.test(s)) return cips(s, tam, marka);
  if (/patates/.test(s) && !/kraker/.test(s)) return 'patates-kizartmasi';
  if (/leblebi/.test(s)) return 'belirsiz';
  if (/gevrek ek/.test(s)) return 'gevrek-ekmek';
  if (/bruschette/.test(s)) return 'ekmek-kizarmis';
  if (/kurabiye/.test(s)) return 'belirsiz';
  return 'kraker';
}
function biskuvi(s, tam) {
  if (/kombo|biskrem|kurabiyem|tart |frambuaz elma/.test(tam)) return /biskrem/.test(tam) ? 'biskuvi-kremali' : 'belirsiz';
  if (/kurabi|cookie|biscotti|gingerbread/.test(s) && !/sandvic|kremali|mood|crumble/.test(s)) {
    if (/zencefil|gingerbread/.test(s)) return /cikolata/.test(s) ? 'biskuvi-cikolatali' : 'kurabiye-zencefilli';
    if (/yulaf/.test(s) && !/damla/.test(s)) return 'kurabiye-yulafli';
    if (/damla|parca|cookie|nib/.test(s) && !/kakaolu damla/.test(s)) return 'kurabiye-damla';
    if (/kakao|cikolata/.test(s)) return 'kurabiye-kakaolu';
    if (/un kurabiye|kahveli|hindistan|biscotti/.test(s)) return 'kurabiye-sade';
    return 'kurabiye';
  }
  if (/gofret|rulo/.test(s)) return 'gofret';
  if (/marshmallow|halley|cokomel|\bpuf\b/.test(tam)) return 'biskuvi-marsmelovlu';
  if (/kraker/.test(s)) return /cubuk/.test(s) ? 'cubuk-kraker' : 'kraker';
  if (/cips/.test(s)) return 'cips-tahil';
  if (/mayonez|burger\b|granola|borek|milfoy|\bkek|patlag|hanimeller |muffin/.test(s)) return /hanimeller/.test(s) ? 'kurabiye-sade' : 'belirsiz';
  if (/krem|sandvi|dolgu|biskrem|cokoprens|saklikoy|saklı|hoppo|negro|nero|tutku|probis|ikram|jole/.test(tam)) return 'biskuvi-kremali';
  if (/cikolat|chocolate|choco|biscolata|starz|albeni|benimo|\bcin\b/.test(tam)) return 'biskuvi-cikolatali';
  if (/kakaolu/.test(s)) return 'biskuvi-kakaolu';
  return 'biskuvi';
}

// ---------- Çikolata, gofret, bar, şekerleme ----------
const BAR_ADI = /snickers|\bmars\b|\bmetro\b|\bcanga\b|\bnuga|nougat|hobby|maximus|nutymax|cokomilk|yer fistikli karamel|karamelli yer fistik|albeni|twix/;
function cikolata(s, tam, marka, ic) {
  if (/proteinli kakaolu sut/.test(s)) return 'icecek-kakaolu-sut';
  if (/krem cikolata|cokokrem/.test(tam)) return 'findik-kremasi';
  if (/matcha|karameliz|cips|asetat|kahve sutlu|popcik|cacoa/.test(s)) return 'belirsiz';
  if (/kinder joy/.test(tam)) return 'cikolata-yumurta';
  if (/^merci/.test(marka)) return 'cikolata-dolgulu';
  if (/\bbar\b/.test(s) && /protein|granola|tahil|meyve|kuruyemis|yulaf/.test(s)) return bar(s, tam);
  if (/draje|bonibon|m m s|smarties|mini eggs|cakiltasi|pops\b|toplu/.test(tam) && !/lokum/.test(s)) return 'draje';
  if (/gofret|kitkat|kit kat|wafer|goflet|bueno|\bdido\b|\btoffifee|laviva|cokonat|gofret|karam gurme|crispy wafer/.test(tam) && !/findik ruyasi/.test(s)) return 'gofret';
  if (/rocher|lindor|raffaello|golden stars|t28|t24|truffle|bonbon|pralin|spesiyal/.test(tam)) return 'cikolata-dolgulu';
  if (/coco ?star|cocostar|bounty|hindistan cevizli bar|hindistan cevizli cikolata bar/.test(tam)) return 'bar-hindistan';
  if (/dubai|kadayif/.test(s)) return 'cikolata-kadayifli';
  if (/yas pasta|\bkek\b|kaplamali biskuvi|proteinli|kahve dolgulu|sekerleme|kendi cikolatani|spoons|churros|cinnamon|smores|cluster/.test(s)) return 'belirsiz';
  if (BAR_ADI.test(tam) && !/mozaik|beyaz/.test(s)) return 'cikolata-bar';
  if (/kaplamali (karamel|bar)|karamela ve nuga/.test(s)) return 'cikolata-bar';
  if (/patlag/.test(s)) return 'patlak-cikolatali';
  const beyaz = /beyaz cikolata|white chocolate/.test(s), bitter = /bitter|dark|dunkel|100 cocoa|%?(5[4-9]|[6-9]\d)( kakao)|kuvertur/.test(s), sutlu = /sutlu|milk|cu lapte/.test(s);
  if (beyaz && !sutlu && !bitter) return 'cikolata-beyaz';
  if (/siyah beyaz|cift renkli|assort/.test(s)) return 'belirsiz';
  if (bitter && !(sutlu && !/bitter sutlu|kahve/.test(s))) return 'cikolata-bitter';
  if (/yumurta|surprise|surpriz/.test(s)) return 'cikolata-yumurta';
  if (/findik/.test(s) && !/dolgu|krema|ezme|kadayif|ruyasi/.test(s) && /cikolata|sutlu|tablet|bar|tane|1968|gold/.test(tam)) return 'cikolata-findikli';
  if (/biskuvi/.test(s) && !/cikolata/.test(s)) return 'belirsiz';
  if (sutlu || /cikolata|chocolate|cacao|cacoa|toblerone|napoliten|milkinis|tablet|kinder|damak|\bkare\b|karamel/.test(tam)) return 'cikolata-sutlu';
  // Adı türünü söylemeyen ürün: içindekiler listesi "sütlü çikolata" ile başlıyorsa sütlü çikolata
  if (/^(sutlu|bol sutlu) cikolata|^cikolata/.test(duz(ic).trim())) return 'cikolata-sutlu';
  return 'belirsiz';
}
function bar(s, tam) {
  if (/patlag/.test(s)) return 'patlak-cikolatali';
  if (/topu|topla?ri?|toplar|truffle|\bhurma \b/.test(s)) return 'meyve-topu';
  if (/meyve ?bar|meyveli bar|hurma bar|hurmali bar|meyve bari|kup bar|elmali hurma|karpuzlu hurma|seftalili hurma|yer fistikli hurma|fruit bar|kolajenli.*meyve/.test(s)) return /kuruyemis/.test(s) ? 'bar-tahil' : 'bar-meyve';
  if (/(cikolata|karamel).*(yer ?fistig|peanut|fistik)|(yer ?fistig|yer ?fistik|peanut|fistik)\w*.*(cikolata|karamel)/.test(s) && !/granola|tahil|yulaf|kuruyemis/.test(s)) return 'cikolata-bar';
  if (/krokan|susamli/.test(s)) return 'belirsiz';
  if (/protein|whey|vegan hi/.test(s)) return 'bar-protein';
  if (/granola|tahil|yulaf|kuruyemis|tohum|krokan|susamli|fistikli|findikli|bademli|lif|\bbar\b|nesfit|onlife/.test(s)) return 'bar-tahil';
  return 'belirsiz';
}
function sekerleme(s, tam, marka, ic) {
  if (/sultan|lokumcuk/.test(s)) return 'belirsiz';
  if (/^ mars $/.test(tam)) return 'cikolata-bar';
  if (/albeni/.test(tam) && !/beyaz/.test(s)) return 'cikolata-bar';
  if (/lokum\b|loukoum/.test(s) && !/draje/.test(s)) return /antep|a fistik|fistikli/.test(s) && !/kakao|sultan/.test(s) ? 'lokum-fistikli' : /kakao/.test(s) ? 'belirsiz' : 'lokum';
  if (/pismaniye/.test(s)) return 'pismaniye';
  if (/pestil|cezerye/.test(s)) return 'pestil';
  if (/helva/.test(s)) return /cekme/.test(s) ? 'helva-cekme' : 'helva';
  if (/marshmallow|marshmellow|chamallow/.test(s)) return 'marsmelov';
  if (/lol+ipop/.test(s)) return 'lolipop';
  if (/^haribo/.test(marka) && !/keyif paketi/.test(s)) return 'jelibon';
  if (/yumusak|jel+y|jelibon|jole|ayicik|goldbear|worms|solucan|teeth|metre|serit|starmix|sour|berries|tropifru|eglenjeli|happy cola|happy kola|\bcola\b|miami|kola aromali|phantasia|fruitopia|cubes|gummy|rengarenk|yupo|super mix|toffee mix/.test(tam)) return 'jelibon';
  if (/browni/.test(s)) return 'brownie';
  if (/gofret|goflet|kit kat|cokonat|toffifee/.test(tam)) return 'gofret';
  if (/kumbara|petbox|oyuncak|kitty|barbie|cerez|keyif paketi|nuts|futbol|capybara|asetat/.test(s)) return 'belirsiz';
  if (/\bbar\b/.test(s)) return /meyve bar/.test(s) ? 'bar-meyve' : /cikolata/.test(s) ? 'cikolata-bar' : /susam/.test(s) ? 'belirsiz' : 'bar-tahil';
  if (/cikolata|kinder|dolgulu cik/.test(s)) return cikolata(s, tam, marka, ic);
  if (/seker|bonbon|akide|mentol|karamel|draje|ballı|bal limon|extra|bonibon/.test(s)) return /draje/.test(s) ? 'draje' : 'sert-seker';
  return 'belirsiz';
}

// ---------- Kek, tatlı, dondurma ----------
function kek(s, tam) {
  if (/yas pasta|dilim pasta|sosbom|pastaban|ekler|tart|turta|milfoy|borek|kibris|islak|sut dilimi|sut burger|coregi|marshmallow|corek/.test(s)) return /sut (dilimi|burger)/.test(s) ? 'sut-dilimi' : 'belirsiz';
  if (/baklav/.test(s)) return 'baklava';
  if (/cheesecake/.test(s)) return /limon/.test(s) ? 'cheesecake-limonlu' : 'belirsiz';
  if (/tiramisu/.test(s) && !/waffle/.test(s)) return 'tiramisu';
  if (/waffle/.test(s)) return /caramel|protein|dolgulu/.test(s) ? 'belirsiz' : 'waffle';
  if (/pankek/.test(s)) return 'pankek';
  if (/donut/.test(s)) return 'donut';
  if (/kruvasan/.test(s)) return 'kruvasan';
  if (/rulo|swissroll/.test(s)) return 'kek-rulo';
  if (/browni/.test(s)) return /findik|fistik/.test(s) ? 'brownie-kuruyemisli' : 'brownie';
  if (/mozaik|mermer/.test(s)) return 'kek-mozaik';
  if (/krema|dolgulu|kaplama|jole|sufle|mousse|luppo|cremo|yogurtlu|magma|konfeti|olala|o lala/.test(tam)) return 'kek-kremali';
  if (/meyveli|uzum|limon|portakal|cilek|muz|visne|frambuaz|orman|havuc|fruits|seftali|madlen|zencefil|hindistan/.test(s)) return 'kek-meyveli';
  if (/cikolata|kakao|karaorman|chocolat/.test(s)) return 'kek-kakaolu';
  if (/\bsade\b/.test(s)) return 'kek-sade';
  return 'belirsiz';
}
function dondurma(s, tam, marka) {
  if (/puding|sutlac/.test(s)) return puding(s);
  if (/supangle/.test(s)) return 'puding-cikolatali';
  if (/helva/.test(s) && !/kagit/.test(s)) return 'helva';
  if (/loukoum/.test(s)) return 'lokum';
  if (/kefir/.test(s)) return 'kefir-meyveli';
  if (/kulahi|kagit helva|pasta|tatlisi cup|milfoy|muz dilim/.test(s)) return 'belirsiz';
  if (/kornet|cornet|kulah(?!i)|choconetto|boom/.test(tam)) return 'dondurma-kulah';
  if (/stick|magnum|nogger|frigo|\bmini\b|mars|\bbar\b|sandwich|sandvic|petite|roko|crack|kaplama|kapli|parmak|twister|granstecco|mitico|woopie|volcano|milka|oreo|classic (balbadem|vis)|bravo|ulker/.test(tam)) return 'dondurma-cubuk';
  const f = [/cikolat|kakao|cioccolato|bitter/.test(s) && !/beyaz/.test(s), /fistik|fistig|pistac/.test(s), /cilek|visne|mango|karadut|limon|meyve|orman|sorbe|frambuaz|ahududu|seftali|narenciye|passion|kavun/.test(s), /karamel|badem|ceviz|cookie|kahve|cold brew|nane|tahin|hindistan|matcha|baklava|kadayif|beyaz cik/.test(s), /vanil|sade|kaymak|maras|klasik/.test(s)];
  if (f[2]) return /cilek|visne|karadut|orman|frambuaz|ahududu|meyve/.test(s) && !/mango|limon|vanil|kakao|sorbe/.test(s) ? 'dondurma-orman' : 'dondurma-meyveli';
  if (f[3]) return 'dondurma-diger';
  if (f[0] && f[1]) return 'dondurma-diger';
  if (f[0]) return f[4] ? 'dondurma-diger' : 'dondurma-cikolatali';
  if (f[1]) return 'dondurma-fistikli';
  if (f[4] || /dondurma|dovme/.test(s)) return 'dondurma-sade';
  return 'belirsiz';
}

// ---------- Kuruyemiş, kuru meyve ----------
function kuruyemis(s, tam) {
  if (/lifalif/.test(tam) && !/ezme/.test(s)) return 'bar-tahil';
  if (/kiyilmis/.test(s)) return 'belirsiz';
  if (/\bbar\b|granola/.test(s)) return bar(s, tam);
  if (/draje/.test(s)) return 'draje';
  if (/ezme|krema|butter|spread/.test(s)) return ezme(s, tam) || 'belirsiz';
  if (/freeze|dondurularak|infuze|pure|cips\b.*meyve|meyve cips|atistirmalik muz|tropikal/.test(s)) return 'kuru-meyve';
  if (/karisik|\bmix|cocktail|kokteyl|karnaval|festival|favori|nr ?1|nr 1|asorti|pantry|boll bites|(hurma|yaban mersini|elma|ananas).*atistirmalik/.test(s) && !/meyve mix|meyve karisik|soslu|tropik/.test(s)) return 'karisik-kuruyemis';
  if (/soslu|susamli|kapli|kaplama|crunch|crispy|wasabi|barbeku|bbq|cips|tofi|ballı|balli|sriracha|fistixx|fistalora sos/.test(s)) return 'kuruyemis-soslu';
  if (/cennet hurma/.test(s)) return 'kuru-meyve';
  if (/hurma|dattes/.test(s)) return 'hurma';
  if (/incir|figs/.test(s)) return 'kuru-incir';
  if (/kayisi|gun ?kurusu|apricot/.test(s)) return /\bsari\b/.test(s) ? 'belirsiz' : 'kuru-kayisi';
  if (/uzum|antep karasi/.test(s)) return 'kuru-uzum';
  if (/\berik/.test(s)) return 'kuru-erik';
  if (/\bdut\b/.test(s)) return 'kuru-dut';
  if (/cranberry|turna|visne|cilek|mango|muz|meyve|kavun|lime|berry|melon/.test(s)) return 'kuru-meyve';
  if (/kaju|cajou|makadem|makadam/.test(s)) return 'kaju';
  if (/kabak cekird/.test(s)) return 'kabak-cekirdegi';
  if (/ay ?cekird/.test(s)) return 'ay-cekirdegi';
  if (/leblebi/.test(s)) return /beyaz|seker|acili|crunch/.test(s) ? 'belirsiz' : 'leblebi';
  if (/ceviz/.test(s)) return 'ceviz';
  if (/antep fis|siirt|antep fistig|antep fisti/.test(s)) return /\bic\b/.test(s) ? 'antep-ici' : 'antep-fistigi';
  if (/badem|almond/.test(s)) return /\bak\b|soyulmus|kabuklu/.test(s) ? 'badem-ozel' : 'badem';
  if (/yer ?fis|peanut|file fistik|kabuklu fistik/.test(s)) return /kabuklu/.test(s) ? 'yer-fistigi-kabuklu' : 'yer-fistigi';
  if (/findi|hazelnut/.test(s)) return 'findik';
  if (/yemis|cerez/.test(s)) return 'karisik-kuruyemis';
  return 'belirsiz';
}

// ---------- Temel gıda, konserve, hazır yemek ----------
function temelGida(s, tam, marka) {
  if (/granola|ballı bademli|balli bademli|kuru meyveli/.test(s)) return 'granola';
  if (/noodle/.test(s)) return 'noodle';
  if (/cabuk|mac cheese|mac and|bardak/.test(s)) return 'makarna-hazir';
  if (/ravioli|tortellini|gnocchi\b/.test(s)) return 'makarna-taze';
  if (/vegan manti/.test(s)) return 'manti';
  if (/patla(yan|tmal|mal)/.test(s)) return 'misir-patlatmalik';
  if (/pilaki/.test(s)) return 'barbunya';
  if (/sehriye|risoni/.test(s) && !/bulgur/.test(s)) return 'sehriye';
  if (/eriste/.test(s)) return 'eriste';
  if (/bulgur/.test(s)) return 'bulgur';
  if (/kirmizi mercimek|futbol/.test(s)) return /kinoa/.test(s) ? 'belirsiz' : 'mercimek-kirmizi';
  if (/mercimek|mercimeg/.test(s)) return 'mercimek-yesil';
  if (/\bmas\b/.test(s)) return 'mas-fasulyesi';
  if (/nohut/.test(s)) return 'nohut';
  if (/bezelye/.test(s)) return 'bezelye';
  if (/fasulye|bohnen|barbunya|borulce|bakla\b/.test(s) && !/makarna/.test(s)) return 'fasulye-kuru';
  if (/tane misir/.test(s)) return 'misir-konserve';
  if (/yer fistig/.test(s)) return 'yer-fistigi';
  if (/kinoa/.test(s)) return 'kinoa';
  if (/chia|keten|karabugday|greck|amarant|asurelik|bugday (?!burgu|kalem|spag|penne)/.test(s) && !/makarna|spag|penne|fusil|burgu/.test(s)) return /chia/.test(s) ? 'chia' : /keten/.test(s) ? 'keten' : /karabugday|greck/.test(s) ? 'karabugday' : 'tohum';
  if (/pirin[cç]|\brice\b|gonen baldo/.test(s) && !/elbow|fusil|makarna/.test(s)) return /siyah/.test(s) ? 'belirsiz' : 'pirinc';
  if (/linguine|tagliatelle|pappardelle|yassi|mafald/.test(s)) return 'makarna-yassi';
  if (/spag|ince uzun|uzun ince|capelli/.test(s)) return 'spagetti';
  if (/lasagne|lazanya/.test(s)) return 'makarna-lazanya';
  if (/makarna|penne|fus+il|burgu|rigat|farfalle|fiyonk|kelebek|yuksuk|kalem|caser|castell|elbow|dirsek|tortiglioni|rotini|kesme|sebzeli uzay|sevimli rakam|gemisi/.test(s)) return 'makarna-kesme';
  return 'belirsiz';
}
function konserve(s, tam, marka) {
  if (/zeytin(?!yag)|olives?\b/.test(s) && !/ton|kekikli sur/.test(s)) return zeytin(s);
  if (/tursu|kornison|kimchi|jalapeno/.test(s) && !/\bton/.test(s)) return /biber|lahana|pancar|sogan|sarimsak|cagla|kimchi|jalapeno|samandag|biberiye/.test(s) ? 'tursu-diger' : 'tursu';
  if (/salca|paste/.test(s)) return /domates|tomato/.test(s) ? 'salca-domates' : 'salca-biber';
  if (/kurutulmus|menemen|manemen/.test(s)) return 'belirsiz';
  if (/\bton\b|tuna|tonla/.test(s)) return /fume|bowl|fasulye|tahilli|kinoa|kinoali|surulebilir/.test(s) ? 'belirsiz' : 'ton-baligi';
  if (/domates/.test(s) && /pure|rende/.test(s)) return 'domates-sosu';
  if (/domates/.test(s)) return 'domates-konserve';
  if (/nohut/.test(s)) return 'nohut';
  if (/\bmas\b/.test(s)) return 'mas-fasulyesi';
  if (/bezelye/.test(s)) return 'bezelye';
  if (/fasulye|barbunya|borulce/.test(s) && !/filizi|deniz/.test(s)) return 'fasulye-kuru';
  if (/kocan/.test(s)) return 'misir-kocan';
  if (/misir/.test(s)) return 'misir-konserve';
  if (/mantar/.test(s)) return 'mantar';
  if (/asma yapra/.test(s)) return 'asma-yapragi';
  if (/hindi|sardalya|somon|midye/.test(s)) return 'konserve-et-balik';
  if (/garnitur/.test(s)) return 'konserve-garnitur';
  if (/kuskonmaz|enginar|garnitur|kozlen|filiz|borulce|patlican|suda kay/.test(s)) return 'konserve-sebze';
  return 'belirsiz';
}
function hazirYemek(s, tam) {
  if (/noodle|ramen/.test(s) && !/corba/.test(s)) return 'noodle';
  if (/sushi|onigiri|\broll\b|\bmix\b/.test(s)) return /onigiri|mix/.test(s) ? 'belirsiz' : 'sushi';
  if (/corba|tarhana/.test(s)) {
    if (/mercimek|ezogelin/.test(s)) return 'corba-mercimek';
    if (/mantar/.test(s)) return 'corba-mantar';
    if (/domates/.test(s) && !/sehriye/.test(s)) return 'corba-domates';
    if (/domates/.test(s)) return 'corba-diger';
    if (/(tavuk suyu|sehriyeli tavuk|tavuk corbasi)/.test(s) && !/krema/.test(s)) return 'corba-tavuk';
    if (/yayla/.test(s)) return 'corba-yayla';
    return 'corba-diger';
  }
  if (/kemik su/.test(s)) return 'corba-diger';
  if (/sandvic|burger|wrap|durum|bagel|shawarma|katsu|jambon cheddar|fume/.test(s) && !/pizza/.test(s)) return 'sandvic-hazir';
  if (/pizza/.test(s)) return /napoli/.test(s) ? 'pizza-margarita' : 'pizza-karisik';
  if (/manti/.test(s)) return 'manti';
  if (/ig ?kofte/.test(s) || /cigkofte/.test(s)) return 'cig-kofte';
  if (/ic?li kofte/.test(s) || /icli kofte/.test(s)) return 'icli-kofte';
  if (/humus/.test(s)) return /falafe/.test(s) ? 'belirsiz' : 'humus';
  if (/haydari/.test(s)) return 'haydari';
  if (/yaprak sarma|dolmas\b/.test(s)) return 'yaprak-sarma';
  if (/imam bayil/.test(s)) return 'imam-bayildi';
  if (/hunkar/.test(s)) return 'hunkar-begendi';
  if (/barbunya/.test(s)) return 'barbunya';
  if (/meksika fas/.test(s)) return 'belirsiz';
  if (/kuru fasulye|fas\w+ pilaki|zeytinyagli fasulye/.test(s)) return /zeytinyagli/.test(s) ? 'belirsiz' : 'kuru-fasulye';
  if (/etli nohut\b/.test(s)) return 'nohut-yemegi';
  if (/makarna|penne|linguine|lazanya|mac n|mac cheese|mac and/.test(s)) return /arabiata/.test(s) ? 'makarna-domatesli' : 'makarna-hazir';
  if (/tavuk|dana|kofte.*(pilav|fusil)|karides|deniz urun/.test(s) && /pilav|fusil|&|bulgur|sebze|paella/.test(s)) return 'belirsiz';
  if (/bulgur pilav|nohutlu bulgur/.test(s)) return 'bulgur-pilavi';
  if (/pirinc pilav|nohutlu pilav|garniturlu pilav/.test(s)) return /garnitur|nohut/.test(s) ? 'pirinc-pilavi' : 'pirinc-pilavi';
  if (/nugget|tenders/.test(s)) return 'nugget';
  if (/menemen/.test(s)) return 'menemen';
  if (/borek/.test(s)) return /ispanak/.test(s) ? 'borek' : 'belirsiz';
  if (/salam/.test(s)) return 'sandvic-hazir';
  return 'belirsiz';
}
function protein(s, tam) {
  if (/\bsos\b/.test(s)) return 'belirsiz';
  if (/\bbar\b/.test(s)) return bar(s, tam);
  if (/cips/.test(s)) return 'cips-tahil';
  if (/bisk/.test(s) && !/whey|powder/.test(s)) return 'biskuvi';
  if (/waffle|puding/.test(s)) return /puding/.test(s) ? 'puding-sade' : 'belirsiz';
  if (/\bsut\b|milk|kakaolu/.test(s) && !/whey|tozu|powder/.test(s)) return sut(s);
  if (/icecegi|shake/.test(s)) return 'belirsiz';
  if (/whey|protein|powder|tozu|spor gida/.test(s)) return 'protein-tozu';
  return 'belirsiz';
}

const BOLUM = {
  'gazli-icecek': icecek, 'meyveli-icecek': icecek, 'enerji-icecegi': icecek, 'diger-icecek': icecek,
  cay: (s) => cay(s) || 'icecek-cay', 'bitki-cayi': (s) => cay(s) || 'icecek-bitki-cayi', 'hazir-kahve': kahve, kahve,
  yogurt: sutUrunu, 'kefir-ayran': sutUrunu, 'sut-urunu': sutUrunu, quark: sutUrunu, puding, 'labne-lor': peynir, peynir, sarkuteri, kahvaltilik: (s, t, k, m) => kahvaltilik(s, t, m),
  'ekmek-tahil': (s, t, k, m) => ekmek(s, t, m), tahil, cips: (s, t, k, m) => cips(s, t, m), kraker: (s, t, k, m) => kraker(s, t, m), 'diger-atistirmalik': (s, t, k, m) => kraker(s, t, m),
  biskuvi, gofret: (s, t, k, m, b, ic) => (/patlag/.test(s) ? 'patlak-cikolatali' : /damak gece|bol sutlu cikolata$/.test(s.trim()) ? cikolata(s, t, m, ic) : 'gofret'),
  cikolata: (s, t, k, m, b, ic) => cikolata(s, t, m, ic), bar, sekerleme: (s, t, k, m, b, ic) => sekerleme(s, t, m, ic), sakiz: () => 'sakiz',
  kek, dondurma: (s, t, k, m) => dondurma(s, t, m), kuruyemis, 'kuru-meyve': kuruyemis, 'temel-gida': temelGida, konserve, 'salca-tursu': konserve, 'hazir-yemek': hazirYemek, protein,
};
// Rafı şaşmış ürün: adı türünü açıkça söylüyorsa bölümden önce gelir ("... patates cipsi" yoğurt rafında)
const ONCE = [[/nohut cipsi|patates cipsi|misir cipsi|patetes cipsi/, 'cips'], [/sutlu tatli|tatlisi \d/, 'puding'], [/kakaolu gevrek/, 'tahil'], [/^ simit /, 'hazir-yemek'], [/burgu makarna/, 'temel-gida'],
  [/soguk cay/, 'meyveli-icecek'], [/pismaniye/, 'sekerleme'], [/cekirdek kahve|filtre kahve/, 'kahve'], [/dondurma/, 'dondurma']];
// Uygulama kategorisinden bölümü olan eski kayıtlarda ad daha çok şey söyler
const ESKI = [[/gofret|biskuvi|laviva|dido/, null], [/cips|nacho|popcorn|\bshots\b|cerezi/, 'cips'], [/biskuvi|halley|saklikoy|biscolata|\bpuf\b|probis/, 'biskuvi'], [/ayicik|goldbear|chamallow|yupo|sert seker|yumusak seker|lolipop|super mix|popping|toffee mix/, 'sekerleme'],
  [/\bkek\b|browni/, 'kek'], [/leblebi/, 'kuruyemis'], [/granola bar|protein bar|cilekli ve kakaolu/, 'bar'], [/cokokrem/, 'kahvaltilik'], [/ayran|kefir|yogurt|\bsut\b/, 'yogurt'], [/helva/, 'kahvaltilik'],
  [/puding|supangle/, 'puding'], [/granola|musli|yulaf ezme|gevre|flakes|cocopops/, 'tahil'], [/tortilla/, 'cips']];

// u: { ad, marka, kat, kategori, icindekiler, birim, paketG } → tür kimliği (tools/veri/urun-tur.json turler)
export function turBul(u) {
  const tam = duz(u.ad), marka = duz(u.marka).trim(), s = markasiz(u.ad, u.marka);
  let bolum = u.kategori;
  if (!bolum) {
    bolum = KAT_BOLUM[u.kat] || 'cikolata';
    if (/gofret|laviva|dido|wafer/.test(tam)) return 'gofret';
    for (const [re, b] of ESKI) if (b && re.test(tam)) { bolum = b; break; }
  }
  if (/patito/.test(tam) && bolum === 'yogurt') return 'cips';
  for (const [re, b] of ONCE) if (re.test(s) && bolum !== b && !(b === 'dondurma' && /cikolata|kek/.test(bolum))) { bolum = b; break; }
  // Hazır içilen kahve: yalnız hacmi 150-1100 ml olan şişe ve kutu (toz kahve kayıtlarında birim güvenilmez)
  const birim = u.paketG >= 180 && u.paketG <= 1100 && u.birim === 'ml' ? 'hazir' : '';
  const f = BOLUM[bolum];
  return (f && f(s, tam, bolum, marka, birim, u.icindekiler)) || 'belirsiz';
}

// Tür → uygulamadaki görsel (img/urun/tur/<görsel>.webp uzantısız adı) ya da null (ambalaj kartı)
export function turGorseli(sozluk, tur) {
  const t = sozluk.turler[tur];
  if (!t) throw new Error(`tür sözlükte yok: ${tur}`);
  return t.gorsel && sozluk.gorseller[t.gorsel] ? t.gorsel : null;
}
