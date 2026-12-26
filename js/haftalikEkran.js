// Tarif kütüphanesi, haftalık menü ve alışveriş listesi ekranları.
import { store, anahtar, gun, uid, OGUNLER, tarihten } from './store.js';
import { kocKarti } from './kocKarti.js';
import { simgeKutusu } from './simgeler.js';
import { plan, gunlukSodyumSiniri, kayitModu, ogrenmeHaftasi } from './calc.js';
import {
  tarifler, tarifBul, anaTarifler, tarifKalemi, ETIKETLER, TURLER, PLAN_OGUNLER, TOLERANS,
  haftaBasi, planGunleri, besinAdi, malzemeAdi, otomatikDoldur, slotKcal, gunKcal, alisverisListesi, alisverisMetni, hafifSatiri,
} from './tarifler.js';
import { tarifDersKutusu } from './dersler.js';
import { tarifGorseli, yemekGorseli, TABAK_CIZIMI, fotoAltyazi, MALZEME_FOTOLARI, kalemGorseli } from './yemekGorsel.js';
import { kesirYaz } from './menuler.js';
import { alerjenYazi, icerikBul, tercihOku, tercihBos, tercihOzeti, tercihUyar } from './alerjen.js';
import { FOODS, ilkPorsiyon } from './foods.js';
import { eskiAd } from './yemekAd.js';
import { sayfaAc, ikon, esc, sayi, ondalik, sade, bildir, titret, tarihYaz, onayla, ayrinti, icGrup, GUN_KISA, renkStili, sepetCizimi, veriKutu } from './ui.js';

const OGUN_AD = Object.fromEntries(OGUNLER.map((o) => [o.id, o.ad]));
const GUN_AD = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const gunAdi = (a) => GUN_AD[tarihten(a).getDay()];
const etiketAd = (id) => ETIKETLER.find((e) => e.id === id)?.ad || id;
const sure = (t) => (t.sure ? `${t.sure} dk` : 'hazır');
const guvenliTaban = () => (store.get().profil?.cinsiyet === 'e' ? 1500 : 1200);
const menuEkrani = () => import('./menuEkran.js');
const klasikler = () => import('./yemekTarifleri.js').then((m) => m.YEMEK_TARIFLERI);
// Malzeme görselinden kurulan kapakta (js/yemekGorsel.js TARIF_VITRIN) yemeğin fotoğrafı sanılmasın
const gorselRozeti = (g) => (g?.temsili ? '<span class="ba-temsili">temsilî</span>' : g?.vitrin ? '<span class="ba-temsili">malzemeleri</span>' : '');

// ---------- Beslenme tercihi satırı (tarifler, menüler, haftalık menü) ----------
export function tercihDugmesi() {
  const t = tercihOku();
  return `<button type="button" class="metin-dugme yt-tercih" data-tercih aria-label="Beslenme tercihi${tercihBos(t) ? '' : `: ${esc(tercihOzeti(t))}`}">${ikon('yaprak', 'k')}<span>${tercihBos(t) ? 'Tercih' : esc(tercihOzeti(t))}</span></button>`;
}
// Sayı solda, tercih sağda: "94 tarif   Vegan, gluten yok"
// Öğünün yüzü: ilk tarifin fotoğrafı, yoksa tabak çizimi
const slotYuzu = (slot) => { const g = tarifGorseli(slot?.[0]?.t)?.kucuk; return `<span class="mn-yuz" aria-hidden="true">${g ? `<img src="${g}" alt="" loading="lazy">` : TABAK_CIZIMI}</span>`; };
export const sayiSatiri = (yazi) => `<div class="satir arasi yt-satir"><span class="ikincil" role="status">${yazi}</span>${tercihDugmesi()}</div>`;
export const tercihAc = (sonra) => menuEkrani().then((m) => m.tercihSayfasiAc(sonra));

// ---------- Plan durumu ----------
export function aktifPlan(a = anahtar()) {
  const p = store.get().haftalikPlan;
  if (!p?.gunler) return null;
  return planGunleri(p.bas).includes(a) || a < p.bas ? p : null;
}
export function planSlotu(a, o) {
  const p = aktifPlan(a);
  const slot = p?.gunler?.[a]?.[o];
  return slot?.length ? { slot, kayitli: !!p.kayit?.[`${a}|${o}`] } : null;
}
const slotOzet = (slot) => slot.map((x) => `${tarifBul(x.t)?.ad.replace(/ \(.*\)$/, '')}${x.m !== 1 ? ` ×${kesirYaz(x.m)}` : ''}`).join(' + ');
export { slotOzet, slotKcal };

export function planiKaydet(a, o) {
  const p = planSlotu(a, o);
  if (!p) return 0;
  const kalemler = p.slot.map((x) => ({ id: uid(), ...tarifKalemi(x.t, x.m, x.az) }));
  store.guncelle((s) => {
    gun(a).ogun[o].push(...kalemler);
    s.haftalikPlan.kayit = { ...(s.haftalikPlan.kayit || {}), [`${a}|${o}`]: true };
  });
  titret(15);
  bildir(`${OGUN_AD[o]} kaydedildi, ${sayi(kalemler.reduce((t, x) => t + x.k, 0))} kcal`);
  return kalemler.length;
}

