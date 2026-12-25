// 119/plan: "Planım" ekranları (tembel yüklenir; çekirdek js/plan.js). Tam boy alt sayfa, beşinci sekme yok.
// Giriş noktaları: Bugün kartı (planBugunKarti), Ayarlar > Araçlar > Planım, window 'kiloa:planAc' { bolum } ve
// 'kiloa:planOlustur' { cevaplar } (asistanın rutin görüşmesi). Bölümler: bugun, ogunler, takviye, alisveris, asamalar,
// kurallar, tahlil, yogun-mod, ice-aktar. Hamilelik ve emzirmede (kayıt modu) kalori hedefi, aşama, oruç, yeme penceresi
// ve yoğun mod gösterilmez (tools/hamile-tarama.mjs).
import { store, anahtar } from '../store.js';
import { sayfaAc, onayla, bildir, esc, sayi, ondalik, ikon, titret, sepetCizimi, azHareket } from '../ui.js';
import { simgeKutusu, simgeGlif, SIMGELER } from '../simgeler.js';
import { kocKarti } from '../kocKarti.js';
import { kayitModu, planGunleri } from '../calc.js';
import { ASISTAN_ADI } from '../asistanAd.js';
import * as P from '../plan.js';

export const planBugunKarti = P.planBugunKarti, planBugunTiklama = P.planBugunTiklama;

const BOLUMLER = [
  ['bugun', 'Bugün'], ['ogunler', 'Öğünler'], ['takviye', 'Takviye'], ['alisveris', 'Alışveriş'],
  ['asamalar', 'Aşamalar'], ['kurallar', 'Kurallar'], ['tahlil', 'Tahlil'], ['yogun-mod', 'Yoğun mod'],
];
const TUR_SIMGE = { su: 'su', takviye: 'ilac', hareket: 'adim', ogun: 'ogun', icecek: 'su', oruc: 'oruc', uyku: 'gorunum', diger: 'takvimOnay' };
const ANTRENMAN_SIMGE = { kuvvet: 'spor', yuruyus: 'adim', kardiyo: 'alev', dinlenme: 'gorunum' };
// Kayıt modunda gösterilmeyen satırlar (oruç, pencere, kalori açığı)
// Bölümün rengi ve çipindeki simge; sayfa her bölümde o renge döner
const BOLUM_SIMGE = { bugun: 'takvimOnay', ogunler: 'ogun', takviye: 'ilac', alisveris: 'canta', asamalar: 'kilo', kurallar: 'aski', tahlil: 'kalp', 'yogun-mod': 'hiz' };
const CIP_SIMGE = { ...BOLUM_SIMGE, kurallar: 'tarif' };
// Uyku: mor gece rengi, ay çizimi
const glif = (ad, boy) => simgeGlif(ad === 'gorunum' ? 'oruc' : ad, boy);
const renk = (ad) => `--r1:${(SIMGELER[ad] || SIMGELER.takvimOnay).r1};--r2:${(SIMGELER[ad] || SIMGELER.takvimOnay).r2}`;
const TIK = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// Malzeme metninden fotoğraf (uygulamanın kendi görselleri): yalnız adı açıkça geçen yiyecek; bulunmazsa görsel konmaz
const GIDA = [[/yumurta/, 'haslanmis-yumurta'], [/menemen/, 'menemen'], [/tavuk şiş/, 'tavuk-sis'], [/tavuk/, 'tavuk-gogsu-cig'], [/somon/, 'somon-izgara'], [/köfte/, 'izgara-kofte'], [/ton balı/, 'ton-baligi-suda'], [/hindi füme/, 'hindi-fume'],
  [/yoğurt/, 'yogurt-tam-yagli'], [/(^|\s)lor(\s|$)/, 'lor-peyniri'], [/beyaz peynir/, 'beyaz-peynir'], [/kaşar/, 'kasar-peyniri'], [/kefir/, 'kefir'], [/bulgur pilavı/, 'bulgur-pilavi'], [/bulgur/, 'bulgur-cig'], [/yulaf/, 'yulaf-ezmesi'],
  [/yeşil mercimek yemeği/, 'yesil-mercimek-yemegi'], [/yeşil mercimek/, 'yesil-mercimek-cig'], [/mercimek çorbası/, 'mercimek-corbasi'], [/kuru fasulye/, 'kuru-fasulye'], [/ekme[kğ]/, 'tam-bugday-ekmek'],
  [/çoban salata/, 'coban-salata'], [/salata(?!lık)/, 'mevsim-salata'], [/domates/, 'domates'], [/salatalık/, 'salatalik'], [/biber/, 'yesil-biber'], [/brokoli/, 'brokoli'], [/kabak/, 'kabak'], [/marul/, 'marul'], [/havuç/, 'havuc'], [/mantar/, 'mantar'],
  [/patates/, 'patates-haslanmis'], [/elma/, 'elma'], [/limon/, 'limon'], [/muz(\s|$)/, 'muz'], [/zeytinyağı/, 'zeytinyagi'], [/ceviz/, 'ceviz'], [/badem/, 'badem'], [/fındık/, 'findik']];
export function gidaGorselleri(metin, enCok = 3) {
  const m = String(metin || '').toLocaleLowerCase('tr');
  const l = [];
  for (const [re, id] of GIDA) { const y = m.search(re); if (y >= 0 && !(id === 'tavuk-gogsu-cig' && /tavuk şiş/.test(m)) && !(id.endsWith('-cig') && l.some((x) => x.id === id.replace(/-cig$/, '-yemegi') || x.id === id.replace(/-cig$/, '-pilavi')))) l.push({ y, id }); }
  return l.sort((a, b) => a.y - b.y).slice(0, enCok).map((x) => `img/yemek/k/${x.id}.webp`);
}
const gorseller = (l, sinif) => (l.length ? `<span class="${sinif} n${l.length}" aria-hidden="true">${l.map((y) => `<img src="${y}" alt="" width="96" height="96" loading="lazy" decoding="async" onerror="this.remove()">`).join('')}</span>` : '');
const KAYIT_DISI = /oru[çc]|16:8|pencere|kalori a[çc][ıi][kğ]|a[çc][ıi][kğ]ı/i;
const kayitTemiz = (metin, kayit) => (kayit && KAYIT_DISI.test(metin || '') ? '' : metin || '');
const aralik = (a, birim = '') => (a ? (a[0] === a[1] ? `${sayi(a[0])}${birim}` : `${sayi(a[0])}–${sayi(a[1])}${birim}`) : '');
const kisa = (s, n = 44) => { const t = String(s || '').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };

let acikSayfa = null; // { sayfa, kapat, bolum }

