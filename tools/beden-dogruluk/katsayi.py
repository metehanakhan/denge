import rdata, numpy as np, json, warnings; warnings.simplefilter('ignore')
d=rdata.read_rda('/home/claude/veri/faraway/data/fat.rda')['fat']
kg=d.weight.values*.45359237; cm=d.height.values*2.54; yas=d.age.values.astype(float)
ok=(cm>120)&(kg<150); d=d[ok]; kg,cm,yas=kg[ok],cm[ok],yas[ok]; bki=kg/(cm/100)**2
E={'gogus':(98.193,.6025,-.2687,.1111),'karin':(92.756,.7587,-.3961,.1985),'kalca':(83.167,.5436,-.1496,-.0474),'boyun':(39.359,.1574,-.0793,.0289)}
S={'gogus':'chest','karin':'abdom','kalca':'hip','boyun':'neck'}
n=len(d); rng=np.random.default_rng(1); one=np.ones(n)
# kilo^(..): log modeli  ölçü = exp(a + b ln kg + c ln boy + d yaş)
def kf(X,y,log=False,tek=20):
    p=np.zeros(n)
    for _ in range(tek):
        ix=rng.permutation(n)
        for f in np.array_split(ix,5):
            tr=np.setdiff1d(ix,f); b,*_=np.linalg.lstsq(X[tr],np.log(y[tr]) if log else y[tr],rcond=None); q=X[f]@b; p[f]+=np.exp(q) if log else q
    return p/tek
r=lambda f:f'{f.mean():+.2f} MAE{abs(f).mean():.2f} SD{f.std():.2f} 30+:{f[bki>=30].mean():+.1f}'
B=22.61306+2.520738*bki+.1583812*yas
cikti={}
for m,(a,b,c,e) in E.items():
    y=d[S[m]].values; t=a+b*kg+c*cm+e*yas; print('==',m); print(' eski      ',r(t-y))
    print(' eski+sabit',r(t-(t-y).mean()-y))
    p=kf(np.c_[one,t,bki],y); print(' kalibre   ',r(p-y))
    p1=kf(np.c_[one,kg,cm,yas],y); print(' sivil dgr ',r(p1-y))
    p2=kf(np.c_[one,np.log(kg),np.log(cm),yas],y,True); print(' sivil log ',r(p2-y), np.linalg.lstsq(np.c_[one,np.log(kg),np.log(cm),yas],np.log(y),rcond=None)[0].round(4))
    # ANSUR ile sivil ortası: eğim ANSUR, sabit sivil + yarı eğim
    p3=(p1+t-(t-y).mean())/2; print(' harman    ',r(p3-y)); print('  katsayı', np.linalg.lstsq(np.c_[one,kg,cm,yas],y,rcond=None)[0].round(4))
    if m=='karin': print(' NHANES    ',r(B-y)); q=kf(np.c_[one,B,cm],y); print(' NHANES+boy',r(q-y), np.linalg.lstsq(np.c_[one,B,cm],y,rcond=None)[0].round(3))
    cikti[m]={'gercek':y.tolist(),'eski':t.tolist(),'sivil':p1.tolist(),'log':p2.tolist()}
cikti.update(kg=kg.tolist(),boy=cm.tolist(),yas=yas.tolist()); json.dump(cikti,open('/home/claude/veri/fat.json','w'))
Rz={}
for m in S: Rz[m]=np.array(cikti[m]['sivil'])-d[S[m]].values
b,*_=np.linalg.lstsq(np.c_[one,B,cm],d.abdom.values,rcond=None); Rz['karin']=kf(np.c_[one,B,cm],d.abdom.values)-d.abdom.values
k=list(Rz); C=np.corrcoef([Rz[x] for x in k]); print(k); print(C.round(2)); print({x:Rz[x].std().round(2) for x in k})
# göğüs | karın ölçülü
g,kr=Rz['gogus'],Rz['karin']; be=(g*kr).mean()/(kr*kr).mean(); print('gogus, karın ölçülünce', r(g-be*kr)); be2=(kr*g).mean()/(g*g).mean(); print('karin, göğüs ölçülünce',r(kr-be2*g))
h=Rz['kalca']; print('kalca|karin', r(h-(h*kr).mean()/(kr*kr).mean()*kr))
cikti['karin']['yeni']=(Rz['karin']+d.abdom.values).tolist(); json.dump(cikti,open('/home/claude/veri/fat.json','w'))