function planOlustur(bas, tohum = 0) {
  const hedef = plan().hedef;
  const gunler = haftayiDoldur(bas, hedef, tohum);
  if (!gunler) { bildir('Bu tercihlere uyan tarif bir haftaya yetmiyor'); return false; }
  store.guncelle((s) => {
    const eski = s.haftalikPlan?.bas === bas ? s.haftalikPlan : null;
    s.haftalikPlan = { bas, tohum, hedef, gunler, kayit: eski?.kayit || {}, isaret: {} };
  });
  return true;
}
// Beslenme tercihine uyar, hiçbir gün güvenli alt sınırın (E 1500, K 1200) altında kalmaz
const haftayiDoldur = (bas, hedef, tohum) => otomatikDoldur(bas, hedef, tohum, gunlukSodyumSiniri(store.get().profil), tercihOku(), guvenliTaban());
const gunBos = (g) => !PLAN_OGUNLER.some((o) => g?.[o]?.length);
function bosGunleriDoldur() {
  const p = store.get().haftalikPlan, bugun = anahtar();
  const yeni = haftayiDoldur(p.bas, p.hedef, p.tohum || 0);
  if (!yeni) { bildir('Bu tercihlere uyan tarif bir haftaya yetmiyor'); return; }
  store.guncelle((s) => { for (const a of planGunleri(p.bas)) if (a >= bugun && gunBos(s.haftalikPlan.gunler[a])) s.haftalikPlan.gunler[a] = yeni[a]; });
}
// Hazır menü → haftanın bir günü. Haftalık menü yoksa yalnız o gün dolu bir hafta kurulur; kalanı ekranda tek dokunuşla dolar.
export function gunuPlanaKoy(tarih, slotlar, not = null) {
  const bas = haftaBasi(tarih);
  store.guncelle((s) => {
    if (s.haftalikPlan?.bas !== bas || !s.haftalikPlan.gunler) s.haftalikPlan = { bas, tohum: 0, hedef: plan().hedef, gunler: Object.fromEntries(planGunleri(bas).map((a) => [a, {}])), kayit: {}, isaret: {} };
    const p = s.haftalikPlan;
    p.gunler[tarih] = slotlar;
    p.kayit = Object.fromEntries(Object.entries(p.kayit || {}).filter(([k]) => !k.startsWith(tarih + '|')));
    p.not = { ...(p.not || {}) };
    if (not) p.not[tarih] = not; else delete p.not[tarih];
  });
}

// ---------- Tarif kütüphanesi ----------
// Klasikler: yemek kayıtlarının alışılmış hâlinin tarifi (js/yemekTarifleri.js); kartları besin ayrıntı sayfasını açar.
// sec verilirse (haftalık menüde tarif seçimi) yalnız hafif tarifler.
const besinBy = new Map(FOODS.map((f) => [f.id, f]));
let klasikListe = null;
async function klasikYukle() {
  if (klasikListe) return klasikListe;
  const K = await klasikler();
  klasikListe = Object.entries(K).map(([id, t]) => {
    const b = besinBy.get(id), g = ilkPorsiyon(b).g;
    return { id, ad: b.ad, sure: t.sure, k: (b.k * g) / 100, p: (b.p * g) / 100, malzemeler: t.malzemeler, icerik: icerikBul(t.malzemeler) };
  }).sort((x, y) => x.ad.localeCompare(y.ad, 'tr'));
  return klasikListe;
}
const tarifKarti = ({ id, ad, g, k, alt, klasik }) => `
      <button class="tarif-kart" ${klasik ? 'data-klasik' : 'data-tarif'}="${id}">
        <span class="tk-foto${g?.kucuk ? '' : ' bos'}">${g?.kucuk ? `<img src="${g.kucuk}" alt="${esc(g.alt || '')}" width="400" height="400" loading="lazy" decoding="async">` : TABAK_CIZIMI}<span class="tk-kcal">${sayi(k)} kcal</span>${gorselRozeti(g)}</span>
        <b>${esc(ad)}</b>
        <span class="tk-alt">${alt}</span>
      </button>`;

