import sys
from PIL import Image
out,h,n,*P=sys.argv[1:];h=int(h);n=int(n);I=[]
for p in P:
    i=Image.open(p).convert('RGBA'); w=i.width*h//i.height; i=i.resize((w,h),Image.LANCZOS); a=int(w*.14); I.append(i.crop((a,0,w-a,h)))
W=I[0].width; r=(len(I)+n-1)//n; o=Image.new('RGB',(W*n,h*r),(232,238,248))
for k,i in enumerate(I): o.paste(i,(k%n*W,k//n*h),i)
o.save(out)