// ---------- Ana giriş ----------
export function planimAc({ bolum = null } = {}) {
  if (bolum === 'ice-aktar') return iceAktarAc();
  if (acikSayfa?.sayfa?.isConnected) { acikSayfa.bolumSec?.(bolum || acikSayfa.bolum); return acikSayfa; }
  if (!P.planVar()) return bosAc();
  P.alisverisHaftaKontrol();
  const durum = { bolum: bolum || 'bugun' };
  const { sayfa, kapat } = sayfaAc({ baslik: 'Planım', sinif: 'tam-boy pl-sayfa as as-plan', icerik: '<div class="pl-govde" data-pl-govde></div>', onKapat: () => { kaldir(); acikSayfa = null; } });
  acikSayfa = { sayfa, kapat, get bolum() { return durum.bolum; } };
  const govde = sayfa.querySelector('[data-pl-govde]');
  const ciz = () => {
    if (!P.planVar()) { kapat(); return; }
    const oncekiX = govde.querySelector('.pl-secenekler') ? new Map([...govde.querySelectorAll('.pl-secenekler')].map((x) => [x.dataset.plSira, x.scrollLeft])) : null;
    const sm = SIMGELER[BOLUM_SIMGE[durum.bolum]] || SIMGELER.takvimOnay;
    sayfa.style.setProperty('--k1', sm.r1); sayfa.style.setProperty('--k2', sm.r2);
    govde.innerHTML = anaHtml(durum.bolum);
    if (oncekiX) for (const x of govde.querySelectorAll('.pl-secenekler')) x.scrollLeft = oncekiX.get(x.dataset.plSira) || 0;
    const c = govde.querySelector('.pl-cipler'), sc = c?.querySelector('[aria-pressed="true"]');
    if (c && sc) c.scrollLeft = Math.max(0, sc.offsetLeft - (c.clientWidth - sc.offsetWidth) / 2);
  };
  function bolumSec(b) { durum.bolum = gecerliBolum(b); ciz(); sayfa.querySelector('.sayfa-govde')?.scrollTo?.({ top: 0 }); }
  acikSayfa.bolumSec = bolumSec;
  durum.bolum = gecerliBolum(durum.bolum);
  ciz();
  const kaldir = store.dinle(() => { if (govde.isConnected) ciz(); else kaldir(); });
  sayfa.addEventListener('click', (e) => tiklama(e, { bolumSec, kapat }));
  return acikSayfa;
  function gecerliBolum(b) { return gorunurBolumler().some(([id]) => id === b) || b === 'yogun-mod' ? b : 'bugun'; }
}

function gorunurBolumler(s = store.get()) {
  const pl = s.plan, kayit = kayitModu(s.profil);
  const yd = P.yogunDurumu(anahtar(), s);
  return BOLUMLER.filter(([id]) => {
    if (id === 'ogunler') return P.GRUPLAR.some((g) => pl.ogunHavuzu?.[g]?.length);
    if (id === 'takviye') return pl.takviyeler?.length;
    if (id === 'alisveris') return pl.alisveris?.length;
    if (id === 'asamalar') return !kayit && pl.asamalar?.length;
    if (id === 'kurallar') return pl.kurallar?.length || pl.uzakDur?.length || pl.notlar?.length || pl.takip?.sapma;
    if (id === 'tahlil') return pl.klinik?.length;
    if (id === 'yogun-mod') return !kayit && (yd.acik || pl.yogunMod || P.yogunOneri(s).gerekli);
    return true;
  });
}

// ---------- Plan yokken ----------
function bosAc() {
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Planım', sinif: 'tam-boy pl-sayfa as as-plan',
    icerik: `<div class="pl-govde">
      <section class="pl-karsilama pl-gun">
        <div class="pl-yay" aria-hidden="true">${['kilo', 'su', 'adim', 'ilac', 'oruc'].map((x) => simgeKutusu(x, 52)).join('')}<img src="img/tarif/k/ton-salata.webp" alt=""></div>
        <h3>Günün bir planı olsun</h3>
        <p>Ne yapacağın, ne yiyeceğin tek yerde.</p>
      </section>
      <div class="pl-secim">
        <button class="kart pl-secim-kart" data-pl-olustur>${simgeKutusu('baslangic', 44)}<b>Planı oluştur</b><span>Profiline göre</span></button>
        <button class="kart pl-secim-kart" data-pl-ice>${simgeKutusu('depo', 44)}<b>Planını içe aktar</b><span>Dosya ya da metin</span></button>
      </div>
      <button class="liste-ogesi pl-eski" data-pl-30>${simgeKutusu('takvimOnay', 36)}<span class="esnek"><b>30 günlük başlangıç</b><span>İlk ayın küçük adımları</span></span>${ikon('sag', 'k')}</button>
    </div>`,
  });
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-pl-olustur]')) { kapat(); setTimeout(() => olusturOnizle(store.get().mebra?.rutin?.cevaplar || {}), 240); }
    else if (e.target.closest('[data-pl-ice]')) { kapat(); setTimeout(iceAktarAc, 240); }
    else if (e.target.closest('[data-pl-30]')) import('../planEkran.js').then((m) => m.planAc());
  });
  return { sayfa, kapat };
}

// ---------- Ana sayfa HTML ----------
function anaHtml(bolum) {
  const s = store.get();
  const t = anahtar();
  const il = P.gunlukIlerleme(t, s);
  const sa = P.simdikiAdim(t, null, s);
  const ust = sa?.durum === 'bitti' ? 'Bugünün planı tamam' : sa?.durum === 'simdi' ? 'Şimdi' : 'Sırada';
  const adim = sa?.durum === 'bitti' ? 'Yarın yeniden' : sa ? P.sadeBaslik(sa.adim.baslik) : '';
  const bolumler = gorunurBolumler(s);
  // Üst kart yalnız Bugün bölümünde; ötekilerde çipler en üstte (içerik kıvrımın üstünde kalsın)
  return `<nav class="cip-sira pl-cipler" aria-label="Planım bölümleri">${bolumler.map(([id, ad]) => `<button class="cip" data-pl-bolum="${id}" aria-pressed="${id === bolum}">${simgeGlif(CIP_SIMGE[id], 18)}${ad}</button>`).join('')}</nav>
    ${bolum === 'bugun' ? `<section class="pl-ust rk" style="${renk(sa?.durum === 'bitti' ? 'spor' : TUR_SIMGE[sa?.adim?.tur])}">
      <div class="pl-ust-bas"><small>${esc(ust)}</small><span class="pl-say"><b>${sayi(il.biten)}</b>/${sayi(il.toplam)}</span></div>
      ${sa && sa.durum !== 'bitti' ? `<b class="pl-ust-saat">${esc(sa.adim.saat)}</b>` : ''}
      <b class="pl-ust-ad">${esc(kisa(adim, 60))}</b>
      <span class="pl-ust-plan">${esc(kisa(P.sadeBaslik(s.plan.ad) || 'Planım', 56))}</span>
    </section>${gunDilimleri(P.gunAdimlari(t, s), t, sa, s)}` : ''}
    <div class="pl-bolum yigin" data-pl-bolum-ic="${bolum}">${(BOLUM_HTML[bolum] || BOLUM_HTML.bugun)(s, t)}</div>`;
}

