// Elle giriş ekranları (22 Aralık, kullanıcı: "manuel girer manuel veri girme ekranı güzelleştir ayrı ayrı gitsinler").
// Saatini ya da Apple Sağlık'ı bağlayamayan her veriyi kendine özgü bir ekranla girer: kilo tartının camında, adım bugünün
// sütununu çekerek, uyku kadranda, su bardağı doldurarak, hareket dakika çarkıyla (nabız, tansiyon, yağ: js/elleSaglik.js).
// Dil: docs/tasarim/UFUK.md. Stil: css/elle.css, ilk açılışta yüklenir. Kayıt biçimleri DEĞİŞMEZ: tarti, gunler[t].adim / su /
// hareket, saglikVeri.*; elle girilen değer saatten geleni ezer (kaynak alanı yazılmaz; js/hcVeri.js, js/saglikbag.js).
import { store, anahtar, gun, gunOku, gunEkle, uid, tartiKaydet, tartiSil } from './store.js';
import { hcKiloYaz, hcSuYaz } from './saglikbag.js';
import { HAREKETLER, hareketKcal, adimKcal, adimKm, adimHedefi, suHedefi, trend } from './calc.js';
import { sayfaAc, ikon, esc, sayi, ondalik, ondalikSabit, okuSayi, bildir, titret, tarihEtiket, tarihYaz, gunKisa, takvimAc, alanHatasi, saatGirdi, saatOku, saatGecersiz, azHareket } from './ui.js';
import { uykuSaati, kisaUyku, veri } from './saglik.js';
import { simgeGlif } from './simgeler.js';
import { hareketCizimi } from './elleCizim.js';

const kis = (v, a, b) => Math.max(a, Math.min(b, v));
const yuvarla = (v, adim) => Math.round(Math.round(v / adim) * adim * 100) / 100;
let stilSozu = null;
export const stil = () => (stilSozu ??= new Promise((coz) => {
  if (typeof document === 'undefined') { coz(); return; }
  document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'css/elle.css', onload: coz, onerror: () => { stilSozu = null; coz(); } }));
}));

// ---------- Ortak parçalar ----------
// iPhone'da klavye sayfayı küçültmez (interactive-widget yalnız Chrome'da): açık kalan yüksekliğe göre sayfa yukarı alınır
function klavyeBagla(sayfa) {
  const v = globalThis.visualViewport;
  if (!v) return () => {};
  const olc = () => sayfa.parentElement?.style.setProperty('--eg-klavye', `${Math.max(0, Math.round(innerHeight - v.height - v.offsetTop))}px`);
  v.addEventListener('resize', olc); v.addEventListener('scroll', olc); olc();
  return () => { v.removeEventListener('resize', olc); v.removeEventListener('scroll', olc); };
}
// Sayfa iskeleti: gün şeridi, sahne, altta yapışık Kaydet. ciz(t, sayfa) gün değişince o günün değerini kurar;
// kaydet(t) kayıt olduysa true döner (sayfa kapanır). sil(t) varsa ve varMi(t) doğruysa çöp düğmesi görünür.
export async function egSayfa({ tur, baslik, tarih, govde, ciz, kaydet, sil, varMi, sonra, gunSabit = false }) {
  await stil();
  let t = tarih, birak = () => {};
  const { sayfa, kapat } = sayfaAc({
    baslik, sinif: `as eg eg-${tur} saglik-ekle`,
    icerik: `${gunSabit ? '' : `<div class="eg-gun"><button type="button" class="ikon-dugme" data-eg-gun="-1" aria-label="Önceki gün">${ikon('sol', 'k')}</button>
        <button type="button" class="eg-gun-ad" data-eg-takvim>${ikon('takvim', 'k')}<span data-eg-gun-ad></span></button>
        <button type="button" class="ikon-dugme" data-eg-gun="1" aria-label="Sonraki gün">${ikon('sag', 'k')}</button></div>`}
      <input type="hidden" data-t value="${t}">${govde}
      <div class="eylem-alt eg-alt"><button type="button" class="ikon-dugme eg-sil" data-sil aria-label="Bu kaydı sil" hidden>${ikon('sil')}</button><button type="button" class="dugme esnek" data-kaydet>Kaydet</button></div>`,
    onKapat: () => birak(),
  });
  birak = klavyeBagla(sayfa);
  const kur = (yeni) => {
    t = yeni;
    sayfa.querySelector('[data-t]').value = t;
    const ad = sayfa.querySelector('[data-eg-gun-ad]');
    if (ad) { ad.textContent = tarihEtiket(t); sayfa.querySelector('[data-eg-gun="1"]').disabled = t >= anahtar(); }
    sayfa.querySelectorAll('.alan-hata').forEach((x) => x.remove());
    sayfa.querySelector('[data-sil]').hidden = !(sil && varMi?.(t));
    ciz(t, sayfa);
  };
  sayfa.addEventListener('click', async (e) => {
    const g = e.target.closest('[data-eg-gun]');
    if (g && !g.disabled) { titret(); kur(gunEkle(t, +g.dataset.egGun)); return; }
    if (e.target.closest('[data-eg-takvim]')) { const y = await takvimAc({ deger: t, max: anahtar() }); if (y && sayfa.isConnected) kur(y); return; }
    if (e.target.closest('[data-sil]')) { sil(t); kapat(); sonra?.(); return; }
    if (e.target.closest('[data-kaydet]') && kaydet(t, sayfa)) { titret(15); kapat(); sonra?.(); }
  });
  kur(t);
  return { sayfa, kapat, gun: () => t };
}

