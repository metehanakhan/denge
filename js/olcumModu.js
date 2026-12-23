// Ölçüm modu (docs/tasarim/yeni/OLCUM.md): tam ekran, üç aşama: öğren (Bul · Sar · Oku) → ölç (cetvel) → sonuç.
// Bölgeye dokunmak ya da "Ölçü günü başlat" açar. Bölge daha önce ölçüldüyse öğren atlanır ("Nasıl ölçülür?" kalır).
// Görseller: temel 4 bölgede 3B klip (tools/manken/klip.py): Bul = kare 20 durağanı + HTML nirengi noktaları,
// Sar = klibin 0,6–2,1 sn bölümü (kamera yana döner, arka görünür), Oku = 2,1–3,0 sn (nefes, okuma noktası parlar).
// Diğer bölgelerde yakın çekim durağanı; adımlar kırpma ve kaplamayla ayrışır.
import { store, anahtar } from './store.js';
import { TUM_BOLGELER } from './content.js';
import { sonOlcumler, belBoy, yagDurumu, kayitModu } from './calc.js';
import { ikon, esc, ondalik, ondalikSabit, iki, isaretli, sayfaAc, bildir, titret, tarihYaz, onayla, takvimAc, tarihEtiket, renkStili } from './ui.js';
import { bolgeCizgi, grafikYerlestir } from './charts.js';
import { cetvel, cetvelBagla } from './cetvel.js';
import { mankenVeri, klipYolu, KLIPLI, yakinYol, seviyeBki, karisim, bedenKlipVar, bedenMedya } from './manken.js';
import { SAHIP, ORTA_AD, ADIMLAR, BEDEN_BUL, ogrenMetni, adimGorselleri, etiketYonu, kutuIcineIt } from './olcumIcerik.js';
import { olcuKaydet, ortalama, TEMEL_BOLGELER, YANLIS_METIN } from './views/vucut.js';

