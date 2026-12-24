import sys; sys.argv=['x']
from PIL import Image,ImageDraw,ImageFont
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
K='/mnt/project-files/kiloa-beden/'; Y='/tmp/yeni/'
def kare(p,H): f=Image.open(p).convert('RGBA'); W=f.width*H//f.height; return f.resize((W,H),Image.LANCZOS)
def uclu(c,out,bas):
    w,h=1500,1130; o=Image.new('RGB',(w,h),(245,247,252)); d=ImageDraw.Draw(o); d.text((w/2,52),bas,font=F(42),fill=(20,60,160),anchor='mm')
    for i,(a,t) in enumerate((('i','İnce'),('o','Orta'),('u','Kilolu'))):
        x=24+i*492; d.rounded_rectangle((x,100,x+468,1100),34,fill=(214,224,248))
        for j,q in enumerate(('00','03')):
            f=kare(f'{Y}cik/{c}4{a}/{q}.png',800); f=f.crop((int(f.width*.14),0,int(f.width*.86),800)); o.paste(f,(int(x+(130 if j==0 else 358)-f.width/2),150),f)
        d.text((x+234,1040),t,font=F(38),fill=(40,50,80),anchor='mm')
    o.save(out,quality=91); return o
def ekran(out):
    W=618; G=36; hs=1253; w=W*2+G*3; h=(hs+90)+G; D='/docs/tasarim/onay/1202-eski-kalan/sekme-olcum-yeni-gun'; o=Image.new('RGB',(w,h),(245,247,252)); d=ImageDraw.Draw(o)
    for i,(t,e) in enumerate((('Kadın','-k'),('Erkek',''))):
        x=G+i*(W+G); d.text((x+W/2,46),t,font=F(42),fill=(20,60,160),anchor='mm'); im=Image.open('/tmp/pc'+D+e+'.jpg').convert('RGB').crop((0,0,W,hs)); m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,W-1,hs-1),34,fill=255); o.paste(im,(x,88),m)
    o.save(out,quality=91); return o
def bacak(out):
    w,h=1300,1010; o=Image.new('RGB',(w,h),(245,247,252)); d=ImageDraw.Draw(o)
    for i,(t,L) in enumerate((('Önceki',('v3/e3o','v3/e3u')),('Yeni',('cik/e4o','cik/e4u')))):
        x=20+i*640; d.text((x+310,46),t,font=F(40),fill=(120,90,80) if i==0 else (20,60,160),anchor='mm'); d.rounded_rectangle((x,90,x+620,990),34,fill=(214,224,248))
        for j,p in enumerate(L):
            f=kare(f'{Y}{p}/00.png',780); f=f.crop((int(f.width*.14),0,int(f.width*.86),780)); o.paste(f,(int(x+(160 if j==0 else 460)-f.width/2),120),f); d.text((x+(160 if j==0 else 460),940),('Orta','Kilolu')[j],font=F(32),fill=(40,50,80),anchor='mm')
    o.save(out,quality=91); return o
if __name__=='__main__':
    A=[uclu('k',K+'22-kadin-ince-orta-kilolu.jpg','Kadın'),uclu('e',K+'23-erkek-ince-orta-kilolu.jpg','Erkek'),bacak(K+'24-erkek-bacak-once-sonra.jpg'),ekran(K+'25-olculer-ekraninda.jpg')]
    H=700; I=[a.resize((a.width*H//a.height,H)) for a in A]; o=Image.new('RGB',(max(I[0].width+I[1].width,I[2].width+I[3].width),1400)); o.paste(I[0],(0,0)); o.paste(I[1],(I[0].width,0)); o.paste(I[2],(0,700)); o.paste(I[3],(I[2].width,700)); o.save('/tmp/y.png')
