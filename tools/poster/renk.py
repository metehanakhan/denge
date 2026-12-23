import numpy as np
from PIL import Image
W,H=2160,1240
def yukle(f): o=np.fromfile(f,'<f4').reshape(H,W,3); return o[...,0:1],o[...,1:2],o[...,2:3]
id=np.fromfile('id.raw','u1').reshape(H,W); m=(np.asarray(Image.open('kap.png')).astype('f4')/255)[...,None]
X=np.linspace(0,1,W)[None,:,None]; Y=np.linspace(0,1,H)[:,None,None]
def ton(c,k): c=np.clip(c*k,0,None); c=c*(1+c/9)/(1+c); return np.clip(c,0,1)**(1/2.2)
def koyu():
    isik,sp,ao=yukle('k0.raw'); supur=1.25-.75*np.clip(X*.8+Y*.35,0,1.1)
    metal=np.array([.34,.205,.095]); F=np.array([1,.74,.42]); duvar=np.array([.016,.018,.026])
    ic=metal*(isik*2.1*supur*np.array([1.05,.97,.86])+.1*ao*np.array([.5,.7,1.15]))+F*sp*.5*ao*supur
    dis=duvar*(isik*2.4*supur+.55*ao*np.array([.8,.9,1.1]))
    return m*ic+(1-m)*dis
if __name__=='__main__':
    c=koyu(); np.save('k0.npy',c.astype('f4')); Image.fromarray((ton(c,1.5)*255).astype('u1')).resize((1440,827),Image.LANCZOS).save('k0.jpg',quality=92)