// Parmakla sürükleme: fn(e, 'bas' | 'suruk' | 'bitti'). Sayfa kaymaz (touch-action css'te), parmak dışarı taşsa da izlenir.
export function surukle(el, fn) {
  let id = null;
  el.addEventListener('pointerdown', (e) => { if (id != null || e.button > 0) return; if (fn(e, 'bas') === false) return; id = e.pointerId; try { el.setPointerCapture(id); } catch { /* yapay olay */ } e.preventDefault(); });
  el.addEventListener('pointermove', (e) => { if (e.pointerId === id) fn(e, 'suruk'); });
  for (const o of ['pointerup', 'pointercancel']) el.addEventListener(o, (e) => { if (e.pointerId === id) { id = null; fn(e, 'bitti'); } });
}
// Ekran okuyucu ve klavye: ok tuşlarıyla bir adım
export function kaydirici(el, { ad, min, max, adim, oku, yaz, metin }) {
  Object.entries({ role: 'slider', tabindex: '0', 'aria-label': ad, 'aria-valuemin': min, 'aria-valuemax': max }).forEach(([k, v]) => el.setAttribute(k, v));
  el.addEventListener('keydown', (e) => {
    const y = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
    if (y) { e.preventDefault(); yaz(oku() + y * adim); }
  });
  return () => { el.setAttribute('aria-valuenow', oku()); el.setAttribute('aria-valuetext', metin()); };
}