export function kutuphaneAc({ tarih = anahtar(), ogun = null, sec = null, tur = null } = {}) {
  let filtreTur = tur || 'hepsi';
  const filtre = new Set();
  let ara = '';
  const turler = [{ id: 'hepsi', ad: 'Tümü' }, ...TURLER, ...(sec ? [] : [{ id: 'klasik', ad: 'Klasikler' }])];
  const { sayfa, kapat } = sayfaAc({
    baslik: sec ? 'Tarif seç' : 'Tarifler',
    sinif: 'tam-boy as as-tarif',
    icerik: `<input class="girdi" type="search" placeholder="Tarif ya da malzeme ara" data-ara aria-label="Tarif ara">
      <div class="cip-sira" data-turler>${turler.map((t) => `<button class="cip" data-tarif-tur="${t.id}" aria-pressed="${t.id === filtreTur}">${t.ad}</button>`).join('')}</div>
      <div class="cip-sira" data-etiketler>${ETIKETLER.map((e) => `<button class="cip" data-etiket="${e.id}" aria-pressed="false">${e.ad}</button>`).join('')}</div>
      <div data-sayi></div>
      <div class="liste" data-liste></div>`,
  });
  const liste = sayfa.querySelector('[data-liste]');
  const q = () => sade(ara);
  const eslesir = (ad, malzemeler) => !ara || sade(ad).includes(q()) || malzemeler.some((x) => sade(besinAdi(x.fid)).includes(q()));
  const ciz = () => {
    const klasik = filtreTur === 'klasik';
    sayfa.querySelector('[data-etiketler]').hidden = klasik;
    const tercih = tercihOku();
    let kartlar;
    if (klasik) {
      if (!klasikListe) { klasikYukle().then(() => { if (filtreTur === 'klasik') ciz(); }); return; }
      kartlar = klasikListe.filter((t) => eslesir(`${t.ad} ${t.eski || eskiAd(t)}`, t.malzemeler) && tercihUyar(t.icerik, tercih))
        .map((t) => tarifKarti({ id: t.id, ad: t.ad, g: yemekGorseli(t.id), k: t.k, klasik: true, alt: `${t.sure} dk, ${ondalik(Math.round(t.p * 10) / 10)} g protein` }));
    } else {
      kartlar = (filtreTur === 'yan' ? tarifler().filter((t) => t.tur === 'yan') : anaTarifler())
        .filter((t) => filtreTur === 'hepsi' || t.tur === filtreTur)
        .filter((t) => !ogun || !sec || t.ogun.includes(ogun))
        .filter((t) => [...filtre].every((e) => t.etiket.includes(e)))
        .filter((t) => eslesir(`${t.ad} ${t.eski || eskiAd(t)}`, t.malzemeler) && tercihUyar(t.icerik, tercih))
        // KOC_PAKETI §5.1: iki sütunlu ızgara, 4:3 fotoğraf, köşede kcal; fotoğrafı olmayan tarifte tabak çizimi
        .map((t) => tarifKarti({ id: t.id, ad: t.ad, g: tarifGorseli(t.id), k: t.deger.k, alt: `${sure(t)}, ${ondalik(t.deger.p)} g protein` }));
    }
    sayfa.querySelector('[data-sayi]').innerHTML = sayiSatiri(`${kartlar.length} tarif`);
    liste.className = kartlar.length ? 'tarif-izgara' : 'liste';
    liste.innerHTML = kartlar.join('') || `<div class="bos-durum"><p>${ara ? `“${esc(ara)}” için tarif yok.` : 'Bu seçimde tarif yok.'}</p><button type="button" class="dugme ikincil-d kucuk-d" data-tarif-temizle>Tüm tarifleri göster</button></div>`;
    // "Yaptım" fotoğrafı olan tarifte kartta kullanıcının fotoğrafı
    if (kartlar.length && !klasik) import('./yaptim.js').then((Y) => Y.yaptimKartlari(liste)).catch(() => {});
  };
  sayfa.addEventListener('input', (e) => { if (e.target.matches('[data-ara]')) { ara = e.target.value.trim(); ciz(); } });
  sayfa.addEventListener('click', async (e) => {
    if (e.target.closest('[data-tercih]')) { tercihAc(ciz); return; }
    const tu = e.target.closest('[data-tarif-tur]');
    if (tu) { filtreTur = tu.dataset.tarifTur; sayfa.querySelectorAll('[data-tarif-tur]').forEach((b) => b.setAttribute('aria-pressed', b === tu)); ciz(); return; }
    const et = e.target.closest('[data-etiket]');
    if (et) { const id = et.dataset.etiket; if (!filtre.delete(id)) filtre.add(id); et.setAttribute('aria-pressed', filtre.has(id)); ciz(); return; }
    if (e.target.closest('[data-tarif-temizle]')) {
      ara = ''; sayfa.querySelector('[data-ara]').value = ''; filtre.clear(); filtreTur = 'hepsi';
      sayfa.querySelectorAll('[data-etiket]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      sayfa.querySelectorAll('[data-tarif-tur]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tarifTur === 'hepsi'));
      ciz(); return;
    }
    const kl = e.target.closest('[data-klasik]');
    if (kl) { besinSayfasi(kl.dataset.klasik, { tarih, ogun }); return; }
    const t = e.target.closest('[data-tarif]');
    if (t) tarifDetayAc(t.dataset.tarif, { tarih, ogun, sec: sec ? (id) => { kapat(); sec(id); } : null });
  });
  ciz();
}
// Yemek kaydının sayfası: tarifi ya da fotoğrafı varsa ayrıntı, yoksa porsiyon ekranı
export async function besinSayfasi(id, { tarih = anahtar(), ogun = null } = {}) {
  const b = besinBy.get(id);
  if (!b) return;
  const [Y, A] = await Promise.all([import('./yemekSec.js'), import('./besinAyrinti.js')]);
  const o = ogun || Y.ogunTahmin();
  if (A.ayrintiVar(b)) A.besinAyrintiAc(b, { tarih, ogun: o, porsiyonAc: Y.porsiyonAc }); else Y.porsiyonAc(b, { tarih, ogun: o });
}

// ---------- Alerjen satırı (tarif ve menü sayfası) ----------
export function alerjenSatiri(icerik) {
  const l = icerik.alerjen;
  return `<p class="yt-alerjen"><b>Alerjen</b><span>${l.length ? esc(alerjenYazi(l)) : 'yaygın alerjen yok'}${icerik.bilinmeyen.length ? ' (bir malzemenin içeriği bilinmiyor)' : ''}</span><small>Paketli malzemede etiketi de oku.</small></p>`;
}

// Koç paketi 1: "neden hafif" satırı ve aynı veriden hesaplanan karşılaştırma. Hafif olmayan tarifte
// (ev lahmacunu, ev çiğ köftesi) kart bunu açıkça söyler; yeşil "hafif" görünümü almaz.
function hafifKarti(t) {
  const h = hafifSatiri(t);
  if (!h) return '';
  const alt = h.kiyas ? `<p class="ikincil kucuk">${esc(h.kiyas)} Aynı besin verisinden hesaplandı.${h.varsayim ? ' ' + esc(h.varsayim) : ''}</p>` : '';
  return `<div class="oneri${h.hafif ? ' basari' : ''}" data-hafif="${h.hafif ? 'evet' : 'hayir'}">${ikon(h.hafif ? 'ampul' : 'bilgi')}<div><b>${esc(h.baslik)}</b><p>${esc(h.metin)}</p>${alt}</div></div>`;
}

