// Mebra hazır soru rehberi — arayüz (118/sorular, docs/tasarim/MEBRA.md §11). Veri js/mebraSorular.js'te.
// Yazma alanının solunda "Sorular" düğmesi → alttan açılan sayfa: son sorduklarım, kategori kartları (simge, ad, soru
// sayısı; "En çok sorduklarım" da bir kart) → kategori içi soru listesi → dokununca sayfa kapanır, soru sohbete gider.
// Cevabın ardından o sorunun takip soruları çip olur (cevabın kendi çipleriyle birleşik, tekrarsız). Açılış ekranında
// "Ne sorabilirim?" konu şeridi. Geri tuşu ve Esc sayfayı kapatır (sohbet açık kalır). Metinler textContent; satır içi stil yok;
// hareket azaltılmışsa animasyon yok. mebraEkran.js yalnız rehberKur() ile bağlar.
import { store } from './store.js';
import { katmanEkle, azHareket } from './ui.js';
import { kayitModu } from './calc.js';
import { olculer } from './bedenEkran.js';
import { el, belirt, kaydirilabilir } from './mebraKart.js';
import * as S from './mebraSorular.js';

const svg = (ic) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg>`;
export const SIMGE = {
  soru: svg('<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V17A2.5 2.5 0 0 1 4 14.5z"/><path d="M9.8 8.6a2.3 2.3 0 0 1 4.4.9c0 1.5-2.2 1.8-2.2 3"/><path d="M12 14.6h.01"/>'),
  bugun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>'),
  yemek: svg('<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M8 7c0-1.2 1-1.5 1-3M12 7c0-1.2 1-1.5 1-3M16 7c0-1.2 1-1.5 1-3"/>'),
  tarif: svg('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/>'),
  disarida: svg('<path d="M4 10h16l-1.5-5h-13z"/><path d="M5 10v10h14V10M10 20v-5h4v5"/>'),
  kilo: svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 10a3.5 3.5 0 0 1 7 0"/><path d="M12 10l1.6-1.8"/>'),
  olcu: svg('<path d="M3 15.5 15.5 3l5.5 5.5L8.5 21z"/><path d="M7 11.5l2 2M10 8.5l1.5 1.5M13 5.5l2 2M16.5 9l1 1"/>'),
  hareket: svg('<path d="M12 3s-6 6.5-6 11a6 6 0 0 0 12 0c0-4.5-6-11-6-11z"/><path d="M9 14.5a3 3 0 0 0 3 3"/>'),
  saglik: svg('<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/><path d="M9 12h2l1-2 1.5 4 1-2h1"/>'),
  hesap: svg('<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 7h7M8.5 11.5h1M12 11.5h1M15.5 11.5h0M8.5 15h1M12 15h1M15.5 15v2.5"/>'),
  uygulama: svg('<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 17.5h2"/>'),
  oyun: svg('<path d="M7 8h10a4 4 0 0 1 3.9 4.9l-.8 3.4a2.2 2.2 0 0 1-3.8.9L14.5 15h-5l-1.8 2.2a2.2 2.2 0 0 1-3.8-.9l-.8-3.4A4 4 0 0 1 7 8z"/><path d="M8 11v2.5M6.8 12.2h2.5M16 11.5h.01M17.5 13h.01"/>'),
  asistan: svg('<circle cx="12" cy="12" r="8"/><path d="M9 10.5v1M15 10.5v1M9.5 15a3.5 3.5 0 0 0 5 0"/>'),
  son: svg('<circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 1.5"/>'),
  plan: svg('<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1M8.5 10l1.5 1.5 3-3M8.5 15.5l1.5 1.5 3-3M15 10.5h1M15 16h1"/>'), // 119/mebran-plan: Planım kategorisi
  cok: svg('<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>'),
  geri: svg('<path d="M15 5l-7 7 7 7"/>'),
  ileri: svg('<path d="M9 5l7 7-7 7"/>'),
  kapat: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
};
const COK_AD = 'En çok sorduklarım';
const SON_AD = 'Son sorduklarım';

// Koşulların durumu: kayıt modu, ölçü girilmiş mi, tartı sayısı, saat
export function durumOku(s = store.get(), simdi = new Date()) {
  let olcu = false;
  try { const o = olculer(s).olcu; olcu = Object.keys(o).some((k) => k !== 'boy' && o[k] != null); } catch { olcu = false; }
  return { kayit: kayitModu(s.profil), olcu, tarti: (s.tarti || []).length, saat: simdi.getHours() };
}
const kayitOku = (s = store.get()) => s.mebra?.sorular || null;
const simgeKoy = (k, ad) => { const i = el('span', 'mb-rh-simge'); i.innerHTML = SIMGE[ad] || SIMGE.soru; k.append(i); return i; };

// kok: sohbet kökü; form: yazma formu; sor(metin): soruyu sohbete gönderir; mesgulMu(): asistan cevap yazıyor mu
export function rehberKur({ kok, form, sor, mesgulMu = () => false }) {
  const dugme = el('button', 'mb-rh-d');
  dugme.type = 'button';
  dugme.setAttribute('aria-haspopup', 'dialog');
  dugme.setAttribute('aria-label', 'Hazır sorular');
  dugme.dataset.mbSorular = '';
  dugme.innerHTML = SIMGE.soru;
  dugme.append(el('span', '', 'Sorular'));
  dugme.addEventListener('click', () => ac());
  form.prepend(dugme);

  let panel = null, katmanKapat = null, kapaniyor = false;

  function ac(katId = null) {
    if (panel) { if (katId) goster(katId); return; }
    const p = el('div', 'mb-rh');
    p.setAttribute('role', 'dialog');
    p.setAttribute('aria-modal', 'true');
    p.setAttribute('aria-labelledby', 'mb-rh-baslik');
    const perde = el('div', 'mb-rh-perde');
    perde.addEventListener('click', () => kapat());
    const sayfa = el('div', 'mb-rh-sayfa');
    sayfa.tabIndex = -1;
    const bas = el('div', 'mb-rh-bas');
    const geri = el('button', 'mb-rh-ikon mb-rh-geri'); geri.type = 'button'; geri.innerHTML = SIMGE.geri; geri.setAttribute('aria-label', 'Konulara dön'); geri.dataset.rhGeri = '';
    geri.addEventListener('click', () => goster(null));
    const baslikKutu = el('div', 'mb-rh-baslik-kutu');
    const h = el('h2', 'mb-rh-baslik'); h.id = 'mb-rh-baslik';
    const alt = el('span', 'mb-rh-alt');
    baslikKutu.append(h, alt);
    const kp = el('button', 'mb-rh-ikon'); kp.type = 'button'; kp.innerHTML = SIMGE.kapat; kp.setAttribute('aria-label', 'Kapat'); kp.dataset.rhKapat = '';
    kp.addEventListener('click', () => kapat());
    bas.append(geri, baslikKutu, kp);
    const govde = el('div', 'mb-rh-govde');
    sayfa.append(el('div', 'mb-rh-tutamak'), bas, govde);
    p.append(perde, sayfa);
    p.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      if (p.dataset.kat) goster(null); else kapat();
    });
    panel = p;
    kok.append(p);
    document.body.classList.add('mb-rh-acik'); // top (karşılamada büyük) sayfanın üstünde kalmasın
    katmanKapat = katmanEkle(() => kapat({ katmandan: true }));
    goster(katId, false);
    requestAnimationFrame(() => { p.classList.add('acik'); sayfa.focus({ preventScroll: true }); });
  }

  function kapat({ katmandan = false, sonra = null } = {}) {
    if (!panel || kapaniyor) return;
    kapaniyor = true;
    if (!katmandan) katmanKapat?.(false);
    katmanKapat = null;
    const p = panel;
    p.classList.remove('acik');
    document.body.classList.remove('mb-rh-acik');
    const bitir = () => { p.remove(); panel = null; kapaniyor = false; if (sonra) sonra(); else dugme.focus({ preventScroll: true }); };
    if (azHareket()) bitir(); else setTimeout(bitir, 240);
  }

  // Bir soruya dokunuldu: sayfa kapanır, soru sohbete gider (asistan meşgulse sayfa açık kalır)
  function sec(metin) {
    if (mesgulMu()) return;
    kapat({ sonra: () => sor(metin) });
  }

  function soruDugmesi(metin) {
    const b = el('button', 'mb-rh-soru');
    b.type = 'button';
    b.append(el('span', '', metin));
    b.insertAdjacentHTML('beforeend', SIMGE.ileri);
    b.addEventListener('click', () => sec(metin));
    return b;
  }

  // katId null: kategoriler; 'son' / 'cok' / kategori id: soru listesi
  function goster(katId, canlandir = true) {
    if (!panel) return;
    const d = durumOku();
    const kayit = kayitOku();
    const kats = S.gorunurKategoriler(d);
    const h = panel.querySelector('.mb-rh-baslik');
    const alt = panel.querySelector('.mb-rh-alt');
    const geri = panel.querySelector('[data-rh-geri]');
    const govde = panel.querySelector('.mb-rh-govde');
    govde.replaceChildren();
    govde.scrollTop = 0;
    const cok = S.enCokSorulanlar(kayit, d);
    let liste = null;
    if (katId === 'son') liste = { ad: SON_AD, sorular: S.sonSorulanlar(kayit, d, S.SON_SINIR) };
    else if (katId === 'cok') liste = { ad: COK_AD, sorular: cok };
    else if (katId) { const k = kats.find((x) => x.id === katId); if (k) liste = { ad: k.ad, sorular: k.sorular.map((x) => x.m) }; }
    if (liste && liste.sorular.length) {
      panel.dataset.kat = katId;
      geri.hidden = false;
      h.textContent = liste.ad;
      alt.textContent = `${liste.sorular.length} soru`;
      const ul = el('div', 'mb-rh-liste');
      ul.setAttribute('role', 'list');
      for (const m of liste.sorular) { const b = soruDugmesi(m); b.setAttribute('role', 'listitem'); ul.append(b); }
      govde.append(ul);
      if (canlandir) belirt(ul.children, 28);
      geri.focus({ preventScroll: true });
      return;
    }
    delete panel.dataset.kat;
    geri.hidden = true;
    h.textContent = 'Ne sorabilirim?';
    alt.textContent = `${S.soruSayisi(d)} hazır soru. Dokun, cevabı gelsin`;
    const son = S.sonSorulanlar(kayit, d, 4);
    if (son.length) {
      const bolum = el('section', 'mb-rh-bolum');
      const bb = el('div', 'mb-rh-bolum-bas');
      bb.append(el('h3', '', SON_AD));
      if (S.sonSorulanlar(kayit, d, S.SON_SINIR).length > son.length) {
        const hepsi = el('button', 'mb-rh-hepsi', 'Tümü'); hepsi.type = 'button';
        hepsi.addEventListener('click', () => goster('son'));
        bb.append(hepsi);
      }
      const sl = el('div', 'mb-rh-son');
      for (const m of son) { const b = el('button', 'mb-rh-son-cip', m); b.type = 'button'; b.addEventListener('click', () => sec(m)); sl.append(b); }
      bolum.append(bb, sl);
      govde.append(bolum);
    }
    const izgara = el('div', 'mb-rh-izgara');
    izgara.setAttribute('role', 'list');
    const kart = (id, ad, simge, n) => {
      const b = el('button', 'mb-rh-kat');
      b.type = 'button';
      b.setAttribute('role', 'listitem');
      b.dataset.rhKat = id;
      simgeKoy(b, simge);
      const t = el('span', 'mb-rh-kat-yazi');
      t.append(el('b', '', ad), el('span', '', `${n} soru`));
      b.append(t);
      b.addEventListener('click', () => goster(id));
      izgara.append(b);
    };
    if (cok.length >= 3) kart('cok', COK_AD, 'cok', cok.length);
    for (const k of kats) kart(k.id, k.ad, k.simge, k.sorular.length);
    govde.append(izgara);
    if (canlandir) belirt(govde.children, 40);
  }

  // Açılış ekranındaki "Ne sorabilirim?": başlık, "Tümü" ve yana kayan konu şeridi (dokununca o konu açılır)
  function giris() {
    const d = durumOku();
    const k = el('section', 'mb-rh-giris');
    const bas = el('div', 'mb-rh-giris-bas');
    const hepsi = el('button', 'mb-rh-tumu', 'Tümü');
    hepsi.type = 'button'; hepsi.dataset.rhGiris = '';
    hepsi.setAttribute('aria-label', `${S.soruSayisi(d)} hazır sorunun tümü`);
    hepsi.addEventListener('click', () => ac());
    bas.append(el('h3', '', 'Ne sorabilirim?'), hepsi);
    const serit = el('div', 'mb-rh-serit');
    for (const x of S.gorunurKategoriler(d)) {
      const b = el('button', 'mb-rh-konu'); b.type = 'button'; b.dataset.rhKonu = x.id;
      b.innerHTML = SIMGE[x.simge] || SIMGE.soru;
      b.append(el('span', '', x.ad));
      b.addEventListener('click', () => ac(x.id));
      serit.append(b);
    }
    kaydirilabilir(serit);
    k.append(bas, serit);
    return k;
  }

  // Cevaptan sonra: hazır soruysa kullanım kaydı (s.mebra.sorular) ve takip soruları cevabın çipleriyle birleşir
  function cevapSonrasi(metin, ciplar = []) {
    if (!S.soruBul(metin)) return ciplar;
    store.sessiz((s) => { s.mebra = { ...(s.mebra || {}), sorular: S.kayitEkle(s.mebra?.sorular, metin) }; });
    return S.cipBirlestir(S.takipler(metin, durumOku()), ciplar, metin);
  }

  return { ac, kapat, giris, cevapSonrasi, acikMi: () => !!panel };
}
