// Tarif kütüphanesi, haftalık menü ve alışveriş listesi ekranları.
import { store, anahtar, gun, uid, OGUNLER, tarihten } from './store.js';
import { kocKarti } from './kocKarti.js';
import { simgeKutusu } from './simgeler.js';
import { plan, gunlukSodyumSiniri, kayitModu, ogrenmeHaftasi } from './calc.js';
import {
  tarifler, tarifBul, anaTarifler, tarifKalemi, ETIKETLER, TURLER, PLAN_OGUNLER, TOLERANS,
  haftaBasi, planGunleri, besinAdi, otomatikDoldur, slotKcal, gunKcal, alisverisListesi, alisverisMetni, hafifSatiri,
} from './tarifler.js';
import { tarifDersKutusu } from './dersler.js';
import { tarifGorseli, TABAK_CIZIMI, fotoAltyazi } from './yemekGorsel.js';
import { sayfaAc, ikon, esc, sayi, ondalik, bildir, titret, tarihYaz, devami, onayla, GUN_KISA } from './ui.js';

const OGUN_AD = Object.fromEntries(OGUNLER.map((o) => [o.id, o.ad]));
const GUN_AD = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const gunAdi = (a) => GUN_AD[tarihten(a).getDay()];
const etiketAd = (id) => ETIKETLER.find((e) => e.id === id)?.ad || id;
const sure = (t) => (t.sure ? `${t.sure} dk` : 'hazır');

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
const slotOzet = (slot) => slot.map((x) => `${tarifBul(x.t)?.ad.replace(/ \(.*\)$/, '')}${x.m !== 1 ? ` ×${ondalik(x.m)}` : ''}`).join(' + ');
export { slotOzet, slotKcal };

export function planiKaydet(a, o) {
  const p = planSlotu(a, o);
  if (!p) return 0;
  const kalemler = p.slot.map((x) => ({ id: uid(), ...tarifKalemi(x.t, x.m) }));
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
  store.guncelle((s) => {
    const eski = s.haftalikPlan?.bas === bas ? s.haftalikPlan : null;
    s.haftalikPlan = { bas, tohum, hedef, gunler: otomatikDoldur(bas, hedef, tohum, gunlukSodyumSiniri(s.profil)), kayit: eski?.kayit || {}, isaret: {} };
  });
}

