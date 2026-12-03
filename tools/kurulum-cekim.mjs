// Kurulum ekranlarının görüntüsü (Prompt R2): node tools/kurulum-cekim.mjs [koyu|acik] [ekran...]
// Çıktı: docs/tasarim/yeni/ekran/kurulum-<ekran>-<tema>.png (telefon 390×844, 2x)
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { kurulumuGec } from './kurulum-gec.mjs';

const tema = process.argv[2] || 'koyu';
const istenen = process.argv.slice(3);
const SIRA = ['hosgeldin', 'ad', 'cinsiyet', 'yas', 'boy', 'kilo', 'hedef', 'neden', 'gun', 'saat', 'deneyim', 'saglik', 'hiz', 'hesap', 'plan', 'izin'];
const hedefler = istenen.length ? istenen : ['hosgeldin', 'cinsiyet', 'yas', 'boy', 'kilo', 'hedef', 'gun', 'hiz', 'plan'];
const CIKTI = join(KOK, 'docs', 'tasarim', 'yeni', 'ekran');
await mkdir(CIKTI, { recursive: true });
const t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 2 });
for (const e of hedefler) {
  await t.git('/'); await bekle(300);
  await t.js(`localStorage.clear(); indexedDB.deleteDatabase?.('denge');`);
  await t.git(`/?k=${e}`); await bekle(500);
  await t.js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.tema = '${tema}'; }); (await import('/js/ui.js')).temaUygula('${tema}');`);
  const i = SIRA.indexOf(e);
  if (i > 0) await kurulumuGec({ js: t.js, bekle }, { dur: SIRA[i - 1] });
  await bekle(e === 'hesap' ? 700 : e === 'plan' ? 2400 : 900);
  const png = await t.goruntu();
  await writeFile(join(CIKTI, `kurulum-${e}-${tema}.png`), png);
  console.log('✓', e);
}
await t.kapat();
