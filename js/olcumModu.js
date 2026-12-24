// Ölçüm modu (docs/tasarim/yeni/OLCUM.md): tam ekran, üç aşama: öğren (Bul · Sar · Oku) → ölç (cetvel) → sonuç.
// Bölgeye dokunmak ya da "Ölçü günü başlat" açar. Bölge daha önce ölçüldüyse öğren atlanır ("Nasıl ölçülür?" kalır).
// Görseller: medya/rehber (tools/giyim/rehber.py). Kadına kadın, erkeğe erkek model; her adımın ve hatanın kendi klibi var,
// model yavaşça sağa sola döner. İşaretler ve mezura modelin üstünde çizilidir, HTML kaplaması yoktur.
import { store, anahtar } from './store.js';
import { TUM_BOLGELER } from './content.js';
import { sonOlcumler, belBoy, yagDurumu, yagSinif, kayitModu } from './calc.js';
import { ikon, esc, ondalik, ondalikSabit, iki, isaretli, sayfaAc, bildir, titret, tarihYaz, onayla, takvimAc, tarihEtiket, renkStili } from './ui.js';
import { bolgeCizgi, grafikYerlestir } from './charts.js';
import { cetvel, cetvelBagla } from './cetvel.js';
import { mankenVeri, seviyeBki, karisim } from './manken.js';
import { SAHIP, ADIMLAR, ogrenMetni, rehberYolu } from './olcumIcerik.js';
import { olcuKaydet, ortalama, TEMEL_BOLGELER } from './views/vucut.js';

const azaltilmis = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  return { boyun: 40, bel: 95, karin: 100, kalca: 105, pantolonBel: 96, icBacak: 80 }[id] ?? 40;
}

/**
 * Ölçüm modunu açar. liste verilirse ölçü günü (sıralı; üstte ilerleme, sonda özet).
 */
