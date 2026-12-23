import fs from 'node:fs';
const D='/home/claude/denge/js/';
const {TABLOLAR}=await import(D+'beden-tablolari.js'); const {bedenOner}=await import(D+'beden.js');
const {vucutTahmin,KATSAYI}=await import(D+'bedenTahmin.js'); const {bedenOlasiligi,giyilenGozlem,MEZURA_SD}=await import(D+'bedenEmin.js');
const f=JSON.parse(fs.readFileSync('/home/claude/veri/fat.json')); const n=f.kg.length;
const T=(tur)=>TABLOLAR.filter(t=>t.cins==='e'&&t.tur===tur&&t.dogrulandi&&!t.standart);
const ad=r=>r.durum==='yok'?(r.yon==='buyuk'?99:-1):r.i;
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};const nor=()=>Math.sqrt(-2*Math.log(rnd()))*Math.cos(6.2832*rnd());
const M={eski:(i)=>({gogus:f.gogus.eski[i],karin:f.karin.eski[i],kalca:f.kalca.eski[i],boyun:f.boyun.eski[i]}),yeni:(i)=>({gogus:f.gogus.sivil[i],karin:f.karin.yeni[i],kalca:f.kalca.sivil[i],boyun:f.boyun.sivil[i]})};
for(const tur of ['ust','dis','gomlek','pantolon','jean']){
 const L=T(tur); const say={};
 for(let i=0;i<n;i++){const g={gogus:f.gogus.gercek[i],karin:f.karin.gercek[i],kalca:f.kalca.gercek[i],boyun:f.boyun.gercek[i]};g.pantolonBel=g.karin;
  const bki=f.kg[i]/(f.boy[i]/100)**2;
  const V={};for(const k in M){V[k]=M[k](i);V[k].pantolonBel=V[k].karin}
  // giyilen: rastgele bir resmî tabloda gerçek bedeni (±kalıp gürültüsü)
  const A=L[Math.floor(rnd()*L.length)];const ga={...g,gogus:g.gogus+nor()*2.5,pantolonBel:g.karin+nor()*2.5,karin:g.karin};const ra=bedenOner(A,ga);
  V.giyilen={...V.yeni};
  if(ra.beden){const [o]=giyilenGozlem({tablo:A,beden:ra.beden,his:'tam',kilo:f.kg[i]},{cins:'e',boy:f.boy[i],kilo:f.kg[i]});if(o){const s=o.olcu==='gogus'?2.82:3.35;const w=s*s/(s*s+o.sd*o.sd);V.giyilen[o.olcu]+=w*(o.orta-V.giyilen[o.olcu]);if(o.olcu==='pantolonBel')V.giyilen.karin=V.giyilen.pantolonBel}}
  V['karnı ölçülü']={...V.yeni,karin:g.karin,pantolonBel:g.karin};
  V['mezuralı']={...g};for(const k in V['mezuralı'])V['mezuralı'][k]+=nor()*1.2;
  for(const t of L){if(t===A)continue;const a=ad(bedenOner(t,g));if(a===-1||a===99)continue;
   for(const k in V){for(const grup of ['hepsi',bki>=30?'30+':'']){if(!grup)continue;const s=say[k+'|'+grup]??={n:0,t:0,b:0,buyuk:0,kucuk:0};const b=ad(bedenOner(t,V[k]));s.n++;s.t+=a===b;s.b+=Math.abs(a-b)>1;s.buyuk+=b>a;s.kucuk+=b<a}}}
 }
 console.log('==',tur,L.length,'tablo');for(const k in say){const s=say[k],y=x=>(100*x/s.n).toFixed(0).padStart(3)+'%';console.log(k.padEnd(22),'tam',y(s.t),'| büyük',y(s.buyuk),'| küçük',y(s.kucuk),'| 2+ şaşma',y(s.b),'n',s.n)}
}
// olasılık kalibrasyonu
const kov={};for(const tur of ['ust','pantolon'])for(let i=0;i<n;i++){const g={gogus:f.gogus.gercek[i],karin:f.karin.gercek[i],kalca:f.kalca.gercek[i],pantolonBel:f.karin.gercek[i]};const y=M.yeni(i);y.pantolonBel=y.karin;
 for(const t of T(tur).slice(0,5)){const o=bedenOlasiligi(t,y,{gogus:2.82,karin:3.35,kalca:2.23,pantolonBel:3.35});if(!o)continue;const a=ad(bedenOner(t,g)),b=ad(bedenOner(t,y));const k=Math.floor(o.p*5)/5;const z=kov[k.toFixed(1)]??={n:0,d:0};z.n++;z.d+=a===b}}
console.log(Object.entries(kov).sort().map(([k,z])=>k+': gerçekte '+(100*z.d/z.n).toFixed(0)+'% (n'+z.n+')').join(' | '));
