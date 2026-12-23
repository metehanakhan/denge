// Elle giriş ekranları, sağlık değerleri: nabız (kalbe dokunarak sayılabilir), tansiyon (aletin ekranı),
// vücut yağı (ölçülerden hesap).
// Ortak parçalar js/elleGiris.js'te. Sağlık değeri önceden dolu gelmez: önceki ölçüm soluk görünür, seçilmeden kaydedilmez.
// Tanı yok; sınıf adları js/saglik.js'ten. Kalp hızı değişkenliği ve gece oksijeni bilerek yok: ilki elle ölçülemez, ikincisi
// gece ortalamasıdır; gündüz parmak ölçümü yazılsa "birkaç gecedir düşük" uyarısı yanlış çıkardı (js/hcVeri.js spo2Dusuk).
import { store, anahtar } from './store.js';
import { vucutYagi, yagDurumu, kayitModu } from './calc.js';
import { ikon, ondalik, bildir, titret, tarihYaz, alanHatasi, saatGirdi, saatOku, saatGecersiz } from './ui.js';
import { veri, tansiyonSinif, tansiyonUyari } from './saglik.js';
import { egSayfa, seritHtml, seritBagla, buyukGirdi, girdiBagla, birKez, listeYedegi, kaydirici, carkBagla } from './elleGiris.js';

const kis = (v, a, b) => Math.max(a, Math.min(b, v));
const gunKaydi = (tur, t) => (veri()[tur] || []).filter((x) => x.t === t).at(-1);
const oncekiKayit = (tur, t) => (veri()[tur] || []).filter((x) => x.t < t).at(-1);
// Gün başına tek kayıtlı türler: o günün kaydı yenisiyle değişir, elle girilen saatten geleni ezer
const gunYaz = (tur, kayit) => store.guncelle((s) => { s.saglikVeri ??= {}; s.saglikVeri[tur] = [...(s.saglikVeri[tur] || []).filter((x) => x.t !== kayit.t), kayit].sort((a, b) => a.t.localeCompare(b.t)); });
const gunSil = (tur, t, ad) => { const geriAl = listeYedegi(tur); store.guncelle((s) => { s.saglikVeri[tur] = s.saglikVeri[tur].filter((x) => x.t !== t); }); bildir(`${ad} silindi`, { geriAl }); };
const elleMi = (x) => !!x && x.kaynak !== 'hc';

