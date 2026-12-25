// Simge seti "Dolu kutu" (docs/tasarim/yeni/simgeler/SIMGELER.md, kullanıcının seçimi: 5, koyu kutu + ışıltı).
// Tek yer: ad → { r1, r2 (degrade, açık → koyu), govde (dolu şekil), detay (kutu zeminiyle oyulan), cizgi (degrade çizgi) }.
// 24×24 glif alanı; kutu 42×42 (liste) ya da 84×84 (büyük), köşe 13/42. Koyu mürekkep kutu iki temada da koyu
// (Gece #1A2340, Gün #14201B), sağ altta konu renginde bulanık ışıltı. İlk 12 simge referans SVG'lerden (svg5/) birebir.
// Hazır kütüphaneden kopya yok; emoji yok.

export const SIMGELER = {
  // ---- Referans (svg5/) ----
  profil: { r1: '#FF9A76', r2: '#F2553A', govde: '<circle cx="12" cy="7.6" r="4.6"/><path d="M12 14c4.6 0 8.3 2.5 8.3 5.4 0 1-.8 1.6-1.8 1.6h-13c-1 0-1.8-.6-1.8-1.6C3.7 16.5 7.4 14 12 14z"/>' },
  hesap: { r1: '#B89CFF', r2: '#7B55F0', govde: '<rect x="5" y="2.5" width="14" height="19" rx="3.5"/>', detay: '<rect x="8" y="5.5" width="8" height="4" rx="1.2"/><circle cx="9" cy="13.2" r="1.2"/><circle cx="12" cy="13.2" r="1.2"/><circle cx="15" cy="13.2" r="1.2"/><circle cx="9" cy="17.2" r="1.2"/><circle cx="12" cy="17.2" r="1.2"/><circle cx="15" cy="17.2" r="1.2"/>' },
  modlar: { r1: '#FFD36E', r2: '#F2A20C', govde: '<circle cx="9.5" cy="7.5" r="3"/><circle cx="15" cy="16.5" r="3"/>', detay: '<circle cx="9.5" cy="7.5" r="1.1"/><circle cx="15" cy="16.5" r="1.1"/>', cizgi: '<path d="M4 7.5h2.5M12.5 7.5H20M4 16.5h8M18 16.5h2"/>' },
  program: { r1: '#A8E86A', r2: '#56B82A', govde: '<circle cx="5" cy="19" r="2.3"/><path d="M18.6 2.8l3.4 1.6-3.4 1.6z"/>', cizgi: '<path d="M7.5 18.6c3.8-.6 3-6.1 6.5-6.6s3.5-4.6 4.6-5.2" stroke-dasharray="0.1 3.4"/><path d="M18.6 2.8v8"/>', kalin: 2.3 },
  su: { r1: '#7CC4FF', r2: '#2F7FEA', govde: '<path d="M12 2.2c4 4.6 7 8.2 7 12.2a7 7 0 0 1-14 0c0-4 3-7.6 7-12.2z"/>', detay: '<path d="M8.6 14.6a3.6 3.6 0 0 0 3.2 3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"/>' },
  hatirlatma: { r1: '#FFB25E', r2: '#F07A12', govde: '<path d="M5.6 16.6V11a6.4 6.4 0 0 1 12.8 0v5.6l1.8 2.2H3.8z"/><path d="M9.8 20.4h4.4a2.2 2.2 0 0 1-4.4 0z"/>', detay: '<circle cx="18.4" cy="5.4" r="2.7" stroke-width="1.6"/>' },
  saat: { r1: '#6EEAA8', r2: '#20A866', govde: '<rect x="5.5" y="5.5" width="13" height="13" rx="4"/><path d="M8.6 5.5l.7-3h5.4l.7 3zM8.6 18.5l.7 3h5.4l.7-3z"/>', detay: '<path d="M8.4 12.2h1.9l1.3-2.6 1.7 5 1.4-2.4h1.6" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' },
  gorunum: { r1: '#CDB0FF', r2: '#8A5CF0', govde: '<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 2.2a6.8 6.8 0 0 1 0 13.6z" fill-rule="evenodd"/>' },
  simge: { r1: '#FF9070', r2: '#EE4E2E', govde: '<rect x="3" y="3" width="18" height="18" rx="6"/>', detay: '<path d="M6.5 13c1.8-3 3.6-3 5.5 0s3.7 3 5.5 0" fill="none" stroke-width="2.4" stroke-linecap="round"/>' },
  yedek: { r1: '#5FE0D3', r2: '#14A99A', govde: '<rect x="2.5" y="3.5" width="19" height="5" rx="2"/><path d="M4 10h16v8.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/>', detay: '<path d="M12 12.2v5.4M9.6 15.3l2.4 2.4 2.4-2.4" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' },
  kartlar: { r1: '#FF8FC4', r2: '#E8458E', govde: '<rect x="4" y="5.5" width="12.5" height="16" rx="3"/><path d="M19.6 2.3l.8 1.8 1.8.8-1.8.8-.8 1.8-.8-1.8-1.8-.8 1.8-.8z"/>', detay: '<path d="M7.3 10.4h6M7.3 13.9h4" fill="none" stroke-width="1.7" stroke-linecap="round"/>', cizgi: '<path d="M18.6 8.6v9.6a3 3 0 0 1-2 2.8" opacity=".55"/>' },
  eposta: { r1: '#FFB08F', r2: '#E8553A', govde: '<rect x="2.8" y="5" width="18.4" height="14" rx="3"/>', detay: '<path d="M5.6 8.6l6.4 4.6 6.4-4.6" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' },
  gizlilik: { r1: '#A9BCD9', r2: '#5D7398', govde: '<path d="M12 2.6l7.8 3.1v5.7c0 4.8-3.3 8.6-7.8 10.2-4.5-1.6-7.8-5.4-7.8-10.2V5.7z"/>', detay: '<path d="M8.7 12.1l2.4 2.4 4.3-4.6" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' },

  // ---- Aynı dille çizilenler: Daha'nın diğer satırları ----
  haftalik: { r1: '#9BE37A', r2: '#3FAF4E', govde: '<rect x="3.5" y="5" width="17" height="16" rx="3.5"/><rect x="7" y="2.5" width="2.4" height="5" rx="1.2"/><rect x="14.6" y="2.5" width="2.4" height="5" rx="1.2"/>', detay: '<path d="M3.5 10h17" fill="none" stroke-width="1.6"/><circle cx="8.3" cy="13.8" r="1.25"/><circle cx="12" cy="13.8" r="1.25"/><circle cx="15.7" cy="13.8" r="1.25"/><circle cx="8.3" cy="17.4" r="1.25"/><circle cx="12" cy="17.4" r="1.25"/>' },
  tencere: { r1: '#FFC46B', r2: '#EE8A1C', govde: '<path d="M4.5 11h15v5.5a4.5 4.5 0 0 1-4.5 4.5H9a4.5 4.5 0 0 1-4.5-4.5z"/><rect x="2.5" y="8.6" width="19" height="2.6" rx="1.3"/>', detay: '<path d="M8 15.2h8" fill="none" stroke-width="1.6" stroke-linecap="round"/>', cizgi: '<path d="M9.3 2.8c-1 1.1 1 2 0 3.3M13.7 2.8c-1 1.1 1 2 0 3.3"/>' },
  tarif: { r1: '#FF9F8A', r2: '#EF5A55', govde: '<rect x="4" y="2.5" width="16" height="19" rx="3.5"/>', detay: '<path d="M8 7.5h8M8 11.2h8M8 14.9h5" fill="none" stroke-width="1.7" stroke-linecap="round"/><circle cx="16" cy="17.6" r="1.6"/>' },
  ogun: { r1: '#FF9A76', r2: '#F2553A', govde: '<path d="M3.9 3.6a1 1 0 0 1 2 0v3.7h.9V3.4a1 1 0 0 1 2 0v3.9h.9V3.6a1 1 0 0 1 2 0v4.7a4 4 0 0 1-2.7 3.8v7.6a1.2 1.2 0 0 1-2.4 0v-7.6a4 4 0 0 1-2.7-3.8z"/><path d="M19.4 3.2v16.5a1.2 1.2 0 0 1-2.4 0v-5h-2.2a1 1 0 0 1-1-1V11c0-4 1.6-7.1 4.4-8.6a.8.8 0 0 1 1.2.8z"/>' },
  aski: { r1: '#9DB8FF', r2: '#5470F0', govde: '<path d="M12 9.4l8.6 6.3a1.7 1.7 0 0 1-1 3.1H4.4a1.7 1.7 0 0 1-1-3.1z"/>', detay: '<path d="M7.5 15.9h9" fill="none" stroke-width="1.6" stroke-linecap="round"/>', cizgi: '<path d="M12 9.6V7.8a2.4 2.4 0 1 0-2.4-2.4"/>' },
  canta: { r1: '#6FE3D0', r2: '#1FA593', govde: '<path d="M4.6 8h14.8l-1.1 11.4a2.6 2.6 0 0 1-2.6 2.4H8.3a2.6 2.6 0 0 1-2.6-2.4z"/>', detay: '<path d="M9 12.4a3 3 0 0 0 6 0" fill="none" stroke-width="1.7" stroke-linecap="round"/>', cizgi: '<path d="M8.8 8V6.6a3.2 3.2 0 0 1 6.4 0V8"/>' },
  eger: { r1: '#FFE07A', r2: '#F2B10C', govde: '<circle cx="5.5" cy="5.5" r="2.8"/><circle cx="18.5" cy="5.5" r="2.8"/><circle cx="12" cy="19.4" r="2.8"/>', cizgi: '<path d="M12 16.4v-4.2L7.4 7.6M12 12.2l4.6-4.6"/>' },
  ortak: { r1: '#FFA0B4', r2: '#E85478', govde: '<circle cx="8.5" cy="8" r="3.4"/><path d="M2.5 20a6 6 0 0 1 12 0z"/><circle cx="16.8" cy="9.2" r="2.8"/><path d="M15.2 14.2a5.4 5.4 0 0 1 6.3 5.8h-5.4a7.6 7.6 0 0 0-.9-5.8z"/>' },
  geri: { r1: '#5FE0D3', r2: '#14A99A', govde: '<rect x="2.5" y="3.5" width="19" height="5" rx="2"/><path d="M4 10h16v8.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/>', detay: '<path d="M12 18v-5.4M9.6 14.9l2.4-2.4 2.4 2.4" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' },
  depo: { r1: '#A9BCD9', r2: '#5D7398', govde: '<path d="M4.5 6c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3v12c0 1.7-3.4 3-7.5 3s-7.5-1.3-7.5-3z"/>', detay: '<path d="M4.5 6.2c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3M4.5 12.2c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3" fill="none" stroke-width="1.5"/>' },
  rapor: { r1: '#FF9A9A', r2: '#E2504F', govde: '<rect x="4.5" y="4" width="15" height="17.5" rx="3"/><rect x="8.5" y="2" width="7" height="4.2" rx="1.6"/>', detay: '<path d="M12 10.2v6.4M8.8 13.4h6.4" fill="none" stroke-width="2" stroke-linecap="round"/>' },
  tablo: { r1: '#7EE0A0', r2: '#24A563', govde: '<rect x="3.5" y="4" width="17" height="16" rx="3.5"/>', detay: '<path d="M3.5 9.4h17M3.5 14.6h17M10 9.4V20" fill="none" stroke-width="1.5"/>' },
  yardim: { r1: '#7CC4FF', r2: '#2F7FEA', govde: '<path d="M12 3a8.6 8.6 0 0 0-7.5 12.8L3.4 20.6l5-1.2A8.6 8.6 0 1 0 12 3z"/>', detay: '<path d="M9.8 9.6a2.3 2.3 0 1 1 3.3 2.1c-.7.3-1.1.8-1.1 1.5v.4" fill="none" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16.4" r="1.15"/>' },
  telefon: { r1: '#CDB0FF', r2: '#8A5CF0', govde: '<rect x="6" y="2.5" width="12" height="19" rx="3"/>', detay: '<path d="M12 9.2v6M9 12.2h6M10.6 5.2h2.8" fill="none" stroke-width="1.8" stroke-linecap="round"/>' },
  yenile: { r1: '#9BE37A', r2: '#3FAF4E', govde: '<path d="M20.4 3.4v5.8h-5.8z"/>', cizgi: '<path d="M18.6 8.4A7.4 7.4 0 1 0 19.4 13"/>', kalin: 2.4 },
  hakkinda: { r1: '#A9BCD9', r2: '#5D7398', govde: '<circle cx="12" cy="12" r="9"/>', detay: '<path d="M12 11v5.4" fill="none" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="7.7" r="1.3"/>' },
  oruc: { r1: '#FFD36E', r2: '#F2A20C', govde: '<path d="M14.5 3.3a8.8 8.8 0 1 0 6.2 13.2A7 7 0 0 1 14.5 3.3z"/>', detay: '<path d="M11 9v3.6l2.3 1.4" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' },

  // ---- Koç ve sağlık kartları (docs/tasarim/onay/UYARI_KARTLARI.md) ----
  hiz: { r1: '#FFC46B', r2: '#F08A12', govde: '<path d="M3.5 15.5a8.5 8.5 0 0 1 17 0z"/>', detay: '<path d="M12 15.5l4.2-5.2" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="15.5" r="1.8"/>' },
  takvimOnay: { r1: '#8FB3FF', r2: '#4C6FE0', govde: '<rect x="3.5" y="5" width="17" height="16" rx="3.5"/><rect x="7" y="2.5" width="2.4" height="5" rx="1.2"/><rect x="14.6" y="2.5" width="2.4" height="5" rx="1.2"/>', detay: '<path d="M3.5 10h17" fill="none" stroke-width="1.6"/><path d="M8.6 15.2l2.4 2.4 4.6-4.7" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' },
  grafik: { r1: '#7EE0A0', r2: '#24A563', govde: '<rect x="3" y="3" width="18" height="18" rx="5"/>', detay: '<path d="M6.6 15.6l3.3-3.7 2.8 2.2 3.4-4.4" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16.7" cy="8.8" r="1.7"/>' },
  sekerIlac: { r1: '#FF9E8A', r2: '#E8503A', govde: '<path d="M12 2.6c3.7 4.5 6.6 7.8 6.6 11.6a6.6 6.6 0 0 1-13.2 0c0-3.8 2.9-7.1 6.6-11.6z"/>', detay: '<path d="M12 9.5v5.5M9.3 12.2h5.4" stroke-width="2.2" stroke-linecap="round"/>' },
  kalpAcil: { r1: '#FF8A8A', r2: '#E23B3B', govde: '<path d="M12 20.5s-8.3-4.8-8.3-10.6A4.6 4.6 0 0 1 12 7.4a4.6 4.6 0 0 1 8.3 2.5c0 5.8-8.3 10.6-8.3 10.6z"/>', detay: '<path d="M6.5 12.3h2.6l1.5-2.6 2 5 1.6-2.4h3.3" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' },
  yedekOnay: { r1: '#6FE3D4', r2: '#14A99A', govde: '<rect x="2.5" y="3.5" width="19" height="5" rx="2"/><path d="M4 10h16v8.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/>', detay: '<path d="M8.6 15.2l2.4 2.3 4.6-4.6" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' },
  et: { r1: '#B89CFF', r2: '#7B55F0', govde: '<path d="M7 4.5c3.5-1.5 9 0 10.5 4.5 1.4 4.3-1.2 9.6-5.7 10.3-4.2.6-7.6-2.3-7.9-6.2C3.6 9.5 4.4 5.6 7 4.5z"/>', detay: '<circle cx="10.2" cy="10.4" r="1.6"/><circle cx="13.6" cy="14" r="1.2"/>' },

  // ---- Bugün kutuları ve hızlı ekle ----
  adim: { r1: '#6EEAA8', r2: '#20A866', govde: '<path d="M7.7 2.6c2.2 0 3.3 2.3 3.1 5.2-.1 2-.7 3.4-1.1 4.9H5.2c-.4-1.6-1-3-.9-5.2.1-2.8 1.3-4.9 3.4-4.9z"/><path d="M5.4 14.5h4.2v.9a2.1 2.1 0 0 1-4.2 0z"/><path d="M16.3 6.3c-2.2 0-3.3 2.3-3.1 5.2.1 2 .7 3.4 1.1 4.9h4.5c.4-1.6 1-3 .9-5.2-.1-2.8-1.3-4.9-3.4-4.9z"/><path d="M14.4 18.2h4.2v.9a2.1 2.1 0 0 1-4.2 0z"/>' },
  protein: { r1: '#B89CFF', r2: '#7B55F0', govde: '<path d="M14.6 2.9c4-.4 7 2.6 6.6 6.6-.4 4-3.6 6.7-7.4 7-1.5.1-2.6.5-3.6 1.4l-4.1-4.1c.9-1 1.3-2.1 1.4-3.6.3-3.8 3.1-6.9 7.1-7.3z"/><path d="M6.9 14.5l2.6 2.6-1.9 1.9a2.1 2.1 0 1 1-3.4 1.2A2.1 2.1 0 1 1 5 16.4z"/>', detay: '<path d="M14 6.3a4.1 4.1 0 0 0-3 3.4" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"/>' },
  kilo: { r1: '#FFD36E', r2: '#F2A20C', govde: '<rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5.4"/>', detay: '<path d="M6.9 11.3a5.6 5.6 0 0 1 10.2 0 .9.9 0 0 1-.8 1.2H7.7a.9.9 0 0 1-.8-1.2z"/>', cizgi: '<path d="M12 11.9l1.7-2.6"/>', kalin: 1.6 },
  olcu: { r1: '#FF9A76', r2: '#F2553A', govde: '<rect x="1.4" y="7.2" width="21.2" height="9.6" rx="2.7" transform="rotate(-45 12 12)"/>', detay: '<path d="M6.3 7.6v3M10.1 7.6v4.3M13.9 7.6v3M17.7 7.6v4.3" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" transform="rotate(-45 12 12)"/>' },
  alev: { r1: '#FFB25E', r2: '#F0541A', govde: '<path d="M12 2c.9 3.6 6.4 5.8 6.4 11.4a6.4 6.4 0 0 1-12.8.2c0-2.9 1.6-4.9 3.2-6.2.1 1.8.7 3 1.9 3.6C10.6 7.6 11.2 4.6 12 2z"/>', detay: '<path d="M12 21.2a3.2 3.2 0 0 1-3.2-3.2c0-2 1.7-3.1 3.2-5.2 1.5 2.1 3.2 3.2 3.2 5.2a3.2 3.2 0 0 1-3.2 3.2z"/>' },

  // ---- Kart başlıkları (22 Aralık: başlıklarda gri çizgi simge kalmadı) ----
  yildiz: { r1: '#FFD36E', r2: '#F2A20C', govde: '<path d="M10.5 3.2a1.7 1.7 0 0 1 3 0l2.1 4.2 4.7.7a1.7 1.7 0 0 1 .9 2.9l-3.4 3.3.8 4.7a1.7 1.7 0 0 1-2.4 1.8L12 18.6l-4.2 2.2a1.7 1.7 0 0 1-2.4-1.8l.8-4.7-3.4-3.3a1.7 1.7 0 0 1 .9-2.9l4.7-.7z"/>' },
  kamera: { r1: '#7CC4FF', r2: '#2F7FEA', govde: '<path d="M8.3 5.3l.8-1.2a2 2 0 0 1 1.7-.9h2.4a2 2 0 0 1 1.7.9l.8 1.2h2.1A3.7 3.7 0 0 1 21.5 9v8a3.7 3.7 0 0 1-3.7 3.7H6.2A3.7 3.7 0 0 1 2.5 17V9a3.7 3.7 0 0 1 3.7-3.7z"/>', detay: '<circle cx="12" cy="12.8" r="3.7" fill="none" stroke-width="1.9"/>' },
  mikrofon: { r1: '#CDB0FF', r2: '#8A5CF0', kalin: '2', govde: '<rect x="8" y="2.2" width="8" height="12.6" rx="4"/>', cizgi: '<path d="M4.8 11.4a7.2 7.2 0 0 0 14.4 0M12 18.6v2.8M8.6 21.6h6.8"/>' },
  ampul: { r1: '#FFD36E', r2: '#F2A20C', govde: '<path d="M12 2.2a7.2 7.2 0 0 0-4.3 13c.7.5 1 1.2 1 2v.3h6.6v-.3c0-.8.3-1.5 1-2A7.2 7.2 0 0 0 12 2.2z"/><rect x="9.2" y="19" width="5.6" height="2.8" rx="1.4"/>', detay: '<path d="M9 9.3a3 3 0 0 1 2.7-2.7" fill="none" stroke-width="1.7" stroke-linecap="round"/>' },

  // ---- Bilgi kartları (Y-11) ----
  el: { r1: '#FFC9A3', r2: '#F0864A', govde: '<rect x="6.2" y="5" width="2.9" height="10" rx="1.45"/><rect x="9.7" y="2.6" width="2.9" height="12" rx="1.45"/><rect x="13.2" y="3.4" width="2.9" height="11" rx="1.45"/><rect x="16.7" y="6" width="2.7" height="9" rx="1.35"/><path d="M6.2 11.5h13.2v3.7a6.4 6.4 0 0 1-6.4 6.4c-2.6 0-4.3-1.1-5.7-3.1l-3.9-5.3a1.6 1.6 0 0 1 2.5-2z"/>', detay: '<path d="M12.4 19c0-2.4 1.4-4 4-4.4" fill="none" stroke-width="1.5" stroke-linecap="round"/>' },
  konum: { r1: '#FFB0D8', r2: '#C23C9A', govde: '<path d="M12 2.2a7.4 7.4 0 0 1 7.4 7.4c0 5.2-5 9.6-6.6 11.9a1 1 0 0 1-1.6 0C9.6 19.2 4.6 14.8 4.6 9.6A7.4 7.4 0 0 1 12 2.2z"/>', detay: '<circle cx="12" cy="9.6" r="2.7"/>' },
  bardak: { r1: '#FF9A9A', r2: '#E2504F', govde: '<path d="M4.8 7.4h14.4l-1.5 12a2.5 2.5 0 0 1-2.5 2.2H8.8a2.5 2.5 0 0 1-2.5-2.2z"/>', detay: '<path d="M6.6 11.6h10.8" fill="none" stroke-width="1.6"/><circle cx="10" cy="15.6" r="1"/><circle cx="13.8" cy="17.4" r="1"/>', cizgi: '<path d="M13 7.2l1.6-4.8h2.8"/>' },
  ekmek: { r1: '#FFD08A', r2: '#D98324', govde: '<path d="M7 4.2h10a4.2 4.2 0 0 1 2.4 7.6v6.9a2 2 0 0 1-2 2H6.6a2 2 0 0 1-2-2v-6.9A4.2 4.2 0 0 1 7 4.2z"/>', detay: '<path d="M8.6 9.2l1.6 2.4M12.2 9.2l1.6 2.4M8.6 14.4l1.6 2.4M12.2 14.4l1.6 2.4" fill="none" stroke-width="1.6" stroke-linecap="round"/>' },
  yaprak: { r1: '#A8E86A', r2: '#3FAF4E', govde: '<path d="M20.6 3.4c.6 9.6-3.4 15.4-9.8 15.6-4 .1-6.6-2.7-6.4-6.3C4.7 7 10.6 3.6 20.6 3.4z"/>', detay: '<path d="M8 15.8c2.2-3.4 4.8-5.9 8-7.8" fill="none" stroke-width="1.6" stroke-linecap="round"/>', cizgi: '<path d="M7.4 16.6L4 21"/>' },

  // ---- Kurulum: günün nasıl geçiyor ----
  masa: { r1: '#A9BCD9', r2: '#5D7398', govde: '<rect x="2.5" y="3" width="19" height="13" rx="3"/><path d="M10 16h4l.9 3.6H9.1z"/>', detay: '<path d="M6 7.4h7.5M6 10.6h4.6" fill="none" stroke-width="1.6" stroke-linecap="round"/>', cizgi: '<path d="M4 21h16"/>' },
  ayakta: { r1: '#7CC4FF', r2: '#2F7FEA', govde: '<circle cx="12" cy="4.4" r="3"/><rect x="7.6" y="8.4" width="8.8" height="8.4" rx="3.8"/><rect x="8.3" y="14.6" width="3.2" height="7.2" rx="1.6"/><rect x="12.5" y="14.6" width="3.2" height="7.2" rx="1.6"/>' },
  paket: { r1: '#FFC46B', r2: '#EE8A1C', govde: '<path d="M12 2.6l8.4 4.2v10.4L12 21.4l-8.4-4.2V6.8z"/>', detay: '<path d="M3.8 7l8.2 4.1 8.2-4.1M12 11.1v10" fill="none" stroke-width="1.6" stroke-linejoin="round"/><path d="M7.6 4.8l8.3 4.2" fill="none" stroke-width="1.6"/>' },
  spor: { r1: '#6EEAA8', r2: '#20A866', govde: '<rect x="4" y="5.4" width="4.4" height="13.2" rx="2"/><rect x="15.6" y="5.4" width="4.4" height="13.2" rx="2"/><rect x="1" y="8.6" width="3.4" height="6.8" rx="1.6"/><rect x="19.6" y="8.6" width="3.4" height="6.8" rx="1.6"/><rect x="8" y="10.5" width="8" height="3"/>' },
  // ---- Sağlık durumu ----
  seker: { r1: '#FF9A9A', r2: '#E2504F', govde: '<path d="M12 2.8c3.4 4.2 6 7.3 6 10.8a6 6 0 0 1-12 0c0-3.5 2.6-6.6 6-10.8z"/>', detay: '<path d="M9.4 14.6h5.2M12 12v5.2" fill="none" stroke-width="1.8" stroke-linecap="round"/>' },
  kalp: { r1: '#FF9A76', r2: '#F2553A', govde: '<path d="M12 20.4S3.4 15.4 3.4 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.6 2.5c0 6.1-8.6 11.1-8.6 11.1z"/>', detay: '<path d="M6.6 11.6h2.6l1.4-2.4 2 4.4 1.4-2h3.4" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' },
  tansiyon: { r1: '#B89CFF', r2: '#7B55F0', govde: '<circle cx="11" cy="12.5" r="8"/><path d="M17.5 3.5h3v3h-3z"/>', detay: '<path d="M11 12.5l3.4-3.4" fill="none" stroke-width="1.8" stroke-linecap="round"/><circle cx="11" cy="12.5" r="1.5"/><path d="M6.4 14.2a4.9 4.9 0 0 1 0-3.4M8.2 7.9a4.9 4.9 0 0 1 3-1" fill="none" stroke-width="1.4" stroke-linecap="round"/>' },
  bobrek: { r1: '#FF8FC4', r2: '#E8458E', govde: '<path d="M8.4 3.6c3.6 0 4.6 3.4 3.4 6-.6 1.3-.6 2.4 0 3.6 1.4 2.6.4 7.2-3.6 7.2C4.9 20.4 3 16.6 3 12s2.2-8.4 5.4-8.4z"/><path d="M15.6 3.6c3.2 0 5.4 3.8 5.4 8.4s-1.9 8.4-5.2 8.4c-4 0-5-4.6-3.6-7.2.6-1.2.6-2.3 0-3.6-1.2-2.6-.2-6 3.4-6z" opacity=".75"/>' },
  ilac: { r1: '#7EE0A0', r2: '#24A563', govde: '<rect x="2.4" y="8" width="19.2" height="8" rx="4" transform="rotate(-40 12 12)"/>', detay: '<path d="M12 8v8" fill="none" stroke-width="1.6" transform="rotate(-40 12 12)"/>' },
  bebek: { r1: '#FFA0B4', r2: '#E85478', govde: '<circle cx="12" cy="9.5" r="6.5"/><path d="M5.5 20.5a6.5 4 0 0 1 13 0z"/>', detay: '<circle cx="9.6" cy="9.6" r="1"/><circle cx="14.4" cy="9.6" r="1"/><path d="M10.4 12.4a2 2 0 0 0 3.2 0" fill="none" stroke-width="1.4" stroke-linecap="round"/>' },

  // ---- Ayarlar ve saat bağlama (22 Aralık, kullanıcı: Başlangıç programı simgesi ve göze batanlar değişsin) ----
  // Eski adlar başka ekranlarda durur; her veri ve satır burada kendi çizimiyle.
  baslangic: { r1: '#A8E86A', r2: '#56B82A', govde: '<rect x="2.4" y="16.6" width="5.7" height="5" rx="1.6"/><rect x="9.15" y="13.4" width="5.7" height="8.2" rx="1.6"/><rect x="15.9" y="10.2" width="5.7" height="11.4" rx="1.6"/><rect x="9.6" y="1.8" width="1.9" height="10.2" rx="0.95"/><path d="M11 2.2h6.6a.8.8 0 0 1 .7 1.2l-1 1.7 1 1.7a.8.8 0 0 1-.7 1.2H11z"/>' },
  uyku: { r1: '#B8B4FF', r2: '#6C63F0', govde: '<path d="M10.6 4.2a8.8 8.8 0 1 0 9.6 11.6A7.6 7.6 0 0 1 10.6 4.2z"/>', cizgi: '<path d="M15 3.4h5.4L15 9.8h5.4"/>', kalin: 2.1 },
  nabizAralik: { r1: '#FF8FC4', r2: '#E8458E', govde: '<path d="M12 13.4S4.9 9.6 4.9 5.4A3.6 3.6 0 0 1 12 4.2a3.6 3.6 0 0 1 7.1 1.2c0 4.2-7.1 8-7.1 8z"/>', cizgi: '<path d="M3 15.6v6M21 15.6v6M6.6 18.6h10.8M8.8 16.4l-2.3 2.2 2.3 2.2M15.2 16.4l2.3 2.2-2.3 2.2"/>', kalin: 1.8 },
  oksijen: { r1: '#7CC4FF', r2: '#2F7FEA', govde: '<path d="M9.4 3.2a7.4 7.9 0 1 0 0 15.8 7.4 7.9 0 0 0 0-15.8zm0 3.9a3.6 4 0 1 1 0 8 3.6 4 0 0 1 0-8z" fill-rule="evenodd"/>', cizgi: '<path d="M18 14.9a2.1 2.1 0 1 1 3.7 1.5L18 21h4.2"/>', kalin: 2 },
  vucutYag: { r1: '#FFC46B', r2: '#EE8A1C', govde: '<circle cx="12" cy="4.9" r="3.4"/><path d="M12 9.4c5.4 0 8.6 2.6 9.2 7.2l.3 2.2a2.6 2.6 0 0 1-2.6 3H5.1a2.6 2.6 0 0 1-2.6-3l.3-2.2c.6-4.6 3.8-7.2 9.2-7.2z"/>', detay: '<path d="M14.4 12.4l-4.8 6.8" fill="none" stroke-width="1.7" stroke-linecap="round"/><circle cx="8.8" cy="13.6" r="1.5"/><circle cx="15.2" cy="18" r="1.5"/>' },
  tansiyonAlet: { r1: '#B89CFF', r2: '#7B55F0', govde: '<circle cx="14.9" cy="8.6" r="6.8"/><path d="M5.2 13.2c2 0 3.1 1.7 3.1 4.2s-1.2 4.4-3.1 4.4-3.1-1.9-3.1-4.4 1.1-4.2 3.1-4.2z"/>', detay: '<path d="M14.9 8.6l2.7-2.7" fill="none" stroke-width="1.9" stroke-linecap="round"/><circle cx="14.9" cy="8.6" r="1.5"/><path d="M10.9 9.6a4.1 4.1 0 0 1 2.4-4.7" fill="none" stroke-width="1.4" stroke-linecap="round"/>', cizgi: '<path d="M8 18.6h3.4c2.2 0 3.5-1 3.5-3.2"/>', kalin: 1.9 },
  saglikUyg: { r1: '#FF9A76', r2: '#F2553A', govde: '<path d="M12 21S2.8 15.6 2.8 9A5 5 0 0 1 12 6.4 5 5 0 0 1 21.2 9C21.2 15.6 12 21 12 21z"/>' },
  esitle: { r1: '#6EEAA8', r2: '#20A866', govde: '<path d="M16 2.7l5 4.7-5 4.7z"/><path d="M8 11.9l-5 4.7 5 4.7z"/>', cizgi: '<path d="M4 7.4h12M20 16.6H8"/>', kalin: 2.7 },
  yol: { r1: '#9DB8FF', r2: '#5470F0', govde: '<path d="M17 2.4a4.4 4.4 0 0 1 4.4 4.4c0 3-4.4 7.4-4.4 7.4s-4.4-4.4-4.4-7.4A4.4 4.4 0 0 1 17 2.4z"/><circle cx="5" cy="18.6" r="2.8"/>', detay: '<circle cx="17" cy="6.8" r="1.6"/>', cizgi: '<path d="M5 18.6h11.4a2.6 2.6 0 0 0 2.2-3.6"/>', kalin: 2.1 },
  merdiven: { r1: '#FFC46B', r2: '#EE8A1C', govde: '<path d="M3 21.2v-4.4a1 1 0 0 1 1-1h4.2v-4.4a1 1 0 0 1 1-1h4.3V6a1 1 0 0 1 1-1H20a1 1 0 0 1 1 1v14.2a1 1 0 0 1-1 1z"/>' },
  nefes: { r1: '#7CC4FF', r2: '#2F7FEA', govde: '<path d="M10.4 9.2v8.6c0 2-1.4 3.4-3.4 3.4-2.4 0-4.2-1.6-4.2-4.2 0-4 2-8.8 4.8-9.8 1.6-.6 2.8.4 2.8 2zM13.6 9.2v8.6c0 2 1.4 3.4 3.4 3.4 2.4 0 4.2-1.6 4.2-4.2 0-4-2-8.8-4.8-9.8-1.6-.6-2.8.4-2.8 2z"/>', cizgi: '<path d="M12 2.8v8"/>', kalin: 2 },
  kondisyon: { r1: '#B6EE7E', r2: '#56B82A', govde: '<path d="M12 3.6a9.4 9.4 0 0 1 8.2 14 2 2 0 0 1-1.7 1H5.5a2 2 0 0 1-1.7-1A9.4 9.4 0 0 1 12 3.6z"/>', detay: '<path d="M12 13.4l4-4.6" fill="none" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="13.6" r="1.7"/>' },
  nabizAtim: { r1: '#FF9A9A', r2: '#E8453F', govde: '<rect x="2.4" y="4.4" width="19.2" height="15.2" rx="4.4"/>', detay: '<path d="M5.4 12.4h3l1.8-4 3 7.4 2-3.4h3.4" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' },
  topZipla: { r1: '#FFB25E', r2: '#F07A12', govde: '<circle cx="15.2" cy="8.2" r="6"/><rect x="9" y="19.4" width="12.4" height="2.4" rx="1.2" opacity=".55"/>', detay: '<rect x="12.6" y="6.4" width="1.7" height="3.2" rx="0.85"/><rect x="16.4" y="6.4" width="1.7" height="3.2" rx="0.85"/>', cizgi: '<path d="M2.6 19.2c.5-4.3 2-7.4 4.6-9.2M6.6 19.2c.3-2 .9-3.6 1.9-4.9"/>', kalin: 1.9 },
  widget: { r1: '#CDB0FF', r2: '#8A5CF0', govde: '<rect x="2.8" y="2.8" width="18.4" height="8.6" rx="2.8"/><rect x="2.8" y="13.2" width="8.3" height="8" rx="2.6"/><rect x="12.9" y="13.2" width="8.3" height="8" rx="2.6"/>', detay: '<path d="M6 7.1h5.6" fill="none" stroke-width="1.8" stroke-linecap="round"/><circle cx="17.2" cy="7.1" r="1.7"/>' },
  zil: { r1: '#FFB25E', r2: '#F07A12', govde: '<path d="M5.6 16.6V11a6.4 6.4 0 0 1 12.8 0v5.6l1.8 2.2H3.8z"/><path d="M9.8 20.4h4.4a2.2 2.2 0 0 1-4.4 0z"/>', detay: '<circle cx="18" cy="5.8" r="3.4" stroke-width="1.6"/>', cizgi: '<circle cx="18" cy="5.8" r="1.4"/>', kalin: 2.8 },
  uyari: { r1: '#FFD36E', r2: '#F2A20C', govde: '<path d="M9.6 4.2a2.8 2.8 0 0 1 4.8 0l7 12.2a2.8 2.8 0 0 1-2.4 4.2H5a2.8 2.8 0 0 1-2.4-4.2z"/>', detay: '<path d="M12 8.8v4.6" fill="none" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.35"/>' },
};

