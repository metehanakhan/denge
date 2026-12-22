// "Saatini bağla" (22 Aralık, kullanıcı: "Saat bağlama adımlarını anlatmak, gerekli izinleri ve yönlendirmeleri sağlamak
// lazım"): saatini seç → adımlar → izin → canlı kontrol. İzin verilmezse, Health Connect yoksa ya da eskiyse ve veri
// gelmezse ne yapılacağı aynı sayfadadır. "Saatim yok" telefonun kendi adımına götürür. Veri: js/saatMarka.js.
import { store, anahtar, gunFarki } from './store.js';
import { sayfaAc, ikon, esc, bildir, tarihYaz } from './ui.js';
import { simgeKutusu, simgeGlif } from './simgeler.js';
import { tikSvg } from './kocKarti.js';
import { adimHedefi } from './calc.js';
import { saatCiz, kadranVerisi } from './saatCizim.js';
import { MARKALAR, marka, TUR_KISA, TUR_SIMGE, sonDegerler } from './saatMarka.js';
import { HC_OKU, hcDestek, hcBagli, hcBaglan, hcSenkron, hcIzinBak } from './saglikbag.js';
import { telDestek, telBaslat, telSenkron, telSdk } from './telefonAdim.js';
import { yonlendir, yukluMu } from './yonlendir.js';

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

const adimHtml = (m, n, yuklu) => `${zincir(m, n)}
  <div class="sb-adimlar">${m.adimlar.map((a, i) => {
    if (i < n) return `<button class="sb-adim bitti" data-adima="${i}"><i>${tikSvg}</i><b>${esc(a.baslik)}</b></button>`;
    if (i > n) return `<div class="sb-adim bekler"><i>${i + 1}</i><b>${esc(a.baslik)}</b></div>`;
    if (a.izin) return `<div class="sb-adim simdi"><i>${i + 1}</i><b>${esc(a.baslik)}</b>${izinHtml()}</div>`;
    return `<div class="sb-adim simdi"><i>${i + 1}</i><b>${esc(a.baslik)}</b><p>${esc(a.metin)}</p>${a.not ? `<p class="kucuk">${esc(a.not)}</p>` : ''}
      <div class="sb-eylem"><button class="dugme ikincil-d" data-git="${a.hedef}">${yuklu === false ? 'Play Store’da aç' : esc(a.dugme)}</button><button class="dugme" data-tamam>Tamam</button></div></div>`;
  }).join('')}</div>
  <button class="metin-dugme sb-ayrinti" data-degistir>Başka saat seç</button>`;

// Neyin neden okunduğu tür tür; istenmeyen kapatılır. Yazma izni istenmez (Bağlantı ayarları'nda açılır).
const izinHtml = () => `<p>Yalnız bunları okur. Veriler telefonunda kalır.</p>
  <div class="sb-turler">${['adim', 'uyku', 'egzersiz', 'nabiz', 'hrv', 'spo2', 'kilo', 'yag', 'tansiyon'].map((id) => HC_OKU.find((x) => x.id === id)).map((x) => `<label>${simgeKutusu(TUR_SIMGE[x.id], 32)}<span class="esnek"><b>${esc(x.ad)}</b><span>${TUR_KISA[x.id]}</span></span><span class="anahtar-dugme"><input type="checkbox" data-iste="${x.id}" checked><span></span></span></label>`).join('')}</div>
  <button class="dugme tam" data-izin>İzin ver</button>`;

