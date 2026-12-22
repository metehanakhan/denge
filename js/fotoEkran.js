// İlerleme fotoğrafı ekranları: çekim (hayalet kalıp, zamanlayıcı, ön/arka kamera), karşılaştırma (yan yana + sürgü), yönetim.
import { simgeKutusu } from './simgeler.js';
import { anahtar } from './store.js';
import { kocKarti } from './kocKarti.js';
import { ACILAR, FOTO, metaListe, fotoKaydet, fotoOku, fotoSil, isle, setler, fotoZamani, boyutYaz } from './foto.js';
import { sayfaAc, ikon, esc, bildir, titret, tarihYaz, onayla } from './ui.js';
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

// 119/olcum: boş çerçevedeki silüet (ön, yan, arka); süs, bilgi taşımaz
const SILUET = {
  on: '<svg viewBox="0 0 40 64" aria-hidden="true"><circle cx="20" cy="9" r="6"/><path d="M11 19h18l4 18h-5l-1 25h-5l-2-18-2 18h-5l-1-25H7z"/></svg>',
  yan: '<svg viewBox="0 0 40 64" aria-hidden="true"><circle cx="21" cy="9" r="6"/><path d="M16 19h10c3 0 5 3 5 7l-2 11h-3l-1 25h-6l-1-25h-2l-2-11c0-4 0-7 2-7z"/></svg>',
  arka: '<svg viewBox="0 0 40 64" aria-hidden="true"><circle cx="20" cy="9" r="6.4"/><path d="M11 19h18l4 18h-5l-1 25h-5l-2-18-2 18h-5l-1-25H7z"/></svg>',
};
// Ölçüm ekranı kartı: önce yer tutucu, önizlemeler sonradan (açılışı yavaşlatmaz).
export function fotoKarti() {
  return `<section class="kart" data-tur="foto">
    <div class="kart-bas">${simgeKutusu('kamera', 32)}<h2>İlerleme fotoğrafları</h2><span class="sag foto-gizli" role="img" aria-label="Yalnız bu telefonda" title="Yalnız bu telefonda">${ikon('kilit', 'k')}</span></div>
    <div data-foto-ozet><div class="iskelet-satir"></div></div>
    <div class="ikili-eylem" style="margin-top:var(--b-3)">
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
  el.innerHTML = `<div class="foto-seridi">${ACILAR.map((a) => `<figure>${son.acilar[a.id] ? `<img data-src="${son.acilar[a.id].id}" alt="${a.ad}">` : '<span class="foto-bos"></span>'}<figcaption>${a.ad}</figcaption></figure>`).join('')}</div>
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
    sinif: 'tam-boy',
    icerik: '<div class="foto-cekim" data-c></div>',
    onKapat: () => { clearInterval(geri); akis?.getTracks().forEach((t) => t.stop()); buyukleriBirak(); onBitti?.(); },
  });
  const kok = sayfa.querySelector('[data-c]');

  const hayaletId = () => [...meta].filter((m) => m.aci === sira[i]).sort((a, b) => b.zaman - a.zaman)[0]?.id;
  async function kameraBaslat() {
    akis?.getTracks().forEach((t) => t.stop());
    try {
      akis = await navigator.mediaDevices.getUserMedia({ video: { facingMode: yon, width: { ideal: 1920 }, height: { ideal: 1920 } }, audio: false });
      const v = kok.querySelector('video');
      v.srcObject = akis;
      await v.play();
    } catch {
      akis = null;
      kok.querySelector('.vizor')?.replaceWith(Object.assign(document.createElement('div'), { innerHTML: kocKarti({ seviye: 'bilgi', simge: 'telefon', ust: 'Kamera', baslik: 'Kamera açılamadı', kompakt: true, metin: 'İzin verilmediyse ayarlardan aç ya da aşağıdan galeriden seç.' }) }).firstElementChild);
    }
  }
  async function ciz() {
    const h = hayaletId();
    const aciAd = ACILAR.find((a) => a.id === sira[i]).ad;
    kok.innerHTML = `
      <div class="cip-sira">${ACILAR.map((a) => `<button class="cip" data-aci="${a.id}" aria-pressed="${a.id === sira[i]}">${a.ad}</button>`).join('')}</div>
      ${destek ? `<div class="vizor ${yon === 'user' ? 'ayna' : ''}"><video playsinline muted></video>${h ? '<img class="hayalet" data-hayalet alt="">' : ''}<div class="vizor-sayac" data-sayac hidden></div><div class="vizor-cizgi"></div></div>
        ${h ? `<label class="satir" style="gap:var(--b-3)"><span class="ikincil kucuk" style="white-space:nowrap">Önceki ${aciAd.toLocaleLowerCase('tr')}</span><input type="range" min="0" max="0.8" step="0.05" value="${saydamlik}" data-saydam class="esnek" aria-label="Önceki fotoğrafın saydamlığı"></label>` : `<p class="ikincil kucuk">İlk ${aciAd.toLocaleLowerCase('tr')} fotoğrafın. Sonraki seferde bu fotoğraf kalıp olarak görünecek.</p>`}
        <div class="satir" style="gap:var(--b-2)">
          <button class="dugme ikincil-d esnek" data-yon>${ikon('kopya', 'k')} ${yon === 'user' ? 'Arka kamera' : 'Ön kamera'}</button>
          <button class="dugme ikincil-d esnek" data-zaman aria-pressed="${zamanlayici}">${ikon('saat', 'k')} 10 sn ${zamanlayici ? 'açık' : 'kapalı'}</button>
        </div>
        <button class="dugme tam buyuk-dugme" data-cek>${ikon('kamera', 'k')} ${aciAd} fotoğrafı çek</button>` : ''}
      <label class="dugme hayalet tam" style="cursor:pointer">${ikon('yukle', 'k')} Galeriden seç<input type="file" accept="image/*" data-dosya hidden></label>
      <div class="mbr-ek">${sorDugmesi('İlerleme fotoğrafı nasıl çekilir?', { metin: 'Nasıl çekerim?' })}</div>`;
    if (destek) {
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
  const { sayfa } = sayfaAc({ baslik: 'Karşılaştır', sinif: 'tam-boy', icerik: '<div class="yigin" data-k></div>', onKapat: buyukleriBirak });
  const kok = sayfa.querySelector('[data-k]');
  const secenek = (sec) => s.map((x) => `<option value="${x.t}" ${x.t === sec ? 'selected' : ''}>${tarihYaz(x.t)}</option>`).join('');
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
    const fa = s.find((x) => x.t === a)?.acilar[aci], fb = s.find((x) => x.t === b)?.acilar[aci];
    kok.innerHTML = `
      <div class="cip-sira">${ACILAR.map((x) => `<button class="cip" data-aci="${x.id}" aria-pressed="${x.id === aci}">${x.ad}</button>`).join('')}</div>
      <div class="form-izgara"><div class="alan"><label>Önce</label><select class="girdi" data-a>${secenek(a)}</select></div><div class="alan"><label>Sonra</label><select class="girdi" data-b>${secenek(b)}</select></div></div>
      <div class="cip-sira"><button class="cip" data-mod="surgu" aria-pressed="${mod === 'surgu'}">Sürgü</button><button class="cip" data-mod="yan" aria-pressed="${mod === 'yan'}">Yan yana</button><button class="cip" data-mod="kolaj" aria-pressed="${mod === 'kolaj'}">Ay kolajı</button><button class="cip" data-bulanik aria-pressed="${bulanik}">Yüzü bulanıklaştır</button></div>
      ${mod === 'kolaj' ? kolajHtml()
        : !fa || !fb ? '<div class="bos-durum">Bu açıda iki tarihten birinde fotoğraf yok.</div>'
        : mod === 'yan' ? `<div class="foto-yan ${bulanik ? 'bulanik' : ''}"><figure><img data-src="${fa.id}" alt=""><figcaption>${tarihYaz(a, true)}</figcaption></figure><figure><img data-src="${fb.id}" alt=""><figcaption>${tarihYaz(b, true)}</figcaption></figure></div>`
        : `<div class="foto-surgu ${bulanik ? 'bulanik' : ''}" style="--x:50%"><img data-src="${fb.id}" alt=""><img class="ust" data-src="${fa.id}" alt=""><span class="surgu-cizgi"></span><span class="etiket sol">${tarihYaz(a, true)}</span><span class="etiket sag">${tarihYaz(b, true)}</span></div>
           <input type="range" min="0" max="100" value="50" data-surgu aria-label="Karşılaştırma sürgüsü">`}
      <div class="satir arasi"><span class="ikincil kucuk">${meta.length} fotoğraf</span><button class="metin-dugme soluk-d" data-yonet>Fotoğrafları yönet</button></div>`;
    for (const img of kok.querySelectorAll('img[data-src]')) img.src = await url(img.dataset.src, 'buyuk');
  }
  kok.addEventListener('click', async (e) => {
    const x = e.target.closest('[data-aci]'); if (x) { aci = x.dataset.aci; ciz(); return; }
    const m = e.target.closest('[data-mod]'); if (m) { mod = m.dataset.mod; ciz(); return; }
    if (e.target.closest('[data-bulanik]')) { bulanik = !bulanik; ciz(); return; }
    if (e.target.closest('[data-kolaj-kaydet]')) {
      Promise.all(aylar().map(async (x) => ({ src: await url(x.acilar[aci].id, 'buyuk'), ad: ayAd(x.t) })))
        .then((h) => import('./paylas.js').then(async (m) => m.gorselPaylas(await m.kolajGorseli(h, { bulanik }), 'kiloa-ay-kolaji.png', 'Ay kolajı')));
      return;
    }
    if (e.target.closest('[data-yonet]')) yonetAc();
  });
  kok.addEventListener('change', (e) => { if (e.target.matches('[data-a]')) { a = e.target.value; ciz(); } if (e.target.matches('[data-b]')) { b = e.target.value; ciz(); } });
  kok.addEventListener('input', (e) => { if (e.target.matches('[data-surgu]')) kok.querySelector('.foto-surgu').style.setProperty('--x', e.target.value + '%'); });
  ciz();
}

async function yonetAc() {
  const meta = await metaListe();
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Fotoğrafları yönet',
    sinif: 'tam-boy',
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
    baslik: 'Son adım: fotoğraf',
    icerik: `<div class="oneri">${ikon('kamera')}<div><b>${meta.length ? 'İki hafta oldu' : 'Başlangıç fotoğrafı'}</b><p>Ön, yan ve arkadan çek; yalnız bu telefonda saklanır.</p></div></div>
      <div class="ikili-eylem"><button class="dugme hayalet" data-sonra>Sonra</button><button class="dugme" data-cek>${ikon('kamera', 'k')} Fotoğraf çek</button></div>`,
  });
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-sonra]')) kapat();
    if (e.target.closest('[data-cek]')) { kapat(); setTimeout(() => kameraAc({ sirali: true }), 260); }
  });
  return true;
}

export { FOTO };