// ---------- Dinlenme nabzı ----------
// Dokunuş aralıklarından nabız: son en çok 12 aralığın ortancası; en az 5 aralık olmadan değer verilmez, 2,5 sn duraksama sıfırlar
export function dokunusNabzi(zamanlar) {
  const a = zamanlar.slice(1).map((z, i) => z - zamanlar[i]).slice(-12);
  if (a.length < 5) return null;
  const s = [...a].sort((x, y) => x - y), o = s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
  const n = Math.round(60000 / o);
  return n >= 30 && n <= 200 ? n : null;
}
export function nabizAc(tarih = anahtar(), { sonra } = {}) {
  const S = { min: 30, max: 200, adim: 1, buyuk: 10, px: 12, ad: 'Dinlenme nabzı' };
  let n = null, serit, yaz, vurus = [];
  const sor = birKez();
  const kur = (sayfa, v, { kaydir = true, yazma = false } = {}) => {
    n = v;
    if (kaydir) serit.kur(v);
    if (!yazma) yaz(String(v));
    sayfa.querySelector('[data-eg-kalp]').style.setProperty('--sn', `${(60 / v).toFixed(2)}s`);
  };
  return egSayfa({
    tur: 'nabiz', baslik: 'Dinlenme nabzın', tarih, sonra,
    govde: `<div class="eg-kalp-alan eg-sahne"><button type="button" class="eg-kalp" data-eg-kalp aria-label="Her atışta dokun, nabzını sayalım"><i aria-hidden="true"></i><i aria-hidden="true"></i><svg viewBox="0 0 120 110" aria-hidden="true"><defs><linearGradient id="eg-kalp-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9A8A"/><stop offset="1" stop-color="#E2352F"/></linearGradient></defs><path fill="url(#eg-kalp-r)" d="M60 104C30 84 8 64 8 38 8 20 21 8 36 8c10 0 19 5 24 14C65 13 74 8 84 8c15 0 28 12 28 30 0 26-22 46-52 66z"/><path class="parla" d="M24 38c0-9 5-15 13-16"/></svg></button>
        ${buyukGirdi({ attr: 'data-n', birim: 'atım/dk', ad: 'Dinlenme nabzı' })}<p class="eg-fark" data-eg-say aria-live="polite"></p></div>
      ${seritHtml(S)}`,
    varMi: (t) => elleMi(gunKaydi('nabiz', t)),
    ciz: (t, sayfa) => {
      const say = sayfa.querySelector('[data-eg-say]');
      if (!serit) {
        serit = seritBagla(sayfa, { ...S, metin: (v) => `dakikada ${v} atım`, degisti: (v) => kur(sayfa, v, { kaydir: false }) });
        yaz = girdiBagla(sayfa.querySelector('[data-n]'), (v) => { n = Number.isFinite(v) ? Math.round(v) : null; if (n >= S.min && n <= S.max) kur(sayfa, n, { yazma: true }); });
        const kalp = sayfa.querySelector('[data-eg-kalp]');
        kalp.addEventListener('pointerdown', (e) => {
          const z = e.timeStamp || performance.now();
          if (vurus.length && z - vurus.at(-1) > 2500) vurus = [];
          vurus.push(z); titret(8);
          kalp.classList.add('sayiyor'); kalp.classList.remove('vur'); void kalp.offsetWidth; kalp.classList.add('vur');
          const b = dokunusNabzi(vurus);
          if (b) kur(sayfa, b);
          say.textContent = b ? `${vurus.length} atış sayıldı` : `${6 - vurus.length} atış daha`;
        });
      }
      const x = gunKaydi('nabiz', t), o = oncekiKayit('nabiz', t);
      vurus = []; n = null; yaz('');
      sayfa.querySelector('[data-eg-kalp]').classList.remove('sayiyor');
      if (x) kur(sayfa, x.deger); else serit.kur(o?.deger ?? 70);
      serit.once(o?.deger, o ? tarihYaz(o.t, true) : ''); sayfa.querySelector('[data-n]').placeholder = o?.deger ?? 70; if (!x) yaz('');
      say.textContent = 'Her atışta kalbe dokun, sayalım';
    },
    sil: (t) => gunSil('nabiz', t, 'Nabız'),
    kaydet: (t, sayfa) => {
      const g = sayfa.querySelector('[data-n]');
      if (!(n >= S.min && n <= S.max)) { alanHatasi(g, 'Nabzını 30 ile 200 arasında seç.'); return false; }
      if ((n > 120 || n < 40) && !sor(n, g, `Dinlenirken ${n} atım alışılmadık.`)) return false;
      const geriAl = listeYedegi('nabiz');
      gunYaz('nabiz', { t, deger: n });
      bildir(`${n} atım/dk kaydedildi`, { geriAl });
      return true;
    },
  });
}

