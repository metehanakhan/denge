import sys
p=sys.argv[1]
s=open(p,encoding='utf-8',newline='').read()
eol='\r\n' if '\r\n' in s else '\n'
L=s.split(eol);out=[];i=0
while i<len(L):
    if L[i].startswith('<<<<<<< '):
        j=i+1;o=[]
        while not L[j].startswith('======='): o.append(L[j]); j+=1
        j+=1;t=[]
        while not L[j].startswith('>>>>>>> '): t.append(L[j]); j+=1
        out+=t+([''] if t and t[-1]!='' else [])+o; i=j+1
    else: out.append(L[i]); i+=1
open(p,'w',encoding='utf-8',newline='').write(eol.join(out))