// ---------- Tarif kütüphanesi ----------
export function kutuphaneAc({ tarih = anahtar(), ogun = null, sec = null, tur = null } = {}) {
  let filtreTur = tur || 'hepsi';
  let filtreEtiket = null;
  let ara = '';
  const { sayfa, kapat } = sayfaAc({
    baslik: sec ? 'Tarif seç' : 'Hafif tarifler',
    sinif: 'tam-boy',
    icerik: `<input class="girdi" type="search" placeholder="Tarif ya da malzeme ara" data-ara aria-label="Tarif ara">
      <div class="cip-sira" data-turler>${[{ id: 'hepsi', ad: 'Tümü' }, ...TURLER].map((t) => `<button class="cip" data-tarif-tur="${t.id}" aria-pressed="${t.id === filtreTur}">${t.ad}</button>`).join('')}</div>
      <div class="cip-sira" data-etiketler>${ETIKETLER.map((e) => `<button class="cip" data-etiket="${e.id}" aria-pressed="false">${e.ad}</button>`).join('')}</div>
      <div class="liste" data-liste></div>
      <p class="ikincil kucuk">Değerler malzemelerden tarif hesaplayıcıyla hesaplandı; tencereye giren yağ dahil. Tuz malzemede yazan kadar; baharat eklenmedi.</p>`,
  });
  const liste = sayfa.querySelector('[data-liste]');
  const ciz = () => {
    const q = ara.toLocaleLowerCase('tr');
    const l = (filtreTur === 'yan' ? tarifler().filter((t) => t.tur === 'yan') : anaTarifler())
      .filter((t) => filtreTur === 'hepsi' || t.tur === filtreTur)
      .filter((t) => !ogun || !sec || t.ogun.includes(ogun))
      .filter((t) => !filtreEtiket || t.etiket.includes(filtreEtiket))
      .filter((t) => !q || t.ad.toLocaleLowerCase('tr').includes(q) || t.malzemeler.some((x) => x.fid.includes(q)));
    // KOC_PAKETI §5.1: iki sütunlu ızgara, 4:3 fotoğraf, köşede kcal; fotoğrafı olmayan tarifte tabak çizimi
    liste.className = l.length ? 'tarif-izgara' : 'liste';
    liste.innerHTML = l.length ? l.map((t) => {
      const g = tarifGorseli(t.id);
      return `
      <button class="tarif-kart" data-tarif="${t.id}">
        <span class="tk-foto${g ? '' : ' bos'}">${g ? `<img src="${g.kucuk}" alt="${esc(g.alt)}" width="400" height="400" loading="lazy" decoding="async">` : TABAK_CIZIMI}<span class="tk-kcal">${sayi(t.deger.k)} kcal</span>${g?.temsili ? '<span class="ba-temsili">temsilî</span>' : ''}</span>
        <b>${esc(t.ad)}</b>
        <span class="tk-alt">${sure(t)}, ${ondalik(t.deger.p)} g protein</span>
      </button>`;
    }).join('') : '<div class="bos-durum">Bu filtrede tarif yok.</div>';
    // "Yaptım" fotoğrafı olan tarifte kartta kullanıcının fotoğrafı
    if (l.length) import('./yaptim.js').then((Y) => Y.yaptimKartlari(liste)).catch(() => {});
  };
  sayfa.addEventListener('input', (e) => { if (e.target.matches('[data-ara]')) { ara = e.target.value.trim(); ciz(); } });
  sayfa.addEventListener('click', (e) => {
    const tu = e.target.closest('[data-tarif-tur]');
    if (tu) { filtreTur = tu.dataset.tarifTur; sayfa.querySelectorAll('[data-tarif-tur]').forEach((b) => b.setAttribute('aria-pressed', b === tu)); ciz(); return; }
    const et = e.target.closest('[data-etiket]');
    if (et) { filtreEtiket = filtreEtiket === et.dataset.etiket ? null : et.dataset.etiket; sayfa.querySelectorAll('[data-etiket]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.etiket === filtreEtiket)); ciz(); return; }
    const t = e.target.closest('[data-tarif]');
    if (t) tarifDetayAc(t.dataset.tarif, { tarih, ogun, sec: sec ? (id) => { kapat(); sec(id); } : null });
  });
  ciz();
}

// Koç paketi 1: "neden hafif" satırı ve aynı veriden hesaplanan karşılaştırma. Hafif olmayan tarifte
// (ev lahmacunu, ev çiğ köftesi) kart bunu açıkça söyler; yeşil "hafif" görünümü almaz.
function hafifKarti(t) {
  const h = hafifSatiri(t);
  if (!h) return '';
  const alt = h.kiyas ? `<p class="ikincil kucuk">${esc(h.kiyas)} Aynı besin verisinden hesaplandı.${h.varsayim ? ' ' + esc(h.varsayim) : ''}</p>` : '';
  return `<div class="oneri${h.hafif ? ' basari' : ''}" data-hafif="${h.hafif ? 'evet' : 'hayir'}">${ikon(h.hafif ? 'ampul' : 'bilgi')}<div><b>${esc(h.baslik)}</b><p>${esc(h.metin)}</p>${alt}</div></div>`;
}

export function tarifDetayAc(id, { tarih = anahtar(), ogun = null, sec = null } = {}) {
  const t = tarifBul(id);
  if (!t) return;
  const gorsel = tarifGorseli(t.id);
  let mik = 1;
  let hedefOgun = ogun || (t.ogun.includes('aksam') ? (new Date().getHours() < 15 ? 'ogle' : 'aksam') : t.ogun[0]);
  let yaptimBirak = null;
  const { sayfa, kapat } = sayfaAc({
    baslik: t.ad,
    sinif: 'tam-boy',
    onKapat: () => yaptimBirak?.(),
    icerik: `
      ${gorsel ? '' : `<figure class="ba-kapak bos" role="img" aria-label="Fotoğraf bekliyor">${TABAK_CIZIMI}<figcaption>Fotoğraf bekliyor</figcaption></figure>`}
      ${gorsel ? `<figure class="ba-kapak">
        <img src="${gorsel.kapak}" alt="${esc(gorsel.alt)}" width="1200" height="1200" decoding="async" fetchpriority="high">
        ${gorsel.temsili ? '<span class="ba-temsili">temsilî</span>' : ''}
        ${gorsel.foto ? `<figcaption>${esc(fotoAltyazi(gorsel))}</figcaption>` : ''}
      </figure>` : ''}
      <div class="tarif-ust">
        <div><span class="buyuk-sayi">${ondalik(t.deger.p)}</span><span class="birim">g protein / porsiyon</span></div>
        <div class="istatistik">
          <div><div class="etiket">Kalori</div><div class="deger">${sayi(t.deger.k)} kcal</div></div>
          <div><div class="etiket">Lif</div><div class="deger">${ondalik(t.deger.l)} g</div></div>
          <div><div class="etiket">Süre</div><div class="deger">${sure(t)}</div></div>
          <div><div class="etiket">Tarif</div><div class="deger">${t.porsiyon} porsiyon</div></div>
        </div>
      </div>
      ${t.etiket.length ? `<div class="satir" style="gap:var(--b-2);flex-wrap:wrap">${t.etiket.map((e) => `<span class="rozet notr">${etiketAd(e)}</span>`).join('')}</div>` : ''}
      ${hafifKarti(t)}
      ${t.not ? `<div class="oneri basari">${ikon('ampul')}<div><p>${esc(t.not)}</p></div></div>` : ''}
      <div><p class="bolum-baslik">Malzemeler (${t.porsiyon} porsiyon)</p>
        <ul class="malzeme-liste">${t.malzemeler.map((x) => `<li><span>${esc(x.o || '')}</span><b>${esc(besinAdi(x.fid))}</b><small>${sayi(x.g)} g</small></li>`).join('')}</ul>
        <p class="ikincil kucuk">1 porsiyon ≈ ${sayi(t.porsiyonG)} g (çiğ malzeme ağırlığı; pişince su kaybı/kazancı olur).</p></div>
      ${t.adimlar.length ? `<div><p class="bolum-baslik">Yapılışı</p>${t.adimlar.map((a, i) => `<div class="rehber-adim"><span class="no">${i + 1}</span><p>${esc(a)}</p></div>`).join('')}
        <button class="dugme ikincil-d tam" data-adim-adim style="margin-top:var(--b-3)">${ikon('kitap', 'k')} Adım adım pişir</button></div>` : ''}
      ${tarifDersKutusu(t.id)}
      ${sec ? `<button class="dugme tam" data-sec>${ikon('tamam', 'k')} Plana koy</button>` : `
        <div class="kart duz yigin" style="gap:var(--b-3)">
          <div class="bolumlu ogun-secici" role="group" aria-label="Öğün">${OGUNLER.map((o) => `<button class="cip" data-ogun="${o.id}" aria-pressed="${o.id === hedefOgun}">${o.ad}</button>`).join('')}</div>
          <div class="satir arasi">
            <div class="adimlayici"><button class="ikon-dugme" data-mik="-0.5" aria-label="Azalt">−</button><b data-mik-yaz>1 porsiyon</b><button class="ikon-dugme" data-mik="0.5" aria-label="Artır">+</button></div>
            <span class="kucuk"><b data-kcal>${sayi(t.deger.k)}</b> kcal</span>
          </div>
          <button class="dugme tam" data-ekle>${ikon('arti', 'k')} Öğüne ekle</button>
        </div>`}`,
  });
  const kapakEl = sayfa.querySelector('.ba-kapak');
  if (kapakEl) import('./yaptim.js').then((Y) => { yaptimBirak = Y.yaptimBagla(kapakEl, 't:' + t.id); }).catch(() => {});
  sayfa.addEventListener('click', async (e) => {
    if (e.target.closest('[data-sec]')) { kapat(); sec(t.id); return; }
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
  const { sayfa } = sayfaAc({ baslik: 'Haftalık menü', sinif: 'tam-boy', icerik: '<div class="yigin" data-h></div>' });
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
      const onizleme = otomatikDoldur(bas, hedef, 0, gunlukSodyumSiniri(store.get().profil));
      const ornekA = gunler.find((a) => a >= bugun) || gunler[0];
      const ornek = onizleme[ornekA] || {};
      kok.innerHTML = `
        <section class="kart duz menu-bos" data-menu-bos>
          ${simgeKutusu('haftalik', 56)}
          <h3>Henüz menü yok</h3>
          <p class="ikincil">${tarifler().length} hafif tariften 7 günlük menü: her gün ${kayitModu() ? `${sayi(hedef)} kcal harcamana` : ilkHafta ? `≈${sayi(hedef)} kcal, 2. haftadaki hedefine` : `${sayi(hedef)} kcal hedefine`} ±%5 yakın. Alışveriş listesi kendiliğinden çıkar.</p>
          <button class="dugme tam buyuk-dugme" data-doldur>${ikon('yildiz', 'k')} Otomatik doldur</button>
        </section>
        <section class="plan-gun ornek"><div class="satir arasi"><b>Örnek gün, ${gunAdi(ornekA)}</b><span class="rozet notr">${sayi(gunKcal(ornek))} kcal</span></div>
          ${PLAN_OGUNLER.map((o) => `<div class="plan-slot"><div class="plan-slot-ac"><span class="plan-ogun">${OGUN_AD[o]}</span><span class="esnek">${(ornek[o] || []).length ? esc(slotOzet(ornek[o])) : '<i class="ikincil">Boş</i>'}</span><small>${sayi(slotKcal(ornek[o] || []))}</small></div></div>`).join('')}
          <p class="ikincil kucuk">Beğenmediğin öğünü değiştirirsin; plan günü gelince öğünü tek dokunuşla kaydedersin.</p></section>
        <p class="ikincil kucuk">Pazar hazırlık günü: baklagili haşla, tavuğu marine et, sebzeyi doğra. Hafta içi yemek 15 dakikaya iner.</p>`;
      return;
    }
    const gunler = planGunleri(p.bas);
    kok.innerHTML = `
      <div class="satir arasi"><span class="ikincil">${tarihYaz(p.bas, true)} – ${tarihYaz(gunler[6], true)}, ${kayitModu() ? `harcama ${sayi(p.hedef)}` : ilkHafta ? `2. haftadan hedef ≈${sayi(p.hedef)}` : `hedef ${sayi(p.hedef)}`} kcal/gün</span></div>
      ${Math.abs(p.hedef - hedef) > hedef * TOLERANS ? kocKarti({ seviye: 'bilgi', simge: 'takvimOnay', ust: 'Menü', baslik: kayitModu() ? `Harcaman ${sayi(hedef)} kcal oldu` : `Hedefin ${sayi(hedef)} kcal oldu`, kompakt: true, metin: kayitModu() ? 'Menüyü yeni harcamana göre yeniden doldurabilirsin.' : 'Menüyü yeni hedefe göre yeniden doldurabilirsin.' }) : ''}
      <div class="satir" style="gap:var(--b-2)">
        <button class="dugme ikincil-d esnek" data-doldur>${ikon('yenile', 'k')} Yenile</button>
        <button class="dugme esnek" data-alisveris>${ikon('liste', 'k')} Alışveriş</button>
      </div>
      ${gunler.map((a) => {
        const g = p.gunler[a] || {};
        const k = gunKcal(g);
        const sap = (k - p.hedef) / p.hedef;
        return `<section class="plan-gun ${a === bugun ? 'bugun' : ''} ${a < bugun ? 'gecmis' : ''}">
          <div class="satir arasi"><b>${gunAdi(a)} <span class="ikincil kucuk">${tarihYaz(a, true)}</span></b>
            <span class="rozet ${Math.abs(sap) > TOLERANS ? 'uyari' : 'notr'}">${sayi(k)} kcal</span></div>
          ${PLAN_OGUNLER.map((o) => {
            const s = g[o] || [];
            const kayitli = p.kayit?.[`${a}|${o}`];
            return `<div class="plan-slot">
              <button class="plan-slot-ac" data-slot="${a}|${o}"><span class="plan-ogun">${OGUN_AD[o]}</span><span class="esnek">${s.length ? esc(slotOzet(s)) : '<i class="ikincil">Boş</i>'}</span><small>${sayi(slotKcal(s))}</small></button>
              ${a === bugun && s.length ? (kayitli ? `<span class="rozet">${ikon('tamam', 'k')}</span>` : `<button class="dugme kucuk-d" data-kaydet="${o}">Kaydet</button>`) : ''}
            </div>`;
          }).join('')}
        </section>`;
      }).join('')}
      <button class="metin-dugme soluk-d" data-temizle>Menüyü sil</button>`;
  };
  kok.addEventListener('click', async (e) => {
    if (e.target.closest('[data-doldur]')) {
      const p = store.get().haftalikPlan;
      const bas = aktifPlan(bugun)?.bas || haftaBasi(bugun);
      if (aktifPlan(bugun) && !(await onayla('Yaptığın değişiklikler kaybolur.', { baslik: 'Menü yeniden doldurulsun mu?', evet: 'Yeniden doldur' }))) return;
      planOlustur(bas, (p?.bas === bas ? (p.tohum || 0) + 1 : 0));
      bildir('Haftalık menü hazır');
      ciz();
      return;
    }
    if (e.target.closest('[data-alisveris]')) { alisverisAc(); return; }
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
  const { sayfa, kapat } = sayfaAc({ baslik: `${gunAdi(a)}, ${OGUN_AD[o]}`, icerik: '<div class="yigin" data-s></div>', onKapat: sonra });
  const kok = sayfa.querySelector('[data-s]');
  const slot = () => store.get().haftalikPlan.gunler[a][o] || [];
  const degistir = (fn) => store.guncelle((s) => { s.haftalikPlan.gunler[a][o] = fn([...(s.haftalikPlan.gunler[a][o] || [])].map((x) => ({ ...x }))); });
  const ciz = () => {
    const s = slot();
    const hedef = store.get().haftalikPlan.hedef;
    const gk = gunKcal(store.get().haftalikPlan.gunler[a]);
    kok.innerHTML = `
      <div class="liste">${s.map((x, i) => {
        const t = tarifBul(x.t);
        return `<div class="liste-ogesi">
          <button class="esnek metin-sol" data-bak="${x.t}"><b>${esc(t.ad)}</b><span>${sayi(t.deger.k * x.m)} kcal, ${ondalik(t.deger.p * x.m)} g protein</span></button>
          <div class="adimlayici"><button class="ikon-dugme" data-m="${i}|-0.5" aria-label="Azalt">−</button><b>${ondalik(x.m)}<span class="birim">porsiyon</span></b><button class="ikon-dugme" data-m="${i}|0.5" aria-label="Artır">+</button></div>
        </div>`;
      }).join('') || '<div class="bos-durum">Boş</div>'}</div>
      <p class="ikincil kucuk">Gün toplamı ${sayi(gk)} / ${sayi(hedef)} kcal${Math.abs(gk - hedef) > hedef * TOLERANS ? (kayitModu() ? ', harcamandan %5\'ten fazla uzak' : ', hedeften %5\'ten fazla uzak') : ''}</p>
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
      const ilkTur = tarifBul(slot()[0].t).tur;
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
export function alisverisAc() {
  const p = store.get().haftalikPlan;
  if (!p) return;
  const bugun = anahtar();
  let kapsam = bugun > p.bas ? 'kalan' : 'hepsi';
  const { sayfa } = sayfaAc({ baslik: 'Alışveriş listesi', sinif: 'tam-boy', icerik: '<div class="yigin" data-a></div>' });
  const kok = sayfa.querySelector('[data-a]');
  const tarihler = () => planGunleri(p.bas).filter((a) => kapsam === 'hepsi' || a >= bugun);
  const ciz = () => {
    const isaret = store.get().haftalikPlan?.isaret || {};
    const liste = alisverisListesi(p.gunler, tarihler());
    const toplam = liste.reduce((t, r) => t + r.kalemler.length, 0);
    const alinan = liste.reduce((t, r) => t + r.kalemler.filter((k) => isaret[k.fid]).length, 0);
    kok.innerHTML = `
      <div class="cip-sira"><button class="cip" data-kapsam="hepsi" aria-pressed="${kapsam === 'hepsi'}">Tüm hafta</button><button class="cip" data-kapsam="kalan" aria-pressed="${kapsam === 'kalan'}">Bugünden itibaren</button></div>
      <p class="ikincil kucuk">${alinan}/${toplam} alındı. Miktarlar plandaki porsiyonların toplamıdır; tencere yemeğini tarifin tamamıyla pişirip kalanını ertesi güne saklayabilirsin.</p>
      ${liste.map((r) => `<section><p class="bolum-baslik">${r.ad}</p><div class="liste">${r.kalemler.map((k) => `
        <label class="liste-ogesi alis-oge ${isaret[k.fid] ? 'alindi' : ''}"><input type="checkbox" data-al="${k.fid}" ${isaret[k.fid] ? 'checked' : ''}>
          <span class="esnek"><b>${esc(k.ad)}</b></span><span class="sag-deger kucuk">${esc(k.metin)}</span></label>`).join('')}</div></section>`).join('') || '<div class="bos-durum">Listede bir şey yok.</div>'}
      <button class="dugme tam" data-paylas>${ikon('paylas', 'k')} Paylaş (WhatsApp, not)</button>`;
  };
  kok.addEventListener('change', (e) => {
    const c = e.target.closest('[data-al]');
    if (!c) return;
    store.guncelle((s) => { s.haftalikPlan.isaret = { ...(s.haftalikPlan.isaret || {}), [c.dataset.al]: c.checked }; });
    const y = kok.closest('.sayfa-govde')?.scrollTop;
    ciz();
    if (y != null) kok.closest('.sayfa-govde').scrollTop = y;
  });
  kok.addEventListener('click', async (e) => {
    const k = e.target.closest('[data-kapsam]');
    if (k) { kapsam = k.dataset.kapsam; ciz(); return; }
    if (e.target.closest('[data-paylas]')) {
      const metin = alisverisMetni(alisverisListesi(p.gunler, tarihler()), store.get().haftalikPlan?.isaret);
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
