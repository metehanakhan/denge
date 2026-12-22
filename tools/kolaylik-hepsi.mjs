#!/usr/bin/env node
// Kolaylık turunun bütün çekimlerini yan yana koşar (GitHub'da 4 çekirdek: tek tek ~10 dk yerine ~3 dk).
//   node tools/kolaylik-hepsi.mjs [once|sonra]
import { spawn } from 'node:child_process';
const evre = process.argv[2] || 'sonra';
const ISLER = [['ekranlar', '--tema', 'koyu'], ['yemek', 'kayit', '--tema', 'koyu'], ['ayarlar', 'kurulum', '--tema', 'koyu'], ['ayarlar', '--tema', 'acik'], ['icsayfa', '--tema', 'koyu'], ['icsayfa', '--tema', 'acik'], ['yenilik', 'grafik', '--tema', 'koyu'], ['yenilik', 'grafik', '--tema', 'acik'], ['yenilik', 'grafik', '--tema', 'acik', '--genislik', '360'], ['yenilik', '--tema', 'koyu', '--genislik', '360'], ['ekranlar', 'yemek', 'kayit', '--tema', 'acik'], ['ekranlar', 'yemek', 'kayit', '--tema', 'koyu', '--genislik', '360']];
// Yalnız adı geçen akışlar: node tools/kolaylik-hepsi.mjs sonra icsayfa ayarlar
const sec = process.argv.slice(3);
const SECILI = sec.length ? ISLER.map((a) => [...a.filter((x) => sec.includes(x)), ...a.slice(a.indexOf('--tema'))]).filter((a) => !a[0].startsWith('--')) : ISLER;
const kodlar = await Promise.all(SECILI.map((a) => new Promise((coz) => spawn(process.execPath, ['tools/kolaylik-cekim.mjs', evre, ...a], { stdio: 'inherit' }).on('exit', coz))));
process.exit(kodlar.some(Boolean) ? 1 : 0);