let konumSoz = null;
const klipKonum = () => (konumSoz ??= fetch('img/manken/klip/klip.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
const azaltilmis = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const tema = () => (document.documentElement.dataset.tema === 'acik' ? 'gun' : 'gece');
const gecmisi = (id) => store.get().olcum.filter((o) => o[id] != null).map((o) => ({ t: o.t, y: o[id] }));

// İlk ölçümde cetvelin başlangıcı: mankenin BKİ'ye göre karışık varyantındaki çevre
async function tahmin(id) {
  const p = store.get().profil;
  try {
    const v = await mankenVeri();
    const liste = v.varyantlar[p.cinsiyet === 'k' ? 'k' : 'e'];
    const k = karisim(liste, seviyeBki(liste, p.kilo / (p.boy / 100) ** 2));
    const a = liste[k.i0].cevre[id], b = liste[k.i1].cevre[id];
    if (a != null) return Math.round((a + (b - a) * k.t) * 2) / 2;
  } catch { /* manken yok */ }
  return { boyun: 40, bel: 95, karin: 100, kalca: 105 }[id] ?? 40;
}

/**
 * Ölçüm modunu açar. liste verilirse ölçü günü (sıralı; üstte ilerleme, sonda özet).
 */
export function olcumAc(id, { liste = null } = {}) {
  const s0 = store.get();
  const cins = s0.profil.cinsiyet === 'k' ? 'k' : 'e';
  const gun = liste ? { liste: [...liste], sonuclar: {} } : null;
  let r, asama, adim, tarih = anahtar(), degerler, ikinci, ucuncu, hataGoster = false;

  // Tam ekran açıkken alttaki sayfa belge kaydırmasına katılmasın (İnceleme 3/1): html ve body ekran boyuna kilitlenir,
  // kaydırma konumu body içinde korunur, kapanınca pencereye geri verilir.
  // Çift dokunuşla ikinci kez açılmasın: ikincisi kilidi erken kaldırıp sayfayı başa atıyordu (çapraz inceleme)
  const acik = document.querySelector('.sayfa.olcum-modu');
  if (acik) return { kapat: () => acik.querySelector('[data-kapat]')?.click() };
  const html = document.documentElement, y0 = window.scrollY;
  let gozlem = null;
  const { sayfa, kapat } = sayfaAc({ baslik: 'Ölçüm', sinif: 'olcum-modu', icerik: '<div class="om" data-om></div>',
    onKapat: () => { gozlem?.disconnect(); html.classList.remove('olcum-acik'); window.scrollTo(0, y0); } });
  html.classList.add('olcum-acik');
  document.body.scrollTop = y0;
  const kok = sayfa.querySelector('[data-om]');

  function bolgeBasla(yeni) {
    r = TUM_BOLGELER.find((x) => x.id === yeni);
    asama = gecmisi(yeni).length ? 'olc' : 'ogren';
    adim = 0; degerler = []; ikinci = false; ucuncu = false; hataGoster = false;
    ciz();
  }
  const sira = () => (gun ? gun.liste.indexOf(r.id) : -1);
  // 119/olcum: "Nasıl ölçülür?" bağlantısı ölç aşamasında başlığın sağında kitap simgesi (yazısız, aria etiketli)
  const ust = (sol = 'geri', nasil = false) => `<div class="om-bas${nasil ? ' nasilli' : ''}">
      <button type="button" class="ikon-dugme om-geri" data-om-geri aria-label="${sol === 'kapat' ? 'Kapat' : 'Geri'}">${ikon(sol === 'kapat' ? 'kapat' : 'sol')}</button>
      <b>${esc(r.ad.replace(/ \(.*\)/, ''))}</b>
      <span class="om-sag">${gun ? `Ölçü günü ${sira() + 1} / ${gun.liste.length}` : ''}</span>
      ${nasil ? `<button type="button" class="ikon-dugme om-nasil" data-om-nasil aria-label="Nasıl ölçülür?">${ikon('kitap')}</button>` : ''}
    </div>${gun ? `<div class="om-ilerleme" aria-hidden="true">${gun.liste.map((b, i) => `<i class="${i < sira() || (i === sira() && asama === 'sonuc') ? 'bitti' : i === sira() ? 'simdi' : ''}"></i>`).join('')}</div>` : ''}`;

  function ciz() {
    if (asama !== 'ogren') { gozlem?.disconnect(); gozlem = null; }
    kok.className = `om om-${asama}`;
    if (asama === 'ogren') ogrenCiz();
    else if (asama === 'olc') olcCiz();
    else if (asama === 'sonuc') sonucCiz();
    else ozetCiz();
    kok.scrollTop = 0;
  }

  // ---------------- 1. Öğren ----------------
  function ogrenCiz() {
    const m = ogrenMetni(r, cins);
    const g = adimGorselleri(cins, r.id, tema());
    // Sıra 17: gövde klibi (erkek manken) varsa o; yoksa eski temel 4 bölge klibi ya da yakın çekim durağanı
    const yeniKlip = bedenKlipVar(r.id, cins);
    const klipli = yeniKlip || KLIPLI.includes(r.id);
    const kaynaklar = yeniKlip
      ? `<source src="${bedenMedya(r.id, tema(), '.webm')}" type="video/webm"><source src="${bedenMedya(r.id, tema(), '.mp4')}" type="video/mp4">`
      : `<source src="${klipYolu(cins, r.id, tema(), 'mp4')}" type="video/mp4"><source src="${klipYolu(cins, r.id, tema(), 'webm')}" type="video/webm">`;
    // Metin alanı bütün vücut bölgelerinin üç adımının en uzununa göre yer ayırır: adım ya da bölge değişince medya boyu
    // zıplamasın, her bölgede medya aynı genişlikte olsun (koordinatör denetimi 5: Omuz 287 px, Pazu 318 px idi)
    const metinler = TUM_BOLGELER.filter((b) => !b.giyim && (b.adimlar || b.id === r.id)).map((b) => ogrenMetni(b, cins));
    const olcu = metinler.flatMap((mm) => ADIMLAR.map(([k]) => `<div class="om-metin-ic" aria-hidden="true"><h2 class="om-cumle">${esc(mm[k][0])}</h2><p>${esc(mm[k][1])}</p></div>`)).join('');
    kok.innerHTML = `${ust()}
      <div class="om-medya-yer"><figure class="om-medya${klipli ? ' klipli' : ''}" data-om-medya>
        ${klipli ? `<video muted playsinline preload="auto" width="720" height="720" aria-hidden="true">
          ${kaynaklar}</video>` : ''}
        <img class="om-poster" alt="" decoding="async">
        <div class="om-kaplama" data-om-kaplama></div>
        <button type="button" class="klip-oynat" data-om-oynat aria-label="Oynat" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5Z" fill="currentColor"/></svg></button>
      </figure></div>
      <div class="om-adimlar" role="tablist" aria-label="Adımlar">${ADIMLAR.map(([k, ad], i) => `<button type="button" role="tab" class="om-adim" data-om-adim="${i}" aria-selected="${i === adim}">${i + 1} ${ad}</button>`).join('')}</div>
      <div class="om-metin"><div class="om-metin-ic" aria-live="polite"><h2 class="om-cumle" data-om-cumle></h2><p data-om-kucuk></p></div>${olcu}</div>
      <div class="om-alt">
        <button type="button" class="dugme hayalet tam om-hata-d" data-om-hata>Sık yapılan hatayı göster</button>
        <button type="button" class="dugme tam" data-om-ileri></button>
      </div>`;
    const video = kok.querySelector('video');
    const poster = kok.querySelector('.om-poster');
    const kaplama = kok.querySelector('[data-om-kaplama]');
    const oynat = kok.querySelector('[data-om-oynat]');
    // Görsel yüklenemezse (dosya yok, çevrimdışı ve önbellekte değil) mevcut çizim: yakın çekim, adımın kırpmasıyla
    poster.addEventListener('error', () => {
      if (poster.dataset.yedek) return;
      poster.dataset.yedek = '1';
      const medya = kok.querySelector('[data-om-medya]');
      const k = ADIMLAR[adim][0];
      if (medya && g[k].yedekKirp) medya.dataset.kirp = g[k].yedekKirp;
      poster.src = yakinYol(cins, r.id, 'dogru');
      if (k === 'bul' && yeniKlip && !hataGoster) bulKaplama().then((h) => { if (ADIMLAR[adim][0] === 'bul' && !hataGoster) { kaplama.innerHTML = h; etiketYerlestir(medya); } });
    });
    let bolum = null;
    const dongu = () => {
      if (!video || !bolum || video.paused) return;
      if (video.currentTime >= bolum[1] || video.currentTime < bolum[0] - 0.05) video.currentTime = bolum[0];
      (video.requestVideoFrameCallback ? video.requestVideoFrameCallback(dongu) : requestAnimationFrame(dongu));
    };
    const adimGoster = async () => {
      const k = ADIMLAR[adim][0];
      const ad = g[k];
      kok.querySelectorAll('[data-om-adim]').forEach((b, i) => b.setAttribute('aria-selected', String(i === adim)));
      kok.querySelector('[data-om-cumle]').textContent = m[k][0];
      kok.querySelector('[data-om-kucuk]').textContent = m[k][1];
      kok.querySelector('[data-om-ileri]').textContent = adim < 2 ? `Sonraki: ${ADIMLAR[adim + 1][1]}` : 'Ölçmeye geç';
      const medya = kok.querySelector('[data-om-medya]');
      medya.dataset.adim = k;
      medya.dataset.kirp = ad.kirp || '';
      delete poster.dataset.yedek;
      poster.src = ad.poster;
      kaplama.innerHTML = '';
      oynat.hidden = true;
      bolum = ad.video ? ad.bolum : null;
      if (video) {
        if (bolum && !azaltilmis()) {
          video.currentTime = bolum[0];
          video.play().then(() => { medya.classList.add('oynuyor'); dongu(); }).catch(() => medya.classList.remove('oynuyor'));
        } else {
          video.pause(); medya.classList.remove('oynuyor');
          if (bolum) oynat.hidden = false;
        }
      }
      if (k === 'bul') { const h = await bulKaplama(); if (ADIMLAR[adim][0] === 'bul' && !hataGoster) kaplama.innerHTML = h; } // geç gelen sonuç başka adımın üstüne yazmasın
      else if (k === 'sar') kaplama.innerHTML = `<span class="om-not yesil">${ikon('tamam', 'k')} ${r.id === 'boyun' ? 'Önde hafif aşağı eğik olabilir' : 'Arkada da aynı yükseklik'}</span>`;
      etiketYerlestir(medya);
    };
    const bulKaplama = async () => {
      // Sıra 17: gövde klibinin "Bul" karesi; nirengi noktaları render'dan (klip_olcu.py). Yedek görselde aşağıdaki yol.
      const yb = yeniKlip && !poster.dataset.yedek ? BEDEN_BUL[r.id] : null;
      if (yb) {
        const nokta = yb.isaret.map(([ad, x, y]) => `<span class="om-nokta" style="left:${x * 100}%;top:${y * 100}%"><i></i><span>${esc(ad)}</span></span>`).join('');
        if (!yb.cizgi || !ORTA_AD[r.id] || r.id === 'boyun') return nokta;
        const [x1, y1, x2] = yb.cizgi;
        return `<svg class="om-cizgi" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="${x1 * 100}" y1="${y1 * 100}" x2="${x2 * 100}" y2="${y1 * 100}"/></svg>
          <span class="om-etiket yesil" style="left:${Math.min(x2, 0.97) * 100}%;top:${y1 * 100}%">${ORTA_AD[r.id]}</span>${nokta}`;
      }
      if (!yeniKlip && KLIPLI.includes(r.id)) {
        const k = (await klipKonum())[`${cins}-${r.id}`];
        if (!k) return '';
        const [x1, y1, x2] = k.cizgi;
        const nokta = k.isaret.map(([ad, x, y]) => `<span class="om-nokta" style="left:${x * 100}%;top:${y * 100}%"><i></i><span>${esc(ad)}</span></span>`).join('');
        if (r.id === 'boyun') return nokta; // boyunda yatay çizgi yok: şerit önde hafif eğik olabilir
        return `<svg class="om-cizgi" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="${x1 * 100}" y1="${y1 * 100}" x2="${x2 * 100}" y2="${y1 * 100}"/></svg>
          <span class="om-etiket yesil" style="left:${Math.min(x2, 0.97) * 100}%;top:${y1 * 100}%">${ORTA_AD[r.id]}</span>
          ${k.isaret.map(([ad, x, y]) => `<span class="om-nokta" style="left:${x * 100}%;top:${y * 100}%"><i></i><span>${esc(ad)}</span></span>`).join('')}`;
      }
      try {
        const v = await mankenVeri();
        const y = v.yakin?.[cins]?.[r.id];
        // Durağan 4:3 görsel kare çerçevede ortalanır (object-fit: cover): y ekseni aynı, x 4/3 ölçekli kırpılır
        return (y?.dogru?.isaret || []).map(([ad, x, yy]) => `<span class="om-nokta" style="left:${(((x - 0.5) * 4) / 3 + 0.5) * 100}%;top:${yy * 100}%"><i></i><span>${esc(ad)}</span></span>`).join('');
      } catch { return ''; }
    };
    // Medya ekrana göre küçülüp büyür: etiketler her boyutta yeniden yerleşir
    gozlem?.disconnect();
    gozlem = typeof ResizeObserver === 'function' ? new ResizeObserver(() => etiketYerlestir(kok.querySelector('[data-om-medya]'))) : null;
    gozlem?.observe(kok.querySelector('[data-om-medya]'));
    adimGoster();
    const git = (i) => { adim = Math.max(0, Math.min(2, i)); hataGoster = false; adimGoster(); };
    kok.onclick = async (e) => {
      if (e.target.closest('[data-om-geri]')) { gecmisi(r.id).length ? (asama = 'olc', ciz()) : kapat(); return; }
      const a = e.target.closest('[data-om-adim]');
      if (a) { git(+a.dataset.omAdim); return; }
      if (e.target.closest('[data-om-ileri]')) { if (adim < 2) git(adim + 1); else { asama = 'olc'; video?.pause(); ciz(); } return; }
      if (e.target.closest('[data-om-oynat]')) { video.currentTime = bolum[0]; video.play().then(() => { kok.querySelector('[data-om-medya]').classList.add('oynuyor'); oynat.hidden = true; dongu(); }).catch(() => {}); return; }
      if (e.target.closest('[data-om-hata]')) { hataGoster = !hataGoster; await hataCiz(); }
    };
    // Kaydırma: sola/sağa adım değiştirir
    let x0 = null;
    const alan = kok.querySelector('[data-om-medya]');
    alan.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    alan.addEventListener('pointerup', (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 48) git(adim + (dx < 0 ? 1 : -1)); });
    const hataCiz = async () => {
      const d = kok.querySelector('[data-om-hata]');
      const medya = kok.querySelector('[data-om-medya]');
      medya.querySelector('.om-yanlis')?.remove();
      d.textContent = hataGoster ? 'Doğrusuna dön' : 'Sık yapılan hatayı göster';
      if (!hataGoster) { adimGoster(); return; }
      video?.pause();
      let tur = null;
      try { tur = (await mankenVeri()).yakin?.[cins]?.[r.id]?.yanlis?.tur; } catch { /* yok */ }
      medya.insertAdjacentHTML('beforeend', `<div class="om-yanlis" role="img" aria-label="Yanlış ölçüm örneği"><img src="${yakinYol(cins, r.id, 'yanlis')}" alt="" decoding="async">
        <span class="yakin-rozet yanlis">${ikon('kapat', 'k')} Yanlış</span></div>`);
      kok.querySelector('[data-om-cumle]').textContent = 'Sık yapılan hata';
      kok.querySelector('[data-om-kucuk]').textContent = YANLIS_METIN[tur] || r.hata;
      etiketYerlestir(medya);
    };
  }

  // ---------------- 2. Ölç ----------------
  async function olcCiz() {
    const gec = gecmisi(r.id);
    const son = gec.at(-1);
    const bas = son ? son.y : await tahmin(r.id);
    const g = adimGorselleri(cins, r.id, tema());
    const cet = (n, v) => cetvel({ id: `om-cm${n}`, birim: 'cm', min: 10, max: 200, adim: 0.5, deger: v, etiket: `${r.ad}, ${n}. ölçüm (cm)`,
      hayalet: son?.y, hayaletYazi: son ? `geçen sefer ${ondalik(son.y)}` : '' });
    degerler = [bas];
    // 119/olcum: cetvelin altında ±0,5 cm adımlayıcı ve geçen ölçüye göre canlı fark hapı (yazım hatası anında görünür)
    kok.innerHTML = `${ust('geri', true)}
      <div class="om-kucuk-gorsel" data-kirp="${g.sar.kirp || ''}"><img src="${(g.olc || g.sar).poster}" alt="" decoding="async" data-yedek-src="${yakinYol(cins, r.id, 'dogru')}"></div>
      <h2 class="om-soru">${SAHIP[r.id] || r.ad} kaç cm?</h2>
      <div class="om-cetvel" data-cet="1">${cet(1, bas)}</div>
      <div class="om-adimci">
        <button type="button" class="ikon-dugme" data-om-adimla="-0.5" aria-label="0,5 santimetre azalt">${ikon('eksi')}</button>
        <span class="om-fark" data-om-fark aria-live="polite"></span>
        <button type="button" class="ikon-dugme" data-om-adimla="0.5" aria-label="0,5 santimetre artır">${ikon('arti')}</button>
      </div>
      <div class="om-ciftler">
        <button type="button" class="tarih-cip" data-om-tarih aria-label="Tarih: ${tarihYaz(tarih)}">${ikon('takvim', 'k')}<span>${tarihEtiket(tarih)}</span></button>
        <label class="om-anahtar"><span class="anahtar-dugme"><input type="checkbox" data-om-ikinci ${ikinci ? 'checked' : ''}><span></span></span>İkinci kez ölç</label>
      </div>
      <div class="om-cetvel" data-cet="2" hidden></div>
      <div class="om-cetvel" data-cet="3" hidden></div>
      <p class="om-ortalama" data-om-ort aria-live="polite"></p>
      <div class="om-alt om-sabit"><button type="button" class="dugme tam" data-om-kaydet>Kaydet</button></div>`;
    const kg = kok.querySelector('.om-kucuk-gorsel img');
    kg.addEventListener('error', () => { if (kg.dataset.yedekSrc) { kg.src = kg.dataset.yedekSrc; kg.dataset.yedekSrc = ''; } });
    // Cetvelin geç gelen geri çağrısı sayfa kapandıktan ya da yeniden çizildikten sonra da gelebilir: öğe yoksa sessizce çık.
    const ortGoster = () => {
      const l = degerler.slice(0, ucuncu ? 3 : ikinci ? 2 : 1);
      const el = kok.querySelector('[data-om-ort]');
      if (!el) return;
      if (l.length < 2) { el.innerHTML = ''; return; }
      const fark = Math.abs(l[0] - l[1]);
      el.innerHTML = `Ortalama <b>${ondalik(ortalama(l))} cm</b>${fark > 1 && !ucuncu ? `. İki ölçüm ${ondalik(fark)} cm farklı; bir kez daha ölçmek iyi olur. <button type="button" class="metin-dugme" data-om-ucuncu>Üçüncüyü ekle</button>` : ''}`;
    };
    const farkGoster = () => {
      const el = kok.querySelector('[data-om-fark]');
      if (!el) return;
      if (!son) { el.innerHTML = ''; return; }
      const d = Math.round((degerler[0] - son.y) * 10) / 10;
      el.className = `om-fark md-fark ${d < 0 ? 'iyi' : d > 0 ? 'artti' : 'notr'}${Math.abs(d) > 8 ? ' uzak' : ''}`;
      el.innerHTML = `<b>${isaretli(d, ondalikSabit)}<span class="birim">cm</span></b><small>geçen seferden</small>`;
    };
    const bagla = (kutu, n) => cetvelBagla(kutu, (_, v) => { degerler[n - 1] = v; ortGoster(); if (n === 1) farkGoster(); });
    bagla(kok.querySelector('[data-cet="1"]'), 1);
    const ek = (n) => {
      const kutu = kok.querySelector(`[data-cet="${n}"]`);
      kutu.innerHTML = cet(n, degerler[0]); kutu.hidden = false;
      degerler[n - 1] = degerler[0];
      bagla(kutu, n);
    };
    kok.onchange = (e) => {
      if (e.target.matches('[data-om-ikinci]')) {
        ikinci = e.target.checked; ucuncu = false;
        if (ikinci) ek(2); else { kok.querySelector('[data-cet="2"]').hidden = true; kok.querySelector('[data-cet="3"]').hidden = true; }
        ortGoster();
      }
    };
    farkGoster();
    kok.onclick = async (e) => {
      const ad = e.target.closest('[data-om-adimla]');
      if (ad) {
        // Cetveli bir adım kaydırır (cetvel.js cetvelKur: değer, kaydırma ve onDegis birlikte)
        const c = kok.querySelector('[data-cet="1"] [data-cetvel]');
        if (!c?.cetvelKur) return;
        c.cetvelKur(Math.round((degerler[0] + Number(ad.dataset.omAdimla)) * 10) / 10);
        try { navigator.vibrate?.(4); } catch { /* yok */ }
        return;
      }
      if (e.target.closest('[data-om-geri]')) { if (gec.length && !gun) kapat(); else { asama = 'ogren'; adim = 2; ciz(); } return; }
      if (e.target.closest('[data-om-nasil]')) { asama = 'ogren'; adim = 0; ciz(); return; }
      if (e.target.closest('[data-om-ucuncu]')) { ucuncu = true; ek(3); ortGoster(); return; }
      const tc = e.target.closest('[data-om-tarih]');
      if (tc) {
        const t = await takvimAc({ deger: tarih, max: anahtar(), baslik: 'Ölçü tarihi' });
        if (t) { tarih = t; tc.querySelector('span').textContent = tarihEtiket(t); tc.setAttribute('aria-label', `Tarih: ${tarihYaz(t)}`); }
        return;
      }
      if (e.target.closest('[data-om-kaydet]')) {
        const l = degerler.slice(0, ucuncu ? 3 : ikinci ? 2 : 1);
        const v = ortalama(l);
        if (v == null) { bildir('Ölçü 10–250 cm arasında olmalı'); return; }
        const once = gecmisi(r.id).filter((x) => x.t !== tarih).at(-1);
        // Mantık uyarısı: yazım hatası olabilir
        if (once && Math.abs(v - once.y) > 8 && !(await onayla(`${ondalik(v)} cm girdin. Geçen sefer ${ondalik(once.y)} cm'ydi; ${ondalik(Math.abs(v - once.y))} cm fark çok büyük.`, { baslik: 'Emin misin?', evet: 'Evet, kaydet', hayir: 'Düzelt' }))) return;
        olcuKaydet(tarih, r.id, v);
        titret(20);
        if (gun) gun.sonuclar[r.id] = v;
        asama = 'sonuc';
        ciz();
      }
    };
  }

  // ---------------- 3. Sonuç ----------------
  function sonucCiz() {
    const gec = gecmisi(r.id);
    const son = gec.at(-1), once = gec.at(-2), ilk = gec[0];
    const d = once ? Math.round((son.y - once.y) * 10) / 10 : null;
    const oncekiD = gec.length >= 3 ? gec.at(-2).y - gec.at(-3).y : null;
    const sahip = SAHIP[r.id] || r.ad;
    const baslik = d == null ? 'İlk ölçün kaydedildi'
      : d <= -0.1 ? (oncekiD != null && oncekiD < 0 ? `${sahip} incelmeye devam ediyor` : `${sahip} inceliyor`)
        : d < 0.1 ? 'Değişmedi; bu da normal'
          : `Bu kez ${isaretli(d)} cm; tek ölçüm su ve yemekten oynayabilir`;
    const sonraki = gun ? gun.liste[sira() + 1] : null;
    const sonrakiAd = sonraki ? TUM_BOLGELER.find((x) => x.id === sonraki).ad.replace(/ \(.*\)/, '') : '';
    kok.innerHTML = `${ust('kapat')}
      <div class="om-sonuc-govde">
        <div class="om-onay" aria-hidden="true">${ikon('tamam')}</div>
        <h1 class="karsilama om-baslik">${esc(baslik)}</h1>
        <div class="om-degisim ${d != null && d <= -0.1 ? 'iyi' : ''}">${d == null ? ondalikSabit(son.y) : isaretli(d, ondalikSabit)}<span class="birim">cm</span></div>
        <p class="om-alt-satir">${d == null ? `${tarihYaz(son.t)}. Bir sonraki ölçü 2 hafta sonra.` : `geçen ölçüne göre${ilk && ilk.t !== son.t && gec.length > 2 ? `, başlangıçtan ${isaretli(Math.round((son.y - ilk.y) * 10) / 10)} cm` : ''}`}</p>
        ${gec.length >= 2 ? '<div class="om-grafik" data-om-grafik></div>' : ''}
        <button type="button" class="metin-dugme om-gecmis" data-om-gecmis>${ikon('liste', 'k')} Geçmişi düzenle</button>
      </div>
      <div class="om-alt"><button type="button" class="dugme tam" data-om-sonraki>${gun ? (sonraki ? `Sıradaki: ${esc(sonrakiAd)}` : 'Özete geç') : 'Tamam'}</button></div>`;
    const gr = kok.querySelector('[data-om-grafik]');
    if (gr) requestAnimationFrame(() => grafikYerlestir(gr, (w) => bolgeCizgi({ noktalar: gec, renk: 'var(--g-bant)', r: 3, birim: 'cm', genislik: w, yukseklik: 140, sonEtiket: 'Bugün', etiket: `${gec.length} ölçü, son ${ondalikSabit(gec.at(-1).y)} cm` })));
    kok.onchange = null;
    kok.onclick = (e) => {
      if (e.target.closest('[data-om-geri]')) { kapat(); return; }
      if (e.target.closest('[data-om-gecmis]')) { gecmisDuzenle(r, () => (gecmisi(r.id).length ? sonucCiz() : kapat())); return; }
      if (e.target.closest('[data-om-sonraki]')) {
        if (!gun) { kapat(); bildir(`${r.ad.replace(/ \(.*\)/, '')} kaydedildi`); return; }
        if (sonraki) bolgeBasla(sonraki); else { asama = 'ozet'; ciz(); }
      }
    };
  }

  // ---------------- Ölçü günü özeti ----------------
  function ozetCiz() {
    const s = store.get();
    const p = s.profil;
    const { son } = sonOlcumler();
    // Sıra 0b (H2): hamilelikte ve emzirmede (kayıt modu) bel / boy, yağ oranı ve bel kutlaması yok; ölçüler yazılır
    const kayit = kayitModu(p);
    const bb = son.bel && !kayit ? belBoy(son.bel, p.boy) : null;
    const yd = (son.bel || son.karin) && !kayit ? yagDurumu(p, son) : null;
    const temel = gun.liste.length === TEMEL_BOLGELER.length && gun.liste.every((x) => TEMEL_BOLGELER.includes(x));
    const satirlar = gun.liste.filter((b) => gun.sonuclar[b] != null).map((b) => {
      const g = gecmisi(b), d = g.length > 1 ? g.at(-1).y - g.at(-2).y : null;
      return `<div class="liste-ogesi"><span class="esnek"><b>${esc(TUM_BOLGELER.find((x) => x.id === b).ad)}</b><span>${d == null ? 'İlk ölçü' : 'geçen ölçüne göre'}</span></span>
        ${d != null ? `<span class="degisim ${d < 0 ? 'iyi' : 'ikincil'}">${isaretli(Math.round(d * 10) / 10)}</span>` : ''}<span class="sag-deger">${ondalik(gun.sonuclar[b])}<small>cm</small></span></div>`;
    }).join('');
    const belIlk = gecmisi('bel')[0], belSon = gecmisi('bel').at(-1);
    const belToplam = belIlk && belSon && belIlk.t !== belSon.t ? belSon.y - belIlk.y : 0;
    kok.className = 'om om-ozet';
    kok.innerHTML = `<div class="om-bas"><button type="button" class="ikon-dugme om-geri" data-om-geri aria-label="Kapat">${ikon('kapat')}</button><b>Ölçü günü</b><span></span></div>
      <div class="om-ilerleme" aria-hidden="true">${gun.liste.map(() => '<i class="bitti"></i>').join('')}</div>
      <div class="om-sonuc-govde">
        <div class="om-onay" aria-hidden="true">${ikon('tamam')}</div>
        <h1 class="karsilama om-baslik">Ölçü günü tamam</h1>
        ${belToplam <= -5 && !kayit ? `<p class="om-kutlama">${ikon('kupa', 'k')} Belinden toplam ${ondalik(-belToplam)} cm gitti</p>` : ''}
      </div>
      <div class="liste om-ozet-liste">${satirlar}
        ${bb ? `<div class="liste-ogesi"><span class="esnek"><b>Bel / boy oranı</b><span>0,5'in altı hedef</span></span><span class="sag-deger" data-birimsiz="oran"><span class="${bb.renk}">${iki(bb.v)}</span><small>${bb.ad}</small></span></div>` : ''}
        ${yd ? `<div class="liste-ogesi"><span class="esnek"><b>Yağ oranı</b><span>${yd.navy != null ? `Navy %${ondalik(yd.navy)}` : ''}${yd.navy != null && yd.rfm != null ? ', ' : ''}${yd.rfm != null ? `RFM %${ondalik(yd.rfm)}` : ''}</span></span><span class="sag-deger">%${ondalik(yd.oran)}<small>${yd.yontem === 'ortalama' ? 'ortalama' : 'RFM'}</small></span></div>` : ''}
      </div>
      <div class="om-alt">
        ${temel ? '<button type="button" class="dugme hayalet tam" data-om-ileri-seviye>İleri seviye: kalan 7 bölge</button>' : ''}
        <button type="button" class="dugme tam" data-om-bitir>Bitir</button>
      </div>`;
    kok.onclick = (e) => {
      if (e.target.closest('[data-om-ileri-seviye]')) {
        const kalan = TUM_BOLGELER.filter((x) => !x.giyim && !TEMEL_BOLGELER.includes(x.id)).map((x) => x.id);
        gun.liste = kalan; gun.sonuclar = {};
        bolgeBasla(kalan[0]);
        return;
      }
      if (e.target.closest('[data-om-bitir], [data-om-geri]')) {
        kapat();
        bildir('Ölçü günü tamamlandı');
        setTimeout(() => import('./fotoEkran.js').then((m) => m.olcuGunuFotoOner()), 300);
      }
    };
  }

  bolgeBasla(id);
  return { kapat };
}

// Etiketler medya kutusunun içinde kalır (İnceleme 3/2): nirengi etiketi sağa sığmazsa sola açılır, iki yana da
// sığmazsa geniş yana iki satır olur; kalan taşma (üst, alt, çizgi etiketi, not) kutunun içine itilir.
const ETIKET_PAY = 6;
function etiketYerlestir(medya) {
  if (!medya?.isConnected) return;
  const W = medya.clientWidth, H = medya.clientHeight;
  if (!W || !H) return;
  for (const n of medya.querySelectorAll('.om-nokta')) {
    const sp = n.querySelector(':scope > span');
    if (!sp) continue;
    n.classList.remove('sol', 'sarili');
    sp.style.maxWidth = ''; sp.style.translate = '';
    const k = etiketYonu({ x: n.offsetLeft, W, genislik: sp.offsetWidth, pay: ETIKET_PAY });
    if (k.yon === 'sol') n.classList.add('sol');
    if (k.azami != null) { n.classList.add('sarili'); sp.style.maxWidth = `${k.azami}px`; }
  }
  const mr = medya.getBoundingClientRect();
  const kutu = { sol: mr.left, ust: mr.top, sag: mr.right, alt: mr.bottom };
  for (const el of medya.querySelectorAll('.om-nokta > span, .om-etiket, .om-not')) {
    el.style.translate = '';
    const r = el.getBoundingClientRect();
    const { dx, dy } = kutuIcineIt(kutu, { sol: r.left, ust: r.top, sag: r.right, alt: r.bottom }, ETIKET_PAY);
    if (dx || dy) el.style.translate = `${dx}px ${dy}px`;
  }
}

// Geçmiş: liste ve silme (bölge kartındaki eski "Geçmiş" bölümü)
function gecmisDuzenle(r, sonra) {
  // Kutunun dolusu ölçünün kendisi: en geniş ölçü tam, en dar ölçü alçak durur (fark göze görünsün diye alt sınırdan başlar)
  const oran = (y) => { const l = gecmisi(r.id).map((x) => x.y), a = Math.min(...l), u = Math.max(...l); return u > a ? Math.round(30 + 62 * (y - a) / (u - a)) : 60; };
  const ciz = () => [...gecmisi(r.id)].reverse().map((g) => `<div class="mk-olcu rk" style="${renkStili('olcu')}"><i class="pg-dolu" style="--o:${oran(g.y)}%" aria-hidden="true"></i><b>${ondalik(g.y)}<small> cm</small></b><span>${tarihYaz(g.t)}</span>
    <button type="button" class="ikon-dugme" data-sil="${g.t}" aria-label="${tarihYaz(g.t)} ölçüsünü sil">${ikon('sil', 'k')}</button></div>`).join('') || '<div class="bos-durum">Ölçü kalmadı.</div>';
  const { sayfa, kapat } = sayfaAc({ baslik: `${r.ad}: geçmiş`, sinif: 'as as-olcu', icerik: '<div class="mk-izgara" data-l></div>', onKapat: sonra });
  const l = sayfa.querySelector('[data-l]');
  l.innerHTML = ciz();
  l.addEventListener('click', (e) => {
    const x = e.target.closest('[data-sil]');
    if (!x) return;
    olcuKaydet(x.dataset.sil, r.id, null);
    l.innerHTML = ciz();
    if (!gecmisi(r.id).length) kapat();
  });
}
