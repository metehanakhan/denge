// Rozetler: küçük kilometre taşları. Kazanılınca bir kez kutlanır ve İlerleme'deki rafta kalır.
import { store, anahtar, gunEkle } from './store.js';
import { trend, tamamlanmis, gunToplam } from './calc.js';
import { sayfaAc, ikon, esc, ondalik, tarihYaz, titret } from './ui.js';

function kayitGunleri() {
  return Object.keys(store.get().gunler).filter((a) => gunToplam(a).kayit > 0).sort();
}
function enUzunSeri(gunler) {
  let en = 0, n = 0, onceki = null;
  for (const a of gunler) {
    n = onceki && gunEkle(onceki, 1) === a ? n + 1 : 1;
    en = Math.max(en, n);
    onceki = a;
  }
  return en;
}
function trendKaybi() {
  const s = store.get();
  const bas = s.profil.baslangicKilo || s.tarti[0]?.kg;
  const tr = trend();
  if (!bas || !tr.length) return { bas, kayip: 0 };
  return { bas, kayip: bas - Math.min(...tr.map((x) => x.trend)) };
}
function belKaybi() {
  const l = store.get().olcum.filter((o) => o.bel).map((o) => o.bel);
  if (l.length < 2) return 0;
  return l[0] - Math.min(...l.slice(1));
}

// Y-03: rozetin biçimi türünü anlatır: daire kayıt (ve antrenman), altıgen seri, şerit kilo ve ölçü. Ad ve kazanım
// kuralları türden bağımsız; "Tümü" sayfası bu üç grupla açılır.
export const ROZET_TURLERI = [
  { id: 'kayit', ad: 'Kayıt ve antrenman', okunus: 'Kayıt rozeti' },
  { id: 'seri', ad: 'Seri', okunus: 'Seri rozeti' },
  { id: 'olcu', ad: 'Kilo ve ölçü', okunus: 'Kilo ve ölçü rozeti' },
];
// Biçim: renkten bağımsız sınıf ve ekran okuyucu adı
const bicim = (r) => `rz-${r.tur}" role="img" aria-label="${ROZET_TURLERI.find((x) => x.id === r.tur).okunus}`;

