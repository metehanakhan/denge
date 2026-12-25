// Mebran uygulamayı ezbere bilmeli. Yeni bir ekran, kart başlığı ya da açılabilir işlem eklenip
// tools/asistan-egitim/veri/uygulama/*.jsonl içinde anlatılmazsa buradaki sınama kırılır.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync as oku, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const K = fileURLToPath(new URL('../', import.meta.url)); const V = K + 'tools/asistan-egitim/veri/uygulama/';
const konular = readdirSync(V).filter((x) => x.endsWith('.jsonl')).flatMap((x) => oku(V + x, 'utf8').trim().split('\n').map((l) => JSON.parse(l)));
const n = (s) => s.replace(/’/g, "'").replace(/&[a-z]+;/g, ' ').toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9 ']/g, ' ').replace(/ +/g, ' ').trim();
const bilgi = konular.map((k) => n(JSON.stringify(k))).join(' ');
const dosyalar = ['js/', 'js/views/'].flatMap((d) => readdirSync(K + d).filter((x) => x.endsWith('.js')).map((x) => d + x));
const NE_YAPMALI = 'Bunu Mebran bilmiyor. tools/asistan-egitim/veri/uygulama/ altına bir konu ekle (ad, soz, yol, ne, nasil, baslik), sonra uygulama-uret.mjs ve egit-uygulama.py çalıştır: ';

// Başlığı veriden gelen sayfalar (yemeğin, hareketin, rozetin adı…). Yenisini eklerken önce ekranı öğret, sonra buraya yaz.
const VERIDEN = { 'js/izin.js': 1, 'js/antrenmanEkran.js': 2, 'js/bedenEkran.js': 2, 'js/bedenUrunEkran.js': 1, 'js/besinAyrinti.js': 2, 'js/charts.js': 1, 'js/dosyaAl.js': 1, 'js/nasilYap.js': 1, 'js/olcuEkran.js': 1, 'js/haftalikEkran.js': 2, 'js/katalogEkran.js': 3, 'js/kocEkran.js': 1, 'js/menuEkran.js': 1, 'js/olcumModu.js': 1, 'js/planEkran.js': 1, 'js/program.js': 1, 'js/rozet.js': 1, 'js/sporEkran.js': 1, 'js/surumNotlari.js': 1, 'js/tur.js': 1, 'js/yemekSec.js': 1, 'js/views/daha.js': 1, 'js/views/ogunler.js': 2, 'js/views/vucut.js': 1 };
// Ekran içindeki ara başlıklar: ayrı bir ekran ya da özellik değiller
const ARA = new Set(['Antrenman tamam!', 'Şimdilik mezurayla', 'Protein, öğün başına', 'Çevre ölçüleri (cm)', 'Beslenme (günlük ortalama)', 'Hafifletme fikri', 'Creative Commons fotoğrafları', 'Diğer fotoğraflar', 'Spor görüntüleri', 'Planındaki daha düşük kaloriye yaklaş'].map(n));
// Yönetici ekranını yalnız uygulamanın sahibi görür; Mebran kullanıcılara anlatmaz.
for (const x of ['Yönetici', 'Henüz kimse kaydolmadı', 'Kim ne zaman geldi']) ARA.add(n(x));

test('açılan her sayfanın başlığını Mebran biliyor', () => {
  const eksik = [], say = {};
  for (const f of dosyalar) for (const m of oku(K + f, 'utf8').matchAll(/(sayfaAc|onayla)\(\{/g)) {
    const b = m.input.slice(m.index, m.index + 500).match(/baslik:\s*('[^']+'|"[^"]+"|`[^`]+`|[^,}\n]+)/)?.[1]; if (!b) continue;
    const sabit = b[0] === '`' ? (b.includes('${') ? [] : [b.slice(1, -1)]) : /^['"]/.test(b) ? [b.slice(1, -1)] : b.includes('?') ? [...b.matchAll(/'([^']{3,})'/g)].map((x) => x[1]) : [];
    if (sabit.length && f !== 'js/katalogEkran.js') sabit.forEach((x) => { if (!bilgi.includes(n(x))) eksik.push(`${f}: ${x}`); }); else if (!sabit.length || /\?/.test(b)) say[f] = (say[f] || 0) + 1;
  }
  assert.deepEqual(eksik, [], NE_YAPMALI);
  for (const f in say) assert.ok(say[f] <= (VERIDEN[f] || 0), `${f}: başlığı veriden gelen yeni sayfa var. ${NE_YAPMALI}`);
});
test('ekranlardaki kart başlıklarını Mebran biliyor', () => {
  const eksik = dosyalar.flatMap((f) => [...oku(K + f, 'utf8').matchAll(/<h[234][^>]*>([^<$]{3,60})</g)].filter((m) => !bilgi.includes(n(m[1])) && !ARA.has(n(m[1]))).map((m) => `${f}: ${m[1]}`));
  assert.deepEqual(eksik, [], NE_YAPMALI);
});
test('her sekme anlatılmış, her düğme var olan bir ekranı açıyor', async () => {
  const rotalar = [...oku(K + 'js/app.js', 'utf8').match(/const ROTALAR = \{[\s\S]*?\n\};/)[0].matchAll(/ad: '([^']+)'/g)].map((m) => n(m[1])); assert.ok(rotalar.length >= 5);
  for (const r of rotalar) assert.ok(bilgi.includes(r), NE_YAPMALI + r);
  const kaynak = oku(K + 'js/mebraYonet.js', 'utf8'); const bas = kaynak.indexOf('const EKRAN = {');
  assert.ok(bas > 0); for (const k of konular) if (k.ac) assert.match(kaynak.slice(bas), new RegExp(`(^|[\\s,{])${k.ac}\\s*[:(]`), `${k.id}: ${k.ac} diye açılacak ekran yok`);
});
test('konular eksiksiz: ad, soz, ne ya da nasil; adı geçen dosyalar duruyor', () => {
  const id = new Set();
  for (const k of konular) { assert.ok(k.id && k.ad && k.soz && (k.ne || k.nasil), k.id); assert.ok(!id.has(k.id), `iki kez: ${k.id}`); id.add(k.id); for (const d of k.dosya || []) assert.ok(existsSync(K + d) || existsSync(K + 'js/' + d), `${k.id}: ${d} yok`); }
});
test('uygulama.json kaynakla aynı (uygulama-uret.mjs çalıştırılmış)', () => {
  const j = JSON.parse(oku(K + 'js/zeka/uygulama.json', 'utf8')); const l = j.konular || j.k || Object.values(j)[0]; const s = JSON.stringify(j);
  for (const k of konular) for (const x of [k.ne, k.nasil].filter(Boolean)) assert.ok(s.includes(JSON.stringify(x).slice(1, -1)), `${k.id} güncel değil: node tools/asistan-egitim/uygulama-uret.mjs`);
  assert.ok(l);
});