const malzemeFotosu = (fid) => { const f = MALZEME_FOTOLARI.has(fid) ? fid : fid.replace(/-cig$/, ''); return MALZEME_FOTOLARI.has(f) ? `img/malzeme/${f}.webp` : yemekGorseli(fid)?.kucuk || null; };
export function tarifDetayAc(id, { tarih = anahtar(), ogun = null, sec = null } = {}) {
  const t = tarifBul(id);
  if (!t) return;
  if (t.besin) { besinSayfasi(t.besin, { tarih, ogun }); return; }
  const gorsel = tarifGorseli(t.id);
  let mik = 1;
  let hedefOgun = ogun || (t.ogun.includes('aksam') ? (new Date().getHours() < 15 ? 'ogle' : 'aksam') : t.ogun[0]);
  let yaptimBirak = null;
  const { sayfa, kapat } = sayfaAc({
    baslik: t.ad,
    sinif: 'tam-boy as as-tarif td-sayfa',
    onKapat: () => yaptimBirak?.(),
    icerik: `
      ${gorsel ? '' : `<figure class="ba-kapak bos" role="img" aria-label="Fotoğraf bekliyor">${TABAK_CIZIMI}<figcaption>Fotoğraf bekliyor</figcaption></figure>`}
      ${gorsel ? `<figure class="ba-kapak${gorsel.vitrin ? ' vitrin' : ''}">
        <img src="${gorsel.kapak}" alt="${esc(gorsel.alt)}" width="1200" height="1200" decoding="async" fetchpriority="high">
        ${gorselRozeti(gorsel)}
        ${gorsel.foto ? `<figcaption>${esc(fotoAltyazi(gorsel))}</figcaption>` : ''}
      </figure>` : ''}
      <div class="td-ust">
        <p class="td-kcal"><b>${sayi(t.deger.k)}</b><span>kcal</span><span class="ikincil">${sure(t)}, ${t.porsiyon} porsiyon</span></p>
        <div class="tr-makro">${[['Protein', t.deger.p, 'protein', 4], ['Karb.', t.deger.c, 'ekmek', 4], ['Yağ', t.deger.f, 'oruc', 9, 'su'], ['Lif', t.deger.l, 'yaprak', 2]].map(([ad, v, sm, kat, glif]) => veriKutu({ simge: sm, glif, ad, deger: ondalik(v), birim: 'g', oran: t.deger.k ? (v * kat) / t.deger.k : 0 })).join('')}</div>
        ${t.etiket.length ? `<p class="td-etiketler">${t.etiket.map((x) => `<span>${etiketAd(x)}</span>`).join('')}</p>` : ''}
      </div>
      ${alerjenSatiri(t.icerik)}
      <section><h3 class="pl-baslik">Malzemeler</h3><div class="td-malzeme">${t.malzemeler.map((x) => { const f = malzemeFotosu(x.fid); return `<div><b>${esc(malzemeAdi(x.fid))}</b>${f ? `<img src="${f}" alt="" width="46" height="46" loading="lazy">` : ''}<span class="td-gr">${sayi(x.g)} g${x.o && x.o !== `${x.g} g` ? `<small>${esc(x.o)}</small>` : ''}</span></div>`; }).join('')}</div></section>
      ${t.adimlar.length ? `<section><h3 class="pl-baslik">Yapılışı</h3><ol class="td-adimlar">${t.adimlar.map((a, i) => `<li class="rk" style="${renkStili('tencere')}"><b aria-hidden="true">${i + 1}</b><p>${esc(a)}</p></li>`).join('')}</ol></section>` : ''}
      <div class="yt-ikili">
        ${t.adimlar.length ? `<button class="dugme ikincil-d" data-adim-adim>${ikon('kitap', 'k')} Adım adım</button>` : ''}
        <button class="dugme ikincil-d" data-alisa>${ikon('liste', 'k')} Listeye ekle</button>
      </div>
      ${(() => {
        const ic = `${hafifKarti(t)}${t.not ? `<p>${esc(t.not)}</p>` : ''}${tarifDersKutusu(t.id)}`;
        return ic ? ayrinti(`<div class="yigin">${ic}</div>`, 'Püf noktası') : '';
      })()}
      <div data-gecen-menuler></div>
      ${sec ? `<button class="dugme tam" data-sec>${ikon('tamam', 'k')} Plana koy</button>` : `
        <div class="td-ekle rk" style="${renkStili('tencere')}">
          <div class="bolumlu ogun-secici" role="group" aria-label="Öğün">${OGUNLER.map((o) => `<button class="cip" data-ogun="${o.id}" aria-pressed="${o.id === hedefOgun}">${o.ad}</button>`).join('')}</div>
          <div class="adimlayici"><button class="ikon-dugme" data-mik="-0.5" aria-label="Azalt">−</button><b data-mik-yaz>1 porsiyon</b><button class="ikon-dugme" data-mik="0.5" aria-label="Artır">+</button></div>
          <p><b data-kcal>${sayi(t.deger.k)}</b> kcal</p>
          <button class="dugme tam" data-ekle>${ikon('arti', 'k')} Öğüne ekle</button>
        </div>`}`,
  });
  const kapakEl = sayfa.querySelector('.ba-kapak');
  if (!sec) menuEkrani().then((M) => M.gecenMenuler(sayfa.querySelector('[data-gecen-menuler]'), t.id, tarih)).catch(() => {});
  if (kapakEl) import('./yaptim.js').then((Y) => { yaptimBirak = Y.yaptimBagla(kapakEl, 't:' + t.id); }).catch(() => {});
  sayfa.addEventListener('click', async (e) => {
    if (e.target.closest('[data-sec]')) { kapat(); sec(t.id); return; }
    if (e.target.closest('[data-alisa]')) { alisveriseEkle([{ t: t.id, m: t.porsiyon }], t.ad); return; }
    if (e.target.closest('[data-adim-adim]')) { (await import('./besinAyrinti.js')).tarifAdimAdimAc(t, mik); return; }
    const o = e.target.closest('[data-ogun]');
    if (o) { hedefOgun = o.dataset.ogun; sayfa.querySelectorAll('[data-ogun]').forEach((b) => b.setAttribute('aria-pressed', b === o)); return; }
    const mk = e.target.closest('[data-mik]');
    if (mk) {
      mik = Math.min(4, Math.max(0.5, mik + +mk.dataset.mik));
      sayfa.querySelector('[data-mik-yaz]').textContent = `${ondalik(mik)} porsiyon`;
      sayfa.querySelector('[data-kcal]').textContent = sayi(t.deger.k * mik);
      return;
    }
    if (e.target.closest('[data-ekle]')) {
      store.guncelle(() => { gun(tarih).ogun[hedefOgun].push({ id: uid(), ...tarifKalemi(t.id, mik) }); });
      titret(15);
      bildir(`${OGUN_AD[hedefOgun]}: ${t.ad} eklendi`);
      kapat();
    }
  });
}

