// Evde spor: ekipman seçimi, hazır antrenmanlar, antrenman sayfası ve oturumu. Program (8 hafta) antrenmanEkran.js'te.
import { store, anahtar } from './store.js';
import { sayfaAc, ikon, esc, bildir, titret } from './ui.js';
import { kocKarti } from './kocKarti.js';
import { EKIPMAN, ANTRENMANLAR, antrenmanAdimlari, uygunAntrenmanlar, hareketBul } from './antrenmanKutuphane.js';
import { antrenmanHaftasi, haftaPlani, ekAntrenmanKaydet } from './antrenman.js';
import { antrenmanAc, antrenmanKapisi, hareketDetayAc, hareketKartlariAc } from './antrenmanEkran.js';
import { oturumAc, miktar } from './antrenmanOturum.js';
import { klipYolu, oda } from './hareketOynat.js';

const hamile = () => !!store.get().profil?.saglik?.hamile;
const ekipmanim = () => store.get().antrenman?.ekipman || [];
const say = (x) => new Set([...x.isin, ...x.hareket, ...x.sogu].map(([id]) => id)).size;
const altYazi = (x) => `${x.dk} dk, ${say(x)} hareket`;
const kart = (x) => `<button type="button" class="sp-kart" data-antrenman="${x.id}">
    <img src="${klipYolu(`${x.kapak}-b`, 'webp')}" alt="" loading="lazy" decoding="async">
    <span class="sp-kart-yazi"><b>${esc(x.ad)}</b><span>${altYazi(x)}</span></span></button>`;
const SIRA = ['Tüm vücut', 'Alt vücut', 'Üst vücut', 'Karın', 'Kondisyon', 'Esneme'];

function listeHtml() {
  const l = uygunAntrenmanlar(ekipmanim(), { hamile: hamile() });
  return SIRA.map((b) => [b, l.filter((x) => x.bolum === b)]).filter(([, x]) => x.length)
    .map(([b, x]) => `<section class="sp-bolum"><h3>${b}</h3><div class="sp-serit${x.length === 1 ? ' tek' : ''}">${x.map(kart).join('')}</div></section>`).join('');
}

export function sporAc() {
  const h = antrenmanHaftasi() || 1, p = haftaPlani(h), sec = ekipmanim();
  const program = hamile() ? kocKarti({ seviye: 'saglik', simge: 'bebek', baslik: 'Önce doktorunla konuş', metin: 'Hamilelikte ve emzirirken hangi hareketleri yapacağını doktorunla belirle. Sırtüstü ve yüzüstü hareketli antrenmanlar burada görünmez.' })
    : `<button type="button" class="sp-kapak" data-program><img src="${klipYolu('otur-kalk-b', 'webp')}" alt="" decoding="async">
        <span class="sp-kart-yazi"><b>Ev kuvvet programı</b><span>${h}. hafta, ${p.hareketler.length} hareket, ~20 dk</span></span></button>`;
  const { sayfa } = sayfaAc({ baslik: 'Evde spor', sinif: 'tam-boy spor-sayfa', icerik: `${program}
    <div class="sp-ekipman"><p>Evde ne var?</p><div>${Object.entries(EKIPMAN).map(([id, e]) => `<button type="button" class="cip" data-ekipman="${id}" aria-pressed="${sec.includes(id)}">${esc(e.ad)}</button>`).join('')}</div></div>
    <div data-liste>${listeHtml()}</div>` });
  sayfa.addEventListener('click', (e) => {
    const k = (s) => e.target.closest(s);
    if (k('[data-program]')) return hareketKartlariAc(h, { basla: true });
    const ek = k('[data-ekipman]');
    if (ek) {
      const acik = ek.getAttribute('aria-pressed') !== 'true';
      ek.setAttribute('aria-pressed', acik); titret(8);
      store.guncelle((s) => { s.antrenman ??= { baslangic: null, gecmis: [] }; const l = new Set(s.antrenman.ekipman || []); acik ? l.add(ek.dataset.ekipman) : l.delete(ek.dataset.ekipman); s.antrenman.ekipman = [...l]; });
      sayfa.querySelector('[data-liste]').innerHTML = listeHtml();
      return;
    }
    const a = k('[data-antrenman]');
    if (a) hazirAntrenmanAc(a.dataset.antrenman);
  });
}

