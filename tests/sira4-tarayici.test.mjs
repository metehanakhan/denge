// Sıra 4 / P0-3 davranış testi, gerçek tarayıcıda: "Bugünün görevi" göstergenin hemen altında, Adım/Su'nun üstünde ve
// kıvrım üstünde (360×640, 390×844, 412×915; yeni ve demo); günün görevleri bitince kart 2 sn içinde kendiliğinden küçülür;
// azaltılmış harekette animasyon yok, küçük hâl doğrudan gelir; metne ve "Nasıl?"a dokununca eski davranış.
// Chrome ya da Edge yoksa atlanır. KOK=<klasör> ile başka bir kopyada (ör. faf9df8) koşturulabilir: eski kodda düşer.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';

const chromeVar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));
const atla = chromeVar ? false : 'Chrome/Edge yok';
let t, js, git, boyut, cdp;
let n = 0;
// Saat 13:15'e sabit (görev sırası saate bağlı, Sıra 3); tarih bugün
const SAAT_BETIGI = `(() => { const G = Date, d = new G(); const fark = new G(d.getFullYear(), d.getMonth(), d.getDate(), 13, 15, 0).getTime() - G.now();
  class S extends G { constructor(...a) { if (a.length) super(...a); else super(G.now() + fark); } static now() { return G.now() + fark; } }
  globalThis.Date = S; })();`;
before(async () => {
  if (atla) return;
  t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 1, kok: process.env.KOK ? resolve(process.env.KOK) : undefined });
  ({ js, git, boyut, cdp } = t);
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: SAAT_BETIGI });
});
after(async () => { await t?.kapat(); });

async function bugunAc(profil, { g = 390, y = 844, tema = 'koyu', hazirla = '' } = {}) {
  await boyut(g, y, 1, true);
  await git(`/?h=${++n}#/daha`);
  await profilYukle(js, profil, tema);
  if (hazirla) await js(hazirla);
  await git(`/?c=${++n}#/bugun`);
  for (let i = 0; i < 40 && !(await js(`return !!document.querySelector('.kalori-gosterge')`)); i++) await bekle(100);
  await js('window.scrollTo(0, 0)'); await bekle(200);
  // İlk boyama yazılımla çizen tarayıcıda 2 sn sürebiliyor ve ölçülen süreye biniyordu: kareler akmaya başlayınca sürer
  await js(`await new Promise((c) => { let o = performance.now(), n = 0; const b = o, k = (x) => { n = x - o < 90 ? n + 1 : 0; o = x; if (n > 12 || x - b > 8000) c(); else requestAnimationFrame(k); }; requestAnimationFrame(k); }); return 1`);
}
// Ekrandaki (görsel) sıra: .bugun-izgara içindeki görünür kartların üst kenarına göre
const yerlesim = () => js(`const bk = [...document.querySelectorAll('.bugun-izgara .bk')].filter((x) => x.offsetParent && !x.querySelector('.plan-satir, .pl-bugun')); // Sıra 6: plan satırı görevin altında (sira6.test.mjs)
  const ad = (x) => x.classList.contains('kutu-ikili') ? 'adimSu' : x.querySelector('.bolum-kalori') ? 'gosterge' : x.querySelector('.gorev-satir') ? 'gorev' : 'diger';
  const l = bk.map((x) => { const r = x.getBoundingClientRect(); return { ad: ad(x), ust: Math.round(r.top + scrollY), alt: Math.round(r.bottom + scrollY) }; }).sort((a, b) => a.ust - b.ust);
  const m = document.querySelector('.alt-menu');
  return { l, pencere: innerHeight, menu: m && getComputedStyle(m).display !== 'none' ? Math.round(m.getBoundingClientRect().top) : innerHeight };`);
