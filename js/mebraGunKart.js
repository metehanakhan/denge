// Bütün gün kartı (js/gunKaydi.js): öğünlere göre gruplu satırlar, satıra dokununca miktar, öğün, benzer yemek ve çıkarma; tek Kaydet, sonra Geri al.
// Sayılar foods.js'ten; yazma yalnız Kaydet ile, bütün işlemler tek eylemde (eylemUygula) olduğu için Geri al hepsini birden döndürür.
import { store } from './store.js';
import { sayi, ondalik } from './ui.js';
import { FOODS } from './foods.js';
import { gunToplam } from './calc.js';
import * as EY from './mebraEylem.js';
import * as M from './mebra.js';
import { OGUN_SIRA, gunIslemleri, gunKcal, miktarYaz, adimla, kayitla, secenekler } from './gunKaydi.js';
import { GUN_YORUM } from './mebraGunluk.js';
import { foto, bul, gunKabi, bardakSvg } from './mebraKutu.js';
import { belirt } from './mebraKart.js';
import { simgeKutusu } from './simgeler.js';

const el = (t, c = '', m = '') => { const x = document.createElement(t); if (c) x.className = c; if (m) x.textContent = m; return x; };
const dugme = (c, m, f, ad = null) => { const b = el('button', c, m); b.type = 'button'; if (ad) b.setAttribute('aria-label', ad); b.addEventListener('click', f); return b; };
const OGUN = { kahvalti: 'Kahvaltı', ogle: 'Öğle', aksam: 'Akşam', ara: 'Ara öğün' };
const DURUM = { bekliyor: '', uygulandi: 'Kaydedildi', vazgecildi: 'Vazgeçildi', geriAlindi: 'Geri alındı', olmadi: 'Kaydedilmedi' };
const OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>';
const TIK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const adYaz = (id) => FOODS.find((f) => f.id === id)?.ad.replace(/ \(.*?\)/g, '') || '';

function yorum(w) {
  if (w.t !== w.bugun) return ''; const o = M.gunOzeti(store.get()); // toplam ve kalan kartın altında yazar, burada yinelenmez
  const h = o.kayit || o.ogrenme ? GUN_YORUM.kayit : o.kalan > 350 ? GUN_YORUM.yer : o.kalan >= 0 ? GUN_YORUM.tam : GUN_YORUM.bol;
  return `${h[(w.eid.charCodeAt(w.eid.length - 1) + w.kalemler.length) % h.length]}${w.su >= 2000 ? ` ${GUN_YORUM.su}` : ''}`;
}

