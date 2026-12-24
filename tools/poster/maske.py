import json,re
from PIL import Image,ImageDraw
V=json.load(open('veri.json')); W,H=2160,1240; K=2020/V['w']; ox=(W-2020)/2; oy=(H-V['h']*K)/2; S=2
def poli(d):
    pol=[];cur=None;x=y=0
    for m in re.finditer(r'([MmLlHhVvZz])([^A-Za-z]*)',d):
        c,n=m[1],[float(q) for q in re.findall(r'-?\d*\.?\d+',m[2])]
        if c in 'Zz':
            if cur: x,y=cur[0]
            continue
        i=0
        while i<len(n):
            if c in 'Hh': x=n[i] if c=='H' else x+n[i]; i+=1
            elif c in 'Vv': y=n[i] if c=='V' else y+n[i]; i+=1
            else:
                if c.islower(): x+=n[i];y+=n[i+1]
                else: x,y=n[i],n[i+1]
                i+=2
                if c in 'Mm':
                    if cur: pol.append(cur)
                    cur=[]; c='l' if c=='m' else 'L'
            cur.append((x,y))
    if cur: pol.append(cur)
    return pol
T=lambda q:((ox+q[0]*K)*S,(oy+q[1]*K)*S)
idm=Image.new('L',(W*S,H*S)); D=ImageDraw.Draw(idm); P={}
for i in V['il']:
    P[i['p']]=poli(i['d'])
    for p in P[i['p']]:
        if len(p)>2: D.polygon([T(q) for q in p],fill=i['p'])
# iller arası boşlukları kapat: çizgiyle birleştir
for i in V['il']:
    for p in P[i['p']]:
        if len(p)>2: D.line([T(q) for q in p+p[:1]],fill=i['p'],width=2)
from PIL import ImageFilter,ImageChops
ikili=idm.point(lambda v:255 if v else 0); kap=ikili.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.MinFilter(13)); dol=idm
for _ in range(4): dol=Image.composite(idm if _==0 else dol,dol.filter(ImageFilter.MaxFilter(5)),(idm if _==0 else dol).point(lambda v:255 if v else 0))
idm=Image.composite(dol,Image.new('L',idm.size),kap); kap.resize((W,H),Image.LANCZOS).save('kap.png'); idm=idm.resize((W,H),Image.NEAREST); open('id.raw','wb').write(idm.tobytes()); idm.point(lambda v:v*3).save('id.png'); print(K,ox,oy)
