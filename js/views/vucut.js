// Vücut: ölçülere göre şekil alan manken, bölgeye dokununca "nasıl ölçülür" kartı, geçmiş ve türetilmiş göstergeler.
import { store, anahtar } from '../store.js';
import { BOLGELER, GIYIM_BOLGELERI, TUM_BOLGELER, OLCUM_GENEL, KAYIT } from '../content.js';
import { sonOlcumler, vucutYagi, yagSinif, belBoy, belKalca, yagDurumu, kayitModu, sonrakiOlcuGunu, OLCU_ARALIK } from '../calc.js';
import { ikon, esc, ondalik, sayi, iki, isaretli, okuSayi, sayfaAc, bildir, titret, tarihYaz, mezura, onayla, tarihAlani, ondalikSabit } from '../ui.js';
import { bolgeCizgi, miniBolge, grafikYerlestir } from '../charts.js';
import { soru, turKontrol } from '../tur.js';
import { ortak } from '../ortak.js';
import { saglikKarti, saglikAc } from '../saglikEkran.js';
import { fotoKarti, fotoKartiDoldur, fotoTiklama, olcuGunuFotoOner } from '../fotoEkran.js';
import { antrenmanHaftasi, antrenmanBaslangici, haftaninAntrenmani, haftaPlani } from '../antrenman.js';
import { mankenKur, mankenVeri, yakinYol } from '../manken.js';

// K8 metin diyeti: Ölçülerim listesi kapalı ayrıntı kartı (manken "Tümü" ile aynı değerler); açılınca oturum boyunca açık
let olculerAcik = false;

// Bir bölgenin tüm geçmişi.
function bolgeGecmis(id) {
  return store.get().olcum.filter((o) => o[id] != null).map((o) => ({ t: o.t, y: o[id] }));
}

export function olcuKaydet(t, id, v) {
  store.guncelle((s) => {
    let kayit = s.olcum.find((o) => o.t === t);
    if (!kayit) { kayit = { t }; s.olcum.push(kayit); s.olcum.sort((a, b) => a.t.localeCompare(b.t)); }
    if (v == null) delete kayit[id];
    else kayit[id] = v;
    s.olcum = s.olcum.filter((o) => Object.keys(o).length > 1);
  });
}

// Bölge kartı: doğru/yanlış yakın çekim, 3 adım, sık yapılan hata, neden önemli; iki kez ölç, ortalama otomatik.
// sirali=true ise kaydedince sıradaki bölgeye geçer (ölçü günü).
export const TEMEL_BOLGELER = ['boyun', 'bel', 'karin', 'kalca'];
export const YANLIS_METIN = {
  egik: 'Şerit eğik: önde ve arkada aynı yükseklikte değil.',
  cok_asagida: 'Şerit olması gereken yerin altında.',
  cok_yukarida: 'Şerit olması gereken yerin üstünde.',
  karin_icerde: 'Karın içe çekilmiş, nefes tutulmuş: ölçü olduğundan küçük çıkar. Normal nefes ver, nefesi verdikten sonra ölç.',
};
export function ortalama(degerler) {
  const l = degerler.filter((v) => v >= 10 && v <= 250);
  return l.length ? Math.round((l.reduce((a, b) => a + b, 0) / l.length) * 10) / 10 : null;
}
// Giyim ölçüleri (pantolon beli, iç bacak) için fotoğraf yerine çizim.
const GIYIM_SEKIL = {
  'pantolon-bel': `<svg viewBox="0 0 240 170" class="giyim-sekil" role="img" aria-label="Bel göbek hizasında, pantolon beli daha aşağıda, kalça kemikleri hizasında">
    <path d="M78 8 C70 40 62 62 66 92 C70 120 72 140 74 166 L166 166 C168 140 170 120 174 92 C178 62 170 40 162 8 Z" class="s-govde"/>
    <path d="M66 92 C90 104 150 104 174 92" class="s-karin"/>
    <line x1="52" y1="64" x2="188" y2="64" class="s-kesik"/><text x="194" y="68" class="s-yazi">bel</text>
    <path d="M58 116 C100 126 140 126 182 116" class="s-serit"/><text x="120" y="142" text-anchor="middle" class="s-yazi vurgu">pantolon beli</text>
    <circle cx="120" cy="78" r="2.5" class="s-nokta"/><text x="8" y="82" class="s-yazi">göbek</text>
  </svg>`,
  'ic-bacak': `<svg viewBox="0 0 240 170" class="giyim-sekil" role="img" aria-label="Bacak arasından yere kadar dik ölçüm">
    <path d="M84 6 L156 6 L160 56 L150 166 L128 166 L121 64 L119 64 L112 166 L90 166 L80 56 Z" class="s-govde"/>
    <rect x="104" y="52" width="32" height="8" rx="2" class="s-kitap"/>
    <line x1="120" y1="64" x2="120" y2="166" class="s-serit"/>
    <path d="M114 72 L120 64 L126 72 M114 158 L120 166 L126 158" class="s-serit"/>
    <line x1="40" y1="166" x2="200" y2="166" class="s-zemin"/>
    <text x="132" y="118" class="s-yazi vurgu">iç bacak</text><text x="144" y="58" class="s-yazi">kitap</text>
  </svg>`,
};