const satir = (h, not = '') => `<button type="button" class="sp-satir" data-hareket-ac="${h.id}"><img src="${klipYolu(`${h.id}-b`, 'webp')}" alt="" loading="lazy" decoding="async"><span class="esnek"><b>${esc(h.ad)}</b><span>${not || miktar(h)}</span></span>${ikon('sag', 'k')}</button>`;
export function hazirAntrenmanAc(id) {
  const x = ANTRENMANLAR.find((y) => y.id === id), grup = (ad, l) => (l.length ? `<section class="sp-grup"><h4>${ad}</h4>${l.map(([hid, hedef]) => satir({ ...hareketBul(hid), hedef })).join('')}</section>` : '');
  const uyari = (x.ekip || []).map((e) => `<p>${ikon('bilgi', 'k')}<span>${EKIPMAN[e].uyari}</span></p>`).join('');
  const { sayfa, kapat } = sayfaAc({ baslik: x.ad, sinif: 'tam-boy spor-sayfa', icerik: `
    <div class="an-sahne sp-ust">${oda(klipYolu(`${x.kapak}-b`, 'webp'))}<div class="an-kare"><img src="${klipYolu(`${x.kapak}-b`, 'webp')}" alt="" decoding="async"></div></div>
    <div class="sp-olcu"><div><b>${x.dk}</b><span>dakika</span></div><div><b>${x.tur}</b><span>tur</span></div><div><b>${esc(x.duzey)}</b><span>düzey</span></div></div>
    ${uyari ? `<div class="sp-uyari">${uyari}</div>` : ''}
    ${grup('Isınma', x.isin)}${grup(x.tur > 1 ? `${x.tur} tur` : 'Hareketler', x.hareket)}${grup('Esneme', x.sogu)}
    <div class="yapiskan-alt"><button class="dugme tam buyuk-dugme" data-basla>${ikon('oynat', 'k')} Başla</button></div>` });
  sayfa.addEventListener('click', (e) => {
    const h = e.target.closest('[data-hareket-ac]');
    if (h) { const hedef = [...x.isin, ...x.hareket, ...x.sogu].find(([i]) => i === h.dataset.hareketAc)[1]; return hareketDetayAc({ ...hareketBul(h.dataset.hareketAc), hedef }); }
    if (e.target.closest('[data-basla]')) { kapat(); setTimeout(() => kapidanGec(() => baslat(x)), 260); }
  });
}
// Programla aynı sağlık kapısı (kalp onayı, şeker notu); hamilelikte her başlangıçta doktor onayı
function kapidanGec(devam) {
  const k = antrenmanKapisi();
  if (!k.kalp && !k.seker && !hamile()) return devam();
  antrenmanAc(anahtar(), { devam, hamile: hamile() });
}
function baslat(x) {
  const t = anahtar();
  oturumAc({ baslik: x.ad, adimlar: antrenmanAdimlari(x), nasil: hareketDetayAc,
    bitti: ({ sonuc, dk, setler }) => ({
      html: `<div class="antrenman-bitti">${ikon('tamam', 'b')}<h3>${x.bolum === 'Esneme' ? 'Esneme tamam!' : 'Antrenman tamam!'}</h3><p class="ikincil">${esc(x.ad)}: ${dk} dakika, ${setler} set.</p>
          ${x.bolum === 'Esneme' ? '' : '<p class="ikincil kucuk">Yarın kaslarında hafif ağrı olabilir; bu normaldir. Keskin eklem ağrısı normal değil: o hareketi alternatifiyle yap.</p>'}</div>
        <button class="dugme tam buyuk-dugme" data-kaydet>Kaydet</button>`,
      bagla: (kok, kapat) => kok.querySelector('[data-kaydet]').addEventListener('click', () => {
        ekAntrenmanKaydet({ t, id: x.id, sure: dk, ...(x.kuvvet ? { kuvvet: true } : {}), hareketler: Object.entries(sonuc).filter(([, l]) => l.length).map(([id, s]) => ({ id, setler: s })) });
        bildir('Antrenman kaydedildi. Harika iş!'); kapat();
      }),
    }) });
}
