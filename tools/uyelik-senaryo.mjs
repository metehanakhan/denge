// Eşitleme senaryoları: tests/esitle.test.mjs sahte sunucuyla, tools/uyelik-sql-deneme.mjs gerçek Postgres'le koşar.
import assert from 'node:assert/strict';
import { esitle, sabit, kayitlara, yeniNo } from '../js/esitle.js';
const kopya = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

/** uyelik.sql esitle()'nin bellekteki eşi */
export function sahteSunucu(sayfa = 400) {
  const K = new Map(); let n = 0;
  return async ({ p_degisen, p_son }) => {
    const yazilan = [], kendi = new Set();
    for (const x of kopya(p_degisen)) {
      const a = `${x.t}|${x.a}`, e = K.get(a);
      if ((e && e.s !== (x.s || 0)) || (!e && x.d)) continue;
      n++; K.set(a, { t: x.t, a: x.a, v: x.d ? null : x.v, d: !!x.d, s: n, z: x.z }); yazilan.push({ t: x.t, a: x.a, s: n }); kendi.add(a);
    }
    const g = [...K.entries()].filter(([a, x]) => x.s > p_son && !kendi.has(a)).map(([, x]) => x).sort((a, b) => a.s - b.s).slice(0, sayfa), kaldi = g.length === sayfa;
    return kopya({ yazilan, gelen: g, son: kaldi ? g.at(-1).s : n, kaldi });
  };
}
const VARSAYILAN = () => ({ v: 3, profil: { kurulum: false, ad: '', kilo: 114, hedefKilo: 88 }, gunler: {}, tarti: [], olcum: [], favori: [], son: [], program: { aktif: true, baslangic: null, isaret: {} } });
let saat = Date.parse('2026-12-24T10:00:00Z');
/** Bir telefon: js/store.js'in kayıt davranışı, tabanı ve diski */
export function telefon(cagir, { kurulu = true } = {}) {
  let d = VARSAYILAN(), taban = null, disk;
  if (kurulu) d.profil = { ...d.profil, kurulum: true, ad: 'Deniz', kilo: 90 };
  const store = { get: () => d, guncelle: (f) => { f(d); }, sessiz: (f) => { f(d); } };
  const depo = { oku: async () => kopya(taban), yaz: async (t) => { taban = kopya(t); } };
  const baglam = { cagir, depo, store, veriSurumu: 3, simdi: () => (saat += 1000) };
  return { baglam, store, durum: () => d, yaz: (f) => f(d), esitle: () => esitle(baglam), diskeYaz: () => { disk = kopya(d); }, cok: () => { if (disk) d = kopya(disk); },
    yedekYukle: (y) => { d = { ...VARSAYILAN(), ...kopya(y), esit: { tercih: 'yerel' } }; }, sifirla: () => { d = VARSAYILAN(); } };
}
const ozet = (t) => { const k = kayitlara(t.durum()); return sabit(Object.fromEntries([...k].map(([a, v]) => [a, Array.isArray(v) ? [...v].map(sabit).sort() : v]))); };
const bulus = async (...l) => { for (let i = 0; i < 3; i++) for (const t of l) await t.esitle(); for (const t of l) assert.equal(ozet(t), ozet(l[0])); };
const G = '2026-12-24';
const ogle = (...l) => ({ ogun: { ogle: l.map((id) => ({ id, ad: id, k: 100 })) }, su: 0, hareket: [], adim: 0 });