// ---------- Haftalık menü ----------
export function haftalikMenuAc() {
  const bugun = anahtar();
  const { sayfa } = sayfaAc({ baslik: 'Haftalık menü', sinif: 'tam-boy as as-menu', icerik: '<div class="yigin" data-h></div>' });
  const kok = sayfa.querySelector('[data-h]');
  const ciz = () => {
    const p = aktifPlan(bugun);
    const hedef = plan().hedef;
    // Sıra 10 (Paket 2 K3 önerisi, "1. hafta tonu"; A4): öğrenme haftasında hedef 2. haftada başlar, menü ≈N ile anlatılır
    const ilkHafta = !kayitModu() && ogrenmeHaftasi(bugun);
    if (!p) {
      // Boş durum: Denetim 8 / C45 — renkli blok önizlemesi (iskelet yükleniyor gibi duruyordu) yerine net boş durum:
      // simge, "Henüz menü yok", tek cümle ve "Otomatik doldur"; altında gerçek bir örnek gün (kaydedilmez)
      const bas = haftaBasi(bugun);
      const gunler = planGunleri(bas);
      const onizleme = haftayiDoldur(bas, hedef, 0) || {};
      const ornekA = gunler.find((a) => a >= bugun) || gunler[0];
      const ornek = onizleme[ornekA] || {};
      kok.innerHTML = `
        <section class="kart duz menu-bos" data-menu-bos>
          <div class="mn-tabaklar" aria-hidden="true">${gunler.map((a) => tarifGorseli(onizleme[a]?.ogle?.[0]?.t)?.kucuk).filter(Boolean).slice(0, 5).map((g) => `<img src="${g}" alt="">`).join('')}</div>
          <h3>Henüz menü yok</h3>
          <p class="ikincil">7 gün, her gün ${kayitModu() ? `${sayi(hedef)} kcal harcamana` : ilkHafta ? `≈${sayi(hedef)} kcal, 2. haftadaki hedefine` : `${sayi(hedef)} kcal hedefine`} yakın.</p>
          <button class="dugme tam buyuk-dugme" data-doldur>${ikon('yildiz', 'k')} Otomatik doldur</button>
        </section>
        ${sayiSatiri('')}
        ${alisEk().length ? `<button class="dugme ikincil-d tam" data-alisveris>${ikon('liste', 'k')} Alışveriş listesi</button>` : ''}
        <section class="plan-gun ornek"><div class="satir arasi"><b>Örnek gün, ${gunAdi(ornekA)}</b><span class="rozet notr">${sayi(gunKcal(ornek))} kcal</span></div>
          ${PLAN_OGUNLER.map((o) => `<div class="plan-slot"><div class="plan-slot-ac">${slotYuzu(ornek[o])}<span class="plan-ogun">${OGUN_AD[o]}</span><span class="esnek">${(ornek[o] || []).length ? esc(slotOzet(ornek[o])) : '<i class="ikincil">Boş</i>'}</span><small>${sayi(slotKcal(ornek[o] || []))}</small></div></div>`).join('')}</section>`;
      return;
    }
    const gunler = planGunleri(p.bas);
    const tercih = tercihOku();
    const uymayan = tercihBos(tercih) ? 0 : gunler.filter((a) => a >= bugun).reduce((n, a) => n + PLAN_OGUNLER.filter((o) => (p.gunler[a]?.[o] || []).some((x) => !tercihUyar(tarifBul(x.t)?.icerik || { alerjen: [], bilinmeyen: ['?'] }, tercih))).length, 0);
    const bosVar = gunler.some((a) => a >= bugun && gunBos(p.gunler[a]));
    kok.innerHTML = `
      ${sayiSatiri(`${tarihYaz(p.bas, true)} – ${tarihYaz(gunler[6], true)}, ${kayitModu() ? `harcama ${sayi(p.hedef)}` : ilkHafta ? `2. haftadan hedef ≈${sayi(p.hedef)}` : `hedef ${sayi(p.hedef)}`} kcal`)}
      ${Math.abs(p.hedef - hedef) > hedef * TOLERANS ? kocKarti({ seviye: 'bilgi', simge: 'takvimOnay', ust: 'Menü', baslik: kayitModu() ? `Harcaman ${sayi(hedef)} kcal oldu` : `Hedefin ${sayi(hedef)} kcal oldu`, kompakt: true, metin: kayitModu() ? 'Menüyü yeni harcamana göre yeniden doldurabilirsin.' : 'Menüyü yeni hedefe göre yeniden doldurabilirsin.' }) : ''}
      ${uymayan ? kocKarti({ seviye: 'bilgi', simge: 'takvimOnay', ust: 'Menü', baslik: `${uymayan} öğün tercihine uymuyor`, kompakt: true, metin: 'Yenile ile hafta yeniden dolar.' }) : ''}
      ${bosVar ? `<button class="dugme tam" data-bos-doldur>${ikon('yildiz', 'k')} Boş günleri doldur</button>` : ''}
      <div class="satir" style="gap:var(--b-2)">
        <button class="dugme ikincil-d esnek" data-doldur>${ikon('yenile', 'k')} Yenile</button>
        <button class="dugme ${bosVar ? 'ikincil-d ' : ''}esnek" data-alisveris>${ikon('liste', 'k')} Alışveriş</button>
      </div>
      ${gunler.map((a) => {
        const g = p.gunler[a] || {};
        const k = gunKcal(g);
        const sap = (k - p.hedef) / p.hedef;
        if (gunBos(g)) return `<section class="plan-gun ${a === bugun ? 'bugun' : ''} ${a < bugun ? 'gecmis' : ''}"><div class="satir arasi"><b>${gunAdi(a)} <span class="ikincil kucuk">${tarihYaz(a, true)}</span></b>${a < bugun ? '<span class="ikincil kucuk">Boş</span>' : `<button class="dugme kucuk-d ikincil-d" data-menu-sec="${a}">Menü seç</button>`}</div></section>`;
        return `<section class="plan-gun ${a === bugun ? 'bugun' : ''} ${a < bugun ? 'gecmis' : ''}">
          <div class="satir arasi"><b>${gunAdi(a)} <span class="ikincil kucuk">${tarihYaz(a, true)}</span></b>
            <span class="rozet ${Math.abs(sap) > TOLERANS ? 'uyari' : 'notr'}">${sayi(k)} kcal</span></div>
          ${PLAN_OGUNLER.map((o) => {
            const s = g[o] || [];
            const kayitli = p.kayit?.[`${a}|${o}`];
            return `<div class="plan-slot">
              <button class="plan-slot-ac" data-slot="${a}|${o}">${slotYuzu(s)}<span class="plan-ogun">${OGUN_AD[o]}</span><span class="esnek">${s.length ? esc(slotOzet(s)) : '<i class="ikincil">Boş</i>'}</span><small>${sayi(slotKcal(s))}</small></button>
              ${a === bugun && s.length ? (kayitli ? `<span class="rozet" role="img" aria-label="Kaydedildi">${ikon('tamam', 'k')}</span>` : `<button class="ikon-dugme ps-ekle" data-kaydet="${o}" aria-label="${OGUN_AD[o]}: bugüne kaydet">${ikon('arti', 'k')}</button>`) : ''}
            </div>`;
          }).join('')}
          ${p.not?.[a] ? `<p class="ikincil kucuk">${esc(p.not[a])}</p>` : ''}
        </section>`;
      }).join('')}
      <button class="metin-dugme soluk-d" data-temizle>Menüyü sil</button>`;
  };
  kok.addEventListener('click', async (e) => {
    if (e.target.closest('[data-doldur]')) {
      const p = store.get().haftalikPlan;
      const bas = aktifPlan(bugun)?.bas || haftaBasi(bugun);
      if (aktifPlan(bugun) && !(await onayla('Yaptığın değişiklikler kaybolur.', { baslik: 'Menü yeniden doldurulsun mu?', evet: 'Yeniden doldur' }))) return;
      if (planOlustur(bas, (p?.bas === bas ? (p.tohum || 0) + 1 : 0))) bildir('Haftalık menü hazır');
      ciz();
      return;
    }
    if (e.target.closest('[data-alisveris]')) { alisverisAc(); return; }
    if (e.target.closest('[data-tercih]')) { tercihAc(ciz); return; }
    if (e.target.closest('[data-bos-doldur]')) { bosGunleriDoldur(); ciz(); return; }
    const ms = e.target.closest('[data-menu-sec]');
    if (ms) { (await menuEkrani()).menuListesiAc(ms.dataset.menuSec, { plana: ciz }); return; }
    if (e.target.closest('[data-temizle]')) {
      if (await onayla('Kaydettiğin öğünler silinmez.', { baslik: 'Haftalık menü silinsin mi?', evet: 'Sil' })) { store.guncelle((s) => { delete s.haftalikPlan; }); ciz(); }
      return;
    }
    const kd = e.target.closest('[data-kaydet]');
    if (kd) { planiKaydet(bugun, kd.dataset.kaydet); ciz(); return; }
    const sl = e.target.closest('[data-slot]');
    if (sl) { const [a, o] = sl.dataset.slot.split('|'); slotDuzenleAc(a, o, ciz); }
  });
  ciz();
}

