// Görünüm denetimi (kullanıcı, 3 Aralık: "üst üste binen yazılar ve buna benzer hatalar"): her ekranda görünen
// yazı parçalarının ekran kutularını karşılaştırır; iki farklı öğenin yazısı üst üste biniyorsa ya da sayfa yatayda
// taşıyorsa raporlar. Pencere sayfa boyu kadar uzatılır (yapışkan başlık ve alt menü kaydırma yanılgısı vermesin).
//   node tools/binme-tarama.mjs            (telefon ve tablet, Gece ve Gün; ana 5 ekran + ölçüm modu, yemek ekle)
// Duman testi de BINME_JS'i kullanır.
export const BINME_JS = `(() => {
  const parcalar = [];
  const yuru = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? 1 : 2) });
  for (let n = yuru.nextNode(); n; n = yuru.nextNode()) {
    const e = n.parentElement;
    if (!e || e.closest('script, style, title, .gizli-metin, [hidden], [aria-hidden="true"] .sr, .tur-kok, details:not([open]) > :not(summary)')) continue; // kapalı <details> içeriği görünmez (Chrome yine de kutu verir)
    const st = getComputedStyle(e);
    if (st.visibility === 'hidden' || st.opacity === '0' || st.display === 'none') continue;
    const r = document.createRange(); r.selectNodeContents(n);
    // Taşması kesilen (overflow: hidden, … ile kırpılan) atalar varsa kutu onlara kırpılır
    const kirp = (k) => { let x = { left: k.left, right: k.right, top: k.top, bottom: k.bottom }; for (let a = e; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (s.overflowX !== 'visible' || s.overflowY !== 'visible') { const b = a.getBoundingClientRect(); x = { left: Math.max(x.left, b.left), right: Math.min(x.right, b.right), top: Math.max(x.top, b.top), bottom: Math.min(x.bottom, b.bottom) }; } } return { ...x, width: x.right - x.left, height: x.bottom - x.top }; };
    for (const k0 of r.getClientRects()) { const k = kirp(k0); if (k.width > 2 && k.height > 2) parcalar.push({ e, k, t: n.textContent.trim().slice(0, 40) }); }
  }
  // Görünmeyen (opaklığı sıfır bir atadaki) öğeleri ele
  const gorunur = (e) => { for (let x = e; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (s.opacity === '0' || s.visibility === 'hidden' || s.display === 'none') return false; } return true; };
  // Üstü başka bir katmanla (alt sayfa, menü) örtülen yazılar sayılmaz: parçanın ortası o öğeye düşmeli
  const ustte = (x) => { const o = document.elementFromPoint((x.k.left + x.k.right) / 2, (x.k.top + x.k.bottom) / 2); return !!o && (o === x.e || x.e.contains(o) || o.contains(x.e)); };
  const p = parcalar.filter((x) => gorunur(x.e) && ustte(x));
  const ad = (e) => (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : e.tagName.toLowerCase());
  const sorun = new Set();
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) {
    const a = p[i], b = p[j];
    if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const w = Math.min(a.k.right, b.k.right) - Math.max(a.k.left, b.k.left);
    const h = Math.min(a.k.bottom, b.k.bottom) - Math.max(a.k.top, b.k.top);
    if (w > 3 && h > Math.min(a.k.height, b.k.height) * 0.25) sorun.add('binme: ' + ad(a.e) + ' "' + a.t + '" × ' + ad(b.e) + ' "' + b.t + '"');
  }
  const tasma = document.documentElement.scrollWidth - innerWidth;
  if (tasma > 1) sorun.add('yatay taşma: ' + tasma + ' px');
  return [...sorun];
})()`;

