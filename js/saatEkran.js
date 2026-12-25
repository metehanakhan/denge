// "Saatini bağla" (22 Aralık, kullanıcı: "Saat bağlama adımlarını anlatmak, gerekli izinleri ve yönlendirmeleri sağlamak
// lazım"): saatini seç → adımlar → izin → canlı kontrol. İzin verilmezse, Health Connect yoksa ya da eskiyse ve veri
// gelmezse ne yapılacağı aynı sayfadadır. "Saatim yok" telefonun kendi adımına götürür. Veri: js/saatMarka.js; tür tür
// durum (saatten mi telefondan mı, ne eksik): js/saatDurum.js; resimli "Nasıl yapılır?": js/nasilYap.js.
import { hesapta } from './bolme.js';
import { yolKartlari } from './yolSecim.js';
import { store, anahtar, gunFarki } from './store.js';
import { sayfaAc, ikon, esc, bildir, tarihYaz } from './ui.js';
import { simgeKutusu, simgeGlif } from './simgeler.js';
import { tikSvg } from './kocKarti.js';
import { adimHedefi } from './calc.js';
import { saatCiz, kadranVerisi } from './saatCizim.js';
import { MARKALAR, marka, markaYolu, TUR_KISA, TUR_SIMGE, TELEFON_YOLU, ELLE_YOLU } from './saatMarka.js';
import { saatDurum, SIRA } from './saatDurum.js';
import { HC_OKU, turAcik, hcDestek, hcBagli, hcBaglan, hcSenkron, hcIzinBak } from './saglikbag.js';
import { telDestek, telSenkron, telSdk, telefonSaysin } from './telefonAdim.js';
import { yonlendir, yukluMu } from './yonlendir.js';
import { KESTIRME } from './appleVeri.js';

// Stil ayrı dosyada (css/saglik.css): Sağlık, Uyku ve anlatım ekranlarıyla ortak, ilk açılışta yüklenir
export function stil() {
  if (document.querySelector('link[data-saglik]')) return;
  const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'css/saglik.css' }); l.dataset.saglik = ''; document.head.append(l);
}
const kur = (yeni) => store.guncelle((s) => { s.saatKur = { ...(s.saatKur || {}), ...yeni }; });
export const gunYaz = (t) => { const f = gunFarki(t, anahtar()); return f === 0 ? 'bugün' : f === 1 ? 'dün' : tarihYaz(t, true); };

// Yol: saat → uygulamalar → Kiloa. n: biten durak sayısı
const zincir = (m, n) => {
  const l = ['Saatin', ...m.zincir, 'Kiloa'];
  return `<ol class="sb-yol" aria-label="${esc(l.join(', sonra '))}">${l.map((x, i) => `<li class="${i <= n ? 'tamam' : ''}"><i>${i === 0 ? simgeGlif('saat', 22) : i === l.length - 1 ? '<img src="icons/f6/icon-192.png" alt="" width="26" height="26">' : simgeGlif(/sync/i.test(x) ? 'esitle' : 'saglikUyg', 22)}</i><span>${esc(x)}</span></li>`).join('')}</ol>`;
};

const secHtml = () => `
  <h3 class="sb-soru">Saatin hangisi?</h3>
  <div class="sb-markalar">${MARKALAR.map((m) => `<button class="sb-marka" data-marka="${m.id}"><b>${esc(m.ad)}</b>${m.alt ? `<span>${esc(m.alt)}</span>` : ''}</button>`).join('')}</div>
  <button class="sb-telefon" data-telefon>${saatCiz(null, { boy: 92, telefon: true })}<span class="esnek"><b>Saatim yok</b><span>Adımımı telefonum saysın</span></span>${ikon('sag', 'k')}</button>
  <button class="metin-dugme sb-ayrinti" data-hc-ac>Bağlantı ayarları</button>`;

