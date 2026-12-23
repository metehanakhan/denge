// Anlatım cilası (Aralık 2026): her konunun kendi çizimi. Davranış testleri: çizimdeki sayı uygulamanın hesabından ya
// da kaydından gelir; veri yoksa çizim "örnek" der ve nötr renkte kalır; anlamsız ortak çizimler (kocaman tik, sayı
// dairesi) kalmadı; aynı çizim iskeleti az sayıda konuda tekrar eder.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar, gunEkle } = await import('../js/store.js');
const { konular, besin } = await import('../js/hikayeler.js');
const { plan, referansKilo, adimKcal } = await import('../js/calc.js');
const C = await import('../js/hikayeCizim.js');

function ornekProfil(ek = {}) {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas: 35, boy: 181, kilo: 114, hedefKilo: 88, aktivite: 1.375, hiz: 0.75, uyarlanabilir: true, ...ek }); });
}
const tr = (n) => n.toLocaleString('tr-TR');
const ond = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
const kart = (l, id, n) => l[id].kartlar[n - 1];

test('su: bardak bugünkü kaydı ve hedefi gösterir; kayıt yoksa 0 L', () => {
  ornekProfil();
  const pl = plan();
  let g = kart(konular(), 'gorev-su', 3).gorsel;
  assert.match(g, />0<tspan class="hk-birim"[^>]*>L</, 'kayıt yok: 0 L');
  assert.match(g, new RegExp(`${ond(pl.su / 1000)} L`), 'ölçekte hedef');
  store.guncelle((s) => { s.gunler[anahtar()] = { ogun: {}, su: 1200 }; });
  g = kart(konular(), 'gorev-su', 3).gorsel;
  assert.match(g, />1,2<tspan class="hk-birim"[^>]*>L</, 'bugünkü 1,2 L');
  // Su gün içine: bardak sayısı × ml ≈ hedef
  assert.match(kart(konular(), 'gorev-su', 1).gorsel, new RegExp(`8 × ${tr(Math.round(pl.su / 8 / 10) * 10)} ml`));
});

test('uyku: kayıt yoksa "örnek gece" nötr yay; kayıt varsa kişinin yatış-kalkış saatleri ve süresi', () => {
  ornekProfil();
  let g = kart(konular(), 'saglik-uyku', 1).gorsel;
  assert.match(g, /örnek gece/);
  assert.ok(!/hk-cgece/.test(g), 'örnekte gece rengi yok');
  store.guncelle((s) => { s.saglikVeri = { uyku: [{ t: gunEkle(anahtar(), -1), yatis: '00:15', kalkis: '06:45', saat: 6.5 }] }; });
  g = kart(konular(), 'saglik-uyku', 1).gorsel;
  assert.ok(g.includes('00:15') && g.includes('06:45') && /hk-cgece/.test(g) && !/örnek/.test(g));
  assert.match(g, />6,5<tspan class="hk-birim"[^>]*>sa</);
  // Yatış önerisi: kalkıştan 7,5 saat önce (uyku-kalori 3. kart)
  assert.ok(kart(konular(), 'uyku-kalori', 3).gorsel.includes('23:15'));
});

test('tansiyon: kol bandı son ölçümü gösterir; yoksa örnek değer ve nötr renk', () => {
  ornekProfil();
  let g = kart(konular(), 'saglik-tansiyon', 2).gorsel;
  assert.match(g, /örnek değer/);
  assert.ok(!/class="hk-s"/.test(g), 'örnekte renkli bant yok');
  store.guncelle((s) => { s.saglikVeri = { tansiyon: [{ t: anahtar(), buyuk: 131, kucuk: 86 }] }; });
  g = kart(konular(), 'saglik-tansiyon', 2).gorsel;
  assert.ok(g.includes('>131<') && g.includes('>86<') && /son ölçümün/.test(g));
});

