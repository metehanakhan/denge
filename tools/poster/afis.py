import json,numpy as np,random,os,sys
from PIL import Image,ImageDraw,ImageFilter
random.seed(int(os.environ.get('TOHUM','4'))); S=4; W,H=1080*S,1920*S
L=json.load(open('sahneler.json')); V={i['p']:(i['x'],i['y']) for i in json.load(open('veri.json'))['il']}
def oku(k):
    a=np.asarray(Image.open(f'h/{k}.sira.png').convert('RGBA')).astype('i4'); r=a[...,0]*256+a[...,1]; r[a[...,3]<128]=0; return r
iyi=[]; V_={str(p) for p in V}
if os.path.exists('iyi.json'): iyi=json.load(open('iyi.json'))
else:
    for x in L:
        r=oku(x['k']); g=np.asarray(Image.open(f"h/{x['k']}.renk.png").convert('L')).astype('f4'); h,w=r.shape
        gok=(r[:int(h*.25)]==0).mean(); de=(np.abs(np.diff(r[int(h*.2):int(h*.85)],axis=1))>0).mean()
        iyi.append(dict(k=x['k'],il=x['il'],ad=x['ad'],gok=float(gok),de=float(de)))
    json.dump(iyi,open('iyi.json','w'))
AYIR=set()
for p in V:
    c=sorted([x for x in iyi if x['il']==p and x['k'] not in V_ and x['gok']>.6],key=lambda x:-x['de']); AYIR|={x['k'] for x in c[1:4]} if len(c)>3 else set()
A=[x for x in iyi if x['gok']>.55 and x['k'] not in V_ and x['k'] not in AYIR]; print(len(A),'açık gökyüzlü;',len({x['il'] for x in A}),'il')
SAT=22; ARA=H/(SAT-1.7); SUT=9; 
# her ilden en az bir, sonra ayrıntısı çok olanlar
ne=SAT*SUT; sec=[]; 
for p in V:
    c=sorted([x for x in A if x['il']==p],key=lambda x:-x['de']); sec+=c[:1]
kalan=sorted([x for x in A if x not in sec],key=lambda x:-x['de']); sec+=kalan[:ne-len(sec)]; print(len(sec),'yer')
KUL={x['k'] for x in sec}; sec.sort(key=lambda x:V[x['il']][1]+random.uniform(-40,40)); R=np.zeros((H,W),'f4'); G=np.full((H,W),.5,'f4'); C=np.full((H,W,3),110,'u1'); YER=[]
for s in range(SAT):
    sat=sorted(sec[s*SUT:(s+1)*SUT],key=lambda x:V[x['il']][0]); n=len(sat); sira=list(range(n)); random.shuffle(sira)
    for i in sira:
        x=sat[i]; tw=int(740*random.uniform(.96,1.1)); r0=Image.open(f"h/{x['k']}.sira.png").convert('RGB'); g1=Image.open(f"h/{x['k']}.renk.png").convert('RGB'); g0=g1.convert('L'); th=int(r0.height*tw/r0.width)
        r=np.asarray(r0.resize((tw,th),Image.NEAREST)).astype('i4'); r=(r[...,0]*256+r[...,1]).astype('f4'); rn=np.asarray(g1.resize((tw,th),Image.LANCZOS)); g=np.asarray(g0.resize((tw,th),Image.LANCZOS)).astype('f4')/255
        r=r[:int(th*.97)]; g=g[:int(th*.97)]; rn=rn[:int(th*.97)]; hh=r.shape[0]; m=r>0
        # yanlar tepe gibi yuvarlanır
        xx=np.abs(np.linspace(-1,1,tw)); kes=(np.clip((xx-.66)/.34,0,1)**2*hh*.62)[None,:]; yy=np.arange(hh)[:,None]; m&=yy>kes+hh*.02*np.sin(np.linspace(0,9,tw)+i)[None,:]
        cx=int((i+.5+(.25 if s%2 else -.25))*W/n); cy=int((s-.35)*ARA+random.uniform(-14,14)*S/2); x0=cx-tw//2; y0=cy
        a,b=max(0,x0),min(W,x0+tw); c,d=max(0,y0),min(H,y0+hh)
        if a>=b or c>=d: continue
        mm=m[c-y0:d-y0,a-x0:b-x0]; R[c:d,a:b][mm]=(r[c-y0:d-y0,a-x0:b-x0]/max(1,r.max())*700+s*260+60*(i%2)+200)[mm]; G[c:d,a:b][mm]=g[c-y0:d-y0,a-x0:b-x0][mm]
        C[c:d,a:b][mm]=rn[c-y0:d-y0,a-x0:b-x0][mm]
        YER.append((x['ad'],x['il'],round(cx/S),round((cy+hh*.6)/S)))
