// Besin ayrıntı sayfası (KOC_PAKETI §5.1, §5.5): tarifli ya da fotoğraflı bir yemeğe dokununca ilk açılan sayfa.
// Sıra: fotoğraf → ad ve 4 kutu → porsiyon ölçekleyici → malzemeler → hazırlanış ("Adım adım pişir") → hafif hâli →
// altta sabit öğün seçici ve "Akşam yemeğine ekle". Kalori ve makrolar kaydın kendi 100 g değerinden (öğüne eklenen de odur); malzeme gramları
// tarifin tamamından porsiyona oranlanır.
import { FOODS, TEKRAR, ilkPorsiyon } from './foods.js';
import { AD_NOT } from './yemekAd.js';
import { store, gun, uid, OGUNLER, saatEk, ogunYonelme, kalemleriCikar } from './store.js';
import { besinDeger } from './calc.js';
import { kaynakNotu } from './besinKaynak.js';
import { sayfaAc, ikon, esc, sayi, ondalik, bildir, titret, veriKutu, renkStili } from './ui.js';
import { yemekTarifi, yemekGorseli, yemekTarifHesabi, HAFIF_BAG } from './yemekTarifleri.js';
import { TABAK_CIZIMI, MALZEME_FOTOLARI, fotoAltyazi, fotoYeri } from './yemekGorsel.js';
import { tarifBul } from './tarifler.js';

const besinBy = new Map(FOODS.map((f) => [f.id, f]));
const malzemeAdi = (fid) => ((besinBy.get(fid) || TEKRAR.find((f) => f.id === fid))?.ad || fid).replace(/\s*\(.*\)$/, '');

// Fotoğrafın sağ altındaki kısa kaynak (18 Aralık): "Wikimedia Commons, Ad Soyad" ya da "Pexels"; dokununca tam atıf
const fotoKisa = (g) => (g.lisans ? `Wikimedia Commons, ${g.foto}` : fotoYeri(g));
export const ayrintiVar = (besin) => !!besin && besinBy.get(besin.id) === besin && !!(yemekTarifi(besin.id) || yemekGorseli(besin.id));

// Ev ölçüsünü porsiyonla ölçekler (koordinatör G2b-c). Tarifin kendi ev ölçüsü (oran 1) aynen kalır; ölçek değişince:
// - Kaşık ve bardak (¼ çay kaşığından azsa yalnız gram): ölçünün tamamı yemek kaşığına çevrilir (1 su bardağı = 16 yemek kaşığı, 1 yemek kaşığı = 2 tatlı kaşığı,
//   1 tatlı kaşığı = 2 çay kaşığı), oranlanır ve ±%15 içinde kalan en büyük birimle yazılır. Su bardağı ¼'ün altındaysa
//   yemek kaşığı, yemek kaşığı ½'nin altındaysa tatlı kaşığı; kaşıklar ½'lik, bardak ¼'lük adımla ("2,5 yemek kaşığı").
// - Adet (kabak, yumurta, demet) ¼'lük adımla; ±%15 tutmazsa ev ölçüsü yazılmaz, yalnız gram görünür.
// - Gram ve hacim ("300 g", "2 litre") aynen oranlanır.
// olcuOlcekleAyrinti → { metin, sapma }: sapma, yazılan miktarın gerçek miktara oranından 1 çıkarılmış hâli (test için).
const KESIR = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
function guzelSayi(x) {
  if (x >= 10) return sayi(Math.round(x));
  const r = Math.round(x * 4) / 4;
  if (r === 0) return '¼';
  const tam = Math.floor(r), kalan = +(r - tam).toFixed(2);
  return kalan ? `${tam || ''}${KESIR[kalan]}` : String(tam);
}
const virgul = (x) => String(x).replace('.', ',');
// 1 çay bardağı = yarım su bardağı (100 ml); ölçeklenince bardak ya da kaşık olarak yazılır.
const BIRIM_YK = [['su bardağı', 16], ['çay bardağı', 8], ['yemek kaşığı', 1], ['tatlı kaşığı', 0.5], ['çay kaşığı', 0.25]];
const SAYI = String.raw`(\d+(?:,\d+)?|yarım)`;
const sayiOku = (s) => (s.toLocaleLowerCase('tr') === 'yarım' ? 0.5 : parseFloat(s.replace(',', '.')));
// Ölçünün önündeki "~" ölçüyle birlikte gider; ekli biçim ("bardağına") ölçü sayılmaz.
const KASIK_RE = new RegExp(String.raw`~?\s*${SAYI}\s*(su bardağı|çay bardağı|yemek kaşığı|tatlı kaşığı|çay kaşığı)(?![a-zçğıöşü])`, 'gi');
const KUTLE_RE = /(\d+(?:,\d+)?)\s*(kg|g|litre|ml)\b/gi;
const BIRIM_KESIR = { '¼': 0.25, '½': 0.5, '¾': 0.75 };
// "3/4" ve "7½" gibi yazımları ondalığa çevirir ("0,75", "7,5"); ölçekleme bunlar üzerinden yapılır.
const kesirAc = (s) => s
  .replace(/(\d+)?\s*([¼½¾])/g, (_, t, k) => virgul(+(t || 0) + BIRIM_KESIR[k]))
  .replace(/(\d+)\s*\/\s*(\d+)/g, (_, a, b) => virgul(+(a / b).toFixed(2)));
