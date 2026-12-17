// Mebran 120 gece eğitimi (js/mebraBilgiGunluk.js): yeni konuların soruları derlemden toplanır (her konu en az iki soru).
import { DERLEM_121 } from './veri/mebra-121-derlem.mjs';
import { GUNLUK_KONULARI } from '../js/mebraBilgiGunluk.js';

const YENI = new Set(GUNLUK_KONULARI.map((k) => k.id));
export const SORULAR_121 = {};
for (const [q, n, id] of DERLEM_121.bilgi121) if (n === 'bilgi' && YENI.has(id)) (SORULAR_121[id] ||= []).push(q);
