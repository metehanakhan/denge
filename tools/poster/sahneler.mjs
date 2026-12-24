import { createRequire } from 'node:module'; import { writeFileSync, existsSync, mkdirSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} }; globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {};
const R = '/tmp/is/tn/js/'; const { GEZI_IL, GEZI_YER } = await import(R + 'turkiyeGeziYer.js'), { geziYukle } = await import(R + 'turkiyeGezi.js'), { sahne } = await import(R + 'turkiyeCizim.js'), { durak } = await import(R + 'turkiyeRota.js');
await geziYukle(Object.keys(GEZI_IL)); mkdirSync('s', { recursive: true });
const hepsi = [...Object.keys(GEZI_IL).map((p) => [p, durak(+p), +p]), ...Object.values(GEZI_YER).map((y) => [y.gezi, y, +y.il])];
if (process.argv[2] === 'liste') { writeFileSync('sahneler.json', JSON.stringify(hepsi.map(([k, d, il]) => ({ k, il, ad: d.ad, kisa: d.kisa || '' })))); console.log(hepsi.length); process.exit(); }
const { Resvg } = createRequire('/tmp/is/kkr/x.js')('@resvg/resvg-js'); const [a, b] = process.argv.slice(2).map(Number);
for (const [k, d] of hepsi.slice(a, b)) { if (existsSync(`s/${k}.png`)) continue; let s = sahne(d, 'kare'); s = s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/ class="[^"]*"/, ''); try { writeFileSync(`s/${k}.svg`, s); writeFileSync(`s/${k}.png`, new Resvg(s, { fitTo: { mode: 'width', value: 480 } }).render().asPng()); } catch (e) { console.log(k, e.message.slice(0, 80)); } }
