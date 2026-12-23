// Deneyim dersleri (Prompt D, BILIM_PLANI §3.1): suçluluk dili yok, kırmızı yalnızca güvenlik uyarısında.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const KOK = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const oku = (p) => readFileSync(join(KOK, p), 'utf8');
const jsDosyalari = (d = 'js') => readdirSync(join(KOK, d)).flatMap((f) => (statSync(join(KOK, d, f)).isDirectory() ? jsDosyalari(join(d, f)) : f.endsWith('.js') ? [join(d, f)] : []));
// Kullanıcı metinleri = dizge sabitleri (yorumlar ve değişken adları hariç)
const dizgeler = (kaynak) => {
  const temiz = kaynak.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
  return [...temiz.matchAll(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g)].map((m) => m[0]);
};
// Sözcük başında (ulaştın, kötümser gibi başka sözcüklerin içi sayılmaz; Sinop Cezaevi bir yer adı)
const YASAKLI = /(?<!\p{L})(aştın|aştı|başarısız|kötü(?!mser)|ceza(?!evi)|yasak)/iu;

test('dil: kullanıcı metinlerinde suçlayıcı sözcük yok (aştın, başarısız, kötü, ceza, yasak)', () => {
  const kotu = [];
  for (const f of jsDosyalari()) for (const d of dizgeler(oku(f))) {
    const m = d.match(YASAKLI);
    if (m) kotu.push(`${f}: …${d.slice(Math.max(0, m.index - 30), m.index + 30)}…`);
  }
  assert.deepEqual(kotu, []);
});

test('dil: yasaklı sözcük denetimi gerçekten yakalıyor', () => {
  assert.ok(YASAKLI.test('Bugün hedefi aştın'));
  assert.ok(YASAKLI.test('Kötü bir gün'));
  assert.ok(!YASAKLI.test('Hedefine ulaştın!'));
  assert.ok(!YASAKLI.test('iyimser ya da kötümser'));
});

