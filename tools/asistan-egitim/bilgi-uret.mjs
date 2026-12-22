// Eğitim verisindeki konulardan uygulamanın okuduğu bilgi dosyasını (js/zeka/bilgi.json) ve kaynak belgesini
// (docs/saglik/ASISTAN_KAYNAKLAR.md) üretir. Sorular (q, ters) uygulamaya girmez; onlar yalnız model eğitiminde kullanılır.
// Kullanım: node tools/asistan-egitim/bilgi-uret.mjs
import fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tara } from '../hamile-yasak.mjs';
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; globalThis.window = { addEventListener() {}, dispatchEvent() {} }; // store.js tarayıcı ister
globalThis.document ||= { addEventListener() {}, documentElement: { dataset: {} } };
const BL = await import('../../js/mebraBilgi.js');
const B = dirname(fileURLToPath(import.meta.url)), KOK = join(B, '..', '..');
const oku = (k) => fs.readdirSync(join(B, 'veri', k)).sort().flatMap((f) => fs.readFileSync(join(B, 'veri', k, f), 'utf8').trim().split('\n').map((l) => JSON.parse(l)));
const duz = (t) => (typeof t === 'string' ? t.replace(/\s*[—–]\s*(?=\D)/g, ', ').replace(/\s+/g, ' ').trim() : t);
const yil = (k) => (Number.isInteger(k.y) && k.y < 2026 ? ` ${k.y}` : '');
const yer = {}, yeni = {}, ek = {}, belge = [];
for (const x of oku('bilgi')) {
  for (const y of [].concat(x.yerine || [])) yer[y] = x.id;
  const kaynak = [...new Set((x.kaynak || []).map((k) => `${k.k}${yil(k)}`))].join('; ');
  yeni[x.id] = { ad: x.ad, alan: x.alan, c: duz(x.c), d: duz(x.d), f: Object.fromEntries(Object.entries(x.f || {}).map(([k, v]) => [k, duz(v)])),
    merak: duz(x.merak), mi: x.merakId || null, il: x.ilgili || [], k: kaynak, ...(x.tibbi ? { t: 1 } : {}), ...(x.acil ? { acil: duz(x.acil) } : {}), ...(x.kayit ? { ky: duz(x.kayit) } : {}) };
  belge.push(`- **${x.ad}** (${x.id}): ${(x.kaynak || []).map((k) => `[${k.k}, ${k.b}${yil(k) ? `,${yil(k)}` : ''}](${k.u})`).join('; ')}`);
}
// Eski tıbbi konunun yerine geçen konu da tıbbidir (hekime yönlendirme ve Sağlık düğmesi)
for (const [e, y] of Object.entries(yer)) if (BL.konu(e)?.tibbi) yeni[y].t = 1;
// Kayıt modunda (hamilelik, emzirme) gösterilmeyecek parçalar: kilo verme ve kalori dili taşıyanlar
for (const x of Object.values(yeni)) if (['hastalik', 'ilac', 'sindirim', 'yasam'].includes(x.alan)) x.t = 1;
const kz = (o, l) => { if (tara(o.ad).length) o.az = 1; const z = l.filter(([, m]) => m && tara(m).length).map(([k]) => k); if (z.length) o.kz = z; };
for (const x of Object.values(yeni)) kz(x, [...(x.ky ? [] : [['c', x.c]]), ['d', x.d], ['merak', x.merak], ...Object.entries(x.f)]);
const git = (i) => yer[i] || i;
for (const x of oku('mevcut')) {
  if (yer[x.id]) continue;
  ek[x.id] = { ad: x.ad, f: Object.fromEntries(Object.entries(x.f || {}).map(([k, v]) => [k, duz(v)])), ...(x.merak ? { merak: duz(x.merak), mi: x.merakId && git(x.merakId) } : {}), il: (x.ilgili || []).map(git) };
}
for (const x of Object.values(ek)) kz(x, [['merak', x.merak], ...Object.entries(x.f)]);
for (const x of Object.values(yeni)) { if (x.mi && !x.mi.startsWith('f:')) x.mi = git(x.mi); x.il = x.il.map(git); }
// Danışma sohbeti (js/mebraBanka.js): alt soru başına cevap (c), kayıtlı hâli (v), sonda sorulan (s) ve çip olarak kısa soru (q)
const { soruMu, bicimler } = await import('../../js/mebraBanka.js'); const { sadelestirZ } = await import('../../js/mebraZeka.js');
const sohbet = {};
for (const x of oku('sohbet')) {
  const q = x.cip || x.soru.map((z) => z.trim()).filter((z) => /^[A-ZÇĞİÖŞÜ]/.test(z) && /\?$/.test(z) && z.length <= 52).sort((a, b) => a.length - b.length)[0];
  const say = {}; const mi = [...x.soru, ...(x.cip ? [x.cip, x.cip, x.cip] : [])].map(sadelestirZ).filter(soruMu); for (const z of mi) for (const b of bicimler(z)) say[b] = (say[b] || 0) + 1;
  const t = /^(Evet|Hayır)/.test(x.cevap) || /^(Evet|Hayır)/.test(x.veri || '') ? Object.keys(say).filter((b) => say[b] >= Math.max(2, mi.length * 0.25)) : [];
  sohbet[`${x.konu}.${x.alt}`] = { ...(t.length ? { t } : {}), c: duz(x.cevap), ...(x.veri ? { v: duz(x.veri) } : {}), ...(x.son ? { s: duz(x.son) } : {}), ...(q ? { q } : {}) };
}
fs.mkdirSync(join(KOK, 'js', 'zeka'), { recursive: true });
fs.writeFileSync(join(KOK, 'js', 'zeka', 'bilgi.json'), JSON.stringify({ surum: '2026-12-22', yer, yeni, ek, sohbet }));
fs.writeFileSync(join(KOK, 'docs', 'saglik', 'ASISTAN_KAYNAKLAR.md'), `# Asistanın kaynaklı bilgi konuları\n\nÜreten: \`tools/asistan-egitim/bilgi-uret.mjs\` (elle düzenleme). ${belge.length} konu. Metinler kendi cümlelerimizle yazıldı; yıl yazmayan kaynaklar tarih göstermeyen kurum sayfalarıdır (Aralık 2026'da okundu).\n\n${belge.join('\n')}\n`);
console.log(Object.keys(yeni).length, 'yeni konu;', Object.keys(ek).length, 'mevcut konu eki;', Object.keys(yer).length, 'yerine geçen;', Object.keys(sohbet).length, 'sohbet cevabı;', fs.statSync(join(KOK, 'js', 'zeka', 'bilgi.json')).size, 'bayt');