export function wGunKart(w0, x) {
  if (!w0.kalemler) return null; const w = { ...w0, kalemler: w0.kalemler.map((k) => ({ ...k })) };
  const k = el('div', 'mb-w mb-w-gk'); k.dataset.eid = w.eid; let acik = -1; let id = null; let yazili = null;
  const resimler = new Map(); let sayac; // aynı satırın resmi yeniden çizimde yanıp sönmesin diye saklanır
  const resim = (fid) => { const n = (sayac.get(fid) || 0) + 1; sayac.set(fid, n); const a = `${fid}#${n}`; if (!resimler.has(a)) resimler.set(a, foto(bul(fid), 'mb-gk-foto')); return resimler.get(a); };
  const bas = el('div', 'mb-w-bas'); const deger = el('span', 'mb-w-deger'); bas.append(el('b', '', w.t === w.bugun ? 'Günün kaydı' : 'Dünün kaydı'), deger);
  const govde = el('div', 'mb-gk-govde'), son = el('div', 'mb-gk-son'), alt = el('div', 'mb-ey-dugmeler mb-gk-alt'), not = el('p', 'mb-w-not mb-gk-yorum'); not.setAttribute('aria-live', 'polite'); k.append(bas, govde, son, not, alt);
  const bekler = () => (w.durum || 'bekliyor') === 'bekliyor';
  const sakla = () => x.kaydet?.({ kalemler: w.kalemler, su: w.su, adim: w.adim, uyku: w.uyku, hareket: w.hareket, anlasilmayan: w.anlasilmayan, durum: w.durum });
  const degis = (f) => { f(); sakla(); ciz(); };
  const panel = (y, i) => {
    const p = el('div', 'mb-gk-panel');
    const mik = el('div', 'mb-gk-mik'); mik.append(dugme('', '−', () => degis(() => { w.kalemler[i] = adimla(y, -1); }), 'Azalt'), el('b', '', miktarYaz(y)), dugme('', '+', () => degis(() => { w.kalemler[i] = adimla(y, 1); }), 'Artır'), dugme('mb-gk-cikar', 'Çıkar', () => degis(() => { w.kalemler.splice(i, 1); acik = -1; }), `${y.ad} satırını çıkar`));
    const og = el('div', 'mb-yk-ogun'); og.setAttribute('role', 'group'); og.setAttribute('aria-label', 'Öğün');
    for (const o of OGUN_SIRA) { const b = dugme('', OGUN[o], () => degis(() => { const z = { ...y, ogun: o }; delete z.ogunBelirsiz; w.kalemler[i] = z; w.kalemler.sort((a, c) => OGUN_SIRA.indexOf(a.ogun) - OGUN_SIRA.indexOf(c.ogun)); acik = w.kalemler.indexOf(z); })); b.setAttribute('aria-pressed', String(o === y.ogun)); og.append(b); }
    p.append(mik, og); const l = (y.sec?.length ? y.sec : secenekler(y.fid, 5)).filter((z) => z !== y.fid).slice(0, 5);
    if (l.length) { const s = el('div', 'mb-gk-sec'); s.append(el('small', '', 'Yerine')); for (const z of l) s.append(dugme('', adYaz(z), () => degis(() => { w.kalemler[i] = { ...kayitla(y, z), sec: [y.fid, ...l.filter((q) => q !== z)] }; }))); p.append(s); }
    return p;
  };
  const kap = w.t === w.bugun ? gunKabi(() => gunKcal(w), () => w.durum === 'uygulandi') : null;
  const ekSatir = (l, simge, ad, kucuk, deg, sil) => { const li = el('li', 'mb-gk-satir'); const d = el('div', 'mb-gk-bas'); const a = el('span', 'mb-gk-ad', ad); if (kucuk) a.append(el('small', '', kucuk)); d.append(simge, a, el('b', '', deg)); if (bekler()) d.append(dugme('mb-gk-x', '×', () => degis(sil), `${ad} satırını çıkar`)); li.append(d); l.append(li); };
  const kutu = (ad) => { const s = el('span', 'mb-gk-simge'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = simgeKutusu(ad, 40); return s; };
  const bardak = () => { const s = el('span', 'mb-gk-simge mb-ac-bardak'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = bardakSvg(); s.style.setProperty('--dolu', String(Math.min(1, w.su / (M.gunOzeti(store.get()).suH || 2000)))); return s; };
  const bardakSay = () => { const b = M.gunOzeti(store.get()).bardak; const n = Math.round(w.su / b); return n ? `${n} bardak` : ''; };
  function ciz() {
    sayac = new Map(); govde.replaceChildren(); k.dataset.durum = w.durum || 'bekliyor'; const top = gunKcal(w); deger.textContent = DURUM[w.durum] || `${sayi(top)} kcal`;
    for (const o of OGUN_SIRA) {
      const l = w.kalemler.map((y, i) => ({ y, i })).filter(({ y }) => y.ogun === o); if (!l.length) continue;
      const h = el('div', 'mb-gk-ogun'); h.append(el('b', '', OGUN[o]), el('span', '', `${sayi(l.reduce((a, { y }) => a + y.k, 0))} kcal`)); const ul = el('ul', 'mb-gk-liste');
      for (const { y, i } of l) {
        const emin = bekler() && (y.yakin || y.ogunBelirsiz || y.mikBelirsiz || (y.genel && y.sec?.length)); const li = el('li', `mb-gk-satir${acik === i ? ' acik' : ''}${emin ? ' emin' : ''}`); const b = dugme('mb-gk-bas', '', () => { if (!bekler()) return; acik = acik === i ? -1 : i; ciz(); }); b.disabled = !bekler(); b.setAttribute('aria-expanded', String(acik === i));
        const ad = el('span', 'mb-gk-ad', y.ad.replace(/ \(.*?\)/g, '')); const n = [miktarYaz(y)]; ad.append(el('small', '', n.join(' ')));
        if (y.yakin) ad.append(el('small', 'mb-gk-emin', `“${y.yakin}” listede yok, en yakını bu`)); else if (!bekler()) { /* kaydedildi: soru kalmaz */ } else if (y.ogunBelirsiz) ad.append(el('small', 'mb-gk-emin', 'Öğününü seçebilirsin')); else if (y.mikBelirsiz) ad.append(el('small', 'mb-gk-emin', 'Miktarı doğru mu?')); else if (y.genel && y.sec?.length) ad.append(el('small', 'mb-gk-emin', 'Türünü seçebilirsin'));
        const ok = el('i', 'mb-gk-ok'); ok.innerHTML = OK; b.append(resim(y.fid), ad, el('b', '', `${sayi(y.k)} kcal`), ...(bekler() ? [ok] : [])); li.append(b); if (acik === i && bekler()) li.append(panel(y, i)); ul.append(li);
      }
      govde.append(h, ul);
    }
    const ek = el('ul', 'mb-gk-liste mb-gk-ek'); if (w.su) ekSatir(ek, bardak(), 'Su', bardakSay(), w.su >= 1000 ? `${ondalik(Math.round(w.su / 100) / 10)} L` : `${sayi(w.su)} ml`, () => { w.su = 0; });
    for (const h of w.hareket || []) ekSatir(ek, kutu('spor'), 'Hareket', `${sayi(h.dk)} dk`, `${sayi(h.kcal)} kcal`, () => { w.hareket = w.hareket.filter((q) => q !== h); }); if (w.adim) ekSatir(ek, kutu('adim'), 'Adım', '', sayi(w.adim), () => { w.adim = null; }); if (w.uyku) ekSatir(ek, kutu('uyku'), 'Uyku', '', `${ondalik(w.uyku.saat)} saat`, () => { w.uyku = null; });
    if (ek.childElementCount) govde.append(ek); if (w.anlasilmayan?.length && w.durum !== 'uygulandi') govde.append(el('p', 'mb-gk-kalan', `Bunu anlayamadım: ${w.anlasilmayan.map((z) => `“${z}”`).join(', ')}. Adını başka türlü yazarsan eklerim.`));
    k.classList.toggle('yazildi', w.durum === 'uygulandi'); son.replaceChildren(); if (w.kalemler.length && w.durum !== 'vazgecildi') { const p = el('p', 'mb-gk-toplam', w.t === w.bugun ? 'Günün toplamı' : 'Dünün toplamı'); p.append(el('b', '', `${sayi(gunToplam(w.t).k + (w.durum === 'uygulandi' ? 0 : top))} kcal`)); son.append(p); if (kap) { kap._yenile(); son.append(kap); } }
    alt.replaceChildren(); not.textContent = w.durum === 'uygulandi' ? (yazili ||= yorum(w)) : '';
    if (bekler()) { const dolu = gunIslemleri(w).length > 0; const e = dugme('mb-w-ana', 'Kaydet', kaydet); e.disabled = !dolu; alt.append(dugme('mb-w-ikinci', 'Vazgeç', () => bitir('vazgecildi')), e); }
    else if (w.durum === 'uygulandi') { const t = el('span', 'mb-ey-tamam'); t.innerHTML = TIK; t.append(el('span', '', 'Kaydedildi')); alt.append(t); if (id && EY.geriVar(id)) alt.append(dugme('mb-w-ikinci', 'Geri al', geri)); }
  }
  // Kaydedilince satırlar sırayla yerine oturur; uzun günde toplam süre uzamaz, "hareketi azalt" açıksa belirt() hiç oynatmaz
  const yerles = () => { const l = [...govde.querySelectorAll('.mb-gk-satir')]; belirt([...l, son, not, alt], Math.min(70, 700 / (l.length + 3))); };
  const bitir = (d) => { w.durum = d; acik = -1; sakla(); ciz(); };
  function kaydet() { if (!bekler()) return; const r = EY.eylemUygula({ tur: 'toplu', gun: true, islemler: gunIslemleri(w) }, { id: w.eid }); if (!r.tamam) { not.textContent = EY.RED_METNI[r.neden] || EY.RED_METNI.bilinmeyen; return; } id = r.id; bitir('uygulandi'); yerles(); x.antik?.('zipla'); x.cipler?.(['Kaç kalorim kaldı?', 'Bugün ne yedim?', 'Suyum ne durumda?']); }
  function geri() { if (!id || !EY.geriVar(id) || !EY.geriAl(id)) return false; bitir('geriAlindi'); return true; }
  k._komut = { onayla() { if (!bekler()) return false; kaydet(); return w.durum === 'uygulandi'; }, vazgec() { if (!bekler()) return false; bitir('vazgecildi'); return true; }, geri };
  ciz(); return k;
}