// ilerleme(): { oran 0–1, metin }
export const ROZETLER = [
  { id: 'ilk-tam-gun', tur: 'kayit', ad: 'İlk tam gün', aciklama: 'Bir günün tüm öğünlerini yazdın.', ikon: 'tamam',
    ilerleme: () => { const v = Object.keys(store.get().gunler).some(tamamlanmis); return { oran: v ? 1 : 0, metin: v ? '' : 'Üç ana öğünü yaz' }; } },
  { id: 'seri-7', tur: 'seri', ad: '7 gün kesintisiz', aciklama: 'Yedi gün üst üste kayıt tuttun.', ikon: 'alev',
    ilerleme: () => { const n = enUzunSeri(kayitGunleri()); return { oran: Math.min(1, n / 7), metin: `${Math.min(n, 7)}/7 gün` }; } },
  { id: 'ilk-kg', tur: 'olcu', ad: 'İlk kilo', aciklama: 'Trend çizgin 1 kg indi.', ikon: 'terazi',
    ilerleme: () => { const { kayip } = trendKaybi(); return { oran: Math.min(1, Math.max(0, kayip)), metin: `${ondalik(Math.max(0, kayip))}/1 kg` }; } },
  // Somut karşılaştırmalı kilo kilometre taşları (BILIM_PLANI §3.7): kısa, şık kutlama
  ...[[5, 'İki paket 2,5 kg’lık un kadar.'], [10, 'Bir kova (10 litre) su kadar.'], [15, 'Üç tane 5 litrelik su bidonu kadar.'], [20, 'Uçakta bagaj hakkın kadar: 20 kg.'], [25, 'Bir çuval un kadar: 25 kg.']].map(([kg, benzet]) => ({
    id: 'kg-' + kg, tur: 'olcu', ad: `−${kg} kg`, aciklama: `Trend çizgin ${kg} kg indi. ${benzet}`, ikon: 'terazi', benzet,
    ilerleme: () => { const { kayip } = trendKaybi(); return { oran: Math.min(1, Math.max(0, kayip) / kg), metin: `${ondalik(Math.max(0, kayip))}/${kg} kg` }; },
  })),
  { id: 'yuzde-5', tur: 'olcu', ad: '%5', aciklama: 'Başlangıç kilonun %5\'ini verdin: tansiyon ve kan şekerinde ölçülebilir iyileşme eşiği.', ikon: 'kalp',
    ilerleme: () => { const { bas, kayip } = trendKaybi(); const h = (bas || 0) * 0.05; return { oran: h ? Math.min(1, Math.max(0, kayip) / h) : 0, metin: `${ondalik(Math.max(0, kayip))}/${ondalik(h)} kg` }; } },
  { id: 'yuzde-10', tur: 'olcu', ad: '%10', aciklama: 'Başlangıç kilonun %10\'unu verdin. Klinik olarak çok değerli bir eşik.', ikon: 'yildiz',
    ilerleme: () => { const { bas, kayip } = trendKaybi(); const h = (bas || 0) * 0.1; return { oran: h ? Math.min(1, Math.max(0, kayip) / h) : 0, metin: `${ondalik(Math.max(0, kayip))}/${ondalik(h)} kg` }; } },
  { id: 'bel-5', tur: 'olcu', ad: 'Bel −5 cm', aciklama: 'Belin ilk ölçüne göre 5 cm inceldi.', ikon: 'mezura',
    ilerleme: () => { const k = belKaybi(); return { oran: Math.min(1, Math.max(0, k) / 5), metin: `${ondalik(Math.max(0, k))}/5 cm` }; } },
  { id: 'antrenman-1', tur: 'kayit', ad: 'İlk antrenman', aciklama: 'Ev kuvvet programının ilk antrenmanını bitirdin.', ikon: 'vucut',
    ilerleme: () => { const n = (store.get().antrenman?.gecmis || []).length; return { oran: Math.min(1, n), metin: n ? '' : 'Ölçüm sekmesinden başla' }; } },
  { id: 'antrenman-12', tur: 'kayit', ad: '12 antrenman', aciklama: 'On iki antrenman: kasın kilo verirken korunuyor.', ikon: 'alev',
    ilerleme: () => { const n = (store.get().antrenman?.gecmis || []).length; return { oran: Math.min(1, n / 12), metin: `${Math.min(n, 12)}/12` }; } },
  { id: 'beden-1', tur: 'olcu', ad: 'Bir beden küçüldün', aciklama: 'Favori markanda bir alt bedene geçtin (Beden asistanı).', ikon: 'aski',
    ilerleme: () => { const n = store.get().beden?.kucultme || 0; return { oran: n ? 1 : 0, metin: n ? '' : 'Favori markanda bir alt beden' }; } },
  { id: 'gun-30', tur: 'kayit', ad: '30 gün', aciklama: 'Otuz farklı günde kayıt tuttun. Artık bu bir alışkanlık.', ikon: 'saat',
    ilerleme: () => { const n = kayitGunleri().length; return { oran: Math.min(1, n / 30), metin: `${Math.min(n, 30)}/30 gün` }; } },
];

export function rozetDurumu() {
  const s = store.get();
  return ROZETLER.map((r) => {
    const i = r.ilerleme();
    return { ...r, ...i, kazanildi: i.oran >= 1, tarih: s.rozetler?.[r.id] || null };
  });
}

// Yeni kazanılanları kaydeder ve döndürür (her rozet bir kez).
export function rozetKontrol() {
  const s = store.get();
  if (!s.profil.kurulum) return [];
  const yeni = rozetDurumu().filter((r) => r.kazanildi && !s.rozetler?.[r.id]);
  if (yeni.length) store.sessiz((d) => { d.rozetler ??= {}; for (const r of yeni) d.rozetler[r.id] = anahtar(); });
  return yeni;
}

