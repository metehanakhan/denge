// 119/plan: "Planım" ekranları (tembel yüklenir; çekirdek js/plan.js). Tam boy alt sayfa, beşinci sekme yok.
// Giriş noktaları: Bugün kartı (planBugunKarti), Ayarlar > Araçlar > Planım, window 'kiloa:planAc' { bolum } ve
// 'kiloa:planOlustur' { cevaplar } (asistanın rutin görüşmesi). Bölümler: bugun, ogunler, takviye, alisveris, asamalar,
// kurallar, tahlil, yogun-mod, ice-aktar. Hamilelik ve emzirmede (kayıt modu) kalori hedefi, aşama, oruç, yeme penceresi
// ve yoğun mod gösterilmez (tools/hamile-tarama.mjs).
import { store, anahtar } from '../store.js';
import { sayfaAc, onayla, bildir, esc, sayi, ondalik, ikon, halkaSvg, titret } from '../ui.js';
import { simgeKutusu } from '../simgeler.js';
import { kocKarti } from '../kocKarti.js';
import { kayitModu } from '../calc.js';
import { ASISTAN_ADI } from '../asistanAd.js';
import * as P from '../plan.js';

export { planBugunKarti, planBugunTiklama } from '../plan.js';

const BOLUMLER = [
  ['bugun', 'Bugün'], ['ogunler', 'Öğünler'], ['takviye', 'Takviye'], ['alisveris', 'Alışveriş'],
  ['asamalar', 'Aşamalar'], ['kurallar', 'Kurallar'], ['tahlil', 'Tahlil'], ['yogun-mod', 'Yoğun mod'],
];
const TUR_SIMGE = { su: 'su', takviye: 'ilac', hareket: 'adim', ogun: 'ogun', icecek: 'su', oruc: 'oruc', uyku: 'saat', diger: 'takvimOnay' };
const ANTRENMAN_SIMGE = { kuvvet: 'spor', yuruyus: 'adim', kardiyo: 'alev', dinlenme: 'saat' };
// Kayıt modunda gösterilmeyen satırlar (oruç, pencere, kalori açığı)
const KAYIT_DISI = /oru[çc]|16:8|pencere|kalori a[çc][ıi][kğ]|a[çc][ıi][kğ]ı/i;
const kayitTemiz = (metin, kayit) => (kayit && KAYIT_DISI.test(metin || '') ? '' : metin || '');
const aralik = (a, birim = '') => (a ? (a[0] === a[1] ? `${sayi(a[0])}${birim}` : `${sayi(a[0])}–${sayi(a[1])}${birim}`) : '');
const kisa = (s, n = 44) => { const t = String(s || '').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };

let acikSayfa = null; // { sayfa, kapat, bolum }

