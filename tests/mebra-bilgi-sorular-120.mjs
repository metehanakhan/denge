// Mebran 120 (17 Aralık; js/mebraIcerik.js): yeni etiket, katkı ve diyetisyen konularının soruları. Derlemden (tests/veri/
// mebra-120-derlem.mjs) konu konu toplanır; tests/mebra-bilgi-sorular.mjs bunları SORULAR'a ekler (her konu en az iki soru).
import { DERLEM_120 } from './veri/mebra-120-derlem.mjs';

const YENI = new Set(['nova', 'nutriscore', 'trafik-isigi', 'paket-arkasi', 'katki-maddesi', 'adi', 'etiket-sekersiz', 'etiket-dogal', 'palm-yagi', 'alerjen-iz',
  'vegan-etiket', 'besin-cesitliligi', 'protein-ogun', 'tatil-beslenme', 'sinema']);
export const SORULAR_120 = {};
for (const [q, n, id] of DERLEM_120.bilgi120) if (n === 'bilgi' && YENI.has(id)) (SORULAR_120[id] ||= []).push(q);
