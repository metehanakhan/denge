import json,numpy as np,sys
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from renk import yukle,ton,W,H,m
S=2; PW,PH=1080*S,1920*S; V=json.load(open('veri.json')); K=2020/V['w'];OX=70;OY=(H-V['h']*K)/2
yer={i['p']:(OX+i['x']*K,OY+i['y']*K) for i in V['il']}; yol=[yer[p] for p in V['iz'][-1]]
def fnt(b,w): f=ImageFont.truetype('/tmp/is/tn/fonts/onest-latin.woff2',int(b*S)); f.set_variation_by_axes([w]); g=ImageFont.truetype('/tmp/is/tn/fonts/onest-latin-ext.woff2',int(b*S)); g.set_variation_by_axes([w]); return f,g
EXT=set('ğĞşŞİ')
def en(t,F,ar=0): return sum((F[1] if c in EXT else F[0]).getlength(c)+ar*S for c in t)-ar*S
def yaz(D,x,y,t,F,renk,ar=0,yer='s'):
    x=x*S-(en(t,F,ar)*(0 if yer=='s' else .5 if yer=='o' else 1))
    for i,c in enumerate(t):
        f=F[1] if c in EXT else F[0]; D.text((x,y*S),c,font=f,fill=renk,anchor='ls'); x+=f.getlength(c)+ar*S
def egri(p,n=14,g=.30):
    r=[]; q=[p[0]]+p+[p[-1]]
    for i in range(1,len(q)-2):
        a,b,c,d=q[i-1:i+3]
        for k in range(n):
            t=k/n; r.append(tuple((2*t**3-3*t*t+1)*b[j]+(t**3-2*t*t+t)*g*(c[j]-a[j])+(-2*t**3+3*t*t)*c[j]+(t**3-t*t)*g*(d[j]-b[j]) for j in (0,1)))
    return r+[p[-1]]
def cizgi(kal,ol=1,dx=0,dy=0,boy=(W,H)):
    B=Image.new('L',(boy[0]*2,boy[1]*2)); ImageDraw.Draw(B).line([((x*ol+dx)*2,(y*ol+dy)*2) for x,y in egri(yol)],fill=255,width=max(1,round(kal*2)),joint='curve'); return B.resize(boy,Image.LANCZOS)
def imza(P,x,y,renk,boy=62,yer='o'):
    D=ImageDraw.Draw(P); F=fnt(boy*.78,600); t=en('Kiloa',F,-.5)/S; tw=boy+boy*.28+t; x0=x-(tw/2 if yer=='o' else 0)
    ic=Image.open('/tmp/is/tn/icons/f6/icon-512.png').convert('RGBA').resize((int(boy*S),int(boy*S)),Image.LANCZOS); P.paste(ic,(int(x0*S),int(y*S)),ic); yaz(D,x0+boy*1.28,y+boy*.775,'Kiloa',F,renk,-.5)
def gren(a,g,t=1): r=np.random.default_rng(t); return a+r.normal(0,g,a.shape[:2])[...,None]+(r.random(a.shape)-.5)/255
Y,X=np.mgrid[0:PH,0:PW].astype('f4'); X/=PW; Y/=PW
def kabartma_zemin(cy,gen,sup=(1.35,.85),isikc=(.25,.35),metal=(.34,.205,.095),F=(1,.74,.42),duvar=(.020,.022,.030),par=.5):
    """harita ışığını posterin bütününe yayar; cy: harita ortası, gen: Türkiye genişliği (1x)"""
    isik,sp,ao=yukle('k0.raw'); ol=gen*S/2020; sz=(int(W*ol),int(H*ol)); bz=lambda a:np.asarray(Image.fromarray(a[...,0].astype('f4'),'F').resize(sz,Image.LANCZOS))[...,None]
    I,G,A,M=map(bz,(isik,sp,ao,m)); M=np.clip(M,0,1); x0=(PW-sz[0])//2; y0=int(cy*S-sz[1]/2)
    r=np.sqrt((X-isikc[0])**2+((Y-isikc[1])*.75)**2); sup_=np.clip(sup[0]-sup[1]*r,.12,None)[...,None]
    d0=np.median(isik[5:60,5:60]); IT=np.full((PH,PW,1),d0,'f4');AT=np.ones((PH,PW,1),'f4');MT=np.zeros((PH,PW,1),'f4');GT=np.zeros((PH,PW,1),'f4')
    cx0=max(0,-x0); k=slice(cx0,min(sz[0],PW-x0)); hx=slice(x0+cx0,x0+k.stop); hy=slice(y0,y0+sz[1])
    ey=np.minimum(np.arange(sz[1]),np.arange(sz[1])[::-1]); ex=np.minimum(np.arange(sz[0]),np.arange(sz[0])[::-1]); w=np.clip(np.minimum(ey[:,None]/(70*ol),ex[None,:]/(40*ol)),0,1)[...,None]; w=np.maximum(w,M)
    for T,a,b in ((IT,I,d0),(AT,A,1),(GT,G,0)): T[hy,hx]=(a*w+b*(1-w))[:,k]
    MT[hy,hx]=M[:,k]
    metal,F,duvar=map(np.array,(metal,F,duvar))
    ic=metal*(IT*2.0*sup_*np.array([1.06,.97,.84])+.09*AT*np.array([.5,.7,1.15]))+F*GT*par*AT*sup_
    dis=duvar*(IT*1.7*sup_**1.5+.22*AT*np.array([.8,.9,1.1]))
    return MT*ic+(1-MT)*dis,(ol,x0,y0),sup_
