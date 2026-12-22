// Bugün, Adım kutusu: yazılı düğme ("Elle gir") tek satırda ve kutunun içinde (yeni kullanıcı, 360–412 px). Chrome yoksa atlanır.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';

const chromeVar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));

test('Adım kutusu: "Elle gir" bölünmez, kutudan taşmaz', { skip: chromeVar ? false : 'Chrome/Edge yok', timeout: 60000 }, async () => {
  const t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 1 });
  try {
    await t.git('/?h=1#/daha'); await profilYukle(t.js, 'yeni', 'koyu');
    // Düğme yalnız bugün adım yokken çıkar; profilde bugünün adımı hazır geliyor
    await t.js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.saat = 'yok'; for (const g of Object.values(s.gunler)) for (const k of Object.keys(g)) if (/^adim/i.test(k)) delete g[k]; }); await new Promise((r) => setTimeout(r, 300));`);
    for (const [g, y] of [[360, 640], [390, 844], [412, 915]]) {
      await t.boyut(g, y, 1, true); await t.git(`/?c=${g}#/bugun`); await bekle(700);
      const r = await t.js(`const b = document.querySelector('.kutu-adim [data-adim-gir]'); if (!b) return null; const a = document.createRange(); a.selectNodeContents(b); const k = b.closest('.kutu-adim').getBoundingClientRect(), q = b.getBoundingClientRect();
        return { satir: new Set([...a.getClientRects()].map((x) => Math.round(x.top))).size, icinde: q.left >= k.left && q.right <= k.right && q.bottom <= k.bottom, en: Math.round(q.width) };`);
      assert.ok(r, `${g}: düğme yok`);
      assert.equal(r.satir, 1, `${g}: ${JSON.stringify(r)}`);
      assert.ok(r.icinde, `${g}: kutunun dışında ${JSON.stringify(r)}`);
    }
  } finally { await t.kapat(); }
});
