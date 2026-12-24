"""Prototip panosu: Eski | 1 | 2; üstte Ölçüler ekranı, altta ince ve kilolu hâl önden ve yandan"""
import sys
from PIL import Image,ImageDraw,ImageFont
D='/tmp/pc/docs/tasarim/onay/1202-eski-kalan/sekme-olcum-'; C='/tmp/yeni/cik/'
F=lambda s,b=1: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),s)
def pano(c,ad,out):
    W=618; G=36; w=W*3+G*4; sh=1373; y0=96; h=y0+sh-120+40+560+70; o=Image.new('RGB',(w,h),(245,247,252)); d=ImageDraw.Draw(o)
    for i,(b,s,ks) in enumerate((('Eski hâli','eski',None),(f'{ad} 1','bir','1'),(f'{ad} 2','iki','2'))):
        x=G+i*(W+G); d.text((x+W/2,50),b,font=F(44),fill=(150,60,50) if i==0 else (20,60,160),anchor='mm')
        im=Image.open(D+f'{s}-gun{"-k" if c=="k" else ""}.jpg').convert('RGB').crop((0,0,W,sh-120)); m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,W-1,im.height-1),34,fill=255); o.paste(im,(x,y0),m)
        y=y0+sh-120+24; d.rounded_rectangle((x,y,x+W,y+600),34,fill=(214,224,248))
        for j,(a,t) in enumerate((('i','İnce'),('u','Kilolu'))):
            for k,q in enumerate(('00','03')):
                p=C+(f'eski-{c}{a}-{q}.png' if ks is None else f'{c}{ks}{a}/{q}.png'); f=Image.open(p).convert('RGBA'); hh=500; ww=f.width*hh//f.height; f=f.resize((ww,hh),Image.LANCZOS)
                cx=x+W*(j*2+k+.5)/4+(8 if k==0 else -8); o.paste(f,(int(cx-ww/2),y+18),f)
            d.text((x+W*(j*.5+.25),y+562),t,font=F(28),fill=(40,50,80),anchor='mm')
    o.save(out,quality=88); print(o.size)
pano('k','Kadın','/mnt/project-files/kiloa-beden/17-kadin-beden-prototipleri.jpg'); pano('e','Erkek','/mnt/project-files/kiloa-beden/18-erkek-beden-prototipleri.jpg')
