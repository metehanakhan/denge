// "Neler yeni" karşılaması gerçek tarayıcıda (22 Aralık 2026): eski sürümden gelen kullanıcıya Bugün'de bir kez açılır, küçük
// telefonda kaydırmadan sığar, tek dokunuşla ve geri tuşuyla kapanır, yeniden açılışta çıkmaz, Hakkında'dan açılır.
// Yapay profil; Chrome ya da Edge yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';

const chromeVar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));
const atla = chromeVar ? false : 'Chrome/Edge yok';
let t, js, git;
before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 360, yukseklik: 640, olcek: 1 }); ({ js, git } = t); await git('/?y=1#/daha'); await profilYukle(js, 'demo', 'koyu'); });
after(async () => { await t?.kapat(); });
const bul = async (sec) => { for (let i = 0; i < 60; i++) { if (await js(`return !!document.querySelector(${JSON.stringify(sec)})`)) return; await bekle(100); } assert.fail('bulunamadı: ' + sec); };
const N = "const N = await import('/js/surumNotlari.js'); const { store } = await import('/js/store.js');";

test('güncellemeden sonra bir kez açılır, sığar, Başla ile kapanır, sonra çıkmaz', { skip: atla, timeout: 90000 }, async () => {
  await git('/?y=2#/bugun'); await bul('.kalori-gosterge');
  await js(`${N} store.sessiz((s) => { s.gorulenSurum = '1.20.2'; });`);
  assert.equal((await js(`${N} return N.nelerYeniKontrol({ surum: '1.20.6' });`)).durum, 'goster');
  await bul('.ny-sayfa'); await bekle(2000);
  const o = await js(`const s = document.querySelector('.ny-sayfa'), g = s.querySelector('.sayfa-govde'), d = s.querySelector('.ny-eylem .dugme').getBoundingClientRect(), l = [...s.querySelectorAll('.ny-liste li')].at(-1).getBoundingClientRect(); return { tasma: g.scrollHeight - g.clientHeight, yatay: g.scrollWidth - g.clientWidth, dugme: d.bottom <= innerHeight && d.height >= 44, ust: d.top - l.bottom, boy: Math.round(s.getBoundingClientRect().height) }`);
  assert.ok(o.tasma <= 1 && o.yatay <= 0 && o.dugme && o.ust > 0 && o.boy === 640, JSON.stringify(o));
  await js(`document.querySelector('.ny-eylem .dugme').click();`); await bekle(500);
  assert.equal(await js(`return !!document.querySelector('.ny-sayfa')`), false);
  assert.equal((await js(`${N} return N.nelerYeniKontrol({ surum: '1.20.6' });`)).durum, 'goruldu');
});

// Not kısaysa öncekiyle 5'e tamamlanır: en dolu hâl ölçülür
test('en dolu hâlinde de (5 madde) küçük telefonda kaydırmadan sığar; geri tuşu kapatır', { skip: atla, timeout: 90000 }, async () => {
  await js(`${N} N.nelerYeniAc({ surum: '1.20.6', notlar: { '1.20.6': [...N.SURUM_NOTLARI['1.20.6'], ...N.SURUM_NOTLARI['1.20.5']].slice(0, N.NOT_EN_COK).map(({ bekliyor, ...m }) => m) } });`);
  await bul('.ny-sayfa'); await bekle(1800);
  const o = await js(`const g = document.querySelector('.ny-sayfa .sayfa-govde'); return { n: g.querySelectorAll('.ny-liste li').length, tasma: g.scrollHeight - g.clientHeight }`);
  assert.equal(o.n, 5); assert.ok(o.tasma <= 1, JSON.stringify(o));
  await js('history.back();'); await bekle(600);
  assert.equal(await js(`return !!document.querySelector('.ny-sayfa')`), false);
});

test("Hakkında'dan yeniden açılır", { skip: atla, timeout: 90000 }, async () => {
  await git('/?y=3#/daha'); await bul('[data-e="hakkinda"]');
  await js(`document.querySelector('[data-e="hakkinda"]').click();`); await bul('[data-neler-yeni]'); await bekle(400);
  await js(`document.querySelector('[data-neler-yeni]').click();`); await bul('.ny-sayfa .ny-liste li');
});
