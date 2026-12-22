#!/usr/bin/env node
// Sahne verileri: gerçek köprünün (js/widgetKopru.js widgetOzeti) ürettiği özetler, yapay örnek kayıtlarla.
// node tools/widget-cihaz/veri.mjs <klasör> → <klasör>/<sahne>.b64
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const depo = {};
globalThis.localStorage = { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.location = { hash: '#/bugun', search: '', href: 'http://yerel/' };
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} } }, documentElement: { dataset: {} } };
const { store, anahtar, gunEkle } = await import('../../js/store.js');
const { widgetOzeti } = await import('../../js/widgetKopru.js');
const cikti = process.argv[2];
mkdirSync(cikti, { recursive: true });
const b = anahtar();
const y = (k, p = 20) => ({ id: 'x', ad: 'Örnek', k, p, c: 30, f: 9 });
const koc = () => ({ cumle: "998 kcal'in var.", soru: 'Akşama ne yesem?' });
function kur({ ogun = {}, su = 1500, adim = 7440, gunluk = [1880, 2120, 1760, 2390, 0, 1950], tartiGun = 0, widget = {}, profil = {}, tarti = true } = {}) {
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, kurulumTarihi: gunEkle(b, -60), cinsiyet: 'e', yas: 35, boy: 181, kilo: 106.5, baslangicKilo: 114, hedefKilo: 88, mod: 'ver', bardak: 250 }, { ramazan: undefined }, profil);
    s.tarti = tarti ? Array.from({ length: 30 }, (_, i) => ({ t: gunEkle(b, -58 + i * 2 - tartiGun), kg: Math.round((114 - i * 0.25 + [0.3, -0.4, 0.1, -0.2, 0.5][i % 5]) * 10) / 10 })).filter((x) => x.t <= gunEkle(b, -tartiGun)) : [];
    s.gunler = Object.fromEntries(gunluk.map((k, i) => [gunEkle(b, i - 6), { ogun: { kahvalti: k ? [y(k * 0.3)] : [], ogle: k ? [y(k * 0.7)] : [], aksam: [], ara: [] }, su: 2000, hareket: [], adim: 8000 }]));
    s.gunler[b] = { ogun: { kahvalti: [y(313, 18)], ogle: [y(729, 36)], aksam: [], ara: [], ...ogun }, su, hareket: [], adim };
    s.widget = widget;
  });
}
const yaz = (ad, degis = (o) => o) => writeFileSync(join(cikti, `${ad}.b64`), Buffer.from(JSON.stringify(degis(widgetOzeti(store.get(), { koc })))).toString('base64'));
kur(); yaz('normal');
yaz('eski', (o) => ({ ...o, tarih: gunEkle(b, -3) }));
kur({ widget: { kiloSade: true } }); yaz('sade');
kur({ widget: { kiloGoster: true }, ogun: { aksam: [y(1650, 60)] }, su: 3250 }); yaz('asim');
kur({ ogun: { kahvalti: [], ogle: [] }, su: 0, adim: 0, gunluk: [], tarti: false }); yaz('bos');
kur({ ogun: { kahvalti: [], ogle: [] }, su: 0, tartiGun: 9 }); yaz('tarti');
kur(); yaz('uzun', (o) => ({ ...o, kcal: { yenen: 1234, hedef: 13579, hedefTaban: 13579 }, protein: { g: 1234, hedef: 2345 }, su: { ml: 9000, hedef: 10000, bardak: 200 }, adim: { sayi: 123456, hedef: 100000, var: true }, ogunler: { kahvalti: 1234, ogle: 12345, aksam: 0, ara: 1450 } }));
store.guncelle((s) => { s.profil.kurulum = false; }); yaz('kurulum');
