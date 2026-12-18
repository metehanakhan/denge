// Mebran 120 gece eğitimi (js/mebraSohbet.js EKRAN_KONULARI): ekran kavramı konularının soruları derlemden.
import { DERLEM_122 } from './veri/mebra-122-derlem.mjs';
import { EKRAN_KONULARI } from '../js/mebraSohbet.js';

const YENI = new Set(EKRAN_KONULARI.map((k) => k.id));
export const SORULAR_122 = {};
for (const [q, n, id] of Object.values(DERLEM_122).flat()) if (n === 'bilgi' && YENI.has(id)) (SORULAR_122[id] ||= []).push(q);