// Kırmızı belirteçler ve tonları yalnızca .guvenlik seçicilerinde. Tek istisna yıkıcı düğme (.dugme.tehlike: "Tüm verileri
// sil", "Sil", onayın "Kalıcı olarak sil"; Denetim 8 / C38 koordinatör kararı): kırmızı yazı ve çizgi, dolgu yok.
// Dar: yalnız ".dugme.tehlike", isteğe bağlı sözde sınıf(lar) ve " .ikon"; ".dugme.tehlike-x", alt/kardeş seçici geçmez
const YIKICI_SECICI = /^\.dugme\.tehlike(?![\w-])(:[\w-]+)*( \.ikon)?$/;
const YIKICI = (secici) => secici.split(',').every((x) => YIKICI_SECICI.test(x.trim()));
test('dil: yıkıcı düğme istisnası dar', () => {
  for (const s of ['.dugme.tehlike', '.dugme.tehlike:hover', '.dugme.tehlike .ikon']) assert.ok(YIKICI(s), s);
  for (const s of ['.dugme.tehlike-x', '.dugme.tehlike > b', '.dugme.tehlike + .kart', '.dugme.tehlike ~ p', '.dugme.tehlike .kart', '.kart .dugme.tehlike', '.dugme.tehlikeli']) assert.ok(!YIKICI(s), s);
});
const KIRMIZI = /var\(--risk(?:-metin)?\)|var\(--tehlike-metin\)|rgb\(239 68 68|#EF4444|#F87171|#FCA5A5|#C22B2B|#B42323|#A61E1E/i;
test('dil: kırmızı renk yalnızca .guvenlik sınıfında', () => {
  const css = oku('css/app.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const kotu = [];
  for (const k of css.split('}')) {
    const [secici, govde = ''] = k.split('{');
    if (!govde || [':root', ':root[data-tema="acik"]'].includes(secici.trim())) continue; // belirteç tanımları
    if (KIRMIZI.test(govde) && !secici.includes('guvenlik') && !YIKICI(secici)) kotu.push(secici.trim().slice(-60));
  }
  assert.deepEqual(kotu, []);
});

// BILIM_PLANI §3.8: rakiplerde aynı yemeğe farklı kaloriler var; bizde her yemek tek kayıt
test('besinler: aynı ada sahip iki kayıt yok (büyük/küçük harf ve boşluk farkı dahil), kimlikler benzersiz', async () => {
  const { FOODS } = await import('../js/foods.js');
  const norm = (s) => s.toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
  const adlar = new Map(), idler = new Set(), kopya = [];
  for (const f of FOODS) {
    const n = norm(f.ad);
    if (adlar.has(n)) kopya.push(`${f.ad}: ${adlar.get(n)} / ${f.k} kcal`);
    adlar.set(n, f.k);
    assert.ok(!idler.has(f.id), 'kimlik iki kez: ' + f.id);
    idler.add(f.id);
  }
  assert.deepEqual(kopya, []);
});

// SIRADA 3: tarayıcının yerel pencereleri yerine uygulamanın kendi onay sayfası ve bildirimi
test('onay: js/ içinde yerel confirm() ve alert() çağrısı yok', () => {
  const kotu = [];
  for (const f of jsDosyalari()) {
    const temiz = oku(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
    for (const m of temiz.matchAll(/(?<![\w.])(confirm|alert)\(/g)) kotu.push(`${f}: ${m[1]}(`);
  }
  assert.deepEqual(kotu, []);
});

// Kimlik kuralı: "A · B · C" biçiminde ara noktayla birleştirilmiş meta yazı yok (virgül ya da ayrı satır)
// İstisna (koordinatör kararı, Denetim 8): C10 görev üst satırı "Bugünün görevi · 1/3 tamam" (Sıra 3 / P0-2 sayacı) ve C20 Öğünler özeti "992 yenen · 1.960 hedef"
// Yalnız izinli parça dizgeden çıkarılır; dizgenin geri kalanında "·" varsa yine yakalanır (K3: dar istisna)
const ARA_NOKTA_IZINLI = [/^`Bugünün görevi · \$\{biten\}\/\$\{n\} tamam`$/g];
export const araNoktaKalir = (d) => ARA_NOKTA_IZINLI.reduce((x, r) => x.replace(r, ''), d).includes('·');
test('dil: kullanıcı metinlerinde ara nokta (·) ile birleştirme yok', () => {
  const kotu = [];
  for (const f of jsDosyalari()) for (const d of dizgeler(oku(f))) if (araNoktaKalir(d)) kotu.push(`${f}: ${d.slice(Math.max(0, d.indexOf('·') - 30), d.indexOf('·') + 30)}`);
  assert.deepEqual(kotu, []);
});
test('dil: ara nokta istisnası dar; izinli parça dışındaki "·" yakalanır (K3)', () => {
  assert.equal(araNoktaKalir('`Bugünün görevi · ${biten}/${n} tamam`'), false);
  assert.equal(araNoktaKalir('`Bugünün görevi · ${sira}/${n}`'), true, 'eski sayaç biçimi artık izinli değil');
  assert.equal(araNoktaKalir('`Bugünün görevi · ${biten}/${n} tamam · bugün`'), true);
  assert.equal(araNoktaKalir('<span class="oo-ayrac" aria-hidden="true">·</span><span>hedef</span>'), true, 'ayraç işareti artık izinli değil (23 Aralık)');
  assert.equal(araNoktaKalir('<span class="oo-ayrac" aria-hidden="true">·</span><span>hedef · bugün</span>'), true);
  assert.equal(araNoktaKalir('`Bugünün görevi · ${x}`'), true, 'başka biçim izinli değil');
});
// İç içe şablon dizgelerini yukarıdaki ayrıştırıcı görmez (hazır menü kartında kalmıştı); yorumlar atılır, kalan satırda "·" aranır
test('dil: yorum dışında hiçbir js satırında ara nokta yok (iç içe şablonlar dahil)', () => {
  const kotu = [];
  for (const f of jsDosyalari()) if (!/urunDetay\.js$/.test(f)) oku(f).replace(/\/\*[\s\S]*?\*\//g, (x) => x.replace(/[^\n]/g, '')).split('\n').forEach((l, i) => { if (/·/.test(l.replace(/(^|\s)\/\/.*$/, ''))) kotu.push(`${f}:${i + 1}`); });
  assert.deepEqual(kotu, []);
});
