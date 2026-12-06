// Kurulum ekranlarının görüntüsü (Y4, 1.15.0: 10 ekran + Planın hazır): node tools/kurulum-cekim.mjs [koyu|acik] [ekran...]
// Çıktı: docs/tasarim/onay/1.15.0/y4/kurulum-<no>-<ekran>-<gece|gun>.png (telefon 412×915, 2x)
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { kurulumuGec } from './kurulum-gec.mjs';

const tema = process.argv[2] || 'koyu';
const istenen = process.argv.slice(3);
const SIRA = ['hosgeldin', 'ad', 'cinsiyet', 'yas', 'boy', 'kilo', 'saglik', 'hedef', 'gun', 'hiz', 'hesap', 'plan']; // js/views/kurulum.js EKRANLAR (Sıra 0b H5)
const hedefler = istenen.length ? istenen : SIRA.filter((e) => e !== 'hesap');
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1.15.0', 'y4');
await mkdir(CIKTI, { recursive: true });
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
for (const e of hedefler) {
  await t.git('/'); await bekle(300);
  await t.js(`localStorage.clear(); indexedDB.deleteDatabase?.('denge');`);
  await t.git(`/?k=${e}`); await bekle(500);
  await t.js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.tema = '${tema}'; }); (await import('/js/ui.js')).temaUygula('${tema}');`);
  const i = SIRA.indexOf(e);
  if (i > 0) await kurulumuGec({ js: t.js, bekle }, { dur: SIRA[i - 1] });
  await bekle(e === 'hesap' ? 700 : e === 'plan' ? 2400 : 900);
  const png = await t.goruntu();
  const no = String(i + 1).padStart(2, '0');
  await writeFile(join(CIKTI, `kurulum-${no}-${e}-${tema === 'koyu' ? 'gece' : 'gun'}.png`), png);
  console.log('✓', e);
}
await t.kapat();