if (process.argv[1]?.endsWith('binme-tarama.mjs')) {
  const { tarayiciAc, bekle } = await import('./tarayici.mjs');
  const CIHAZ = [{ ad: 'telefon', g: 390, y: 844, mobil: true }, { ad: 'tablet', g: 1280, y: 800, mobil: false }];
  const EKRAN = [
    ...['bugun', 'ogunler', 'vucut', 'ilerleme', 'daha'].map((r) => ({ ad: r, rota: r })),
    { ad: 'olcum-ogren', rota: 'vucut', js: `const m = await import('/js/olcumModu.js'); m.olcumAc('bel'); await new Promise((r) => setTimeout(r, 600)); document.querySelector('[data-om-nasil]')?.click();` },
    { ad: 'olcum-olc', rota: 'vucut', js: `const m = await import('/js/olcumModu.js'); m.olcumAc('bel', { liste: ['bel', 'karin', 'kalca', 'boyun'] });` },
    { ad: 'yemek-ekle', rota: 'ogunler', js: `const m = await import('/js/yemekSec.js'); m.yemekEkleAc({ tarih: (await import('/js/store.js')).anahtar(), ogun: 'ogle' });` },
    { ad: 'porsiyon', rota: 'ogunler', js: `const m = await import('/js/yemekSec.js'); m.porsiyonAc(m.besinBul('tavuk-gogsu-izgara'), { tarih: (await import('/js/store.js')).anahtar(), ogun: 'aksam' });` },
    { ad: 'hizli-ekle', rota: 'bugun', js: `(await import('/js/hizliEkle.js')).hizliEkleAc();` },
    { ad: 'olcum-sonuc', rota: 'vucut', js: `const m = await import('/js/olcumModu.js'); m.olcumAc('bel', { liste: ['bel', 'karin', 'kalca', 'boyun'] }); await new Promise((r) => setTimeout(r, 700)); document.querySelector('[data-om-kaydet]').click();` },
    { ad: 'takvim', rota: 'bugun', js: `const u = await import('/js/ui.js'); u.takvimAc({ max: (await import('/js/store.js')).anahtar() });` },
    { ad: 'haftalik-ozet', rota: 'bugun', js: `const m = await import('/js/program.js'); m.haftaOzetiAc((await import('/js/store.js')).anahtar(), { isaretle: false });` },
    { ad: 'kart-pencere', rota: 'bugun', js: `(await import('/js/hikaye.js')).hikayeAcId('sozluk-trend');` },
    { ad: 'profil', rota: 'daha', js: `document.querySelector('[data-e="profil"]').click();` },
  ];
  let toplam = 0;
  for (const c of CIHAZ) for (const tema of ['koyu', 'acik']) {
    const t = await tarayiciAc({ genislik: c.g, yukseklik: c.y, mobil: c.mobil });
    await t.git('/#/bugun'); await bekle(500);
    await t.js(`const { store } = await import('/js/store.js'); const m = await import('/js/demo.js'); const v = m.demoVeri(); v.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; v.profil.tema = '${tema}'; store.iceAktar(JSON.stringify(v));`);
    for (const e of EKRAN) {
      await t.git(`/?b=${e.ad}#/${e.rota}`); await bekle(900);
      if (e.js) { await t.js(e.js); await bekle(900); }
      // Sayfa boyu kadar uzun pencere (alt sayfalarda kendi kaydırma alanı da açılsın)
      const h = await t.js(`const g = [...document.querySelectorAll('.sayfa-govde')].pop(); return Math.max(document.documentElement.scrollHeight, g ? g.scrollHeight + 200 : 0)`);
      await t.boyut?.(c.g, Math.min(6000, Math.max(c.y, h)), 2, c.mobil); await bekle(500);
      const k = await t.js(`return ${BINME_JS}`);
      toplam += k.length;
      console.log(`${c.ad} · ${tema} · ${e.ad}: ${k.length ? k.length + ' sorun' : 'temiz'}`);
      for (const x of k) console.log('   ' + x);
      await t.boyut?.(c.g, c.y, 2, c.mobil);
    }
    await t.kapat();
  }
  console.log(toplam ? `\n${toplam} sorun` : '\nSorun yok');
  process.exit(toplam ? 1 : 0);
}