# Altın Türkiye: her ilin içinde kendi ana yeri
from maske import P as PO,K,ox,oy
from poster import W as MW,H as MH
GEN,CY=1036,905; ol=GEN*S/2020; X0=(W-MW*ol)/2; Y0=CY*S-MH*ol/2; say=0
for p in sorted(V,key=lambda p:V[p][1]):
    q=[[(X0+(ox+a*K)*ol,Y0+(oy+b*K)*ol) for a,b in t] for t in PO[p] if len(t)>2]; xs=[a for t in q for a,_ in t]; ys=[b for t in q for _,b in t]
    buyuk=max(q,key=lambda t:max(a for a,_ in t)-min(a for a,_ in t)); bx=[a for a,_ in buyuk]; by=[b for _,b in buyuk]
    x0,x1,y0,y1=int(min(xs))-3,int(max(xs))+4,int(min(ys))-3,int(max(ys))+4; mk=Image.new('L',(x1-x0,y1-y0)); D=ImageDraw.Draw(mk)
    for t in q: D.polygon([(a-x0,b-y0) for a,b in t],fill=255); D.line([(a-x0,b-y0) for a,b in t+t[:1]],fill=255,width=4)
    mk=np.asarray(mk)>0; bw,bh=max(bx)-min(bx),max(by)-min(by); cx=(min(bx)+max(bx))/2; cy=(min(by)+max(by))/2; hh,ww=mk.shape
    r_=np.zeros((hh,ww),'f4'); g_=np.full((hh,ww,3),150,'u1'); dig=sorted([x for x in iyi if x['il']==p and x['k']!=str(p) and x['gok']>.6 and x['k'] not in KUL],key=lambda x:-x['de'])
    if bw>330 and len(dig)>=2 and bh>230: yer=[(dig[0]['k'],-.27,.36,.62),(dig[1]['k'],.27,.36,.62)]+([(dig[2]['k'],0,.20,.55)] if len(dig)>2 and bh>330 else []); yer=yer[::-1]+[(str(p),0,.68,.74)]
    elif bw>250 and dig: yer=[(dig[0]['k'],.24,.34,.7),(str(p),-.08,.60,.84)]
    else: yer=[(str(p),0,.5,1.)]
    for j,(k0,ux,uy,o_) in enumerate(yer):
        KUL.add(k0); g1=Image.open(f"h/{k0}.renk.png").convert('RGB'); r0=Image.open(f"h/{k0}.sira.png").convert('RGB'); ok=max(bw/600,bh/470)*o_; tw,th=int(r0.width*ok),int(r0.height*ok)
        u=int(cx-x0+ux*bw-tw/2); v=int(min(by)-y0+uy*bh-th*.5); r=np.asarray(r0.resize((tw,th),Image.NEAREST)).astype('i4'); r=(r[...,0]*256+r[...,1]).astype('f4'); g=np.asarray(g1.resize((tw,th),Image.LANCZOS))
        iy=np.arange(hh)-v; ix=np.arange(ww)-u; ic=(ix>=0)&(ix<tw); 
        if j==len(yer)-1 or len(yer)==1: ic[:]=True
        q1=np.clip(iy,0,th-1); q2=np.clip(ix,0,tw-1); rr=r[q1][:,q2]; m1=(rr>0)&(iy>=0)[:,None]&ic[None,:]; xx=np.abs(ix/tw*2-1); m1&=(iy[:,None]>(np.clip((xx-.7)/.3,0,1)**2*th*.5)[None,:]) if j<len(yer)-1 else True
        r_[m1]=(rr/max(1,r.max())*520+j*230+60)[m1]; g_[m1]=g[q1][:,q2][m1]; YER.append((next(x['ad'] for x in L if x['k']==k0),p,round(cx/S),round(cy/S)))
    say+=1; c,d,a_,b_=max(0,y0),min(H,y1),max(0,x0),min(W,x1); k=(slice(c-y0,d-y0),slice(a_-x0,b_-x0)); mk=mk[k]
    R[c:d,a_:b_][mk]=(r_[k]+20000+(p*37%5)*70)[mk]; C[c:d,a_:b_][mk]=g_[k][mk]; G[c:d,a_:b_][mk]=(np.asarray(Image.fromarray(g_).convert('L')).astype('f4')/255)[k][mk]
print(len({y[0] for y in YER}),'ayrı yer'); print(say,'il haritada')
R.tofile('R.f32'); G.tofile('G.f32'); Image.fromarray(C).resize((W//2,H//2),Image.BOX).save('C.png'); json.dump(YER,open('yerler.json','w'),ensure_ascii=False); print('boş oran',(R==0).mean())