// Bölgeye dokununca (R6, OLCUM.md): tam ekran ölçüm modu (öğren → ölç → sonuç). Giyim ölçüleri eski kartta kalır.
export function bolgeAc(id, { sirali = false, liste = null } = {}) {
  const r = TUM_BOLGELER.find((x) => x.id === id);
  if (r && !r.giyim) return import('../olcumModu.js').then((m) => m.olcumAc(id, { liste: sirali ? (liste || BOLGELER.map((x) => x.id)) : null }));
  return giyimKartiAc(id, { sirali, liste });
}

function giyimKartiAc(id, { sirali = false, liste = null } = {}) {
  const dizi = liste ? TUM_BOLGELER.filter((x) => liste.includes(x.id)) : BOLGELER;
  const r = TUM_BOLGELER.find((x) => x.id === id);
  const s = store.get();
  const p = s.profil;
  const cins = p.cinsiyet === 'k' ? 'k' : 'e';
  const gecmis = bolgeGecmis(id);
  const sonDeger = gecmis[gecmis.length - 1];
  const ilk = gecmis[0];
  const bugun = anahtar();
  const sira = dizi.findIndex((x) => x.id === id);
  const alan = (n, gizli = false) => `<div class="alan"${gizli ? ' data-ucuncu hidden' : ''}><label>${n + 1}. ölçüm</label><div class="girdi-birim"><input class="girdi" inputmode="decimal" enterkeyhint="${n ? 'done' : 'next'}" data-cm="${n}" placeholder="${sonDeger ? ondalik(sonDeger.y) : 'ör. 100'}"><span>cm</span></div></div>`;

  const { sayfa, kapat } = sayfaAc({
    baslik: sirali ? `${r.ad}, ${sira + 1}/${dizi.length}` : r.ad,
    sinif: 'bolge-sayfa',
    icerik: `${r.giyim ? `<figure class="yakin giyim-yakin">${GIYIM_SEKIL[r.sekil]}</figure>` : `
      <figure class="yakin" data-yakin>
        <img src="${yakinYol(cins, id, 'dogru')}" alt="${esc(r.ad)} ölçümünün doğru hâli: mezura ${esc(r.adimlar[1] || r.adimlar[0]).toLocaleLowerCase('tr')}" width="720" height="540" decoding="async">
        <span class="yakin-rozet dogru">${ikon('tamam', 'k')} Doğru</span>
        <div class="yakin-isaretler" data-isaretler></div>
      </figure>
      <div class="yakin-yanlis">
        <img src="${yakinYol(cins, id, 'yanlis')}" alt="Yanlış ölçüm örneği" width="720" height="540" decoding="async">
        <div><span class="yakin-rozet yanlis">${ikon('kapat', 'k')} Yanlış</span><p class="kucuk" data-yanlis-metin></p></div>
      </div>
      <div data-yanlis2></div>`}
      <button class="dugme ikincil-d tam" data-bolge-hikaye="${id}">${ikon('kitap', 'k')} Nasıl ölçülür? Kaydırmalı kartlar</button>
      <p class="ikincil kucuk">${esc(r.adimlar[1] || r.adimlar[0])}</p>
      ${r.cift ? '<p class="ikincil kucuk">Sağ ve sol farklı olabilir; her seferinde aynı tarafı (tercihen sağ) ölç.</p>' : ''}
      <div class="kart duz olcu-giris">
        <p class="kucuk"><b>İki kez ölç</b>, ortalamayı Kiloa alır.</p>
        <div class="iki-olcum">${alan(0)}${alan(1)}${alan(2, true)}</div>
        <p class="kucuk ortalama" data-ortalama aria-live="polite"></p>
        <div class="alan"><label>Tarih</label>${tarihAlani({ deger: bugun, max: bugun })}</div>
      </div>
      ${sonDeger ? `<p class="ikincil kucuk">Son ölçü ${ondalik(sonDeger.y)} cm (${tarihYaz(sonDeger.t, true)})${ilk && ilk.t !== sonDeger.t ? `, başlangıçtan beri ${isaretli(sonDeger.y - ilk.y)} cm` : ''}</p>` : ''}
      <div class="satir yapiskan-alt" style="gap:var(--b-3)">
        ${sirali && sira > 0 ? '<button class="dugme hayalet" data-onceki>Önceki</button>' : ''}
        ${sirali ? '<button class="dugme hayalet" data-atla>Atla</button>' : ''}
        <button class="dugme esnek" data-kaydet>${sirali && sira < dizi.length - 1 ? 'Kaydet ve devam' : 'Kaydet'}</button>
      </div>
      ${gecmis.length >= 2 ? `<div class="grafik-kutu" data-grafik></div>` : ''}
      ${gecmis.length ? `<div><p class="bolum-baslik">Geçmiş</p><div class="liste">${[...gecmis].reverse().map((g, i, a) => `
        <div class="liste-ogesi"><span class="esnek"><b>${ondalik(g.y)} cm</b><span>${tarihYaz(g.t)}</span></span>
          ${a[i + 1] ? `<span class="rozet ${g.y < a[i + 1].y ? '' : 'notr'}">${isaretli(g.y - a[i + 1].y)}</span>` : ''}
          <button class="ikon-dugme" data-sil="${g.t}" aria-label="Sil">${ikon('sil', 'k')}</button></div>`).join('')}</div></div>` : ''}
    `,
  });

  // Anatomik işaret etiketleri ve yanlış örneğin açıklaması (manken.json)
  if (!r.giyim) mankenVeri().then((v) => {
    const y = v.yakin?.[cins]?.[id];
    if (!y || !sayfa.isConnected) return;
    const isr = sayfa.querySelector('[data-isaretler]');
    if (isr) isr.innerHTML = y.dogru.isaret.map(([ad, x, yy]) =>
      `<span class="yakin-isaret" style="left:${(x * 100).toFixed(1)}%;top:${(yy * 100).toFixed(1)}%"><i></i>${esc(ad)}</span>`).join('');
    sayfa.querySelector('[data-yanlis-metin]').textContent = YANLIS_METIN[y.yanlis.tur] || '';
    // İkinci yanlış örnek (bel: içe çekilmiş karın) + "nefesini tutma" etiketi
    const y2 = y.yanlis2, yer = sayfa.querySelector('[data-yanlis2]');
    if (y2 && yer) {
      yer.outerHTML = `<div class="yakin-yanlis">
        <img src="${yakinYol(cins, id, 'yanlis2')}" alt="Yanlış ölçüm örneği: ${esc(YANLIS_METIN[y2.tur] || '')}" width="720" height="540" decoding="async">
        <div><span class="yakin-rozet yanlis">${ikon('kapat', 'k')} Yanlış</span>${y2.tur === 'karin_icerde' ? ` <span class="yakin-rozet nefes">${ikon('nefes', 'k')} Nefesini tutma</span>` : ''}<p class="kucuk">${esc(YANLIS_METIN[y2.tur] || '')}</p></div>
      </div>`;
      const img = sayfa.querySelector(`img[src$="-yanlis2.webp"]`);
      img?.addEventListener('error', () => img.closest('.yakin-yanlis')?.setAttribute('hidden', ''));
    }
  }).catch(() => {});
  for (const img of sayfa.querySelectorAll('.yakin img, .yakin-yanlis img')) img.addEventListener('error', () => img.closest('figure, .yakin-yanlis')?.setAttribute('hidden', ''));

  // Bölge anlatımı: 3B mankenin yakın çekimleriyle hikâye (son kartta düğme yok; zaten ölçü kartındasın)
  sayfa.querySelector('[data-bolge-hikaye]')?.addEventListener('click', () => import('../hikaye.js').then((m) => m.hikayeAcId('olcu-' + id, { eylemsiz: true }))); // bolgeHikayeBagla
  const grafik = sayfa.querySelector('[data-grafik]');
  if (grafik) requestAnimationFrame(() => grafikYerlestir(grafik, (w) => bolgeCizgi({ noktalar: gecmis, renk: 'var(--g-bant)', r: 3, birim: 'cm', genislik: w, yukseklik: 160, etiket: `${gecmis.length} ölçü`, bos: 'İkinci ölçüden sonra değişim çizgisi burada belirecek.' })));
  const girdiler = [...sayfa.querySelectorAll('[data-cm]')];
  const ucuncu = sayfa.querySelector('[data-ucuncu]');
  const ortEl = sayfa.querySelector('[data-ortalama]');
  const degerler = () => girdiler.filter((g) => !g.closest('[hidden]')).map((g) => okuSayi(g.value)).filter((v) => !Number.isNaN(v));
  const guncelle = () => {
    const l = degerler();
    const fark = l.length >= 2 ? Math.abs(l[0] - l[1]) : 0;
    if (fark > 1 && ucuncu.hidden) ucuncu.hidden = false;
    const o = ortalama(l);
    ortEl.innerHTML = o == null ? '' : fark > 1 && l.length < 3
      ? `<span class="uyari">İki ölçüm arasında ${ondalik(fark)} cm fark var; mezurayı yeniden yerleştirip üçüncü kez ölç.</span>`
      : `Kaydedilecek: <b>${ondalik(o)} cm</b>${l.length > 1 ? ` (${l.length} ölçümün ortalaması)` : ''}`;
  };
  sayfa.addEventListener('input', (e) => { if (e.target.matches('[data-cm]')) guncelle(); });
  if (window.innerWidth >= 900 || sirali) setTimeout(() => girdiler[0].focus({ preventScroll: true }), 320);

  const sonraki = (yon) => {
    kapat();
    const n = sira + yon;
    if (n >= 0 && n < dizi.length) setTimeout(() => bolgeAc(dizi[n].id, { sirali: true, liste }), 260);
    else if (n > 0) setTimeout(() => olcuGunuBitti(liste), 300);
  };

  sayfa.addEventListener('click', async (e) => {
    const sil = e.target.closest('[data-sil]');
    if (sil) { olcuKaydet(sil.dataset.sil, id, null); kapat(); setTimeout(() => bolgeAc(id), 260); return; }
    if (e.target.closest('[data-atla]')) { sonraki(1); return; }
    if (e.target.closest('[data-onceki]')) { sonraki(-1); return; }
    if (e.target.closest('[data-kaydet]')) {
      const l = degerler();
      if (!l.length && sirali) { sonraki(1); return; }
      const v = ortalama(l);
      if (v == null) { bildir('Santimetre olarak gir (ör. 112,5)'); return; }
      if (sonDeger && Math.abs(v - sonDeger.y) > sonDeger.y * 0.15 && !await onayla(`${ondalik(v)} cm, son ölçünden (${ondalik(sonDeger.y)} cm) oldukça farklı. Kaydedilsin mi?`)) return;
      olcuKaydet(sayfa.querySelector('[data-t]').value || bugun, id, v);
      titret(15);
      // Beden asistanı: ölçü değişince favori markalarda bir alt bedene geçildi mi?
      import('../bedenEkran.js').then((m) => m.gecisKontrol()).catch(() => {});
      if (sirali) sonraki(1);
      else { bildir(`${r.ad}: ${ondalik(v)} cm kaydedildi`); kapat(); }
    }
  });
  sayfa.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !e.target.matches('[data-cm]')) return;
    const i = girdiler.indexOf(e.target);
    const sonrakiGirdi = girdiler.slice(i + 1).find((g) => !g.closest('[hidden]'));
    if (sonrakiGirdi && !sonrakiGirdi.value) sonrakiGirdi.focus(); else sayfa.querySelector('[data-kaydet]').click();
  });
}

