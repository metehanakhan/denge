// Kullanıcının sözünü ikinci kişiye çevirir: "halı sahada bileğimi burktum" → "halı sahada bileğini burktun". Mebran böylece
// ne duyduğunu söyleyebilir (js/mebraGundelik.js). Emin olunamayan yapıda null döner; yarım yamalak çeviri söylenmez.
const HARF = { ı: 'i', ö: 'o', ü: 'u', ş: 's', ç: 'c', ğ: 'g', â: 'a', î: 'i', û: 'u' };
const duz = (w) => w.replace(/[ıöüşçğâîû]/g, (c) => HARF[c]); // uzunluk değişmez
const ZAMIR = { ben: 'sen', beni: 'seni', bana: 'sana', bende: 'sende', benden: 'senden', benim: 'senin', benle: 'senle', benimle: 'seninle', biz: 'siz', bizi: 'sizi', bize: 'size', bizde: 'sizde', bizden: 'sizden', bizim: 'sizin', bizimle: 'sizinle', benimki: 'seninki', bizimki: 'sizinki', bizimkiler: 'sizinkiler' };
// Sonu iyelik ekine benzeyen ama öyle olmayan adlar
const KOK_M = new Set('yarim adim resim isim mevsim egitim secim kisim tum uzum cozum yorum durum bolum olum kasim bakim kesim gecim takim terim tarim yatirim tasarim iletisim ulasim degisim gelisim yetisim akim ekim cinsim kurum dilim eylem islem sistem muhtesem problem krem alem mahrem haram bayram program ilham selim ibrahim kerem meryem irem gizem didem rahim halim kazim nazim islam cisim ilim bilim olcum yatim donum tohum lazim dogum giyim indirim yapim yardim kizilim kilim hanim hakim hekim muhterem kaldirim oyum yudum lokum ilgim azim cok fazlim basim sizim parfum satin hamam selam kelam makam rakam ilkbaharim donem yuzum'.split(' '));
const YUKLEM_DEGIL = new Set('artik katik dandik simdi hadi haydi kendi kedi yedi alti adi tadi cadi ordu yurdu katik eski atik ortu tatli ati kati tutku kutu koti yati hatti kanepedi cumartesi cabuk'.split(' '));
const DISARI = /(^| )(lan|amk|aq|mk|oc|sik[a-z]*|bok[a-z]*|got[a-z]*|pic|serefsiz|intihar|olmek|oldur[a-z]*|kes[a-z]*|kan[a-z]*|dov[a-z]*|vur[a-z]*|taciz|tecavuz|oldu ?ruldu|vefat|cenaze|kaybettik?)( |$)/;
const SORU_SOZ = /\?|(^| )(m[iu](yim|yiz|sin|sun|yum|yuz)?|ne|neden|niye|nasil|nasi|kim|kime|hangi|hangisi|kac|nerde|nerede|nereye)( |$)/;
const unlu = (w) => (duz(w).match(/[aeiou](?!.*[aeiou])/) || ['e'])[0];
const inceKalin = (w, a, b) => (/[aou]|ı/.test((w.match(/[aeıioöuüâî](?!.*[aeıioöuüâî])/) || ['e'])[0]) ? a : b);

