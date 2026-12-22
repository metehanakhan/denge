# Her rozet: aile, metal, mine rengi, katmanlar [(svg, yükseklik, pah, malzeme)]
from math import cos,sin,pi
def P(cx,cy,r,a): return cx+r*cos(a),cy+r*sin(a)
def yol(ps): return 'M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in ps)+'Z'
def tarak(r,n=24,d=.045,cx=256,cy=256):
    ps=[]
    for i in range(720):
        a=i/720*2*pi; ps.append(P(cx,cy,r*(1+d*abs(cos(n*a/2))-d/2),a))
    return f'<path d="{yol(ps)}"/>'
def cokgen(r,n,don=0,yum=30):
    ps=[P(256,256,r-yum*.5,don+2*pi*i/n) for i in range(n)]
    return f'<path d="{yol(ps)}" stroke="#fff" stroke-width="{yum}" stroke-linejoin="round"/>'
def kalkan(k):
    # k: içe çekme oranı
    f=lambda x,y:(256+(x-256)*k,262+(y-262)*k)
    p=lambda *a:' '.join('%.1f %.1f'%f(*q) for q in a)
    return f'<path stroke="#fff" stroke-width="{10*k:.1f}" stroke-linejoin="round" d="M{p((256,40))} C{p((300,72),(362,86),(424,84))} C{p((430,96),(432,120),(432,190))} C{p((432,320),(372,412),(256,474))} C{p((140,412),(80,320),(80,190))} C{p((80,120),(82,96),(88,84))} C{p((150,86),(212,72),(256,40))} Z"/>'
def damla(k):
    f=lambda x,y:(256+(x-256)*k,276+(y-276)*k)
    p=lambda *a:' '.join('%.1f %.1f'%f(*q) for q in a)
    return f'<circle cx="256" cy="256" r="{212*k}"/>'
SEKIL={
 'kayit':lambda k:tarak(214*k,24,.05) if k>.95 else f'<circle cx="256" cy="256" r="{214*k:.1f}"/>',
 'kilo':kalkan,
 'beden':lambda k:cokgen(228*k,8,pi/8,60*k),
 'hareket':lambda k:cokgen(232*k,6,pi/2,54*k),
 'beslenme':lambda k:'<path d="%s"/>'%yol([P(256,256,214*k*(1+.045*cos(8*a)),a) for a in [i/720*2*pi for i in range(720)]]),
}
MINE={'kayit':((38,74,150),(10,22,62)),'kilo':((30,150,98),(4,58,42)),'beden':((140,72,176),(54,18,84)),'hareket':((240,104,44),(150,30,14)),'beslenme':((24,164,176),(4,70,92))}
def yazi(t,x,y,b,f='Unbounded',w=600,ls=0,ek=''): return f'<text x="{x}" y="{y}" font-family="{f}" font-weight="{w}" font-size="{b}" text-anchor="middle" letter-spacing="{ls}" {ek}>{t}</text>'
def don(s,a,cx=256,cy=256): return f'<g transform="rotate({a} {cx} {cy})">{s}</g>'
def tas(s,x,y,o=1): return f'<g transform="translate({x} {y}) scale({o})">{s}</g>'
def defne(cx,cy,r,bas,son,n,boy,yon=1,en=.36):
    s=''
    for i in range(n):
        t=i/(n-1); a=(bas+(son-bas)*t)*pi/180; b=boy*(1-.28*abs(t-.35))
        x,y=P(cx,cy,r,a); yd=a*180/pi+90*yon
        for c in (-34,34):
            s+=f'<g transform="translate({x:.1f} {y:.1f}) rotate({yd+c:.1f})"><path d="M0 0C{b*.25:.1f} {-b*en:.1f} {b*.75:.1f} {-b*en*.8:.1f} {b:.1f} 0C{b*.75:.1f} {b*en*.8:.1f} {b*.25:.1f} {b*en:.1f} 0 0Z"/></g>'
    x0,y0=P(cx,cy,r,bas*pi/180); x1,y1=P(cx,cy,r,son*pi/180)
    return s+f'<path d="M{x0:.1f} {y0:.1f}A{r} {r} 0 0 {1 if yon>0 else 0} {x1:.1f} {y1:.1f}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
