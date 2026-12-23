// Elle giriş ekranları, sağlık değerleri: nabız (kalbe dokunarak sayılabilir), tansiyon (iki sütun), vücut yağı (halka).
// Ortak parçalar js/elleGiris.js'te. Sağlık değeri önceden dolu gelmez: önceki ölçüm soluk görünür, seçilmeden kaydedilmez.
// Tanı yok; sınıf adları js/saglik.js'ten. Kalp hızı değişkenliği ve gece oksijeni bilerek yok: ilki elle ölçülemez, ikincisi
// gece ortalamasıdır; gündüz parmak ölçümü yazılsa "birkaç gecedir düşük" uyarısı yanlış çıkardı (js/hcVeri.js spo2Dusuk).
import { store, anahtar } from './store.js';
import { ikon, ondalik, ondalikSabit, bildir, titret, tarihYaz, alanHatasi, saatGirdi, saatOku, saatGecersiz, okuSayi } from './ui.js';
import { veri, tansiyonSinif, tansiyonUyari } from './saglik.js';
import { egSayfa, seritHtml, seritBagla, buyukGirdi, girdiBagla, birKez, listeYedegi, surukle, kaydirici } from './elleGiris.js';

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

// ---------- Tansiyon ----------
const TN = { b: { ad: 'Büyük', alan: 'buyuk', min: 70, max: 220, tavan: 260, esik: [130, 140], ilk: 120 }, k: { ad: 'Küçük', alan: 'kucuk', min: 40, max: 130, tavan: 160, esik: [85, 90], ilk: 80 } };
export function tansiyonAc(tarih = anahtar(), { sonra } = {}) {
  const d = { b: null, k: null }, yaz = {}, aria = {}, sol = { b: 120, k: 80 };
  const sor = birKez();
  const oran = (a, v) => kis((v - TN[a].min) / (TN[a].max - TN[a].min), 0, 1);
  const guncelle = (sayfa, yazma = null) => {
    for (const a of ['b', 'k']) {
      const el = sayfa.querySelector(`[data-eg-tup="${a}"]`), v = d[a] ?? sol[a];
      el.style.setProperty('--v', oran(a, v).toFixed(4));
      el.classList.toggle('bos', d[a] == null);
      el.dataset.bant = d[a] == null ? '' : v >= TN[a].esik[1] ? 'yuksek' : v >= TN[a].esik[0] ? 'sinir' : 'iyi';
      if (yazma !== a) yaz[a](d[a] == null ? '' : String(d[a]));
      aria[a]();
    }
    const s = sayfa.querySelector('[data-eg-sinif]'), c = d.b && d.k && d.b > d.k ? tansiyonSinif(d.b, d.k) : null;
    s.textContent = c ? c.ad : ''; s.dataset.renk = c?.renk || '';
  };
  return egSayfa({
    tur: 'tansiyon', baslik: 'Tansiyonun kaç?', tarih, sonra,
    govde: `<div class="eg-tupler">${['b', 'k'].map((a) => `<div class="eg-tup-alan eg-ust"><span class="eg-tup-ad">${TN[a].ad}</span>${buyukGirdi({ attr: `data-${a}`, birim: '', ad: `${TN[a].ad} tansiyon (mmHg)` })}
        <div class="eg-tup" data-eg-tup="${a}"><i class="dolu"><em aria-hidden="true"></em></i>${TN[a].esik.map((x) => `<u style="--h:${oran(a, x).toFixed(4)}"><span>${x}</span></u>`).join('')}</div></div>`).join('')}</div>
      <p class="eg-sinif" data-eg-sinif aria-live="polite"></p>
      <div class="eg-iki"><label><span>${ikon('saat', 'k')}Saat</span>${saatGirdi({ attr: 'data-zaman', etiket: 'Ölçüm saati' })}</label><label><span>${ikon('kalp', 'k')}Nabız, istersen</span><input class="girdi" data-n inputmode="numeric" maxlength="3" placeholder="ör. 72" aria-label="Nabız, isteğe bağlı"></label></div>`,
    ciz: (t, sayfa) => {
      if (!yaz.b) {
        for (const a of ['b', 'k']) {
          const el = sayfa.querySelector(`[data-eg-tup="${a}"]`), T = TN[a];
          yaz[a] = girdiBagla(sayfa.querySelector(`[data-${a}]`), (v) => { d[a] = Number.isFinite(v) ? Math.round(v) : null; guncelle(sayfa, a); });
          aria[a] = kaydirici(el, { ad: `${T.ad} tansiyon`, min: T.min, max: T.tavan, adim: 1, oku: () => d[a] ?? sol[a], metin: () => `${d[a] ?? sol[a]} milimetre cıva`, yaz: (v) => { d[a] = kis(v, T.min, T.tavan); guncelle(sayfa); } });
          surukle(el, (e, ne) => {
            if (ne === 'bitti') return;
            if (ne === 'bas') document.activeElement?.blur?.();
            const r = el.getBoundingClientRect(), v = Math.round(T.min + kis((r.bottom - 6 - e.clientY) / (r.height - 12), 0, 1) * (T.max - T.min));
            if (v !== d[a]) { if (v % 10 === 0) titret(4); d[a] = v; guncelle(sayfa); }
          });
        }
        sayfa.querySelector('[data-zaman]').value = new Date().toTimeString().slice(0, 5);
      }
      const o = (veri().tansiyon || []).filter((x) => x.t <= t).at(-1);
      sol.b = o?.buyuk ?? TN.b.ilk; sol.k = o?.kucuk ?? TN.k.ilk;
      for (const a of ['b', 'k']) sayfa.querySelector(`[data-${a}]`).placeholder = sol[a];
      guncelle(sayfa);
    },
    kaydet: (t, sayfa) => {
      const q = (x) => sayfa.querySelector(x), { b, k } = d;
      if (!(b >= 70 && b <= 260)) { alanHatasi(q('[data-b]'), 'Büyük değeri seç, örneğin 120.'); return false; }
      if (!(k >= 40 && k <= 160)) { alanHatasi(q('[data-k]'), 'Küçük değeri seç, örneğin 80.'); return false; }
      if (b <= k) { alanHatasi(q('[data-b]'), 'Büyük değer küçükten yüksek olmalı.'); return false; }
      if (b - k < 15 && !sor(`${b}/${k}`, q('[data-k]'), `${b}/${k} arası çok dar.`)) return false;
      if (saatGecersiz(sayfa)) return false;
      const ham = q('[data-n]').value.trim(), n = okuSayi(ham);
      if (ham && !(n >= 30 && n <= 220)) { alanHatasi(q('[data-n]'), 'Nabzı 30 ile 220 arasında yaz.'); return false; }
      const geriAl = listeYedegi('tansiyon'), zaman = saatOku(q('[data-zaman]'), new Date().toTimeString().slice(0, 5));
      store.guncelle((s) => {
        s.saglikVeri ??= {};
        s.saglikVeri.tansiyon = [...(s.saglikVeri.tansiyon || []), { t, zaman, buyuk: b, kucuk: k, nabiz: ham ? Math.round(n) : null }].sort((x, y) => (x.t + (x.zaman || '')).localeCompare(y.t + (y.zaman || '')));
      });
      const u = tansiyonUyari();
      bildir(u ? (u.acil ? 'Tansiyon çok yüksek: Ölçüm > Sağlık kartındaki uyarıyı oku' : 'İki ölçümde de 140/90 üstü: doktora görünmeni öneririz') : `${b}/${k} kaydedildi, ${tansiyonSinif(b, k).ad}`, { geriAl });
      return true;
    },
  });
}