// İçinde sayı geçen parantez açıklamadır ("(~6 yemek kaşığı)", "(ete 2, beğendiye 3,5)"): ölçek değişince düşer.
const SAYILI_PARANTEZ = /\s*\([^()]*\d[^()]*\)/g;
const temizle = (s) => s.replace(/\s*\+\s*/g, ' ').replace(/(^|\s)~(?=\s|$)/g, ' ').replace(/\(\s*\)/g, '')
  .replace(/\s+/g, ' ').replace(/\s+([,)])/g, '$1').replace(/^[,\s]+|[,\s]+$/g, '').trim();

function kasikYaz(yk) {
  // En büyük birimden başla; ±%15 içinde ilk tutan birimi seç. Bardak ¼'lük, kaşık ½'lik adım.
  for (const [ad, kat] of BIRIM_YK) {
    if (ad === 'çay bardağı') continue; // yalnız okunur; yazarken su bardağı ve kaşık
    const v = yk / kat;
    if (ad === 'su bardağı' && v < 0.25) continue;
    if (ad === 'yemek kaşığı' && v < 0.5) continue;
    if (ad === 'tatlı kaşığı' && v < 0.5) continue;
    // Bardak ve çay kaşığı ¼'lük, diğer kaşıklar ½'lik adım ("¾ çay kaşığı" ölçülebilir en küçük miktar)
    const adim = ad === 'su bardağı' || ad === 'çay kaşığı' ? 0.25 : 0.5;
    const r = Math.round(v / adim) * adim;
    const sapma = r ? r / v - 1 : -1;
    if (r && Math.abs(sapma) <= 0.15) {
      const metin = ad === 'su bardağı' || ad === 'çay kaşığı' ? `${guzelSayi(r)} ${ad}` : `${r === 0.5 ? 'yarım' : virgul(r)} ${ad}`;
      return { metin, sapma };
    }
  }
  return null; // çay kaşığının çeyreğinden de az: ev ölçüsü yazılmaz, gram görünür
}