// Ölçü günü: 4 temel bölge; bitince isteğe bağlı ileri seviye (kalan 7 bölge) ve fotoğraf önerisi.
function olcuGunuBitti(liste) {
  const temel = liste && liste.length === TEMEL_BOLGELER.length && liste.every((x) => TEMEL_BOLGELER.includes(x));
  if (!temel) { bildir('Ölçü günü tamamlandı'); setTimeout(() => olcuGunuFotoOner(), 300); return; }
  const kalan = BOLGELER.filter((x) => !TEMEL_BOLGELER.includes(x.id)).map((x) => x.id);
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Temel ölçüler tamam',
    icerik: `<p>Boyun, bel, karın ve kalça kaydedildi. Bunlar vücut yağı ve sağlık riski için yeterli.</p>
      <button class="dugme tam" data-ileri>İleri seviye: kalan ${kalan.length} bölge</button>
      <button class="dugme hayalet tam" data-bitir>Bitir</button>`,
  });
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-ileri]')) { kapat(); setTimeout(() => bolgeAc(kalan[0], { sirali: true, liste: kalan }), 260); }
    if (e.target.closest('[data-bitir]')) { kapat(); bildir('Ölçü günü tamamlandı'); setTimeout(() => olcuGunuFotoOner(), 300); }
  });
}