// Kayan şerit (mezura): çizgiler css deseni, rakamlar yalnız büyük birimlerde. px: bir adımın boyu.
export const seritHtml = ({ min, max, adim, buyuk, px = 10, ad }) => {
  const n = Math.round((max - min) / adim), b = Math.round(buyuk / adim);
  let r = '';
  for (let i = 0; i <= n; i += b) r += `<span style="left:${i * px}px">${ondalik(min + i * adim)}</span>`;
  return `<div class="eg-serit" data-eg-serit="${esc(ad)}" style="--px:${px}px;--b:${b}"><div class="eg-serit-pencere"><div class="eg-serit-yol" style="width:${n * px + 2}px">${r}<i class="eg-once" hidden><em></em></i></div></div><span class="eg-imlec" aria-hidden="true"></span></div>`;
};
export function seritBagla(kok, { min, max, adim, px = 10, metin, degisti }) {
  const el = kok.querySelector('[data-eg-serit]'), pen = el.querySelector('.eg-serit-pencere'), once = el.querySelector('.eg-once');
  let v = min, kendi = 0, z = 0;
  const yer = (x) => Math.round(((x - min) / adim) * px);
  const git = (x, yumusak = false) => { kendi = performance.now(); pen.scrollTo({ left: yer(x), behavior: yumusak && !azHareket() ? 'smooth' : 'instant' }); };
  const aria = kaydirici(pen, { ad: el.dataset.egSerit, min, max, adim, oku: () => v, metin: () => metin(v), yaz: (x) => { v = kis(yuvarla(x, adim), min, max); git(v); degisti(v); aria(); } });
  let elle = false;
  for (const o of ['pointerdown', 'touchstart', 'wheel']) pen.addEventListener(o, () => { elle = true; }, { passive: true });
  pen.addEventListener('scroll', () => {
    if (!elle || performance.now() - kendi < 60) return; // kendi kaydırmamız değeri değiştirmez
    const y = kis(yuvarla(min + (pen.scrollLeft / px) * adim, adim), min, max);
    if (y !== v) { if (Math.floor(y / (adim * 10)) !== Math.floor(v / (adim * 10))) titret(4); v = y; degisti(v); aria(); }
    clearTimeout(z); z = setTimeout(() => { if (Math.abs(pen.scrollLeft - yer(v)) > 1) git(v, true); }, 150);
  }, { passive: true });
  // Fareyle sürükleme (masaüstü web): dokunmada kaydırma tarayıcının
  let f = null;
  pen.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { f = { x: e.clientX, s: pen.scrollLeft }; pen.setPointerCapture(e.pointerId); } });
  pen.addEventListener('pointermove', (e) => { if (f) pen.scrollLeft = f.s - (e.clientX - f.x); });
  pen.addEventListener('pointerup', () => { f = null; });
  return { kur: (x) => { v = kis(yuvarla(x, adim), min, max); elle = false; git(v); requestAnimationFrame(() => { if (!elle) git(v); }); aria(); }, deger: () => v,
    once: (x, yazi) => { once.hidden = x == null || x < min || x > max; if (!once.hidden) { once.style.left = `${yer(x)}px`; once.classList.toggle('sol', x < v); once.firstChild.textContent = yazi; } } };
}
// Sayının kendisi girdidir: dokununca klavye açılır, tamamı seçilir
export const buyukGirdi = ({ attr, birim, ad, mod = 'numeric' }) => `<label class="eg-sayi"><input ${attr} class="eg-girdi" inputmode="${mod}" autocomplete="off" enterkeyhint="done" aria-label="${esc(ad)}"><span>${birim}</span></label>`;
export function girdiBagla(g, fn) {
  // Virgül ve nokta dar: sayı ile birim arasında boşluk kalmasın
  const boy = () => { const m = g.value || g.placeholder || '0', n = (m.match(/[.,]/g) || []).length; g.style.width = `calc(${(Math.max(1, m.length - n) + n * 0.42).toFixed(2)}ch - ${(m.length * 0.035).toFixed(3)}em + 10px)`; };
  g.addEventListener('focus', () => setTimeout(() => g.select?.(), 0));
  g.addEventListener('input', () => { boy(); fn(okuSayi(g.value.replace(/\.(?=\d{3}\b)/g, ''))); });
  g.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); g.blur(); } });
  return (metin) => { if (document.activeElement !== g || g.value !== metin) g.value = metin; g.removeAttribute('aria-invalid'); g.closest('.eg-sahne, .eg-ust')?.querySelectorAll('.alan-hata').forEach((x) => x.remove()); boy(); };
}
// Şüpheli değer bir kez sorulur; aynı değerle yeniden Kaydet'e dokunulursa geçer
export const birKez = () => { let son = null; return (deger, el, metin) => { if (son === deger) return true; son = deger; alanHatasi(el, `${metin} Doğruysa yeniden Kaydet'e dokun.`); return false; }; };

// Günün verilen alanlarını olduğu gibi geri koyar; gün bu girişle doğduysa ve boşsa kalkar
export function gunYedegi(t, alanlar) {
  const g = gunOku(t), once = g ? structuredClone(Object.fromEntries(alanlar.filter((a) => a in g).map((a) => [a, g[a]]))) : null;
  return () => store.guncelle((s) => {
    const y = s.gunler[t];
    if (!y) return;
    for (const a of alanlar) if (once && a in once) y[a] = structuredClone(once[a]); else delete y[a];
    y.su ??= 0; y.adim ??= 0; y.hareket ??= [];
    if (!g && !y.su && !y.adim && !y.hareket.length && Object.values(y.ogun || {}).every((o) => !o?.length)) delete s.gunler[t];
  });
}
function tartiYedegi(gunler) {
  const once = store.get().tarti.filter((x) => gunler.includes(x.t)).map((x) => ({ ...x })), kilo = store.get().profil.kilo;
  return () => store.guncelle((s) => {
    s.tarti = [...s.tarti.filter((x) => !gunler.includes(x.t)), ...once].sort((a, b) => a.t.localeCompare(b.t));
    s.profil.kilo = s.tarti.at(-1)?.kg ?? kilo; // ilk tartı geri alınınca kurulumdaki kilo kalır
  });
}
// Health Connect'e yazma "Geri al" süresi bitince (ya da uygulama arkaya geçince): geri alınan değer oradan geri gelmesin
let hcBekleyen = null;
const hcBosalt = () => { const b = hcBekleyen; hcBekleyen = null; if (b) { clearTimeout(b.z); b.yaz(); } };
const hcVazgec = () => { if (hcBekleyen) clearTimeout(hcBekleyen.z); hcBekleyen = null; };
const hcSonra = (yaz) => { hcBosalt(); hcBekleyen = { yaz, z: setTimeout(hcBosalt, 5200) }; hcBekleyen.z?.unref?.(); };
globalThis.document?.addEventListener?.('visibilitychange', () => { if (document.visibilityState === 'hidden') hcBosalt(); });

