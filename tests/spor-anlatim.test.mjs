// Evde spor: anlatım verisi, sayaç kuralları, hazır antrenmanlar ve kayıtlar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const oku = (y) => readFileSync(join(KOK, y), 'utf8');
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.addEventListener ??= () => {};
globalThis.document ??= { addEventListener() {}, documentElement: { dataset: {} } };
const { HAREKETLER_K, HAFTALAR_K, antrenmanYapildi, haftaninAntrenmani } = await import('../js/antrenman.js');
const { HAREKETLER_EK, ANTRENMANLAR, EKIPMAN, antrenmanAdimlari, antrenmanSuresi, uygunAntrenmanlar, hareketBul } = await import('../js/antrenmanKutuphane.js');
const { ANLATIM, fazBul } = await import('../js/hareketAnlatim.js');
const { kasOrani, haritaYeri, harita, klipYolu, MEDYA_SURUM } = await import('../js/hareketOynat.js');
const { YER } = await import('../js/hareketYer.js');
const HEPSI = [...Object.keys(HAREKETLER_K), ...Object.keys(HAREKETLER_EK)];

test('her hareketin anlatımı tam: fazlar bitişik, süre ve kas var, hata ile doğrusu çift', () => {
  assert.equal(HEPSI.length, 28);
  assert.deepEqual(Object.keys(ANLATIM).sort(), [...HEPSI].sort());
  for (const id of HEPSI) {
    const a = ANLATIM[id];
    a.fazlar.forEach((x, i) => { assert.equal(x.bas, i ? a.fazlar[i - 1].son : 0, id); assert.ok(x.son > x.bas && x.ad && x.metin, id); assert.ok(['al', 'ver', 'dogal', ''].includes(x.nefes), id); });
    assert.equal(a.fazlar.at(-1).son, a.sure, id);
    assert.ok(a.kas.some(([, g]) => g), id); assert.ok(a.hatalar.length === 2 && a.hatalar.every((h) => h.length === 2), id);
    assert.equal(fazBul(a, a.sure + 1), a.fazlar.length - 1);
    const h = hareketBul(id); assert.equal(h.teknik.length, 3, id); assert.ok(Object.keys(h.agri).every((k) => ['diz', 'bel', 'omuz'].includes(k)) && Object.keys(h.agri).length, id);
  }
});