// Kutu zemini (mürekkep) ve oyulan detay CSS'ten gelir (--sk-murekkep); Gün'ün renkli kutularında kutunun rengi.
let no = 0;
function glif(s, boya, kalin = s.kalin || 1.9) {
  return `<g fill="${boya}">${s.govde || ''}</g><g class="sk-oyuk">${s.detay || ''}</g><g fill="none" stroke="${boya}" stroke-width="${kalin}" stroke-linecap="round" stroke-linejoin="round">${s.cizgi || ''}</g>`;
}

// Denetim 8 / C36: Gün'de kutu siyah kare değil; zemin simge renginin (r2) beyaz üstünde %12 tonu, ışıltı yok, glif
// r2 → r2'nin koyusu (açık tonda okunsun). Değerler SVG'ye CSS değişkeni olarak yazılır; Gece aynı kalır (css/app.css).
const onaltili = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const renkKaris = (a, b, oran) => '#' + onaltili(a).map((v, i) => Math.round(v * oran + onaltili(b)[i] * (1 - oran)).toString(16).padStart(2, '0')).join('').toUpperCase();
export const SIMGE_TON_ORAN = 0.12;
export const simgeTonu = (r2) => ({ zemin: renkKaris(r2, '#FFFFFF', SIMGE_TON_ORAN), g1: r2, g2: renkKaris(r2, '#000000', 0.78) });
// Gece'de kutu zemini de konu renginden: mürekkebe %26 karışır; küçük boyda (28 px) kutu lacivert kart üstünde kaybolmaz, glif seçilir.
export const simgeGece = (r2) => renkKaris(r2, '#141A2C', 0.26);
const tonStili = (r2) => { const t = simgeTonu(r2); return `--sk-ton:${t.zemin};--sk-gece:${simgeGece(r2)};--sk-g1:${t.g1};--sk-g2:${t.g2}`; };

