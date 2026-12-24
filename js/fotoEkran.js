// İlerleme fotoğrafı ekranları: çekim (hayalet kalıp, zamanlayıcı, ön/arka kamera), karşılaştırma (yan yana + sürgü), yönetim.
import { simgeKutusu } from './simgeler.js';
import { anahtar } from './store.js';
import { ACILAR, FOTO, metaListe, fotoKaydet, fotoOku, fotoSil, isle, setler, fotoZamani, boyutYaz } from './foto.js';
import { sayfaAc, ikon, esc, bildir, titret, tarihYaz, onayla, renkStili } from './ui.js';
import { sorDugmesi } from './mebranGiris.js'; // 119/olcum: ipucu satırı yerine asistana soru

// Nesne URL'leri: küçük önizlemeler oturum boyunca tutulur, büyükler ekran kapanınca bırakılır.
const urlOnbellek = new Map();
async function url(id, ne = 'kucuk') {
  const k = id + '|' + ne;
  if (!urlOnbellek.has(k)) {
    const b = await fotoOku(id, ne);
    if (!b) return null;
    urlOnbellek.set(k, URL.createObjectURL(b));
  }
  return urlOnbellek.get(k);
}
function birak(filtre) {
  for (const [k, u] of urlOnbellek) if (filtre(k)) { URL.revokeObjectURL(u); urlOnbellek.delete(k); }
}
const buyukleriBirak = () => birak((k) => k.endsWith('|buyuk'));

// Boş çerçevedeki duruş (ön, yan, arka): tek çizgi; süs, bilgi taşımaz. Ön ve arka, gövdenin sol yarısının aynadaki eşiyle çizilir.
const YARIM = 'M27.5 17.4C27.7 19.7 27.4 21 26 21.9 23.6 23.2 20.8 23 18.8 24.8 17 26.5 16.9 29.6 16.4 33 15.7 38 14.5 42 13.9 47 13.5 50.4 12.5 54 12 57.4 11.7 59.7 12.3 61.7 13.2 61.4 14.4 61 14.7 58.7 15.1 56.6 15.9 52.5 17.5 48.6 18.3 44 18.9 40.4 19.5 37.2 20.2 33.8M20.2 33.8C20.7 37.6 22 41 22 45 22 49.2 20.5 52 19.9 56 19.2 60.6 19.6 66 20.4 71 21.2 75.8 22.3 79 22.1 83.4 21.9 88 22.2 92.4 23.1 97 23.8 100.6 24.1 104 23.6 106.4 23.2 108.4 21.6 109.6 22 110.7 22.5 111.7 26.2 111.6 26.6 110.4 27 108.9 26.6 106 26.8 103 27.2 98 28.2 93 28 88 27.8 84.4 28.2 82 28.6 78 29.2 72.4 29.7 67 30 63M20 55.4C23 56.8 26.5 57.4 30 57.4M20.3 70.6C23.2 71.8 26.4 71.8 29.1 70.8';
const cift = (ek, orta) => `<ellipse cx="30" cy="10.9" rx="5.3" ry="6.9"/>${['', ' transform="matrix(-1 0 0 1 60 0)"'].map((a) => `<path${a} d="${YARIM}${ek}"/>`).join('')}<path d="${orta}"/>`;
const SILUET = Object.fromEntries(Object.entries({
  on: cift('M28.2 23.9C26.4 24.7 24.4 24.4 22.6 25M22.8 34.4C24.6 36.2 27.2 36.2 28.6 35', 'M30 49.4v1.2'),
  yan: '<path d="M29.4 4C25 3.8 22.7 7.6 23.3 11.8 23.7 14.4 25 16 25.1 18 25.2 20.2 24.3 21.6 23.1 23.6 20.6 27.8 20.3 32 21.1 37 21.9 41.8 23.5 44.6 23.1 49 22.7 52.6 20.3 55 20.1 59.4 19.9 63.8 22.3 66.4 22.9 70.6 23.6 75.4 22.4 79 22 84 21.7 89 23.4 93 23.9 98 24.3 102 23.9 105 23.7 108 23.6 110 24 111.3 25 111.3H34.6C36.2 111.3 36 109.6 34.4 108.9 31.6 107.7 28.7 106.6 28.3 104 27.8 100 29.3 95 29.7 90 30 86.6 29.5 84 30.1 80.6 31.1 75 33.1 70 33.3 63 33.5 57 32.5 53 32.8 48 33.1 43.6 34.8 40 34.4 35.6 34 31 31.5 28.2 30.7 24.8 30.3 22.8 30.2 21 30.7 19.6 32.2 19.9 33.7 19.6 34 18.3 34.2 17.4 33.9 16.6 34.3 15.8 34.6 15.1 34.3 14.6 34.5 14 35.6 13.7 35.9 13 35.3 12.1 34.5 10.9 34.6 9.6 34.1 8 33.3 5.6 31.6 4.1 29.4 4Z"/><path d="M27.4 27C24.9 29.6 25 34 25.3 38 25.6 42.2 25.9 45.6 27 49.4 27.9 52.6 28.8 55 29.4 57.6 30 60.4 31.6 61.6 32 60 32.4 57.6 31.5 52 30.6 48 29.9 44.6 30.4 40 29.9 35.6"/>',
  arka: cift('M25 28.6C26.8 30.4 27.3 33 26.5 35.8M23.6 84.4C24.6 85.2 25.8 85.2 26.7 84.5', 'M30 25.4C29.6 33 30.4 42 30 50'),
}).map(([k, v]) => [k, `<svg class="durus" viewBox="0 0 60 116" aria-hidden="true">${v}</svg>`]));
// Ölçüm ekranı kartı: önce yer tutucu, önizlemeler sonradan (açılışı yavaşlatmaz).
export function fotoKarti() {
  return `<section class="kart foto-kart" data-tur="foto">
    <div class="kart-bas">${simgeKutusu('kamera', 32)}<h2>İlerleme fotoğrafları</h2><span class="sag foto-gizli" role="img" aria-label="Yalnız bu telefonda" title="Yalnız bu telefonda">${ikon('kilit', 'k')}</span></div>
    <div data-foto-ozet><div class="iskelet-satir"></div></div>
    <div class="ikili-eylem foto-eylem">
      <button class="dugme hayalet" data-foto="karsilastir">Karşılaştır</button>
      <button class="dugme ikincil-d" data-foto="cek">${ikon('kamera', 'k')} Çek</button>
    </div>
  </section>`;
}