// ---------- Ana giriş ----------
export function planimAc({ bolum = null } = {}) {
  if (bolum === 'ice-aktar') return iceAktarAc();
  if (acikSayfa?.sayfa?.isConnected) { bolumSec(bolum || acikSayfa.bolum); return acikSayfa; }
  if (!P.planVar()) return bosAc();
  P.alisverisHaftaKontrol();
  const durum = { bolum: bolum || 'bugun' };
  const { sayfa, kapat } = sayfaAc({ baslik: 'Planım', sinif: 'tam-boy pl-sayfa', icerik: '<div class="pl-govde" data-pl-govde></div>', onKapat: () => { kaldir(); acikSayfa = null; } });
  acikSayfa = { sayfa, kapat, get bolum() { return durum.bolum; } };
  const govde = sayfa.querySelector('[data-pl-govde]');
  const ciz = () => {
    if (!P.planVar()) { kapat(); return; }
    govde.innerHTML = anaHtml(durum.bolum);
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
function bolumSec(b) { acikSayfa?.bolumSec?.(b); }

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
    baslik: 'Planım', sinif: 'tam-boy pl-sayfa',
    icerik: `<div class="pl-govde">
      <section class="kart pl-karsilama">
        <div class="pl-karsilama-simge">${simgeKutusu('takvimOnay', 56)}</div>
        <h3>Günün bir planı olsun</h3>
        <p>Kalkıştan uykuya kadar ne yapacağın, ne yiyeceğin ve ne alacağın tek yerde. Her adımı yaptıkça işaretlersin.</p>
      </section>
      <div class="pl-secim">
        <button class="kart pl-secim-kart" data-pl-olustur>${simgeKutusu('program', 44)}<b>Planı oluştur</b><span>Profilinden ve uygulamanın yemeklerinden</span></button>
        <button class="kart pl-secim-kart" data-pl-ice>${simgeKutusu('depo', 44)}<b>Planını içe aktar</b><span>Elindeki plan dosyasını ya da metnini ekle</span></button>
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
  const adim = sa?.durum === 'bitti' ? 'Yarın yeniden' : sa ? `${sa.adim.saat} ${P.sadeBaslik(sa.adim.baslik)}` : '';
  const bolumler = gorunurBolumler(s);
  // Üst kart yalnız Bugün bölümünde; ötekilerde çipler en üstte (içerik kıvrımın üstünde kalsın)
  return `${bolum === 'bugun' ? `<section class="kart pl-ust">
      <div class="pl-ust-halka">${halkaSvg(il.oran, { r: 30, k: 7, sinif: 'pl-halka', yazi: `${il.biten}/${il.toplam}` })}</div>
      <div class="pl-ust-metin"><small>${esc(ust)}</small><b>${esc(kisa(adim, 60))}</b><span>${esc(kisa(P.sadeBaslik(s.plan.ad) || 'Planım', 56))}</span></div>
    </section>` : ''}
    <nav class="cip-sira pl-cipler" aria-label="Planım bölümleri">${bolumler.map(([id, ad]) => `<button class="cip" data-pl-bolum="${id}" aria-pressed="${id === bolum}">${ad}</button>`).join('')}</nav>
    <div class="pl-bolum yigin" data-pl-bolum-ic="${bolum}">${(BOLUM_HTML[bolum] || BOLUM_HTML.bugun)(s, t)}</div>`;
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

const BOLUM_HTML = {
  bugun(s, t) {
    const kayit = kayitModu(s.profil);
    const g = P.guvenlikDurumu(s.plan, s);
    const adimlar = P.gunAdimlari(t, s);
    const sa = P.simdikiAdim(t, null, s);
    const gunAd = P.GUN_AD[P.haftaGunu(t)];
    const an = s.plan.antrenman?.[P.haftaGunu(t)];
    const hat = s.plan.hatirlatma || {};
    const anHtml = an ? `<section class="kart pl-antrenman">
        ${simgeKutusu(ANTRENMAN_SIMGE[an.tur] || 'spor', 44)}
        <div class="esnek"><small>${esc(gunAd)} hareketi</small><b>${esc(an.baslik)}</b>
        <span>${[an.dakika ? `${sayi(an.dakika)} dakika` : '', an.saat || '', an.adim ? `${sayi(an.adim)} adım` : ''].filter(Boolean).join(', ')}</span>
        ${an.aciklama ? `<p>${esc(an.aciklama)}</p>` : ''}${an.doktor && !/doktor/i.test(an.baslik) ? '<p class="pl-soluk">Süresini ve türünü doktorunla belirle.</p>' : ''}</div>
      </section>` : '';
    return `${g.uyarilar.map(notKarti).join('')}
      ${yogunKarti(s, t)}
      ${anHtml}
      <section class="pl-akis-kutu">
        <h3 class="pl-baslik">Günün akışı</h3>
        <ol class="pl-akis">${adimlar.map((a) => {
          const bitti = P.isaretli(t, a.id, s);
          const durum = bitti ? 'bitti' : sa?.adim?.id === a.id ? 'simdi' : '';
          const ac = kayitTemiz(a.aciklama, kayit);
          return `<li class="pl-adim ${durum}">
            <span class="pl-saat">${esc(a.saat)}${a.bitis ? `<small>${esc(a.bitis)}</small>` : ''}</span>
            <span class="pl-nokta" aria-hidden="true">${simgeKutusu(TUR_SIMGE[a.tur] || 'takvimOnay', 28)}</span>
            <div class="pl-adim-metin">
              ${durum === 'simdi' ? `<small class="pl-simdi">${sa.durum === 'simdi' ? 'Şimdi' : 'Sırada'}</small>` : ''}
              <b>${esc(a.baslik)}</b>${ac ? `<span>${esc(ac)}</span>` : ''}
              <div class="pl-adim-eylem">
                ${a.tur === 'ogun' && a.ogunGrubu && s.plan.ogunHavuzu?.[a.ogunGrubu]?.length ? `<button class="metin-dugme" data-pl-bolum="ogunler" data-pl-grup="${a.ogunGrubu}">Seçenekler</button>` : ''}
                ${a.tur === 'takviye' ? '<span class="pl-soluk">Doktorunla konuştuğun gibi</span>' : ''}
                ${hat[a.id] ? `<span class="pl-zil" title="Hatırlatma açık">${ikon('saat', 'k')}</span>` : ''}
              </div>
            </div>
            <button class="pl-tik" data-pl-tik="${esc(a.id)}" aria-pressed="${bitti}" aria-label="${esc(a.baslik)}: ${bitti ? 'yapıldı, geri al' : 'yaptım'}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          </li>`;
        }).join('')}</ol>
      </section>
      <div class="kart ds-kart pl-alt"><div class="liste">
        <button class="liste-ogesi ds-satir" data-pl-hatirlatma>${simgeKutusu('hatirlatma', 36)}<span class="esnek"><b>Hatırlatmalar</b><span>${Object.values(hat).filter(Boolean).length ? `${Object.values(hat).filter(Boolean).length} adım açık` : 'Seçtiğin adımlar için'}</span></span>${ikon('sag', 'k')}</button>
        <button class="liste-ogesi ds-satir" data-pl-degistir>${simgeKutusu('yenile', 36)}<span class="esnek"><b>Planı değiştir</b><span>İçe aktar, yeniden oluştur ya da sil</span></span>${ikon('sag', 'k')}</button>
        <button class="liste-ogesi ds-satir" data-pl-30>${simgeKutusu('takvimOnay', 36)}<span class="esnek"><b>30 günlük başlangıç</b><span>İlk ayın küçük adımları</span></span>${ikon('sag', 'k')}</button>
      </div></div>`;
  },

  ogunler(s, t) {
    const kayit = kayitModu(s.profil);
    const g = P.guvenlikDurumu(s.plan, s);
    const h = s.plan.hedefler || {};
    const yenen = new Set(Object.values(s.gunler?.[t]?.ogun || {}).flat().map((x) => x.planSecenek).filter(Boolean));
    const ozet = !kayit && g.kcal ? `<section class="kart pl-hedef">
        <div><small>Günlük kalori</small><b>${aralik(g.kcal)}</b><span>kcal</span></div>
        ${h.protein ? `<div><small>Protein</small><b>${aralik(h.protein)}</b><span>g</span></div>` : ''}
        ${h.suL ? `<div><small>Su</small><b>${ondalik(h.suL[0])}${h.suL[1] !== h.suL[0] ? '–' + ondalik(h.suL[1]) : ''}</b><span>L</span></div>` : ''}
      </section>` : '';
    const akisSaat = (gr) => P.gunAdimlari(t, s).find((a) => a.ogunGrubu === gr)?.saat;
    return `${ozet}<p class="pl-aciklama">Her öğün için bir seçenek seç; “Bunu yedim” öğünlerine yazar.</p>
      ${P.GRUPLAR.filter((gr) => s.plan.ogunHavuzu?.[gr]?.length).map((gr) => {
        const oh = s.plan.ogunHedefleri?.[gr];
        const saat = akisSaat(gr);
        return `<section class="pl-grup" data-pl-grup-ic="${gr}">
          <h3 class="pl-baslik">${esc(P.GRUP_AD[gr])}${saat ? `<small>${esc(saat)}</small>` : ''}${!kayit && oh?.kcal ? `<small>yaklaşık ${aralik(oh.kcal)} kcal</small>` : ''}</h3>
          <div class="pl-secenekler">${s.plan.ogunHavuzu[gr].map((x) => secenekHtml(x, gr, yenen.has(x.id))).join('')}</div>
        </section>`;
      }).join('')}`;
  },

  takviye(s) {
    return `${kocKarti({ seviye: 'saglik', simge: 'ilac', ust: 'Hatırlatma', baslik: 'Yalnız hatırlatırız', metin: esc(P.TAKVIYE_NOTU), kompakt: true })}
      <div class="kart ds-kart"><div class="liste">${s.plan.takviyeler.map((x) => `<div class="liste-ogesi ds-satir pl-takviye">${simgeKutusu('ilac', 36)}
        <span class="esnek"><b>${esc(x.ad)}</b><span>${esc([x.doz, x.saatler?.join(', '), x.not].filter(Boolean).join(', '))}</span>${x.oneri ? '<span class="pl-soluk">Planındaki ek öneri; başlamadan önce doktoruna sor.</span>' : ''}</span></div>`).join('')}
      </div></div>`;
  },

  alisveris(s) {
    const l = s.plan.alisveris;
    const top = l.reduce((a, g) => a + g.ogeler.length, 0), al = l.reduce((a, g) => a + g.ogeler.filter((o) => o.alindi).length, 0);
    return `<section class="kart pl-alis-ust"><div class="esnek"><b>${sayi(al)} / ${sayi(top)} alındı</b><span>Liste her pazartesi kendiliğinden sıfırlanır.</span></div>
        <button class="dugme ikincil-d kucuk-d" data-pl-alis-sifirla ${al ? '' : 'disabled'}>Sıfırla</button>
        <span class="pl-cubuk" aria-hidden="true"><i style="width:${top ? Math.round((al / top) * 100) : 0}%"></i></span></section>
      ${l.map((g) => `<section class="pl-grup"><h3 class="pl-baslik">${esc(g.grup)}</h3><div class="kart ds-kart"><div class="liste">
        ${g.ogeler.map((o) => `<button class="liste-ogesi pl-alis" data-pl-alis="${esc(o.id)}" aria-pressed="${!!o.alindi}"><span class="pl-kutu" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="esnek">${esc(o.metin)}</span></button>`).join('')}
      </div></div></section>`).join('')}`;
  },

  asamalar(s) {
    const d = P.asamaDurumu(null, s);
    const tk = s.plan.takip || {};
    if (!d) return '<p class="pl-aciklama">Aşama bilgisi yok.</p>';
    const takip = [
      tk.tartiGun ? ['kilo', 'Tartı', `Her ${tk.tartiGun}${tk.tartiSaat ? ', ' + tk.tartiSaat : ''}; tuvaletten sonra, kahvaltıdan önce`] : null,
      tk.mezuraHaftada ? ['olcu', 'Mezura', `${tk.mezuraHaftada === 1 ? 'Her hafta' : `${tk.mezuraHaftada} haftada bir`}${tk.mezuraGun ? ', ' + tk.mezuraGun : ''}`] : null,
    ].filter(Boolean);
    return `<section class="kart pl-asama-ust">
        <div><small>Şu an</small><b>${ondalik(d.kg)} kg</b></div>
        <div><small>Sıradaki durak</small><b>${d.sonraki ? `${ondalik(d.sonraki.hedefKg)} kg` : 'Hedefte'}</b></div>
        <span class="pl-cubuk" aria-hidden="true"><i style="width:${Math.round(d.toplamOran * 100)}%"></i></span>
        <p class="pl-soluk">Aşama kilo trendine göre ilerler; tek bir tartı onu değiştirmez.</p>
      </section>
      <ol class="pl-asamalar">${s.plan.asamalar.map((a, i) => `<li class="pl-asama ${i < d.index ? 'gecti' : i === d.index ? 'simdi' : ''}">
        <span class="pl-asama-no">${i + 1}</span>
        <div class="esnek"><b>${esc(a.ad || `${i + 1}. aşama`)}</b><span>${a.hedefKg ? `${ondalik(a.hedefKg)} kg` : ''}${a.hafta && a.hafta[1] ? `, ${a.hafta[0] === a.hafta[1] ? a.hafta[0] : `${a.hafta[0]}–${a.hafta[1]}`}. hafta` : ''}</span>${a.eylem ? `<p>${esc(a.eylem)}</p>` : ''}</div>
      </li>`).join('')}</ol>
      ${takip.length ? `<section class="pl-grup"><h3 class="pl-baslik">Takip</h3><div class="kart ds-kart"><div class="liste">${takip.map(([sim, b, m]) => `<div class="liste-ogesi ds-satir">${simgeKutusu(sim, 36)}<span class="esnek"><b>${b}</b><span>${esc(m)}</span></span></div>`).join('')}</div></div></section>` : ''}`;
  },

  kurallar(s) {
    const kayit = kayitModu(s.profil);
    const pl = s.plan;
    const kurallar = (pl.kurallar || []).map((x) => kayitTemiz(x, kayit)).filter(Boolean);
    const notlar = (pl.notlar || []).map((x) => kayitTemiz(x, kayit)).filter(Boolean);
    const liste = (l) => `<ul class="pl-madde">${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    return `${kurallar.length ? `<section class="kart pl-kurallar"><h3 class="pl-baslik">Kurallar</h3>${liste(kurallar)}</section>` : ''}
      ${pl.uzakDur?.length ? `<section class="kart pl-kurallar"><h3 class="pl-baslik">Uzak durulacaklar</h3>${liste(pl.uzakDur)}<p class="pl-soluk">Ara sıra olursa sorun değil; bir sonraki öğünle devam et.</p></section>` : ''}
      ${pl.takip?.sapma ? `<section class="kart pl-kurallar"><h3 class="pl-baslik">Plan dışı bir öğün olursa</h3><p>${esc(kayitTemiz(pl.takip.sapma, kayit) || 'Bir sonraki öğünle plana dön.')}</p></section>` : ''}
      ${notlar.length && !kayit ? `<section class="kart pl-kurallar"><h3 class="pl-baslik">Notlar</h3>${liste(notlar)}</section>` : ''}`;
  },

  tahlil(s) {
    const k = s.plan.klinik || [];
    const es = P.tahlilEsle(k);
    const n = Object.keys(es).length;
    return `${kocKarti({ seviye: 'bilgi', simge: 'kalp', ust: 'Kontrollerim', baslik: 'Değerlerin yorumunu doktorun yapar', metin: n ? `Bu değerlerden ${sayi(n)} tanesini Kontrollerim’deki kan tahliline aktarabilirsin; zaman içindeki değişimi orada görürsün.` : 'Bu değerleri Kontrollerim’deki kan tahliline elle girebilirsin.', eylemler: [n ? { ad: 'Kontrollerim’e aktar', birincil: true, attr: 'data-pl-tahlil-aktar' } : null, { ad: 'Kontrollerim’i aç', attr: 'data-pl-tahlil-ac' }], kompakt: true })}
      <div class="kart ds-kart"><div class="liste">${k.map((x) => `<div class="liste-ogesi ds-satir pl-tahlil"><span class="esnek"><b>${esc(x.ad)}</b>${x.tarih ? `<span>${esc(x.tarih.split('-').reverse().join('.'))}</span>` : ''}</span><span class="pl-deger">${x.deger != null ? `${esc(String(x.deger).replace('.', ','))} <small>${esc(x.birim || '')}</small>` : esc(kisa(x.metin || '', 24))}</span></div>`).join('')}</div></div>`;
  },

  'yogun-mod'(s, t) {
    if (kayitModu(s.profil)) return `<p class="pl-aciklama">${esc(P.yogunUygunluk(s, t).nedenler[0])}</p>`;
    const y = s.plan.yogunMod;
    const yd = P.yogunDurumu(t, s);
    const kosullar = '<ul class="pl-madde"><li>18–65 yaş</li><li>Hamile ya da emziren değilsin</li><li>Beden kitle indeksin 30 ve üstünde</li><li>Son 30 günde yemekle ilgili zor bir dönem ya da kriz yok</li></ul>';
    if (yd.acik) {
      return `${yogunKarti(s, t)}<section class="kart pl-yogun">
          <div class="pl-yogun-bas">${simgeKutusu('hiz', 44)}<div><small>Yoğun mod açık</small><b>${sayi(yd.hafta)}. hafta, 12 haftalık</b></div></div>
          <div class="pl-yogun-sayilar"><div><small>Günlük en az</small><b>${sayi(yd.sinirKcal)}</b><span>kcal</span></div><div><small>Protein en az</small><b>${sayi(P.yogunOneri(s, t).protein)}</b><span>g</span></div><div><small>Kalan</small><b>${sayi(yd.kalanGun)}</b><span>gün</span></div></div>
          <p class="pl-soluk">4. ve 8. haftada kısa bir kontrol sorarım. Baş dönmesi ya da çok halsizlik olursa normal moda dön.</p>
          <div class="pl-dugmeler"><button class="dugme tam" data-pl-yogun-kapat>Normal moda dön</button><button class="dugme ikincil-d tam" data-pl-yogun-sikayet>Baş dönmesi ya da halsizlik var</button></div>
        </section>`;
    }
    if (y?.acik && yd.bitti) return yogunKarti(s, t) + yogunOnayHtml(s, t, kosullar, true);
    return yogunOnayHtml(s, t, kosullar, false);
  },
};

function yogunOnayHtml(s, t, kosullar, yeniden) {
  const o = P.yogunOneri(s, t);
  if (!o.gerekli) return `<section class="kart pl-yogun"><div class="pl-yogun-bas">${simgeKutusu('hiz', 44)}<div><small>Yoğun mod</small><b>Gerek yok</b></div></div><p>Planının kalorisi güvenli sınırın içinde; varsayılan sınırlarla ilerliyorsun.</p></section>`;
  if (!o.uygun) return `<section class="kart pl-yogun"><div class="pl-yogun-bas">${simgeKutusu('hiz', 44)}<div><small>Yoğun mod</small><b>Şu an açılamaz</b></div></div>
    <ul class="pl-madde">${o.nedenler.map((n) => `<li>${esc(n)}</li>`).join('')}</ul><p class="pl-soluk">Uygulama en az ${sayi(o.normalEnAz)} kcal ile güvenle ilerler.</p></section>`;
  return `<section class="kart pl-yogun pl-yogun-onay">
    <div class="pl-yogun-bas">${simgeKutusu('hiz', 44)}<div><small>Yoğun mod${yeniden ? ', yeniden onay' : ''}</small><b>Planındaki daha düşük kaloriye yaklaş</b></div></div>
    <p>Varsayılan güvenli sınır ${sayi(o.normalEnAz)} kcal. Yoğun modda 12 hafta boyunca daha az yersin; taban değişmez.</p>
    <div class="pl-yogun-sayilar"><div><small>Hedef</small><b>${sayi(o.hedef)}</b><span>kcal</span></div><div><small>Günlük açık</small><b>${sayi(o.acik)}</b><span>kcal</span></div><div><small>Protein en az</small><b>${sayi(o.protein)}</b><span>g</span></div></div>
    <h4>Olası riskler</h4><ul class="pl-madde">${P.YOGUN_RISKLER.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
    <h4>Koşullar</h4>${kosullar}
    <p>4. ve 8. haftada kısa bir kontrol, 12. haftada normal moda dönüş ya da yeniden onay. Haftada vücut ağırlığının %1,5’inden hızlı kayıp iki hafta sürerse normal moda dönmeni öneririm.</p>
    <p><b>Başlamadan önce doktorunla bir kontrol önerilir.</b></p>
    <div class="pl-dugmeler"><button class="dugme tam" data-pl-yogun-ac>Anladım, yoğun modu aç</button><button class="dugme ikincil-d tam" data-pl-bolum="bugun">Vazgeç</button></div>
  </section>`;
}

function secenekHtml(x, gr, yendi) {
  const m = x.makro || {};
  const tah = m.tahmini ? 'yaklaşık ' : '';
  return `<article class="kart pl-secenek${yendi ? ' yendi' : ''}">
    <div class="pl-secenek-bas"><b>${esc(x.ad)}</b>${x.disarida ? '<small>Dışarıda</small>' : x.dk ? `<small>${sayi(x.dk)} dk</small>` : ''}</div>
    ${m.kcal ? `<div class="pl-makro"><span class="pl-m-k">${tah}${sayi(m.kcal)} kcal</span>${m.p ? `<span class="pl-m-p">P ${sayi(m.p)} g</span>` : ''}${m.k ? `<span class="pl-m-c">K ${sayi(m.k)} g</span>` : ''}${m.y ? `<span class="pl-m-y">Y ${sayi(m.y)} g</span>` : ''}</div>` : ''}
    ${x.malzemeler?.length ? `<ul class="pl-malzeme">${x.malzemeler.map((z) => `<li>${esc(z.metin || [z.miktar, z.ad].filter(Boolean).join(' '))}</li>`).join('')}</ul>` : ''}
    <button class="dugme ${yendi ? 'ikincil-d' : 'tonlu'} kucuk-d tam" data-pl-yedim="${gr}|${esc(x.id)}">${yendi ? 'Bugün yazıldı, bir daha ekle' : 'Bunu yedim'}</button>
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
    baslik: 'Planı değiştir', sinif: 'pl-alt-sayfa',
    icerik: `<div class="kart ds-kart"><div class="liste">
      <button class="liste-ogesi ds-satir" data-pl-ice>${simgeKutusu('depo', 36)}<span class="esnek"><b>Yeni plan içe aktar</b><span>Dosya ya da metin</span></span>${ikon('sag', 'k')}</button>
      <button class="liste-ogesi ds-satir" data-pl-olustur>${simgeKutusu('program', 36)}<span class="esnek"><b>Planı yeniden oluştur</b><span>Profilinden</span></span>${ikon('sag', 'k')}</button>
    </div></div>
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
  const { bildirimDestegi } = await import('../bildirim.js');
  const destek = bildirimDestegi();
  const ciz = () => {
    const s = store.get();
    const hat = s.plan.hatirlatma || {};
    const l = P.gunAdimlari(anahtar(), s).length ? s.plan.akis.filter((a) => P.gunAdimlari(anahtar(), s).some((x) => x.id === a.id) || a.gunler) : s.plan.akis;
    return `<p class="pl-aciklama">${destek ? 'Seçtiğin adımlar için o saatte bildirim gelir. Gün başına en çok 10.' : 'Bildirimler yalnız telefona kurulan uygulamada (APK) çalışır. Seçimlerin saklanır.'}</p>
      <div class="kart ds-kart"><div class="liste">${l.map((a) => `<button class="liste-ogesi ds-satir pl-hat" data-pl-hat="${esc(a.id)}" role="switch" aria-checked="${!!hat[a.id]}">
        <span class="pl-saat-k">${esc(a.saat)}</span><span class="esnek"><b>${esc(a.baslik)}</b></span><span class="pl-anahtar" aria-hidden="true"><i></i></span></button>`).join('')}</div></div>`;
  };
  const { sayfa } = sayfaAc({ baslik: 'Hatırlatmalar', sinif: 'tam-boy pl-alt-sayfa', icerik: `<div data-pl-hat-ic>${ciz()}</div>` });
  const ic = sayfa.querySelector('[data-pl-hat-ic]');
  sayfa.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pl-hat]');
    if (!b) return;
    const s = store.get();
    const acik = Object.values(s.plan.hatirlatma || {}).filter(Boolean).length;
    const yeni = b.getAttribute('aria-checked') !== 'true';
    if (yeni && acik >= 10) { bildir('En çok 10 adım için hatırlatma açılır'); return; }
    P.hatirlatmaAyarla(b.dataset.plHat, yeni);
    ic.innerHTML = ciz();
  });
}

