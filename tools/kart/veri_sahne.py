"""Sayı, plan ve cihaz sahneleri: üstüne grafik ya da arayüz çizilen kartların fonu."""
from esya import *


def _telefon(duvar, masa, onde, **k):
    """Ekranı tam karşıdan görünen büyük telefon: gövdesi kartın altından taşar, eşyalar arkadaki masada durur.
    Ekranın üst köşeleri a, b; ekran içeriğini uygulama çizer."""
    onceki = set(bpy.data.objects); studyo(duvar, masa, arka=.42)
    for o in set(bpy.data.objects) - onceki:
        if o.name != 'duvar': o.location.y += .42 + .035
    boy = .30; en = boy * .485; gw = en * 352 / 236; gh = gw * 728 / 800; cz = .055; ust = cz + gh / 2 - gh * 58 / 320
    telefon((0, 0, ust - boy / 2), 0, 0, boy=boy); onde()
    w = en / 2 - .0035; isaret(a=(-w, -.0086, ust - .0035), b=(w, -.0086, ust - .0035)); kamera((0, 0, cz), gw * 85 / 36, 0, 2, 85, 1.6, isik_r=.42)

sahne('telefon')(lambda: _telefon('#2C6B66', 'ahsap', lambda: (saksi((-.135, .15, 0), .62), ince_belli((.118, .085, 0), olcek=1.0), kup_seker((.098, .05, 0), 20))))
sahne('telefon-mutfak')(lambda: _telefon('#C2694A', 'ahsap', lambda: (kase((.130, .10, 0), .050, .036, '#5B8FB9'), [elma((.112, .10, .026), r=.026), elma((.146, .11, .026), ('#7FA83A', '#C9B23A'), .024)], zeytinyagi((-.118, .10, 0)))))
sahne('telefon-saglik')(lambda: _telefon('#34507E', 'tas', lambda: (akilli_saat((.112, .06, .030), -24, 68, 1.1), bardak((-.112, .08, 0), 'su', .036))))

@sahne('barkod')
def _():
    studyo('#6E8F72', arka=.5); kutu((.095, .03, .085), (.13, .055, .17), mal('kt', hx('#E8A23C'), puruz=.6), .003); kutu((.095, .0015, .10), (.10, .001, .07), m_('#F6F0E2', .7), 0); kutu((.095, .0012, .040), (.078, .001, .050), m_('#FFFFFF', .7), 0); R = np.random.default_rng(3); x = .062
    while x < .127: w = R.choice([.0010, .0018, .0028]); kutu((x + w / 2, .0004, .042), (w, .0008, .038), m_('#15181F', .6), 0); x += w + R.choice([.0010, .0018])
    t = telefon((-.085, -.05, .085), 0, 22, boy=.165); isaret(k=(.095, 0, .042), t=(-.085, -.055, .085)); kamera((.01, 0, .085), .66, 0, 7, 58, 3.4)

@sahne('mikrofon')
def _():
    studyo('#5B4A7E', arka=.45); mikrofon((-.10, .0, 0), 1.0); fincan((.15, .05, 0), '#E8A23C'); saksi((-.26, .20, 0), .7); isaret(m=(-.10, -.03, .12)); kamera((.02, 0, .085), .62, 0, 8, 58, 3)

@sahne('saat-telefon')
def _():
    studyo('#34507E', 'tas', arka=.5); akilli_saat((-.115, 0, .040), 16, 66, 1.7); telefon((.105, .0, .098), 6, -8, boy=.185); isaret(saat=(-.115, -.03, .055), telefon=(.105, -.01, .11)); kamera((0, 0, .085), .58, 0, 9, 58, 3.6)

@sahne('akilli-saat')
def _():
    studyo('#26345C', 'tas', arka=.5); akilli_saat((0, 0, .118), 0, 90, 4.6, '#3D6B8E'); isaret(a=(-.0182 * 4.6, -.049, .118 + .0212 * 4.6), b=(.0182 * 4.6, -.049, .118 - .0212 * 4.6)); kamera((0, 0, .112), .66, 0, 3, 58, 4)

@sahne('kronometre')
def _():
    studyo('#C2694A', arka=.5); m = metal('#D9DCE2', .22); g = saat((0, 0, .125), .098, 0, 0, cerceve='#2F4A6B', kol=False); silindir((0, .014, .228), (0, .014, .252), .012, .012, m); kutu((0, .014, .258), (.040, .016, .016), m, .004); silindir((.076, .014, .204), (.088, .014, .217), .008, .008, m); mezura_rulo((.20, .06, 0), 0, .0001) if 0 else None; dambil((.19, .08, 0), 60, '#E0B565', .13, .026); isaret(m=(0, -.02, .125), k=(.095, -.02, .125)); kamera((0, 0, .115), .70, 0, 4, 58, 4)