const onceki = (t) => { const a = anahtar(), d = Math.round((new Date(a) - new Date(t)) / 864e5); return d === 0 ? 'bugün' : d === 1 ? 'dün' : tarihYaz(t, true); };

// ---------- Kilo: tartının camı ve altında mezura ----------
export const TARTI_FARK_SOR = 7; // kg: son tartıdan bu kadar uzak değer büyük ihtimalle yazım hatası, bir kez sorulur
export function kiloAc(tarih = anahtar(), mevcut = null, { sonra } = {}) {
  const S = { min: 30, max: 350, adim: 0.1, buyuk: 1, px: 10, ad: 'Kilo' };
  let kg = 0, serit, yaz, once = null;
  const sor = birKez(), oGun = (t) => store.get().tarti.find((x) => x.t === t);
  const fark = (sayfa) => {
    const f = sayfa.querySelector('[data-eg-fark]'), d = once ? Math.round((kg - once.kg) * 10) / 10 : 0;
    f.innerHTML = !once ? 'İlk tartın' : `<b>${d === 0 ? 'Aynı' : `${d > 0 ? '+' : '−'}${ondalik(Math.abs(d))} kg`}</b> ${onceki(once.t)} ${ondalikSabit(once.kg)}`;
  };
  return egSayfa({
    tur: 'kilo', baslik: 'Kaç kilosun?', tarih, sonra,
    govde: `<div class="eg-sahne"><div class="eg-tarti"><div class="eg-cam">${buyukGirdi({ attr: 'data-kg', birim: 'kg', ad: 'Kilo (kg)', mod: 'decimal' })}</div><p class="eg-fark" data-eg-fark aria-live="polite"></p></div></div>
      ${seritHtml(S)}
      <div class="eg-ince"><button type="button" class="ikon-dugme" data-d="-0.1" data-tekrarla aria-label="0,1 azalt">${ikon('eksi')}</button><button type="button" class="ikon-dugme" data-d="0.1" data-tekrarla aria-label="0,1 artır">${ikon('arti')}</button></div>`,
    varMi: (t) => !!oGun(t),
    ciz: (t, sayfa) => {
      if (!serit) {
        const g = sayfa.querySelector('[data-kg]');
        serit = seritBagla(sayfa, { ...S, metin: (v) => `${ondalik(v)} kilo`, degisti: (v) => { kg = v; yaz(ondalikSabit(v)); fark(sayfa); } });
        yaz = girdiBagla(g, (v) => { kg = v; if (v >= S.min && v <= S.max) { serit.kur(v); kg = Math.round(v * 10) / 10; fark(sayfa); } });
        sayfa.addEventListener('click', (e) => {
          const d = e.target.closest('[data-d]');
          if (d) { kg = kis(yuvarla((kg || S.min) + +d.dataset.d, 0.1), S.min, S.max); serit.kur(kg); yaz(ondalikSabit(kg)); fark(sayfa); titret(); }
        });
      }
      const l = store.get().tarti;
      once = l.filter((x) => x.t < t).at(-1) || null;
      kg = oGun(t)?.kg ?? once?.kg ?? l[0]?.kg ?? store.get().profil.kilo;
      if (t === tarih && mevcut != null) kg = mevcut;
      serit.kur(kg); serit.once(once?.kg, once ? onceki(once.t) : ''); yaz(ondalikSabit(kg)); fark(sayfa);
    },
    sil: (t) => { const geriAl = tartiYedegi([t]); hcVazgec(); tartiSil(t); bildir('Tartı silindi', { geriAl }); },
    kaydet: (t, sayfa) => {
      const g = sayfa.querySelector('[data-kg]'), v = Math.round(okuSayi(g.value) * 10) / 10;
      if (!(v >= S.min && v <= S.max)) { alanHatasi(g, 'Kilonu 30 ile 350 arasında yaz, örneğin 82,4.'); return false; }
      const yakin = store.get().tarti.filter((x) => x.t !== t).at(-1);
      if (yakin && Math.abs(v - yakin.kg) > TARTI_FARK_SOR && !sor(v, g, `Son tartın ${ondalikSabit(yakin.kg)} kg.`)) return false;
      // Düzenlemede gün değiştiyse kayıt taşınır; önceki günün tartısı yalnız "Düzenle" ile açıldıysa kalkar
      const tasi = mevcut != null && t !== tarih, geriAl = tartiYedegi([...new Set([t, tarih])]);
      if (tasi) tartiSil(tarih);
      const tr = trend().filter((x) => x.t < t).pop();
      tartiKaydet(t, v);
      hcSonra(() => hcKiloYaz(v, t));
      if (tr && v - tr.trend > 0.8) bildir(`${ondalikSabit(v)} kg kaydedildi: trendin ${ondalik(v - tr.trend)} kg üstünde, büyük ihtimalle su.`, { eylem: { ad: 'Neden?', calistir: () => import('./hikaye.js').then((m) => m.hikayeAcId('neden-sicrama')) } });
      else bildir(`${ondalikSabit(v)} kg kaydedildi`, { geriAl: () => { hcVazgec(); geriAl(); } });
      return true;
    },
  });
}