export function render(kok) {
  const s = store.get();
  const p = s.profil;
  const { son, ilk, tarih } = sonOlcumler();
  const kayitSay = s.olcum.length;
  const ilkKayit = s.olcum[0];
  const yag = vucutYagi(p, son);
  const bb = son.bel ? belBoy(son.bel, p.boy) : null;
  const bk = son.bel && son.kalca ? belKalca(p, son.bel, son.kalca) : null;
  const doluSay = BOLGELER.filter((r) => son[r.id]).length;

  // Son ölçü günü 14 günden eskiyse ya da bugün ölçü günüyse "Ölçü günü başlat" vurgulu (OLCUM.md).
  // Sıra 9 / P1-2: "sıradaki ölçü günü" rutin görev ve bildirimle aynı günden (calc.js sonrakiOlcuGunu, tek kaynak)
  const sonOlcuGunu = s.olcum.filter((o) => TEMEL_BOLGELER.some((b) => o[b] != null)).at(-1)?.t;
  const gunFark = sonOlcuGunu ? Math.round((new Date(anahtar()) - new Date(sonOlcuGunu)) / 864e5) : null;
  const sonraki = sonrakiOlcuGunu(anahtar(), s);
  const kalanGun = sonraki ? Math.round((new Date(sonraki) - new Date(anahtar())) / 864e5) : null;
  const vakit = gunFark == null || gunFark >= OLCU_ARALIK || kalanGun === 0;
  const mankenKart = `
    <section class="kart manken-kart">
      <div class="m3" data-manken3d><div class="m3-sahne m3-bekle" aria-label="Manken yükleniyor"></div></div>
      <button class="dugme tam olcu-gunu-d${vakit ? ' vurgulu' : ''}" data-sihirbaz>${ikon('mezura', 'k')} Ölçü günü başlat</button>
      <p class="olcu-gunu-not">${gunFark == null ? '4 temel ölçü, yaklaşık 5 dakika' : kalanGun === 0 ? 'Bugün ölçü günü; yaklaşık 5 dakika' : vakit ? `Son ölçü günün ${gunFark} gün önceydi; zamanı geldi` : kalanGun ? `Sıradaki ölçü günü ${kalanGun} gün sonra` : ''}</p>
    </section>`;

  // Ölçülerim: bölge adı, son tarih, değer + birim, değişim, küçük çizgi; boşsa "Ölç"
  const olcuSatir = (r) => {
    const v = son[r.id];
    const g = bolgeGecmis(r.id);
    const fark = v != null && ilk[r.id] != null ? Math.round((v - ilk[r.id]) * 10) / 10 : 0;
    return `<button class="liste-ogesi olcu-satir${v == null ? ' bos' : ''}" data-bolge="${r.id}">
      <span class="esnek"><b>${r.ad}</b><span>${v != null ? tarihYaz(tarih[r.id], true) : 'Ölçülmedi'}</span></span>
      ${g.length >= 2 ? miniBolge(g.map((x) => x.y), { renk: 'var(--g-bant)', genislik: 56, yukseklik: 22 }) : ''}
      ${v != null ? `<span class="olcu-deger"><b>${ondalik(v)}<small>cm</small></b>${fark ? `<span class="degisim ${fark < 0 ? 'iyi' : 'ikincil'}">${isaretli(fark)}</span>` : ''}</span>` : '<span class="olc-cip">Ölç</span>'}
    </button>`;
  };
  const sonTarih = Object.values(tarih).sort().at(-1);
  const liste = `
    <details class="kart olculer-kart ayrinti-kart" data-olculer${olculerAcik ? ' open' : ''}>
      <summary class="kart-bas">${ikon('mezura')}<h2>Ölçülerim</h2><span class="sag ikincil kucuk">${doluSay}/${BOLGELER.length} ölçü${sonTarih ? ` · ${tarihYaz(sonTarih, true)}` : ''}</span>${ikon('sag', 'k ayrinti-ok')}</summary>
      <div class="liste">${BOLGELER.map(olcuSatir).join('')}</div>
      <p class="bolum-baslik" style="margin-top:var(--b-4)">Giyim için <span class="ikincil">(isteğe bağlı)</span></p>
      <div class="liste">${GIYIM_BOLGELERI.map(olcuSatir).join('')}</div>
    </details>`;

  // Prompt M: enerji hesabının kullandığı yağ oranı (Navy + RFM ortalaması; 6 puandan fazla ayrışırsa RFM).
  // Denetim 8 / C24: ekranda tek yağ oranı, hesaptaki sayı; Navy ve RFM ayrıntısı (?) içinde (yagAyrintisiAc).
  const yd = (son.bel || son.karin) ? yagDurumu(p, son) : null;
  const yagTek = yd ? yd.oran : yag;
  const yagKutle = yagTek != null ? (p.kilo * yagTek) / 100 : null;
  // Veri yokken "—" yerine eksik ölçüye bağlantı (C26)
  const olcBag = (id, metin) => `<button type="button" class="metin-dugme olc-bag" data-bolge="${id}">${metin}</button>`;
  // Sıra 0b (H2, güvenlik): hamilelikte ve emzirmede (kayıt modu) vücut kompozisyonu (yağ oranı), bel / boy ve
  // bel / kalça hedefleri gösterilmez; yerine tek satır. Ölçü girişi (Ölçülerim, manken) açık kalır.
  const gosterge = kayitModu(p) ? OLCUT_KAYIT : `
    <section class="kart" data-tur="kompozisyon">
      <div class="kart-bas">${ikon('kalp')}<h2>Vücut kompozisyonu ${yd?.rfm != null ? '<button type="button" class="soru" data-yag-ayrinti aria-label="Yağ oranı nasıl hesaplandı?">?</button>' : soru('vucutyagi')}</h2></div>
      ${yagTek != null ? `
        <div class="satir arasi" data-yag-durumu><div><span class="buyuk-sayi">%${ondalik(yagTek)}</span><span class="birim">vücut yağı</span></div><span class="rozet ${yagSinif(p, yagTek) === 'Yüksek' ? 'uyari' : ''}">${yagSinif(p, yagTek)}</span></div>
        ${yd?.ayrisma ? '<p class="ikincil kucuk">İki yöntem ayrıştı; ölçünü kontrol et.</p>' : ''}
        <div class="istatistik" style="margin-top:var(--b-4)">
          <div><div class="etiket">Yağ kütlesi</div><div class="deger">${ondalikSabit(yagKutle)} kg</div></div>
          <div><div class="etiket">Yağsız kütle</div><div class="deger">${ondalikSabit(p.kilo - yagKutle)} kg</div></div>
        </div>`
      : `<p class="ikincil">Görmek için <b>boyun</b> ve <b>${p.cinsiyet === 'k' ? 'bel ile kalça' : 'karın'}</b> ölçülerini gir.</p>`}
      <div class="liste" style="margin-top:var(--b-2)">
        <div class="liste-ogesi"><span class="esnek"><b>Bel / boy oranı ${soru('belboy')}</b><span>0,5'in altı hedef</span></span>
          ${bb ? `<span class="sag-deger" data-birimsiz="oran"><span class="${bb.renk}">${iki(bb.v)}</span><small>${bb.ad}</small></span>` : olcBag('bel', 'Belini ölç')}</div>
        <div class="liste-ogesi"><span class="esnek"><b>Bel / kalça oranı</b><span>${p.cinsiyet === 'k' ? '0,85' : '0,90'} altı hedef</span></span>
          ${bk ? `<span class="sag-deger" data-birimsiz="oran"><span class="${bk.renk}">${iki(bk.v)}</span><small>${bk.ad}</small></span>` : !son.kalca ? olcBag('kalca', 'Kalçanı ölç') : '<span class="sag-deger bos"><small>bel de gerekli</small></span>'}</div>
        ${son.bel ? `<div class="liste-ogesi"><span class="esnek"><b>Bel hedefi</b><span>Boyunun yarısı</span></span><span class="sag-deger" data-bel-hedefi>${sayi(p.boy / 2)}<span class="birim">cm</span><small>${son.bel > p.boy / 2 ? ondalik(son.bel - p.boy / 2) + ' cm kaldı' : 'ulaştın'}</small></span></div>` : ''}
      </div>
    </section>`;


  const ozetBas = kayitSay >= 2 && ilkKayit ? (() => {
    const toplam = BOLGELER.reduce((a, r) => a + (son[r.id] != null && ilk[r.id] != null && ['bel', 'karin', 'kalca', 'gogus', 'uyluk', 'kol', 'boyun'].includes(r.id) ? ilk[r.id] - son[r.id] : 0), 0);
    return toplam > 0 ? `<div style="margin:0 2px var(--b-3)"><span class="rozet">${ikon('mezura', 'k')} İlk ölçünden beri ${ondalik(toplam)} cm inceldin</span></div>` : '';
  })() : '';

  kok.innerHTML = `${ozetBas}
    <div class="manken-alan">
      <div class="yigin" style="gap:var(--b-3)">${mankenKart}</div>
      <div class="yigin" style="gap:var(--b-3)">${liste}${gosterge}${bedenKartiYer()}${saglikKarti()}${kuvvetKarti()}${fotoKarti()}</div>
    </div>`;

  kok.querySelector('[data-olculer]')?.addEventListener('toggle', (e) => { olculerAcik = e.target.open; });
  fotoKartiDoldur(kok);
  // Bedenim kartı tablolarla birlikte tembel yüklenir (Vücut açılışını yavaşlatmasın)
  import('../bedenEkran.js').then((m) => m.bedenKartiDoldur(kok)).catch(() => {});
  mankenKur(kok.querySelector('[data-manken3d]'), {
    s, bugun: anahtar(), adlar: Object.fromEntries(BOLGELER.map((x) => [x.id, x.ad.replace(/ \(.*\)/, '')])),
    onBolge: (id) => bolgeAc(id),
  });
  kok.onclick = (e) => {
    if (fotoTiklama(e)) return;
    if (e.target.closest('[data-yag-ayrinti]')) { yagAyrintisiAc(); return; }
    if (e.target.closest('[data-beden-ac]')) { import('../bedenEkran.js').then((m) => m.bedenAsistaniAc()); return; }
    if (e.target.closest('[data-magaza]')) { import('../bedenEkran.js').then((m) => m.magazaAc()); return; }
    const b = e.target.closest('[data-bolge]');
    if (b) { bolgeAc(b.dataset.bolge); return; }
    if (e.target.closest('[data-sihirbaz]')) { bolgeAc(TEMEL_BOLGELER[0], { sirali: true, liste: TEMEL_BOLGELER }); return; }
    const ap = e.target.closest('[data-apne]');
    if (ap) { store.guncelle((x) => { if (ap.dataset.apne === 'kapat') x.profil.apneKapandi = true; else x.profil.apne = ap.dataset.apne; }); return; }
    const sa = e.target.closest('[data-saglik-ac]');
    if (sa) { saglikAc(sa.dataset.saglikAc); return; }
    if (e.target.closest('[data-kuvvet-basla]')) { import('../antrenmanEkran.js').then((m) => m.antrenmanAc()); return; }
    if (e.target.closest('[data-kuvvet-hareketler]')) { import('../antrenmanEkran.js').then((m) => m.hareketKartlariAc(antrenmanHaftasi() || 1)); return; }
  };
  turKontrol('vucut');
  const sp = ortak.parametre('saglik');
  if (sp) setTimeout(() => saglikAc(sp), 80);
  if (ortak.parametre('olcu')) setTimeout(() => bolgeAc(TEMEL_BOLGELER[0], { sirali: true, liste: TEMEL_BOLGELER }), 80);
  if (ortak.parametre('magaza')) setTimeout(() => import('../bedenEkran.js').then((m) => m.magazaAc()), 80); // Z1b kısayol
  kok.onkeydown = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-bolge]')) { e.preventDefault(); bolgeAc(e.target.dataset.bolge); }
  };
}