// ---------- Tansiyon: aletin ekranı, üç çark ----------
// Kullanıcı sıvı sütunlarını beğenmedi (23 Aralık); değer aletteki gibi okunur: büyük / küçük, yanında nabız. Altta tek ince
// ölçek: altı sınıf, seçilen yanar. Sınıf adları ve uyarılar js/saglik.js'ten, aynen.
const TN = { b: { ad: 'Büyük', min: 70, max: 260, ilk: 120 }, k: { ad: 'Küçük', min: 40, max: 160, ilk: 80 }, n: { ad: 'Nabız', min: 30, max: 220, ilk: 70 } };
const BIRIM = { b: 'mmHg', k: 'mmHg', n: 'atım/dk' };
export function tansiyonAc(tarih = anahtar(), { sonra } = {}) {
  const d = { b: null, k: null, n: null }, sol = { b: 120, k: 80, n: 70 }, yaz = {}, aria = {};
  const sor = birKez();
  const guncelle = (sayfa, { a: hangi = null, kay = 0, yazma = false } = {}) => {
    for (const a of hangi ? [hangi] : ['b', 'k', 'n']) {
      const el = sayfa.querySelector(`[data-eg-tn="${a}"]`), c = el.querySelector('.eg-cark-ic'), v = d[a] ?? sol[a];
      el.classList.toggle('bos', d[a] == null);
      c.style.setProperty('--kay', `${kay}px`);
      c.innerHTML = [-2, -1, 0, 1, 2].map((i) => `<span style="--i:${i}">${i && v + i >= TN[a].min && v + i <= TN[a].max ? v + i : ''}</span>`).join('');
      if (!yazma) yaz[a](d[a] == null ? '' : String(d[a]));
      aria[a]();
    }
    const c = d.b >= 70 && d.k >= 40 && d.b > d.k ? tansiyonSinif(d.b, d.k) : null, s = sayfa.querySelector('[data-eg-sinif]');
    s.textContent = c?.ad || ''; s.dataset.renk = c?.renk || '';
    sayfa.querySelectorAll('.eg-olcek i').forEach((x, i) => x.classList.toggle('yan', c?.seviye === i));
  };
  return egSayfa({
    tur: 'tansiyon', baslik: 'Tansiyonun kaç?', tarih, sonra,
    govde: `<div class="eg-alet eg-sahne"><div class="eg-ekran">${['b', 'k', 'n'].map((a) => `<div class="eg-tn-alan" data-eg-tn="${a}"><span class="eg-tn-ad">${TN[a].ad}</span><div class="eg-tn-cark"><div class="eg-cark-ic" aria-hidden="true"></div>${buyukGirdi({ attr: `data-${a} maxlength="3"`, birim: '', ad: `${TN[a].ad}${a === 'n' ? ', istersen' : ' tansiyon (mmHg)'}` })}</div><small>${a === 'n' ? 'istersen' : BIRIM[a]}</small></div>`).join('')}</div>
        <div class="eg-olcek" aria-hidden="true">${'<i></i>'.repeat(6)}</div><p class="eg-sinif" data-eg-sinif aria-live="polite"></p></div>
      <div class="eg-iki tek"><label><span>${ikon('saat', 'k')}Ölçtüğün saat</span>${saatGirdi({ attr: 'data-zaman', etiket: 'Ölçüm saati' })}</label></div>`,
    ciz: (t, sayfa) => {
      if (!yaz.b) {
        for (const a of ['b', 'k', 'n']) {
          const el = sayfa.querySelector(`[data-eg-tn="${a}"] .eg-tn-cark`), T = TN[a], g = sayfa.querySelector(`[data-${a}]`);
          yaz[a] = girdiBagla(g, (v) => { d[a] = Number.isFinite(v) ? Math.round(v) : null; guncelle(sayfa, { a, yazma: true }); });
          const kur = (v) => { d[a] = kis(v, T.min, T.max); };
          aria[a] = kaydirici(el, { ad: a === 'n' ? T.ad : `${T.ad} tansiyon`, min: T.min, max: T.max, adim: 1, oku: () => d[a] ?? sol[a], metin: () => (d[a] == null ? 'seçilmedi' : `${d[a]} ${a === 'n' ? 'atım' : 'milimetre cıva'}`), yaz: (v) => { kur(v); guncelle(sayfa, { a }); } });
          carkBagla(el, { px: 30, adim: 1, min: T.min, max: T.max, oku: () => d[a] ?? sol[a], yaz: kur, ciz: (kay) => guncelle(sayfa, { a, kay }), odak: () => g.focus() });
        }
        sayfa.querySelector('[data-zaman]').value = new Date().toTimeString().slice(0, 5);
      }
      const o = (veri().tansiyon || []).filter((x) => x.t <= t).at(-1);
      sol.b = o?.buyuk ?? TN.b.ilk; sol.k = o?.kucuk ?? TN.k.ilk; sol.n = o?.nabiz ?? TN.n.ilk;
      for (const a of ['b', 'k', 'n']) sayfa.querySelector(`[data-${a}]`).placeholder = sol[a];
      guncelle(sayfa);
    },
    kaydet: (t, sayfa) => {
      const q = (x) => sayfa.querySelector(x), { b, k, n } = d, hata = (a, m) => { alanHatasi(q(`[data-${a}]`), m); const h = q('.eg-tn-alan .alan-hata'); if (h) q('.eg-ekran').after(h); return false; };
      if (!(b >= 70 && b <= 260)) return hata('b', 'Büyük değeri seç, örneğin 120.');
      if (!(k >= 40 && k <= 160)) return hata('k', 'Küçük değeri seç, örneğin 80.');
      if (b <= k) return hata('b', 'Büyük değer küçükten yüksek olmalı.');
      if (n != null && !(n >= 30 && n <= 220)) return hata('n', 'Nabzı 30 ile 220 arasında yaz.');
      if (b - k < 15 && !sor(`${b}/${k}`, q('[data-k]'), `${b}/${k} arası çok dar.`)) { const h = q('.eg-tn-alan .alan-hata'); if (h) q('.eg-ekran').after(h); return false; }
      if (saatGecersiz(sayfa)) return false;
      const geriAl = listeYedegi('tansiyon'), zaman = saatOku(q('[data-zaman]'), new Date().toTimeString().slice(0, 5));
      store.guncelle((s) => {
        s.saglikVeri ??= {};
        s.saglikVeri.tansiyon = [...(s.saglikVeri.tansiyon || []), { t, zaman, buyuk: b, kucuk: k, nabiz: n }].sort((x, y) => (x.t + (x.zaman || '')).localeCompare(y.t + (y.zaman || '')));
      });
      const u = tansiyonUyari();
      bildir(u ? (u.acil ? 'Tansiyon çok yüksek: Ölçüm > Sağlık kartındaki uyarıyı oku' : 'İki ölçümde de 140/90 üstü: doktora görünmeni öneririz') : `${b}/${k} kaydedildi, ${tansiyonSinif(b, k).ad}`, { geriAl });
      return true;
    },
  });
}