test('protein: denklem referans kilo × g/kg = günlük hedef (calc.plan)', () => {
  ornekProfil();
  const pl = plan(), p = store.get().profil;
  const g = kart(konular(), 'protein', 3).gorsel;
  assert.ok(g.includes(`${tr(Math.round(referansKilo(p)))} kg`), 'referans kilo');
  assert.ok(g.includes(`${String(pl.proteinGKg).replace('.', ',')} g`), 'kg başına');
  assert.match(g, new RegExp(`>${tr(pl.protein)}<tspan`), 'sonuç plan.protein');
  // Görev: protein şeridi bugünkü kayıttan, %80 işareti hedeften
  assert.ok(kart(konular(), 'gorev-protein', 3).gorsel.includes(`%80 = ${tr(Math.round(pl.protein * 0.8))} g`));
});

test('lif, tuz, içecek ve yağ sayıları besin tablosundan (foods.js)', () => {
  ornekProfil();
  const pl = plan(), l = konular();
  const lif = besin('brokoli', 150, 'l') + besin('elma', 180, 'l') + besin('yesil-mercimek-yemegi', 250, 'l') + besin('tam-bugday-ekmek', 60, 'l');
  assert.match(kart(l, 'lif', 2).gorsel, new RegExp(`>${lif}<tspan`), 'dört porsiyonun lif toplamı');
  assert.equal(kart(l, 'lif', 2).baslik, `Günde ${pl.lif} g lif hedefle`);
  assert.match(kart(l, 'tuz', 2).gorsel, new RegExp(`>${tr(besin('tursu', 50, 's'))}<tspan[^>]*>mg<`), 'turşunun sodyumu');
  assert.ok(kart(l, 'sivi-kalori', 1).gorsel.includes(`>${besin('latte', 350, 'k')}<`), 'latte kalorisi');
  assert.ok(kart(l, 'yag', 1).baslik.includes(String(Math.round(besin('zeytinyagi', 13.5, 'k') / 10) * 10)), 'bir yemek kaşığı zeytinyağı (13,5 g, USDA)');
});

test('su hedefi denklemi: hedefe yakın kilo × 35 ml, sonuç plan.su', () => {
  ornekProfil();
  const pl = plan(), p = store.get().profil;
  const g = kart(konular(), 'sozluk-suhedef', 1).gorsel;
  assert.ok(g.includes(`${tr(Math.round(referansKilo(p)))} kg`) && g.includes('35 ml'));
  assert.match(g, new RegExp(`>${ond(pl.su / 1000)}<tspan`));
  assert.ok(kart(konular(), 'sozluk-suhedef', 2).gorsel.includes(`${ond((pl.su + 350) / 1000)}<`), 'hareketli gün +350 ml (suHedefi)');
});

test('çay şekeri: aylık kazanç hesaptan (eski "ayda ~1 kg" hatası yok)', () => {
  ornekProfil();
  const pl = plan();
  const yarim = Math.round(besin('seker', 8 * 2 * 2.8, 'k') / 2), ay = Math.round(((yarim * 30) / pl.kgEnerji) * 10) / 10;
  const k = kart(konular(), 'gorev-cayseker', 3);
  assert.equal(k.baslik, `Yarım şeker, ayda ~${ond(ay)} kg`);
  assert.ok(!/ayda ~1 kg/.test(k.metin) || ay === 1, k.metin);
  assert.ok(k.gorsel.includes(`−${tr(yarim)}`), 'günlük kazanç');
});

test('küçük adımlar: yıllık birikim calc.adimKcal ve kgEnerji ile; metindeki sayı çizimle aynı', () => {
  ornekProfil();
  const pl = plan(), p = store.get().profil;
  const top = Math.round(((100 * 365 + adimKcal(2000, p) * 365) / pl.kgEnerji) * 10) / 10;
  const k = kart(konular(), 'kucuk', 1);
  assert.ok(k.metin.includes(`~${ond(top)} kg`), k.metin);
  assert.match(k.gorsel, new RegExp(`≈${ond(top)}<tspan`));
});