export async function fotoKartiDoldur(kok) {
  const el = kok.querySelector('[data-foto-ozet]');
  if (!el) return;
  let meta = [];
  try { meta = await metaListe(); } catch { el.innerHTML = '<p class="ikincil kucuk">Bu tarayıcı fotoğraf deposunu desteklemiyor.</p>'; return; }
  const s = setler(meta);
  if (!s.length) {
    // 119/olcum: açıklama satırı yerine üç boş çerçeve (Ön, Yan, Arka); dokununca o açıdan çekim
    el.innerHTML = `<div class="foto-seridi foto-bos-serit">${ACILAR.map((a) => `<button type="button" class="foto-cerceve" data-foto-aci="${a.id}" aria-label="${a.ad} fotoğrafı çek"><span class="foto-bos">${SILUET[a.id] || ''}</span><span class="foto-ad">${a.ad}</span></button>`).join('')}</div>`;
    return;
  }
  const son = s[s.length - 1];
  const ilk = s[0];
  el.innerHTML = `<div class="foto-seridi foto-dolu">${ACILAR.map((a) => `<figure>${son.acilar[a.id] ? `<img data-src="${son.acilar[a.id].id}" alt="${a.ad}">` : `<span class="foto-bos">${SILUET[a.id] || ''}</span>`}<figcaption>${a.ad}</figcaption></figure>`).join('')}</div>
    <p class="ikincil kucuk">Son: ${tarihYaz(son.t)}, ${s.length} set${s.length > 1 ? `, ilk ${tarihYaz(ilk.t, true)}` : ''}${fotoZamani(meta) ? ', yeni set zamanı' : ''}</p>`;
  for (const img of el.querySelectorAll('img[data-src]')) url(img.dataset.src).then((u) => { if (u) img.src = u; });
}

export function fotoTiklama(e) {
  const a = e.target.closest('[data-foto-aci]');
  if (a) { kameraAc({ aci: a.dataset.fotoAci, sirali: true }); return true; }
  const f = e.target.closest('[data-foto]');
  if (!f) return false;
  if (f.dataset.foto === 'cek') kameraAc({ sirali: true });
  else karsilastirAc();
  return true;
}

