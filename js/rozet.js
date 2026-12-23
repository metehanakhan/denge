// Rozetler: küçük kilometre taşları. Kazanılınca bir kez kutlanır ve İlerleme'deki rafta kalır.
// 1.20.2: 26 rozet, beş aile; simge yerine her birinin kendi madalyası (docs/tasarim/ROZETLER.md).
import { simgeKutusu } from './simgeler.js';
import { store, anahtar, gunEkle } from './store.js';
import { trend, tamamlanmis, gunToplam, gunHedefi, kaloriBandi, suHedefi, adimHedefi, plan, kayitModu, proteinOnerisiKapali, etkinHedefKilo } from './calc.js';
import { sayfaAc, ikon, esc, ondalik, sayi, tarihYaz, titret } from './ui.js';

// Sayımlar bir rozet taraması boyunca bir kez yapılır (günler × 26 rozet yerine günler × 1)
let T = null;
function tablo() {
  if (T) return T;
  const s = store.get(); const gunler = Object.keys(s.gunler).sort(); const pl = s.profil?.kurulum || s.profil?.kilo ? plan(s.profil) : null; const kayit = kayitModu(s.profil);
  const t = { kayitli: [], tam: 0, su: 0, protein: 0, adimGun: 0, adim: 0, tarif: new Set(), dengeli: [] };
  const adimH = adimHedefi(anahtar(), s)?.hedef || 0; const pH = pl && !proteinOnerisiKapali(s.profil) ? pl.protein : 0;
  for (const a of gunler) {
    const g = s.gunler[a]; const x = gunToplam(a);
    if (x.kayit) t.kayitli.push(a);
    if (tamamlanmis(a)) { t.tam++; if (pl && !kayit) { const h = gunHedefi(a, pl); if (x.k >= h * 0.8 && x.k <= kaloriBandi(h).ust) t.dengeli.push(a); } }
    if (g.su > 0 && g.su >= suHedefi(s.profil, g)) t.su++;
    if (pH && x.p >= pH * 0.95) t.protein++;
    if (g.adim > 0) { t.adim += g.adim; if (adimH && g.adim >= adimH) t.adimGun++; }
    for (const l of Object.values(g.ogun || {})) for (const e of l || []) { if (e.tarifK) t.tarif.add(e.tarifK); else if (/^tarif-/.test(e.fid || '')) t.tarif.add(e.fid); }
  }
  t.seri = enUzunSeri(t.kayitli);
  t.dengeHafta = t.dengeli.reduce((en, a, k) => Math.max(en, t.dengeli.slice(k).filter((b) => b <= gunEkle(a, 6)).length), 0); // herhangi bir 7 gün içinde
  t.kilo = trendKaybi(); t.bel = belKaybi(); t.antrenman = (s.antrenman?.gecmis || []).length;
  return t;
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
const sinirla = (x) => Math.min(1, Math.max(0, x || 0));
const sayac = (f, h, birim) => () => { const n = f(tablo()); return { oran: sinirla(n / h), metin: `${sayi(Math.min(n, h))}/${sayi(h)}${birim ? ` ${birim}` : ''}` }; };
const kiloya = (hedef) => () => { const { bas, kayip } = tablo().kilo; const h = hedef(bas); return { oran: h > 0 ? sinirla(kayip / h) : 0, metin: h > 0 ? `${ondalik(Math.max(0, kayip))}/${ondalik(h)} kg` : 'Hedef kilonu yaz' }; };
const hedefYolu = (pay) => (bas) => { const h = etkinHedefKilo(store.get().profil); return bas && h && bas - h >= 2 ? (bas - h) * pay : 0; };

// Beş aile; her ailenin madalyası ayrı biçim ve renkte (görseller img/rozet/<id>.webp, çizimi tools/rozet-ciz)
export const AILELER = [['kayit', 'Kayıt'], ['kilo', 'Kilo'], ['beden', 'Ölçü'], ['hareket', 'Hareket'], ['beslenme', 'Beslenme'], ['ozel', 'Özel']];
// ilerleme(): { oran 0–1, metin }. kalici: koşulu sonradan değişebilen rozet (hedef değişir), kazanıldıysa rafta kalır
export const ROZETLER = [
  { id: 'ilk-tam-gun', aile: 'kayit', ad: 'İlk tam gün', aciklama: 'Bir günün tüm öğünlerini yazdın.', ikon: 'tamam',
    ilerleme: () => { const v = tablo().tam > 0; return { oran: v ? 1 : 0, metin: v ? '' : 'Üç ana öğünü yaz' }; } },
  { id: 'seri-7', aile: 'kayit', ad: '7 gün kesintisiz', aciklama: 'Yedi gün üst üste kayıt tuttun.', ikon: 'alev', ilerleme: sayac((t) => t.seri, 7, 'gün') },
  { id: 'seri-30', aile: 'kayit', ad: '30 gün kesintisiz', aciklama: 'Otuz gün üst üste kayıt tuttun. Bu düzen artık senin.', ikon: 'alev', ilerleme: sayac((t) => t.seri, 30, 'gün') },
  { id: 'gun-30', aile: 'kayit', ad: '30 gün', aciklama: 'Otuz farklı günde kayıt tuttun. Artık bu bir alışkanlık.', ikon: 'saat', ilerleme: sayac((t) => t.kayitli.length, 30, 'gün') },
  { id: 'gun-100', aile: 'kayit', ad: '100 gün', aciklama: 'Yüz farklı günde kayıt tuttun. Emeğin kendini gösteriyor.', ikon: 'yildiz', ilerleme: sayac((t) => t.kayitli.length, 100, 'gün') },
  { id: 'ilk-kg', aile: 'kilo', ad: 'İlk kilo', aciklama: 'Trend çizgin 1 kg indi.', ikon: 'terazi', ilerleme: kiloya(() => 1) },
  // Somut karşılaştırmalı kilo kilometre taşları (BILIM_PLANI §3.7): kısa, şık kutlama
  ...[[5, 'İki paket 2,5 kg’lık un kadar.'], [10, 'Bir kova (10 litre) su kadar.'], [15, 'Üç tane 5 litrelik su bidonu kadar.'], [20, 'Uçakta bagaj hakkın kadar: 20 kg.'], [25, 'Bir çuval un kadar: 25 kg.']].map(([kg, benzet]) => ({
    id: 'kg-' + kg, aile: 'kilo', ad: `−${kg} kg`, aciklama: `Trend çizgin ${kg} kg indi. ${benzet}`, ikon: 'terazi', benzet, ilerleme: kiloya(() => kg),
  })),
  { id: 'yuzde-5', aile: 'kilo', ad: '%5', aciklama: 'Başlangıç kilonun %5\'ini verdin: tansiyon ve kan şekerinde ölçülebilir iyileşme eşiği.', ikon: 'kalp', ilerleme: kiloya((bas) => (bas || 0) * 0.05) },
  { id: 'yuzde-10', aile: 'kilo', ad: '%10', aciklama: 'Başlangıç kilonun %10\'unu verdin. Klinik olarak çok değerli bir eşik.', ikon: 'yildiz', ilerleme: kiloya((bas) => (bas || 0) * 0.1) },
  { id: 'hedef-yari', aile: 'kilo', ad: 'Yarı yol', aciklama: 'Hedef kilona giden yolun yarısını geçtin.', ikon: 'yildiz', kalici: true, ilerleme: kiloya(hedefYolu(0.5)) },
  { id: 'hedef-tamam', aile: 'kilo', ad: 'Hedefe ulaştın', aciklama: 'Hedef kilona vardın. Şimdi sıra onu korumakta.', ikon: 'yildiz', kalici: true, ilerleme: kiloya(hedefYolu(1)) },
  { id: 'bel-5', aile: 'beden', ad: 'Bel −5 cm', aciklama: 'Belin ilk ölçüne göre 5 cm inceldi.', ikon: 'mezura', ilerleme: () => { const k = tablo().bel; return { oran: sinirla(k / 5), metin: `${ondalik(Math.max(0, k))}/5 cm` }; } },
  { id: 'bel-10', aile: 'beden', ad: 'Bel −10 cm', aciklama: 'Belin ilk ölçüne göre 10 cm inceldi. Kalbin için de iyi haber.', ikon: 'mezura', ilerleme: () => { const k = tablo().bel; return { oran: sinirla(k / 10), metin: `${ondalik(Math.max(0, k))}/10 cm` }; } },
  { id: 'beden-1', aile: 'beden', ad: 'Bir beden küçüldün', aciklama: 'Favori markanda bir alt bedene geçtin (Beden asistanı).', ikon: 'aski',
    ilerleme: () => { const n = store.get().beden?.kucultme || 0; return { oran: n ? 1 : 0, metin: n ? '' : 'Favori markanda bir alt beden' }; } },
  { id: 'antrenman-1', aile: 'hareket', ad: 'İlk antrenman', aciklama: 'Ev kuvvet programının ilk antrenmanını bitirdin.', ikon: 'vucut',
    ilerleme: () => { const n = tablo().antrenman; return { oran: Math.min(1, n), metin: n ? '' : 'Ölçüm sekmesinden başla' }; } },
  { id: 'antrenman-12', aile: 'hareket', ad: '12 antrenman', aciklama: 'On iki antrenman: kasın kilo verirken korunuyor.', ikon: 'alev', ilerleme: sayac((t) => t.antrenman, 12) },
  { id: 'adim-hedef-7', aile: 'hareket', ad: '7 gün adım hedefi', aciklama: 'Yedi günde adım hedefine ulaştın.', ikon: 'adim', kalici: true, ilerleme: sayac((t) => t.adimGun, 7, 'gün') },
  { id: 'adim-yuzbin', aile: 'hareket', ad: '100 bin adım', aciklama: 'Toplam 100.000 adım attın; yaklaşık 70 kilometre eder.', ikon: 'adim', ilerleme: () => { const n = tablo().adim; return { oran: sinirla(n / 1e5), metin: `${sayi(Math.floor(Math.min(n, 1e5) / 1000))}/100 bin` }; } },
  { id: 'su-7', aile: 'beslenme', ad: '7 gün su hedefi', aciklama: 'Yedi günde su hedefini doldurdun.', ikon: 'damla', kalici: true, ilerleme: sayac((t) => t.su, 7, 'gün') },
  { id: 'protein-7', aile: 'beslenme', ad: '7 gün protein', aciklama: 'Yedi günde protein hedefini tutturdun. Kasın için en iyi destek bu.', ikon: 'yildiz', kalici: true, ilerleme: sayac((t) => t.protein, 7, 'gün') },
  { id: 'tarif-5', aile: 'beslenme', ad: '5 farklı tarif', aciklama: 'Beş farklı tarifi pişirip yazdın.', ikon: 'kitap', ilerleme: sayac((t) => t.tarif.size, 5, 'tarif') },
  { id: 'denge-hafta', aile: 'beslenme', ad: 'Dengeli hafta', aciklama: 'Bir haftanın beş gününde kalori hedefinin çevresinde kaldın.', ikon: 'yildiz', kalici: true, ilerleme: sayac((t) => t.dengeHafta, 5, 'gün') },
  // gizem: kazanılana kadar hiçbir listede adı geçmez, vitrinde yalnız bir soru işareti durur; penceresi ve kutlaması js/turkiyeKutlama.js
  { id: 'tur-81', aile: 'ozel', ad: '81 il', aciklama: "Türkiye'yi baştan sona yürüdün.", ikon: 'yildiz', kalici: true, gizem: true, ilerleme: () => { const t = store.get().turkiye; return { oran: t?.bitti || t?.eski?.tur > 0 ? 1 : 0, metin: '' }; } },
];
// Hamilelik ve emzirmede (kayıt modu) kilo, ölçü ve kalori hedefli rozetler gösterilmez ve kazanılmaz
const gizli = (r, s) => kayitModu(s.profil) && (r.aile === 'kilo' || r.aile === 'beden' || r.id === 'denge-hafta');

export function rozetDurumu() {
  const s = store.get(); T = null; T = tablo();
  try {
    return ROZETLER.filter((r) => !gizli(r, s)).map((r) => {
      const i = r.ilerleme(); const tarih = s.rozetler?.[r.id] || null; const kazanildi = i.oran >= 1 || !!(r.kalici && tarih);
      return { ...r, ...i, kazanildi, tarih };
    }).filter((r) => r.kazanildi || !r.gizem);
  } finally { T = null; }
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
  const yeni = rozetKontrol().filter((r) => !r.gizem); // özel madalyanın kendi kutlaması var
  if (!yeni.length) return;
  const goster = () => {
    if (document.querySelector('.sayfa-arka, .tur-kok')) { setTimeout(goster, 1500); return; }
    titret([30, 60, 30]);
    sayfaAc({ baslik: 'Yeni rozet', sinif: 'as as-rozet rozet-tek', icerik: kutlamaIcerik(yeni[0], yeni.slice(1)) });
  };
  setTimeout(goster, 600);
}
// Madalya görseli; dosya okunamazsa altındaki simge görünür
const gorsel = (r, boy) => `${ikon(r.ikon, 'b')}<img src="./img/rozet/${r.id}.webp" alt="" width="${boy}" height="${boy}" decoding="async" onerror="this.remove()">`;
const kutlamaIcerik = (r, ek = [], { kilitli = false } = {}) => `<div class="rozet-kutlama${kilitli ? ' kilitli' : ''}">
          <div class="rozet-buyuk" style="--rz:url('../img/rozet/${r.id}.webp')">${gorsel(r, 168)}${kilitli ? '' : '<span class="rozet-parla"></span>'}</div>
          <h3>${esc(r.ad)}</h3>
          ${kilitli ? `<p class="ikincil">${esc(r.metin || '')}</p><div class="rozet-yol" style="--o:${Math.round(r.oran * 100)}"></div>` : `<p class="ikincil">${esc(r.aciklama)}</p>`}
          ${ek.length ? `<p class="ikincil kucuk">Ayrıca: ${ek.map((x) => esc(x.ad)).join(', ')}</p>` : ''}
        </div>
        <button class="dugme tam" data-kapat>${kilitli ? 'Kapat' : 'Devam'}</button>`;
// Denetim 8 / C11: o gün kazanılan rozetler (ROZETLER sırasıyla) ve tebrik satırının yazısı ("İlk tam gün rozeti";
// birden çoksa "…, +1 rozet")
export const bugunkuRozetler = (s, gun) => ROZETLER.filter((r) => s.rozetler?.[r.id] === gun).map((r) => r.id);
export function tebrikNedeni(ids = []) {
  const r = ROZETLER.find((x) => x.id === ids[0]);
  return r ? `${r.ad} rozeti${ids.length > 1 ? `, +${ids.length - 1} rozet` : ''}` : '';
}
// Denetim 8 / C11: Bugün'deki tebrik satırı o gün kazanılan rozeti açar (aynı gün kazanılan diğerleri "Ayrıca")
const ozelAc = () => import('./turkiyeKutlama.js').then((m) => m.madalyaAc()).catch(() => {});
export function rozetAc(id) {
  const s = store.get();
  const r = ROZETLER.find((x) => x.id === id);
  if (!r) return;
  if (r.gizem) { ozelAc(); return; }
  const gun = s.rozetler?.[id];
  sayfaAc({ baslik: 'Rozet', sinif: 'as as-rozet rozet-tek', icerik: kutlamaIcerik(r, ROZETLER.filter((x) => x.id !== id && gun && s.rozetler?.[x.id] === gun)) });
}

// K8 metin diyeti: İlerleme'de son kazanılan rozetler (Z2 Özet: 3), yer kalırsa en yakın rozetler; tamamı "Tümü" penceresinde
// kisa (İlerleme rafı): kazanılan rozette tarih yazısı yok (metin standardı, 18 Aralık; tarih "Tümü" penceresinde)
const rozetOge = (r, kisa = false) => `
        <button type="button" class="rozet-oge ${r.kazanildi ? 'kazanildi' : ''}" data-rozet="${r.id}" aria-label="${esc(r.ad)}${r.kazanildi ? ', kazanıldı' : `, ${esc(r.metin)}`}">
          <span class="rozet-daire">${gorsel(r, 72)}</span>
          <b>${esc(r.ad)}</b>
          ${r.kazanildi ? '' : `<i class="rozet-yol" style="--o:${Math.round(r.oran * 100)}"></i>`}
          ${kisa && r.kazanildi ? '' : `<span class="rozet-alt">${r.kazanildi ? (r.tarih ? tarihYaz(r.tarih, true) : 'Kazanıldı') : esc(r.metin)}</span>`}
        </button>`;
// Raftaki madalyaya dokununca büyüğü açılır: kazanıldıysa ne için verildiği, değilse ne kadar kaldığı
export function rozetDokun(e) {
  const x = e.target.closest('[data-rozet]'); if (!x) return false;
  const r = rozetDurumu().find((y) => y.id === x.dataset.rozet); if (!r) return false;
  if (r.gizem) { ozelAc(); return true; }
  sayfaAc({ baslik: r.kazanildi ? 'Rozet' : 'Sıradaki rozet', sinif: `as as-rozet rozet-tek${r.kazanildi ? '' : ' bekleyen'}`, icerik: kutlamaIcerik(r, [], { kilitli: !r.kazanildi }) }); return true;
}
export function rozetRafi({ son: sonSayi = 2 } = {}) {
  const l = rozetDurumu();
  const kazanilan = l.filter((r) => r.kazanildi);
  const son = [...kazanilan].sort((x, y) => String(y.tarih || '').localeCompare(String(x.tarih || ''))).slice(0, sonSayi);
  const yakin = l.filter((r) => !r.kazanildi).sort((x, y) => y.oran - x.oran).slice(0, 3 - son.length);
  return `
    <section class="kart genis" data-tur="rozet">
      <div class="kart-bas">${simgeKutusu('yildiz', 32)}<h2>Rozetler</h2><button class="metin-dugme sag" aria-label="Tümü, ${kazanilan.length}/${l.length}" data-rozet-tum>Tümü</button></div>
      <div class="rozet-raf kisa">${[...son, ...yakin].map((r) => rozetOge(r, true)).join('')}</div>
    </section>`;
}
const GIZLI = '<section class="rozet-dolap" data-aile="ozel"><h3 class="rozet-aile">Özel</h3><div class="rozet-raf"><div class="rozet-oge rozet-gizli"><span class="rozet-daire" aria-hidden="true">?</span><b>Gizli rozet</b><span class="rozet-alt">Kazanan görür</span></div></div></section>';
export function rozetlerAc() {
  const l = rozetDurumu();
  sayfaAc({ baslik: `Rozetler, ${l.filter((r) => r.kazanildi).length}/${l.length}`, sinif: 'tam-boy as as-rozet rozet-vitrin',
    icerik: `${AILELER.map(([id, ad]) => { const x = l.filter((r) => r.aile === id); return x.length ? `<section class="rozet-dolap" data-aile="${id}"><h3 class="rozet-aile">${ad}<span>${x.filter((r) => r.kazanildi).length}/${x.length}</span></h3><div class="rozet-raf">${x.map((r) => rozetOge(r)).join('')}</div></section>` : id === 'ozel' ? GIZLI : ''; }).join('')}<button class="dugme tam" style="margin-top:var(--b-4)" data-kapat>Kapat</button>`,
    onAc: (kok) => kok.addEventListener('click', rozetDokun) });
}