const nasilDugmesi = (m) => `<button type="button" class="sb-nasil" data-nasil>${ikon('bilgi', 'k')} Nasıl yapılır?</button>`;
// Doğrudan yol olmadıysa: öteki yollar, her biri kendi bedeliyle
const yolHtml = (baslik, alt, yollar, m) => `<h3 class="sb-soru">${esc(baslik)}</h3>${alt ? `<p class="sb-not sol">${esc(alt)}</p>` : ''}
  ${yolKartlari(yollar)}
  <div class="sb-dip">${m?.adimlar.length ? '<button class="metin-dugme sb-ayrinti" data-geri>Adımlara dön</button>' : ''}<button class="metin-dugme sb-ayrinti" data-degistir>Başka saat seç</button></div>`;

const adimHtml = (m, n, yuklu) => `${zincir(m, n)}
  <div class="sb-adimlar">${m.adimlar.map((a, i) => {
    if (i < n) return `<button class="sb-adim bitti" data-adima="${i}"><i>${tikSvg}</i><b>${esc(a.baslik)}</b></button>`;
    if (i > n) return `<div class="sb-adim bekler"><i>${i + 1}</i><b>${esc(a.baslik)}</b></div>`;
    if (a.izin) return `<div class="sb-adim simdi"><i>${i + 1}</i><b>${esc(a.baslik)}</b>${izinHtml()}</div>`;
    return `<div class="sb-adim simdi"><i>${i + 1}</i><b>${esc(a.baslik)}</b><p>${esc(a.metin)}</p>${a.not ? `<p class="kucuk">${esc(a.not)}</p>` : ''}
      <div class="sb-eylem"><button class="dugme ikincil-d" data-git="${a.hedef}">${yuklu === false ? 'Play Store’da aç' : esc(a.dugme)}</button><button class="dugme" data-tamam>Tamam</button></div>${a.yoksa ? `<button type="button" class="sb-yoksa" data-yollar>${esc(a.yoksa)}${ikon('sag', 'k')}</button>` : ''}</div>`;
  }).join('')}</div>
  <div class="sb-dip">${nasilDugmesi(m)}<button class="metin-dugme sb-ayrinti" data-degistir>Başka saat seç</button></div>`;

// Neyin neden okunduğu tür tür; istenmeyen kapatılır. Yazma izni istenmez (Bağlantı ayarları'nda açılır).
const izinHtml = () => `<p>Yalnız bunları okur. ${hesapta() ? 'Veriler telefonunda ve hesabında saklanır.' : 'Veriler telefonunda kalır.'}</p>
  <div class="sb-turler">${SIRA.map((id) => HC_OKU.find((x) => x.id === id)).map((x) => `<label>${simgeKutusu(TUR_SIMGE[x.id], 32)}<span class="esnek"><b>${esc(x.ad)}</b><span>${TUR_KISA[x.id]}</span></span><span class="anahtar-dugme"><input type="checkbox" data-iste="${x.id}" checked><span></span></span></label>`).join('')}</div>
  <button class="dugme tam" data-izin>İzin ver</button>`;

const SORUN = {
  apk: { baslik: 'Telefon uygulaması gerekir', metin: 'Saat verisi kendiliğinden yalnız Kiloa’nın Android uygulamasına gelir. Burada elle yazabilirsin.', dugmeler: [['Elle gir', 'data-elle-gir']] },
  yok: { baslik: 'Health Connect kurulu değil', metin: 'Saat verisini telefonda o tutar. Play Store’dan kur, sonra buraya dön.', dugmeler: [['Play Store’da aç', 'data-git="hcYukle"'], ['Kurdum', 'data-izin']] },
  guncelle: { baslik: 'Health Connect eski', metin: 'Play Store’dan güncelle, sonra buraya dön.', dugmeler: [['Play Store’da aç', 'data-git="hcYukle"'], ['Güncelledim', 'data-izin']] },
  red: { baslik: 'İzin verilmedi', metin: 'İzin penceresinde en az Adım’ı aç.', dugmeler: [['Yeniden sor', 'data-izin'], ['Elle gir', 'data-elle-gir']] },
  // Android iki retten sonra pencereyi göstermez: ayardan açılır, dönünce kendiliğinden görülür
  ayar: { baslik: 'İzni ayardan aç', metin: 'Android artık sormuyor. Açılan sayfada Kiloa’yı seç, izinleri aç ve geri dön.', dugmeler: [['Ayarı aç', 'data-git="hcAyar"'], ['Açtım', 'data-bak']] },
  telRed: { baslik: 'İzin verilmedi', metin: 'Adımı saymak için “Fiziksel aktivite” izni gerekir. Ayarlar › İzinler’den açabilirsin.', dugmeler: [['Ayarı aç', 'data-git="uygulama"'], ['Yeniden dene', 'data-telefon'], ['Elle gir', 'data-elle-gir']] },
  telYok: { baslik: 'Bu telefon adımı saymıyor', metin: 'Telefonunda adım algılayıcısı ya da güncel Google Play Hizmetleri yok. Adımı elle yazabilirsin.', dugmeler: [['Yeniden dene', 'data-telefon'], ['Elle gir', 'data-elle-gir']] },
};
const sorunHtml = (k, ek = '') => { const x = SORUN[k]; return `<div class="sb-sorun">${simgeKutusu({ apk: 'telefon', guncelle: 'yenile' }[k] || 'gizlilik', 64)}<h3>${x.baslik}</h3><p>${x.metin}</p>
  ${x.dugmeler.map(([ad, attr], i) => `<button class="dugme tam${i ? ' hayalet' : ''}" ${attr}>${ad}</button>`).join('')}</div>${ek}
  ${k === 'apk' ? '' : '<button class="metin-dugme sb-ayrinti" data-degistir>Başka saat seç</button>'}`; };