test('anlatım süreleri klibi üreten tools/hareket/uret.py ile aynı', () => {
  const py = oku('tools/hareket/uret.py'), sozluk = Object.fromEntries([...py.matchAll(/'([a-z-]+)': (?:lambda i: )?([A-Z]\w+)[,(}]/g)].map(([, id, s]) => [id, s]));
  const sinif = Object.fromEntries([...py.matchAll(/^class (\w+)(?:\((\w+)\))?:\n([\s\S]*?)(?=^class |^def |^# ----|^[A-Z])/gm)].map(([, ad, ust, g]) => [ad, { ust, sure: +(/^ {4}(?:.*; )?sure = ([\d.]+)/m.exec(g)?.[1] || 0) }]));
  const sure = (s) => sinif[s].sure || sure(sinif[s].ust);
  for (const id of HEPSI) assert.equal(sure(sozluk[id]), ANLATIM[id].sure, id);
});

test('kaslar ilk iki tekrarda görünmez, üçüncüde yumuşakça belirir ve kaybolur', () => {
  for (const t of [0, 1, 2.4, 4.7]) { assert.equal(kasOrani(0, t, 4.75), 0); assert.equal(kasOrani(1, t, 4.75), 0); assert.equal(kasOrani(3, t, 4.75), 0); }
  assert.equal(kasOrani(2, 0, 4.75), 0); assert.equal(kasOrani(2, 2.4, 4.75), 1); assert.ok(kasOrani(2, .3, 4.75) > 0 && kasOrani(2, .3, 4.75) < 1); assert.ok(kasOrani(2, 4.7, 4.75) < .1);
});

test('hazır antrenmanlar: süre yazılana %15 yakın, ekipman eksiksiz, esneme ve ısınma bir kez', () => {
  assert.equal(ANTRENMANLAR.length, 14); assert.equal(new Set(ANTRENMANLAR.map((x) => x.id)).size, 14);
  for (const x of ANTRENMANLAR) {
    const dk = antrenmanSuresi(x); assert.ok(Math.abs(dk - x.dk) <= x.dk * .15, `${x.id}: ${dk.toFixed(1)} dk`);
    const l = antrenmanAdimlari(x), gerek = new Set(l.map((q) => q.h.ekip).filter(Boolean));
    assert.deepEqual([...gerek].sort(), [...(x.ekip || [])].sort(), x.id); assert.ok(l.every((q) => q.h.ad && q.h.hedef > 0), x.id); assert.ok(HEPSI.includes(x.kapak), x.id);
    assert.equal(l.length, x.isin.length + x.sogu.length + x.tur * x.hareket.length);
  }
  assert.ok(Object.values(EKIPMAN).every((e) => e.uyari));
});

test('ekipman seçimi ve hamilelik: olmayan ekipman ve yatarak yapılan hareketler gelmez', () => {
  assert.ok(uygunAntrenmanlar([]).every((x) => !x.ekip)); assert.equal(uygunAntrenmanlar([]).length, 8);
  assert.ok(!uygunAntrenmanlar(['lastik']).some((x) => x.ekip?.includes('step'))); assert.equal(uygunAntrenmanlar(['lastik', 'step']).length, 14);
  const h = uygunAntrenmanlar(['lastik', 'step'], { hamile: true });
  assert.ok(h.length && h.every((x) => antrenmanAdimlari(x).every((q) => !q.h.yat)));
});

test('spor ve gövde ölçüsü klipleri siteye ve APK paketine girer', () => {
  for (const [y, hedef] of [['pages', '_site'], ['android', 'www'], ['apk-deneme', 'www']]) assert.match(oku(`.github/workflows/${y}.yml`), new RegExp(`^ +mkdir -p ${hedef}/medya && cp -r medya/hareket medya/beden medya/rehber ${hedef}/medya/(\\s|$)`, 'm'), y);
});

test('hareket metinlerinde zıplama önerilmez', () => {
  for (const id of HEPSI) assert.doesNotMatch(hareketBul(id).teknik.join(' '), /zıpla/i, id);
});

test('eski program ve kayıtlar değişmez; ek antrenman ayrı listede', () => {
  assert.equal(HAFTALAR_K.length, 8); assert.equal(Object.keys(HAREKETLER_K).length, 8);
  const s = { profil: {}, antrenman: { baslangic: '2026-12-01', gecmis: [{ t: '2026-12-02', hafta: 1 }], ek: [{ t: '2026-12-03', id: 'tum-20', kuvvet: true, sure: 20 }, { t: '2026-12-04', id: 'esneme-10', sure: 10 }] } };
  assert.ok(antrenmanYapildi('2026-12-02', s)); assert.ok(antrenmanYapildi('2026-12-03', s)); assert.ok(!antrenmanYapildi('2026-12-04', s));
  assert.equal(haftaninAntrenmani('2026-12-05', s), 1);
});

test('kas haritası antrenörü kapatmaz: her hareketin klibindeki boş yere konur, aynada yer de aynalanır', () => {
  const bos = (k, sag, i) => parseInt(YER[k][(sag ? 20 : 0) + i], 36) / 35;
  assert.equal(Object.keys(YER).length, 56);
  for (const c of 'ke') for (const id of HEPSI) for (const [gen, yuk] of [[390, 340], [360, 190]]) for (const ayna of [false, true]) {
    const k = `${c}-${id}`, h = (w) => w * .95 + 30, r = haritaYeri(k, gen, yuk, h, { ayna }); assert.match(YER[k], /^[0-9a-z]{40}$/, k);
    if (!r) continue;
    assert.ok(r.y >= 0 && r.y + h(r.w) <= yuk, k);
    for (let i = Math.floor(r.y / yuk * 20); i < Math.min(20, (r.y + h(r.w)) / yuk * 20); i++) assert.ok((gen - yuk) / 2 + bos(k, r.sag !== ayna, i) * yuk >= r.x + r.w, `${k} ${gen} ${i}`);
  }
  const html = harita('otur-kalk'); assert.match(html, /Ön bacak, kalça<\/b><span>Yardımcı: arka bacak/); assert.equal((html.match(/k-otur-kalk-harita|e-otur-kalk-harita/g) || []).length, 2);
});

test('spor medyasının sürümü oynatıcı ile servis çalışanında aynı', () => {
  assert.match(klipYolu('otur-kalk', 'webm'), new RegExp(`\\.webm\\?v=${MEDYA_SURUM}$`)); assert.ok(oku('sw.js').includes(`const HAREKET = '?v=${MEDYA_SURUM}';`));
  for (const y of ['js/hikayeler.js', 'js/views/vucut.js', 'js/antrenmanEkran.js', 'js/sporEkran.js']) assert.doesNotMatch(oku(y), /"medya\/hareket\//, y);
});

test('kadın ve erkek klipleri, durağan kareleri ve kas haritaları eksiksiz; toplam 16 MB altında; oynatıcı cinsiyete göre seçer', () => {
  let top = 0;
  for (const c of 'ke') for (const id of HEPSI) for (const d of [`${id}.webm`, `${id}.webp`, `${id}-b.webp`, `${id}-harita.webp`]) { const y = join(KOK, 'medya', 'hareket', `${c}-${d}`); assert.ok(existsSync(y), `${c}-${d}`); const b = statSync(y).size; top += b; assert.ok(b > 500 && b < 700_000, `${c}-${d} ${b}`); }
  assert.ok(top < 16e6, `${top}`);
  assert.match(oku('js/hareketOynat.js'), /cinsiyet === 'k' \? 'k' : 'e'/);
});

test('atıf uygulamanın içinde: kaynaklar sayfası kas haritasının (CC BY 4.0) ve antrenörlerin (MIT) sahibini, lisansını ve değişikliği yazar', async () => {
  const { readFileSync } = await import('node:fs');
  const k = readFileSync(new URL('../js/yemekGorsel.js', import.meta.url), 'utf8').split('export async function fotoKaynaklariAc')[1].split('\n}\n')[0];
  for (const x of ['BodyParts3D', '© The Database Center for Life Science', "'CC BY 4.0')}, değiştirildi", 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html', 'Microsoft Rocketbox', 'Copyright (c) 2020 Microsoft']) assert.ok(k.includes(x), x);
});