@sahne('saat-21')
def _():
    studyo('#2B3A63', 'tas', '#9BA3B5', arka=.42, pencere=False, isi=1.3); saat((-.075, .355, .185), .105, 21, 0); tabak((.12, .06, 0), .075, '#F4EFE6'); tabak((.12, .06, .010), .075, '#F4EFE6'); tabak((.12, .06, .020), .075, '#F4EFE6'); bez(.12, .16, (-.10, .02, 0), 10, '#EFE7D8', serit='#5B8FB9'); isaret(m=(-.075, .34, .185)); kamera((.0, .05, .125), .80, 0, 6, 56, 3.6, gece=True); lamba((-.05, .10, .62), (-.06, .36, .16), 3.0, .10, (1, .78, .5))

@sahne('takvim')
def _():
    studyo('#C99436', arka=.45); takvim((0, .02, 0), 0, .25, .17, 7, 4, ()); kalem((-.10, -.085, 0), 14); fincan((.20, .06, 0), '#5B8FB9'); saksi((-.24, .18, 0), .7); isaret(t=(0, -.01, .1)); kamera((0, 0, .085), .70, 0, 7, 58, 3.4)

@sahne('notlar')
def _():
    studyo('#6E8F72', arka=.30, pencere=True); kutu((0, .285, .145), (.42, .014, .27), mal('mn', hx('#C99A66'), hx('#B07F4C'), 160, puruz=.95, kab=[('gurultu', 900, 1)]), .003); [kutu(a, b, ahsap('8A5A34', (1.2, 14, 14)), .003) for a, b in (((0, .28, .285), (.44, .022, .014)), ((0, .28, .005), (.44, .022, .014)), ((-.214, .28, .145), (.014, .022, .29)), ((.214, .28, .145), (.014, .022, .29)))]
    for k, (x, z, a, r) in enumerate(((-.128, .160, 5, '#F7DD72'), (.002, .135, -4, '#F2A48A'), (.132, .165, 4, '#A9D3B4'))): q = levha('nt', dis_dik(.112, .112, .002, 160), .0010, .0003, lambda x_, y_: .010 * max(0, -y_ / .056) ** 3, m=m_(r, .85), nr=24, yan=1, kenar_k=0); q.data.transform(Matrix.Rotation(pi / 2, 4, 'X')); q.location = (x, .277, z); q.rotation_euler.y = rad(a); kure(.0055, (x, .270, z + .045), (1, .8, 1), mal('rp', hx('#C93A2E'), puruz=.25, cila=.7), 24); isaret(**{'abc'[k]: (x, .270, z)})
    kamera((0, .1, .118), .74, 0, 3, 58, 4)

@sahne('hedef')
def _():
    studyo('#34507E', arka=.45); L = []
    for k, (r, c) in enumerate(((.100, '#F6F1E6'), (.082, '#D9503A'), (.062, '#F6F1E6'), (.042, '#D9503A'), (.020, '#F2C14E'))): L.append(donel('h', [(0, 0), (r, 0), (r, .010 + .0016 * k), (0, .0105 + .0016 * k)], m_(c, .6), 96))
    g = grup(L, (.0, .06, .115)); g.rotation_euler = (rad(82), 0, 0); [silindir((s * .05, .10, .10), (s * .085, .16, 0), .006, .006, ahsap('8A5A34')) for s in (-1, 1)]; o = [silindir((0, 0, 0), (0, 0, .15), .0028, .0028, ahsap('C9A06A'))] + [kutu((0, 0, 0), (.022, .0012, .034), m_('#E8A23C' if q else '#2F7F86', .6), .0003) for q in range(3)]
    for q in range(3): o[1 + q].location = (0, 0, .135); o[1 + q].rotation_euler.z = rad(60 * q)
    e = grup(o, (.004, .045, .118)); e.rotation_euler = (rad(74), 0, rad(-28)); saksi((-.23, .20, 0), .7); isaret(h=(0, .04, .115)); kamera((0, 0, .105), .66, 0, 6, 58, 3.6)

@sahne('pano')
def _():
    studyo('#7A3B4E', arka=.45); sunucu_pano((0, .03, .152), .235, .30, 90); kalem((.10, -.07, 0), 24); fincan((-.185, .02, 0), '#5B8FB9'); saksi((.235, .18, 0), .7); isaret(a=(-.235 * .45, .025, .152 + .30 * .425), b=(.235 * .45, .025, .152 - .30 * .475)); kamera((0, 0, .135), .74, 0, 1, 58, 4)