// Koyu kutu + ışıltı + degrade glif. boy: 42 (liste), 28 (küçük), 84 (büyük)
export function simgeKutusu(ad, boy = 42, { sinif = '', r1, r2 } = {}) {
  const s0 = SIMGELER[ad];
  const s = s0 && (r1 || r2) ? { ...s0, r1: r1 || s0.r1, r2: r2 || s0.r2 } : s0;
  if (!s) return '';
  const id = `sk${++no}`;
  return `<svg class="simge-kutu ${sinif}" width="${boy}" height="${boy}" viewBox="0 0 42 42" style="${tonStili(s.r2)}" aria-hidden="true" focusable="false"><defs>
    <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop class="sk-d1" offset="0" stop-color="${s.r1}"/><stop class="sk-d2" offset="1" stop-color="${s.r2}"/></linearGradient>
    <filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    <clipPath id="${id}c"><rect width="42" height="42" rx="13"/></clipPath></defs>
    <g clip-path="url(#${id}c)"><rect class="sk-zemin" width="42" height="42"/><circle class="sk-isilti" cx="36" cy="38" r="13" fill="${s.r1}" opacity=".3" filter="url(#${id}b)"/></g>
    <rect class="sk-cerceve" x=".5" y=".5" width="41" height="41" rx="12.5" fill="none" stroke="#fff" stroke-opacity=".08"/>
    <g transform="translate(6.6 6.6) scale(1.2)">${glif(s, `url(#${id}g)`)}</g></svg>`;
}

// Profil harfi (R9b, kullanıcı: "diğeri gibi kaliteli"): koyu mürekkep kutu, ışıltı, mercan degrade harf
export function harfKutusu(harf, boy = 42) {
  const id = `sk${++no}`;
  return `<svg class="simge-kutu harf-kutu" width="${boy}" height="${boy}" viewBox="0 0 42 42" style="${tonStili('#F2553A')}" aria-hidden="true" focusable="false"><defs>
    <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop class="sk-d1" offset="0" stop-color="#FFB08F"/><stop class="sk-d2" offset="1" stop-color="#F2553A"/></linearGradient>
    <filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    <clipPath id="${id}c"><rect width="42" height="42" rx="13"/></clipPath></defs>
    <g clip-path="url(#${id}c)"><rect class="sk-zemin" width="42" height="42"/><circle class="sk-isilti" cx="36" cy="38" r="14" fill="#FF7A5C" opacity=".5" filter="url(#${id}b)"/><circle class="sk-isilti" cx="4" cy="2" r="9" fill="#B48CFF" opacity=".22" filter="url(#${id}b)"/></g>
    <rect class="sk-cerceve" x=".5" y=".5" width="41" height="41" rx="12.5" fill="none" stroke="#fff" stroke-opacity=".1"/>
    <text x="21" y="28.6" text-anchor="middle" font-family="Onest, system-ui, sans-serif" font-weight="700" font-size="20" fill="url(#${id}g)">${String(harf).replace(/[<&"]/g, '')}</text></svg>`;
}

// Kutusuz glif (Gün'ün renkli kutularında beyaz; oyuk kutunun rengini alır)
export function simgeGlif(ad, boy = 20, renk = 'currentColor') {
  const s = SIMGELER[ad];
  if (!s) return '';
  return `<svg class="simge-glif" width="${boy}" height="${boy}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${glif(s, renk)}</svg>`;
}

// Alt gezinme: seçili sekmede dolu glif, seçili olmayanda 1,75 çizgi; ikisi aynı çizimin iki hâli.
export const SEKMELER = {
  // Bugün: takvim yaprağı, üstünde günün sayısı (GUN yerine ayın günü yazılır)
  bugun: {
    cizgi: '<rect x="3.4" y="4.6" width="17.2" height="16" rx="4.6"/><path d="M8 2.7v3.4M16 2.7v3.4"/><text x="12" y="17.2" class="sk-gun">GUN</text>',
    dolu: '<rect x="3.4" y="4.6" width="17.2" height="16" rx="4.6" fill="currentColor"/><path d="M8 2.7v3.4M16 2.7v3.4"/><text x="12" y="17.2" class="sk-gun oyuk">GUN</text>',
  },
  ogunler: {
    cizgi: '<path d="M4.6 3.4v4.4a3.1 3.1 0 0 0 6.2 0V3.4M7.7 3.4v17.2"/><path d="M18.9 20.6V3.4c-2.8.9-4.6 3.9-4.6 7.6v2.3a1 1 0 0 0 1 1h3.6"/>',
    dolu: '<path d="M4.6 3.4v4.4a3.1 3.1 0 0 0 6.2 0V3.4z" fill="currentColor"/><path d="M7.7 11v9.6"/><path d="M7.7 2.4v4.4" class="sk-oyuk-cizgi"/><path d="M18.9 14.3V3.4c-2.8.9-4.6 3.9-4.6 7.6v2.3a1 1 0 0 0 1 1z" fill="currentColor"/><path d="M18.9 14.3v6.3"/>',
  },
  ilerleme: {
    cizgi: '<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5"/><path d="m7.4 14.6 3-3.4 2.7 2.2 3.5-4.4"/>',
    dolu: '<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5" fill="currentColor"/><path d="m7.4 14.6 3-3.4 2.7 2.2 3.5-4.4" class="sk-oyuk-cizgi"/>',
  },
  vucut: {
    cizgi: '<g transform="rotate(-45 12 12)"><rect x="1.9" y="7.6" width="20.2" height="8.8" rx="2.4"/><path d="M6.4 7.6v3.2M10.1 7.6v4.4M13.9 7.6v3.2M17.6 7.6v4.4"/></g>',
    dolu: '<g transform="rotate(-45 12 12)"><rect x="1.9" y="7.6" width="20.2" height="8.8" rx="2.4" fill="currentColor"/><path d="M6.4 6.7v4M10.1 6.7v5.4M13.9 6.7v4M17.6 6.7v5.4" class="sk-oyuk-cizgi"/></g>',
  },
  daha: {
    cizgi: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    dolu: '<g stroke="none" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="2.4"/><rect x="13" y="3" width="8" height="8" rx="2.4"/><rect x="3" y="13" width="8" height="8" rx="2.4"/><rect x="13" y="13" width="8" height="8" rx="2.4"/></g>',
  },
};
export function sekmeSimgesi(ad, secili = false) {
  const s = SEKMELER[ad];
  if (!s) return '';
  return `<svg class="sekme-simge${secili ? ' secili' : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${(secili ? s.dolu : s.cizgi).replace('GUN', new Date().getDate())}</svg>`;
}

// Araç simgeleri (17 Aralık, "Yemek ekle" üst bölümü; kullanıcı: "Arama simgesini düzeltelim, barkod var, o ne?"):
// 24×24, 1,75 ince çizgi, sekme simgeleriyle aynı dil. ara: büyüteç (mercek 7,5 yarıçap, sap 45°, yazının x yüksekliğiyle
// aynı optik merkezde); barkodTara: köşe çerçeveli tarama vizörü içinde barkod çizgileri; temizle: daire içinde çarpı.
export const ARACLAR = {
  ara: '<circle cx="10.5" cy="10.5" r="6.25"/><path d="M15.2 15.2 20 20"/>',
  barkodTara: '<path d="M3.5 8V5.5a2 2 0 0 1 2-2H8M16 3.5h2.5a2 2 0 0 1 2 2V8M20.5 16v2.5a2 2 0 0 1-2 2H16M8 20.5H5.5a2 2 0 0 1-2-2V16"/><path d="M7.5 8v8M10 8v8M12.5 8v8M15 8v5.5M16.5 8v8" stroke-width="1.5"/>',
  temizle: '<circle cx="12" cy="12" r="8.5"/><path d="m9.2 9.2 5.6 5.6M14.8 9.2l-5.6 5.6"/>',
};
export function aracSimgesi(ad, boy = 20) {
  const s = ARACLAR[ad];
  if (!s) return '';
  return `<svg class="arac-simge" width="${boy}" height="${boy}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
}