// ---------- Vücut yağı: ölçülerden hesaplanır, elle seçilmez ----------
// Kullanıcı kararı (23 Aralık): "girdiği bilgiler neticesinde bizim hesaplayıp göstermemiz lazım". Hesap js/calc.js vucutYagi
// (ABD Donanması formülü; Ölçüm ekranı ve doktor raporuyla aynı sayı). Burada yalnız ölçüler girilir; boy profilden.
const OLCU = { boyun: { ad: 'Boyun', min: 25, max: 65, ilk: 38 }, karin: { ad: 'Karın', min: 50, max: 200, ilk: 95 }, bel: { ad: 'Bel', min: 45, max: 200, ilk: 85 }, kalca: { ad: 'Kalça', min: 60, max: 200, ilk: 105 } };
// t gününe kadarki en son değerler: { boyun, karin, bel, kalca }
export function olculer(t = anahtar(), s = store.get()) {
  const o = {};
  for (const x of s.olcum || []) if (x.t <= t) for (const id of Object.keys(OLCU)) if (x[id] > 0) o[id] = x[id];
  return o;
}
// Hesabın istediği ölçüler (vucutYagi ile aynı seçim: erkekte karın, yoksa bel; kadında bel, yoksa karın, ve kalça)
export const yagOlculeri = (p, o) => (p.cinsiyet === 'k' ? ['boyun', o.bel || !o.karin ? 'bel' : 'karin', 'kalca'] : ['boyun', o.karin || !o.bel ? 'karin' : 'bel']);
// { yuzde } ya da { eksik: [...] } ya da { sorun }; kayıt modunda (hamilelik, emzirme) hesap yok
export function yagHesapla(p, o) {
  if (kayitModu(p)) return { kapali: true };
  const eksik = yagOlculeri(p, o).filter((id) => !(o[id] > 0));
  if (eksik.length) return { eksik };
  const y = vucutYagi(p, o);
  if (!(y >= 3 && y <= 65)) return { sorun: true };
  return { yuzde: Math.round(y * 10) / 10, ayrisma: !!yagDurumu(p, o).ayrisma };
}
export function yagAc(tarih = anahtar(), { sonra } = {}) {
  const S = { min: 20, max: 200, adim: 0.5, buyuk: 5, px: 10, ad: 'Ölçü' }, CEV = 2 * Math.PI * 92, p = store.get().profil;
  let o = {}, ilk = {}, idler = [], sec = 'boyun', serit, yaz = {};
  const kilo = (t) => store.get().tarti.filter((x) => x.t <= t).at(-1)?.kg ?? p.kilo;
  let gun_ = tarih;
  const goster = (sayfa, yazma = null) => {
    const r = yagHesapla(p, o), h = sayfa.querySelector('.eg-halka'), oz = sayfa.querySelector('[data-eg-ozet]');
    h.classList.toggle('bos', r.yuzde == null);
    sayfa.querySelector('[data-eg-halka]').setAttribute('stroke-dasharray', `${(((r.yuzde ?? 0) / 100) * CEV).toFixed(1)} ${CEV.toFixed(1)}`);
    sayfa.querySelector('[data-eg-yuzde]').innerHTML = r.yuzde == null ? '<b>?</b>' : `<b>%${ondalik(r.yuzde)}</b><span>tahmini</span>`;
    const kg = (kilo(gun_) * (r.yuzde ?? 0)) / 100;
    oz.innerHTML = r.kapali ? 'Hamilelikte ve emzirirken vücut yağı hesaplanmaz.' : r.eksik ? `${r.eksik.map((x) => OLCU[x].ad).join(' ve ')} ölçünü gir, hesaplayalım`
      : r.sorun ? 'Bu ölçülerle hesap çıkmıyor, ölçüleri kontrol et' : r.ayrisma ? 'Ölçülerden biri şaşmış olabilir, yeniden ölç' : `<b>${ondalik(kg)} kg</b>yağ, ${ondalik(kilo(gun_) - kg)} kg yağsız`;
    for (const id of idler) {
      const k = sayfa.querySelector(`[data-olcu="${id}"]`);
      k.classList.toggle('secili', id === sec); k.classList.toggle('bos', !(o[id] > 0));
      k.querySelector('input').readOnly = id !== sec;
      if (yazma !== id) yaz[id](o[id] > 0 ? ondalik(o[id]) : '');
    }
  };
  const secim = (sayfa, id) => { sec = id; serit.kur(o[id] || OLCU[id].ilk); serit.once(ilk[id], 'son'); goster(sayfa); };
  const kapali = kayitModu(p);
  return egSayfa({
    tur: 'yag', baslik: 'Vücut yağın', tarih, sonra, gunSabit: kapali,
    govde: `<div class="eg-halka"><svg viewBox="0 0 220 220" aria-hidden="true"><defs><linearGradient id="eg-yag-r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC27A"/><stop offset="1" stop-color="#F07A12"/></linearGradient></defs><circle class="iz" cx="110" cy="110" r="92"/><circle data-eg-halka cx="110" cy="110" r="92" transform="rotate(-90 110 110)"/></svg><div data-eg-yuzde aria-live="polite"></div></div>
      <p class="eg-fark" data-eg-ozet aria-live="polite"></p>
      <div class="eg-olculer" data-eg-olculer${kapali ? ' hidden' : ''}></div><div${kapali ? ' hidden' : ''}>${seritHtml(S)}</div>
      <p class="eg-saatten-not"${kapali ? ' hidden' : ''}>Boy ${ondalik(p.boy)} cm ile birlikte hesaplanır.</p>`,
    ciz: (t, sayfa) => {
      gun_ = t; ilk = olculer(t); o = { ...ilk };
      const yeni = yagOlculeri(p, o);
      if (!serit) {
        serit = seritBagla(sayfa, { ...S, metin: (x) => `${OLCU[sec].ad} ${ondalik(x)} santimetre`, degisti: (x) => { o[sec] = kis(x, OLCU[sec].min, OLCU[sec].max); goster(sayfa); } });
        sayfa.querySelector('[data-eg-olculer]').addEventListener('click', (e) => { const k = e.target.closest('[data-olcu]'); if (k && k.dataset.olcu !== sec) { titret(); secim(sayfa, k.dataset.olcu); } });
      }
      if (yeni.join() !== idler.join()) {
        idler = yeni; yaz = {};
        const kok = sayfa.querySelector('[data-eg-olculer]');
        kok.style.setProperty('--n', idler.length);
        kok.innerHTML = idler.map((id) => `<label data-olcu="${id}"><span>${OLCU[id].ad}</span><span class="eg-olcu-deger"><input inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="–" aria-label="${OLCU[id].ad} (cm)"><small>cm</small></span></label>`).join('');
        for (const id of idler) yaz[id] = girdiBagla(kok.querySelector(`[data-olcu="${id}"] input`), (x) => { o[id] = x > 0 ? Math.round(x * 10) / 10 : null; if (x >= S.min && x <= S.max) serit.kur(x); goster(sayfa, id); });
      }
      secim(sayfa, idler.find((id) => !(o[id] > 0)) || idler.at(p.cinsiyet === 'k' ? 1 : -1));
    },
    kaydet: (t, sayfa) => {
      if (kapali) return true;
      const g = (id) => { secim(sayfa, id); return sayfa.querySelector(`[data-olcu="${id}"] input`); };
      const uyar = (id, m) => { const x = g(id); alanHatasi(x, m); const h = sayfa.querySelector('.eg-olculer .alan-hata'); if (h) sayfa.querySelector('.eg-olculer').after(h); return false; };
      const degisen = idler.filter((id) => o[id] !== ilk[id]);
      for (const id of degisen) if (!(o[id] >= OLCU[id].min && o[id] <= OLCU[id].max)) return uyar(id, `${OLCU[id].ad} ölçünü ${OLCU[id].min} ile ${OLCU[id].max} cm arasında gir.`);
      if (!degisen.length) { const e = idler.find((id) => !(o[id] > 0)); return e ? uyar(e, `${OLCU[e].ad} ölçünü gir.`) : true; }
      const eski = structuredClone(store.get().olcum || []);
      store.guncelle((s) => {
        let k = s.olcum.find((x) => x.t === t);
        if (!k) { k = { t }; s.olcum.push(k); s.olcum.sort((a, b) => a.t.localeCompare(b.t)); }
        for (const id of degisen) k[id] = o[id];
      });
      const r = yagHesapla(p, o);
      bildir(r.yuzde != null ? `Ölçün kaydedildi, vücut yağın yaklaşık %${ondalik(r.yuzde)}` : 'Ölçün kaydedildi', { geriAl: () => store.guncelle((s) => { s.olcum = eski; }) });
      return true;
    },
  });
}
