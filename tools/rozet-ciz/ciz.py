import sys,json,subprocess,os,numpy as np
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf, zoom
from PIL import Image
from multiprocessing import Pool
import tasarim as T
N=1024; O=N/512
def oku(ad): return np.asarray(Image.open(f'm/{ad}.png').convert('L'),dtype=np.float32)/255
ISIK=np.array([-.45,-.62,.64]); ISIK/=np.linalg.norm(ISIK)
RAMPA={ # koyu→açık
 'altin':[(58,30,4),(122,72,12),(188,126,30),(232,180,66),(255,222,130),(255,248,214)],
 'gumus':[(34,42,54),(88,100,116),(142,156,172),(192,204,216),(228,236,244),(255,255,255)],
 'celik':[(22,28,38),(66,76,92),(118,130,148),(170,182,198),(214,224,236),(255,255,255)],
 'gul':[(66,22,18),(134,64,52),(196,118,98),(232,164,142),(252,208,190),(255,244,236)],
 'bronz':[(48,20,6),(104,52,20),(162,92,44),(206,138,82),(238,188,138),(255,236,214)]}
def ramp(ad,t):
    r=np.array(RAMPA[ad],np.float32); t=np.clip(t,0,1)*(len(r)-1); i=np.minimum(t.astype(int),len(r)-2); f=(t-i)[...,None]
    return r[i]*(1-f)+r[i+1]*f
def normal(h,guc=1.):
    gy,gx=np.gradient(h); nx,ny=-gx*guc,-gy*guc; l=np.sqrt(nx*nx+ny*ny+1); return nx/l,ny/l,1/l
def matcap(nx,ny,nz):
    # stüdyo yansıması: üstte geniş yumuşak kutu, ortada ufuk çizgisi, altta sıcak sekme
    d=nx*ISIK[0]+ny*ISIK[1]+nz*ISIK[2]
    ry=2*nz*ny; rx=2*nz*nx
    g=lambda x,m,s:np.exp(-((x-m)/s)**2)
    v=.40+.30*d+.42*g(ry+.25*rx,-.62,.26)-.30*g(ry+.2*rx,.30,.20)+.26*g(ry-.2*rx,.80,.20)+.10*np.sin(6*(rx-.4*ry))
    sp=np.clip(d,0,1)**38
    return np.clip(v,0,1),sp
def pah(m,w,h,yuv=1.):
    d=gf(edt(m>.5),1.6*O)*(m>.02)
    t=np.clip(d/w,0,1); return h*np.sqrt(np.clip(1-(1-t)**2,0,1))
XX,YY=np.meshgrid((np.arange(N)+.5)/O,(np.arange(N)+.5)/O)
def firca(tur):
    if tur=='kayit' or tur=='beslenme':
        a=np.arctan2(YY-256,XX-256); return np.sin(a*72)
    return None
def giyos(aile):
    x,y=XX-256,YY-256; r=np.hypot(x,y); a=np.arctan2(y,x)
    if aile=='kayit': return .5+.5*np.sin(48*a+7*np.sin(r/17))
    if aile=='kilo': return .5+.5*np.cos(r*.42+3*np.cos(12*a))
    if aile=='beden': return .5+.5*np.sin((x+y)*.36)*np.sin((x-y)*.36)
    if aile=='hareket': return .5+.5*np.sin(a*36)
    return .5+.5*np.sin(r*.40+5*np.cos(8*a))