@sahne('doktor')
def _():
    studyo('#5E8CA8', 'tas', arka=.5); sunucu_pano((-.075, .04, .004), .19, .26, 0, 6, satir=5); stetoskop((.085, -.03, 0), -14); saksi((.25, .22, 0), .7); kalem((-.10, -.12, 0), 8, '#5B8FB9'); isaret(k=(-.07, .02, .02)); kamera((0, .015, .02), .72, 0, 38, 56, 5)

@sahne('tahlil')
def _():
    studyo('#7A5E9A', 'tas', arka=.45); kutu((.0, .0, .058), (.24, .05, .008), ahsap('E0B982', (1.2, 14, 14)), .003); kutu((.0, .0, .010), (.24, .05, .012), ahsap('E0B982', (1.2, 14, 14)), .003); [kutu((x, 0, .034), (.010, .05, .052), ahsap('E0B982', (14, 14, 1.2)), .002) for x in (-.115, .115)]
    for k, x in enumerate((-.078, -.026, .026, .078)): tup_kan((x, 0, .016), kapak=('#7A4FB0', '#E8A23C', '#D9503A', '#3D8A6E')[k], dolu=.5 + .06 * (k % 3))
    stetoskop((.0, .17, 0), 80, '#2F7F86') if 0 else None; saksi((-.23, .18, 0), .65); isaret(t=(0, -.03, .02)); kamera((0, 0, .066), .56, 0, 9, 58, 3)

@sahne('kilit')
def _():
    studyo('#2C6B66', arka=.45); telefon((-.075, .03, .092), 6, 12, boy=.180); kilit((.070, -.015, 0), -10, 1.25); defter((.20, .12, 0), -12); isaret(k=(.070, -.04, .05)); kamera((0, 0, .080), .62, 0, 8, 58, 3.4)

@sahne('filizler')
def _():
    studyo('#C98A5A', arka=.45); [filiz((x, .0, 0), b, n, c, o) for x, b, n, c, o in ((-.165, .035, 3, '#D98E6A', .62), (-.065, .075, 6, '#C2694A', .72), (.050, .12, 12, '#D98E6A', .82), (.180, .19, 22, '#C2694A', .95))]; isaret(a=(-.165, -.05, 0), b=(-.065, -.05, 0), c=(.050, -.06, 0), d=(.180, -.07, 0)); kamera((.005, 0, .105), .78, 0, 7, 58, 3.6)

@sahne('denge-tas')
def _():
    studyo('#6E8F9A', 'tas', arka=.5); z = 0
    for k, (r, h, c) in enumerate(((.064, .034, '#8C8F94'), (.052, .029, '#B0A79A'), (.041, .025, '#75797F'), (.030, .021, '#C2B8A8'), (.020, .016, '#8C8F94'))): o = kure(1, (.003 * (-1) ** k, 0, z + h * .5), (r, r * .82, h * .54), mal('ts', hx(c), hx('#5E6268'), 120, gecis=(.5, .9), puruz=.6, kab=[('gurultu', 300, .4)]), 64); boz(o, .0018, 26); z += h
    saksi((-.22, .18, 0), .75); isaret(t=(0, -.06, .05), sag=(.12, 0, .1)); kamera((0, 0, .080), .60, 0, 8, 58, 3)

@sahne('bank')
def _():
    kutu((0, 0, -.06), (14, 14, .1), mal('ot', hx('#8DB36A'), hx('#6E9A52'), 1.2, puruz=.95, kab=[('gurultu', 60, 1)]), 0); a = ahsap('B07B4A', (1.2, 14, 14)); d = metal('#3A4250', .5); [kutu((0, -.14 + .115 * k, .43), (1.5, .095, .030), a, .008) for k in range(4)]; [kutu((0, .27 + .022 * k, .56 + .125 * k), (1.5, .028, .095), a, .008) for k in range(3)]
    for s in (-1, 1): silindir((s * .6, -.12, 0), (s * .6, -.10, .42), .022, .022, d); silindir((s * .6, .22, 0), (s * .6, .32, .90), .022, .022, d); silindir((s * .6, -.12, .40), (s * .6, .24, .40), .018, .018, d)
    donel('tr', [(0, 0), (.045, 0), (.047, .006), (.047, .20), (.040, .225), (.036, .23), (.036, .29), (0, .295)], mal('tr', hx('#D9503A'), puruz=.25, cila=.7), 64).location = (.36, .02, .446); fincan((.14, -.02, .446), '#F4EFE6', '#8A4A1E', 1.35); bez(.42, .36, (-.36, .02, .447), 8, '#5B8FB9', kirisik=.03)
    for x, y, b, t in ((-1.6, 1.9, 2.6, 1), (1.5, 2.4, 3.0, 2), (.0, 4.2, 3.2, 3), (-3.2, 3.6, 3.0, 5), (3.2, 4.2, 3.2, 4)): agac((x, y, 0), b, ('#6BA35C', '#7FB05E', '#5E9A66')[t % 3], tohum=t)
    tepe((2, 10, -.4), 7, 2.4, '#94B89A', None, 60, .05, 2); kutu((0, 16, 5), (50, .1, 24), parlayan('#A9D8EC', .85), 0); ISIK['pencere'] = False; ISIK['poz'] = .15; isaret(b=(0, -.2, .4)); kamera((.02, 0, .62), 2.6, -12, 9, 56, 2.8, isik_r=1.4); g = lamba((-4, -3, 6), (0, 0, .5), 4.0, 0, (1, .88, .70), 'SUN'); g.data.angle = .02