// ---------- Çekim ----------
export async function kameraAc({ aci = 'on', sirali = false, onBitti } = {}) {
  const meta = await metaListe().catch(() => []);
  const sira = sirali ? ACILAR.map((a) => a.id) : [aci];
  let i = sira.indexOf(aci) >= 0 ? sira.indexOf(aci) : 0;
  let yon = 'environment';
  let akis = null;
  let zamanlayici = false;
  let saydamlik = 0.4;
  let geri = null;
  const destek = !!navigator.mediaDevices?.getUserMedia;
  const { sayfa, kapat } = sayfaAc({
    baslik: 'İlerleme fotoğrafı',
    sinif: 'tam-boy as as-foto',
    icerik: '<div class="foto-cekim" data-c></div>',
    onKapat: () => { clearInterval(geri); akis?.getTracks().forEach((t) => t.stop()); buyukleriBirak(); onBitti?.(); },
  });
  const kok = sayfa.querySelector('[data-c]');

  const hayaletId = () => [...meta].filter((m) => m.aci === sira[i]).sort((a, b) => b.zaman - a.zaman)[0]?.id;
  // İzin: js/izin.js. İlk kez nedeni vizörde yazar, dokununca istenir; hayır diyene kendiliğinden yeniden sorulmaz.
  const I = await import('./izin.js');
  let kameraIzni = await I.izinDurumu('kamera');
  if (I.cevap('kamera') === 'evet' && kameraIzni === 'sor') kameraIzni = 'acik';
  const yedek = (baslik, metin, dugme = '') => kok.querySelector('.vizor, .fc-yedek')?.replaceWith(Object.assign(document.createElement('div'), { innerHTML: `<section class="fc-yedek rk" style="${renkStili('kamera')}">${SILUET[sira[i]] || SILUET.on}<div class="fc-yazi"><b>${baslik}</b><p>${metin}</p>${dugme}</div></section>` }).firstElementChild) ?? kok.querySelectorAll('.fc-dugmeler, [data-cek]').forEach((x) => { x.hidden = true; });
  async function kameraBaslat() {
    akis?.getTracks().forEach((t) => t.stop());
    try {
      akis = await navigator.mediaDevices.getUserMedia({ video: { facingMode: yon, width: { ideal: 1920 }, height: { ideal: 1920 } }, audio: false });
      const v = kok.querySelector('video');
      v.srcObject = akis;
      await v.play();
      I.cevapYaz('kamera', true); kameraIzni = 'acik';
    } catch (e) {
      akis = null;
      if (e?.name === 'NotAllowedError') { I.cevapYaz('kamera', false); kameraIzni = 'ayar'; }
      yedek('Kamera açılamadı', 'Aşağıdan galeriden seçebilirsin.', e?.name === 'NotAllowedError' ? '<button type="button" class="dugme ikincil-d" data-kamera-ayar>İzin nasıl açılır?</button>' : '');
    }
  }
  async function ciz() {
    const h = hayaletId();
    const aciAd = ACILAR.find((a) => a.id === sira[i]).ad;
    kok.innerHTML = `
      <div class="cip-sira">${ACILAR.map((a) => `<button class="cip" data-aci="${a.id}" aria-pressed="${a.id === sira[i]}">${a.ad}</button>`).join('')}</div>
      ${destek ? `<div class="vizor ${yon === 'user' ? 'ayna' : ''}"><video playsinline muted></video>${h ? '<img class="hayalet" data-hayalet alt="">' : ''}<div class="vizor-sayac" data-sayac hidden></div><div class="vizor-cizgi"></div></div>
        ${h ? `<label class="satir" style="gap:var(--b-3)"><span class="ikincil kucuk" style="white-space:nowrap">Önceki ${aciAd.toLocaleLowerCase('tr')}</span><input type="range" min="0" max="0.8" step="0.05" value="${saydamlik}" data-saydam class="esnek" aria-label="Önceki fotoğrafın saydamlığı"></label>` : `<p class="ikincil kucuk">İlk ${aciAd.toLocaleLowerCase('tr')} fotoğrafın. Sonraki seferde bu fotoğraf kalıp olarak görünecek.</p>`}
        <div class="fc-dugmeler">
          <button class="dugme ikincil-d" data-yon>${ikon('kopya', 'k')} ${yon === 'user' ? 'Arka kamera' : 'Ön kamera'}</button>
          <button class="dugme ikincil-d" data-zaman aria-pressed="${zamanlayici}">${ikon('saat', 'k')} 10 sn ${zamanlayici ? 'açık' : 'kapalı'}</button>
        </div>
        <button class="dugme tam buyuk-dugme" data-cek>${ikon('kamera', 'k')} ${aciAd} fotoğrafı çek</button>` : ''}
      <label class="dugme ikincil-d tam fc-galeri">${ikon('yukle', 'k')} Galeriden seç<input type="file" accept="image/*" data-dosya hidden></label>
      <div class="mbr-ek">${sorDugmesi('İlerleme fotoğrafı nasıl çekilir?', { metin: 'Nasıl çekerim?' })}</div>`;
    if (destek && kameraIzni !== 'acik') {
      const hic = kameraIzni === 'sor' && !I.cevap('kamera');
      yedek(hic ? 'Fotoğrafın telefonunda kalır' : 'Kamera kapalı', hic ? 'Çekim için kamera izni gerekir.' : 'Galeriden seçebilir ya da kamerayı açabilirsin.', kameraIzni === 'ayar' ? '<button type="button" class="dugme ikincil-d" data-kamera-ayar>İzin nasıl açılır?</button>' : '<button type="button" class="dugme" data-kamera-ac>Kamerayı aç</button>');
    } else if (destek) {
      await kameraBaslat();
      if (h) {
        const img = kok.querySelector('[data-hayalet]');
        img.style.opacity = saydamlik;
        img.src = await url(h, 'buyuk');
      }
    }
  }

  async function kaydet(kaynak, w, h) {
    try {
      const r = await isle(kaynak, w, h, yon === 'user' && kaynak.tagName === 'VIDEO');
      const m = await fotoKaydet({ t: anahtar(), aci: sira[i], ...r });
      meta.push(m);
      titret(40);
      bildir(`${ACILAR.find((a) => a.id === sira[i]).ad} kaydedildi`);
      if (sirali && i < sira.length - 1) { i++; ciz(); } else kapat();
    } catch {
      bildir('Kaydedilemedi; telefonda yer kalmamış olabilir');
    }
  }
  function cek() {
    const v = kok.querySelector('video');
    if (!v?.videoWidth) return;
    if (!zamanlayici) { kaydet(v, v.videoWidth, v.videoHeight); return; }
    let n = 10;
    const el = kok.querySelector('[data-sayac]');
    el.hidden = false; el.textContent = n;
    clearInterval(geri);
    geri = setInterval(() => {
      n--; el.textContent = n; titret(n <= 3 ? 40 : 10);
      if (n <= 0) { clearInterval(geri); el.hidden = true; kaydet(v, v.videoWidth, v.videoHeight); }
    }, 1000);
  }

  kok.addEventListener('click', (e) => {
    if (e.target.closest('[data-kamera-ac]')) { kameraIzni = 'acik'; ciz(); return; }
    if (e.target.closest('[data-kamera-ayar]')) { import('./yonlendir.js').then((m) => m.yonlendir('kamera')); return; }
    const a = e.target.closest('[data-aci]');
    if (a) { i = Math.max(0, sira.indexOf(a.dataset.aci)); if (sira.indexOf(a.dataset.aci) < 0) { sira.splice(0, sira.length, a.dataset.aci); i = 0; } ciz(); return; }
    if (e.target.closest('[data-yon]')) { yon = yon === 'user' ? 'environment' : 'user'; ciz(); return; }
    if (e.target.closest('[data-zaman]')) { zamanlayici = !zamanlayici; ciz(); return; }
    if (e.target.closest('[data-cek]')) cek();
  });
  kok.addEventListener('input', (e) => {
    if (e.target.matches('[data-saydam]')) { saydamlik = +e.target.value; const img = kok.querySelector('[data-hayalet]'); if (img) img.style.opacity = saydamlik; }
  });
  kok.addEventListener('change', (e) => {
    if (!e.target.matches('[data-dosya]') || !e.target.files[0]) return;
    const img = new Image();
    img.onload = () => { kaydet(img, img.naturalWidth, img.naturalHeight); URL.revokeObjectURL(img.src); };
    img.src = URL.createObjectURL(e.target.files[0]);
  });
  ciz();
}