// ---------- İçe aktarma ----------
export function iceAktarAc() {
  let sonuc = null;
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Planını içe aktar', sinif: 'tam-boy pl-sayfa pl-ice',
    icerik: `<div class="pl-govde">
      <p class="pl-aciklama">Bir yapay zekâ sohbetinden ya da diyetisyeninden aldığın planı ekle. Markdown (.md) ya da düz metin (.txt) olur. Plan yalnız bu cihazda kalır.</p>
      <label class="dugme ikincil-d tam pl-dosya">${ikon('yukle', 'k')} Dosya seç<input type="file" accept=".md,.txt,.markdown,text/markdown,text/plain" data-pl-dosya></label>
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
    kutu.innerHTML = `<section class="kart pl-onizleme">
        <h3>${esc(kisa(sonuc.ad || 'Plan', 60))}</h3>
        <p>${esc(P.onizlemeCumlesi(sonuc))}</p>
        ${tiles.length ? `<div class="pl-sayilar">${tiles.map(([x, ad, sim]) => `<div class="pl-sayi">${simgeKutusu(sim, 32)}<b>${sayi(x)}</b><span>${ad}</span></div>`).join('')}</div>` : ''}
      </section>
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
    baslik: 'Planın hazır', sinif: 'tam-boy pl-sayfa',
    icerik: `<div class="pl-govde">
      <section class="kart pl-onizleme">
        <small>${esc(kaynak)}</small>
        <h3>${esc(pl.ad)}</h3>
        <div class="pl-sayilar">${[[n.rutin, 'rutin adımı', 'saat'], [n.ogun, 'öğün seçeneği', 'ogun'], [n.alisveris, 'alışveriş', 'canta']].map(([x, ad, sim]) => `<div class="pl-sayi">${simgeKutusu(sim, 32)}<b>${sayi(x)}</b><span>${ad}</span></div>`).join('')}</div>
        ${!kayit && pl.hedefler.kcal ? `<p>Günde ${aralik(pl.hedefler.kcal)} kcal, protein ${aralik(pl.hedefler.protein)} g.</p>` : ''}
      </section>
      <section class="pl-akis-kutu"><h3 class="pl-baslik">Günün akışı</h3>
        <ol class="pl-akis pl-akis-kisa">${pl.akis.slice(0, 14).map((a) => `<li class="pl-adim"><span class="pl-saat">${esc(a.saat)}</span><span class="pl-nokta" aria-hidden="true">${simgeKutusu(TUR_SIMGE[a.tur] || 'takvimOnay', 28)}</span><div class="pl-adim-metin"><b>${esc(a.baslik)}</b></div></li>`).join('')}</ol>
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

// Ayarlar > Araçlar satırının alt yazısı
export function planimOzeti(s = store.get()) {
  if (!P.planVar(s)) return 'Rutin, öğün ve alışveriş';
  const il = P.gunlukIlerleme(anahtar(), s);
  return `Bugün ${il.biten}/${il.toplam} adım`;
}