test('tartı: giriş kartı son tartıyı ve düne göre farkı gösterir; tartı yoksa boş alan', () => {
  ornekProfil();
  assert.match(kart(konular(), 'gorev-tarti', 4).gorsel, /—,—/);
  store.guncelle((s) => { s.tarti = [{ t: gunEkle(anahtar(), -1), kg: 113.6 }, { t: anahtar(), kg: 113.1 }]; });
  const g = kart(konular(), 'gorev-tarti', 4).gorsel;
  assert.match(g, />113,1<tspan/);
  assert.ok(g.includes('düne göre −0,5 kg'));
});

test('veri yoksa örnek ve nötr: adım artışı, nabız çizgisi, bekçi bandı', () => {
  ornekProfil();
  const l = konular();
  const adim = kart(l, 'yuruyus', 3).gorsel;
  assert.match(adim, /örnek/);
  assert.ok(!/class="hk-i"/.test(adim), 'örnekte yeşil yok');
  assert.match(kart(l, 'saglik-nabiz', 3).gorsel, /örnek/);
  assert.match(C.bantDisi(null), /örnek/);
  assert.match(C.bantDisi(0.42), /hesaplanan/);
  // Nabız kaydı varsa kişinin değerleri
  store.guncelle((s) => { s.saglikVeri = { nabiz: [76, 74, 73, 71].map((deger, i) => ({ t: gunEkle(anahtar(), i - 3), deger })) }; });
  const n = kart(konular(), 'saglik-nabiz', 3).gorsel;
  assert.ok(n.includes('76 atım') && n.includes('71 atım') && !/örnek/.test(n));
});

test('anlamsız ortak çizimler kalmadı: kocaman tik ve sayı dairesi yok; saat yalnız saatin kendisi anlatılınca', () => {
  ornekProfil();
  const tum = Object.entries(konular()).flatMap(([id, k]) => k.kartlar.map((c, i) => ({ id, i, g: c.gorsel || '' })));
  assert.deepEqual(tum.filter((x) => x.g.includes('points="112,116 140,144 192,90"')).map((x) => `${x.id}#${x.i + 1}`), [], 'tik()');
  assert.deepEqual(tum.filter((x) => x.g.includes('hk-sira')).map((x) => `${x.id}#${x.i + 1}`), [], 'numara()');
  const saat = tum.filter((x) => x.g.includes('<circle class="hk-p" cx="150" cy="114" r="82"/>')).map((x) => x.id);
  assert.ok(saat.length <= 1, 'saat çizimi: ' + saat.join(', '));
});

test('çeşitlilik: aynı çizim iskeleti en çok 3 konuda (sayılar ve yazılar ayıklanmış)', () => {
  ornekProfil();
  const iskelet = (g) => g.replace(/>[^<]*</g, '><').replace(/-?\d+(\.\d+)?/g, '#').replace(/style="[^"]*"/g, '');
  const harita = new Map();
  for (const [id, k] of Object.entries(konular())) {
    // 3B manken resimleri bölgeye özel; izin rehberlerinin son kartı Android ayar ekranının kendisi (aynı anlam)
    if (id.startsWith('olcu-') || id === 'olcum-genel' || id.startsWith('rehber-')) continue;
    for (const c of k.kartlar) {
      if (!/<svg/.test(c.gorsel)) continue;
      const s = iskelet(c.gorsel);
      (harita.get(s) || harita.set(s, new Set()).get(s)).add(id.replace(/^sozluk-/, ''));
    }
  }
  const cok = [...harita.values()].filter((v) => v.size > 3).map((v) => [...v].join(', '));
  assert.deepEqual(cok, []);
});