// ---------- Karşılaştırma ----------
export async function karsilastirAc() {
  const meta = await metaListe().catch(() => []);
  const s = setler(meta);
  if (s.length < 1) { bildir('Önce bir fotoğraf çek'); return; }
  let aci = 'on';
  let a = s[0].t, b = s[s.length - 1].t;
  let bulanik = false;
  let mod = 'surgu';
  let taraf = 'b'; // şeritten dokunulan tarih hangi kutuya yazılır
  const { sayfa } = sayfaAc({ baslik: 'Karşılaştır', sinif: 'tam-boy as as-foto', icerik: '<div class="yigin" data-k></div>', onKapat: buyukleriBirak });
  const kok = sayfa.querySelector('[data-k]');
  const tarafKutusu = (id, ad, t, renk) => `<button type="button" class="ft-taraf rk" style="${renkStili(renk)}" data-taraf="${id}" aria-pressed="${taraf === id}"><span>${ad}</span><b>${tarihYaz(t, true)}</b></button>`;
  const serit = () => `<div class="ft-serit" role="group" aria-label="${taraf === 'a' ? 'Önce' : 'Sonra'}">${s.map((x) => `<button type="button" class="ft-kare" data-tarih="${x.t}" aria-pressed="${x.t === (taraf === 'a' ? a : b)}">${x.acilar[aci] ? `<img data-kucuk="${x.acilar[aci].id}" alt="">` : SILUET[aci] || ''}<span>${tarihYaz(x.t, true)}</span></button>`).join('')}</div>`;
  // Ay kolajı: her ay (bu açıda) son fotoğraf
  const aylar = () => {
    const m = new Map();
    for (const x of s) if (x.acilar[aci]) m.set(x.t.slice(0, 7), x);
    return [...m.values()].slice(-12);
  };
  const ayAd = (t) => new Date(t).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
  const kolajHtml = () => {
    const l = aylar();
    if (l.length < 2) return '<div class="bos-durum">Ay kolajı için en az iki farklı ayda bu açıdan fotoğraf gerekir.</div>';
    return `<div class="foto-kolaj ${bulanik ? 'bulanik' : ''}">${l.map((x) => `<figure><img data-src="${x.acilar[aci].id}" alt=""><figcaption>${ayAd(x.t)}</figcaption></figure>`).join('')}</div>
      <button class="dugme ikincil-d tam" data-kolaj-kaydet>${ikon('indir', 'k')} Kolajı kaydet ya da paylaş</button>`;
  };
  async function ciz() {
    const kaydir = kok.querySelector('.ft-serit')?.scrollLeft;
    const fa = s.find((x) => x.t === a)?.acilar[aci], fb = s.find((x) => x.t === b)?.acilar[aci];
    kok.innerHTML = `
      <div class="cip-sira">${ACILAR.map((x) => `<button class="cip" data-aci="${x.id}" aria-pressed="${x.id === aci}">${x.ad}</button>`).join('')}</div>
      ${mod === 'kolaj' ? kolajHtml()
        : !fa || !fb ? '<div class="bos-durum">Bu açıda iki tarihten birinde fotoğraf yok.</div>'
        : mod === 'yan' ? `<div class="foto-yan ${bulanik ? 'bulanik' : ''}"><figure><img data-src="${fa.id}" alt=""><figcaption>${tarihYaz(a, true)}</figcaption></figure><figure><img data-src="${fb.id}" alt=""><figcaption>${tarihYaz(b, true)}</figcaption></figure></div>`
        : `<div class="foto-surgu ${bulanik ? 'bulanik' : ''}" style="--x:50%"><img data-src="${fb.id}" alt=""><img class="ust" data-src="${fa.id}" alt=""><span class="surgu-cizgi"></span><span class="etiket sol">${tarihYaz(a, true)}</span><span class="etiket sag">${tarihYaz(b, true)}</span></div>
           <input type="range" min="0" max="100" value="50" data-surgu aria-label="Karşılaştırma sürgüsü">`}
      ${mod === 'kolaj' ? '' : `<div class="ft-taraflar">${tarafKutusu('a', 'Önce', a, 'takvimOnay')}${tarafKutusu('b', 'Sonra', b, 'yaprak')}</div>${serit()}`}
      <div class="bolumlu"><button class="cip" data-mod="surgu" aria-pressed="${mod === 'surgu'}">Sürgü</button><button class="cip" data-mod="yan" aria-pressed="${mod === 'yan'}">Yan yana</button><button class="cip" data-mod="kolaj" aria-pressed="${mod === 'kolaj'}">Ay kolajı</button></div>
      <button class="cip ft-bulanik" data-bulanik aria-pressed="${bulanik}">Yüzü bulanıklaştır</button>
      <div class="satir arasi"><span class="ikincil kucuk">${meta.length} fotoğraf</span><button class="metin-dugme soluk-d" data-yonet>Fotoğrafları yönet</button></div>`;
    const sr = kok.querySelector('.ft-serit');
    if (sr) { const x = sr.querySelector('[aria-pressed="true"]'); sr.scrollLeft = kaydir ?? (x ? x.offsetLeft - sr.clientWidth / 2 + x.offsetWidth / 2 : 0); }
    for (const img of kok.querySelectorAll('img[data-kucuk]')) url(img.dataset.kucuk).then((u) => { if (u) img.src = u; });
    for (const img of kok.querySelectorAll('img[data-src]')) img.src = await url(img.dataset.src, 'buyuk');
  }
  kok.addEventListener('click', async (e) => {
    const x = e.target.closest('[data-aci]'); if (x) { aci = x.dataset.aci; ciz(); return; }
    const tf = e.target.closest('[data-taraf]'); if (tf) { taraf = tf.dataset.taraf; ciz(); kok.querySelector(`[data-taraf="${taraf}"]`)?.focus({ preventScroll: true }); return; }
    const tr = e.target.closest('[data-tarih]'); if (tr) { if (taraf === 'a') a = tr.dataset.tarih; else b = tr.dataset.tarih; ciz(); kok.querySelector(`[data-tarih="${tr.dataset.tarih}"]`)?.focus({ preventScroll: true }); return; }
    const m = e.target.closest('[data-mod]'); if (m) { mod = m.dataset.mod; ciz(); return; }
    if (e.target.closest('[data-bulanik]')) { bulanik = !bulanik; ciz(); return; }
    if (e.target.closest('[data-kolaj-kaydet]')) {
      Promise.all(aylar().map(async (x) => ({ src: await url(x.acilar[aci].id, 'buyuk'), ad: ayAd(x.t) })))
        .then((h) => import('./paylas.js').then(async (m) => m.gorselPaylas(await m.kolajGorseli(h, { bulanik }), 'kiloa-ay-kolaji.png', 'Ay kolajı')));
      return;
    }
    if (e.target.closest('[data-yonet]')) yonetAc();
  });
  kok.addEventListener('input', (e) => { if (e.target.matches('[data-surgu]')) kok.querySelector('.foto-surgu').style.setProperty('--x', e.target.value + '%'); });
  ciz();
}