const SORUN = {
  apk: { baslik: 'Telefon uygulaması gerekir', metin: 'Saat verisi yalnız Kiloa’nın Android uygulamasına (APK) gelir. Bu sürümde adımı elle yazabilirsin.', dugmeler: [['Elle gir', 'data-elle-gir']] },
  yok: { baslik: 'Health Connect kurulu değil', metin: 'Saat verisini telefonda o tutar. Play Store’dan kur, sonra buraya dön.', dugmeler: [['Play Store’da aç', 'data-git="hcYukle"'], ['Kurdum', 'data-izin']] },
  guncelle: { baslik: 'Health Connect eski', metin: 'Play Store’dan güncelle, sonra buraya dön.', dugmeler: [['Play Store’da aç', 'data-git="hcYukle"'], ['Güncelledim', 'data-izin']] },
  red: { baslik: 'İzin verilmedi', metin: 'Sorun değil, elle yazmaya devam edebilirsin. Fikrin değişirse izin penceresinde en az Adım’ı aç.', dugmeler: [['Yeniden sor', 'data-izin'], ['Elle gir', 'data-elle-gir']] },
  // Android iki retten sonra pencereyi göstermez: ayardan açılır, dönünce kendiliğinden görülür
  ayar: { baslik: 'İzni ayardan aç', metin: 'Android artık sormuyor. Açılan sayfada Kiloa’yı seç, izinleri aç ve geri dön.', dugmeler: [['Ayarı aç', 'data-git="hcAyar"'], ['Açtım', 'data-bak']] },
  telRed: { baslik: 'İzin verilmedi', metin: 'Adımı saymak için “Fiziksel aktivite” izni gerekir. Ayarlar › İzinler’den açabilirsin.', dugmeler: [['Ayarı aç', 'data-git="uygulama"'], ['Yeniden dene', 'data-telefon'], ['Elle gir', 'data-elle-gir']] },
  telYok: { baslik: 'Bu telefon adımı saymıyor', metin: 'Google Play Hizmetleri yok ya da eski. Güncelleyip yeniden dene ya da adımı elle yaz.', dugmeler: [['Yeniden dene', 'data-telefon'], ['Elle gir', 'data-elle-gir']] },
};
const sorunHtml = (k) => { const x = SORUN[k]; return `<div class="sb-sorun">${simgeKutusu({ apk: 'telefon', guncelle: 'yenile' }[k] || 'gizlilik', 64)}<h3>${x.baslik}</h3><p>${x.metin}</p>
  ${x.dugmeler.map(([ad, attr], i) => `<button class="dugme tam${i ? ' hayalet' : ''}" ${attr}>${ad}</button>`).join('')}</div>
  ${k === 'apk' ? '' : '<button class="metin-dugme sb-ayrinti" data-degistir>Başka saat seç</button>'}`; };

const appleHtml = () => `<div class="sb-sorun">${simgeKutusu('saat', 64)}<h3>Apple Watch henüz bağlanmıyor</h3>
  <p>Apple Watch yalnız iPhone ile çalışır, verisi Apple Sağlık’ta durur. Kiloa’nın iPhone uygulaması olmadığı için oradan okuyamıyor.</p>
  <button class="dugme tam" data-telefon>Adımı bu telefon saysın</button>
  <button type="button" class="dugme hayalet tam" data-elle-gir>Elle gir</button></div>
  <button class="metin-dugme sb-ayrinti" data-degistir>Başka saat seç</button>`;

/** Bağlandıktan sonra: kadranda gerçek veri, tür tür ne geldi; hiçbiri gelmediyse sıradaki iş */
export function canliHtml(s, m) {
  const d = sonDegerler(s), telefon = s.saatKur?.yol === 'telefon';
  const izinli = HC_OKU.filter((x) => s.hc?.oku?.[x.id] !== false && (!s.hc?.izin?.length || [].concat(x.tur).every((t) => s.hc.izin.includes(t))));
  const beklenen = telefon ? HC_OKU.filter((x) => x.id === 'adim') : izinli.filter((x) => d[x.id] || (m?.gelir || ['adim']).includes(x.id));
  const gelen = beklenen.filter((x) => d[x.id]);
  return { gelen: gelen.length, html: `<div class="sb-canli">${saatCiz(kadranVerisi(s, anahtar(), adimHedefi().hedef), { boy: 190, telefon })}
      <h3>${gelen.length ? 'Veriler geliyor' : 'Bağlandı, ilk veri bekleniyor'}</h3></div>
    <div class="sb-gelen">${beklenen.map((x) => `<div class="${d[x.id] ? 'var' : ''}">${simgeKutusu(TUR_SIMGE[x.id], 32)}<span class="esnek"><b>${esc(x.ad)}</b><span>${d[x.id] ? `${d[x.id].ne ? `${esc(d[x.id].ne)}, ` : ''}${d[x.id].gece && gunYaz(d[x.id].t) === 'bugün' ? 'bu gece' : gunYaz(d[x.id].t)}` : 'bekleniyor'}</span></span>${d[x.id] ? `<b class="sb-deger">${esc(d[x.id].deger)}</b>` : ''}</div>`).join('')}</div>` };
}
const canliSayfa = (s, m, sdk) => {
  const { gelen, html } = canliHtml(s, m), telefon = s.saatKur?.yol === 'telefon';
  const yardim = gelen ? [] : telefon ? [] : m?.gelmezse || [];
  return `${html}
    ${telefon && !gelen ? `<p class="sb-not">Telefon adımı bu andan başlayarak sayar. Biraz yürü, sonra yeniden bak.</p>${!s.telAdim?.acik && telDestek() && sdk ? '<button class="dugme tam hayalet" data-tel-sayac>Gelmezse telefonun sayacını kullan</button>' : ''}` : ''}
    ${yardim.length ? `<div class="sb-yardim">${yardim.map(([b, t, h]) => `<div><b>${esc(b)}</b><p>${esc(t)}</p>${h ? `<button class="dugme kucuk-d ikincil-d" data-git="${h}">Aç</button>` : ''}</div>`).join('')}<button type="button" class="dugme ikincil-d tam" data-elle-gir>Elle gir</button></div>` : ''}
    <div class="ikili-eylem"><button class="dugme hayalet" data-yeniden>${ikon('yenile', 'k')} Yeniden bak</button><button class="dugme" data-kapat>Bitti</button></div>`;
};