// ---------- Vücut yağı (tartının gösterdiği yüzde) ----------
export function yagAc(tarih = anahtar(), { sonra } = {}) {
  const S = { min: 3, max: 70, adim: 0.1, buyuk: 1, px: 9, ad: 'Vücut yağı yüzdesi' }, CEV = 2 * Math.PI * 92;
  let v = null, serit, yaz;
  const sor = birKez(), kilo = (t) => store.get().tarti.filter((x) => x.t <= t).at(-1)?.kg ?? store.get().profil.kilo;
  const goster = (sayfa, t, soluk) => {
    const x = v ?? soluk, kg = kilo(t);
    sayfa.querySelector('[data-eg-halka]').setAttribute('stroke-dasharray', `${((x / 100) * CEV).toFixed(1)} ${CEV.toFixed(1)}`);
    sayfa.querySelector('.eg-halka').classList.toggle('bos', v == null);
    sayfa.querySelector('[data-eg-ozet]').innerHTML = v == null ? '' : `<b>${ondalik((kg * v) / 100)} kg</b>yağ, ${ondalik(kg - (kg * v) / 100)} kg yağsız`;
  };
  let gun_ = tarih, soluk = 25;
  return egSayfa({
    tur: 'yag', baslik: 'Vücut yağın', tarih, sonra,
    govde: `<div class="eg-halka eg-sahne"><svg viewBox="0 0 220 220" aria-hidden="true"><defs><linearGradient id="eg-yag-r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC27A"/><stop offset="1" stop-color="#F07A12"/></linearGradient></defs><circle class="iz" cx="110" cy="110" r="92"/><circle data-eg-halka cx="110" cy="110" r="92" transform="rotate(-90 110 110)"/></svg>
        <div>${buyukGirdi({ attr: 'data-yag', birim: '%', ad: 'Vücut yağı yüzdesi', mod: 'decimal' })}</div></div>
      <p class="eg-fark" data-eg-ozet aria-live="polite"></p>${seritHtml(S)}
      <p class="eg-saatten-not">Tartının gösterdiği yüzdeyi yaz. Mezurayla hesaplanandan ayrı durur.</p>`,
    varMi: (t) => elleMi(gunKaydi('yagTarti', t)),
    ciz: (t, sayfa) => {
      gun_ = t;
      if (!serit) {
        serit = seritBagla(sayfa, { ...S, metin: (x) => `yüzde ${ondalik(x)}`, degisti: (x) => { v = x; yaz(ondalikSabit(x)); goster(sayfa, gun_, soluk); } });
        yaz = girdiBagla(sayfa.querySelector('[data-yag]'), (x) => { v = Number.isFinite(x) ? Math.round(x * 10) / 10 : null; if (v >= S.min && v <= S.max) serit.kur(v); goster(sayfa, gun_, soluk); });
      }
      const x = gunKaydi('yagTarti', t), o = oncekiKayit('yagTarti', t);
      v = x?.yuzde ?? null; soluk = o?.yuzde ?? 25;
      serit.kur(v ?? soluk); serit.once(o?.yuzde, o ? tarihYaz(o.t, true) : ''); sayfa.querySelector('[data-yag]').placeholder = ondalikSabit(soluk); yaz(v == null ? '' : ondalikSabit(v)); goster(sayfa, t, soluk);
    },
    sil: (t) => gunSil('yagTarti', t, 'Vücut yağı'),
    kaydet: (t, sayfa) => {
      const g = sayfa.querySelector('[data-yag]');
      if (!(v >= S.min && v <= S.max)) { alanHatasi(g, 'Yüzdeyi 3 ile 70 arasında seç.'); return false; }
      const o = oncekiKayit('yagTarti', t);
      if (o && Math.abs(o.yuzde - v) > 8 && !sor(v, g, `Önceki %${ondalik(o.yuzde)}.`)) return false;
      const geriAl = listeYedegi('yagTarti');
      gunYaz('yagTarti', { t, yuzde: v });
      bildir(`%${ondalik(v)} vücut yağı kaydedildi`, { geriAl });
      return true;
    },
  });
}