// Açık bir pencere ya da tanıtım turu yoksa kutla.
export function rozetKutla() {
  const yeni = rozetKontrol();
  if (!yeni.length) return;
  const goster = () => {
    if (document.querySelector('.sayfa-arka, .tur-kok')) { setTimeout(goster, 1500); return; }
    titret([30, 60, 30]);
    sayfaAc({ baslik: 'Yeni rozet', icerik: kutlamaIcerik(yeni[0], yeni.slice(1)) });
  };
  setTimeout(goster, 600);
}
const kutlamaIcerik = (r, ek = []) => `<div class="rozet-kutlama">
          <div class="rozet-buyuk ${bicim(r)}">${ikon(r.ikon, 'b')}<span class="kivilcim"></span></div>
          <h3>${esc(r.ad)}</h3><p class="ikincil">${esc(r.aciklama)}</p>
          ${ek.length ? `<p class="ikincil kucuk">Ayrıca: ${ek.map((x) => esc(x.ad)).join(', ')}</p>` : ''}
        </div>
        <button class="dugme tam" data-kapat>Devam</button>`;
// Denetim 8 / C11: o gün kazanılan rozetler (ROZETLER sırasıyla) ve tebrik satırının yazısı ("İlk tam gün rozeti";
// birden çoksa "…, +1 rozet")
export const bugunkuRozetler = (s, gun) => ROZETLER.filter((r) => s.rozetler?.[r.id] === gun).map((r) => r.id);
export function tebrikNedeni(ids = []) {
  const r = ROZETLER.find((x) => x.id === ids[0]);
  return r ? `${r.ad} rozeti${ids.length > 1 ? `, +${ids.length - 1} rozet` : ''}` : '';
}
// Denetim 8 / C11: Bugün'deki tebrik satırı o gün kazanılan rozeti açar (aynı gün kazanılan diğerleri "Ayrıca")
export function rozetAc(id) {
  const s = store.get();
  const r = ROZETLER.find((x) => x.id === id);
  if (!r) return;
  const gun = s.rozetler?.[id];
  sayfaAc({ baslik: 'Rozet', icerik: kutlamaIcerik(r, ROZETLER.filter((x) => x.id !== id && gun && s.rozetler?.[x.id] === gun)) });
}

// K8 metin diyeti: İlerleme'de son kazanılan rozetler (Z2 Özet: 3), yer kalırsa en yakın rozetler; tamamı "Tümü" penceresinde
// kisa (İlerleme rafı): kazanılan rozette tarih yazısı yok (metin standardı, 18 Aralık; tarih "Tümü" penceresinde)
const rozetOge = (r, kisa = false) => `
        <div class="rozet-oge ${r.kazanildi ? 'kazanildi' : ''}" title="${esc(r.aciklama)}">
          <div class="rozet-daire ${bicim(r)}" style="--o:${Math.round(r.oran * 100)}">${ikon(r.ikon)}</div>
          <b>${esc(r.ad)}</b>
          ${kisa && r.kazanildi ? '' : `<span>${r.kazanildi ? (r.tarih ? tarihYaz(r.tarih, true) : 'Kazanıldı') : esc(r.metin)}</span>`}
        </div>`;
export function rozetRafi({ son: sonSayi = 2 } = {}) {
  const l = rozetDurumu();
  const kazanilan = l.filter((r) => r.kazanildi);
  const son = [...kazanilan].sort((x, y) => String(y.tarih || '').localeCompare(String(x.tarih || ''))).slice(0, sonSayi);
  const yakin = l.filter((r) => !r.kazanildi).sort((x, y) => y.oran - x.oran).slice(0, 3 - son.length);
  return `
    <section class="kart genis" data-tur="rozet">
      <div class="kart-bas">${ikon('yildiz')}<h2>Rozetler</h2><button class="metin-dugme sag" aria-label="Tümü, ${kazanilan.length}/${l.length}" data-rozet-tum>Tümü</button></div>
      <div class="rozet-raf kisa">${[...son, ...yakin].map((r) => rozetOge(r, true)).join('')}</div>
    </section>`;
}
export function rozetlerAc() {
  const l = rozetDurumu();
  sayfaAc({ baslik: `Rozetler, ${l.filter((r) => r.kazanildi).length}/${l.length}`, icerik: `${ROZET_TURLERI.map((t) => `<h3 class="bolum-baslik rozet-grup">${t.ad}</h3><div class="rozet-raf">${l.filter((r) => r.tur === t.id).map((r) => rozetOge(r)).join('')}</div>`).join('')}<button class="dugme tam" style="margin-top:var(--b-4)" data-kapat>Kapat</button>` });
}