// Günün dört dilimi: her kutu kendi göğünde; içinde o saatlerin adımları, yapılan beyaz, kutu yapıldıkça dolar
const GOK_ISIN = '<path d="M20 4v5M8.7 8.7l3.5 3.5M31.3 8.7l-3.5 3.5M4 20h5M31 20h5"/>';
const DILIMLER = [
  { id: 'sabah', ad: 'Sabah', bas: 240, r: '#FFC56B,#F08A24', gok: '<path class="ay" d="M11.5 22a8.5 8.5 0 0 1 17 0z"/><path d="M20 5v4M9.2 10.200l2.8 2.800M30.8 10.200l-2.8 2.800M4 21h3M33 21h3M5 27.500h30"/>' },
  { id: 'ogle', ad: 'Öğle', bas: 660, r: '#8CD0FF,#2F86EA', gok: `<circle cx="20" cy="20" r="7.5"/>${GOK_ISIN}<path d="M8.7 31.3l3.5-3.5M31.3 31.3l-3.5-3.5M20 31v5"/>` },
  { id: 'aksam', ad: 'Akşam', bas: 1020, r: '#FF9FA8,#DC4569', gok: '<path class="ay" d="M10 21a10 10 0 0 1 20 0z"/><path d="M5 26h30M10 32h20"/>' },
  { id: 'gece', ad: 'Gece', bas: 1260, r: '#B9A6FF,#6A4BE0', gok: '<path class="ay" d="M30 25.5A12.5 12.5 0 1 1 17 7a10 10 0 0 0 13 18.5z"/>' },
];
const dilimBul = (saat) => { const dk = P.saatDk(saat) ?? 0; return (DILIMLER.filter((d) => d.bas <= dk).at(-1) || DILIMLER[3]).id; };
function gunDilimleri(l, t, sa, s, onizleme = false) {
  if (l.length < 2) return '';
  const simdi = !onizleme && sa && sa.durum !== 'bitti' ? dilimBul(sa.adim.saat) : '';
  const dolu = DILIMLER.map((d) => ({ d, a: l.filter((x) => dilimBul(x.saat) === d.id) })).filter((x) => x.a.length);
  return `<div class="pl-dilimler">${dolu.map(({ d, a }) => {
    const b = onizleme ? 0 : a.filter((x) => P.isaretli(t, x.id, s)).length;
    const [r1, r2] = d.r.split(',');
    const et = onizleme ? 'div' : 'button';
    return `<${et} class="pl-dilim rk${d.id === simdi ? ' simdi' : ''}" style="--r1:${r1};--r2:${r2}" ${onizleme ? '' : `type="button" data-pl-dilim="${d.id}" aria-label="${d.ad}: ${a.length} adımın ${b} tanesi yapıldı"${d.id === simdi ? ' aria-current="true"' : ''}`}>${b ? `<i class="pg-dolu" style="--o:${Math.round((b / a.length) * 100)}%" aria-hidden="true"></i>` : ''}
      <span class="pl-dl-ad">${d.ad}</span><svg class="pl-dl-gok" viewBox="0 0 40 40" aria-hidden="true">${d.gok}</svg>
      <span class="pl-dl-say">${onizleme ? `<b>${a.length}</b> adım` : `<b>${b}</b>/${a.length}`}</span>
      <span class="pl-dl-is" aria-hidden="true">${a.map((x) => `<i class="${!onizleme && P.isaretli(t, x.id, s) ? 'bitti' : ''}">${glif(TUR_SIMGE[x.tur] || 'takvimOnay', 18)}</i>`).join('')}</span></${et}>`;
  }).join('')}</div>`;
}

const notKarti = (u) => kocKarti({ seviye: 'bilgi', simge: u.tur === 'kalori' ? 'alev' : u.tur === 'kayit' ? 'bebek' : 'kalp', ust: 'Güvenli sınır', baslik: u.tur === 'kalori' ? 'Hedefin güvenli sınıra çekildi' : 'Bu bölümler gizli', metin: esc(u.metin), kompakt: true });

function yogunKarti(s, t) {
  if (kayitModu(s.profil)) return '';
  const y = s.plan.yogunMod;
  const yd = P.yogunDurumu(t, s);
  if (!y?.acik) return '';
  if (yd.bitti) return kocKarti({ seviye: 'dikkat', simge: 'takvimOnay', ust: 'Yoğun mod', baslik: '12 hafta doldu', metin: esc(P.YOGUN_UYARI.bitti), eylemler: [{ ad: 'Normal moda dön', birincil: true, attr: 'data-pl-yogun-kapat' }, { ad: 'Yeniden onayla', attr: 'data-pl-bolum="yogun-mod"' }] });
  if (yd.uyari) return kocKarti({ seviye: 'dikkat', simge: 'kalp', ust: 'Yoğun mod', baslik: 'Normal moda dönmeni öneririm', metin: esc(P.YOGUN_UYARI[yd.uyari]), eylemler: [{ ad: 'Normal moda dön', birincil: true, attr: 'data-pl-yogun-kapat' }] });
  if (yd.kontrol) return kocKarti({ seviye: 'bilgi', simge: 'takvimOnay', ust: 'Yoğun mod', baslik: `${yd.kontrol}. hafta kontrolü`, metin: 'Kendini nasıl hissediyorsun? Halsizlik, baş dönmesi ya da sürekli yorgunluk varsa normal moda dön ve doktorunla konuş.', eylemler: [{ ad: 'İyiyim, devam', birincil: true, attr: `data-pl-yogun-kontrol="${yd.kontrol}"` }, { ad: 'Normal moda dön', attr: 'data-pl-yogun-kapat' }] });
  return '';
}