export function olcumAc(id, { liste = null } = {}) {
  const s0 = store.get();
  const cins = s0.profil.cinsiyet === 'k' ? 'k' : 'e';
  const gun = liste ? { liste: [...liste], sonuclar: {} } : null;
  let r, asama, adim, tarih = anahtar(), degerler, ikinci, ucuncu, hataGoster = false, geriden = false;

  // Tam ekran açıkken alttaki sayfa belge kaydırmasına katılmasın (İnceleme 3/1): html ve body ekran boyuna kilitlenir,
  // kaydırma konumu body içinde korunur, kapanınca pencereye geri verilir.
  // Çift dokunuşla ikinci kez açılmasın: ikincisi kilidi erken kaldırıp sayfayı başa atıyordu (çapraz inceleme)
  const acik = document.querySelector('.sayfa.olcum-modu');
  if (acik) return { kapat: () => acik.querySelector('[data-kapat]')?.click() };
  const html = document.documentElement, y0 = window.scrollY;
  const { sayfa, kapat } = sayfaAc({ baslik: 'Ölçüm', sinif: 'olcum-modu', icerik: '<div class="om" data-om></div>',
    onKapat: () => { html.classList.remove('olcum-acik'); window.scrollTo(0, y0); } });
  html.classList.add('olcum-acik');
  document.body.scrollTop = y0;
  const kok = sayfa.querySelector('[data-om]');

  function bolgeBasla(yeni) {
    r = TUM_BOLGELER.find((x) => x.id === yeni);
    asama = gecmisi(yeni).length ? 'olc' : 'ogren';
    adim = 0; degerler = []; ikinci = false; ucuncu = false; hataGoster = false; geriden = false;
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
    kok.className = `om om-${asama}`;
    kok.closest('.sayfa')?.classList.toggle('or-acik', asama === 'ogren');
    if (asama === 'ogren') ogrenCiz();
    else if (asama === 'olc') olcCiz();
    else if (asama === 'sonuc') sonucCiz();
    else ozetCiz();
    kok.scrollTop = 0;
  }

  // Ölçüler sekmesindeki kutu görseli: ölçülen yer, mezurasıyla (js/views/vucut.js ile aynı dosya)
  const kutuResmi = (b) => `<img src="${rehberYolu(cins, b, 'kart', 'webp')}" alt="" width="360" height="360" decoding="async">`;

  // ---------------- 1. Öğren ----------------
  // Üstte mavi sahne: model yavaşça sağa sola döner. Sahnenin altında Doğru / Yanlış; altta üç adım, tek cümle, tek düğme.
  function ogrenCiz() {
    const m = ogrenMetni(r, cins);
    // Metin alanı bütün bölgelerin en uzun adımına göre yer ayırır: adım ya da bölge değişince sahnenin boyu zıplamaz
    const olcu = TUM_BOLGELER.flatMap((b) => Object.values(ogrenMetni(b, cins)))
      .map(([a, b]) => `<div class="om-metin-ic" aria-hidden="true"><h2 class="om-cumle">${esc(a)}</h2><p>${esc(b)}</p></div>`).join('');
    kok.innerHTML = `<section class="or-sahne">
        ${ust()}
        <figure class="or-klip" data-om-medya></figure>
        <button type="button" class="klip-oynat" data-om-oynat aria-label="Oynat" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5Z" fill="currentColor"/></svg></button>
        <div class="or-hal" role="group" aria-label="Ölçüm örneği">
          <button type="button" data-om-hata="0" aria-pressed="true">${ikon('tamam', 'k')} Doğru</button>
          <button type="button" data-om-hata="1" aria-pressed="false">${ikon('kapat', 'k')} Yanlış</button>
        </div>
      </section>
      <div class="om-adimlar" role="tablist" aria-label="Adımlar">${ADIMLAR.map(([k, ad], i) => `<button type="button" role="tab" class="om-adim" data-om-adim="${i}" aria-selected="${i === adim}"><i>${i + 1}</i>${ad}</button>`).join('')}</div>
      <div class="om-metin"><div class="om-metin-ic" aria-live="polite" data-om-yazi><h2 class="om-cumle" data-om-cumle></h2><p data-om-kucuk></p></div>${olcu}</div>
      <div class="om-alt"><button type="button" class="dugme tam" data-om-ileri></button></div>`;
    const medya = kok.querySelector('[data-om-medya]');
    const oynat = kok.querySelector('[data-om-oynat]');
    const yazi = kok.querySelector('[data-om-yazi]');
    // Katman: yeni klip eskisinin üstünde belirir, geçiş bitince eskisi kalkar (adımlar arasında kararma yok)
    const katman = (k) => {
      const yeni = document.createElement('div');
      yeni.className = 'or-katman';
      const alt = `${esc(r.ad)}: ${esc(m[k][0])}`;
      const y = (uz) => rehberYolu(cins, r.id, k, uz);
      yeni.innerHTML = `<video muted loop playsinline preload="auto" width="560" height="560" poster="${y('webp')}" aria-label="${alt}"><source src="${y('webm')}" type="video/webm"><source src="${y('mp4')}" type="video/mp4"></video>`;
      const onceki = [...medya.children];
      medya.append(yeni);
      const v = yeni.querySelector('video');
      const goster = () => {
        if (yeni.classList.contains('acik')) return;
        yeni.classList.add('acik');
        setTimeout(() => onceki.forEach((x) => x.remove()), azaltilmis() ? 0 : 380);
      };
      if (!onceki.length || !v) requestAnimationFrame(goster);
      else { v.addEventListener('loadeddata', goster, { once: true }); setTimeout(goster, 450); }
      oynat.hidden = true;
      if (!v) return;
      if (azaltilmis()) { oynat.hidden = false; return; }
      v.play()?.catch(() => { oynat.hidden = !yeni.isConnected; });
    };
    const goster = () => {
      const k = hataGoster ? 'hata' : ADIMLAR[adim][0];
      kok.querySelectorAll('[data-om-adim]').forEach((b, i) => { b.setAttribute('aria-selected', String(i === adim)); b.classList.toggle('bitti', i < adim); });
      kok.querySelectorAll('[data-om-hata]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.omHata === '1') === hataGoster)));
      kok.querySelector('.or-sahne').classList.toggle('yanlis', hataGoster);
      kok.querySelector('[data-om-cumle]').textContent = m[k][0];
      kok.querySelector('[data-om-kucuk]').textContent = m[k][1];
      kok.querySelector('[data-om-ileri]').textContent = hataGoster ? 'Doğrusunu göster' : adim < 2 ? `Sonraki: ${ADIMLAR[adim + 1][1]}` : 'Ölçmeye geç';
      if (!azaltilmis()) yazi.animate?.([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
      katman(k);
    };
    goster();
    const git = (i) => { const n = Math.max(0, Math.min(2, i)); if (n === adim && !hataGoster) return; adim = n; hataGoster = false; goster(); };
    kok.onclick = (e) => {
      if (e.target.closest('[data-om-geri]')) { gecmisi(r.id).length && !geriden ? (asama = 'olc', ciz()) : kapat(); return; }
      const a = e.target.closest('[data-om-adim]');
      if (a) { git(+a.dataset.omAdim); return; }
      const h = e.target.closest('[data-om-hata]');
      if (h) { const y = h.dataset.omHata === '1'; if (y !== hataGoster) { hataGoster = y; goster(); } return; }
      if (e.target.closest('[data-om-ileri]')) {
        if (hataGoster) { hataGoster = false; goster(); return; }
        if (adim < 2) git(adim + 1); else { asama = 'olc'; ciz(); }
        return;
      }
      if (e.target.closest('[data-om-oynat]')) { medya.querySelector('.or-katman:last-child video')?.play().then(() => { oynat.hidden = true; }).catch(() => {}); }
    };
    kaydirmaKur({ medya, yazi, durum: () => ({ adim, kapali: hataGoster }), resim: (i) => rehberYolu(cins, r.id, ADIMLAR[i][0], 'webp'), git });
  }

  // ---------------- 2. Ölç ----------------
  async function olcCiz() {
    const gec = gecmisi(r.id);
    const son = gec.at(-1);
    const bas = son ? son.y : await tahmin(r.id);
    const cet = (n, v) => cetvel({ id: `om-cm${n}`, birim: 'cm', min: 10, max: 200, adim: 0.5, deger: v, etiket: `${r.ad}, ${n}. ölçüm (cm)`,
      hayalet: son?.y, hayaletYazi: son ? `geçen sefer ${ondalik(son.y)}` : '' });
    // "Nasıl ölçülür?"den dönünce girilenler durur
    if (!degerler.length) degerler = [bas];
    // 119/olcum: cetvelin altında ±0,5 cm adımlayıcı ve geçen ölçüye göre canlı fark hapı (yazım hatası anında görünür)
    kok.innerHTML = `${ust('geri', true)}
      <div class="or-kucuk">${azaltilmis() ? `<img src="${rehberYolu(cins, r.id, 'oku', 'webp')}" alt="" width="560" height="560">` : `<video muted loop playsinline autoplay preload="auto" width="560" height="560" poster="${rehberYolu(cins, r.id, 'oku', 'webp')}" aria-hidden="true"><source src="${rehberYolu(cins, r.id, 'oku', 'webm')}" type="video/webm"><source src="${rehberYolu(cins, r.id, 'oku', 'mp4')}" type="video/mp4"></video>`}</div>
      <h2 class="om-soru">${SAHIP[r.id] || r.ad} kaç cm?</h2>
      <div class="om-cetvel" data-cet="1">${cet(1, degerler[0])}</div>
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
      el.className = `om-fark md-fark ${r.id === 'icBacak' ? 'notr' : d < 0 ? 'iyi' : d > 0 ? 'artti' : 'notr'}${Math.abs(d) > 8 ? ' uzak' : ''}`;
      el.innerHTML = `<b>${isaretli(d, ondalikSabit)}<span class="birim">cm</span></b><small>geçen seferden</small>`;
    };
    const bagla = (kutu, n) => cetvelBagla(kutu, (_, v) => { degerler[n - 1] = v; ortGoster(); if (n === 1) farkGoster(); });
    bagla(kok.querySelector('[data-cet="1"]'), 1);
    const ek = (n) => {
      const kutu = kok.querySelector(`[data-cet="${n}"]`);
      degerler[n - 1] ??= degerler[0];
      kutu.innerHTML = cet(n, degerler[n - 1]); kutu.hidden = false;
      bagla(kutu, n);
    };
    if (ikinci) ek(2);
    if (ucuncu) ek(3);
    ortGoster();
    kok.onchange = (e) => {
      if (e.target.matches('[data-om-ikinci]')) {
        ikinci = e.target.checked; ucuncu = false; degerler.length = 1;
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
      if (e.target.closest('[data-om-geri]')) { if (gec.length && !gun) kapat(); else { asama = 'ogren'; adim = 2; hataGoster = false; geriden = true; ciz(); } return; }
      if (e.target.closest('[data-om-nasil]')) { asama = 'ogren'; adim = 0; hataGoster = false; geriden = false; ciz(); return; }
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
        // Beden asistanı: ölçü değişince favori markalarda bir alt bedene geçildi mi?
        import('./bedenEkran.js').then((x) => x.gecisKontrol()).catch(() => {});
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
    // İç bacak boyla ilgilidir: zayıflamayla değişmez, "inceliyor" denmez
    const sabit = r.id === 'icBacak';
    const baslik = d == null ? 'İlk ölçün kaydedildi' : sabit ? `${sahip} kaydedildi`
      : d <= -0.1 ? (oncekiD != null && oncekiD < 0 ? `${sahip} incelmeye devam ediyor` : `${sahip} inceliyor`)
        : d < 0.1 ? 'Değişmedi; bu da normal'
          : `Bu kez ${isaretli(d)} cm; tek ölçüm su ve yemekten oynayabilir`;
    const sonraki = gun ? gun.liste[sira() + 1] : null;
    const sonrakiAd = sonraki ? TUM_BOLGELER.find((x) => x.id === sonraki).ad.replace(/ \(.*\)/, '') : '';
    kok.innerHTML = `${ust('kapat')}
      <div class="om-sonuc-govde">
        <div class="or-onay" aria-hidden="true"><span class="ok-resim">${kutuResmi(r.id)}</span><i>${ikon('tamam')}</i></div>
        <h1 class="karsilama om-baslik">${esc(baslik)}</h1>
        <div class="om-degisim ${d != null && d <= -0.1 && !sabit ? 'iyi' : ''}">${d == null || sabit ? ondalikSabit(son.y) : isaretli(d, ondalikSabit)}<span class="birim">cm</span></div>
        <p class="om-alt-satir">${sabit ? 'Pantolon boyunu (L) bu ölçü belirler. Zayıflayınca değişmez, bir kez yeter.' : d == null ? `${tarihYaz(son.t)}. Bir sonraki ölçü 2 hafta sonra.` : `geçen ölçüne göre${ilk && ilk.t !== son.t && gec.length > 2 ? `, başlangıçtan ${isaretli(Math.round((son.y - ilk.y) * 10) / 10)} cm` : ''}`}</p>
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
      const fark = d == null ? 0 : Math.round(d * 10) / 10;
      return `<div class="olcu-kutu"><span class="ok-resim" aria-hidden="true">${kutuResmi(b)}</span><b class="ok-ad">${esc(TUM_BOLGELER.find((x) => x.id === b).ad.replace(/ \(.*\)/, ''))}</b>
        <span class="ok-deger"><b>${ondalik(gun.sonuclar[b])}<small>cm</small></b>${fark ? `<span class="os-fark ${fark < 0 ? 'iyi' : 'artti'}">${isaretli(fark)}<small>cm</small></span>` : ''}</span>
        <span class="ok-gun">${d == null ? 'İlk ölçü' : fark ? 'geçen ölçüne göre' : 'Geçen ölçünle aynı'}</span></div>`;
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
      <div class="olcu-kutular">${satirlar}</div>
      ${bb || yd ? `<div class="vk-kutular om-ozet-kutular">
        ${bb ? `<div class="vk-kutu oran"><span class="vk-baslik">Bel / boy oranı</span><b class="vk-deger" data-birimsiz="oran">${iki(bb.v)}</b><span class="vk-alt">Hedef 0,5 altı</span></div>` : ''}
        ${yd ? `<div class="vk-kutu yag"><span class="vk-baslik">Vücut yağı</span><b class="vk-deger">%${ondalik(yd.oran)}</b><span class="vk-alt">${yd.ayrisma ? 'İki hesap ayrıştı, ölçünü kontrol et' : yagSinif(p, yd.oran)}</span></div>` : ''}
      </div>` : ''}
      <div class="om-alt">
        ${temel ? '<button type="button" class="dugme ikincil-d tam" data-om-ileri-seviye>Kalan 7 ölçüyü de al</button>' : ''}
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

// Bul, Sar ve Oku hikâye gibi geçer: görselin sağına dokununca ileri, soluna dokununca geri. Kaydırınca da sahne parmağı izler, komşu adım yanından gelir; dörtte birini geçince ya da hızlı
// bırakınca oturur, yoksa geri döner. Uçta esner. Yanlış örnek açıkken kapalıdır (tek kart). Ekranın iki kenarı (24 px)
// Android'in geri hareketine kalır.
const KENAR = 24;
function kaydirmaKur({ medya, yazi, durum, resim, git }) {
  let k = null;
  const koy = (dx) => { k.simdi.style.transform = `translateX(${dx}px)`; if (k.yan) k.yan.style.transform = `translateX(${dx + k.yon * k.en}px)`; };
  medya.addEventListener('pointerdown', (e) => {
    if (k || durum().kapali || !e.isPrimary || e.button || e.clientX < KENAR || e.clientX > window.innerWidth - KENAR) return;
    const simdi = medya.querySelector('.or-katman:last-child');
    if (simdi) k = { x0: e.clientX, y0: e.clientY, t0: e.timeStamp, dx: 0, simdi, en: medya.clientWidth, basladi: false, yan: null, yon: 0 };
  });
  medya.addEventListener('pointermove', (e) => {
    if (!k || k.oturuyor) return;
    const dx = e.clientX - k.x0;
    if (!k.basladi) {
      if (Math.abs(e.clientY - k.y0) > 12 && Math.abs(e.clientY - k.y0) > Math.abs(dx)) { k = null; return; }
      if (Math.abs(dx) < 8) return;
      k.basladi = true; medya.setPointerCapture?.(e.pointerId); medya.classList.add('suruklenir');
      k.simdi.classList.add('acik');
      [...medya.children].forEach((c) => { if (c !== k.simdi) c.remove(); });
    }
    const yon = dx < 0 ? 1 : -1, hedef = durum().adim + yon, var_ = hedef >= 0 && hedef <= 2;
    if (yon !== k.yon) {
      k.yan?.remove(); k.yan = null; k.yon = yon;
      if (var_) { k.yan = document.createElement('div'); k.yan.className = 'or-katman acik'; k.yan.innerHTML = `<img src="${resim(hedef)}" alt="" width="560" height="560">`; medya.prepend(k.yan); }
    }
    k.dx = var_ ? dx : dx * 0.22;
    koy(k.dx);
    yazi.style.opacity = String(Math.max(0.25, 1 - Math.abs(k.dx) / k.en));
  });
  const birak = (e) => {
    if (!k || k.oturuyor) return;
    if (!k.basladi) { // Dokunuş, hikâye gibi: sağ yarı ileri, sol yarı geri; ilk ve son adımda kalır (ölçmeye düğmeyle geçilir)
      const { x0, t0 } = k, r = medya.getBoundingClientRect(), hedef = durum().adim + (x0 > r.left + r.width / 2 ? 1 : -1);
      k = null;
      if (e.type === 'pointerup' && e.timeStamp - t0 < 500 && Math.abs(e.clientX - x0) < 8 && hedef >= 0 && hedef <= 2) git(hedef);
      return;
    }
    const hiz = Math.abs(k.dx) / Math.max(1, e.timeStamp - k.t0), gec = !!k.yan && e.type === 'pointerup' && (Math.abs(k.dx) > k.en * 0.25 || (hiz > 0.45 && Math.abs(k.dx) > 24));
    const hedef = durum().adim + k.yon, { simdi, yan } = k;
    k.oturuyor = true;
    medya.classList.add('oturur');
    koy(gec ? -k.yon * k.en : 0);
    yazi.style.opacity = '';
    setTimeout(() => {
      k = null;
      medya.classList.remove('oturur', 'suruklenir');
      if (gec && simdi.isConnected) { yan.style.transform = ''; simdi.remove(); git(hedef); } else { simdi.style.transform = ''; yan?.remove(); }
    }, azaltilmis() ? 0 : 260);
  };
  medya.addEventListener('pointerup', birak);
  medya.addEventListener('pointercancel', birak);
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