async function yonetAc() {
  const meta = await metaListe();
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Fotoğrafları yönet',
    sinif: 'tam-boy as as-foto',
    icerik: `<p class="ikincil kucuk">Toplam ${boyutYaz(meta.reduce((x, m) => x + (m.boyut || 0), 0))}. Silinen fotoğraf geri gelmez.</p>
      <div class="foto-izgara">${[...meta].sort((x, y) => y.zaman - x.zaman).map((m) => `<figure><img data-src="${m.id}" alt=""><figcaption>${tarihYaz(m.t, true)}, ${ACILAR.find((x) => x.id === m.aci)?.ad}</figcaption><button class="ikon-dugme" data-sil="${m.id}" aria-label="Sil">${ikon('sil', 'k')}</button></figure>`).join('')}</div>`,
  });
  for (const img of sayfa.querySelectorAll('img[data-src]')) url(img.dataset.src).then((u) => { if (u) img.src = u; });
  sayfa.addEventListener('click', async (e) => {
    const x = e.target.closest('[data-sil]');
    if (!x || !(await onayla('Silinen fotoğraf geri gelmez.', { baslik: 'Fotoğraf silinsin mi?', evet: 'Sil' }))) return;
    await fotoSil(x.dataset.sil);
    birak((k) => k.startsWith(x.dataset.sil + '|'));
    x.closest('figure').remove();
    bildir('Fotoğraf silindi');
  });
}

// Ölçü günü sonunda: son setin üzerinden iki hafta geçtiyse fotoğraf adımı öner.
export async function olcuGunuFotoOner() {
  const meta = await metaListe().catch(() => null);
  if (!meta || !fotoZamani(meta)) return false;
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Son adım: fotoğraf', sinif: 'as as-foto',
    icerik: `<div class="mk-durus" aria-hidden="true">${['yan', 'on', 'arka'].map((x) => `<span class="rk" style="${renkStili('kamera')}">${SILUET[x]}</span>`).join('')}</div>
      <p class="mk-soz">${meta.length ? 'İki hafta oldu' : 'Başlangıç fotoğrafı'}</p><p class="ikincil">Ön, yan ve arkadan çek; yalnız bu telefonda saklanır.</p>
      <div class="ikili-eylem"><button class="dugme hayalet" data-sonra>Sonra</button><button class="dugme" data-cek>${ikon('kamera', 'k')} Fotoğraf çek</button></div>`,
  });
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-sonra]')) kapat();
    if (e.target.closest('[data-cek]')) { kapat(); setTimeout(() => kameraAc({ sirali: true }), 260); }
  });
  return true;
}

export { FOTO };