function slotDuzenleAc(a, o, sonra) {
  const { sayfa, kapat } = sayfaAc({ baslik: `${gunAdi(a)}, ${OGUN_AD[o]}`, sinif: 'as as-menu', icerik: '<div class="yigin" data-s></div>', onKapat: sonra });
  const kok = sayfa.querySelector('[data-s]');
  const slot = () => store.get().haftalikPlan.gunler[a][o] || [];
  const degistir = (fn) => store.guncelle((s) => { s.haftalikPlan.gunler[a][o] = fn([...(s.haftalikPlan.gunler[a][o] || [])].map((x) => ({ ...x }))); });
  const ciz = () => {
    const s = slot();
    const hedef = store.get().haftalikPlan.hedef;
    const gk = gunKcal(store.get().haftalikPlan.gunler[a]);
    kok.innerHTML = `
      <div>${s.map((x, i) => {
        const t = tarifBul(x.t), f = (tarifGorseli(x.t) || yemekGorseli(x.t))?.kucuk;
        return `<div class="sd-kutu rk" style="${renkStili('haftalik')}">
          <button class="sd-bak" data-bak="${x.t}">${f ? `<img src="${f}" alt="" width="64" height="64">` : '<i></i>'}<span><b>${esc(t.ad)}</b><span>${sayi(t.deger.k * x.m)} kcal, ${ondalik(t.deger.p * x.m)} g protein</span></span></button>
          <div class="adimlayici"><button class="ikon-dugme" data-m="${i}|-0.5" aria-label="Azalt">−</button><b>${ondalik(x.m)}<span class="birim">porsiyon</span></b><button class="ikon-dugme" data-m="${i}|0.5" aria-label="Artır">+</button></div>
        </div>`;
      }).join('') || '<div class="bos-durum">Boş</div>'}</div>
      <p class="sd-toplam rk" style="${renkStili('ogun')}"><i class="pg-dolu" style="--o:${Math.min(100, Math.round((gk / hedef) * 100))}%" aria-hidden="true"></i>Gün toplamı ${sayi(gk)} / ${sayi(hedef)} kcal${Math.abs(gk - hedef) > hedef * TOLERANS ? (kayitModu() ? ', harcamandan %5\'ten fazla uzak' : ', hedeften %5\'ten fazla uzak') : ''}</p>
      <div class="ikili-eylem">
        <button class="dugme ikincil-d" data-ekle>${ikon('arti', 'k')} Tarif ekle</button>
        ${s.length ? `<button class="dugme hayalet" data-ana>Ana tarifi değiştir</button>` : ''}
      </div>
      <button class="dugme tam" data-kapat>${ikon('tamam', 'k')} Tamam</button>`;
  };
  kok.addEventListener('click', (e) => {
    const m = e.target.closest('[data-m]');
    if (m) {
      const [i, d] = m.dataset.m.split('|');
      degistir((s) => { s[+i].m = Math.round((s[+i].m + +d) * 2) / 2; return s.filter((x) => x.m > 0); });
      ciz();
      return;
    }
    const b = e.target.closest('[data-bak]');
    if (b) { tarifDetayAc(b.dataset.bak, { sec: null, ogun: o, tarih: a }); return; }
    if (e.target.closest('[data-ekle]')) { kutuphaneAc({ ogun: o, sec: (id) => { degistir((s) => [...s, { t: id, m: 1 }]); ciz(); } }); return; }
    if (e.target.closest('[data-ana]')) {
      const ilk = tarifBul(slot()[0].t), ilkTur = ilk.besin ? null : ilk.tur;
      kutuphaneAc({ ogun: o, tur: ilkTur, sec: (id) => {
        // Yeni ana tarif eskisinin kalorisini korusun (yarım porsiyon adımlarıyla)
        degistir((s) => {
          const eskiK = s[0] ? tarifBul(s[0].t).deger.k * s[0].m : 0;
          const m = eskiK ? Math.min(2.5, Math.max(0.5, Math.round((eskiK / tarifBul(id).deger.k) * 2) / 2)) : 1;
          return [{ t: id, m }, ...s.slice(1)];
        });
        ciz();
      } });
      return;
    }
    if (e.target.closest('[data-kapat]')) kapat();
  });
  ciz();
}

