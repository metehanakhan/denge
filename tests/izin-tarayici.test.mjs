// Gerçek tarayıcıda (sahte Android eklentileriyle): izin bir kez istenir, "Şimdi değil" ve ret yeniden açılışta da korunur.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));
const { tarayiciAc, bekle } = CHROME ? await import('../tools/tarayici.mjs') : {};
const TEL = (bildirim = 'prompt', cevap = 'denied') => `window.__istek = []; window.__durum = '${bildirim}';
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { LocalNotifications: { checkPermissions: async () => ({ display: window.__durum }), requestPermissions: async () => { window.__istek.push('bildirim'); window.__durum = '${cevap}'; return { display: '${cevap}' }; }, getPending: async () => ({ notifications: [] }), schedule: async () => { window.__istek.push('kuruldu'); }, cancel: async () => {}, addListener: async () => ({ remove() {} }) } } };`;
const SAYFA = `[...document.querySelectorAll('.sayfa-arka:not(.kapaniyor) .sayfa')].at(-1)`;
const zamanla = `const b = await import('/js/bildirim.js'); window.__z = b.zamanlayiciBildirimi(60, 'Çay'); await new Promise((r) => setTimeout(r, 900));`;

test('izin akışı', { skip: !CHROME && 'Chrome yok' }, async (tt) => {
  const { profilYukle } = await import('../tools/profiller.mjs');
  const t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 1 });
  try {
    await t.git('/?a=1#/bugun'); await profilYukle(t.js, 'demo');
    await tt.test('zamanlayıcı: önce neden, "Şimdi değil" sistemi hiç açmaz, yeniden açılışta da sorulmaz', async () => {
      await t.git('/?a=2#/bugun');
      const ilk = await t.js(`${TEL()} ${zamanla} const s = ${SAYFA}; const m = s?.textContent || ''; s?.querySelector('.iz-sor [data-kapat]').click(); await window.__z; return { m, istek: window.__istek };`);
      assert.match(ilk.m, /haber vereyim/); assert.deepEqual(ilk.istek, []);
      await t.git('/?a=3#/bugun');
      const iki = await t.js(`${TEL()} ${zamanla} await window.__z; return { sayfa: !!${SAYFA}, istek: window.__istek };`);
      assert.deepEqual(iki, { sayfa: false, istek: [] });
    });
    await tt.test('Hatırlatmalar: Kaydet bir kez sorar; ret sonrası Kaydet sormaz, "Aç" satırı durur', async () => {
      await t.git('/?a=4#/daha');
      const AC = `const d = await import('/js/views/daha.js'); await d.hatirlatmaAc(); await new Promise((r) => setTimeout(r, 400));`, KAYDET = `${SAYFA}.querySelector('[data-kaydet]').click(); await new Promise((r) => setTimeout(r, 700));`;
      const r = await t.js(`const { store } = await import('/js/store.js'); store.sessiz((s) => { delete s.izin; delete s.hatirlatma; }); ${TEL()} ${AC} const once = !!${SAYFA}.querySelector('[data-ht-ac]'); ${KAYDET} const bir = [...window.__istek]; const acik = !!${SAYFA}; await d.hatirlatmaAc(); await new Promise((r) => setTimeout(r, 400)); const satir = !!${SAYFA}.querySelector('[data-ht-ac]'); ${KAYDET} return { once, bir, acik, satir, son: window.__istek, kayit: !!store.get().hatirlatma };`);
      assert.deepEqual(r, { once: false, bir: ['bildirim'], acik: false, satir: true, son: ['bildirim'], kayit: true });
    });
    await tt.test('Mebran hatırlatma açınca izin bir kez istenir; kapatınca ve "Şimdi değil"den sonra istenmez', async () => {
      await t.git('/?a=8#/bugun');
      const r = await t.js(`const { store } = await import('/js/store.js'); store.sessiz((s) => { delete s.izin; delete s.hatirlatma; }); ${TEL('prompt', 'granted')}
        const E = await import('/js/mebraEylem.js'), H = E.hatirlatmaAyarlari(store.get()); const yap = async (acik) => { const y = structuredClone(H); for (const k in y) y[k].acik = acik; const c = E.eylemUygula({ tur: 'hatirlatma', yeni: y }); await new Promise((r) => setTimeout(r, 900)); return c.tamam && !!${SAYFA}; };
        const kapat = await yap(false), ac = await yap(true); const m = ${SAYFA}?.textContent || ''; ${SAYFA}?.querySelector('.iz-sor [data-kapat]').click(); await new Promise((r) => setTimeout(r, 600));
        await yap(false); const yine = await yap(true); return { kapat, ac, m, yine, istek: window.__istek, acik: store.get().hatirlatma.tarti.acik };`);
      assert.match(r.m, /Hatırlatman saatinde/); delete r.m; assert.deepEqual(r, { kapat: false, ac: true, yine: false, istek: [], acik: true });
    });
    await tt.test('İzinler ekranı: kapalı olan buradan açılır, durum yerinde değişir', async () => {
      await t.git('/?a=5#/daha');
      const r = await t.js(`${TEL('prompt', 'granted')} document.querySelector('[data-e="izinler"]').click(); await new Promise((r) => setTimeout(r, 1200)); const q = () => ${SAYFA}.querySelector('[data-iz-satir="bildirim"]').dataset.durum; const once = q(); ${SAYFA}.querySelector('[data-iz="bildirim"]').click(); await new Promise((r) => setTimeout(r, 900)); return { once, sonra: q(), istek: window.__istek };`);
      assert.equal(r.once, 'sor'); assert.equal(r.sonra, 'acik'); assert.equal(r.istek[0], 'bildirim'); assert.ok(r.istek.includes('kuruldu'), 'izin gelince hatırlatmalar hemen kurulur');
    });
    await tt.test('barkod: ilk kez kamera dokunmadan istenmez; ret sonrası yeniden açınca istenmez', async () => {
      await t.git('/?a=6#/ogunler');
      const KAM = `window.__k = 0; navigator.permissions.query = async () => ({ state: 'prompt' }); navigator.mediaDevices.getUserMedia = async () => { window.__k++; throw Object.assign(new Error('x'), { name: 'NotAllowedError' }); };`, AC = `(await import('/js/yemekSec.js')).barkodAc({ tarih: '2026-12-24', ogun: 'ogle' }); await new Promise((r) => setTimeout(r, 600));`;
      const r = await t.js(`${KAM} ${AC} const a = window.__k; ${SAYFA}.querySelector('[data-bk-ilk]').click(); await new Promise((r) => setTimeout(r, 500)); const b = window.__k; const foto = !!${SAYFA}.querySelector('[data-bk-foto]'); ${SAYFA}.querySelector('[data-kapat]').click(); await new Promise((r) => setTimeout(r, 500)); ${AC} return { a, b, foto, c: window.__k, yol: !!${SAYFA}.querySelector('[data-bk-ac]') };`);
      assert.deepEqual(r, { a: 0, b: 1, foto: true, c: 1, yol: true });
    });
    await tt.test('web: saat gelince ekranda haber verir, kayıt girilince vermez', async () => {
      await t.git('/?a=7#/bugun');
      const r = await t.js(`const { store, anahtar } = await import('/js/store.js'); const W = await import('/js/webBildirim.js');
        store.sessiz((s) => { s.hatirlatma = { tarti: { acik: true, saat: '08:00' }, ogle: { acik: false }, aksam: { acik: false }, haftalik: { acik: false }, olcu: { acik: false }, su: { acik: false } }; s.tarti = s.tarti.filter((x) => x.t !== anahtar()); s.program = { aktif: false }; });
        const sabah = new Date(); sabah.setHours(7, 0, 0, 0); const b = W.webPlanla(sabah); await W.goster(b); const m = document.querySelector('.bildirim.gorunur')?.textContent;
        store.sessiz((s) => { s.tarti.push({ t: anahtar(), kg: 80 }); }); const c = W.webPlanla(sabah); return { bas: b.baslik, m, sonra: c && c.zaman.getDate() !== b.zaman.getDate() };`);
      assert.equal(r.bas, 'Tartı zamanı'); assert.match(r.m, /Tartı zamanı/); assert.equal(r.sonra, true);
    });
    // iPhone'da ana ekrandaki uygulama, sahte sunucuyla: tek pencere, ne gittiği yazılı; sunucuya yalnız adres ve saat; kapatınca silinir
    const IPH = (izin = 'default', cevap = 'granted') => `Object.defineProperty(navigator, 'userAgent', { value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1', configurable: true }); Object.defineProperty(navigator, 'standalone', { value: true, configurable: true });
      window.__n = '${izin}'; window.__istek = 0; window.__ag = []; window.__ab = null; window.Notification = { get permission() { return window.__n; }, requestPermission: async () => { window.__istek++; return (window.__n = '${cevap}'); } };
      const kayit = { pushManager: { getSubscription: async () => window.__ab, subscribe: async (o) => (window.__ab = { endpoint: 'https://web.push.apple.com/deneme-adresi', options: o, unsubscribe: async () => { window.__ab = null; return true; } }) } };
      Object.defineProperty(navigator, 'serviceWorker', { value: { ready: Promise.resolve(kayit), getRegistration: async () => kayit, addEventListener() {} }, configurable: true });
      const asil = window.fetch; window.fetch = (u, o) => (String(u).startsWith('https://deneme.supabase.co') ? (window.__ag.push([String(u).split('/').pop(), JSON.parse(o.body), Object.keys(o.headers).join()]), Promise.resolve(new Response('1'))) : asil(u, o));
      const { store } = await import('/js/store.js'), P = await import('/js/webPush.js'), D = await import('/js/views/daha.js'); P.pushSunucusu({ adres: 'https://deneme.supabase.co', anahtar: 'sb_publishable_x', imza: 'BAAA' }); const dur = (n) => new Promise((r) => setTimeout(r, n));`;
    await tt.test('iPhone: kapalıyken bildirim tek onayla kurulur, sunucuya yalnız adres ve saat gider, kapatınca silinir', async () => {
      await t.git('/?a=9#/daha');
      const r = await t.js(`${IPH()} store.sessiz((s) => { delete s.izin; delete s.hatirlatma; }); await D.hatirlatmaAc(); await dur(400); const metin = ${SAYFA}.textContent; ${SAYFA}.querySelector('[data-kaydet]').click(); await dur(900); const onay = ${SAYFA}?.textContent || ''; const once = [window.__istek, window.__ag.length];
        ${SAYFA}.querySelector('[data-iz-evet]').click(); await dur(1500); const ag = window.__ag.slice(); await D.hatirlatmaAc(); await dur(400); const d = ${SAYFA}.querySelector('[data-ht-sunucu]'); const acik = d.checked; d.click(); await dur(900);
        return { metin, onay, once, istek: window.__istek, ag, acik, son: window.__ag.at(-1), ab: window.__ab, cevap: store.get().izin.sunucu.cevap };`);
      assert.match(r.metin, /Kapalıyken de gelsin/); assert.match(r.metin, /Takvimden gelsin/); assert.match(r.onay, /Supabase/); assert.deepEqual(r.once, [0, 0]); assert.equal(r.istek, 1);
      assert.equal(r.ag.length, 1); const [ad, g, bas] = r.ag[0]; assert.equal(ad, 'bildirim_yaz'); assert.deepEqual(Object.keys(g), ['p_adres', 'p_saatler']); assert.ok(g.p_saatler.length && g.p_saatler.every(Number.isInteger)); assert.equal(bas, 'apikey,Content-Type');
      assert.equal(r.acik, true); assert.deepEqual(r.son.slice(0, 2), ['bildirim_sil', { p_adres: 'https://web.push.apple.com/deneme-adresi' }]); assert.equal(r.ab, null); assert.equal(r.cevap, 'hayir');
    });
    await tt.test('iPhone: "Şimdi değil" diyene Kaydet bir daha sormaz; eski bildirim izni sunucu onayı sayılmaz', async () => {
      await t.git('/?a=10#/daha');
      const r = await t.js(`${IPH('granted')} store.sessiz((s) => { s.izin = { bildirim: { cevap: 'evet', t: '2026-12-01' } }; delete s.hatirlatma; }); const W = await import('/js/webBildirim.js'); store.sessiz((s) => { s.hatirlatma = {}; }); W.webPlanla(); await dur(300); const izinsiz = window.__ag.length;
        const kaydet = async () => { await D.hatirlatmaAc(); await dur(400); ${SAYFA}.querySelector('[data-kaydet]').click(); await dur(900); return !!${SAYFA}?.querySelector('.iz-sor'); };
        const bir = await kaydet(); ${SAYFA}.querySelector('.iz-sor [data-kapat]').click(); await dur(500); const iki = await kaydet(); return { izinsiz, bir, iki, istek: window.__istek, ag: window.__ag.length };`);
      assert.deepEqual(r, { izinsiz: 0, bir: true, iki: false, istek: 0, ag: 0 });
    });
    assert.deepEqual(t.hatalar.filter((x) => !/Failed to load|net::/.test(x)), []);
  } finally { await t.kapat(); }
});
