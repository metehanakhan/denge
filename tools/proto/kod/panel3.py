"""Prototip panosu: Eski | 1 | 2; üstte Ölçüler ekranı, altta ince ve kilolu hâl önden ve yandan"""
import sys
from PIL import Image,ImageDraw,ImageFont
D='/tmp/pc/docs/tasarim/onay/1202-eski-kalan/sekme-olcum-'; C='/tmp/yeni/cik/'
F=lambda s,b=1: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),s)
def pano(c,ad,out):
    W=618; G=44; w=W*2+G*3; sh=1373; y0=104; ys=y0+sh-120+26; h=ys+560+50; o=Image.new('RGB',(w,h),(245,247,252)); d=ImageDraw.Draw(o)
    for i,(b,kok,ek) in enumerate((('Önceki 1','/tmp/yeni/v1/pc/docs/tasarim/onay/1202-eski-kalan/sekme-olcum-bir','v1/'),(f'Yeni {ad}',D+'yeni','cik/'))):
        x=G+i*(W+G); d.text((x+W/2,54),b,font=F(46),fill=(120,90,80) if i==0 else (20,60,160),anchor='mm')
        im=Image.open(kok+f'-gun{"-k" if c=="k" else ""}.jpg').convert('RGB').crop((0,0,W,sh-120)); m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,W-1,im.height-1),34,fill=255); o.paste(im,(x,y0),m)
        d.rounded_rectangle((x,ys,x+W,ys+560),34,fill=(214,224,248))
        for j,(a,t) in enumerate((('i','İnce'),('o','Orta'),('u','Kilolu'))):
            for k,q in enumerate(('00','03')):
                f=Image.open(f'/tmp/yeni/{ek}{c}{"1" if i==0 else "3"}{a}/{q}.png').convert('RGBA'); hh=430; ww=f.width*hh//f.height; f=f.resize((ww,hh),Image.LANCZOS)
                cx=x+W*(j*2+k+.5)/6+(3 if k==0 else -5); o.paste(f,(int(cx-ww/2),ys+44),f)
            d.text((x+W*(j+.5)/3,ys+514),t,font=F(28),fill=(40,50,80),anchor='mm')
    o.save(out,quality=90); print(o.size)
K='/mnt/project-files/kiloa-beden/'
pano('k','kadın',K+'19-kadin-yeni-beden.jpg'); pano('e','erkek',K+'20-erkek-yeni-beden.jpg')
