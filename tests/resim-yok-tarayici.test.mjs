// Gelmeyen resim (internet yok ya da dosya yok) kırık kutu olarak görünmez: yemekte boş tabak, ötekilerde hiçbir şey;
// ekran okuyucu adı kalır, bağlantı gelince yeniden istenir. Yapay profil; Chrome ya da Edge yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';

const chromeVar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));
const atla = chromeVar ? false : 'Chrome/Edge yok';
let t, js, git;
before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 360, yukseklik: 640, olcek: 1 }); ({ js, git } = t); await git('/?r=1#/daha'); await profilYukle(js, 'yolculuk-15', 'koyu'); await git('/?r=2#/bugun'); });
after(async () => { await t?.kapat(); });

test('gelmeyen resim: işaretlenir, tabak ya da boşluk görünür, adı kalır; "online" olunca gerçek resim gelir', { skip: atla, timeout: 60000 }, async () => {
  await js(`document.body.insertAdjacentHTML('beforeend', '<div id="dn"><img id="a" alt="Menemen" src="img/yemek/k/yok-boyle.webp"><img id="b" alt="" src="img/rozet/yok-boyle.webp"><img id="c" alt="Bal" src="img/yemek/k/bal.webp"></div>');`);
  await bekle(900);
  const o = await js(`return ['a', 'b', 'c'].map((x) => { const e = document.getElementById(x); return { yok: e.classList.contains('resim-yok'), icerik: getComputedStyle(e).content, ad: e.alt }; })`);
  assert.deepEqual(o.map((x) => x.yok), [true, true, false]);
  assert.match(o[0].icerik, /circle/); assert.doesNotMatch(o[1].icerik, /circle/); assert.match(o[1].icerik, /^url/);
  assert.equal(o[0].ad, 'Menemen');
  // Bağlantı geldi: aynı adres yeniden istenir
  await js(`document.getElementById('a').setAttribute('src', 'img/yemek/k/bal.webp'); document.getElementById('a').classList.add('resim-yok'); window.dispatchEvent(new Event('online'));`);
  await bekle(700);
  assert.deepEqual(await js(`const a = document.getElementById('a'); return [a.classList.contains('resim-yok'), a.naturalWidth > 0]`), [false, true]);
});