export const senaryolar = {
  'yeni telefon her şeyi geri getirir, varsayılan profil hesabı bozmaz': async (sunucu) => {
    const c = await sunucu(), a = telefon(c);
    a.yaz((s) => { for (let i = 1; i <= 28; i++) s.gunler[`2026-11-${String(i).padStart(2, '0')}`] = ogle('m' + i); s.tarti = [{ t: '2026-11-01', kg: 92 }, { t: G, kg: 88.4 }]; s.profil.kilo = 88.4; s.program.baslangic = '2026-11-01'; });
    await a.esitle();
    const b = telefon(c, { kurulu: false });
    await b.esitle();
    assert.equal(b.durum().profil.ad, 'Deniz'); assert.equal(b.durum().profil.kilo, 88.4); assert.equal(Object.keys(b.durum().gunler).length, 28); assert.equal(b.durum().program.baslangic, '2026-11-01');
    await a.esitle(); assert.equal(a.durum().profil.ad, 'Deniz'); await bulus(a, b);
  },
  'yeni üye: kurulum bitmeden varsayılanlar yollanmaz': async (sunucu) => {
    const c = await sunucu(), a = telefon(c, { kurulu: false });
    await a.esitle(); await a.esitle();
    a.yaz((s) => { s.profil = { ...s.profil, kurulum: true, ad: 'Ece', kilo: 70 }; s.tarti = [{ t: G, kg: 70 }]; });
    await a.esitle(); const b = telefon(c, { kurulu: false }); await b.esitle(); assert.equal(b.durum().profil.ad, 'Ece'); await bulus(a, b);
  },
  'hesapsız kullanılan telefon hesaba bağlanınca iki yanın kaydı da kalır': async (sunucu) => {
    const c = await sunucu(), a = telefon(c), b = telefon(c);
    a.yaz((s) => { s.gunler[G] = ogle('corba'); s.tarti = [{ t: '2026-12-20', kg: 90 }]; }); await a.esitle();
    b.yaz((s) => { s.gunler[G] = ogle('salata'); s.tarti = [{ t: '2026-12-22', kg: 89 }]; }); await bulus(b, a);
    assert.deepEqual(a.durum().gunler[G].ogun.ogle.map((x) => x.id).sort(), ['corba', 'salata']); assert.equal(a.durum().tarti.length, 2); assert.equal(a.durum().profil.kilo, 89);
  },
  'silinen öğün öteki telefonda da silinir': async (sunucu) => {
    const c = await sunucu(), a = telefon(c), b = telefon(c);
    a.yaz((s) => { s.gunler[G] = ogle('x', 'y'); }); await bulus(a, b);
    b.yaz((s) => { s.gunler[G].ogun.ogle = s.gunler[G].ogun.ogle.filter((m) => m.id !== 'x'); }); await bulus(b, a);
    assert.deepEqual(a.durum().gunler[G].ogun.ogle.map((m) => m.id), ['y']);
  },
  'çevrimdışı iki telefon aynı güne yazar': async (sunucu) => {
    const c = await sunucu(), a = telefon(c), b = telefon(c);
    a.yaz((s) => { s.gunler[G] = ogle('x'); }); await bulus(a, b);
    a.yaz((s) => { s.gunler[G].ogun.ogle.push({ id: 'a1', k: 5 }); s.gunler[G].su += 250; }); b.yaz((s) => { s.gunler[G].ogun.ogle.push({ id: 'b1', k: 6 }); s.gunler[G].su += 500; });
    await bulus(a, b); assert.deepEqual(a.durum().gunler[G].ogun.ogle.map((m) => m.id).sort(), ['a1', 'b1', 'x']); assert.equal(a.durum().gunler[G].su, 750);
  },
  'yedekten dönüş hesaptaki yeni kaydı silmez': async (sunucu) => {
    const c = await sunucu(), a = telefon(c);
    a.yaz((s) => { s.gunler['2026-12-01'] = ogle('eski'); s.profil.hedefKilo = 80; }); const yedek = kopya(a.durum()); await a.esitle();
    a.yaz((s) => { s.gunler[G] = ogle('yeni'); s.profil.hedefKilo = 75; }); await a.esitle();
    a.yedekYukle(yedek); await a.esitle(); assert.ok(a.durum().gunler[G]); assert.ok(a.durum().gunler['2026-12-01']); assert.equal(a.durum().profil.hedefKilo, 80);
    const b = telefon(c, { kurulu: false }); await bulus(a, b); assert.equal(b.durum().profil.hedefKilo, 80);
  },
  'kaydı bozulup sıfırdan açılan telefon hesabı silmez, geri alır': async (sunucu) => {
    const c = await sunucu(), a = telefon(c), b = telefon(c);
    a.yaz((s) => { s.gunler[G] = ogle('x'); s.tarti = [{ t: G, kg: 88 }]; }); await bulus(a, b);
    a.sifirla(); await a.esitle(); assert.deepEqual(a.durum().tarti, [{ t: G, kg: 88 }]); assert.equal(a.durum().profil.ad, 'Deniz'); await bulus(a, b);
  },
  'eşitleme diske yazılmadan kapanırsa gelen kayıt silinmiş sayılmaz': async (sunucu) => {
    const c = await sunucu(), a = telefon(c), b = telefon(c);
    a.yaz((s) => { s.gunler['2026-12-23'] = ogle('x'); }); await bulus(a, b); a.diskeYaz();
    b.yaz((s) => { s.gunler[G] = ogle('y'); }); await b.esitle(); await a.esitle(); a.cok(); assert.ok(!a.durum().gunler[G]);
    await bulus(a, b); assert.ok(b.durum().gunler[G]); assert.ok(a.durum().gunler[G]);
  },
  'uzun geçmiş parça parça gider ve gelir': async (sunucu) => {
    const c = await sunucu(), a = telefon(c);
    a.yaz((s) => { for (let i = 0; i < 900; i++) s.gunler[new Date(Date.UTC(2024, 6, 1 + i)).toISOString().slice(0, 10)] = ogle('g' + i); });
    const r = await a.esitle(); assert.ok(r.giden >= 900); const b = telefon(c, { kurulu: false }); await b.esitle(); assert.equal(Object.keys(b.durum().gunler).length, 900); await bulus(a, b);
  },
  'örnek veri hesaba gitmez; daha yeni sürümün kaydına dokunulmaz': async (sunucu) => {
    const c = await sunucu(), a = telefon(c); a.yaz((s) => { s.demo = true; }); assert.deepEqual(await a.esitle(), { durdu: 'demo' });
    const b = telefon(c); await b.esitle(); b.yaz((s) => { s.v = 9; }); await b.esitle(); const e = telefon(c); assert.deepEqual(await e.esitle(), { durdu: 'surum' });
  },
};