def bilesik(alt,ust,m): return alt*(1-m[...,None])+ust*m[...,None]
def golge(m,dx,dy,s,g): return np.roll(gf(m,s*O),(int(dy*O),int(dx*O)),(0,1))*g
def ciz(ad):
    r=T.R[ad]; al=r['aile']; me=r['metal']; M=oku(al+'-dis'); E=oku(al+'-ic'); E2=oku(al+'-ic2')
    # --- metal gövde: dış yuvarlak pah, düz yaka, içe inen pah
    h=pah(M,15*O,15*O)
    ic=1-E; h_ic=np.minimum(h,pah(ic*M,7*O,15*O)+0) 
    H=np.where(E>.5,0,h_ic); H=gf(H,1.1*O)
    nx,ny,nz=normal(H,1.0); v,sp=matcap(nx,ny,nz)
    v+=.05*(1-(XX+YY)/512)
    if al in('kayit','beslenme'):
        # yakada ince tırtık
        a=np.arctan2(YY-256,XX-256); d=edt(M>.5)/O; b=np.exp(-((d-9)/4.)**2) if 0 else 0
    renk=ramp(me,v)+sp[...,None]*70
    # yakanın ortasında ince oyuk çizgi
    dic=edt(E<.5)/O; dds=edt(M>.5)/O
    c=np.exp(-((dic-7)/1.1)**2)*(E<.5); renk*=1-.38*c[...,None]; c=np.exp(-((dic-8.8)/1.0)**2)*(E<.5); renk+=46*c[...,None]
    # --- mine zemin
    a,b=[np.array(x,np.float32) for x in T.MINE[al]]
    rr=np.hypot((XX-226)/235,(YY-190)/250); z=np.clip(rr,0,1)[...,None]; z=z*z*(3-2*z)
    mine=a*(1-z)+b*z; g=giyos(al); mine*=(.80+.36*g)[...,None]
    d=edt(E>.5)/O; mine*=(1-.55*np.exp(-d/7))[...,None]             # kenarda koyulaşma
    ig=np.clip(golge(1-E,5,8,7,.75),0,1); mine*=(1-ig*.75)[...,None]
    ince=np.exp(-((d-9)/1.3)**2)*(E>.5)                              # mine içindeki tel
    mine=bilesik(mine,ramp(me,.62+.30*np.cos(np.arctan2(YY-256,XX-256)*2+2.2)),ince)
    renk=bilesik(renk,mine,np.clip(E,0,1))
    # --- kabartmalar
    for i,(svg,yuk,pa,mal) in enumerate(r['kat']):
        m=oku(f'{ad}-{i}')*E; 
        gl=np.clip(golge(m,4,7,5,.62)+golge(m,1.5,2.5,1.4,.35),0,.85)*E*(1-m); 
        renk*=(1-gl)[...,None]
        if isinstance(mal,str):
            h=gf(pah(m,pa*O,pa*O*.95),1.15*O); nx,ny,nz=normal(h); v,sp=matcap(nx,ny,nz); k=ramp(mal,v+.06*(1-YY/256)+.05)+sp[...,None]*80
            dd=edt(m>.5)/O; k*=(1-.30*np.exp(-dd/1.1))[...,None]
        else:
            tur,rk=mal; rk=np.array(rk,np.float32); h=gf(pah(m,pa*O,pa*O*.55),1.4*O); nx,ny,nz=normal(h); d=nx*ISIK[0]+ny*ISIK[1]+nz*ISIK[2]
            dd=edt(m>.5)/O; f=.62+.62*np.clip(d,0,1)
            k=rk*f[...,None]; 
            if tur=='cam': 
                q=np.clip((YY-120)/260,0,1)[...,None]; k=k*(.75+.5*q)+np.array([10,40,60])*q
            sp=np.clip(d,0,1)**30; k=k+sp[...,None]*(150 if tur=='cam' else 95)
            if yuk>=14: k=bilesik(k,ramp(me,.78+.2*nx-.25*ny),np.clip(1.6-dd/2.0,0,1)*(dd>0))   # telli mine kenarı
            else: k*=(1-.35*np.exp(-dd/1.6))[...,None]
        renk=bilesik(renk,k,m)
    # --- cam parlaması: mine alanının üst yayı
    par=np.clip(1-np.hypot((XX-256)/210,(YY-40)/190),0,1)*0
    yay=(gf(((np.hypot(XX-256,(YY-60)*1.05)<196)).astype(np.float32),1.2*O))*E2
    renk+= (yay*np.clip(1-(YY-60)/190,0,1)*30)[...,None]
    A=np.clip(M,0,1)
    out=np.dstack([np.clip(renk,0,255),A*255]).astype(np.float32)
    # ön çarpımlı küçültme
    out[...,:3]*=A[...,None]; im=np.stack([np.asarray(Image.fromarray(out[...,c]).resize((512,512),Image.LANCZOS)) for c in range(4)],-1)
    al_=np.clip(im[...,3:]/255,1e-4,1); im[...,:3]=np.clip(im[...,:3]/al_,0,255); im[...,3]=np.clip(im[...,3],0,255)
    os.makedirs('c',exist_ok=True); Image.fromarray(im.round().astype(np.uint8),'RGBA').save(f'c/{ad}.png'); return ad
if __name__=='__main__':
    ad=sys.argv[1:] or list(T.R)
    is_=[]
    for a in {T.R[x]['aile'] for x in ad}:
        is_+=[(a+'-dis',T.SEKIL[a](1)),(a+'-ic',T.SEKIL[a](.86)),(a+'-ic2',T.SEKIL[a](.82))]
    for x in ad: is_+=[(f'{x}-{i}',k[0]) for i,k in enumerate(T.R[x]['kat'])]
    json.dump(is_,open('m/is.json','w'))
    print(subprocess.run(['node','maske.mjs'],env=os.environ,capture_output=True,text=True))
    with Pool(4) as p: print(p.map(ciz,ad))
    n=4; g=512; S=Image.new('RGB',(n*g+100,((len(ad)+n-1)//n)*g+100),(18,24,38))
    for i,x in enumerate(ad): im=Image.open(f'c/{x}.png'); S.paste(im,(50+i%n*g,50+i//n*g),im)
    S.save('deneme.png')
