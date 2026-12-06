// Deniz senaryosu (Prompt Q): kurulum arayüzden, 3 öğün + su + tartı, ölçüler; sayılar docs/bilim/ornek-profil.md ile karşılaştırılır.
//   node tools/ornek-senaryo.mjs   → tablo; uyuşmazlık varsa çıkış kodu 1
import { tarayiciAc, bekle } from './tarayici.mjs';

const BEKLENEN = { bmr: 2101, tdee: 2889, hedef: 2020, protein: 142, kgEnerji: 7813 };
const t = await tarayiciAc({ genislik: 390, yukseklik: 844 });
const { js, git } = t;
const tikla = (s) => js(`const e = [...document.querySelectorAll(${JSON.stringify(s)})].at(-1); e.click(); return !!e`);
const yaz = (s, v) => js(`const e = document.querySelector(${JSON.stringify(s)}); e.value = ${JSON.stringify(String(v))}; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }));`);

await git('/#/bugun');
// Kurulum (R2 akışı; Sıra 20 yapay örnek): erkek, 35, 181 cm, 114 kg, hedef 88, az hareketli, dengeli hız
const { kurulumuGec } = await import('./kurulum-gec.mjs');
let planHikaye = '';
await kurulumuGec({ js, bekle }, { planda: async () => { planHikaye = await js(`return document.querySelector('.k-plan-hedef')?.textContent.replace(/\\s+/g, ' ').trim()`); } });
// Y4 (1.15.0): yeni kurulum kademeli proteinle başlar (1. hafta 1,2 g/kg = 106 g). ornek-profil.md tam hedefi (1,6 g/kg,
// 142 g) anlattığı için Deniz ilk gün "Daha önce kalori saydın mı?" sorusuna "Evet" der (görev kartındaki soru).
await js(`(await import('/js/tanis.js')).tanisAc('deneyim');`); await bekle(500);
await js(`document.querySelector('[data-tanis-deneyim="var"]').click();`); await bekle(600);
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
await js(`const { store, anahtar } = await import('/js/store.js'); const s = await import('/js/sayfalar.js'); s.tartiKaydet ? s.tartiKaydet(anahtar(), 113.6) : store.guncelle((x) => { x.tarti = x.tarti.filter((y) => y.t !== anahtar()); x.tarti.push({ t: anahtar(), kg: 113.6 }); });`);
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
