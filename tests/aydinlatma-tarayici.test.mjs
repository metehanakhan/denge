// Aydınlatma metni onaydan önce okunabilmeli (25 Aralık 2026, canlı 1.20.5: "Tıklanmıyordu yazıya"). Karşılama, giriş ve "Hesap aç"
// ekranındaki her yazı bağlantısına gerçek dokunuş ve fareyle basılır, metin üstte ve okunur açılmalı. Onay ekranı: tools/uyelik-akis.mjs.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { parcalar, dokun } from '../tools/gercek-dokunus.mjs';

const chromeVar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));
const ayar = { skip: chromeVar ? false : 'Chrome/Edge yok', timeout: 120000 };
let t, js, n = 0;
before(async () => { if (!chromeVar) return; t = await tarayiciAc({ genislik: 393, yukseklik: 852, olcek: 1 }); ({ js } = t); });
after(async () => { await t?.kapat(); });

const olana = async (ifade, ne, ms = 6000) => { for (let i = 0; i < ms / 100; i++) { if (await js(`return !!(${ifade})`).catch(() => false)) return; await bekle(100); } assert.fail(ne); };
const metinAcik = `(() => { const s = document.querySelector('.uy-metin-sayfa'), b = s?.querySelector('.sayfa-govde')?.getBoundingClientRect(); return b && b.height > 200 && s.contains(document.elementFromPoint(b.left + b.width / 2, b.top + 80)) && s.innerText.includes('Kiloaresmi@gmail.com'); })()`;
const BOYLAR = [['telefon', 393, 852, false], ['küçük telefon', 360, 640, false], ['bilgisayar', 1366, 768, true], ['alçak pencere', 1280, 600, true]];

async function bas(sec, fare) {
  const p = await parcalar(js, sec); assert.ok(p.length, `${sec} ekranda yok`);
  return { p, bas: (i) => dokun(t, p[i], fare) };
}
// Bağlantının her satır parçasına basılır; metin açılır, okunur, kapanınca altındaki ekran yerinde durur
async function metniOku(yer, alt, fare) {
  const { p } = await bas(`${alt} [data-uy="aydinlatma"]`, fare);
  for (let i = 0; i < p.length; i++) {
    const { p: q, bas: b } = await bas(`${alt} [data-uy="aydinlatma"]`, fare);
    assert.equal(q[i].ustte, true, `${yer}: yazının ${i + 1}. parçasının üstünü başka bir şey örtüyor`);
    await b(i); await olana(metinAcik, `${yer}: yazıya basınca aydınlatma metni açılmadı`);
    await bekle(300); const k = await bas('.uy-metin-sayfa .sayfa-kapat', fare); await k.bas(0);
    await olana(`!document.querySelector('.uy-metin-sayfa') && document.querySelector(${JSON.stringify(alt)})`, `${yer}: metin kapanınca ekran yerinde değil`); await bekle(150);
  }
}
async function sifirdan() { await t.git(`/?a=${++n}`); await js("const { store } = await import('/js/store.js'); store.sifirla(); localStorage.clear(); sessionStorage.clear(); await new Promise((r) => setTimeout(r, 200));"); await t.git(`/?b=${++n}#/`); await olana("document.querySelector('.uy-ilk')", 'karşılama gelmedi'); }

for (const [ad, en, boy, fare] of BOYLAR) test(`aydınlatma metni gerçek ${fare ? 'fareyle' : 'dokunuşla'} açılır: ${ad} ${en}×${boy}`, ayar, async () => {
  await t.boyut(en, boy, 1, !fare); await t.cdp('Emulation.setTouchEmulationEnabled', { enabled: !fare, maxTouchPoints: 1 });
  await sifirdan(); await bekle(700);
  await metniOku('karşılama', '.uy-ilk', fare);
  // Telefonun geri tuşu yalnız metni kapatır, karşılamada kalınır
  await (await bas('.uy-ilk [data-uy="aydinlatma"]', fare)).bas(0); await olana(metinAcik, 'geri tuşu denemesi: metin açılmadı'); await bekle(300); await js('history.back()');
  await olana("!document.querySelector('.uy-metin-sayfa') && document.querySelector('.uy-ilk')", 'geri tuşu metni kapatmadı'); await bekle(300);
  // Karşılamanın öteki yazıları da gerçek dokunuşla çalışır
  await (await bas('.uy-ilk [data-uy="girise"]', fare)).bas(0); await olana("document.querySelector('.uy-kat .uy-google')", 'giriş ekranı açılmadı'); await bekle(500);
  for (const yazi of await js("return [...document.querySelectorAll('.uy-kat .metin-dugme')].filter((x) => x.getClientRects().length).map((x) => x.dataset.uy)")) assert.equal((await parcalar(js, `.uy-kat [data-uy="${yazi}"]`)).every((x) => x.ustte), true, `giriş: ${yazi} örtülü`);
  if (await js(`return !!document.querySelector('.uy-kat [data-uy="aydinlatma"]')`)) await metniOku('giriş', '.uy-kat', fare);
  // Hesapsız kullananın "Hesap aç" sayfası: metin sayfanın üstünde açılır, sayfa kapanmaz
  await js("const { store } = await import('/js/store.js'); store.guncelle((s) => { Object.assign(s.profil, { kurulum: true, ad: 'Deniz', cinsiyet: 'k', boy: 168, kilo: 80, hedefKilo: 65, yas: 30 }); }); await new Promise((r) => setTimeout(r, 400));");
  await t.git(`/?c=${++n}#/daha`); await olana("document.querySelector('.uy-serit')", 'hesap şeridi yok'); await js("document.querySelector('.uy-serit').click()"); await olana("document.querySelector('.uy-hesapac')", 'Hesap aç gelmedi'); await bekle(500);
  await metniOku('Hesap aç', '.uy-hesapac', fare);
});
