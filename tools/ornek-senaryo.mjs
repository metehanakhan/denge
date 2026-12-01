// Deniz senaryosu (Prompt Q): kurulum arayüzden, 3 öğün + su + tartı, ölçüler; sayılar docs/bilim/ornek-profil.md ile karşılaştırılır.
//   node tools/ornek-senaryo.mjs   → tablo; uyuşmazlık varsa çıkış kodu 1
import { tarayiciAc, bekle } from './tarayici.mjs';

const BEKLENEN = { bmr: 2205, tdee: 3032, hedef: 2120, protein: 153, kgEnerji: 7839 };
const t = await tarayiciAc({ genislik: 390, yukseklik: 844 });
const { js, git } = t;
const tikla = (s) => js(`const e = [...document.querySelectorAll(${JSON.stringify(s)})].at(-1); e.click(); return !!e`);
const yaz = (s, v) => js(`const e = document.querySelector(${JSON.stringify(s)}); e.value = ${JSON.stringify(String(v))}; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }));`);

await git('/#/bugun');
for (let i = 0; i < 40 && !(await js('return !!document.querySelector("#k-yas")')); i++) await bekle(100);
// Kurulum: erkek, 35, 188 cm, 120 kg, hedef 95, dengeli hız, az hareketli
await yaz('#k-ad', 'Deniz'); await js(`document.querySelector('[data-cins="e"]')?.click()`); await yaz('#k-yas', 35); await tikla('[data-ileri]'); await bekle(200);
await tikla('[data-deneyim]'); await tikla('[data-ileri]'); await bekle(200);
await yaz('#k-boy', 188); await yaz('#k-kilo', 120); await tikla('[data-ileri]'); await bekle(200);
await yaz('#k-hedef', 95); await js(`document.querySelector('[data-hiz="0.75"]')?.click()`); await tikla('[data-ileri]'); await bekle(200);
await js(`document.querySelector('[data-akt="1.375"]')?.click()`); await tikla('[data-ileri]'); await bekle(900);
const planHikaye = await js(`return [...document.querySelectorAll('.hikaye .hk-kart h2, .hikaye .hk-kart h3, .hikaye [data-hk-duyuru]')].map((x) => x.textContent).join(' | ')`);
await tikla('[data-ileri]'); await bekle(900);
// 3 öğün (arama ile), su, tartı
const ekle = async (ogun, ara) => {
  await tikla(`.satir-eylem[data-ogun="${ogun}"]`); await bekle(500);
  await yaz('.sayfa [data-ara]', ara); await bekle(500);
  await tikla('.sayfa [data-besin]'); await bekle(500);
  await tikla('.sayfa [data-kaydet]'); await bekle(400);
  await js(`for (const s of document.querySelectorAll('.sayfa [data-kapat]')) s.click();`); await bekle(300);
};
await ekle('kahvalti', 'menemen'); await ekle('ogle', 'mercimek'); await ekle('aksam', 'tavuk');
await tikla('[data-su="250"]'); await tikla('[data-su="250"]'); await bekle(300);
await js(`const { store, anahtar } = await import('/js/store.js'); const s = await import('/js/sayfalar.js'); s.tartiKaydet ? s.tartiKaydet(anahtar(), 119.6) : store.guncelle((x) => { x.tarti = x.tarti.filter((y) => y.t !== anahtar()); x.tarti.push({ t: anahtar(), kg: 119.6 }); });`);
// Ölçüler
await js(`const { store, anahtar } = await import('/js/store.js'); store.guncelle((s) => { s.olcum.push({ t: anahtar(), boyun: 43, bel: 118.5, karin: 122, kalca: 123 }); });`);
await bekle(400);
const r = await js(`const c = await import('/js/calc.js'); const { store } = await import('/js/store.js'); const s = store.get(); const p = s.profil; const pl = c.plan(); const yd = c.yagDurumu(p);
  const sg = await import('/js/saglik.js'); const g = c.gunToplam((await import('/js/store.js')).anahtar());
  return { bmr: Math.round(pl.bmr), tdee: Math.round(pl.tdee), hedef: pl.hedef, protein: pl.protein, kgEnerji: Math.round(pl.kgEnerji), kaynak: pl.tdeeKaynak,
    yag: { navy: yd.navy && +yd.navy.toFixed(1), rfm: yd.rfm && +yd.rfm.toFixed(1), oran: +yd.oran.toFixed(1), yontem: yd.yontem }, apne: sg.apneDurumu(),
    gun: { kcal: Math.round(g.k), su: g.su, ogun: Object.fromEntries(Object.entries(s.gunler[Object.keys(s.gunler)[0]]?.ogun || {}).map(([k, v]) => [k, v.length])) },
    tarti: s.tarti.at(-1), profil: { boy: p.boy, kilo: p.kilo, yas: p.yas, hedefKilo: p.hedefKilo, aktivite: p.aktivite, hiz: p.hiz } }`);
await git('/?senaryo=1#/bugun'); await bekle(900);
const bugun = await js(`return { buyuk: document.querySelector('.kahraman-sayi')?.textContent.replace(/\\s+/g, ' '), mezura: document.querySelector('[data-tur="kalori"] svg.mezura')?.getAttribute('aria-label') }`);
await git('/?senaryo=2#/vucut'); await bekle(1200);
const olcum = await js(`return { yag: document.querySelector('[data-yag-durumu]')?.textContent.replace(/\\s+/g, ' ').trim(), apne: !!document.querySelector('.apne-soru') }`);
const hatalar = t.hatalar.slice();
await t.kapat();

const uyusmayan = Object.entries(BEKLENEN).filter(([k, v]) => Math.abs(r[k] - v) > (k === 'kgEnerji' ? 60 : 2));
console.log(JSON.stringify({ planHikaye, ...r, bugun, olcum, hatalar }, null, 1));
console.log(uyusmayan.length ? `\n✗ ornek-profil.md ile uyuşmayan: ${uyusmayan.map(([k, v]) => `${k} ${r[k]} ≠ ${v}`).join(', ')}` : '\n✓ BMR, harcama, hedef, protein ve kg enerjisi ornek-profil.md ile tutuyor');
process.exit(uyusmayan.length || hatalar.length ? 1 : 0);