def sayi(n): return f'{n:,}'.replace(',','.')
AD,KM,GUN=sayi(V['ozet'][0]),sayi(V['ozet'][1]),sayi(V['ozet'][2]); AY='Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(); y_,a_,g_=V['ozet'][4].split('-'); TARIH=f'{int(g_)} {AY[int(a_)-1]} {y_}'
def altin(c,yr,sup_,kal=2.2):
    ol,x0,y0=yr; g=np.asarray(cizgi(kal,ol,x0,y0,(PW,PH))).astype('f4')[...,None]/255; go=np.asarray(cizgi(kal*1.6,ol,x0+2.5,y0+3,(PW,PH)).filter(ImageFilter.GaussianBlur(2))).astype('f4')[...,None]/255; par=np.asarray(cizgi(kal*2.6,ol,x0,y0,(PW,PH)).filter(ImageFilter.GaussianBlur(9))).astype('f4')[...,None]/255
    c=c*(1-.55*go); c=c*(1-g)+g*np.array([1.9,1.25,.48])*np.clip(sup_,.55,1.3); return c+par*np.array([.20,.11,.03])
def bir():
    c,yr,s=kabartma_zemin(800,1000,(1.45,1.0),(.16,.45),(.052,.053,.060),(1,.93,.84),(.0095,.0105,.0145),.30); c=altin(c,yr,s,3.0); P=Image.fromarray((np.clip(gren(ton(c,1.7),.010),0,1)*255).astype('u1')); D=ImageDraw.Draw(P); ak=(243,236,224); al=(222,178,106); so=(158,152,146)
    yaz(D,540,372,"Türkiye’yi",fnt(74,300),ak,-1.5,'o'); yaz(D,540,456,"adım adım yürüdüm.",fnt(74,300),ak,-1.5,'o')
    yaz(D,540,1268,AD,fnt(158,600),al,-5,'o'); yaz(D,540,1322,'ADIM',fnt(26,500),so,12,'o')
    for x,a,b in ((210,KM,'KİLOMETRE'),(540,GUN,'GÜN'),(870,TARIH,'VARIŞ')): yaz(D,x,1442,a,fnt(42,400),ak,-.5,'o'); yaz(D,x,1480,b,fnt(19,500),so,5,'o')
    for x in (375,705): D.line([(x*S,1404*S),(x*S,1482*S)],fill=(74,68,62),width=S)
    imza(P,540,1580,ak); return P