// Günün görevlerini gerçek kayıtla tamamla (sayfa açıkken; Bugün yeniden çizilir)
const TAMAMLA = `const { store, anahtar } = await import('/js/store.js'); const P = await import('/js/program.js');
  const a = anahtar(), gg = P.gununGorevleri(a);
  store.guncelle((s) => { const g = s.gunler[a]; g.tamam = true; g.su = 5000; g.adim = 20000; g.sayac = { cay: 2, seker: 0 };
    const o = (id) => [{ id, ad: 'Örnek öğün', por: 'hızlı', k: 300, p: 60, c: 20, f: 8 }];
    g.ogun = { kahvalti: o('s4k'), ogle: o('s4o'), aksam: o('s4a'), ara: [] };
    if (!s.tarti.some((x) => x.t === a)) s.tarti.push({ t: a, kg: s.profil.kilo - 0.2 });
    s.program.isaret = { ...(s.program.isaret || {}), [a]: gg.gorevler.map((x) => x.id) };
    s.program.kutlanan = { ...(s.program.kutlanan || {}), [a]: true };
    for (const x of gg.gorevler) { const k = x.kontrol || ''; if (k.startsWith('kart:')) { s.gorulenKart.push(k.slice(5)); s.gorulenKartTarih = { ...(s.gorulenKartTarih || {}), [k.slice(5)]: a }; }
      if (k === 'olcu4') s.olcum.push({ t: a, boyun: 44, bel: 118, karin: 120, kalca: 122 });
      if (k === 'antrenman') s.antrenman = { ...(s.antrenman || {}), gecmis: [...(s.antrenman?.gecmis || []), { t: a, sn: 900 }] }; } });
  return P.gununGorevleri(a).gorevler.filter((x) => !P.gorevTamam(x, a)).length;`;

// Piksel ölçümleri ürünün yazı tipiyle (Onest) anlamlı; yüklenmemişse (CI'da yedek yazı tipi ~%17 geniş) test atlanır ve nedeni yazılır.
const onestDurumu = () => js(`return document.fonts.check('400 16px Onest') && document.fonts.check('600 16px Onest') ? '' : [...document.fonts].map((f) => f.family + ':' + f.status).join(', ') || 'yazı tipi yok';`);
for (const [g, y] of [[360, 640], [390, 844], [412, 915]]) {
  test(`P0-3 ${g}×${y}: görev kartı göstergeden hemen sonra, Adım/Su'dan önce ve kıvrım üstünde (yeni, demo; iki tema)`, { skip: atla, timeout: 90000 }, async (ctx) => {
    for (const profil of ['yeni', 'demo']) for (const tema of ['koyu', 'acik']) {
      await bugunAc(profil, { g, y, tema });
      const yt = process.env.CI ? 'Linux CI: metin genişliği Windows/Android ölçümünden ~%17 geniş (Onest yüklü iken bile; 7 Aralık, koşu 47760162212); piksel kapısı yerelde koşar' : await onestDurumu(); if (yt) { ctx.skip(yt); return; }
      const { l, pencere, menu } = await yerlesim();
      const i = l.findIndex((x) => x.ad === 'gosterge');
      assert.deepEqual(l.slice(i, i + 3).map((x) => x.ad), ['gosterge', 'gorev', 'adimSu'], `${profil} ${tema}: ${JSON.stringify(l.slice(0, 5))}`);
      const gk = l[i + 1];
      assert.ok(gk.ust < pencere, `${profil} ${tema}: kartın üstü ${gk.ust} < pencere ${pencere}`);
      // Alt menünün üstünde en az sayaç ve görevin ilk satırı görünür (en dar durum: 360×640 Gün, rozet satırı ve
      // öğrenme ipucu olan gün, iki satırlı görev: kartın alt 26 px'i menünün altında kalıyor; rapora yazıldı)
      assert.ok(menu - gk.ust >= 44, `${profil} ${tema}: menünün üstünde ${menu - gk.ust} px görünüyor`);
      // 22 Aralık, üç durak: kart Adım/Su kutularından alçak; simge ve işaret üst köşelerde, görev adı altlarında
      assert.ok(gk.alt - gk.ust <= 164, `${profil} ${tema}: yükseklik ${gk.alt - gk.ust}`);
      const hiza = await js(`const k = document.querySelector('.gorev-satir'), r = (s) => k.querySelector(s).getBoundingClientRect();
        const s = r('.gs-simge'), m = r('.gs-metin b'), i = r('.gorev-isaret'), p = r('.gk.simdi'), tasma = [...k.querySelectorAll('.gk')].some((x) => x.scrollWidth > x.clientWidth + 1); return { ust: Math.max(s.bottom, i.bottom) <= m.top + 1, isaretSagda: p.right - i.right < 20, tasma };`);
      assert.deepEqual(hiza, { ust: true, isaretSagda: true, tasma: false }, `${profil} ${tema}`);
    }
  });
}