// ---------- Alışveriş listesi ----------
// Tek liste: haftalık menünün günleri ve kullanıcının tariften ya da hazır menüden eklediği yemekler
// (s.alisveris = { ek: [{ ad, l: [{ t, m }] }], isaret }). Miktarlar birleşir; işaretler plan varsa planda, yoksa burada.
export const alisEk = (s = store.get()) => (Array.isArray(s.alisveris?.ek) ? s.alisveris.ek.filter((x) => x?.l?.length) : []);
export function alisveriseEkle(l, ad) {
  store.guncelle((s) => { s.alisveris = { isaret: s.alisveris?.isaret || {}, ek: [...alisEk(s), { ad, l: l.map(({ t, m }) => ({ t, m })) }].slice(-30) }; });
  titret(15);
  bildir(`${ad} alışveriş listesine eklendi`, { eylem: { ad: 'Listeyi aç', calistir: alisverisAc } });
}
export async function alisverisAc() {
  const klasik = await klasikler().catch(() => null);
  const bugun = anahtar();
  const plani = () => aktifPlan(bugun);
  let kapsam = plani() && bugun > plani().bas ? 'kalan' : 'hepsi';
  const { sayfa, kapat } = sayfaAc({ baslik: 'Alışveriş listesi', sinif: 'tam-boy as as-magaza alis-sayfa', icerik: '<div class="yigin" data-a></div>' });
  const kok = sayfa.querySelector('[data-a]');
  const isaretOku = () => (plani() ? store.get().haftalikPlan.isaret : store.get().alisveris?.isaret) || {};
  const listele = () => {
    const p = plani();
    const gunler = { ...(p ? Object.fromEntries(planGunleri(p.bas).filter((a) => kapsam === 'hepsi' || a >= bugun).map((a) => [a, p.gunler[a] || {}])) : {}),
      ...Object.fromEntries(alisEk().map((x, i) => [`ek${i}`, { ara: x.l }])) };
    return alisverisListesi(gunler, Object.keys(gunler), klasik);
  };
  const ciz = () => {
    const isaret = isaretOku(), liste = listele(), ek = alisEk();
    const toplam = liste.reduce((t, r) => t + r.kalemler.length, 0);
    const alinan = liste.reduce((t, r) => t + r.kalemler.filter((k) => isaret[k.fid]).length, 0);
    kok.innerHTML = `
      ${plani() ? `<div class="cip-sira"><button class="cip" data-kapsam="hepsi" aria-pressed="${kapsam === 'hepsi'}">Tüm hafta</button><button class="cip" data-kapsam="kalan" aria-pressed="${kapsam === 'kalan'}">Bugünden itibaren</button></div>` : ''}
      ${ek.length ? `<div><p class="bolum-baslik">Eklediklerin</p><div class="yt-ekler">${ek.map((x, i) => `<button class="cip" data-ek-cikar="${i}" aria-label="${esc(x.ad)}, listeden çıkar">${esc(x.ad)}${ikon('kapat', 'k')}</button>`).join('')}</div></div>` : ''}
      ${toplam ? `<section class="pl-alis-ust rk" style="${renkStili('canta')}"><div><p><b>${sayi(alinan)}</b> / ${sayi(toplam)}</p><strong>alındı</strong></div>${sepetCizimi(alinan / toplam)}</section>` : ''}
      ${liste.map((r) => `<section><h3 class="pl-baslik">${r.ad}</h3><div class="pl-alis-izgara">${r.kalemler.map((k, i) => { const y = kalemGorseli({ id: k.fid }); return `
        <label class="pl-alis alis-oge${y ? '' : ' yazi'}${r.kalemler.length % 2 && i === r.kalemler.length - 1 ? ' uzun' : ''} ${isaret[k.fid] ? 'alindi' : ''}">${y ? `<span class="pl-alis-foto n1" aria-hidden="true"><img src="${y}" alt="" width="96" height="96" loading="lazy" decoding="async" onerror="this.remove()"></span>` : ''}
          <span class="al-yazi"><b>${esc(k.ad)}</b><small>${esc(k.metin)}</small></span><input type="checkbox" data-al="${k.fid}" ${isaret[k.fid] ? 'checked' : ''}><i class="pl-kutu" aria-hidden="true">${ikon('tamam', 'k')}</i></label>`; }).join('')}</div></section>`).join('') || `<div class="alis-bos rk" style="${renkStili('canta')}">${sepetCizimi(0)}<p>Listede bir şey yok.</p></div>
        <button type="button" class="dugme tam" data-bos-menu>Haftalık menü yap</button>
        <button type="button" class="dugme ikincil-d tam" data-bos-tarif>Tariflere bak</button>`}
      ${toplam ? `<button class="dugme tam" data-paylas>${ikon('paylas', 'k')} Paylaş (WhatsApp, not)</button>` : ''}`;
  };
  kok.addEventListener('change', (e) => {
    const c = e.target.closest('[data-al]');
    if (!c) return;
    const planda = !!plani();
    store.guncelle((s) => {
      const yer = planda ? s.haftalikPlan : (s.alisveris ||= { ek: [], isaret: {} });
      yer.isaret = { ...(yer.isaret || {}), [c.dataset.al]: c.checked };
    });
    const y = kok.closest('.sayfa-govde')?.scrollTop;
    ciz();
    if (y != null) kok.closest('.sayfa-govde').scrollTop = y;
  });
  kok.addEventListener('click', async (e) => {
    if (e.target.closest('[data-bos-menu]')) { kapat(); if (!document.querySelector('[data-alisveris]')) haftalikMenuAc(); return; }
    if (e.target.closest('[data-bos-tarif]')) { kapat(); kutuphaneAc(); return; }
    const k = e.target.closest('[data-kapsam]');
    if (k) { kapsam = k.dataset.kapsam; ciz(); return; }
    const ec = e.target.closest('[data-ek-cikar]');
    if (ec) {
      const once = alisEk();
      const ad = once[+ec.dataset.ekCikar]?.ad;
      store.guncelle((s) => { s.alisveris = { ...s.alisveris, ek: once.filter((_, i) => i !== +ec.dataset.ekCikar) }; });
      ciz();
      bildir(`${ad} listeden çıktı`, { geriAl: () => { store.guncelle((s) => { s.alisveris = { ...s.alisveris, ek: once }; }); if (kok.isConnected) ciz(); } });
      return;
    }
    if (e.target.closest('[data-paylas]')) {
      const metin = alisverisMetni(listele(), isaretOku());
      try {
        if (navigator.share) { await navigator.share({ title: 'Alışveriş listesi', text: metin }); return; }
        await navigator.clipboard.writeText(metin);
        bildir('Liste panoya kopyalandı');
      } catch (err) {
        if (err?.name !== 'AbortError') bildir('Paylaşılamadı');
      }
    }
  });
  ciz();
}