@sahne('ekipman')
def _():
    oda('#7FA08A', arka=.85, zemin='C9A57C'); uret.sandalye(.30, .43, 1); g = [o for o in bpy.data.objects if o.name.startswith(('Cube', 'Cone')) and abs(o.location.x) < .3 and .0 < o.location.y < .7 and .05 < o.location.z < 1.1]; kutu((.05, -.28, .006), (1.5, .55, .012), mal('mt', hx('#5B8FB9'), puruz=.9, kab=[('gurultu', 300, .4)]), .005); dambil((-.40, -.28, .012), 24, '#E8684A', .22, .042); dambil((-.30, -.40, .012), 40, '#E8684A', .22, .042); m = mal('ss', hx('#4F9BC9'), puruz=.12, cila=.6); donel('ss', [(0, .001), (.032, .001), (.036, .006), (.036, .080), (.032, .095), (.036, .110), (.036, .165), (.020, .190), (.020, .215), (0, .22)], m, 64).location = (.42, -.26, .012)
    tup('bant', [(.17 + .055 * cos(t) * (1 + .1 * sin(3 * t)), -.36 + .038 * sin(t), .022 + .005 * sin(5 * t)) for t in np.linspace(0, 4 * pi, 160)], .0055, m_('#E8A23C', .6), 10, 2); saksi((-.85, .50, 0), 2.6, '#EFE6D6'); isaret(a=(0, -.4, 0)); kamera((0, -.05, .34), 2.2, 0, 12, 56, 3.4, isik_r=1.2, duvar_y=.85)

@sahne('laptop')
def _():
    studyo('#5E8CA8', arka=.5); laptop((0, .02, 0), 0, 1.0); fincan((.23, .02, 0), '#E8A23C'); saksi((-.27, .15, 0), .75); w, h = .153, .096; c = V((0, .128 - .0037, .008)); e = rad(-14); k = lambda x, z: tuple(V((0, .108 + .02, .008)) + V((x, -z * sin(-e) * -1 + .0, z * cos(e)))); isaret(a=k(-w, .202), b=k(w, .010)); kamera((0, .06, .110), .76, 0, 8, 57, 4)


def _grafik(duvar, masa, onde): studyo(duvar, masa, arka=.42); onde(); isaret(a=(0, .3, .2)); kamera((0, .05, .150), .74, 0, 4, 56, 3.4)
sahne('grafik-mezura')(lambda: _grafik('#34507E', 'ahsap', lambda: (mezura_rulo((-.135, -.02, 0), 0, .22, en=.022), elma((.19, .03, 0)))))
sahne('grafik-defter')(lambda: _grafik('#2C6B66', 'ahsap', lambda: (defter((-.13, .02, 0), 12, renk='#C2694A'), kalem((.03, -.045, 0), 10), ince_belli((.18, .03, 0)))))
sahne('grafik-filiz')(lambda: _grafik('#7A3B4E', 'ahsap', lambda: (filiz((-.19, .05, 0), .07, 8, '#D98E6A', .62), bardak((.185, .02, 0), 'su', .036), limon((.12, -.04, .001)))))
sahne('grafik-ayak')(lambda: _grafik('#4F7A5E', 'ahsap', lambda: [setattr(o, 'scale', (.42,) * 3) or setattr(o, 'location', (.10 + .065 * i, .02, 0)) or setattr(o.rotation_euler, 'z', rad(-58 + 8 * i)) for i, o in enumerate(ayakkabi('e'))] + [bardak((-.17, .02, 0), 'su', .036)]))