test('renk: bilgi katmanının renkleri tanımlı, iki temada aynı ve koyu plakada okunur (kontrast)', async () => {
  const { readFileSync } = await import('node:fs');
  const css = readFileSync(new URL('../css/app.css', import.meta.url), 'utf8');
  for (const s of ['.hk-pr', '.hk-gece', '.hk-kagit', '.hk-t-pr', '.hk-t-s', '.hk-t-m', '.hk-t-i', '.hk-cgece', '.hk-ekran']) assert.ok(css.includes(s + ' {') || css.includes(s + ' ,') || css.includes(s + ','), s);
  // Yazılar resmin üstünde koyu plakada durur: açık temada ayrı renk yok; plaka %86 opak, arkası bembeyaz olsa bile ≥ 4,5
  assert.ok(!/data-tema="acik"\][^{]*\.hk-(t-|pr|p |z )/.test(css), 'bilgi katmanı temaya göre renk değiştirmez');
  const L = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [, pr, op] = css.match(/\.hk-p \{ fill: (#\w{6}); fill-opacity: (\.\d+)/), zemin = hex(pr).map((v) => v * +op + 255 * (1 - op));
  for (const s of ['.hk-yazi', '.hk-soluk', '.hk-t-v', '.hk-t-i', '.hk-t-m', '.hk-t-s', '.hk-t-pr']) {
    const renk = css.match(new RegExp(`${s.replace(/[.]/g, '\\.')}(?:, [.\\w-]+)? \\{ fill: (#\\w{3,6})`))[1], c = renk.length === 4 ? [255, 255, 255] : hex(renk);
    const k = (L(c) + 0.05) / (L(zemin) + 0.05); assert.ok(k >= 4.5, `${s}: ${k.toFixed(1)}`);
  }
  assert.match(css, /\.hk-on \.hk-birim[^{]*\{ fill: #121a2e; \}/, 'renkli zeminde birim sayıyla aynı renk');
});

// Çelişen veri düzeltmesi (Aralık 2026): küp şeker 2,8 g (TR paketleri 360/kg), yemek kaşığı sıvı yağ 13,5 g (USDA FDC).
// Sayaç, besin tablosu, içerik metinleri, koç ve tarif ekranı aynı sayıyı söyler.
test('tutarlılık: küp şeker ve yemek kaşığı yağ her yerde aynı (calc.SAYAC, foods.js, content.js, koç, tarif)', async () => {
  const { readFileSync } = await import('node:fs');
  const { SAYAC } = await import('../js/calc.js');
  const { FOODS } = await import('../js/foods.js');
  const f = (id) => FOODS.find((x) => x.id === id);
  const por = (id, ad) => f(id).por.find(([a]) => a === ad)[1];
  assert.equal(por('seker', '1 küp'), SAYAC.sekerKupG, 'foods.js küp = sayaç');
  assert.ok(SAYAC.sekerKupG >= 2.4 && SAYAC.sekerKupG <= 3, 'TR küp şeker 2,5–2,8 g');
  const kupKcal = Math.round((f('seker').k * SAYAC.sekerKupG) / 100);
  assert.ok(Math.abs(f('cay-sekerli').k - (f('cay-sekersiz').k + (f('seker').k * SAYAC.sekerKupG) / 100)) < 1, 'şekerli çay = sade çay + 1 küp');
  for (const id of ['zeytinyagi', 'ayicek-yagi']) assert.equal(por(id, '1 yemek kaşığı'), 13.5, id + ' yemek kaşığı 13,5 g');
  const kasik = Math.round((f('zeytinyagi').k * 13.5) / 100 / 10) * 10;
  const metin = ['js/content.js', 'js/koc.js', 'js/tarifEkran.js', 'js/hikayeler.js'].map((y) => readFileSync(new URL('../' + y, import.meta.url), 'utf8')).join(' ');
  for (const m of metin.matchAll(/kaş(?:ık|ığı) yağ[^0-9]{0,8}(\d+) kcal/g)) assert.equal(+m[1], kasik, 'yağ kaşığı: ' + m[0]);
  for (const m of metin.matchAll(/küp şeker[^0-9]{0,8}(\d+) kcal/g)) assert.equal(+m[1], kupKcal, 'küp şeker kcal: ' + m[0]);
  for (const m of metin.matchAll(/küp şeker yaklaşık (\d+) g/g)) assert.equal(+m[1], Math.round(SAYAC.sekerKupG), 'küp şeker g: ' + m[0]);
  for (const m of metin.matchAll(/şekerli çay ~(\d+) kcal/g)) assert.equal(+m[1], f('cay-sekerli').k, 'şekerli çay: ' + m[0]);
});