// Denetim 8 / C24: yağ oranının ayrıntısı. Kartta tek sayı (hesaptaki); Navy ve RFM sonuçları burada.
export function yagAyrintisiAc() {
  const s = store.get();
  const { son } = sonOlcumler();
  if (!(son.bel || son.karin)) return null;
  const yd = yagDurumu(s.profil, son);
  // Navy'nin eksik ölçüsü (K3): erkekte boyun ve karın/bel, kadında boyun, bel ve kalça
  const kadin = s.profil.cinsiyet === 'k';
  const navyEksik = [!son.boyun && 'boyun', !(son.karin || son.bel) && (kadin ? 'bel' : 'karın'), kadin && !son.kalca && 'kalça'].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' ve $1');
  const satir = (ad, alt, deger) => `<div class="liste-ogesi"><span class="esnek"><b>${ad}</b><span>${alt}</span></span><span class="sag-deger">${deger}</span></div>`;
  return sayfaAc({
    baslik: 'Yağ oranın nasıl hesaplandı?',
    sinif: 'yag-ayrinti',
    icerik: `<div class="liste">
        ${satir('Navy', kadin ? 'Boyun, bel ve kalça' : 'Boyun ve karın', yd.navy != null ? `%${ondalik(yd.navy)}` : `<span class="ikincil kucuk">${navyEksik ? `${navyEksik} ölçüsü yok` : 'hesaplanamadı'}</span>`)}
        ${satir('RFM', 'Boy ve bel', yd.rfm != null ? `%${ondalik(yd.rfm)}` : '—')}
        ${satir('Kullanılan', yd.yontem === 'ortalama' ? 'İkisinin ortalaması' : yd.ayrisma ? 'İki sonuç 6 puandan fazla ayrıştı; RFM' : 'RFM', `%${ondalik(yd.oran)}`)}
      </div>
      <p class="ikincil kucuk">Yağ kütlen bir kilonun kaç kalori ettiğini belirler; Kiloa hesabı bu sayıyla yapar.</p>
      <div class="ikili-eylem"><button class="dugme hayalet" data-soru="vucutyagi">Vücut yağı nedir?</button><button class="dugme ikincil-d" data-hikaye="yag-orani">Nasıl hesaplanır?</button></div>`,
  });
}
const OLCUT_KAYIT = `<section class="kart satir" style="gap:var(--b-3)" data-olcut-kayit>${ikon('kalp')}<p class="ikincil esnek">${KAYIT.olcut}</p></section>`;

