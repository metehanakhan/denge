#!/usr/bin/env node
// Kolaylık turunun bütün çekimlerini yan yana koşar (GitHub'da 4 çekirdek: tek tek ~10 dk yerine ~3 dk).
//   node tools/kolaylik-hepsi.mjs [once|sonra]
import { spawn } from 'node:child_process';
const evre = process.argv[2] || 'sonra';
const ISLER = [['ekranlar', '--tema', 'koyu'], ['yemek', 'kayit', '--tema', 'koyu'], ['ayarlar', 'kurulum', '--tema', 'koyu'], ['ayarlar', '--tema', 'acik'], ['ekranlar', 'yemek', 'kayit', '--tema', 'acik'], ['ekranlar', 'yemek', 'kayit', '--tema', 'koyu', '--genislik', '360']];
const kodlar = await Promise.all(ISLER.map((a) => new Promise((coz) => spawn(process.execPath, ['tools/kolaylik-cekim.mjs', evre, ...a], { stdio: 'inherit' }).on('exit', coz))));
process.exit(kodlar.some(Boolean) ? 1 : 0);
