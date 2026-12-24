# Poster zemini: yazısız, yolsuz; hikâye boyunun iki katı. Gönderi ve 50 x 70 baskı aynı resimden kesilir.
from poster import *
c,yr,s=kabartma_zemin(800,1000,(1.45,1.0),(.16,.45),(.052,.053,.060),(1,.93,.84),(.0095,.0105,.0145),.30)
P=Image.fromarray((np.clip(gren(ton(c,1.7),.0045),0,1)*255).astype('u1')); P.save('zemin.png')
for q in (70,80,86): P.save(f'zemin{q}.webp',quality=q,method=6)