// Alışveriş kutuları: uzun metin ya da çok görsel bütün satırı alır; satırda tek kalan kısa kutu da genişler (boşluk kalmaz)
function alisDizi(ogeler) {
  const l = ogeler.map((x) => { const f = gidaGorselleri(x.metin, 4); return { x, f, uzun: x.metin.length > 30 || f.length > 2 }; });
  for (let i = 0; i < l.length; i++) { if (l[i].uzun) continue; if (l[i + 1] && !l[i + 1].uzun) i++; else l[i].uzun = true; }
  return l;
}
const BOLUM_HTML = {
  bugun(s, t) {
    const kayit = kayitModu(s.profil);
    const g = P.guvenlikDurumu(s.plan, s);
    const adimlar = P.gunAdimlari(t, s);
    const sa = P.simdikiAdim(t, null, s);
    const gunAd = P.GUN_AD[P.haftaGunu(t)];
    const an = s.plan.antrenman?.[P.haftaGunu(t)];
    const hat = s.plan.hatirlatma || {};
    const anSimge = ANTRENMAN_SIMGE[an?.tur] || 'spor';
    const anHtml = an ? `<section class="pl-antrenman rk" style="${renk(anSimge)}">
        <span class="pl-an-simge" aria-hidden="true">${glif(anSimge, 132)}</span>
        <small>${esc(gunAd)} hareketi</small><b>${esc(an.baslik.replace(/\s+\.$/, ''))}</b>
        ${an.dakika ? `<p class="pl-an-dk"><b>${sayi(an.dakika)}</b> dakika</p>` : ''}
        ${an.saat || an.adim ? `<p class="pl-an-ek">${[an.saat || '', an.adim ? `${sayi(an.adim)} adım` : ''].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join('')}</p>` : ''}
        ${an.aciklama ? `<p class="pl-an-not">${esc(an.aciklama)}</p>` : ''}${an.doktor && !/doktor/i.test(an.baslik) ? '<p class="pl-an-not">Süresini ve türünü doktorunla belirle.</p>' : ''}
      </section>` : '';
    const hatN = Object.values(hat).filter(Boolean).length;
    let otuz = [];
    try { otuz = planGunleri(s).filter(Boolean); } catch { /* 30 günlük plan yoksa kutu noktasız */ }
    return `${g.uyarilar.map(notKarti).join('')}
      ${yogunKarti(s, t)}
      ${anHtml}
      <section class="pl-akis-kutu">
        <h3 class="pl-baslik">Günün akışı</h3>
        <ol class="pl-akis">${adimlar.map((a) => {
          const bitti = P.isaretli(t, a.id, s);
          const durum = bitti ? 'bitti' : sa?.adim?.id === a.id ? 'simdi' : '';
          const ac = kayitTemiz(a.aciklama, kayit);
          return `<li class="pl-adim ${durum}" data-dilim="${dilimBul(a.saat)}" style="${renk(TUR_SIMGE[a.tur])}">
            <span class="pl-saat">${esc(a.saat)}${a.bitis ? `<small>${esc(a.bitis)}</small>` : ''}</span>
            <div class="pl-blok rk">
              <span class="pl-nokta" aria-hidden="true">${glif(TUR_SIMGE[a.tur] || 'takvimOnay', 24)}</span>
              <div class="pl-adim-metin">
                ${durum === 'simdi' ? `<small class="pl-simdi">${sa.durum === 'simdi' ? 'Şimdi' : 'Sırada'}</small>` : ''}
                <b>${esc(a.baslik)}</b>${ac ? `<span>${esc(ac)}</span>` : ''}
                <div class="pl-adim-eylem">${a.tur === 'ogun' && a.ogunGrubu && s.plan.ogunHavuzu?.[a.ogunGrubu]?.length ? `<button class="pl-hap" data-pl-bolum="ogunler" data-pl-grup="${a.ogunGrubu}">Seçenekler</button>` : ''}${a.tur === 'takviye' ? '<span class="pl-soluk">Doktorunla konuştuğun gibi</span>' : ''}${hat[a.id] ? `<span class="pl-zil" title="Hatırlatma açık">${simgeGlif('hatirlatma', 18)}</span>` : ''}</div>
              </div>
              <button class="pl-tik" data-pl-tik="${esc(a.id)}" aria-pressed="${bitti}" aria-label="${esc(a.baslik)}: ${bitti ? 'yapıldı, geri al' : 'yaptım'}">${TIK}</button>
            </div>
          </li>`;
        }).join('')}</ol>
      </section>
      <div class="pl-kutular">
        <button class="pl-kutu-d rk" style="${renk('hatirlatma')}" data-pl-hatirlatma>${simgeGlif('hatirlatma', 32)}<b>Hatırlatmalar</b><span>${hatN ? `${hatN} adım açık` : 'Seçtiğin adımlar için'}</span></button>
        <button class="pl-kutu-d rk" style="${renk('yenile')}" data-pl-degistir>${simgeGlif('yenile', 32)}<b>Planı değiştir</b><span>İçe aktar, yeniden oluştur ya da sil</span></button>
        <button class="pl-kutu-d genis rk" style="${renk('takvimOnay')}" data-pl-30><b>30 günlük başlangıç</b><span>İlk ayın küçük adımları</span>${otuz.length ? `<i class="pl-otuz" aria-hidden="true">${otuz.map((g) => `<i class="${g.bugun ? 'bugun' : g.gelecek ? '' : 'gecti'}" style="--o:${g.gelecek ? 0 : (g.durum?.oran || 0).toFixed(2)}"></i>`).join('')}</i>` : ''}</button>
      </div>`;
  },

  ogunler(s, t) {
    const kayit = kayitModu(s.profil);
    const g = P.guvenlikDurumu(s.plan, s);
    const h = s.plan.hedefler || {};
    const yenen = new Set(Object.values(s.gunler?.[t]?.ogun || {}).flat().map((x) => x.planSecenek).filter(Boolean));
    const ozet = !kayit && g.kcal ? `<section class="pl-hedef">
        <small>Günlük kalori</small><p><b>${aralik(g.kcal)}</b> kcal</p>
        ${h.protein || h.suL ? `<div>${h.protein ? `<span class="p"><b>${aralik(h.protein)} g</b> Protein</span>` : ''}${h.suL ? `<span class="s"><b>${ondalik(h.suL[0])}${h.suL[1] !== h.suL[0] ? '–' + ondalik(h.suL[1]) : ''} L</b> Su</span>` : ''}</div>` : ''}
      </section>` : '';
    const akisSaat = (gr) => P.gunAdimlari(t, s).find((a) => a.ogunGrubu === gr)?.saat;
    return `${ozet}<p class="pl-aciklama">Her öğün için bir seçenek seç; “Bunu yedim” öğünlerine yazar.</p>
      ${P.GRUPLAR.filter((gr) => s.plan.ogunHavuzu?.[gr]?.length).map((gr) => {
        const oh = s.plan.ogunHedefleri?.[gr];
        const saat = akisSaat(gr);
        return `<section class="pl-grup" data-pl-grup-ic="${gr}">
          <h3 class="pl-baslik">${esc(P.GRUP_AD[gr])}${saat ? `<small class="saat">${esc(saat)}</small>` : ''}${!kayit && oh?.kcal ? `<small>yaklaşık ${aralik(oh.kcal)} kcal</small>` : ''}</h3>
          <div class="pl-secenekler${s.plan.ogunHavuzu[gr].length > 1 ? '' : ' tek'}" data-pl-sira="${gr}">${s.plan.ogunHavuzu[gr].map((x) => secenekHtml(x, gr, yenen.has(x.id))).join('')}</div>
        </section>`;
      }).join('')}`;
  },

  takviye(s) {
    return `${kocKarti({ seviye: 'saglik', simge: 'ilac', ust: 'Hatırlatma', baslik: 'Yalnız hatırlatırız', metin: esc(P.TAKVIYE_NOTU), kompakt: true })}
      <div class="pl-takviyeler">${s.plan.takviyeler.map((x, i) => `<article class="pl-takviye rk" style="${renk(['kilo', 'su', 'gorunum', 'ilac'][i % 4])}"><i class="pl-kapsul" aria-hidden="true"></i>
        ${x.saatler?.length ? `<p class="pl-tk-saat">${esc(x.saatler.join(', '))}</p>` : ''}<b>${esc(x.ad)}</b>${x.doz ? `<span class="pl-tk-doz">${esc(x.doz)}</span>` : ''}${x.not ? `<span>${esc(x.not)}</span>` : ''}${x.oneri ? '<span class="pl-tk-oneri">Planındaki ek öneri; başlamadan önce doktoruna sor.</span>' : ''}</article>`).join('')}</div>`;
  },

  alisveris(s) {
    const l = s.plan.alisveris;
    const top = l.reduce((a, g) => a + g.ogeler.length, 0), al = l.reduce((a, g) => a + g.ogeler.filter((o) => o.alindi).length, 0);
    const o = top ? al / top : 0;
    return `<section class="pl-alis-ust rk" style="${renk('canta')}"><div><p><b>${sayi(al)}</b> / ${sayi(top)}</p><strong>alındı</strong>
        <span>Liste her pazartesi kendiliğinden sıfırlanır.</span>
        <button class="pl-hap" data-pl-alis-sifirla ${al ? '' : 'disabled'}>Sıfırla</button></div>${sepetCizimi(o)}</section>
      ${l.map((g) => `<section class="pl-grup"><h3 class="pl-baslik">${esc(g.grup)}</h3><div class="pl-alis-izgara">
        ${alisDizi(g.ogeler).map(({ x, f, uzun }) => `<button class="pl-alis${uzun ? ' uzun' : ''}${f.length ? '' : ' yazi'}" data-pl-alis="${esc(x.id)}" aria-pressed="${!!x.alindi}">${gorseller(f, 'pl-alis-foto')}<span>${esc(x.metin)}</span><i class="pl-kutu" aria-hidden="true">${TIK}</i></button>`).join('')}
      </div></section>`).join('')}`;
  },

  asamalar(s) {
    const d = P.asamaDurumu(null, s);
    const tk = s.plan.takip || {};
    if (!d) return '<p class="pl-aciklama">Aşama bilgisi yok.</p>';
    const takip = [
      tk.tartiGun ? ['kilo', 'Tartı', `Her ${tk.tartiGun}${tk.tartiSaat ? ', ' + tk.tartiSaat : ''}; tuvaletten sonra, kahvaltıdan önce`] : null,
      tk.mezuraHaftada ? ['olcu', 'Mezura', `${tk.mezuraHaftada === 1 ? 'Her hafta' : `${tk.mezuraHaftada} haftada bir`}${tk.mezuraGun ? ', ' + tk.mezuraGun : ''}`] : null,
    ].filter(Boolean);
    const L = s.plan.asamalar, kgler = L.map((a) => a.hedefKg).filter((x) => x > 0), enCok = Math.max(...kgler), enAz = Math.min(...kgler);
    const boy = (kg) => `${Math.round(34 + ((kg - enAz) / Math.max(1, enCok - enAz)) * 66)}%`;
    const hafta = (a) => (a.hafta && a.hafta[1] ? `${a.hafta[0] === a.hafta[1] ? a.hafta[0] : `${a.hafta[0]}–${a.hafta[1]}`}. hafta` : '');
    return `<section class="pl-asama-ust rk" style="${renk('kilo')}">
        <div class="pl-as-iki"><p><small>Şu an</small><b>${ondalik(d.kg)}</b> kg</p><p class="sonraki"><small>Sıradaki durak</small><b>${d.sonraki ? `${ondalik(d.sonraki.hedefKg)} kg` : 'Hedefte'}</b></p></div>
        <div class="pl-basamak" aria-hidden="true">${L.map((a, i) => `<span class="${i < d.index ? 'gecti' : i === d.index ? 'gecti simdi' : i === d.index + 1 ? 'yolda' : ''}" style="--b:${boy(a.hedefKg || enAz)};--o:${i === d.index + 1 ? Math.round(d.oran * 100) : 0}%"><b>${a.hedefKg ? ondalik(a.hedefKg) : ''}</b></span>`).join('')}</div>
        <p class="pl-soluk">Aşama kilo trendine göre ilerler; tek bir tartı onu değiştirmez.</p>
      </section>
      <ol class="pl-asamalar">${L.map((a, i) => `<li class="pl-asama ${i < d.index ? 'gecti' : i === d.index ? 'simdi' : ''}">
        <span class="pl-asama-no">${a.hedefKg ? `<b>${ondalik(a.hedefKg)}</b>kg` : `<b>${i + 1}</b>`}</span>
        <div class="esnek"><b>${esc(a.ad || `${i + 1}. aşama`)}</b>${hafta(a) ? `<span>${hafta(a)}</span>` : ''}${a.eylem ? `<p>${esc(a.eylem)}</p>` : ''}</div>${i < d.index ? `<i aria-hidden="true">${TIK}</i>` : ''}
      </li>`).join('')}</ol>
      ${takip.length ? `<section class="pl-grup"><h3 class="pl-baslik">Takip</h3><div class="pl-kutular">${takip.map(([sim, b, m]) => `<div class="pl-kutu-d rk" style="${renk(sim)}">${simgeGlif(sim, 32)}<b>${b}</b><span>${esc(m)}</span></div>`).join('')}</div></section>` : ''}`;
  },

  kurallar(s) {
    const kayit = kayitModu(s.profil);
    const pl = s.plan;
    const kurallar = (pl.kurallar || []).map((x) => kayitTemiz(x, kayit)).filter(Boolean);
    const notlar = (pl.notlar || []).map((x) => kayitTemiz(x, kayit)).filter(Boolean);
    const parca = (x) => { const m = /^([^:.]{2,34}):\s+(.+)$/s.exec(x); return m ? `<b>${esc(m[1])}</b><span>${esc(m[2])}</span>` : `<span class="tek">${esc(x)}</span>`; };
    return `${kurallar.length ? `<section class="pl-grup pl-kurallar"><h3 class="pl-baslik">Kurallar</h3><ol class="pl-kural">${kurallar.map((x) => `<li class="rk">${parca(x)}</li>`).join('')}</ol></section>` : ''}
      ${pl.uzakDur?.length ? `<section class="pl-uzak rk" style="${renk('ogun')}"><h3>Uzak durulacaklar</h3><ul>${pl.uzakDur.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p>Ara sıra olursa sorun değil; bir sonraki öğünle devam et.</p></section>` : ''}
      ${pl.takip?.sapma ? `<section class="pl-sapma rk" style="${renk('yenile')}">${simgeGlif('yenile', 32)}<h3>Plan dışı bir öğün olursa</h3><p>${esc(kayitTemiz(pl.takip.sapma, kayit) || 'Bir sonraki öğünle plana dön.')}</p></section>` : ''}
      ${notlar.length && !kayit ? `<section class="pl-sapma rk" style="${renk('modlar')}">${simgeGlif('tarif', 32)}<h3>Notlar</h3><ul>${notlar.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}`;
  },

  tahlil(s) {
    const k = s.plan.klinik || [];
    const es = P.tahlilEsle(k);
    const n = Object.keys(es).length;
    return `${kocKarti({ seviye: 'bilgi', simge: 'kalp', ust: 'Kontrollerim', baslik: 'Değerlerin yorumunu doktorun yapar', metin: n ? `Bu değerlerden ${sayi(n)} tanesini Kontrollerim’deki kan tahliline aktarabilirsin; zaman içindeki değişimi orada görürsün.` : 'Bu değerleri Kontrollerim’deki kan tahliline elle girebilirsin.', eylemler: [n ? { ad: 'Kontrollerim’e aktar', birincil: true, attr: 'data-pl-tahlil-aktar' } : null, { ad: 'Kontrollerim’i aç', attr: 'data-pl-tahlil-ac' }], kompakt: true })}
      <div class="pl-tahliller">${k.map((x) => `<div class="pl-tahlil${x.deger == null ? ' yazi' : ''}"><b>${esc(x.ad)}</b><p class="pl-deger">${x.deger != null ? `${esc(String(x.deger).replace('.', ','))} <small>${esc(x.birim || '')}</small>` : esc(kisa(x.metin || x.not || '', 24))}</p>${x.tarih ? `<span>${esc(x.tarih.split('-').reverse().join('.'))}</span>` : ''}</div>`).join('')}</div>`;
  },

  'yogun-mod'(s, t) {
    if (kayitModu(s.profil)) return `<p class="pl-aciklama">${esc(P.yogunUygunluk(s, t).nedenler[0])}</p>`;
    const y = s.plan.yogunMod;
    const yd = P.yogunDurumu(t, s);
    const kosullar = '<ul class="pl-kosul"><li>18–65 yaş</li><li>Hamile ya da emziren değilsin</li><li>Beden kitle indeksin 30 ve üstünde</li><li>Son 30 günde yemekle ilgili zor bir dönem ya da kriz yok</li></ul>';
    if (yd.acik) {
      return `${yogunKarti(s, t)}<section class="pl-yogun rk" style="${renk('hiz')}">
          <small>Yoğun mod açık</small><p class="pl-yg-soz"><b>${sayi(yd.hafta)}. hafta</b>, 12 haftalık</p>
          <div class="pl-yg-yol" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i class="${i + 1 < yd.hafta ? 'gecti' : i + 1 === yd.hafta ? 'simdi' : ''}${(i + 1) % 4 ? '' : ' durak'}">${(i + 1) % 4 ? '' : i + 1}</i>`).join('')}</div>
          <div class="pl-yg-sayi"><p><b>${sayi(yd.sinirKcal)} kcal</b>Günlük en az</p><p><b>${sayi(P.yogunOneri(s, t).protein)} g</b>Protein en az</p><p><b>${sayi(yd.kalanGun)} gün</b>Kalan</p></div>
          <p>4. ve 8. haftada kısa bir kontrol sorarım. Baş dönmesi ya da çok halsizlik olursa normal moda dön.</p>
          <div class="pl-dugmeler"><button class="dugme tam" data-pl-yogun-kapat>Normal moda dön</button><button class="dugme ikincil-d tam" data-pl-yogun-sikayet>Baş dönmesi ya da halsizlik var</button></div>
        </section>`;
    }
    if (y?.acik && yd.bitti) return yogunKarti(s, t) + yogunOnayHtml(s, t, kosullar, true);
    return yogunOnayHtml(s, t, kosullar, false);
  },
};