// ---------- Adım: bugünün sütunu parmakla yükselir ----------
export const ADIM_TAVAN = (l) => Math.max(12000, Math.ceil((Math.max(0, ...l) * 1.15) / 4000) * 4000);
export function adimAc(tarih = anahtar(), { sonra } = {}) {
  let a = 0, tavan = 12000, yaz, aria, gunler = [];
  const sor = birKez();
  const guncelle = (sayfa, yazma = false) => {
    sayfa.querySelector('.eg-sutunlar').style.setProperty('--v', kis(a / tavan, 0, 1).toFixed(4));
    if (!yazma) yaz(a ? sayi(a) : '');
    sayfa.querySelector('[data-eg-ozet]').textContent = `${ondalik(adimKm(a))} km, ${sayi(adimKcal(a))} kcal`;
    aria();
  };
  return egSayfa({
    tur: 'adim', baslik: 'Kaç adım attın?', tarih, sonra,
    govde: `<div class="eg-ust">${buyukGirdi({ attr: 'data-adim placeholder="0"', birim: 'adım', ad: 'Adım sayısı' })}<p class="eg-fark" data-eg-ozet aria-live="polite"></p></div>
      <div class="eg-sutunlar" data-eg-sutun></div>
      <div class="eg-hizli" role="group" aria-label="Hızlı ekle">${[500, 1000, 2500, 5000].map((x) => `<button type="button" class="eg-hap" data-eg-arti="${x}">+${sayi(x)}</button>`).join('')}</div>
      <button type="button" class="eg-saatten" data-eg-saatten hidden></button>`,
    varMi: (t) => !!(gunOku(t)?.adim && !['hc', 'tel'].includes(gunOku(t).adimKaynak)),
    ciz: (t, sayfa) => {
      const el = sayfa.querySelector('[data-eg-sutun]');
      if (!yaz) {
        yaz = girdiBagla(sayfa.querySelector('[data-adim]'), (v) => { a = v > 0 ? Math.round(v) : 0; guncelle(sayfa, true); });
        aria = kaydirici(el, { ad: 'Adım sayısı', min: 0, max: 100000, adim: 100, oku: () => a, metin: () => `${sayi(a)} adım`, yaz: (v) => { a = kis(v, 0, 100000); guncelle(sayfa); } });
        surukle(el, (e, ne) => {
          if (ne === 'bitti') { el.classList.remove('tutuk'); return; }
          if (ne === 'bas') { document.activeElement?.blur?.(); el.classList.add('tutuk'); }
          const r = el.querySelector('.eg-alan').getBoundingClientRect(), y = Math.round((kis((r.bottom - e.clientY) / r.height, 0, 1) * tavan) / 100) * 100;
          if (y !== a) { if (Math.floor(y / 1000) !== Math.floor(a / 1000)) titret(4); a = y; guncelle(sayfa); }
        });
        sayfa.addEventListener('click', (e) => {
          const h = e.target.closest('[data-eg-arti]');
          if (h) { a = Math.min(100000, a + +h.dataset.egArti); if (a > tavan) kur(a); guncelle(sayfa); titret(); return; }
          const s = e.target.closest('[data-eg-saatten]');
          if (s) { a = +s.dataset.egSaatten; sayfa.dataset.saatten = '1'; guncelle(sayfa); s.hidden = true; }
        });
      }
      const kur = (v) => {
        const hedef = adimHedefi(t).hedef;
        tavan = ADIM_TAVAN([...gunler.map((x) => x.a), v, hedef]);
        el.innerHTML = `<div class="eg-alan">${gunler.map((x) => `<i style="--v:${(x.a / tavan).toFixed(3)}"></i>`).join('')}<i class="simdi"><em aria-hidden="true"></em></i>${hedef ? `<u style="--v:${(hedef / tavan).toFixed(4)}"><span>hedef ${sayi(hedef)}</span></u>` : ''}</div>
          <div class="eg-gunler" aria-hidden="true">${gunler.map((x) => `<span>${gunKisa(x.t)}</span>`).join('')}<b>${t === anahtar() ? 'Bugün' : gunKisa(t)}</b></div>`;
      };
      const g = gunOku(t);
      gunler = Array.from({ length: 6 }, (_, i) => gunEkle(t, i - 6)).map((x) => ({ t: x, a: gunOku(x)?.adim || 0 }));
      a = g?.adim || 0; delete sayfa.dataset.saatten;
      kur(a);
      const sb = sayfa.querySelector('[data-eg-saatten]');
      sb.hidden = !g?.adimHc; sb.dataset.egSaatten = g?.adimHc || 0; sb.textContent = `Saatindeki ${sayi(g?.adimHc)} adımı kullan`;
      guncelle(sayfa);
    },
    sil: (t) => { const geriAl = gunYedegi(t, ['adim', 'adimKaynak', 'adimHc']); store.guncelle(() => adimYaz(gun(t), 0)); bildir('Adım silindi', { geriAl }); },
    kaydet: (t, sayfa) => {
      const g = sayfa.querySelector('[data-adim]'), o = gunOku(t);
      if (!(a >= 0 && a <= 100000)) { alanHatasi(g, '0 ile 100.000 arasında bir sayı yaz.'); return false; }
      if (a > 50000 && !sor(a, g, `${sayi(a)} adım çok yüksek.`)) return false;
      const geriAl = gunYedegi(t, ['adim', 'adimKaynak', 'adimHc']);
      store.guncelle(() => { const y = gun(t); if (sayfa.dataset.saatten && y.adimHc === a) { y.adim = a; y.adimKaynak = 'hc'; delete y.adimHc; } else if (!(o?.adimKaynak && o.adim === a)) adimYaz(y, a); });
      bildir(`${sayi(a)} adım kaydedildi`, { geriAl });
      return true;
    },
  });
}
// Elle yazılan adım geçerlidir; saatten gelmiş sayı yanında kalır (kartta "Onu kullan"). 0 yazılırsa saat yeniden doldurur.
export function adimYaz(g, a) {
  if (g.adimKaynak === 'hc' && g.adim && g.adim !== a) g.adimHc = g.adim;
  g.adim = a;
  delete g.adimKaynak;
  if (!a) delete g.adimHc;
}