export function olcuOlcekleAyrinti(metin, oran) {
  if (!metin || Math.abs(oran - 1) < 1e-6) return { metin: metin || '', sapma: 0 };
  metin = kesirAc(metin).replace(SAYILI_PARANTEZ, '').trim();
  // 1) Kaşık ve bardak ölçüleri
  const kasiklar = [...metin.matchAll(KASIK_RE)];
  if (kasiklar.length) {
    KUTLE_RE.lastIndex = 0;
    if (KUTLE_RE.test(metin)) { KUTLE_RE.lastIndex = 0; return { metin: '', sapma: 0 }; } // gram ve kaşık karışık: yalnız gram
    const yk = kasiklar.reduce((a, m) => a + sayiOku(m[1]) * BIRIM_YK.find(([ad]) => ad === m[2].toLocaleLowerCase('tr'))[1], 0) * oran;
    const k = kasikYaz(yk);
    if (!k) return { metin: '', sapma: 0 };
    // Parçalı ölçüde ("1 su bardağı (kek) + 2 su bardağı (şerbet)") parça etiketleri toplamda anlamsızlaşır, düşer.
    let kalan = metin.replace(KASIK_RE, ' ');
    if (kasiklar.length > 1) kalan = kalan.replace(/\s*\([^()]*\)/g, '');
    kalan = temizle(kalan);
    // Ölçü metnin sonundaysa açıklama virgülle arkaya gelir: "1 yemek kaşığı, kızartma yağından çekilen".
    const basta = metin.trimStart().search(KASIK_RE) === 0;
    KASIK_RE.lastIndex = 0;
    return { metin: kalan ? `${k.metin}${basta ? ' ' : ', '}${kalan}` : k.metin, sapma: k.sapma };
  }
  // 2) Kütle ve hacim
  if (KUTLE_RE.test(metin)) {
    KUTLE_RE.lastIndex = 0;
    const yaz = metin.replace(KUTLE_RE, (_, s, b) => {
      let v = parseFloat(s.replace(',', '.')) * oran, birim = b.toLowerCase();
      if (birim === 'kg' && v < 1) { v *= 1000; birim = 'g'; }
      if (birim === 'litre' && v < 1) { v *= 1000; birim = 'ml'; }
      // Gram, sağdaki gram sütunuyla aynı yuvarlanır (88 g ile "90 g" yan yana durmasın); ml 5'lik adımla.
      const r = birim === 'g' ? Math.max(1, Math.round(v)) : birim === 'ml' ? Math.max(5, Math.round(v / 5) * 5) : Math.round(v * 4) / 4;
      return `${birim === 'g' || birim === 'ml' ? sayi(r) : guzelSayi(r)} ${birim}`;
    });
    return { metin: yaz.replace(/(^|\s)yarım(?=\s)/gi, (_, b2) => `${b2}${guzelSayi(0.5 * oran)}`), sapma: 0 };
  }
  // 3) Adet: ¼'lük adım; en kötü sapma ±%15'i aşarsa ev ölçüsü yazılmaz
  let enKotu = 0;
  const yaz = metin.replace(new RegExp(String.raw`(^|[\s~(])${SAYI}`, 'gi'), (_, on, s) => {
    const v = sayiOku(s) * oran;
    const r = Math.round(v * 4) / 4;
    const sapma = r ? r / v - 1 : -1;
    if (Math.abs(sapma) > Math.abs(enKotu)) enKotu = sapma;
    return `${on}${guzelSayi(Math.max(r, 0.25))}`;
  });
  if (yaz === metin) return { metin: '', sapma: 0 }; // sayısız ölçü ("bir tutam") ölçeklenemez
  return Math.abs(enKotu) <= 0.15 ? { metin: yaz, sapma: enKotu } : { metin: '', sapma: 0 };
}
export const olcuOlcekle = (metin, oran) => olcuOlcekleAyrinti(metin, oran).metin;

// Malzeme satırı: veritabanında karşılığı olmayan malzemede gerçek adı (x.ad) gösterilir, hesabın hangi kayıtla yapıldığı yazılır.
const malzemeSatiri = (x, oran) => {
  const ad = x.ad || malzemeAdi(x.fid);
  const olcu = olcuOlcekle(x.o, oran);
  const not = x.ad && !x.gercek ? `hesapta ${malzemeAdi(x.fid).toLocaleLowerCase('tr')}` : '';
  const foto = !x.ad && MALZEME_FOTOLARI.has(x.fid);
  return `<li><span class="ba-mf${foto ? ' foto' : ''}" aria-hidden="true">${foto ? `<img src="img/malzeme/${x.fid}.webp" alt="" width="56" height="56" loading="lazy" decoding="async">` : esc(ad.charAt(0).toLocaleUpperCase('tr'))}</span>
        <span class="ba-mm"><b>${esc(ad)}</b><span>${esc([olcu, not].filter(Boolean).join(', '))}</span></span>
        <small>${sayi(Math.max(1, Math.round(x.g * oran)))} g</small></li>`;
};

