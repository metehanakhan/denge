import json,os,shutil,copy
from PIL import Image
W='/tmp/protodal/'; V=json.load(open(W+'img/manken/manken.json'))
def yaz(d,src):  # src: cins → (webp yolu, elips, kamera|None)
    os.makedirs(W+f'tools/proto/{d}',exist_ok=True); v=copy.deepcopy(V)
    for c,(p,e,k) in src.items():
        if k: v['kamera'][c]=k
        for q in v['varyantlar'][c]: q['elips']=e; shutil.copy(p,W+f"tools/proto/{d}/{q['id']}.webp")
    json.dump(v,open(W+f'tools/proto/{d}/manken.json','w'),ensure_ascii=False,separators=(',',':'))
yaz('0',{c:(W+f'img/manken/{c}09.webp',V['varyantlar'][c][9]['elips'],None) for c in 'ek'})
for d in '12':
    S={}
    for c in 'ek':
        K=[Image.open(f'/tmp/yeni/cik/{c}{d}o/{k:02d}.png').convert('RGBA') for k in range(12)]; s=Image.new('RGBA',(480*12,768))
        for i,x in enumerate(K): s.paste(x,(480*i,0))
        p=f'/tmp/yeni/cik/{c}{d}.webp'; s.save(p,'WEBP',quality=82,method=6); j=json.load(open(f'/tmp/yeni/cik/{c}{d}o.json')); S[c]=(p,j['elips'],j['kamera'])
    yaz(d,S)
