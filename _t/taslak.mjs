import { tarayiciAc, bekle } from '../tools/tarayici.mjs'; import { writeFileSync, mkdirSync } from 'node:fs';
const c = process.argv[2]; mkdirSync(c, { recursive: true });
const t = await tarayiciAc({ genislik: 3460, yukseklik: 690, olcek: 1, mobil: false });
await t.cdp('Emulation.setDeviceMetricsOverride', { width: 3460, height: 690, deviceScaleFactor: 1, mobile: false });
await t.git('/_t/taslak.html'); await bekle(1500);
const r = await t.cdp('Page.captureScreenshot', { format: 'png' }); writeFileSync(c + '/taslak.png', Buffer.from(r.data, 'base64')); await t.kapat(); process.exit(0);
