// Öğüt cevabındaki yiyecekleri resimli kutuya döker: "Et ve salatayı ye, pilavı yarıda bırak, ekmeğe dokunma" → Ye / Azalt / Geç.
// Kutu yeni bir şey söylemez: yiyecekler de, hangi sıraya girdikleri de ekrandaki cevabın kendi cümlesinden okunur; bu yüzden
// soru nasıl sorulursa sorulsun, cevap bankası değişse de kutu cevapla çelişmez. DOM yok; çizim js/mebraKutu.js, seçim js/mebraKutuSec.js.
import { sadelestirZ } from './mebraZeka.js';

// [cevaptaki sözün kökü, foods.js kaydı, kısa ad]. Uzun söz önce. Yalnız kendi görseli olan kayıtlar.
const S = [
  ['tavuk suyu|tavuk corba', 'tavuk-suyu-corba', 'Tavuk çorbası'], ['mercimek corba', 'mercimek-corbasi', 'Mercimek çorbası'], ['tarhana', 'tarhana', 'Tarhana'], ['yayla corba', 'yayla-corbasi', 'Yayla çorbası'], ['sebze corba', 'sebze-corbasi', 'Sebze çorbası'], ['domates corba', 'domates-corbasi', 'Domates çorbası'], ['corba', 'mercimek-corbasi', 'Çorba'],
  ['mercimek kofte', 'mercimek-koftesi', 'Mercimek köftesi'], ['cig ?kofte', 'cig-kofte', 'Çiğ köfte'], ['icli kofte', 'icli-kofte', 'İçli köfte'], ['kofte ekmek', 'kofte-ekmek', 'Köfte ekmek'], ['kofte', 'izgara-kofte', 'Köfte'],
  ['tavuk (gogus|gogsu|gogsun)[a-z]*', 'tavuk-gogsu-izgara', 'Tavuk göğsü'], ['tavuk sis', 'tavuk-sis', 'Tavuk şiş'], ['tavuk doner|tavuklu doner', 'doner-tavuk', 'Tavuk döner'], ['et doner|doner (ye|al|soyle|porsiyon)|donerci', 'doner-et', 'Döner'], ['kanat', 'tavuk-kanat', 'Kanat'], ['nugget', 'tavuk-nugget', 'Nugget'], ['tavuk', 'tavuk-gogsu-izgara', 'Tavuk'], ['hindi (gogs|gogu)[a-z]*', 'hindi-gogsu', 'Hindi göğsü'],
  ['ton bali(k|g)[a-z]*|ton balik', 'ton-baligi-suda', 'Ton balığı'], ['balik ekmek', 'balik-ekmek', 'Balık ekmek'], ['somon', 'somon-izgara', 'Somon'], ['hamsi', 'hamsi-izgara', 'Hamsi'], ['bali(k|g)(?!esir)[a-z]*', 'levrek-izgara', 'Balık'],
  ['kirmizi et|yagsiz et|izgara et|etli yemek|et(i|e|in|le|ten)?(?= |$)', 'dana-biftek', 'Et', (on, e) => /^ ?et/.test(e) && /(idare|devam|terk|takip|tercih|kabul|fark|elde|not|sohbet|dikkat|hareket|ikram) $/.test(on)], ['sucuk', 'sucuk', 'Sucuk'], ['salam', 'salam', 'Salam'], ['sosis', 'sosis', 'Sosis'], ['pastirma', 'pastirma', 'Pastırma'], ['lahmacun', 'lahmacun', 'Lahmacun'], ['hamburger|burger', 'hamburger', 'Hamburger'], ['pizza', 'pizza-karisik', 'Pizza'], ['tost', 'tost-kasarli', 'Tost'], ['kumpir', 'kumpir', 'Kumpir'], ['tantuni', 'tantuni', 'Tantuni'],
  ['patates kizart[a-z]*|kizarmis patates|patates cips[a-z]*', 'patates-kizartmasi', 'Patates kızartması'], ['firin(da)? patates|haslanmis patates|haslama patates|patates', 'patates-haslanmis', 'Patates'],
  ['omlet', 'omlet-sade', 'Omlet'], ['menemen', 'menemen', 'Menemen'], ['yumurta', 'haslanmis-yumurta', 'Yumurta'],
  ['suzme yogu[a-z]*', 'suzme-yogurt-yagsiz', 'Süzme yoğurt'], ['meyveli yogu[a-z]*', 'meyveli-yogurt', 'Meyveli yoğurt'], ['yogu(rt|rd)', 'yogurt-light', 'Yoğurt'], ['ayran', 'ayran', 'Ayran'], ['kefir', 'kefir', 'Kefir'], ['cacik|cacig', 'cacik', 'Cacık'], ['sut(u|e|le|un)?(?= |$)', 'sut-yarim-yagli', 'Süt'],
  ['lor(u|a|lu|la)?(?= |$)|lor peynir[a-z]*', 'lor-yagsiz', 'Lor'], ['kasar', 'kasar-peyniri', 'Kaşar'], ['labne', 'labne', 'Labne'], ['peynir', 'beyaz-peynir', 'Peynir'], ['zeytinyag', 'zeytinyagi', 'Zeytinyağı'], ['tereyag', 'tereyagi', 'Tereyağı'], ['zeytin(?!yag)', 'yesil-zeytin', 'Zeytin'], ['mayonez', 'mayonez', 'Mayonez'], ['ketcap', 'ketcap', 'Ketçap'],
  ['kuru fasulye', 'kuru-fasulye', 'Kuru fasulye'], ['taze fasulye', 'zeytinyagli-taze-fasulye', 'Taze fasulye'], ['nohut', 'nohut-yemegi', 'Nohut'], ['mercimek|mercimeg', 'yesil-mercimek-yemegi', 'Mercimek'], ['humus', 'humus', 'Humus'], ['meze', 'haydari', 'Meze'], ['kisir(i|a|in|dan)?(?= |$)', 'kisir', 'Kısır'], ['sarma', 'zeytinyagli-sarma', 'Sarma'], ['dolma', 'biber-dolma', 'Dolma'], ['cig sebze|sebze cubu[a-z]*', 'sebze-cubuklari', 'Sebze çubukları'], ['sebze', 'firin-sebze', 'Sebze'], ['tursu', 'tursu', 'Turşu'],
  ['yogurtlu salata|salata(?!li[kg])', 'mevsim-salata-sossuz', 'Salata'], ['kozde biber|biber', 'kirmizi-biber', 'Biber'], ['domates', 'domates', 'Domates'], ['salatali[kg]', 'salatalik', 'Salatalık'], ['havuc', 'havuc', 'Havuç'], ['brokoli', 'brokoli', 'Brokoli'], ['ispanak|ispanag', 'ispanak-zeytinyagli', 'Ispanak'], ['kabak cekirde[a-z]*', 'kabak-cekirdegi', 'Kabak çekirdeği'], ['cekirde[kg]', 'ay-cekirdegi', 'Çekirdek'], ['kabak', 'zeytinyagli-kabak', 'Kabak'], ['mantar', 'mantar', 'Mantar'], ['marul', 'marul', 'Marul'], ['avokado', 'avokado', 'Avokado'],
  ['cavdar ekme[kg]', 'cavdar-ekmek', 'Çavdar ekmeği'], ['(tam bugday|tam tahil|tam tahilli|kepek|kepekli)( ekme[kg])', 'tam-bugday-ekmek', 'Tam buğday ekmek'], ['beyaz ekme[kg]', 'beyaz-ekmek', 'Beyaz ekmek'], ['ekme[kg]', 'tam-bugday-ekmek', 'Ekmek'], ['lavas', 'lavas', 'Lavaş'], ['bazlama', 'bazlama', 'Bazlama'], ['simit|simid', 'simit', 'Simit'], ['pogaca', 'pogaca-peynirli', 'Poğaça'], ['acma(yi|ya)?(?= |$)', 'acma', 'Açma'], ['bore[kg]', 'su-boregi', 'Börek'], ['gozleme', 'gozleme-peynirli', 'Gözleme'], ['pide', 'pide-kasarli', 'Pide'], ['bulgur', 'bulgur-pilavi', 'Bulgur'], ['pilav', 'pirinc-pilavi', 'Pilav'], ['makarna', 'makarna-sade', 'Makarna'], ['yulaf', 'yulaf-lapasi', 'Yulaf'], ['patlamis misir|misir patlag[a-z]*', 'patlamis-misir-sade', 'Patlamış mısır'], ['haslanmis misir|misir', 'misir-haslanmis', 'Mısır'],
  ['yas pasta|pasta(?!ne|rma)', 'yas-pasta', 'Pasta'], ['baklava', 'baklava', 'Baklava'], ['sutlac', 'sutlac', 'Sütlaç'], ['muhallebi', 'muhallebi', 'Muhallebi'], ['dondurma', 'dondurma', 'Dondurma'], ['bitter( cikolata)?', 'cikolata-bitter', 'Bitter çikolata'], ['cikolata', 'cikolata-sutlu', 'Çikolata', (on) => /sicak $/.test(on)], ['kurabiye', 'kurabiye', 'Kurabiye'], ['biskuvi', 'biskuvi', 'Bisküvi'], ['kek(i|e|ten|in)?(?= |$)', 'kek', 'Kek'], ['gofret', 'gofret', 'Gofret'], ['lokum', 'lokum', 'Lokum'], ['serbetli( tatli)?', 'tulumba', 'Şerbetli tatlı'], ['cips', 'cips', 'Cips'], ['bal(i|la|li)?(?= |$)', 'bal', 'Bal'], ['recel', 'recel', 'Reçel'],
  ['elma', 'elma', 'Elma'], ['muz(u|a|la|lu)?(?= |$)', 'muz', 'Muz'], ['cilek|cileg', 'cilek', 'Çilek'], ['mandalina', 'mandalina', 'Mandalina'], ['portakal(?! suyu)', 'portakal', 'Portakal'], ['armut|armud', 'armut', 'Armut'], ['kivi', 'kivi', 'Kivi'], ['uzum', 'uzum', 'Üzüm'], ['karpuz', 'karpuz', 'Karpuz'], ['kavun', 'kavun', 'Kavun'], ['incir', 'incir', 'İncir'], ['hurma', 'hurma', 'Hurma'], ['kuru kayisi', 'kuru-kayisi', 'Kuru kayısı'], ['kayisi', 'kayisi', 'Kayısı'], ['nar(i|li)?(?= |$)(?! eksi)', 'nar', 'Nar'],
  ['ceviz', 'ceviz', 'Ceviz'], ['badem', 'badem', 'Badem'], ['findi[kg]', 'findik', 'Fındık'], ['fistik ezme[a-z]*', 'fistik-ezmesi', 'Fıstık ezmesi'], ['leblebi', 'leblebi', 'Leblebi'], ['kuruyemis|cerez', 'karisik-kuruyemis', 'Kuruyemiş'],
  ['maden suyu|maden suyun[a-z]*|soda(?!yum)', 'soda', 'Maden suyu'], ['meyve suyu[a-z]*|portakal suyu', 'meyve-suyu', 'Meyve suyu'], ['kola(ya|dan|li|nin)?(?= |$)', 'kola', 'Kola'], ['bitki cayi[a-z]*', 'papatya-cayi', 'Bitki çayı'], ['turk kahvesi', 'turk-kahvesi-sade', 'Türk kahvesi'], ['latte', 'latte', 'Latte'], ['limonata', 'limonata', 'Limonata'], ['salgam', 'salgam', 'Şalgam'], ['bira(ya|yla|lar|nin)?(?= |$)', 'bira', 'Bira'], ['raki(yi|ya|dan)?(?= |$)', 'raki', 'Rakı'], ['protein bar[a-z]*', 'protein-bar', 'Protein bar'],
  ['(sade |filtre )?kahve(?! alt)(?=(ni|yi|ler|de|den)? |$)', 'filtre-kahve', 'Kahve'], ['cay(i|la|ini|in|dan)?(?= |$)', 'cay-sekersiz', 'Çay'], ['kaymak|kaymag', 'kaymak', 'Kaymak'], ['pisi(?= |$)', 'pisi', 'Pişi'], ['salep', 'salep', 'Salep'], ['boza', 'boza', 'Boza'], ['sicak cikolata', 'sicak-cikolata', 'Sıcak çikolata'], ['midye', 'midye-dolma', 'Midye'], ['kokorec', 'kokorec', 'Kokoreç'], ['cheesecake', 'cheesecake', 'Cheesecake'], ['waffle', 'waffle', 'Waffle'], ['hindi', 'hindi-gogsu', 'Hindi'], ['bakliyat|baklagil[a-z]*', 'kuru-fasulye', 'Bakliyat'], ['kunefe', 'kunefe', 'Künefe'], ['gullac', 'guellac', 'Güllaç'], ['ihlamur', 'ihlamur', 'Ihlamur'], ['gazli icece[a-z]*', 'kola', 'Gazlı içecek'], ['meyve(yle|yi|ye|ler|den)?(?= |$)', 'elma', 'Meyve'], ['sarap|sarab', 'sarap-kirmizi', 'Şarap'], ['yesillik[a-z]*', 'marul', 'Yeşillik'], ['iskender', 'iskender', 'İskender'],
].map(([re, id, ad, degil]) => ({ re: new RegExp(`(^| )(?:${re})[a-z]*`, 'g'), id, ad, degil })); // degil: önündeki söze bakar (geriye bakan düzenli ifade iOS 16.4 öncesinde yok)
const uyar = (y, m, e) => !y.degil || !y.degil(`${m.slice(0, e.index)}${e[1]}`, e[0]);
const GEC = /(^| )((hic )?dokunma|gec(?= |$)(?! (kal|sa|ye|yat|yed|ol))|geciver|uzak dur|yeme(?= |$)|icme(?= |$)|alma(?= |$)|koyma(?= |$)|ekleme(?= |$)|kes(?= |$)|atla|vazgec|hayir de|evde tutma|kacin|es gec|pas gec|bos ver|girme(?= |$)|soyleme(?= |$)|secme(?= |$))/;
// Ölçüyle önerilen: küçük bir kase, bir iki lokma (öneri sayılır, uzak durulacak değil)
const OLCU = /(birkac (catal|lokma|kasik|parca)|bir iki (catal|lokma|kasik|parca)|bir iki sikim|tadimlik|kucuk (bir )?(dilim|parca|porsiyon|tabak|kase|al)|birer|iki lokma|tek (parca|top|porsiyon|kare|kasik)|incecik)/;
const AZ = /(yarida birak|yarisini|yarim tabak|sinirla|azalt|sinirli|paylas|tek dilim|birini (al|sec)|yalniz bir(ini)?|kucugunu|dilimle|cok az|az (ye|al|koy|kullan)|ayri iste|ayri iset|yarim porsiyon|yarisi|seyrek|arada bir)/;
const YE = /(^| )(ye(?= |$)|yiyip|yersen|yiyebilirsin|yenir|ic(?= |$)|icersen|icebilirsin|al(?= |$)|alabilirsin|koy(?= |$)|sec(?= |$)|secebilirsin|doldur|ekle(?= |$)|yukle|basla(?= |$)|tercih et|iste(?= |$)|soyle(?= |$)|bol bol|serbest|iyi (secim|gider|olur|is gor)|en iyi|en guvenli|en uygun|tok tutar|doyur|hafiftir|daha hafif|kurtar|yeter(?= |$)|olur(?= |$)|hazirla(?= |$)|at(?= |$)|goturebilirsin|yanina)/;
const KOTU = /(kalori.{0,30}(gelir|yukl|kacar)|asil (kalori|yuk)|agirdir|cok yagli|acik(tir|ir)|kapatir|en tehlikeli|kabartir)/;
const SAKA = /[😀-🙏🤀-🧿😂😄😅😎😉🙂🤭😏😁]/u;