export function saatBaglaAc({ secili = null, sec = false } = {}) {
  const s0 = store.get();
  const ilk = marka(secili || s0.saatKur?.marka || (s0.profil.saat !== 'yok' ? s0.profil.saat : null));
  const d = { ekran: ilk ? (ilk.id === 'apple' ? 'apple' : 'adim') : 'sec', m: ilk, n: ilk && s0.saatKur?.marka === ilk.id ? Math.min(s0.saatKur.adim || 0, Math.max(0, ilk.adimlar.length - 1)) : 0, sorun: null, yuklu: null, sdk: 0, mesgul: false };
  if (sec) d.ekran = 'sec'; else if (hcBagli() || s0.telAdim?.acik) d.ekran = 'canli';
  const { sayfa } = sayfaAc({ baslik: 'Saatini bağla', sinif: 'tam-boy as as-hc as-saat', icerik: '<div class="yigin" data-sb aria-live="polite"></div>', onKapat: () => { document.removeEventListener('visibilitychange', donus); } });
  const kok = sayfa.querySelector('[data-sb]');
  const ciz = () => {
    kok.innerHTML = d.ekran === 'sec' ? secHtml() : d.ekran === 'apple' ? appleHtml() : d.ekran === 'sorun' ? sorunHtml(d.sorun) : d.ekran === 'canli' ? canliSayfa(store.get(), d.m, d.sdk) : adimHtml(d.m, d.n, d.yuklu);
    kok.querySelector('.sb-adim.simdi')?.scrollIntoView?.({ block: 'nearest' });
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
  const saatsiz = () => store.guncelle((s) => { s.profil.saat = 'yok'; });
  // Telefonun adımı: Android 14+ Health Connect'in kendi sayacı (yalnız adım izni); eskide telefonun sayacı
  const telefonYolu = async (sayac = false) => {
    if (!hcDestek() && !telDestek()) return git('sorun', { sorun: 'apk' });
    kur({ yol: 'telefon' });
    d.sdk = await telSdk();
    if (!sayac && d.sdk >= 34 && hcDestek()) {
      d.iste = ['adim'];
      const r = await hcBaglan({ turler: { oku: ['adim'] } });
      if (r.ok) saatsiz();
      if (r.ok || r.neden === 'red' || !telDestek()) return sonuc(r);
    }
    const r = await telBaslat();
    if (!r.ok) return git('sorun', { sorun: r.neden === 'apk' ? 'apk' : r.neden === 'red' ? 'telRed' : 'telYok' });
    saatsiz();
    git('canli');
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
      store.guncelle((s) => { s.profil.saat = m.id; s.saatKur = { marka: m.id, adim: 0, yol: 'saat' }; });
      d.m = m; d.n = 0;
      git(m.id === 'apple' ? 'apple' : hcDestek() ? 'adim' : 'sorun', { sorun: 'apk' });
    } else if ((b = el('[data-telefon]'))) is(b, () => telefonYolu());
    else if ((b = el('[data-tel-sayac]'))) is(b, () => telefonYolu(true));
    else if (el('[data-degistir]')) git('sec');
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
  if (d.ekran === 'adim' && !hcDestek()) git('sorun', { sorun: 'apk' }); else git(d.ekran);
  return { sayfa };
}