def ciftdefne(cx,cy,r,boy=40,n=8,ac=100,bit=-60): return defne(cx,cy,r,ac-0,180+(-bit)+0 if 0 else 180-bit*-1+0,n,boy,1)
def celenk(cx,cy,r,boy=38,n=8,ust=52):
    # alttan iki yana yükselen iki dal
    return defne(cx,cy,r,98,270-ust,n,boy,1)+defne(cx,cy,r,82,-90+ust,n,boy,-1)
def yildiz(cx,cy,r,ic=.44): return f'<path d="{yol([P(cx,cy,r if i%2==0 else r*ic,-pi/2+i*pi/5) for i in range(10)])}" stroke="#fff" stroke-width="{r*.12:.1f}" stroke-linejoin="round"/>'
ALEV='<path d="M8 -112C20 -70 84 -42 84 34C84 86 46 118 0 118C-46 118 -84 86 -84 34C-84 -2 -66 -28 -50 -48C-46 -26 -36 -14 -22 -8C-30 -46 -18 -88 8 -112Z"/>'
ALEVIC='<path d="M2 6C10 28 40 40 40 74C40 98 22 112 0 112C-22 112 -40 98 -40 74C-40 50 -14 38 2 6Z"/>'
GUNES=''.join(don('<path d="M250 112L262 112L269 150L243 150Z" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>',a) for a in range(0,360,30))
TIK='<path d="M-52 2L-14 40L56 -36" fill="none" stroke="#fff" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/>'
DAMLA='<path d="M0 -118C34 -62 86 -8 86 46C86 92 48 126 0 126C-48 126 -86 92 -86 46C-86 -8 -34 -62 0 -118Z"/>'
DAMBIL_KOL='<rect x="-74" y="-12" width="148" height="24" rx="11"/>'
DAMBIL_UC='<rect x="-141" y="-12" width="282" height="24" rx="9"/>'
DAMBIL_K='<rect x="-128" y="-41" width="30" height="82" rx="11"/><rect x="98" y="-41" width="30" height="82" rx="11"/>'
DAMBIL_B='<rect x="-101" y="-66" width="40" height="132" rx="14"/><rect x="61" y="-66" width="40" height="132" rx="14"/>'
KAVRA=''.join(f'<path d="M{x} -9L{x+6} 9" stroke="#fff" stroke-width="3.2"/>' for x in range(-46,44,9))
def dambil(x,y,o,a,m):
    d=lambda s: don(tas(s,x,y,o),a,x,y)
    return [(d(DAMBIL_UC),18,8,m),(d(DAMBIL_KOL),18,10,m),(d(KAVRA),5,2,('mine',(74,82,98))),(d(DAMBIL_K),22,11,m),(d(DAMBIL_B),26,14,m)]
AYAKKABI='<path d="M-118 -44C-104 -34 -84 -36 -70 -56C-62 -66 -50 -66 -42 -58L14 -10C34 6 64 10 92 14C118 18 128 34 126 52L-122 52C-128 20 -128 -14 -118 -44Z" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>'
TABAN='<path d="M-124 62H128C130 82 116 90 98 90H-104C-120 90 -126 78 -124 62Z"/>'
BAGCIK='<path d="M-30 -30L-52 -4M-4 -8L-26 18M22 10L2 34" stroke="#fff" stroke-width="13" stroke-linecap="round" fill="none"/>'
def metre(cx,cy,r0,r1,a0,a1,n,uz=5):
    s=''
    for i in range(n+1):
        a=(a0+(a1-a0)*i/n)*pi/180; ic=r1-(r1-r0)*(.62 if i%uz==0 else .36)
        x,y=P(cx,cy,r1,a); u,v=P(cx,cy,ic,a); s+=f'<path d="M{x:.1f} {y:.1f}L{u:.1f} {v:.1f}" stroke="#fff" stroke-width="{7 if i%uz==0 else 4.6}"/>'
    return s
def halka(cx,cy,r0,r1): return f'<path fill-rule="evenodd" d="M{cx-r1} {cy}a{r1} {r1} 0 1 0 {2*r1} 0a{r1} {r1} 0 1 0 {-2*r1} 0ZM{cx-r0} {cy}a{r0} {r0} 0 1 0 {2*r0} 0a{r0} {r0} 0 1 0 {-2*r0} 0Z"/>'
def bant(y,h,g,uc=34): # alttaki yazı şeridi
    x0,x1=256-g/2,256+g/2
    return f'<path d="M{x0} {y}H{x1}L{x1-16} {y+h/2}L{x1} {y+h}H{x0}L{x0+16} {y+h/2}Z" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>'