// Apple Watch: verisi iPhone'daki Apple Sağlık'ta. Web sayfası orayı okuyamaz; üç yol var, üçü de iPhone'un içinde biter.
const appleYollar = () => { const k = { id: 'kestirme', ad: 'Kestirmeyle' }, f = { id: 'dosya', ad: 'Apple Sağlık dosyasıyla' }; return KESTIRME.url ? [k, f, ELLE_YOLU] : [f, k, ELLE_YOLU]; };
// Android'de her markada ilk yol telefonun kendi sayacı; zaten sayıyorsa önerilmez
const telVar = (s = store.get()) => (hcDestek() || telDestek()) && !s.telAdim?.acik && !s.saatKur?.telBas;
const yollar = (m) => [...(telVar() ? [TELEFON_YOLU] : []), ...(m?.id === 'apple' ? appleYollar() : hcDestek() ? m?.yollar || [ELLE_YOLU] : [...(m?.yollar || []).filter((y) => y.id === 'dosya'), ELLE_YOLU])];
// Adım hiçbir yerden gelmiyorsa aynı kart (canlı durum ve sorun sayfası)
const telKarti = () => (telVar() ? yolKartlari([TELEFON_YOLU]) : '');

const HAL = { telefon: 'telefonunun sayacı', gelmedi: 'gelmiyor', izin: 'izin yok', hata: 'okunamadı' };
const neZaman = (x) => (x.gece && gunYaz(x.t) === 'bugün' ? 'bu gece' : gunYaz(x.t));
/** Bağlandıktan sonra: kadranda gerçek veri; tür tür ne geldi, nereden, ne zaman; gelmeyen de adıyla durur */
export function canliHtml(s, m) {
  const o = saatDurum(s, m), telefon = o.tur === 'telefon';
  const goster = o.liste.filter((x) => ['geliyor', 'telefon', 'durdu'].includes(x.hal) || (x.beklenen && x.hal !== 'kapali'));
  const alt = (x) => (x.hal === 'geliyor' ? [x.ne && esc(x.ne), neZaman(x)].filter(Boolean).join(', ') : x.hal === 'durdu' ? `son kayıt ${neZaman(x)}` : HAL[x.hal]);
  const ek = o.izinsiz.filter((x) => !x.beklenen).length;
  return { gelen: o.gelen.length + (o.liste.some((x) => x.hal === 'telefon') ? 1 : 0), durum: o, html: `<div class="sb-canli" data-hal="${o.tur}">${saatCiz(kadranVerisi(s, anahtar(), adimHedefi().hedef), { boy: 168, telefon: telefon || o.tur === 'saatYok' })}
      <h3>${esc(o.baslik)}</h3>${o.alt ? `<p>${esc(o.alt)}</p>` : ''}</div>
    ${o.is === 'izin' ? `<button type="button" class="dugme tam" data-eksik-izin>${o.eksik.length || o.tur === 'bos' ? 'İzin ver' : `${ek} veri için daha izin ver`}</button>` : o.is === 'rehber' && m ? `<button type="button" class="dugme tam" data-nasil>Nasıl yapılır?</button>` : ''}
    <div class="sb-gelen">${goster.map((x) => `<div class="${x.hal === 'geliyor' ? 'var' : x.hal}">${simgeKutusu(TUR_SIMGE[x.id], 32)}<span class="esnek"><b>${esc(x.ad)}</b><span>${alt(x)}</span></span>${x.deger ? `<b class="sb-deger">${esc(x.deger)}</b>` : ''}${x.deger && x.kaynakAd && x.hal !== 'telefon' ? `<span class="sb-kaynak">${esc(x.kaynakAd)}</span>` : ''}</div>`).join('')}</div>` };
}
const canliSayfa = (s, m, sdk) => {
  const { gelen, html, durum } = canliHtml(s, m), telefon = durum.tur === 'telefon';
  const yardim = telefon || durum.tur === 'tam' || durum.is === 'izin' ? [] : m?.gelmezse || [];
  return `${html}
    ${telefon && !gelen ? `<p class="sb-not">Sayım bu andan başlar. Biraz yürü, sonra yeniden bak.</p>${!s.telAdim?.acik && telDestek() && sdk ? '<button class="dugme tam hayalet" data-tel-sayac>Gelmezse telefonun sayacını kullan</button>' : ''}` : ''}
    ${yardim.length ? `<div class="sb-yardim">${yardim.map(([b, t, h]) => `<div><b>${esc(b)}</b><p>${esc(t)}</p>${h ? `<button class="dugme kucuk-d ikincil-d" data-git="${h}">Aç</button>` : ''}</div>`).join('')}</div>` : ''}
    ${telefon ? '<button type="button" class="dugme ikincil-d tam" data-saat-sec>Saatini bağla</button>' : durum.tur === 'tam' ? '' : `${durum.liste.some((x) => x.id === 'adim' && ['geliyor', 'telefon'].includes(x.hal)) ? '' : telKarti()}<button type="button" class="dugme ikincil-d tam" data-yollar>Başka yoldan al</button>`}
    <div class="ikili-eylem"><button class="dugme hayalet" data-yeniden>${ikon('yenile', 'k')} Yeniden bak</button><button class="dugme" data-kapat>Bitti</button></div>`;
};

