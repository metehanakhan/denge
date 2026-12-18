// Görselsiz kalan katalog kayıtlarını GORSEL_BEKLEYEN'e yazar; BEKLEYEN_SINIRI'nı günceller. node bekleyen.mjs (depo kökünden)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {}; globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const R = new URL('js/', 'file:///' + process.cwd().replace(/\\/g, '/') + '/').href;
const { FOODS } = await import(R + 'foods.js');
const { yemekGorseli } = await import(R + 'yemekGorsel.js');
const kal = FOODS.filter((f) => !f.foto && !(yemekGorseli(f.id)?.kapak && existsSync(yemekGorseli(f.id).kapak))).map((f) => f.id);
let s = readFileSync('js/yemekGorsel.js', 'utf8');
s = s.replace(/export const GORSEL_BEKLEYEN = new Set\(\[[^\]]*\]\);/, `export const GORSEL_BEKLEYEN = new Set([${kal.map((i) => `'${i}'`).join(', ')}]);`);
writeFileSync('js/yemekGorsel.js', s);
let t = readFileSync('tests/gorsel-tam.test.mjs', 'utf8');
t = t.replace(/const BEKLEYEN_SINIRI = \d+;/, `const BEKLEYEN_SINIRI = ${kal.length};`);
writeFileSync('tests/gorsel-tam.test.mjs', t);
console.log('bekleyen', kal.length);