def kilo(sayi,metal,yil=1):
    b=158 if len(sayi)==1 else 118
    k=[(celenk(256,262,128,40,8,44),16,9,metal),(yazi(sayi,254,306 if len(sayi)==1 else 298,b,ls=-4),24,9,metal),(yazi('KG',258,354,36,ls=5),16,5,metal)]
    n=yil
    k.append((''.join(yildiz(256+(i-(n-1)/2)*(44 if n<4 else 33),(134 if n<4 else 130)+abs(i-(n-1)/2)**1.6*5,(17 if n<4 else 14) if n>1 else 20) for i in range(n)),16,8,metal))
    return k
R={}
R['ilk-tam-gun']=dict(aile='kayit',metal='altin',kat=[(GUNES,16,8,'altin'),('<circle cx="256" cy="256" r="88"/>',26,20,'altin'),(tas(TIK,256,254),14,7,('mine',(24,52,120)),)])
R['seri-7']=dict(aile='kayit',metal='altin',kat=[(''.join(f'<circle cx="{P(256,256,150,(-90+(i-3)*30)*pi/180)[0]:.1f}" cy="{P(256,256,150,(-90+(i-3)*30)*pi/180)[1]:.1f}" r="11"/>' for i in range(7)),14,9,'altin'),(tas(ALEV,256,276,.98),20,20,('mine',(236,92,34))),(yazi('7',256,366,120),24,9,'altin')])
R['kg-5']=dict(aile='kilo',metal='gumus',kat=kilo('5','gumus',1))
R['kg-10']=dict(aile='kilo',metal='altin',kat=kilo('10','altin',2))
R['hedef-tamam']=dict(aile='kilo',metal='altin',kat=[
  ('<path d="M112 344L196 214L236 270L282 186L400 344C352 388 306 414 256 436C206 414 160 388 112 344Z" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>',16,16,('mine',(16,96,74))),
  ('<path d="M282 186L322 240L298 232L284 250L264 228L254 238Z" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>',14,7,'gumus'),
  ('<rect x="277" y="92" width="10" height="98" rx="5"/>',22,5,'altin'),
  ('<path d="M288 96C312 84 332 112 364 98V146C332 160 312 132 288 146Z"/>',24,9,('mine',(214,52,48))),
  (yildiz(176,150,24),16,9,'altin'),(yildiz(136,208,15),14,7,'altin'),
  (bant(338,54,206),26,10,'altin'),(yazi('HEDEF',257,375,27,ls=2),12,3,('mine',(12,66,48)))])
R['bel-5']=dict(aile='beden',metal='gul',kat=[(halka(256,232,98,142),20,9,'gul'),(metre(256,232,98,142,0,357.5,36,4),8,2,('mine',(70,24,104))),('<rect x="181" y="222" width="36" height="16" rx="5"/>'+yazi('5',276,268,104),24,8,'gul'),
  (bant(366,50,150),22,9,'gul'),(yazi('CM',256,402,30,ls=4),10,3,('mine',(70,24,104)))])
R['antrenman-1']=dict(aile='hareket',metal='celik',kat=dambil(256,258,1.06,-24,'celik')+[(yildiz(160,150,19),14,8,'celik'),(yildiz(352,366,19),14,8,'celik')])
R['antrenman-12']=dict(aile='hareket',metal='altin',kat=dambil(256,186,.80,0,'gumus')+[(yazi('12',256,346,108,ls=-3),24,9,'altin'),(''.join(yildiz(256+(i-1)*42,382+(6 if i==1 else 0),15) for i in range(3)),14,8,'altin')])
R['adim-hedef-7']=dict(aile='hareket',metal='celik',kat=[(tas(AYAKKABI,256,184,.86),22,14,'gumus'),(tas(TABAN,256,184,.86),22,9,'celik'),(tas(BAGCIK,256,184,.86),10,5,('mine',(190,52,22))),
  (yazi('7',256,352,104),24,9,'celik'),(''.join(f'<circle cx="{256+(i-3)*22}" cy="{382}" r="7"/>' for i in range(7)),12,6,'celik')])