test('P0-3: görevler bitince kart 2 sn içinde kendiliğinden küçülür (küçülme sınıfı gelir, yükseklik azalır)', { skip: atla, timeout: 60000 }, async () => {
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await bugunAc('yeni');
  const t0 = Date.now();
  assert.equal(await js(TAMAMLA), 0, 'görevlerin hepsi tamamlandı');
  for (let i = 0; i < 20 && !(await js(`return !!document.querySelector('.gorev-satir.bitti')`)); i++) await bekle(25);
  const ilk = await js(`const k = document.querySelector('.gorev-satir'); return { sinif: k.className, h: k.getBoundingClientRect().height, gecis: getComputedStyle(k.querySelector('.gb-dugme')).transitionDuration };`);
  assert.match(ilk.sinif, /\bbitti\b/);
  assert.doesNotMatch(ilk.sinif, /\bkucuk\b/, 'tamamlanır tamamlanmaz tam hâl ("tamam" okunur)');
  assert.notEqual(ilk.gecis.split(',')[0].trim(), '0s', 'geçiş var');
  let ne = null;
  while (Date.now() - t0 < 2000) { if (await js(`return document.querySelector('.gorev-satir').classList.contains('kucuk')`)) { ne = Date.now() - t0; break; } await bekle(40); }
  assert.ok(ne != null && ne < 2000, `küçülme sınıfı 2 sn içinde geldi (${ne} ms)`);
  await bekle(600);
  const son = await js(`return document.querySelector('.gorev-satir').getBoundingClientRect().height`);
  assert.ok(son < ilk.h - 8, `kart küçüldü (${Math.round(ilk.h)} → ${Math.round(son)} px)`);
  // Yeniden çizim (su ekleme) küçük hâli korur, yeniden büyüyüp küçülmez
  await js(`const { store, anahtar } = await import('/js/store.js'); store.guncelle((s) => { s.gunler[anahtar()].su += 200; });`);
  await bekle(60);
  assert.match(await js(`return document.querySelector('.gorev-satir').className`), /\bkucuk\b/);
});

test('P0-3: azaltılmış harekette animasyon yok, küçük hâl doğrudan gösterilir', { skip: atla, timeout: 60000 }, async () => {
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  try {
    await bugunAc('demo');
    assert.equal(await js(TAMAMLA), 0);
    for (let i = 0; i < 20 && !(await js(`return !!document.querySelector('.gorev-satir.bitti')`)); i++) await bekle(25);
    const d = await js(`const k = document.querySelector('.gorev-satir'); const st = (el) => getComputedStyle(el);
      return { sinif: k.className, kucul: k.hasAttribute('data-kucul'), gecis: [k, k.querySelector('.gs-simge'), k.querySelector('.gb-dugme'), k.querySelector('.gun-madalya')].map((x) => st(x).transitionDuration) };`);
    assert.match(d.sinif, /\bbitti kucuk\b/, 'ilk çizimde küçük');
    assert.equal(d.kucul, false, 'zamanlayıcı yok');
    for (const x of d.gecis) assert.ok(x.split(',').every((v) => parseFloat(v) === 0), `geçiş süresi 0 (${x})`);
  } finally {
    await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  }
});

test('P0-3: dokununca eski davranış: "Nasıl?" anlatımı, metin görevin işini açar', { skip: atla, timeout: 60000 }, async () => {
  await bugunAc('demo');
  const nasil = await js(`return !!document.querySelector('.gorev-satir [data-gorev-nasil]')`);
  if (nasil) {
    await js(`document.querySelector('.gorev-satir [data-gorev-nasil]').click()`);
    // Anlatım tembel yüklenir (hikâye modülü ve resimleri); sabit 900 ms yerine en çok 5 sn beklenir
    let a = false;
    for (let i = 0; i < 50 && !(a = await js(`return !!document.querySelector('.hikaye, .sayfa, [role="dialog"]')`)); i++) await bekle(100);
    assert.ok(a, 'Nasıl? anlatımı açıldı');
  }
  await bugunAc('yeni');
  // Yeni profilde sıradaki görev bir bilgi kartı ("… kartını oku"): metne dokununca kart (hikâye) açılır
  const ne = await js(`const b = document.querySelector('.gorev-satir .gs-metin'); b.click(); return b.dataset.gorevEylem ?? b.dataset.program ?? null;`);
  let acik = false;
  for (let i = 0; i < 30 && !(acik = await js(`return !!document.querySelector('.hikaye, .sayfa, [role="dialog"]')`)); i++) await bekle(100);
  assert.ok(acik, `görev kartı açıldı (${ne}; ${await js(`return [...document.body.children].map((x) => x.className).join(' | ')`)})`);
});