export function saatBaglaAc({ secili = null, sec = false, nasil: ilkAnlatim = false, sonuc: telR = null } = {}) {
  stil();
  const s0 = store.get();
  const ilk = markaYolu(marka(secili || s0.saatKur?.marka || (s0.profil.saat !== 'yok' ? s0.profil.saat : null)), s0.saatKur?.yolId);
  const d = { ekran: ilk ? (ilk.id === 'apple' ? 'apple' : 'adim') : 'sec', m: ilk, n: ilk && s0.saatKur?.marka === ilk.id ? Math.min(s0.saatKur.adim || 0, Math.max(0, ilk.adimlar.length - 1)) : 0, sorun: null, yuklu: null, sdk: 0, mesgul: false };
  if (sec) d.ekran = 'sec'; else if (hcBagli() || s0.telAdim?.acik) d.ekran = 'canli'; else if (ilk && ilk.id !== 'apple' && !hcDestek()) d.ekran = 'web';
  const { sayfa } = sayfaAc({ baslik: 'Saatini bağla', sinif: 'tam-boy as as-hc as-saat', icerik: '<div class="yigin" data-sb aria-live="polite"></div>', onKapat: () => { document.removeEventListener('visibilitychange', donus); } });
  const kok = sayfa.querySelector('[data-sb]');
  const ciz = () => {
    kok.innerHTML = d.ekran === 'sec' ? secHtml() : d.ekran === 'apple' ? yolHtml('Apple Watch’unu bağla', 'Verisi iPhone’undaki Apple Sağlık’ta.', yollar(d.m), d.m) : d.ekran === 'yollar' ? yolHtml('Başka yoldan al', '', yollar(d.m), d.m) : d.ekran === 'web' ? yolHtml(`${d.m.ad} verini buraya al`, 'Kendiliğinden gelmesi için Android uygulaması gerekir.', yollar(d.m), { ...d.m, adimlar: [] }) : d.ekran === 'sorun' ? sorunHtml(d.sorun, /^tel/.test(d.sorun) || d.iste?.join() === 'adim' ? '' : telKarti()) : d.ekran === 'canli' ? canliSayfa(store.get(), d.m, d.sdk) : adimHtml(d.m, d.n, d.yuklu);
    kok.querySelector('.sb-adim.simdi')?.scrollIntoView?.({ block: 'nearest' });
  };
  // Resimli anlatım: o saat ilk seçildiğinde bir kez kendiliğinden, sonra yalnız "Nasıl yapılır?" ile
  const nasil = (kendiliginden = false) => {
    if (!d.m || (kendiliginden && store.get().saatKur?.nasil?.[d.m.id])) return;
    kur({ nasil: { ...(store.get().saatKur?.nasil || {}), [d.m.id]: true } });
    import('./nasilYap.js').then((m) => m.nasilAc(d.m, { yolSec: (id) => yolAc(id) }));
  };
  // Karttan: önce o yolun resimli adımları (elle girişin kendi ekranı var); son kartın düğmesi yolu başlatır (yolAc)
  const yolBas = (id) => {
    if (id === 'elle') return yolAc(id);
    if (id === 'healthsync') yolAc(id);
    return import('./nasilYap.js').then((m) => m.nasilAc({ ...d.m, yolId: id }, { yolSec: yolAc }));
  };
  const yolAc = (id) => {
    if (id === 'yollar') return git('yollar');
    if (id === 'elle') return import('./elleGir.js').then((m) => m.elleGirAc());
    if (id === 'telefon') return is(null, () => telefonYolu());
    if (id === 'dosya') return import('./dosyaAl.js').then((m) => m.dosyaAlAc(d.m?.id === 'apple' ? 'apple' : 'huawei'));
    if (id === 'kestirme') return import('./iphoneSaglik.js').then((m) => m.appleSaglikAc());
    d.m = markaYolu(marka(d.m.id), id); d.n = 0;
    kur({ yolId: id, adim: 0, yol: 'saat' });
    return git('adim');
  };
  const git = (ekran, ek = {}) => {
    Object.assign(d, { ekran, yuklu: null }, ek); ciz(); sayfa.querySelector('.sayfa-govde').scrollTop = 0;
    const h = ekran === 'adim' ? d.m.adimlar[d.n]?.hedef : null;
    if (h) yukluMu(h).then((y) => { if (y != null && d.ekran === 'adim' && d.m.adimlar[d.n]?.hedef === h) { d.yuklu = y; ciz(); } });
  };
  // Meşgul düğme iki kez basılmasın; hata olsa da ekran açık kalsın
  const is = async (b, fn) => { if (d.mesgul) return; d.mesgul = true; if (b) b.disabled = true; try { await fn(); } catch (e) { console.warn('saat bağlama', e); bildir('Olmadı, yeniden dene'); if (b) b.disabled = false; } finally { d.mesgul = false; } };
  const sonuc = (r) => {
    if (r.ok) return git('canli');
    git('sorun', { sorun: r.neden === 'red' ? (r.kez >= 2 ? 'ayar' : 'red') : SORUN[r.neden] ? r.neden : 'red' });
  };
  const izinAl = () => hcBaglan({ turler: { oku: d.iste || HC_OKU.map((x) => x.id) } }).then(sonuc);
  // Telefonun adımı (js/telefonAdim.js): Android 14+ Health Connect'in sayacı, eskide telefonun ya da çipin sayacı
  const telefonYolu = async (sayac = false) => {
    d.sdk = await telSdk();
    return telSonuc(await telefonSaysin({ sayac }));
  };
  const telSonuc = (r) => {
    if (r.yol === 'hc') { d.iste = r.oku; return sonuc(r); }
    return r.ok ? git('canli') : git('sorun', { sorun: r.neden === 'apk' ? 'apk' : r.neden === 'red' ? 'telRed' : 'telYok' });
  };
  const donus = async () => {
    if (document.visibilityState !== 'visible' || d.mesgul) return;
    if (d.ekran === 'sorun' && d.sorun === 'ayar') { if (await hcIzinBak()) git('canli'); return; }
    if (d.ekran === 'canli') { setTimeout(() => { if (d.ekran === 'canli' && kok.isConnected) ciz(); }, 2500); return; } // hcYenile bu arada okur
    // Uygulama kurulup dönüldüyse düğmenin adı değişir; seçilen türler ve kaydırma yeri bozulmaz
    const h = d.ekran === 'adim' ? d.m.adimlar[d.n]?.hedef : null;
    if (h) { const y = await yukluMu(h); if (y != null && y !== d.yuklu && kok.isConnected && d.ekran === 'adim' && d.m.adimlar[d.n]?.hedef === h) { d.yuklu = y; ciz(); } }
  };
  document.addEventListener('visibilitychange', donus);
  sayfa.addEventListener('click', (e) => {
    const el = (x) => e.target.closest(x);
    let b;
    if ((b = el('[data-marka]'))) {
      const m = marka(b.dataset.marka);
      store.guncelle((s) => { s.profil.saat = m.id; s.saatKur = { marka: m.id, adim: 0, yol: 'saat', ...(s.saatKur?.nasil ? { nasil: s.saatKur.nasil } : {}), ...(s.saatKur?.telBas ? { telBas: s.saatKur.telBas } : {}) }; });
      d.m = m; d.n = 0;
      git(m.id === 'apple' ? 'apple' : hcDestek() ? 'adim' : 'web');
      if (m.id !== 'apple' && hcDestek()) nasil(true); // Apple'da anlatım seçilen yolun kartından açılır
    } else if ((b = el('[data-telefon]'))) is(b, () => telefonYolu());
    else if ((b = el('[data-tel-sayac]'))) is(b, () => telefonYolu(true));
    else if (el('[data-degistir]')) git('sec');
    else if (el('[data-saat-sec]')) { if (d.m && d.m.id !== 'apple' && hcDestek()) { kur({ yol: 'saat' }); git('adim'); } else git('sec'); }
    else if (el('[data-nasil]')) nasil();
    else if (el('[data-yollar]')) git('yollar');
    else if ((b = el('[data-yol]'))) yolBas(b.dataset.yol);
    else if (el('[data-geri]')) git('adim');
    else if ((b = el('[data-eksik-izin]'))) is(b, async () => { const s = store.get(); d.iste = HC_OKU.filter((x) => turAcik(s, 'oku', x.id)).map((x) => x.id); const y = s.hc?.yaz; await izinAl(); if (y) store.guncelle((z) => { if (z.hc) z.hc.yaz = y; }); });
    else if ((b = el('[data-adima]'))) { d.n = +b.dataset.adima; kur({ adim: d.n }); git('adim'); }
    else if (el('[data-tamam]')) { d.n = Math.min(d.n + 1, d.m.adimlar.length - 1); kur({ adim: d.n }); git('adim'); }
    else if ((b = el('[data-git]'))) yonlendir(b.dataset.git);
    else if ((b = el('[data-izin]'))) {
      const l = [...kok.querySelectorAll('[data-iste]')];
      if (l.length) d.iste = l.filter((x) => x.checked).map((x) => x.dataset.iste);
      if (l.length && !d.iste.length) { bildir('En az bir veri seç'); return; }
      is(b, izinAl);
    } else if ((b = el('[data-bak]'))) is(b, async () => { if (await hcIzinBak()) git('canli'); else { bildir('İzin henüz açık değil'); b.disabled = false; } });
    else if ((b = el('[data-yeniden]'))) is(b, async () => { if (hcBagli()) await hcSenkron(); await telSenkron(); ciz(); });
    else if (el('[data-elle-gir]')) import('./elleGir.js').then((m) => m.elleGirAc());
    else if (el('[data-hc-ac]')) import('./hcEkran.js').then((m) => m.hcAc());
  });
  // Web: saat verisi yok; seçim yine görünür, seçince ne gerektiği yazar
  if (telR) telSonuc(telR); else git(d.ekran);
  if (ilkAnlatim && d.ekran !== 'canli') nasil(true);
  return { sayfa };
}