// ---------- Uyku: 24 saatlik kadran, iki tutamak ----------
const dkOku = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const dkYaz = (d) => { const x = ((Math.round(d) % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
const sureYaz = (dk) => `${Math.floor(dk / 60)}<small>sa</small>${dk % 60 ? ` ${dk % 60}<small>dk</small>` : ''}`;
const KALITE = ['', 'Çok huzursuz', 'Huzursuz', 'Orta', 'İyi', 'Çok iyi'];
const AGIZ = ['', 'M8 17q4-4.6 8 0', 'M8.4 16.2q3.6-2.4 7.2 0', 'M8.6 15.6h6.8', 'M8.4 14.8q3.6 2.8 7.2 0', 'M7.8 14q4.2 5.4 8.4 0'];
const R = 118, M = 150;
const nokta = (dk, r = R) => { const o = (dk / 1440) * 2 * Math.PI; return [M + r * Math.sin(o), M - r * Math.cos(o)]; };
const yay = (a, b, r = R) => { const s = ((b - a + 1440) % 1440) || 1440, [x1, y1] = nokta(a, r), [x2, y2] = nokta(a + Math.min(s, 1439), r); return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${s > 720 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`; };
export function uykuAc(tarih = anahtar(), { sonra } = {}) {
  let y = 1410, k = 420, kalite = 3;
  const sor = birKez(), kayit = (t) => (veri().uyku || []).find((x) => x.t === t);
  const sure = () => ((k - y + 1440) % 1440) || 1440;
  let ariaY, ariaK;
  const guncelle = (sayfa, yazma = null) => {
    const q = (x) => sayfa.querySelector(x);
    q('[data-eg-yay]').setAttribute('d', yay(y, k));
    for (const [ad, v] of [['y', y], ['k', k]]) { const [a, b] = nokta(v); q(`[data-eg-tut="${ad}"]`).setAttribute('transform', `translate(${a.toFixed(2)} ${b.toFixed(2)})`); }
    q('[data-eg-sure]').innerHTML = sureYaz(sure());
    if (yazma !== 'y') q('[data-y]').value = dkYaz(y);
    if (yazma !== 'k') q('[data-k]').value = dkYaz(k);
    sayfa.querySelectorAll('[data-q]').forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.q === kalite)));
    q('[data-eg-kalite]').textContent = KALITE[kalite];
    ariaY(); ariaK();
  };
  return egSayfa({
    tur: 'uyku', baslik: 'Nasıl uyudun?', tarih, sonra,
    govde: `<div class="eg-kadran" data-eg-kadran><svg viewBox="0 0 300 300">
        <defs><linearGradient id="eg-gece" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FA2FF"/><stop offset=".55" stop-color="#B48CFF"/><stop offset="1" stop-color="#FFC36B"/></linearGradient></defs>
        <circle class="eg-iz" cx="150" cy="150" r="${R}"/><g class="eg-saatler" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => { const [a, b] = nokta(i * 60, 88), [c, d] = nokta(i * 60, i % 6 ? 84 : 80); return i % 6 ? `<path d="M${a.toFixed(1)} ${b.toFixed(1)}L${c.toFixed(1)} ${d.toFixed(1)}"/>` : `<text x="${nokta(i * 60, 80)[0].toFixed(1)}" y="${(nokta(i * 60, 80)[1] + 4.5).toFixed(1)}">${String(i).padStart(2, '0')}</text>`; }).join('')}</g>
        <path class="eg-once-yay" data-eg-once-yay /><path class="eg-yay" data-eg-yay />
        <g class="eg-tut" data-eg-tut="y"><circle r="21"/><path transform="translate(-10.5 -10.5) scale(.875)" d="M19.9 14.5A8.3 8.3 0 1 1 9.5 4.1a6.7 6.7 0 0 0 10.4 10.4z"/></g>
        <g class="eg-tut" data-eg-tut="k"><circle r="21"/><path transform="translate(-10.5 -10.5) scale(.875)" d="M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2z"/><path class="eg-isin" transform="translate(-10.5 -10.5) scale(.875)" d="M12 2.4v1.8M12 19.8v1.8M2.4 12h1.8M19.8 12h1.8M5.2 5.2l1.3 1.3M17.5 17.5l1.3 1.3M18.8 5.2l-1.3 1.3M6.5 17.5l-1.3 1.3"/></g>
      </svg><p class="eg-sure" data-eg-sure aria-live="polite"></p></div>
      <div class="eg-iki"><label><span>${ikon('ay', 'k')}Yattın</span>${saatGirdi({ attr: 'data-y', etiket: 'Yatış saati' })}</label><label><span>${ikon('saat', 'k')}Kalktın</span>${saatGirdi({ attr: 'data-k', etiket: 'Kalkış saati' })}</label></div>
      <div class="eg-kalite"><div role="group" aria-label="Uyku kalitesi">${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="eg-yuz" data-q="${n}" aria-label="${KALITE[n]}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8.6 9.6v.6M15.4 9.6v.6"/><path d="${AGIZ[n]}"/></svg></button>`).join('')}</div><p data-eg-kalite aria-live="polite"></p></div>
      <p class="eg-saatten-not" data-eg-not hidden></p>`,
    varMi: (t) => { const x = kayit(t); return !!x && x.kaynak !== 'hc'; },
    ciz: (t, sayfa) => {
      const kad = sayfa.querySelector('[data-eg-kadran]');
      if (!ariaY) {
        const kay = (ad, oku, yazD, etiket) => kaydirici(sayfa.querySelector(`[data-eg-tut="${ad}"]`), { ad: etiket, min: 0, max: 1435, adim: 5, oku, metin: () => dkYaz(oku()), yaz: (v) => { yazD((v + 1440) % 1440); guncelle(sayfa); } });
        ariaY = kay('y', () => y, (v) => { y = v; }, 'Yatış saati'); ariaK = kay('k', () => k, (v) => { k = v; }, 'Kalkış saati');
        let ne = null, son = 0;
        surukle(kad, (e, hal) => {
          if (hal === 'bitti') { ne = null; kad.classList.remove('tutuk'); return true; }
          const r = kad.querySelector('svg').getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 300 - M, z = ((e.clientY - r.top) / r.height) * 300 - M;
          const dk = ((Math.atan2(x, -z) / (2 * Math.PI)) * 1440 + 1440) % 1440, uz = Math.hypot(x, z);
          const ara = (v) => { const d = Math.abs(v - dk) % 1440; return Math.min(d, 1440 - d); };
          if (hal === 'bas') {
            if (uz < 78 || uz > 152) return false;
            // Tutamağa yakınsa o tutamak; yayın ortasından tutulursa gece bütün olarak kayar
            const yy = ara(y), kk = ara(k), icinde = ((dk - y + 1440) % 1440) < sure();
            ne = Math.min(yy, kk) < 75 || !icinde ? (yy <= kk ? 'y' : 'k') : 'hepsi';
            son = dk; kad.classList.add('tutuk'); document.activeElement?.blur?.();
            if (ne === 'hepsi') return true;
          }
          const b = (v) => (Math.round(v / 5) * 5 + 1440) % 1440, eski = y + k;
          if (ne === 'hepsi') { const f = Math.round((((dk - son + 2160) % 1440) - 720) / 5) * 5; if (f) { y = b(y + f); k = b(k + f); son = (son + f + 1440) % 1440; } } else if (ne === 'y') { if (b(dk) !== k) y = b(dk); } else if (b(dk) !== y) k = b(dk);
          if (y + k !== eski) { if ((y + k) % 15 === 0) titret(3); guncelle(sayfa); }
          return true;
        });
        sayfa.addEventListener('input', (e) => { const g = e.target.closest('[data-saat-24]'), v = g && saatOku(g); if (v) { if (g.matches('[data-y]')) y = dkOku(v); else k = dkOku(v); guncelle(sayfa, g.matches('[data-y]') ? 'y' : 'k'); } });
        sayfa.addEventListener('click', (e) => { const q = e.target.closest('[data-q]'); if (q) { kalite = +q.dataset.q; titret(); guncelle(sayfa); } });
      }
      const x = kayit(t), o = (veri().uyku || []).filter((u) => u.t < t && u.yatis && u.kalkis).at(-1);
      y = dkOku(x?.yatis || o?.yatis || '23:30'); k = dkOku(x?.kalkis || o?.kalkis || '07:00'); kalite = x?.kalite || 3;
      sayfa.querySelector('[data-eg-once-yay]').setAttribute('d', o ? yay(dkOku(o.yatis), dkOku(o.kalkis), 146) : '');
      const n = sayfa.querySelector('[data-eg-not]');
      n.hidden = x?.kaynak !== 'hc'; n.textContent = `Bu gece ${x?.kaynakAd || 'saatinden'} geldi. Kaydedersen seninki geçerli olur.`;
      guncelle(sayfa);
    },
    sil: (t) => { const geriAl = listeYedegi('uyku'); store.guncelle((s) => { s.saglikVeri.uyku = s.saglikVeri.uyku.filter((x) => x.t !== t); }); bildir('Uyku kaydı silindi', { geriAl }); },
    kaydet: (t, sayfa) => {
      if (saatGecersiz(sayfa)) return false;
      const yatis = saatOku(sayfa.querySelector('[data-y]')), kalkis = saatOku(sayfa.querySelector('[data-k]'));
      if (!yatis || !kalkis) { alanHatasi(sayfa.querySelector(yatis ? '[data-k]' : '[data-y]'), 'Saati yaz, örneğin 23:30.'); return false; }
      const saat = uykuSaati(yatis, kalkis), eski = kayit(t);
      if ((saat < 2 || saat > 14) && !sor(yatis + kalkis, sayfa.querySelector('[data-k]'), `${ondalik(saat)} saat uyku çıkıyor.`)) return false;
      const geriAl = listeYedegi('uyku');
      store.guncelle((s) => {
        s.saglikVeri ??= {};
        s.saglikVeri.uyku = [...(s.saglikVeri.uyku || []).filter((x) => x.t !== t), { t, yatis, kalkis, saat, kalite, ...(eski?.sekerleme ? { sekerleme: eski.sekerleme } : {}) }].sort((a, b) => a.t.localeCompare(b.t));
      });
      bildir(t === anahtar() && kisaUyku() ? 'Üç gecedir 6 saatin altında uyuyorsun; bu gece erken yatmayı dene' : `${ondalik(saat)} saat uyku kaydedildi`, { geriAl });
      return true;
    },
  });
}
// Sağlık listelerinden birini olduğu gibi geri koyar
export function listeYedegi(tur) {
  const l = structuredClone(veri()[tur] || null);
  return () => store.guncelle((s) => { s.saglikVeri ??= {}; if (l) s.saglikVeri[tur] = l; else delete s.saglikVeri[tur]; });
}