def takvim(x,y,o): return ('<path d="M-78 -70H78Q92 -70 92 -56V78Q92 92 78 92H-78Q-92 92 -92 78V-56Q-92 -70 -78 -70Z"/>','<path d="M-92 -26V-56Q-92 -70 -78 -70H78Q92 -70 92 -56V-26Z"/>','<rect x="-52" y="-94" width="18" height="44" rx="9"/><rect x="34" y="-94" width="18" height="44" rx="9"/>')
def tk(x,y,o,sayi,b,renk,m):
    a,bb,c=takvim(0,0,1); q=lambda s:tas(s,x,y,o)
    return [(q(a),24,12,m),(q(bb),14,6,('mine',renk)),(q(c),18,8,m),(yazi(sayi,x-1,y+72*o,b,ls=-3),12,4,('mine',(20,44,108)))]
R['gun-30']=dict(aile='kayit',metal='gumus',kat=tk(256,262,1.30,'30',92,(206,58,48),'gumus'))
R['gun-100']=dict(aile='kayit',metal='altin',kat=[(celenk(256,258,150,44,9,38),16,9,'altin'),(yazi('100',254,280,86,ls=-3),24,8,'altin'),(yazi('GÜN',258,326,30,ls=5),14,4,'altin'),(yildiz(256,166,26),16,9,'altin')])
R['seri-30']=dict(aile='kayit',metal='altin',kat=[(celenk(256,258,152,40,9,38),14,8,'altin'),(tas(ALEV,256,250,1.02),20,20,('mine',(236,92,34))),(yazi('30',254,336,84,ls=-3),24,8,'altin')])
R['ilk-kg']=dict(aile='kilo',metal='bronz',kat=[('<path d="M150 190H362Q380 190 380 208V356Q380 372 366 380Q312 412 256 440Q200 412 146 380Q132 372 132 356V208Q132 190 150 190Z" opacity="0"/><rect x="146" y="176" width="220" height="190" rx="34"/>',24,16,'gumus'),
  ('<path d="M196 236A66 58 0 0 1 316 236L300 262H212Z" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>',10,6,('mine',(12,84,60))),('<path d="M256 254L276 216" stroke="#fff" stroke-width="8" stroke-linecap="round"/>',10,4,'altin'),
  (yazi('1 KG',256,334,50,ls=0),12,5,('mine',(12,84,60))),(yildiz(256,130,24),16,9,'bronz')])
R['kg-15']=dict(aile='kilo',metal='altin',kat=kilo('15','altin',3))
R['kg-20']=dict(aile='kilo',metal='altin',kat=kilo('20','altin',4))
R['kg-25']=dict(aile='kilo',metal='altin',kat=kilo('25','altin',5))
KALP='<path d="M0 98C-34 70 -104 24 -104 -34C-104 -72 -76 -96 -46 -96C-24 -96 -8 -84 0 -68C8 -84 24 -96 46 -96C76 -96 104 -72 104 -34C104 24 34 70 0 98Z"/>'
NABIZ='<path d="M-88 6H-44L-26 -34L2 44L24 -10L34 6H88" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>'
R['yuzde-5']=dict(aile='kilo',metal='gumus',kat=[(tas(KALP,256,214,1.02),24,22,('mine',(214,48,58))),(tas(NABIZ,256,208,1.0),16,6,'gumus'),(yazi('%5',254,386,70,ls=-2),24,7,'gumus')])
R['yuzde-10']=dict(aile='kilo',metal='altin',kat=[(tas(KALP,256,214,1.02),24,22,('mine',(214,48,58))),(yildiz(256,206,50),22,16,'altin'),(yazi('%10',254,384,62,ls=-2),24,7,'altin')])
R['hedef-yari']=dict(aile='kilo',metal='gumus',kat=[
  ('<path d="M112 344L196 214L236 270L282 186L400 344C352 388 306 414 256 436C206 414 160 388 112 344Z" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>',16,16,('mine',(16,96,74))),
  ('<path d="M282 186L322 240L298 232L284 250L264 228L254 238Z" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>',14,7,'gumus'),
  ('<path d="M196 334C226 326 246 322 236 304C230 298 226 296 222 294" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 17"/>',12,5,'gumus'),
  ('<rect x="233" y="196" width="9" height="76" rx="4.5" opacity="0"/><rect x="218" y="214" width="9" height="80" rx="4.5"/>',20,5,'altin'),('<path d="M228 216L276 233L228 250Z" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>',22,8,('mine',(236,140,36))),
  (yildiz(172,142,20),16,9,'gumus'),(bant(338,54,206),26,10,'gumus'),(yazi('YARI YOL',257,374,21,ls=1),12,3,('mine',(12,66,48)))])