// Ev kuvvet programı kartı (8 hafta, haftada 2–3 gün, ~20 dk).
// Sıra 0b (H3): kayıt modunda program kendiliğinden başlamaz (antrenman.js antrenmanBaslangici), "Şimdi başla"dan
// önce doktor satırı çıkar; görevlerde kuvvet günü yok (content.js KAYIT_PROGRAMI).
function kuvvetKarti() {
  const a = anahtar();
  const h = antrenmanHaftasi(a);
  const bas = antrenmanBaslangici();
  const p = haftaPlani(h || 1);
  const bitti = h ? haftaninAntrenmani(a) : 0;
  return `
    <section class="kart" data-tur="kuvvet">
      <div class="kart-bas">${ikon('vucut')}<h2>Ev kuvvet programı ${soru('kuvvet')}</h2>${h ? `<span class="sag rozet">${h}/8. hafta</span>` : ''}</div>
      ${h ? `<div class="satir arasi"><span class="ikincil kucuk">Bu hafta</span><b>${bitti}/${p.gun} antrenman</b></div>
        <div style="margin-top:var(--b-2)">${mezura({ deger: bitti, hedef: p.gun, adim: 1, etiket: 1, bant: 16, konu: 'adim', yazi: false, etiketAd: `Bu hafta ${bitti} / ${p.gun} antrenman` })}</div>`
        : `<p class="ikincil">7 hareket, haftada ${p.gun} gün, ~20 dakika${bas ? `; ${tarihYaz(bas, true)} başlar` : ''}.</p>`}
      ${kayitModu() ? `<p class="satir" style="gap:var(--b-2);margin-top:var(--b-2)" data-kuvvet-doktor>${ikon('kalp', 'k')}<b>${KAYIT.kuvvet}</b></p>` : ''}
      <div class="ikili-eylem" style="margin-top:var(--b-3)">
        <button class="dugme hayalet" data-kuvvet-hareketler>Hareketler</button>
        <button class="dugme ikincil-d" data-kuvvet-basla>${h ? 'Antrenmanı başlat' : 'Şimdi başla'}</button>
      </div>
    </section>`;
}

// Bedenim kartı yer tutucusu (içerik bedenEkran.js'ten gelir; yükseklik sabit, ekran zıplamaz)
function bedenKartiYer() {
  return `<section class="kart beden-kart" data-beden-kart>
    <div class="kart-bas">${ikon('aski')}<h2>Bedenim</h2></div>
    <div data-beden-ozet><div class="iskelet-satir"></div><div class="iskelet-satir kisa"></div></div>
    <div class="ikili-eylem" style="margin-top:var(--b-3)">
      <button class="dugme hayalet" data-magaza>Mağazadayım</button>
      <button class="dugme ikincil-d" data-beden-ac>Beden asistanı</button>
    </div>
  </section>`;
}