def iki():
    from numpy import gradient
    z=np.fromfile('z.raw','<f4').reshape(620,1080); gen=1000; ol=gen*S/2020; sz=(int(W*ol),int(H*ol)); Q=2; bz=(sz[0]*Q,sz[1]*Q)
    zb=np.asarray(Image.fromarray(np.where(z>0,z,0)).filter(ImageFilter.GaussianBlur(1.3)) if False else Image.fromarray(z.astype('f4'),'F').resize(bz,Image.BICUBIC)); M=np.asarray(Image.open('kap.png').resize(bz,Image.LANCZOS)).astype('f4')/255
    for _ in range(3): zb=np.asarray(Image.fromarray(zb,'F').resize((bz[0]//3,bz[1]//3),Image.BOX).resize(bz,Image.BICUBIC))
    gy,gx=gradient(zb); eg=np.hypot(gx,gy)+1e-6; ar=430.; u=zb/ar; uz=np.abs(u-np.round(u))*ar/eg; yon=(-gx*.64-gy*.77)/eg; kal=1.15+1.15*np.clip(-yon,0,1); L=np.clip(kal-uz+.5,0,1)*np.clip(eg/ .9,0,1)*M
    L=np.asarray(Image.fromarray(L.astype('f4'),'F').resize(sz,Image.BOX)); M1=np.asarray(Image.open('kap.png').resize(sz,Image.LANCZOS)).astype('f4')/255
    isik,_,ao=yukle('k0.raw'); I=np.asarray(Image.fromarray(isik[...,0].astype('f4'),'F').resize(sz,Image.LANCZOS)); 
    from maske import P as PO
    il=Image.new('L',bz); D=ImageDraw.Draw(il); q=lambda p:((OX+p[0]*K)*ol*Q,(OY+p[1]*K)*ol*Q)
    for pl in PO.values():
        for p in pl:
            if len(p)>2: D.line([q(a) for a in p+p[:2]],fill=255,width=4,joint='curve')
    il=np.asarray(il.resize(sz,Image.BOX)).astype('f4')/255
    r=np.random.default_rng(3); lif=np.zeros((PH,PW),'f4')
    for b,g in ((2,.010),(5,.007),(14,.004),(700,.010)): lif+=g*np.asarray(Image.fromarray(r.normal(0,1,(PH//b+2,PW//b+2)).astype('f4'),'F').resize((PW,PH),Image.BICUBIC))
    P=np.array([.945,.922,.872])*(1+lif[...,None])*(1-.07*np.clip(np.hypot(X-.5,(Y-.89)*.6)-.35,0,1)[...,None]**1.2)
    mur=np.array([.115,.135,.165]); x0=(PW-sz[0])//2; y0=int(890*S-sz[1]/2); a=P[y0:y0+sz[1],x0:x0+sz[0]]
    gol=np.clip(.72-I,0,.72)/.72; a*=1-(M1*(.05+.30*gol**1.1))[...,None]*(1-mur*.8); a*=1-(.62*L)[...,None]*(1-mur); a*=1-(.88*il)[...,None]*(1-mur)
    P=Image.fromarray((np.clip(P+(r.random(P.shape)-.5)/255,0,1)*255).astype('u1')); kz=(178,52,34); P.paste(kz,(0,0),cizgi(3.4,ol,x0,y0,(PW,PH))); D=ImageDraw.Draw(P); mu=(29,34,42); gr=(112,108,100)
    for p in (yol[0],yol[-1]): cx,cy=(x0+p[0]*ol),(y0+p[1]*ol); D.ellipse([cx-9,cy-9,cx+9,cy+9],fill=(240,234,221),outline=kz,width=4)
    F=fnt(150,800); ara=(932-en('TÜRKİYE',F)/S)/6; yaz(D,74,420,'TÜRKİYE',F,mu,ara); D.line([(74*S,470*S),(1006*S,470*S)],fill=mu,width=2*S)
    yaz(D,74,520,'81 il, adım adım yürüdüm.',fnt(31,400),mu); yaz(D,1006,520,TARIH,fnt(31,400),mu,0,'e')
    yaz(D,68,1392,AD,fnt(142,800),mu,-5); yaz(D,74,1446,'adım',fnt(34,400),gr)
    D.line([(74*S,1496*S),(1006*S,1496*S)],fill=mu,width=S); yaz(D,74,1556,KM+' km',fnt(36,600),mu); yaz(D,330,1556,GUN+' gün',fnt(36,600),mu); imza(P,0,1584-46,mu,62,'s') if False else None
    b=58; F=fnt(b*.78,600); t=en('Kiloa',F,-.5)/S; imza(P,1006-b*1.28-t,1516+6,mu,b,'s'); return P
def telefon():
    B=4; w,h=430*B,900*B; r=66*B; G=Image.new('RGB',(w,h)); yy,xx=np.mgrid[0:h,0:w].astype('f4')
    qx=np.abs(xx-w/2)-(w/2-r); qy=np.abs(yy-h/2)-(h/2-r); d=-(np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r)/B  # kenara uzaklık
    yatay=.5+.5*np.cos((xx/w*2+yy/h*3.1)*3.14159); cer=np.where(d<2.2,.25+.55*yatay,np.where(d<5.6,.52+.35*yatay-.06*(d-2.2),np.where(d<6.6,.06,.012)))
    a=np.dstack([cer*1.02,cer*.98,cer*.93]); ek=Image.open('/tmp/is/ekr/kurgu/poster-ekran-412-acik.jpg').convert('RGB'); 
    ic=13; ew,eh=w-2*ic*B,h-2*ic*B; e=ek.resize((ew,round(ek.height*ew/ek.width)),Image.LANCZOS); T=Image.new('RGB',(ew,eh),(238,242,241)); ust=44*B; seritr=ek.getpixel((ek.width//2,2)); T.paste(seritr,(0,0,ew,ust+2)); T.paste(e,(0,ust)); D=ImageDraw.Draw(T)
    D.rounded_rectangle([ew/2-9*B,16*B,ew/2+9*B,34*B],9*B,fill=(4,5,7)); f=ImageFont.truetype('/tmp/is/tn/fonts/onest-latin.woff2',15*B); f.set_variation_by_axes([650]); D.text((52*B,25*B),'08:20',font=f,fill=(20,30,34),anchor='mm')
    px=ew-68*B
    for i in range(4): D.rounded_rectangle([px+i*5*B,(30-3-i*2.4)*B,px+(i*5+3.4)*B,30*B],B,fill=(20,30,34))
    D.rounded_rectangle([px+25*B,20*B,px+47*B,30.5*B],3*B,outline=(20,30,34),width=B); D.rounded_rectangle([px+27*B,22*B,px+43*B,28.5*B],1.6*B,fill=(20,30,34)); D.rounded_rectangle([ew/2-62*B,eh-13*B,ew/2+62*B,eh-8*B],3*B,fill=(24,28,30))
    ea=np.asarray(T).astype('f4')/255; em=np.clip((d[ic*B:ic*B+eh,ic*B:ic*B+ew]-ic)*B+.5,0,1)[...,None]; b=a[ic*B:ic*B+eh,ic*B:ic*B+ew]; a[ic*B:ic*B+eh,ic*B:ic*B+ew]=b*(1-em)+ea*em*.97
    cam=np.clip(1-np.abs((xx/w*.9+yy/h*.55)-.36)/.004,0,1)*0+np.where((xx/w*.9+yy/h*.75)<.55,.055*(1-yy/h),0); a+=np.where(d>6,cam,0)[...,None]
    al=np.clip(d*B+.5,0,1); return Image.fromarray((np.clip(np.dstack([a,al]),0,1)*255).astype('u1'),'RGBA')
def uc():
    c,yr,s=kabartma_zemin(905,1010,(1.3,.8),(.3,.4)); c=altin(c,yr,s,2.0); P=Image.fromarray((np.clip(gren(ton(c,1.5),.010),0,1)*255).astype('u1')).convert('RGB')
    t=telefon(); tw,th=t.size; Wd,Ht=436*S,None
    # hafif sağa dönük perspektif
    cik=(520*S,960*S); kose=[(26,34),(452,6),(470,896),(18,930)]; kose=[(a*S,b*S) for a,b in kose]; src=[(0,0),(tw,0),(tw,th),(0,th)]
    A=[];B_=[]
    for (x,y),(u,v) in zip(kose,src): A+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]; B_+=[u,v]
    ks=np.linalg.solve(np.array(A,float),np.array(B_,float)); L=t.resize((tw//2,th//2),Image.LANCZOS); ks[:3]/=2; ks[3:6]/=2; T=L.transform(cik,Image.PERSPECTIVE,ks,Image.BICUBIC)
    # yan kalınlık: koyu metal, sola doğru
    al=T.split()[3]; yan=Image.new('RGBA',cik)
    for i in range(16*S//2,0,-1): v=int(34+70*(1-i/(8*S))**2); lay=Image.new('RGBA',cik,(v+4,v+1,v-3,255)); yan.paste(lay,(-i,int(i*.18)),al)
    x0,y0=(PW-cik[0])//2+6*S,int(462*S); g=Image.new('L',(PW,PH)); 
    for bl,ox,oy,gu in ((60,50,64,.62),(22,20,26,.55),(7,7,9,.5)):
        g=Image.new('L',(PW,PH)); g.paste(int(255*gu),(x0+ox*S//2,y0+oy*S//2),al); P=Image.composite(Image.new('RGB',P.size,(3,3,5)),P,g.filter(ImageFilter.GaussianBlur(bl*S/2)))
    P.paste(yan,(x0,y0),yan); P.paste(T,(x0,y0),T); D=ImageDraw.Draw(P); ak=(243,236,224); al_=(222,178,106); so=(158,152,146)
    yaz(D,540,340,"Türkiye’yi",fnt(64,300),ak,-1.2,'o'); yaz(D,540,414,"adım adım yürüdüm.",fnt(64,300),ak,-1.2,'o')
    yaz(D,540,1516,AD+' adım',fnt(84,600),al_,-2.5,'o'); yaz(D,540,1566,f'{KM} km  ·  {GUN} gün  ·  {TARIH}',fnt(27,400),so,.3,'o'); imza(P,540,1602,ak,54); return P
if __name__=='__main__':
    for a in sys.argv[1:]: P={'1':bir,'2':iki,'3':uc}[a](); P=P.resize((1080,1920),Image.LANCZOS); P.save(f'p{a}.png')
    s=[Image.open(f'p{i}.png').convert('RGB').resize((720,1280),Image.LANCZOS) for i in '123' if __import__('os').path.exists(f'p{i}.png')]; o=Image.new('RGB',(720*len(s)+20*(len(s)-1),1280),'#fff')
    for i,p in enumerate(s): o.paste(p,(740*i,0))
    o.save('uc.jpg',quality=93)