R['bel-10']=dict(aile='beden',metal='altin',kat=[(halka(256,232,98,142),20,9,'altin'),(metre(256,232,98,142,0,357.5,36,4),8,2,('mine',(70,24,104))),('<rect x="166" y="223" width="28" height="15" rx="5"/>'+yazi('10',272,264,82,ls=-4),24,8,'altin'),
  (bant(366,50,150),22,9,'altin'),(yazi('CM',256,402,30,ls=4),10,3,('mine',(70,24,104)))])
TISORT='<path d="M-52 -92C-34 -74 34 -74 52 -92L118 -58L96 0L66 -14V96H-66V-14L-96 0L-118 -58Z" stroke="#fff" stroke-width="12" stroke-linejoin="round"/>'
R['beden-1']=dict(aile='beden',metal='gul',kat=[('<path d="M256 156V140C256 122 280 122 280 104C280 88 260 84 250 96" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/>',16,6,'gul'),(tas(TISORT,256,244,1.14),24,16,'gul'),('<path d="M256 218V300M220 268L256 304L292 268" fill="none" stroke="#fff" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>',14,6,('mine',(92,34,132))),(''.join(yildiz(256+(i-1)*44,398-(0 if i==1 else 8),15) for i in range(3)),14,8,'gul')])
YUM='<ellipse cx="0" cy="0" rx="92" ry="118"/>'
R['protein-7']=dict(aile='beslenme',metal='altin',kat=[('<path d="M256 104C330 104 396 208 396 276C396 350 336 396 256 396C176 396 116 350 116 276C116 208 182 104 256 104Z"/>',24,24,'gumus'),('<circle cx="256" cy="286" r="80"/>',20,20,('mine',(248,170,30))),(yazi('7',256,326,108),22,8,'gumus')])
TENCERE='<path d="M-104 -30H104V52Q104 92 64 92H-64Q-104 92 -104 52Z" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>'
KAPAK='<path d="M-114 -46C-108 -84 -56 -104 0 -104C56 -104 108 -84 114 -46Z" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>'
R['tarif-5']=dict(aile='beslenme',metal='bronz',kat=[('<rect x="116" y="258" width="280" height="26" rx="13"/>',20,9,'bronz'),(tas(TENCERE,256,276,1.0),24,14,'bronz'),(tas(KAPAK,256,276,1.0),24,13,'bronz'),('<circle cx="256" cy="162" r="15"/>',20,10,'altin'),(yazi('5',256,354,92),22,8,'altin'),
  ('<path d="M206 142C192 126 220 116 206 98M306 142C292 126 320 116 306 98" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" transform="translate(0 6)"/>',12,5,'gumus')])
R['denge-hafta']=dict(aile='beslenme',metal='altin',kat=[('<circle cx="256" cy="256" r="136"/>',22,16,'gumus'),('<circle cx="256" cy="256" r="108"/>',6,6,('mine',(238,244,246))),
  ('<path d="M250 156A100 100 0 0 0 250 356Z" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>',14,10,('mine',(70,170,72))),('<path d="M264 156A100 100 0 0 1 362 249H264Z" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>',14,10,('mine',(222,84,58))),('<path d="M264 263H362A100 100 0 0 1 264 356Z" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>',14,10,('mine',(244,178,48))),
  (tas('<path d="M0 34C-30 20 -36 -10 -4 -38C26 -12 26 18 0 34ZM-2 -20V46" stroke="#fff" stroke-width="3"/>',202,250,1.0),14,8,'altin')])
R['adim-yuzbin']=dict(aile='hareket',metal='altin',kat=[(tas(AYAKKABI,256,196,1.02),22,16,'gumus'),(tas(TABAN,256,196,1.02),24,9,'altin'),(tas(BAGCIK,256,196,1.02),10,5,('mine',(190,52,22))),
  (yazi('100',256,358,68,ls=0),22,7,'altin'),(yazi('BİN',258,393,30,w=600,ls=4),12,4,'altin')])
R['su-7']=dict(aile='beslenme',metal='gumus',kat=[(tas(DAMLA,256,246,1.2),24,26,('cam',(70,190,240))),(yazi('7',256,344,118),24,9,'gumus'),
  ('<path d="M92 262C106 250 122 250 136 262M376 262C390 250 406 250 420 262M88 292C100 282 114 282 126 292M386 292C398 282 412 282 424 292" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>',12,5,'gumus')])