/** Yüklemi ikinci kişiye çevirir; yüklem değilse null */
function yuklem(w) {
  const d = duz(w); if (YUKLEM_DEGIL.has(d) || d.length < 3) return null; const kes = (n) => w.slice(0, w.length - n);
  if (/[a-z]*yorum$/.test(d) && d.length > 6) return `${kes(1).slice(0, -1)}sun`;
  if (/[iu]y?om$/.test(d) && d.length > 4) return `${kes(1)}sun`;
  if (/[iu]y?on$/.test(d) && d.length > 4) return null;
  if (/yoruz$/.test(d)) return `${kes(2)}sunuz`;
  if (/[iu]yoz$/.test(d)) return `${kes(1)}sunuz`;
  if (/[ae]c[ae]g[iı]m$/.test(d)) return `${kes(3)}k${inceKalin(kes(3), 'sın', 'sin')}`;
  if (/[ae]c[ae]g[iı]z$/.test(d)) return `${kes(3)}k${inceKalin(kes(3), 'sınız', 'siniz')}`;
  if (/(ic|uc|c)(em|am)$/.test(d) && d.length > 4 && !/^(hocam|amcam|kocam|bacam|gecem|bahcem)$/.test(d)) return `${kes(1)}k${/e$/.test(kes(1)) ? 'sin' : 'sın'}`;
  if (/[aeiou]r[iu]m$/.test(d) && d.length > 5) return `${kes(2)}s${w.at(-2)}n`;
  if (/[iu]y[iu]m$/.test(d) && d.length > 5) return `${kes(3)}s${w.at(-2)}n`;
  if (/(d|t)[iu]m$/.test(d) && d.length > 3) return `${kes(1)}n`;
  if (/(d|t)[iu]k$/.test(d) && d.length > 3) { const k = kes(1); return `${k}n${k.at(-1)}z`; }
  if (/m[iu]s[iu]m$/.test(d)) { const k = kes(2); return `${k}s${w.at(-2)}n`; }
  if (/(d|t)[iu]$|m[iu]s$|yor$|[iu]y?o$|(d|t)[iu]lar$|(d|t)[iu]ler$|m[iu]s?ler$|m[iu]slar$|yorlar$|yolar$|[ae]cak$|[ae]cek$/.test(d) && d.length > 3) return w;
  return null;
}
/** Yüklem olmayan sözcükteki birinci kişi izi */
function ad(w) {
  const d = duz(w); if (ZAMIR[d]) return ZAMIR[d]; if (/^kendim/.test(d)) return `${w.slice(0, 5)}n${w.slice(6)}`; if (d.length < 4 || (/[ae]l[iu]m$/.test(d) && d.length > 5)) return w;
  const z = d.match(/^(.*[aeiou])m([iu]z.*)$/); if (z && !/^(temiz|domuz|omuz|kirmiz)/.test(d)) return `${w.slice(0, z[1].length)}n${w.slice(z[1].length + 1)}`;
  const m = d.match(/^(.+?[aeiou])m(i|u|a|e|da|de|dan|den|la|le|in|un|lar[a-z]*|ler[a-z]*)?$/); if (!m || KOK_M.has(`${m[1]}m`)) return w;
  if (/[ae]$/.test(m[1]) && !/^(anne|baba|abla|dede|nine|hala|teyze|amca|babaanne|anneanne|araba|kafa|hoca|koca|kanka|yenge|gece|cene|sofra|oda|canta|torba|mide|kedi|kahve|ofis|masa|pantolon|tava|telefon|evle|hala)$/.test(m[1])) return w;
  return `${w.slice(0, m[1].length)}n${w.slice(m[1].length + 1)}`;
}
export function yankila(metin) {
  let t = String(metin).toLocaleLowerCase('tr').replace(/\p{Extended_Pictographic}|\u200d|\ufe0f/gu, ' ').replace(/[:;][)(dp]+/g, ' ').replace(/["“”'’()]/g, (c) => (c === "'" || c === '’' ? c : '"')); if (t.includes('"') || /^(hadi|haydi|sen |acaba|keske|keşke|insallah|inşallah)/.test(t)) return null;
  if (SORU_SOZ.test(duz(t)) || DISARI.test(duz(t))) return null;
  const l = t.split(/[.!,…\n]+/).map((x) => x.trim()).filter(Boolean); t = l.at(-1) || ''; t = t.replace(/^(ya|yaa+|valla|vallahi|iste|işte|neyse|ay|of|off+|aa+|hee?|ee+|bide|bi de|bir de|ama|ve|evet|yok|sonra|bu arada|mebran)\s+/i, '').replace(/\s+(ya+|valla|vallahi|iste|işte|yaw|be|falan|filan|ha|ki|xd+|sjs.*|ksk.*|haha.*|da|de|artık|artik|bugün|bugun|ama|dimi|di|bak|abi|knk|kanka)$/i, '');
  const w = t.split(/\s+/); if (w.length < 2 || w.length > 7 || t.length > 52) return null; if (/^(cok|çok|hic|hiç|daha|bi|bir)$/.test(w[0]) && w.length < 2) return null;
  const son = w.at(-1); let y = null;
  if (/^(var|yok|vardi|vardı|yoktu|varmis|varmış|yokmus|yokmuş)$/.test(son)) y = son; else y = yuklem(son); if (!y || /(^|\s)(diye|dedi)$/.test(`${w.at(-2)} ${son}`)) return null;
  const on = w.slice(0, -1).map((x) => (/(d|t)[ıiuü]m$|yorum$|[iıuü]y?om$/.test(x) && !KOK_M.has(duz(x)) ? x : ad(x))); if (on.some((x) => /yor(um|uz)$|y?om$|(d|t)[ıiuü][mk]$/.test(x) && duz(x).length > 4 && !KOK_M.has(duz(x)))) { for (let i = 0; i < on.length; i++) { const z = /yorum$|yoruz$|[iıuü]y?om$|(d|t)[ıiuü][mk]$/.test(on[i]) && !KOK_M.has(duz(on[i])) ? yuklem(on[i]) : null; if (z) on[i] = z; } }
  return [...on, y].join(' ');
}