/** Metindeki yiyecekler: [{ id, ad, tur: 'ye' | 'az' | 'gec' | '' }], cevaptaki sırayla, her yiyecek bir kez. */
export function yiyecekler(metin) {
  const out = new Map(); const cumle = String(metin || '').replace(/([.!?…])\s+/g, '$1\u0000').split(/\u0000|\n+/).filter((c) => c && !SAKA.test(c) && !/\?\s*$/.test(c) && !/^\s*[“"]/.test(c));
  for (const c of cumle) {
    // Türkçede yüklem sonda: yiyecek, kendinden sonra gelen ilk hükme bağlanır
    const par = c.split(/[;,:]| ama | fakat | sonra | yerine /).map((x) => x); const ayrac = [...c.matchAll(/[;,:]| ama | fakat | sonra | yerine /g)].map((m) => m[0].trim()); const p = par.map((x, i) => ({ n: sadelestirZ(x.replace(/\([^)]*\)/g, ' ')), son: ayrac[i] || '.' }));
    const hukum = p.map(({ n, son }) => (son === 'yerine' ? 'gec' : GEC.test(n) ? 'gec' : AZ.test(n) ? 'az' : KOTU.test(n) ? 'az' : OLCU.test(n) || YE.test(n) ? 'ye' : ''));
    p.forEach(({ n }, i) => {
      let t = hukum[i]; if (!t) for (let j = i + 1; j < p.length && !t; j++) { if ([';'].includes(p[j - 1].son)) break; t = hukum[j] === 'az' && p[j - 1].son !== ',' ? '' : hukum[j]; if (hukum[j]) break; }
      let m = ` ${n} `; for (const y of S) { y.re.lastIndex = 0; let e = y.re.exec(m); while (e && !uyar(y, m, e)) { y.re.lastIndex = e.index + 1; e = y.re.exec(m); } if (!e) continue; const yer = e.index; const m0 = m; m = m.replace(y.re, (x, b1, ...k) => { const i0 = k.find((z) => typeof z === 'number'); return uyar(y, m0, Object.assign([x, b1], { index: i0 })) ? ' # ' : x; }); const degil = new RegExp(`${y.ad.slice(0, 3).toLowerCase()}[a-z]* (degil|haric|olmadan|yok(?!sa))`).test(n) || /siz$|suz$/.test(e[0].trim().split(' ').at(-1)); if (degil) continue; const v = out.get(y.id); if (!v) out.set(y.id, { id: y.id, ad: y.ad, tur: t, s: out.size * 100 + yer }); else if (!v.tur && t) v.tur = t; else if (v.tur && t && v.tur !== t) v.cel = true; }
    });
  }
  return [...out.values()].filter((x) => !x.cel).map(({ id, ad, tur }) => ({ id, ad, tur }));
}

// ---------- Ye / Azalt / Geç: davet, dışarıda, tatil ve iş gibi seçim yapılan alt sorular ----------
// Sıralar elle yazıldı (metinden kendiliğinden ayırmak "tavuk yerine balık" gibi cümlelerde yanılıyor). Bir yiyecek yalnız o an
// ekranda duran cevapta da geçiyorsa gösterilir; iki sıra çıkmazsa kutu çizilmez. tests/mebra-gorsel.test.mjs hepsini denetler.
const SIRA = {
  'davet.genel': ['Salata,Sebze,Et,Tavuk,Balık', 'Pilav', 'Ekmek,Gazlı içecek'],
  'davet.oncesi': ['Yoğurt,Elma,Ceviz,Çorba,Yumurta', '', 'Pilav,Ekmek'],
  'davet.misafirim': ['Mercimek köftesi,Kısır,Salata,Çay', 'Börek,Kuruyemiş', 'Kek'],
  'davet.evsahibi': ['Mercimek çorbası,Tavuk,Köfte,Salata,Cacık', 'Pilav,Sütlaç', ''],
  'davet.bayram': ['Yumurta,Et,Salata,Kahve,Çay', 'Ekmek', ''],
  'davet.dugun': ['Et,Salata,Yoğurt,Ayran,Maden suyu', 'Pilav,Pasta', 'Ekmek'],
  'davet.mangal': ['Tavuk göğsü,Balık,Köfte,Biber,Domates,Salata,Ayran', 'Ekmek', 'Sucuk,Kanat,Kola'],
  'davet.yilbasi': ['Hindi,Salata,Maden suyu,Mandalina', 'Pilav,Kuruyemiş', ''],
  'davet.hepsiagir': ['Domates,Turşu,Ayran,Sebze,Yoğurt', '', ''],
  'disarida.genel': ['Tavuk,Balık,Köfte,Salata,Ayran,Yoğurt', 'Pilav,Ekmek', ''],
  'disarida.fastfood': ['Hamburger,Ayran,Salata', 'Pizza', 'Patates,Kola,Mayonez'],
  'disarida.doner': ['Tavuk döner,Salata,Ayran', 'Lahmacun,Pide,İskender', 'Patates'],
  'disarida.yemekhane': ['Çorba,Yoğurt,Salata,Bakliyat', 'Pilav,Makarna,Ekmek', ''],
  'disarida.yolda': ['Mercimek çorbası,Köfte,Salata,Ayran,Muz,Elma', 'Kuruyemiş,Badem', 'Gofret,Cips'],
  'disarida.avm': ['Tavuk,Köfte,Salata,Çorba', 'Kumpir', 'Sosis,Mayonez'],
  'disarida.siparis': ['Çorba,Bakliyat,Tavuk,Yoğurt,Ayran,Menemen', '', ''],
  'disarida.kafe': ['Kahve,Çay,Maden suyu,Omlet,Salata,Yumurta,Peynir', 'Reçel,Kaymak,Börek', ''],
  'disarida.uzakdogu': ['Tavuk,Sebze', 'Pilav', 'Mayonez'],
  'disarida.tost': ['Tost,Ayran,Domates', 'Sucuk', 'Tereyağı'],
  'disarida.cigkofte': ['Çiğ köfte,Marul,Ayran', 'Lavaş', ''],
  'disarida.sokak': ['Balık ekmek', 'Midye,Kokoreç', ''],
  'disarida.ekmeksepeti': ['Çorba,Salata', 'Ekmek', 'Pilav,Patates'],
  'ofis.isyemegi': ['Et,Tavuk,Balık,Salata,Maden suyu', 'Meze', 'Ekmek'],
  'ofis.yemekhane': ['Çorba,Kuru fasulye,Bakliyat,Salata', 'Pilav', 'Ekmek'],
  'ofis.otomat': ['Ayran,Süt,Maden suyu,Kuruyemiş', '', 'Gofret,Bisküvi'],
  'ofis.saha': ['Tavuk,Yumurta,Peynir,Çorba,Ayran', '', 'Kola'],
  'ofis.sabahpogaca': ['Yumurta,Peynir', 'Poğaça', ''],
  'haftasonu.kahvalti': ['Yumurta,Menemen,Peynir,Domates,Salatalık,Zeytin,Çay', 'Ekmek,Pişi,Börek,Bal,Kaymak', ''],
  'haftasonu.serpmekalori': ['Yumurta,Peynir,Domates,Zeytin', 'Ekmek,Pişi,Börek,Bal,Kaymak', ''],
  'haftasonu.mangal': ['Tavuk,Köfte,Biber,Domates,Salata', 'Ekmek,Sucuk,Kanat', ''],
  'haftasonu.mac': ['Leblebi,Patlamış mısır,Mısır,Maden suyu', '', ''],
  'tatil.acikbufe': ['Salata,Sebze,Et,Balık,Meyve,Maden suyu', '', ''],
  'tatil.otelkahvalti': ['Omlet,Peynir,Domates,Salatalık,Zeytin,Kahve', '', ''],
  'tatil.yolculuk': ['Yumurta,Elma,Salatalık,Çorba,Köfte,Salata', 'Kuruyemiş,Tost', ''],
  'tatil.icecekdondurma': ['Maden suyu,Mısır', 'Dondurma,Waffle', 'Limonata'],
  'tatil.sokaklezzeti': ['Ayran,Yeşillik', 'Midye,Kokoreç', 'Waffle'],
  'icecek.genel': ['Maden suyu,Çay,Kahve,Ayran,Süt,Kefir', '', 'Kola,Meyve suyu,Limonata,Salep'],
  'icecek.kissicak': ['Ihlamur,Süt', 'Salep,Boza,Sıcak çikolata', ''],
  'tatli.hangisi': ['Sütlaç,Muhallebi,Güllaç,Dondurma', 'Baklava,Künefe', 'Kaymak'],
  'gece.tuzlu': ['Leblebi,Patlamış mısır,Turşu,Yoğurt,Salatalık', 'Lavaş', 'Cips'],
};
// Yiyecek resimleri çıkan konular ve o konularda resimlenmeyen alt sorular (miktar, hesap, suçluluk ya da "bunu yeme" anlatanlar)
const SERIT = new Set('protein aclik gece tatli kahvalti meyve ayniyemek butce vakit spor karbonhidrat ekmek gecsaat ofis tatil davet disarida icecek haftasonu porsiyon baslangic uyku yas kacamak'.split(' '));
const SERITSIZ = new Set('baslangic.neazalt porsiyon.cigpismis porsiyon.tartisiz porsiyon.sos porsiyon.light protein.toz protein.bar protein.lorsevmem protein.yogurtsevmem protein.baliksevmem tatli.herguntatli tatli.sekersizurun ekmek.azalttimolmadi ekmek.pastane ekmek.pahali kacamak.duramama kacamak.gunbitti kacamak.ertesigun aclik.istahsiz aclik.bastirmak vakit.cozdurme karbonhidrat.kesmek karbonhidrat.hangileri icecek.alkol icecek.hangialkol kahvalti.sucuk kahvalti.tereyagi kahvalti.yulafsevmem tatil.kis disarida.salatakalori disarida.otobusikram ofis.cay butce.indirim gece.siparis uyku.genel uyku.bolunen uyku.istah gecsaat.orucbozan tatli.cayyani'.split(' '));
const SECILEN = new Set('gece aclik tatli kahvalti gecsaat spor meyve uyku'.split(' '));
/** Bu alt soruda yiyecekler: 'sec' (dokun, seç, öğüne ekle), 'bak' (dokununca kutusu) ya da null */
export function seritTuru(k) { const konu = String(k || '').split('.')[0]; return !SERIT.has(konu) || SERITSIZ.has(k) ? null : SECILEN.has(konu) || ['ofis.cantada', 'ofis.ogledensonra', 'kacamak.cipsyerine', 'protein.yetmiyor', 'protein.kahvalti'].includes(k) ? 'sec' : 'bak'; }
const ADLA = new Map(S.map((y) => [y.ad, y]));
const gecer = (n, y) => { const m = ` ${n} `; y.re.lastIndex = 0; let e = y.re.exec(m); while (e && !uyar(y, m, e)) { y.re.lastIndex = e.index + 1; e = y.re.exec(m); } return !!e; };
export const siraKonulari = () => Object.keys(SIRA);
/** Alt sorunun kutusu: [{ tur, l: [{ id, ad }] }] ya da null. metin: ekrandaki cevap */
export function ogutSirasi(k, metin) {
  const s = SIRA[k]; if (!s) return null; const n = sadelestirZ(metin); const kul = new Set();
  const g = s.map((x, i) => ({ tur: ['ye', 'az', 'gec'][i], l: x.split(',').filter(Boolean).map((ad) => ADLA.get(ad)).filter((y) => y && gecer(n, y) && !kul.has(y.id) && kul.add(y.id)).map(({ id, ad }) => ({ id, ad })) })).filter((x) => x.l.length);
  return g.length >= 2 || (g[0]?.tur === 'ye' && g[0].l.length >= 3) ? g : null;
}
/** Öğütte adı geçen, uzak dur denmeyen yiyecekler (tek sıra). */
export const onerilenler = (metin) => yiyecekler(metin.replace(/[^.!?…]*(gereksiz|kolay unutulur|dokunuyorsa|gutun|yüksek kolesterol)[^.!?…]*[.!?…]?/g, ' ')).filter((x) => x.tur !== 'gec' && x.tur !== 'az').map(({ id, ad }) => ({ id, ad }));
/** Söylenişten yemek kaydı (alışveriş listesi satırları için) */
export function adlaBul(soz) { const n = sadelestirZ(soz); return S.find((y) => gecer(n, y)) || null; }