function yogunOnayHtml(s, t, kosullar, yeniden) {
  const o = P.yogunOneri(s, t);
  if (!o.gerekli) return `<section class="pl-yogun rk" style="${renk('spor')}"><small>Yoğun mod</small><p class="pl-yg-soz"><b>Gerek yok</b></p><p>Planının kalorisi güvenli sınırın içinde; varsayılan sınırlarla ilerliyorsun.</p></section>`;
  if (!o.uygun) return `<section class="pl-yogun rk" style="${renk('hiz')}"><small>Yoğun mod</small><p class="pl-yg-soz"><b>Şu an açılamaz</b></p>
    <ul class="pl-madde">${o.nedenler.map((n) => `<li>${esc(n)}</li>`).join('')}</ul><p>Uygulama en az ${sayi(o.normalEnAz)} kcal ile güvenle ilerler.</p></section>`;
  return `<section class="pl-yogun rk pl-yogun-onay" style="${renk('hiz')}">
    <small>Yoğun mod${yeniden ? ', yeniden onay' : ''}</small><p class="pl-yg-soz"><b>${sayi(o.hedef)}</b> kcal hedef</p>
    <h3>Planındaki daha düşük kaloriye yaklaş</h3>
    <p>Varsayılan güvenli sınır ${sayi(o.normalEnAz)} kcal. Yoğun modda 12 hafta boyunca daha az yersin; taban değişmez.</p>
    <div class="pl-yg-yol" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i class="${(i + 1) % 4 ? '' : 'durak'}">${(i + 1) % 4 ? '' : i + 1}</i>`).join('')}</div>
    <div class="pl-yg-sayi"><p><b>${sayi(o.acik)} kcal</b>Günlük açık</p><p><b>${sayi(o.protein)} g</b>Protein en az</p></div>
    <p>4. ve 8. haftada kısa bir kontrol, 12. haftada normal moda dönüş ya da yeniden onay. Haftada vücut ağırlığının %1,5’inden hızlı kayıp iki hafta sürerse normal moda dönmeni öneririm.</p>
  </section>
  <section class="pl-risk"><h4>Olası riskler</h4><ul class="pl-madde">${P.YOGUN_RISKLER.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></section>
  <section class="pl-risk"><h4>Koşullar</h4>${kosullar}</section>
  <p class="pl-doktor">${simgeKutusu('kalpAcil', 36)}<b>Başlamadan önce doktorunla bir kontrol önerilir.</b></p>
  <div class="pl-dugmeler"><button class="dugme tam" data-pl-yogun-ac>Anladım, yoğun modu aç</button><button class="dugme ikincil-d tam" data-pl-bolum="bugun">Vazgeç</button></div>`;
}

function secenekHtml(x, gr, yendi) {
  const m = x.makro || {};
  const tah = m.tahmini ? '<span>yaklaşık</span> ' : '';
  const mz = (x.malzemeler || []).map((z) => z.metin || [z.miktar, z.ad].filter(Boolean).join(' '));
  const f = gidaGorselleri(mz.length ? mz.join(' , ') : x.ad);
  const kal = { p: (m.p || 0) * 4, k: (m.k || 0) * 4, y: (m.y || 0) * 9 };
  return `<article class="pl-secenek${yendi ? ' yendi' : ''}">
    <div class="pl-sofra">${f.length ? gorseller(f, 'pl-sofra-ic') : `<span aria-hidden="true">${simgeGlif('ogun', 56)}</span>`}${x.disarida ? '<small>Dışarıda</small>' : x.dk ? `<small>${sayi(x.dk)} dk</small>` : ''}</div>
    <b class="pl-sec-ad">${esc(x.ad)}</b>
    ${m.kcal ? `<p class="pl-kcal">${tah}<b>${sayi(m.kcal)}</b> kcal</p>${kal.p + kal.k + kal.y ? `<div class="pl-oran" aria-hidden="true">${['p', 'k', 'y'].filter((a) => kal[a]).map((a) => `<i class="${a}" style="flex-grow:${Math.round(kal[a])}"></i>`).join('')}</div>
    <p class="pl-makro">${m.p ? `<span class="p">P ${sayi(m.p)} g</span>` : ''}${m.k ? `<span class="k">K ${sayi(m.k)} g</span>` : ''}${m.y ? `<span class="y">Y ${sayi(m.y)} g</span>` : ''}</p>` : ''}` : ''}
    ${mz.length ? `<ul class="pl-malzeme">${mz.map((z) => `<li>${esc(z)}</li>`).join('')}</ul>` : ''}
    <button class="dugme ${yendi ? 'ikincil-d' : ''} tam" data-pl-yedim="${gr}|${esc(x.id)}">${yendi ? 'Bugün yazıldı, bir daha ekle' : 'Bunu yedim'}</button>
  </article>`;
}

// ---------- Tıklamalar ----------
async function tiklama(e, { bolumSec: sec, kapat }) {
  const el = (q) => e.target.closest(q);
  const t = anahtar();
  let x;
  if ((x = el('[data-pl-bolum]'))) {
    sec(x.dataset.plBolum);
    const gr = x.dataset.plGrup;
    if (gr) setTimeout(() => acikSayfa?.sayfa?.querySelector(`[data-pl-grup-ic="${gr}"]`)?.scrollIntoView?.({ block: 'start', behavior: 'smooth' }), 60);
    return;
  }
  if ((x = el('[data-pl-dilim]'))) {
    const l = [...(acikSayfa?.sayfa?.querySelectorAll(`.pl-adim[data-dilim="${x.dataset.plDilim}"]`) || [])];
    const hedef = l.find((y) => !y.classList.contains('bitti')) || l[0];
    hedef?.scrollIntoView?.({ block: 'center', behavior: azHareket() ? 'auto' : 'smooth' });
    hedef?.querySelector('.pl-tik')?.focus?.({ preventScroll: true });
    return;
  }
  if ((x = el('[data-pl-tik]'))) {
    const id = x.dataset.plTik;
    const yeni = !P.isaretli(t, id);
    P.adimIsaretle(t, id, yeni);
    titret();
    if (yeni) isaretBildir(t, id);
    return;
  }
  if ((x = el('[data-pl-yedim]'))) {
    const [gr, id] = x.dataset.plYedim.split('|');
    const sec0 = P.ogunSecenekleri(gr).find((o) => o.id === id);
    if (!sec0) return;
    const { ogun, id: kid } = P.secenekYaz(sec0, gr, t);
    titret();
    bildir(`${kisa(sec0.ad, 30)} öğünlerine yazıldı`, { geriAl: () => P.kalemSil(t, ogun, kid) });
    return;
  }
  if ((x = el('[data-pl-alis]'))) { const id = x.dataset.plAlis; P.alisverisIsaretle(id, x.getAttribute('aria-pressed') !== 'true'); return; }
  if (el('[data-pl-alis-sifirla]')) { P.alisverisSifirla(); bildir('Liste sıfırlandı'); return; }
  if (el('[data-pl-hatirlatma]')) { hatirlatmaAc(); return; }
  if (el('[data-pl-degistir]')) { degistirAc(kapat); return; }
  if (el('[data-pl-30]')) { import('../planEkran.js').then((m) => m.planAc()); return; }
  if (el('[data-pl-tahlil-aktar]')) { const n = P.tahlilAktar(store.get().plan.klinik); bildir(n ? `${n} değer Kontrollerim’e aktarıldı` : 'Aktarılacak değer bulunamadı'); return; }
  if (el('[data-pl-tahlil-ac]')) { import('../saglikEkran.js').then((m) => m.saglikAc('tahlil')); return; }
  if (el('[data-pl-yogun-ac]')) { if (P.yogunAc(t)) { bildir('Yoğun mod açıldı; 12 hafta sürer'); sec('bugun'); } else bildir('Yoğun mod şu an açılamaz'); return; }
  if (el('[data-pl-yogun-kapat]')) { P.yogunKapat(t); bildir('Normal moda dönüldü'); return; }
  if (el('[data-pl-yogun-kontrol]')) { P.yogunKontrolGoruldu(+el('[data-pl-yogun-kontrol]').dataset.plYogunKontrol, t); bildir('Not aldım; devam'); return; }
  if (el('[data-pl-yogun-sikayet]')) {
    P.yogunSikayet(t);
    if (await onayla(P.YOGUN_UYARI.sikayet, { baslik: 'Normal moda dönelim mi?', evet: 'Normal moda dön', hayir: 'Şimdilik devam' })) { P.yogunKapat(t); bildir('Normal moda dönüldü'); }
  }
}

export function isaretBildir(tarih, id) {
  const a = store.get().plan?.akis?.find((x) => x.id === id);
  bildir(`${kisa(a?.baslik || 'Adım', 32)} tamam`, { geriAl: () => P.adimIsaretle(tarih, id, false) });
}

// ---------- Planı değiştir ----------
function degistirAc(anaKapat) {
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Planı değiştir', sinif: 'pl-alt-sayfa as as-plan',
    icerik: `<div class="pl-kutular">
      <button class="pl-kutu-d uzun rk" style="${renk('depo')}" data-pl-ice>${simgeGlif('depo', 40)}<b>Yeni plan içe aktar</b><span>Dosya ya da metin</span></button>
      <button class="pl-kutu-d uzun rk" style="${renk('baslangic')}" data-pl-olustur>${simgeGlif('baslangic', 40)}<b>Planı yeniden oluştur</b><span>Profilinden</span></button>
    </div>
    <button class="dugme tehlike tam" data-pl-sil>Planı sil</button>`,
  });
  sayfa.addEventListener('click', async (e) => {
    if (e.target.closest('[data-pl-ice]')) { kapat(); setTimeout(iceAktarAc, 240); }
    else if (e.target.closest('[data-pl-olustur]')) { kapat(); setTimeout(() => olusturOnizle(store.get().mebra?.rutin?.cevaplar || {}), 240); }
    else if (e.target.closest('[data-pl-sil]')) {
      kapat();
      if (await onayla('Planın, işaretlerin ve alışveriş listen silinir. Öğünlerine yazdıkların kalır.', { baslik: 'Planı sil', evet: 'Sil', tehlike: true })) { anaKapat(); P.planSil(); bildir('Plan silindi'); }
    }
  });
}

// ---------- Hatırlatmalar ----------
async function hatirlatmaAc() {
  const [{ bildirimDestegi, webBildirimVar, bildirimAcildi }, I] = await Promise.all([import('../bildirim.js'), import('../izin.js')]);
  await I.stil();
  const apk = bildirimDestegi(), destek = apk || webBildirimVar();
  const iz = I.hatirlatmaIzinAdi();
  let izin = destek ? await I.izinDurumu(iz) : 'yok';
  const ciz = () => {
    const s = store.get();
    const hat = s.plan.hatirlatma || {};
    const gizli = P.guvenlikDurumu(s.plan, s).pencereGizli;
    const l = s.plan.akis.filter((a) => !(gizli && a.tur === 'oruc'));
    return `<p class="pl-aciklama">${apk || iz === 'sunucu' ? 'Seçtiğin adımlar için o saatte bildirim gelir. Gün başına en çok 10.' : 'Seçtiğin adımlar Kiloa açıkken haber verir. Gün başına en çok 10.'}</p>
      ${destek && izin !== 'acik' && Object.values(hat).some(Boolean) && (izin === 'ayar' || I.cevap('bildirim') === 'hayir' || I.cevap(iz) === 'hayir') ? '<div class="iz-serit"><span>Bildirim kapalı</span><button type="button" class="dugme kucuk-d ikincil-d" data-pl-izin>Aç</button></div>' : ''}
      <div class="pl-hatlar">${l.map((a) => `<button class="pl-hat rk" style="${renk(TUR_SIMGE[a.tur])}" data-pl-hat="${esc(a.id)}" role="switch" aria-checked="${!!hat[a.id]}">
        ${glif(TUR_SIMGE[a.tur] || 'takvimOnay', 24)}<span class="pl-saat-k">${esc(a.saat)}</span><b>${esc(a.baslik)}</b><span class="pl-anahtar" aria-hidden="true"><i></i></span></button>`).join('')}</div>`;
  };
  const { sayfa } = sayfaAc({ baslik: 'Hatırlatmalar', sinif: 'tam-boy pl-alt-sayfa as as-hatirlatma', icerik: `<div data-pl-hat-ic>${ciz()}</div>` });
  const ic = sayfa.querySelector('[data-pl-hat-ic]');
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-pl-izin]')) {
      if (izin === 'ayar') { import('../yonlendir.js').then((m) => m.yonlendir('bildirim')); return; }
      I.izinAc(iz).then(async (v) => { izin = v ? 'acik' : await I.izinDurumu(iz); if (v) bildirimAcildi(); ic.innerHTML = ciz(); });
      return;
    }
    const b = e.target.closest('[data-pl-hat]');
    if (!b) return;
    const s = store.get();
    const acik = Object.values(s.plan.hatirlatma || {}).filter(Boolean).length;
    const yeni = b.getAttribute('aria-checked') !== 'true';
    if (yeni && acik >= 10) { bildir('En çok 10 adım için hatırlatma açılır'); return; }
    // İlk hatırlatmayı açan kişiye izin bir kez sorulur (eskiden hiç sorulmuyor, bildirim sessizce gelmiyordu)
    if (yeni && izin === 'sor' && !I.cevap(iz) && I.cevap('bildirim') !== 'hayir') I.izinAc(iz).then(async (v) => { izin = v ? 'acik' : await I.izinDurumu(iz); if (v) bildirimAcildi(); ic.innerHTML = ciz(); });
    P.hatirlatmaAyarla(b.dataset.plHat, yeni);
    ic.innerHTML = ciz();
  });
}

// ---------- İçe aktarma ----------
const sayiKutulari = (l) => (l.length ? `<div class="pl-sayilar">${l.map(([x, ad, sim]) => `<div class="pl-sayi rk" style="${renk(sim)}">${simgeGlif(sim, 28)}<b>${sayi(x)}</b><span>${ad}</span></div>`).join('')}</div>` : '');
export function iceAktarAc() {
  let sonuc = null;
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Planını içe aktar', sinif: 'tam-boy pl-sayfa pl-ice as as-plan',
    icerik: `<div class="pl-govde">
      <p class="pl-aciklama">Planının dosyasını seç ya da metnini yapıştır; dosya hiçbir yere gönderilmez.</p>
      <label class="pl-dosya rk" style="${renk('takvimOnay')}">${simgeGlif('depo', 48)}<b>Dosya seç</b><input type="file" accept=".md,.txt,.markdown,text/markdown,text/plain" data-pl-dosya></label>
      <label class="pl-etiket" for="pl-yapistir">ya da metni yapıştır</label>
      <textarea id="pl-yapistir" class="pl-metin" data-pl-yapistir rows="7" placeholder="Planın metni"></textarea>
      <button class="dugme tam" data-pl-onizle>Önizle</button>
      <div data-pl-onizleme aria-live="polite"></div>
    </div>`,
  });
  const onizle = (metin) => {
    sonuc = P.planCoz(metin);
    const n = P.planSayilari(sonuc);
    const kutu = sayfa.querySelector('[data-pl-onizleme]');
    const bos = !n.rutin && !n.ogun && !n.takviye && !n.alisveris && !n.asama;
    const g = bos ? null : P.guvenlikDurumu(sonuc, store.get());
    const tiles = [[n.rutin, 'rutin adımı', 'saat'], [n.ogun, 'öğün seçeneği', 'ogun'], [n.takviye, 'takviye', 'ilac'], [n.alisveris, 'alışveriş', 'canta'], [n.asama, 'aşama', 'kilo'], [n.klinik, 'tahlil değeri', 'kalp']].filter(([x]) => x > 0);
    kutu.innerHTML = `<section class="pl-onizleme rk" style="${renk(bos ? 'depo' : 'takvimOnay')}">
        <h3>${esc(kisa(sonuc.ad || 'Plan', 60))}</h3>
        <p>${esc(P.onizlemeCumlesi(sonuc))}</p>
      </section>
      ${sayiKutulari(tiles)}
      ${g ? g.uyarilar.map(notKarti).join('') : ''}
      ${bos ? '' : '<button class="dugme tam" data-pl-kaydet>Planı kaydet</button>'}`;
  };
  sayfa.addEventListener('change', async (e) => {
    const inp = e.target.closest('[data-pl-dosya]');
    if (!inp?.files?.[0]) return;
    const f = inp.files[0];
    if (f.size > 512 * 1024) { bildir('Dosya çok büyük; en çok 512 KB'); return; }
    const metin = await f.text();
    sayfa.querySelector('[data-pl-yapistir]').value = metin.slice(0, 2000);
    onizle(metin);
  });
  sayfa.addEventListener('click', async (e) => {
    if (e.target.closest('[data-pl-onizle]')) {
      const m = sayfa.querySelector('[data-pl-yapistir]').value;
      if (!m.trim()) { bildir('Önce bir dosya seç ya da metni yapıştır'); return; }
      onizle(m);
      return;
    }
    if (e.target.closest('[data-pl-kaydet]') && sonuc) {
      if (P.planVar() && !(await onayla('Şu anki planının yerine bu plan gelir. Bugünkü işaretlerin ve alışveriş listen sıfırlanır.', { baslik: 'Planı değiştir', evet: 'Değiştir' }))) return;
      const oneri = sonuc.oneri;
      P.planKaydet(sonuc);
      kapat();
      bildir('Plan kaydedildi');
      setTimeout(async () => {
        await profilSor(oneri);
        planimAc({ bolum: 'bugun' });
      }, 260);
    }
  });
  return { sayfa, kapat };
}

// Plandaki profil ve ölçü bilgileri ayrı onayla
async function profilSor(oneri) {
  const f = P.profilFarki(oneri);
  if (f.bos) return;
  const yaz = (x) => (x.alan === 'cinsiyet' ? (x.yeni === 'k' ? 'Kadın' : 'Erkek') : x.alan === 'boy' ? `${sayi(x.yeni)} cm` : /kilo/i.test(x.alan) ? `${ondalik(x.yeni)} kg` : String(x.yeni));
  const parca = f.profil.map((x) => `${x.ad}: ${yaz(x)}`);
  if (f.olcu.length) parca.push(`${f.olcu.length} vücut ölçüsü`);
  if (f.giysi.length) parca.push(`${f.giysi.length} giysi ölçüsü`);
  if (await onayla(`Planında şu bilgiler var: ${parca.join(', ')}. Profiline ve ölçülerine ekleyeyim mi?`, { baslik: 'Profilin güncellensin mi?', evet: 'Ekle', hayir: 'Şimdi değil' })) {
    P.profilUygula(oneri);
    bildir('Profilin güncellendi');
  }
}

// ---------- Oluşturma (Ayarlar ya da asistanın rutin görüşmesi: 'kiloa:planOlustur') ----------
export function olusturOnizle(cevaplar = {}) {
  const s = store.get();
  const pl = P.planOlustur(s.profil, cevaplar || {});
  const n = P.planSayilari(pl);
  const kayit = kayitModu(s.profil);
  const ogunler = pl.akis.filter((a) => a.tur === 'ogun');
  const kaynak = cevaplar && Object.keys(cevaplar).length ? `${ASISTAN_ADI} ile konuştuklarından ve profilinden` : 'Profilinden ve uygulamanın yemeklerinden';
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Planın hazır', sinif: 'tam-boy pl-sayfa as as-plan',
    icerik: `<div class="pl-govde">
      <section class="pl-onizleme rk" style="${renk('takvimOnay')}">
        <small>${esc(kaynak)}</small>
        <h3>${esc(pl.ad)}</h3>
        ${!kayit && pl.hedefler.kcal ? `<p>Günde <b>${aralik(pl.hedefler.kcal)} kcal</b>, protein <b>${aralik(pl.hedefler.protein)} g</b>.</p>` : ''}
      </section>
      ${gunDilimleri(pl.akis, anahtar(), null, s, true)}
      ${sayiKutulari([[n.rutin, 'rutin adımı', 'saat'], [n.ogun, 'öğün seçeneği', 'ogun'], [n.alisveris, 'alışveriş', 'canta']])}
      <section class="pl-akis-kutu"><h3 class="pl-baslik">Günün akışı</h3>
        <ol class="pl-akis pl-akis-kisa">${pl.akis.slice(0, 14).map((a) => `<li class="pl-adim" style="${renk(TUR_SIMGE[a.tur])}"><span class="pl-saat">${esc(a.saat)}</span><div class="pl-blok rk"><span class="pl-nokta" aria-hidden="true">${glif(TUR_SIMGE[a.tur] || 'takvimOnay', 24)}</span><div class="pl-adim-metin"><b>${esc(a.baslik)}</b></div></div></li>`).join('')}</ol>
      </section>
      <p class="pl-soluk">${sayi(ogunler.length)} öğün; her biri için birkaç seçenek. Planı sonra değiştirebilirsin.</p>
      <button class="dugme tam" data-pl-kaydet>Planı kaydet</button>
    </div>`,
  });
  sayfa.addEventListener('click', async (e) => {
    if (!e.target.closest('[data-pl-kaydet]')) return;
    if (P.planVar() && !(await onayla('Şu anki planının yerine bu plan gelir. Bugünkü işaretlerin ve alışveriş listen sıfırlanır.', { baslik: 'Planı değiştir', evet: 'Değiştir' }))) return;
    P.planKaydet(pl);
    kapat();
    bildir('Plan kaydedildi');
    setTimeout(() => planimAc({ bolum: 'bugun' }), 260);
  });
  return { sayfa, kapat };
}