def _doga(yuk, yol, agaclar, gok='#F3C79A', gun=(.55, .62), ek=lambda h: None, kam=((0, .1, .56), 3.15, 0, 16)):
    """Maket doğa: yükselti alanı, kıvrılan patika, ağaçlar, güneş."""
    n = 220; KO, F = [], []; X = np.linspace(-1.9, 1.9, n); Y = np.linspace(-1.2, 1.8, n); h = lambda x, y: yuk(x, y) + .020 * noise.fractal(V((x * 2.2, y * 2.2, 3)), 1, 2, 4)
    for x in X:
        for y in Y: KO.append((x, y, h(x, y)))
    for i in range(n - 1):
        for j in range(n - 1): a = i * n + j; F.append((a, a + n, a + n + 1, a + 1))
    orgu('arazi', KO, F, mal('ot', hx('#86B45E'), hx('#4F8A48'), 2.6, puruz=.95, kab=[('gurultu', 40, 1)]))
    P = [V((x, y, 0)) for x, y in yol]; S = []; Q = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1:i + 3]; S += [.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for t in np.linspace(0, 1, 40, endpoint=False)]
    KO, F = [], []; m = len(S)
    for i, p in enumerate(S):
        t = (S[min(i + 1, m - 1)] - S[max(i - 1, 0)]).normalized(); q = V((-t.y, t.x, 0)); w = .062 - .034 * i / m
        for s in np.linspace(-1, 1, 7): r = p + q * w * s; KO.append((r.x, r.y, h(r.x, r.y) + .010 - .010 * s * s))
    for i in range(m - 1):
        for j in range(6): a = i * 7 + j; F.append((a, a + 1, a + 8, a + 7))
    orgu('patika', KO, F, mal('pt', hx('#F4E3BE'), hx('#E3CB9C'), 12, puruz=.9, kab=[('gurultu', 90, .8)]))
    for k, (x, y, b) in enumerate(agaclar): agac((x, y, h(x, y) - .01), b, ('#5E9A54', '#6FAE5C', '#4F8A5C')[k % 3], tohum=k + 1)
    kutu((0, 3.4, .9), (12, .05, 5), parlayan(gok, .95), 0); g = kure(.20, (gun[0], 3.2, gun[1]), m=parlayan('#FFF1C4', 2.4), ayrinti=48); [tepe((x, 2.6, -.05), 1.6, q, c, None, 50, .04, t) for x, q, c, t in ((-1.5, .50, '#A9BF9A', 1), (1.5, .42, '#BCCBA2', 2))]; ek(h); ISIK['pencere'] = False; ISIK['poz'] = .12; ht, uz, az, yk = kam
    for k in (0, .25, .5, .6, .75, 1): p = S[min(m - 1, int(k * (m - 1)))]; isaret(**{f'y{int(k * 100)}': (p.x, p.y, h(p.x, p.y))})
    kamera(ht, uz, az, yk, 58, 5, isik_r=1.5); gn = lamba((-3, -2, 3.2), (0, 0, .2), 3.6, 0, (1, .86, .66), 'SUN'); gn.data.angle = .03

@sahne('yol-dag')
def _():
    yk = lambda x, y: .80 * math.exp(-((x - .10) ** 2 + (y - .95) ** 2) / .42) + .10 * math.exp(-((x + 1.0) ** 2 + (y - .3) ** 2) / .3)
    _doga(yk, [(-.55, -1.05), (.10, -.72), (.52, -.30), (.0, .02), (-.46, .30), (.05, .52), (.40, .70), (.14, .93)], [(-.95, -.35, .34), (-1.15, .1, .40), (.98, -.35, .36), (1.15, .2, .42), (.85, .5, .28), (-.75, .75, .28), (-.30, -.35, .26), (1.3, -.6, .4), (-1.3, -.6, .42)], ek=lambda h: bayrak((.12, .95, h(.12, .95) - .01), .34))

@sahne('yol-plato')
def _():
    s = lambda a, b, x: urun.yum(a, b, x); yk = lambda x, y: (.30 * s(-1.0, -.45, x) + .34 * s(.42, 1.0, x)) * s(-.75, -.05, y)
    _doga(yk, [(-1.5, -.30), (-1.0, -.10), (-.62, .05), (-.30, .10), (.0, .06), (.30, .10), (.62, .08), (1.0, .10), (1.25, .2)], [(-1.2, .5, .36), (-.65, .75, .32), (-.1, .8, .36), (.35, .72, .30), (.8, .8, .34), (-.9, -.75, .3), (.75, -.7, .34), (.15, -.62, .24)], '#BFE0EA', (-.7, 1.35), lambda h: bayrak((1.16, .22, h(1.16, .22) - .01), .26), ((0, .15, .36), 2.9, 0, 20))
