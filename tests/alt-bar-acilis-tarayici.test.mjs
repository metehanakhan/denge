// 23 Aralık 2026, kullanıcının telefonunda gördükleri: sayfa alt barın altından akıyordu, Mebran'ın açılışında Su kutusunun
// yazısı bardakların altındaydı, sayfa iki parmakla yakınlaşıyordu. Yapay demo profili; Chrome ya da Edge yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';
import { OLC } from '../tools/ust-uste.mjs';

const chromeVar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));
const atla = chromeVar ? false : 'Chrome/Edge yok';
let t, js, git, cdp, n = 0;
before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 394, yukseklik: 875, olcek: 1 }); ({ js, git, cdp } = t); await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); });
after(async () => { await t?.kapat(); });
// Kenardan kenara telefon: üstte 45, altta 20 px pay
const ac = async (rota, { tema = 'koyu', yazi = 100, bos = true } = {}) => {
  await git(`/?h=${++n}#/daha`); await profilYukle(js, 'demo', tema);
  await js(`const { store, anahtar, gun } = await import('/js/store.js'); const R = await import('/js/rozet.js'); store.guncelle((s) => { s.mebra = { ilk: '2026-01-01' }; s.rozetler = Object.fromEntries(R.ROZETLER.map((r) => [r.id, '2026-11-01'])); if (${bos}) { const g = gun(anahtar()); g.su = 0; g.ogun = { kahvalti: [], ogle: [], aksam: [], ara: [] }; } });`);
  await git(`/?c=${++n}#/${rota}`);
  await js(`const k = document.documentElement.style; k.fontSize = '${yazi}%'; k.setProperty('--yedek-ust', '45px'); k.setProperty('--yedek-alt', '20px');`); await bekle(300);
};
const SOHBET = "const T = await import('/js/mebraTop.js'); const W = (ms) => new Promise((r) => setTimeout(r, ms)); for (let i = 0; i < 140 && (T.T.durum !== 'kose' || T.T.mesgul); i++) await W(100); await T.sohbetiAc(); await W(1300);";

