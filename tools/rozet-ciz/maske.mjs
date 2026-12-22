import { writeFile, readFile } from 'node:fs/promises';
const K=new URL('../..', import.meta.url).pathname.replace(/\/$/, ''); const { tarayiciAc } = await import(K+'/tools/tarayici.mjs');
const is=JSON.parse(await readFile('m/is.json','utf8')); const N=1024;
const t=await tarayiciAc({genislik:N,yukseklik:N,olcek:1,mobil:false,kok:K}); 
await t.cdp('Page.navigate',{url:'about:blank'}).catch(()=>{});
const b=(f)=>readFile(K+'/fonts/'+f).then(x=>x.toString('base64'));
const css=`@font-face{font-family:Unbounded;font-weight:600;src:url(data:font/woff2;base64,${await b('unbounded-600-latin.woff2')})}@font-face{font-family:UnbE;font-weight:600;src:url(data:font/woff2;base64,${await b('unbounded-600-latin-ext.woff2')})}@font-face{font-family:Onest;font-weight:100 900;src:url(data:font/woff2;base64,${await b('onest-latin.woff2')})}*{margin:0}body{background:#000}svg{display:block;fill:#fff}text{fill:#fff}`;
const ev=(e)=>t.cdp('Runtime.evaluate',{expression:e,awaitPromise:true});
await ev(`document.documentElement.innerHTML=${JSON.stringify('<head><style>'+css+'</style></head><body><i style="font:600 9px Unbounded">1</i><i style="font:600 9px UnbE">İ</i></body>')};document.fonts.ready.then(()=>Promise.all([document.fonts.load('600 20px Unbounded'),document.fonts.load('600 20px UnbE','İ')])).then(()=>1)`);
for(const [ad,svg] of is){ await ev(`document.body.innerHTML=${JSON.stringify(`<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}" viewBox="0 0 512 512">${svg.replaceAll('font-family="Unbounded"','font-family="Unbounded,UnbE"')}</svg>`)};new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))`);
 const {data}=await t.cdp('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:N,height:N,scale:1}}); await writeFile('m/'+ad+'.png',Buffer.from(data,'base64')); }
await t.kapat?.(); console.log(is.length); process.exit(0);
