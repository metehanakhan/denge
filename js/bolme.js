// Telefondaki kayıt bölmeleri (24 Aralık 2026). Aynı telefonu iki hesap kullanırsa kayıtlar karışmasın: her hesabın kaydı,
// fotoğrafları ve eşitleme tabanı kendi adıyla ayrı durur. Hiçbir şey taşınmaz ya da silinmez; yalnız etkin bölme değişir.
// Üyelik kullanılmıyorsa tek bölme vardır, adı boştur ve eski adlar aynen geçerlidir ('denge.v1').
//
// Adlar dosyalar yüklenirken bir kez okunur: bölme değişince sayfa yeniden açılmalıdır (js/uyelikEkran.js).
const ETKIN = 'kiloa.bolme', LISTE = 'kiloa.bolmeler';
const al = (k) => { try { return globalThis.localStorage?.getItem(k) ?? null; } catch { return null; } };
const koy = (k, v) => { try { if (v == null || v === '') localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* depo yok */ } };

export const etkinBolme = () => al(ETKIN) || '';
const acilista = etkinBolme();
/** Depo adını etkin bölmeye göre ver: 'denge.v1' → 'denge.v1' ya da 'denge.v1.k3f…' */
export const bolmeli = (ad) => (acilista ? `${ad}.${acilista}` : ad);
/** Bölme başka sekmede değiştiyse bu sayfa eski kayda yazmasın: yeniden açılmalı */
export const bolmeDegisti = () => etkinBolme() !== acilista;

// { ad: { uid } }: kimin olduğu. Listede olmayan ya da uid'siz bölme hiçbir hesaba bağlı değildir.
export function bolmeler() { try { const l = JSON.parse(al(LISTE) || '{}'); return { '': { uid: null }, ...(l && typeof l === 'object' ? l : {}) }; } catch { return { '': { uid: null } }; } }
const yaz = (l) => koy(LISTE, JSON.stringify(l));
export const bolmeSahibi = (ad = etkinBolme()) => bolmeler()[ad]?.uid || null;
export const bolmeBul = (uid) => { const l = bolmeler(); return Object.keys(l).find((a) => l[a].uid === uid) ?? null; };
/** Etkin bölmeyi bu hesaba bağla (null: bağını çöz) */
export function sahipYap(uid) { const l = bolmeler(), e = etkinBolme(); l[e] = { uid: uid || null }; yaz(l); }
export const bolmeyeGec = (ad) => koy(ETKIN, ad);
export function yeniBolme(uid = null) {
  const l = bolmeler(), ad = 'k' + Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => x.toString(36).padStart(2, '0')).join('');
  l[ad] = { uid }; yaz(l); return ad;
}
/** Hiçbir hesaba bağlı olmayan, içinde kurulumu bitmiş kayıt duran öteki bölme (hesapsız kullanan kişinin) */
export function sahipsizBolme() {
  const l = bolmeler(), e = etkinBolme();
  return Object.keys(l).find((a) => a !== e && !l[a].uid && (() => { try { return !!JSON.parse(al(a ? `denge.v1.${a}` : 'denge.v1') || 'null')?.profil?.kurulum; } catch { return false; } })()) ?? null;
}

// Kayıtlar hesapta da saklanıyor mu (üye ve onaylı)? gun verilirse son eşitleme o kadar taze olmalı. Yalnız yazılar ve yedek
// hatırlatması için; js/uyelik.js'i ilk yüklemeye sokmadan okur (anahtarları orada tanımlı).
export function hesapta(gun = 0) {
  try { const u = JSON.parse(al('kiloa.uye') || 'null'); return !!al('kiloa.oturum') && !!u?.saklama && (!gun || Date.now() - (u.sonEsit || 0) < gun * 864e5); } catch { return false; }
}