test('alt bar iki temada ekranın dibine oturur, zemini dolu; altında ve yanında sayfa görünmez, sayfanın sonu barın üstünde biter', { skip: atla, timeout: 90000 }, async () => {
  for (const tema of ['koyu', 'acik']) for (const rota of ['bugun', 'ogunler', 'ilerleme', 'vucut']) {
    await ac(rota, { tema });
    const r = await js(`const b = document.querySelector('.alt-menu'), k = b.getBoundingClientRect(), s = getComputedStyle(b); const alt = [];
      for (const oran of [0.3, 0.6, 1]) { scrollTo(0, (document.scrollingElement.scrollHeight - innerHeight) * oran); await new Promise((c) => setTimeout(c, 120));
        for (const x of [2, 60, 197, 330, 392]) for (const y of [innerHeight - 2, innerHeight - 16, k.top + 40]) { const e = document.elementFromPoint(x, y); if (!b.contains(e)) alt.push([x, Math.round(y), e?.className]); } }
      const son = [...document.querySelectorAll('#icerik > *')].filter((e) => e.getBoundingClientRect().height).at(-1).getBoundingClientRect().bottom;
      return { kutu: [k.left, k.right, k.bottom], W: innerWidth, H: innerHeight, zemin: s.backgroundColor, ust: k.top, son, alt };`);
    assert.deepEqual(r.kutu, [0, r.W, r.H], `${tema} ${rota}`);
    assert.match(r.zemin, /^rgb\(/, 'saydam değil'); assert.deepEqual(r.alt, [], `${tema} ${rota}`);
    assert.ok(r.son <= r.ust, `${tema} ${rota}: sayfa sonu ${r.son} barın üstünde (${r.ust})`);
  }
});

test('Mebran açılışı: hiçbir yazı üst üste binmez (%100 ve %130), telefon boyunda kaydırmadan sığar', { skip: atla, timeout: 90000 }, async () => {
  for (const tema of ['koyu', 'acik']) for (const yazi of [100, 130]) {
    await ac('bugun', { tema, yazi }); await js(SOHBET);
    assert.deepEqual(await js(OLC), [], `${tema} %${yazi}`);
    const r = await js(`const a = document.querySelector('.mb-akis'), k = [...document.querySelectorAll('.mb-ac-kutular button, .mb-rh-konu')].map((e) => e.getBoundingClientRect()).filter((q) => q.width); return { tasan: a.scrollHeight - a.clientHeight, dar: k.filter((q) => q.height < 44).length, yan: k.filter((q) => q.width > innerWidth).length, durum: document.querySelectorAll('.mb-sohbet .mb-durum-yazi').length };`);
    if (yazi === 100) assert.ok(r.tasan <= 1, `sığmıyor: ${r.tasan} px`);
    assert.deepEqual([r.dar, r.yan, r.durum], [0, 0, 1], JSON.stringify(r));
  }
});

test('Mebran açılışı: + suyu yazar ve su yükselir, − geri alır; hedef dolunca "Tamam"', { skip: atla, timeout: 60000 }, async () => {
  await ac('bugun'); await js(SOHBET);
  const oku = () => js(`const { store, anahtar } = await import('/js/store.js'); await new Promise((c) => setTimeout(c, 900)); const k = document.querySelector('.mb-ac-su'); return { su: store.get().gunler[anahtar()].su, yazi: k.querySelector('b').textContent, boy: -k.querySelector('.mb-ac-dalga').getBoundingClientRect().top, az: k.querySelector('.mb-ac-su-d button').hidden };`);
  const bas = (sec, kez = 1) => js(`for (let i = 0; i < ${kez}; i++) { document.querySelector('.mb-ac-su-d button:${sec}-child').click(); await new Promise((c) => setTimeout(c, 120)); }`);
  const a = await oku(); assert.equal(a.su, 0); assert.equal(a.az, true);
  await bas('last', 2); const b = await oku(); assert.ok(b.su > 0 && +b.yazi === +a.yazi - 2 && b.boy > a.boy && !b.az, JSON.stringify([a, b]));
  await bas('first', 2); const c = await oku(); assert.deepEqual([c.su, c.yazi, c.az], [0, a.yazi, true]);
  await bas('last', +a.yazi); assert.equal((await oku()).yazi, 'Tamam');
});

test('sayfa iki parmakla yakınlaşmaz (ana ekran, alt sayfa, Mebran); kural kalkınca yakınlaşır (deneme gerçek)', { skip: atla, timeout: 90000 }, async () => {
  // Gerçek iki parmak: Input.synthesizePinchGesture başsız Chrome'da sade sayfayı bile yakınlaştırmıyor
  const kistir = async () => {
    const p = (d) => [{ x: 197, y: 420 - d, id: 0 }, { x: 197, y: 420 + d, id: 1 }];
    await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: p(40) });
    for (let d = 45; d <= 200; d += 8) { await cdp('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: p(d) }); await bekle(16); }
    await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await bekle(300);
    return js('return Math.round(visualViewport.scale * 100) / 100;');
  };
  await ac('bugun'); assert.equal(await kistir(), 1, 'Bugün');
  await js("(await import('/js/sayfalar.js')).suAc?.((await import('/js/store.js')).anahtar());"); await bekle(600); assert.equal(await kistir(), 1, 'alt sayfa');
  await ac('bugun'); await js(SOHBET); assert.equal(await kistir(), 1, 'Mebran');
  await ac('bugun'); await js("document.head.insertAdjacentHTML('beforeend', '<style>* { touch-action: auto !important; }</style>');"); await bekle(200); assert.ok(await kistir() > 1.2, 'karşı deneme');
});

test('Bugün: Türkiye turu, Bahçem ve ayın hikâyesi adı ve canlı bilgisiyle açılan alanlar; her biri bir kez var ve kendi ekranını açar', { skip: atla, timeout: 90000 }, async () => {
  for (const yazi of [100, 130]) {
    await ac('bugun', { yazi });
    const r = await js(`for (let i = 0; i < 40 && document.querySelectorAll('.kesif .ks').length < 2; i++) await new Promise((c) => setTimeout(c, 100));
      return [...document.querySelectorAll('.kesif .ks')].map((e) => { const k = e.getBoundingClientRect(), y = e.querySelector('.ks-yazi').getBoundingClientRect(), d = e.querySelector('.ks-dip')?.getBoundingClientRect(); return { x: e.dataset.kesif, ad: e.querySelector('b').textContent, canli: e.querySelector('.ks-yazi span, .ks-hap')?.textContent, sigar: y.bottom <= (d ? d.top : k.bottom) && y.right <= k.right, isaret: !!e.querySelector('.ks-ac') }; });`);
    assert.deepEqual(r.map((x) => x.x), ['turkiye', 'bahce', 'hikaye']); assert.equal(r[0].ad, 'Türkiye turu'); assert.equal(r[1].ad, 'Bahçem'); assert.match(r[2].ad, /hikâyen$/);
    for (const x of r) assert.ok(x.canli && x.sigar && x.isaret, `%${yazi} ${JSON.stringify(x)}`);
    assert.equal(await js("return document.querySelectorAll('#icerik [data-kesif=turkiye]').length;"), 1);
    assert.deepEqual(await js("const l = [...document.querySelectorAll('.kesif .ks img')]; await Promise.all(l.map((i) => i.decode().catch(() => {}))); return l.map((i) => i.naturalWidth > 0);"), [true, true], 'Bahçem ve ay sahnesi çizilir');
  }
  for (const [ad, sec] of [['turkiye', '.tt-harita, .tt-sahne, .tn-resim'], ['bahce', '.bh-yer-kutu, .bh-sahne'], ['hikaye', '.hy-sahne']]) {
    await ac('bugun');
    assert.ok(await js(`for (let i = 0; i < 40 && !document.querySelector('[data-kesif=${ad}]'); i++) await new Promise((c) => setTimeout(c, 100)); document.querySelector('[data-kesif=${ad}]').click();
      for (let i = 0; i < 40; i++) { await new Promise((c) => setTimeout(c, 100)); if ([...document.querySelectorAll('${sec}')].some((e) => !e.closest('.kesif'))) return true; } return false;`), ad);
  }
});

test('artı menüsü: Türkiye turu düğmesi canlı yolu gösterir ve turu açar; eski düğmeler yerinde', { skip: atla, timeout: 60000 }, async () => {
  for (const yazi of [100, 130]) {
    await ac('bugun', { yazi });
    const r = await js(`document.querySelector('.menu-arti').click(); await new Promise((c) => setTimeout(c, 1200)); const s = [...document.querySelectorAll('.sayfa')].at(-1); return { yazi: s.innerText, tur: !!s.querySelector('.hz-tur'), sorun: 0 };`);
    for (const ad of ['Yemek', 'Su', 'Kilo', 'Hareket', 'Ölçü', 'Bu ürüne bak', 'Türkiye turu', 'Bugün dışarıda yiyeceğim']) assert.ok(r.yazi.includes(ad), ad);
    assert.ok(r.tur); assert.deepEqual(await js(OLC), [], `%${yazi}`);
  }
  assert.ok(await js(`document.querySelector('.hz-tur .hz-dugme').click(); for (let i = 0; i < 40; i++) { await new Promise((c) => setTimeout(c, 100)); if (document.querySelector('.tt-harita, .tt-ekran, .tn-resim, [class*="tt-har"]')) return true; } return [...document.querySelectorAll('.sayfa')].map((e) => e.className);`) === true);
});
