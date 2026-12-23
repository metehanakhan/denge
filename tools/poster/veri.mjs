globalThis.window={addEventListener(){}}; import { writeFileSync } from 'node:fs';
const { IL, HARITA } = await import('/tmp/is/tn/js/turkiyeIller.js'), Z = await import('/tmp/is/tn/js/turkiyeTur.js');
const gunE=(t,i)=>new Date(Date.parse(t)+i*864e5).toISOString().slice(0,10);
const s={profil:{boy:175,cinsiyet:'e'},gunler:{}}; let g='2024-01-01'; Z.basla(s,49,g); let n=0; while(!s.turkiye.bitti&&n<6000){ s.gunler[g]={adim:16000}; Z.isle(s,g); s.turkiye.varis=null; g=gunE(g,1); n++; }
const iz=s.turkiye.iz; writeFileSync('veri.json',JSON.stringify({w:HARITA.w,h:HARITA.h,il:Object.values(IL).map(i=>({p:i.plaka,x:i.x,y:i.y,d:i.d})),iz,ozet:Z.bitisOzeti(s)})); console.log(n,iz.length,iz.map(l=>l.length).join(),Z.bitisOzeti(s));