export function besinAyrintiAc(besin, { tarih, ogun, onBitti, porsiyonAc } = {}) {
  const t = yemekTarifi(besin.id);
  const g = yemekGorseli(besin.id);
  const h = t ? yemekTarifHesabi(besin.id) : null;
  // Porsiyon listedekiyle aynıdır (1206: cheeseburger listede 554, burada 660 kcal yazıyordu); malzemeler tarifin pişmiş ağırlığından
  // bu porsiyona oranlanır. tam: tarifin tamamı kaç porsiyon eder.
  const { ad: porsiyonAd, g: porsiyonG } = ilkPorsiyon(besin);
  const tam = t ? (t.porsiyon * h.porsiyonG) / porsiyonG : 0;
  const hafifId = HAFIF_BAG[besin.id];
  const hafif = hafifId ? tarifBul(hafifId) : null;
  let n = 1; // porsiyon sayısı (yarım da olur)

  const kutular = () => {
    const d = besinDeger(besin, n * porsiyonG);
    return `
      <p class="td-kcal"><b>${sayi(d.k)}</b><span>kcal</span></p>
      <div class="tr-makro">${[['Protein', d.p, 'protein', 4], ['Karb.', d.c, 'ekmek', 4], ['Yağ', d.f, 'oruc', 9, 'su']].map(([ad, v, sm, kat, glif], i) => veriKutu({ simge: sm, glif, ad, deger: ondalik(v), birim: 'g', oran: d.k ? (v * kat) / d.k : 0, sinif: i ? '' : 'genis' })).join('')}</div>
      <p class="ba-alt ikincil kucuk">Lif ${ondalik(d.l)} g, sodyum ${sayi(d.s)} mg${besin.yk ? '. Yaklaşık değer: zincirin kendi tablosu değil, benzer tariflerin ortalaması' : `. ${kaynakNotu(besin.id)}`}</p>`;
  };
  const malzemeler = () => {
    const oran = n / tam;
    // Hesaba girmeyen küçük malzemeler (maya, kabartma tozu): alışveriş için listede görünür, ölçeklenmez.
    const ayrica = t.ayrica?.length ? `<li class="ba-ayrica"><span>Ayrıca, tarifin tamamı için: ${esc(t.ayrica.join(', '))}</span></li>` : '';
    return t.malzemeler.map((x) => malzemeSatiri(x, oran)).join('') + ayrica;
  };
  const porYazi = () => (n === tam ? 'Tarifin tamamı' : `${guzelSayi(n)} porsiyon`);
  // Öğün seçici yapışkan altta, düğmenin hemen üstünde: uzun tarif sayfasında da hangi öğüne yazılacağı görünür (17 Aralık)
  const ekleYazi = () => `${ogunYonelme(ogun)} ekle (${sayi(besinDeger(besin, n * porsiyonG).k)} kcal)`;
  const hafifKutu = () => {
    if (!hafif) return '';
    const bu = besinDeger(besin, porsiyonG).k;
    const fark = Math.round(hafif.deger.k - bu);
    const yazi = fark < 0 ? `−${sayi(-fark)} kcal` : fark > 0 ? `+${sayi(fark)} kcal` : 'aynı kalori';
    return `
      <button class="ba-hafif" data-hafif>
        <span class="ba-hafif-ust">Hafif hâli: <b>${yazi}</b> <span class="ikincil">/ porsiyon</span></span>
        <span class="ba-hafif-ad">Hafif tarif: ${esc(hafif.ad)}, porsiyonu ${sayi(hafif.deger.k)} kcal</span>
        ${ikon('sag', 'k')}
      </button>`;
  };

  const favoriDegistir = (id) => { const ekli = !store.get().favori.includes(id); store.guncelle((s) => { s.favori = s.favori.filter((x) => x !== id); if (ekli) s.favori.unshift(id); }); return ekli; };
  let yaptimBirak = null;
  const { sayfa, kapat } = sayfaAc({
    baslik: besin.ad,
    sinif: 'tam-boy besin-ayrinti as as-tarif',
    onKapat: () => yaptimBirak?.(),
    icerik: `
      ${g?.eksik ? `<figure class="ba-kapak bos" role="img" aria-label="Fotoğraf bekliyor">${TABAK_CIZIMI}<figcaption>Fotoğraf bekliyor</figcaption></figure>` : ''}
      ${g && !g.eksik ? `<figure class="ba-kapak${g.render ? ' render' : ''}">
        <img src="${g.kapak}" alt="${esc(g.alt)}" width="1200" height="1200" decoding="async" fetchpriority="high">
        ${g.temsili ? '<span class="ba-temsili">temsilî</span>' : ''}
        ${g.foto ? `<button type="button" class="foto-kaynak" data-foto-kaynak aria-expanded="false" aria-label="Fotoğraf kaynağı: ${esc(fotoKisa(g))}" title="${esc(fotoAltyazi(g))}">${esc(fotoKisa(g))}</button>
          <div class="foto-atif" data-foto-atif hidden><p>${esc(fotoAltyazi(g))}</p><button type="button" class="baglanti" data-foto-kaynaklari>Tüm fotoğraf kaynakları</button></div>` : ''}
      </figure>` : ''}
      <div class="ba-baslik ba-favorili">
        <p class="ikincil">${esc(besin.kat || '')}${t ? `, ${t.sure} dakika` : ''}. ${esc(besin.kat && AD_NOT[besin.id] ? AD_NOT[besin.id] + '. ' : '')}${porsiyonAd.startsWith('1 porsiyon') ? '1 porsiyon' : `1 porsiyon: ${esc(porsiyonAd)}`}, ${sayi(porsiyonG)} g</p>
        <button class="ikon-dugme" data-favori aria-label="Favori" aria-pressed="${store.get().favori.includes(besin.id)}">${ikon('yildiz')}</button>
      </div>
      <div class="td-ust" data-kutular aria-live="polite">${kutular()}</div>
      <div class="ba-olcek">
        <span class="etiket">Porsiyon</span>
        <div class="adimlayici">
          <button class="ikon-dugme" data-n="-0.5" aria-label="Yarım porsiyon azalt">${ikon('eksi')}</button>
          <b data-n-yaz>${porYazi()}</b>
          <button class="ikon-dugme" data-n="0.5" aria-label="Yarım porsiyon artır">${ikon('arti')}</button>
        </div>
      </div>
      ${t ? `
      <section aria-labelledby="ba-malz">
        <h3 class="pl-baslik" id="ba-malz">Malzemeler</h3>
        <div class="satir arasi ba-malz-ust"><span class="ikincil" data-malz-n>${porYazi()} için</span>
          <button class="metin-dugme kucuk" data-tencere>Tarifin tamamı (${sayi(Math.round((tam * porsiyonG) / 10) * 10)} g)</button></div>
        <ul class="ba-malzeme" data-malzemeler>${malzemeler()}</ul>
      </section>
      <section aria-labelledby="ba-haz">
        <h3 class="pl-baslik" id="ba-haz">Hazırlanışı</h3>
        <ol class="ba-adimlar">${t.adimlar.map((a) => `<li><p>${esc(a.m)}</p>${a.dk ? `<span class="rozet">${ikon('saat', 'k')} ${a.dk} dk</span>` : ''}</li>`).join('')}</ol>
        <p class="ikincil kucuk">Adımlardaki su ve süreler tarifin tamamı içindir.</p>
        <button class="dugme ikincil-d tam" data-adim-adim>${ikon('kitap', 'k')} Adım adım pişir</button>
      </section>` : ''}
      ${hafifKutu()}
      ${porsiyonAc ? '<button class="metin-dugme kucuk ba-baska" data-baska>Gramla ya da elle ölçerek ekle</button>' : ''}
      <div class="yapiskan-alt">
        <div class="ba-ogun bolumlu ogun-secici" role="group" aria-label="Hangi öğüne">${OGUNLER.map((o) => `<button class="cip" data-ogun="${o.id}" aria-pressed="${o.id === ogun}">${o.ad}</button>`).join('')}</div>
        <button class="dugme tam" data-kaydet>${ikon('arti', 'k')} <span data-ekle-yaz>${ekleYazi()}</span></button>
      </div>`,
  });

  // "Yaptım" fotoğrafı (§5.1): kullanıcının kendi fotoğrafı varsa sayfa başında o görünür
  const kapakEl = sayfa.querySelector('.ba-kapak');
  if (kapakEl) import('./yaptim.js').then((Y) => { yaptimBirak = Y.yaptimBagla(kapakEl, 'y:' + besin.id); }).catch(() => {});

  function guncelle() {
    sayfa.querySelector('[data-kutular]').innerHTML = kutular();
    sayfa.querySelector('[data-n-yaz]').textContent = porYazi();
    if (t) {
      sayfa.querySelector('[data-malzemeler]').innerHTML = malzemeler();
      sayfa.querySelector('[data-malz-n]').textContent = `${porYazi()} için`;
    }
    sayfa.querySelector('[data-ekle-yaz]').textContent = ekleYazi();
  }

  sayfa.addEventListener('click', async (e) => {
    const fk = e.target.closest('[data-foto-kaynak]');
    if (fk) { const at = fk.parentElement.querySelector('[data-foto-atif]'); const acik = fk.getAttribute('aria-expanded') !== 'true'; fk.setAttribute('aria-expanded', String(acik)); at.hidden = !acik; return; }
    if (e.target.closest('[data-foto-kaynaklari]')) { import('./yemekGorsel.js').then((m) => m.fotoKaynaklariAc()); return; }
    const k = (s) => e.target.closest(s);
    const dn = k('[data-n]');
    if (dn) { n = Math.min(Math.max(8, Math.ceil(tam)), Math.max(0.5, Math.round((n + +dn.dataset.n) * 2) / 2)); titret(); guncelle(); return; }
    const fv = k('[data-favori]');
    if (fv) { const ekli = favoriDegistir(besin.id); fv.setAttribute('aria-pressed', String(ekli)); titret(); bildir(ekli ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı'); return; }
    if (k('[data-tencere]')) { n = tam; guncelle(); sayfa.querySelector('[data-malzemeler]').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    const o = k('[data-ogun]');
    if (o) { ogun = o.dataset.ogun; sayfa.querySelectorAll('[data-ogun]').forEach((x) => x.setAttribute('aria-pressed', x === o)); guncelle(); return; }
    if (k('[data-adim-adim]')) { adimAdimAc(besin, t, n, n / tam); return; }
    if (k('[data-hafif]')) { const { tarifDetayAc } = await import('./haftalikEkran.js'); tarifDetayAc(hafif.id, { tarih, ogun }); return; }
    if (k('[data-baska]')) { kapat(); setTimeout(() => porsiyonAc(besin, { tarih, ogun, onBitti }), 240); return; }
    if (k('[data-kaydet]')) {
      const gr = Math.round(n * porsiyonG);
      const d = besinDeger(besin, gr);
      const id = uid();
      store.guncelle((s) => {
        gun(tarih).ogun[ogun].push({ id, fid: besin.id, ad: besin.ad, g: gr, por: 'gram', mik: gr, ...d, ...saatEk(tarih) });
        s.son = [besin.id, ...s.son.filter((x) => x !== besin.id)].slice(0, 40);
      });
      titret(15);
      bildir(`${ogunYonelme(ogun)} eklendi: ${besin.ad}, ${sayi(d.k)} kcal`, { geriAl: () => kalemleriCikar([id], tarih) });
      kapat(); onBitti?.();
    }
  });
  return { kapat };
}

// ---------- Adım adım pişir (§5.1) ----------
// Tam ekran, adım başına bir sayfa, büyük yazı; o adımın malzemeleri ölçekli; süre varsa zamanlayıcı; ekran kararmaz.
export function adimAdimAc(besin, t, n = 1, oran = n / t.porsiyon) {
  let i = 0;
  let sayac = null, kalan = 0;
  let kilit = null;
  const ekranAcik = async () => {
    try {
      if ('wakeLock' in navigator) kilit = await navigator.wakeLock.request('screen');
      else await window.Capacitor?.Plugins?.KeepAwake?.keepAwake?.();
    } catch { /* izin yoksa sessizce geç */ }
  };
  const gorunurluk = () => { if (document.visibilityState === 'visible' && kilit?.released !== false) ekranAcik(); };
  const malz = new Map(t.malzemeler.map((x) => [x.fid, x]));

  const { sayfa, kapat } = sayfaAc({
    baslik: besin.ad,
    sinif: 'tam-boy adim-modu as as-tarif',
    icerik: '<div class="am-ilerleme" aria-hidden="true"><i data-cubuk></i></div><div class="am-govde" data-govde aria-live="polite"></div>',
    onKapat: () => {
      clearInterval(sayac);
      document.removeEventListener('visibilitychange', gorunurluk);
      try { kilit?.release(); window.Capacitor?.Plugins?.KeepAwake?.allowSleep?.(); } catch { /* yok */ }
    },
  });
  ekranAcik();
  document.addEventListener('visibilitychange', gorunurluk);
  const govde = sayfa.querySelector('[data-govde]');
  const dk = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  function ciz() {
    const a = t.adimlar[i];
    sayfa.querySelector('[data-cubuk]').style.width = `${((i + 1) / t.adimlar.length) * 100}%`;
    govde.innerHTML = `
      <p class="am-no">Adım <b>${i + 1}</b> / ${t.adimlar.length}</p>
      <p class="am-metin">${esc(a.m)}</p>
      ${(a.mal || []).length ? `<ul class="ba-malzeme am-malz">${a.mal.map((f) => malzemeSatiri(malz.get(f), oran)).join('')}</ul>` : ''}
      ${a.dk ? `<button class="am-saat${sayac ? ' calisiyor' : ''}" data-sayac style="${renkStili('tencere')};--o:${sayac ? (kalan / (a.dk * 60)).toFixed(4) : 1}"><span data-sayac-yaz>${sayac ? dk(kalan) : `<b>${a.dk}</b> dakikalık zamanlayıcı`}</span></button>` : ''}
      <div class="ikili-eylem am-eylem">
        <button class="dugme ikincil-d" data-onceki ${i === 0 ? 'disabled' : ''}>${ikon('sol', 'k')} Önceki</button>
        <button class="dugme" data-sonraki>${i === t.adimlar.length - 1 ? `${ikon('tamam', 'k')} Bitti` : `Sonraki ${ikon('sag', 'k')}`}</button>
      </div>`;
  }
  const git = (y) => {
    if (y < 0) return;
    if (y >= t.adimlar.length) { kapat(); bildir('Afiyet olsun'); return; }
    if (y !== i) { clearInterval(sayac); sayac = null; }
    i = y; titret(); ciz();
  };
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-onceki]')) { git(i - 1); return; }
    if (e.target.closest('[data-sonraki]')) { git(i + 1); return; }
    if (e.target.closest('[data-sayac]')) {
      if (sayac) { clearInterval(sayac); sayac = null; ciz(); return; }
      kalan = t.adimlar[i].dk * 60;
      sayac = setInterval(() => {
        kalan--;
        const y = sayfa.querySelector('[data-sayac-yaz]');
        if (y) { y.textContent = dk(Math.max(0, kalan)); y.parentElement.style.setProperty('--o', (kalan / (t.adimlar[i].dk * 60)).toFixed(4)); }
        if (kalan <= 0) { clearInterval(sayac); sayac = null; titret(400); bildir('Süre doldu'); ciz(); }
      }, 1000);
      ciz();
    }
  });
  // Kaydırarak geç
  let x0 = null;
  govde.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  govde.addEventListener('touchend', (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 60) git(i + (dx < 0 ? 1 : -1));
  }, { passive: true });
  ciz();
  return { kapat };
}

// Hafif tarif (tarifler.js) için adım adım: adımlar düz metin; süre metinden okunur ("15 dakika", "8–9 dakika" → üst sınır).
// Adımın malzemesi tarifte yazılı değil; adı metinde geçen malzemeler gösterilir.
export function tarifAdimAdimAc(t, n = 1) {
  const dakika = (m) => { const x = m.match(/(\d+)(?:\s*[–-]\s*(\d+))?\s*dakika/); const d = x ? +(x[2] || x[1]) : null; return d && d <= 60 ? d : null; };
  const kok = (fid) => malzemeAdi(fid).toLocaleLowerCase('tr').split(/\s+/)[0].slice(0, 5);
  const adimlar = t.adimlar.map((m) => ({ m, dk: dakika(m), mal: t.malzemeler.filter((x) => m.toLocaleLowerCase('tr').includes(kok(x.fid))).map((x) => x.fid) }));
  return adimAdimAc({ ad: t.ad }, { ...t, adimlar }, n);
}