/** Rastgele: eklenen öğün hiçbir telefonda silinmediyse sonunda hepsinde vardır; silinen hiçbirinde yoktur (çökme olmayan turda) */
export async function rastgeleDeneme(tohum, cagir) {
  let x = tohum * 2654435761 % 4294967296; const r = (n) => { x = (x * 1664525 + 1013904223) % 4294967296; return Math.floor((x / 4294967296) * n); };
  const T = [telefon(cagir), telefon(cagir), telefon(cagir)], eklenen = new Set(), silinen = new Set(), cokmeli = tohum % 2 === 0;
  for (let i = 0; i < 70; i++) {
    const t = T[r(3)], g = `2026-12-${10 + r(5)}`, is = r(10);
    if (is < 4) { const id = yeniNo(); eklenen.add(id); t.yaz((s) => { (s.gunler[g] ??= ogle()).ogun.ogle.push({ id, k: r(500) }); }); if (cokmeli) t.diskeYaz(); }
    else if (is < 5) t.yaz((s) => { const l = s.gunler[g]?.ogun.ogle; if (l?.length) silinen.add(l.splice(r(l.length), 1)[0].id); if (cokmeli) t.diskeYaz(); });
    else if (is < 6) t.yaz((s) => { s.tarti = [...s.tarti.filter((y) => y.t !== g), { t: g, kg: 80 + r(100) / 10 }].sort((p, q) => p.t.localeCompare(q.t)); if (cokmeli) t.diskeYaz(); });
    else if (is < 9) await t.esitle();
    else if (cokmeli) t.cok();
  }
  await bulus(...T);
  const son = new Set(Object.values(T[0].durum().gunler).flatMap((g) => g.ogun.ogle.map((m) => m.id)));
  for (const id of eklenen) if (!silinen.has(id)) assert.ok(son.has(id), `tohum ${tohum}: ${id} kayboldu`);
  if (!cokmeli) for (const id of silinen) assert.ok(!son.has(id), `tohum ${tohum}: ${id} geri geldi`);
}
