import numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter
import poster as P
from poster import yaz,fnt,imza,egri,yol,W as MW,H as MH,AD,KM,GUN,TARIH
S=2; PW,PH=2160,3840; o=np.fromfile('afis.f32','<f4').reshape(PH,PW,3); I,G,A=o[...,0:1],o[...,1:2],o[...,2:3]
GEN,CY=1036,905; ol=GEN*S/2020; sz=(int(MW*ol),int(MH*ol)); x0=(PW-sz[0])//2; y0=int(CY*S-sz[1]/2)
M=Image.new('L',(PW,PH)); M.paste(Image.open('kap.png').resize(sz,Image.LANCZOS),(x0,y0)); f=lambda im:np.asarray(im).astype('f4')[...,None]/255
def kay(im,dx,dy,b): t=Image.new('L',(PW,PH)); t.paste(im,(dx,dy)); return f(t.filter(ImageFilter.GaussianBlur(b)))
m=f(M); golge=kay(M,26,30,22)*(1-m); isikk=np.clip(m-kay(M,4,5,2),0,1); karan=np.clip(m-kay(M,-5,-6,3),0,1); hale=kay(M,0,0,60)*(1-m)
Y,X=np.mgrid[0:PH,0:PW].astype('f4'); x=X/PW; y=Y/PW
def bant(a,b,k): t=lambda v:np.clip(v,0,1); s=lambda v:t(v)**2*(3-2*t(v)); return s((y*1080-a+k)/k)*s((b+k-y*1080)/k)
yz=np.maximum(bant(300,470,110),bant(1240,1660,120))[...,None]*(1-m)
sup=np.clip(1.35-.75*np.hypot(x-.22,(y-.55)*.7),.45,None)[...,None]
C=(np.asarray(Image.open('C.png')).astype('f4')/255)**2.2; Lm=C@np.array([.3,.59,.11],'f4'); Lm=Lm[...,None]; pat=.30+1.7*np.sqrt(Lm); KR=float(sys.argv[1]) if len(sys.argv)>1 else 0.; ton_=(C/(Lm+.03))**KR if KR else 1.
tas=np.array([.050,.054,.064]); altin=np.array([.50,.27,.085])
dis=tas*pat*ton_*(I*2.3*sup+.20*A*np.array([.8,.9,1.12]))*(.15+.85*A**1.3)+np.array([.8,.88,1])*G*.11*sup*A
dis0=dis.copy(); dis*=(1-.72*yz)*(1-.55*golge)*(1-.25*hale)
ic=altin*(.34+1.0*np.sqrt(Lm))*(I*2.5*sup*np.array([1.05,.98,.85])+.13*A*np.array([.7,.75,1]))*(.12+.88*A**1.3)+np.array([1,.78,.45])*G*.42*sup*A
ic=ic*(1-.55*karan)+np.array([1,.8,.45])*isikk*.55
c=m*ic+(1-m)*dis; t=P.ton(c,1.55)
im=Image.fromarray((np.clip(P.gren(t,.008),0,1)*255).astype('u1')); im.save('afis-zemin.png')
if len(sys.argv)>2: # uygulama zemini: karartmasız, yazısız
    dis=dis0*(1-.55*golge)*(1-.25*hale); im=Image.fromarray((np.clip(P.gren(P.ton(m*ic+(1-m)*dis,1.55),.005),0,1)*255).astype('u1')); im.save('afis-uyg.png'); im.save('afis.webp',quality=68,method=6); sys.exit()
D=ImageDraw.Draw(im); ak=(247,240,228); al=(236,192,116); so=(196,188,178)
def yol_ciz(kal,b=0,dx=0,dy=0):
    B=Image.new('L',(PW,PH)); ImageDraw.Draw(B).line([(a*ol+x0+dx,b_*ol+y0+dy) for a,b_ in egri(yol)],fill=255,width=kal,joint='curve'); return B.filter(ImageFilter.GaussianBlur(b)) if b else B
im.paste((20,8,0),(0,0),yol_ciz(9,4,3,4).point(lambda v:int(v*.75))); im.paste((255,246,222),(0,0),yol_ciz(4))
yaz(D,540,392,"Türkiye’yi",fnt(80,500),ak,-1.5,'o'); yaz(D,540,482,"adım adım yürüdüm.",fnt(80,500),ak,-1.5,'o')
yaz(D,540,1390,AD,fnt(164,700),al,-5,'o'); yaz(D,540,1444,'ADIM',fnt(27,600),so,12,'o')
for a,b,c_ in ((210,KM,'KİLOMETRE'),(540,GUN,'GÜN'),(870,TARIH,'VARIŞ')): yaz(D,a,1540,b,fnt(43,600),ak,-.5,'o'); yaz(D,a,1577,c_,fnt(19,600),so,5,'o')
imza(im,540,1614,ak,58); im.save('afis2x.png'); im.resize((1080,1920),Image.LANCZOS).save('afis%s.png'%(sys.argv[1] if len(sys.argv)>1 else ''))
