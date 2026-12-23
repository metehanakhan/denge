"""Sofra ve mutfak sahneleri (yemek, içecek, porsiyon)."""
from esya import *
PETROL, BORDO, TERRA, HARDAL, LACI, ADA, MOR, GUL = '#2C6B66', '#7A3B4E', '#C2694A', '#C99436', '#34507E', '#6E8F72', '#5B4A7E', '#C98A86'


def kam_masa(uzak=.62, yuk=20, az=0, hedef=(0, 0, .035), lens=58, dof=4, **k): return kamera(hedef, uzak, az, yuk, lens, dof, **k)


@sahne('kapi-atistir')
def _():
    studyo(PETROL, arka=.52); kapi(.17, .515, 50, en=.34, boy=.80, z=-.27); kase((-.092, 0, 0), .064, .052, '#6E9FC4', dolu=YOG()); al(lambda: [urun.yer(tatli.cilek(.21), (.0, 0, .12)), urun.yer(tatli.cilek(.21), (.32, .22, .12), (0, 40, 30))], (-.100, .004, .040), .055)
    dolu_kasik((-.005, -.075, .001), 118); tabak((.080, -.010, 0), .068, '#F7F2E8', '#E07A5F'); yumurta((.060, -.022, .008), 20, True); yumurta((.104, -.028, .008), -35, True); yumurta((.084, .022, .010)); bez(.17, .12, (-.015, -.085, 0), 8, '#EFE7D8', serit='#E07A5F'); saksi((-.27, .24, 0), .72)
    kam_masa(.70, 17, 3, (.005, .03, .080), 55, 3.2)

@sahne('once-salata')
def _():
    studyo(BORDO, 'ahsap', 'B98A5E', arka=.45); tabak((0, 0, 0), .140, '#FAF6EE', '#C98A5A'); salata((-.052, 0, .010), .062, 95, .55)
    for x, y, a in ((.055, .042, 20), (.088, .012, -30), (.045, .000, 70), (.074, .058, 0)): al(lambda: yemek.kofte(.24), (x, y, .020), .075, a)
    al('borek-kol' if 'borek-kol' in {**Arsiv.eski, **urun.TUR} else 'borek-kalem', (.030, -.074, .012), .026); al('baklava-cikolatali' if 0 else 'midye-baklava', (.078, -.050, .012), .022); catal((-.185, 0, 0), 0); catal((.180, 0, 0), 0, 'bicak'); ince_belli((.17, .17, 0)); bez(.12, .20, (-.185, 0, -.001), 0, '#EFE7D8', serit='#C98A5A')
    isaret(salata=(-.055, .0, .05), et=(.068, .028, .04), tadim=(.055, -.066, .03)); kam_masa(.72, 40, 0, (0, .005, .015), 58, 6)

@sahne('etiket-ekmek')
def _():
    studyo(HARDAL, arka=.5); kutu((-.02, .02, .009), (.34, .20, .018), ahsap('8A5A34', (1.2, 14, 14)), .006); somun((-.055, .055, .018), 12, .24)
    for i in range(3): dilim_ekmek((.075 + i * .010, -.030 + i * .012, .022 + i * .0135), 14 + i * 9)
    kagit(.10, .15, (-.20, -.05, 0), 12); [sebze('bugday', (0, 0, 0)) for _ in ()]; cicek((.24, .20, 0), .9, '#F0B64A'); kam_masa(.72, 22, -4, (.02, .02, .055), 58, 3.6)

@sahne('terazi')
def _():
    studyo(LACI, arka=.45); m = metal('#E0B565', .22)
    donel('tb', [(0, 0), (.060, 0), (.062, .004), (.050, .010), (.014, .018), (.009, .040), (.0065, .10), (.0065, .205), (.011, .212), (.006, .222), (0, .226)], m, 96); e = rad(7); yb = .205; k = lambda s: V((s * .125 * cos(e), 0, yb - s * .125 * sin(e)))
    a, b = k(-1), k(1); tup('kol', [tuple(a.lerp(b, t) + V((0, 0, .012 * sin(pi * t)))) for t in np.linspace(0, 1, 40)], lambda t: .0035 + .0035 * sin(pi * t), m, 20, 4)
    for p, ad in ((a, 'giren'), (b, 'harcanan')):
        z = p.z - .110; donel('kf', [(0, 0), (.040, .001), (.062, .012), (.064, .013), (.062, .0145), (.040, .004), (0, .003)], m, 96).location = (p.x, 0, z)
        for q in range(3): w = 2 * pi * q / 3 + .5; tup('zn', [(p.x + .062 * cos(w) * t, .062 * sin(w) * t, p.z - (p.z - z - .013) * t) for t in np.linspace(0, 1, 12)], .0009, m, 8, 0)
        isaret(**{ad: (p.x, -.06, z - .012)})
    elma((a.x - .020, .010, a.z - .107)); yumurta((a.x + .022, -.012, a.z - .108)); simit((a.x + .012, .022, a.z - .106), 0, .026, .008)
    for i, o in enumerate(ayakkabi('e')): o.scale = (.34,) * 3; o.location = (b.x - .018 + .036 * i, 0, b.z - .108); o.rotation_euler.z = rad(70 + 12 * i)
    saksi((-.26, .22, 0), .7); kam_masa(.78, 8, 0, (0, 0, .125), 58, 3.4)

@sahne('kahvalti')
def _():
    studyo(TERRA, arka=.45); tava((-.055, .0, .0), .085, 150); q = levha('mn', dis_daire(.072, 160, .04), .016, .006, lambda x, y: .006 * noise.noise(V((x * 55, y * 55, 1))) + .003 * noise.noise(V((x * 160, y * 160, 2))), m=mal('mn', hx('#D2441C'), hx('#F3BE45'), 34, gecis=(.44, .60), puruz=.28, cila=.6, ss=.25, ssr=(1, .5, .2), sso=.003, kab=[('gurultu', 220, .8)]), nr=80, kenar_k=0); q.location = (-.055, 0, .007); bol([yemek.biber_y, yemek.maydanoz, yemek.biber_y], (-.055, 0, .019), .062, 46, .062, .05, 5)
    simit((.095, .015, .0), 20); ince_belli((.055, .125, 0)); kase((.150, .115, 0), .035, .028, '#5B8FB9'); bol(lambda: yemek.zeytin(), (.150, .115, .010), .028, 40, .055, .35, 6); tabak((-.17, .135, 0), .055); al('peynir-ezine', (-.17, .135, .006), .028); bez(.20, .13, (.10, -.02, -.001), 14, '#EFE7D8', serit='#5B8FB9')
    kam_masa(.70, 32, 0, (.005, .035, .02), 56, 4.5)

@sahne('tabak-kurali')
def _():
    studyo(ADA, 'tas', arka=.42); tabak((0, 0, 0), .140, '#FBF8F1', '#7FA77A')
    salata((-.058, .038, .010), .048, 60, .5)
    for i, (x, y, a) in enumerate(((-.085, -.040, 0), (-.050, -.060, 60), (-.038, -.022, 140), (-.075, -.008, 210))): al(yemek.brokoli, (x, y, .020), .105, a)
    tavuk_gogsu((.060, .046, .010), 24, .92); pilav((.055, -.052, .008), .044, True, 800, .30); limon((.092, .010, .012), 20)
    catal((-.180, 0, 0)); catal((.176, 0, 0), 0, 'bicak'); isaret(sebze=(-.065, 0, .04), protein=(.062, .048, .03), tahil=(.055, -.052, .03)); kam_masa(.70, 50, 0, (0, .0, .01), 58, 7)

@sahne('butce-tabak')
def _():
    studyo(PETROL, arka=.42); tabak((0, 0, 0), .150, '#FBF8F1', '#E0B565'); catal((-.195, 0, 0)); catal((.190, 0, 0), 0, 'bicak'); bez(.10, .24, (-.195, 0, -.001), 0, '#EFE7D8', serit='#E0B565'); elma((.21, .19, 0)); ince_belli((-.20, .20, 0)); isaret(m=(0, 0, .01), k=(.150, 0, .0235), u=(0, .150, .0235)); kam_masa(.74, 74, 0, (0, .008, 0), 58, 0)

@sahne('izgara')
def _():
    studyo(BORDO, 'ahsap', 'A77A50', arka=.5); tabak((0, 0, 0), .135, '#F1ECE2', '#7A3B4E')
    for x, y, a in ((-.035, .030, 20), (.012, .040, -20), (-.012, -.005, 60), (.035, .000, 10)): al(lambda: yemek.kofte(.26), (x, y, .020), .085, a)
    salata((-.070, -.045, .010), .042, 45, .45); [al(yemek.domates, (x, y, .014), .075, a) for x, y, a in ((.075, .035, 0), (.088, .000, 40))]; limon((.060, -.050, .012)); bardak((.165, .130, 0), 'ayran'); catal((-.175, 0, 0)); catal((.170, -.02, 0), 0, 'bicak'); cicek((-.20, .23, 0), .8, '#E8845E'); kam_masa(.72, 30, 0, (0, .03, .03), 58, 4)

@sahne('ekmek-sepeti')
def _():
    studyo(TERRA, arka=.5); m = mal('hs', hx('#B98148'), hx('#9A6432'), 40, puruz=.7, kab=[('gurultu', 300, .4)])
    for k in range(9): r = .098 + .0035 * k; tup('h', [((r + .0035 * sin(26 * t + pi * k)) * cos(t), (r + .0035 * sin(26 * t + pi * k)) * .74 * sin(t), .006 + .0088 * k) for t in np.linspace(0, 2 * pi, 260)], .0052, m, 12, 0)
    donel('dp', [(0, .002), (.095, .002), (.095, .006), (0, .006)], m, 64).scale = (1, .74, 1); bez(.27, .21, (0, 0, .055), 6, '#F2EADA', serit='#C2694A', kirisik=.03)
    for i, (x, a) in enumerate(((-.050, -14), (.0, 2), (.050, 16))): dilim_ekmek((x, .012 * (i % 2), .112), 0, (78, a), boy=.105)
    somun((.0, .055, .085), 4, .15); ince_belli((.20, .12, 0)); isaret(sepet=(0, -.07, .05)); kam_masa(.72, 18, 0, (0, .0, .085), 58, 3.4)

@sahne('porsiyon-iki')
def _():
    studyo(MOR, arka=.5); tabak((-.105, 0, 0), .088, '#FBF8F1'); tabak((.110, .012, 0), .118, '#FBF8F1', '#E0B565'); al(lambda: [yemek.spag(('#EFC667', '#E6B650'), ()) if 0 else None], (0, 0, 0)) if 0 else None
    pilav((-.105, 0, .008), .044, False, 800, .42); pilav((.085, .030, .010), .060, False, 1300, .62)
    for x, y in ((-.075, -.045), (-.120, -.052)): al(lambda: yemek.kofte(.22), (x, y, .017), .075, 30)
    for x, y, a in ((.150, -.030, 0), (.110, -.052, 40), (.075, -.050, 90), (.168, .018, 20)): al(lambda: yemek.kofte(.26), (x, y, .021), .085, a)
    catal((-.005, -.02, 0)); isaret(ev=(-.105, -.09, .0), restoran=(.110, -.108, .0)); kam_masa(.74, 34, 0, (.005, .005, .02), 58, 5)

@sahne('doner-iki')
def _():
    studyo(TERRA, 'tas', arka=.5); al('doner-pilav', (-.110, 0, 0), .066); tabak((.110, 0, 0), .100, '#FBF8F1'); al('doner-et', (.110, .0, .004), .052) if 0 else None
    salata((.075, .012, .010), .045, 55, .5); [al(yemek2.doner_d if 0 else (lambda: urun.birles([yemek2.doner_d()]) if 0 else yemek.et(.2)), (.135 + .018 * (i % 3) - .01, -.030 + .018 * (i // 3), .018 + .003 * (i % 2)), .080, i * 47) for i in range(9)]
    isaret(pilav=(-.110, -.10, .0), et=(.110, -.10, .0)); kam_masa(.72, 34, 0, (0, .0, .02), 58, 5)

@sahne('baklava-iki')
def _():
    studyo('#3E6B4F', arka=.5); m1 = mal('yf', hx('#D99A3E'), hx('#B8742A'), 60, puruz=.35, cila=.7, kab=[('gurultu', 220, .5)]); fs = mal('fs', hx('#8FAE4A'), hx('#6E8F34'), 200, puruz=.6); yk = mal('yk', hx('#EFC677'), puruz=.35, cila=.5)
    def bk(x, y, z, a):
        D = [(-.030, 0), (0, -.018), (.030, 0), (0, .018)]; P = []
        for p, q in zip(D, D[1:] + D[:1]): P += [(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t) for t in np.linspace(0, 1, 40, endpoint=False)]
        L = []
        for k in range(9): o = levha('b', [(u * (1 + rnd.uniform(-.015, .01)), v * (1 + rnd.uniform(-.015, .01))) for u, v in P], .0027, .0008, m=fs if k == 4 else m1 if k == 8 else yk, nr=12, yan=1, kenar_k=0); o.location.z = k * .0027; L.append(o)
        for _ in range(26): o = kure(rnd.uniform(.0007, .0016), (rnd.uniform(-.008, .008), rnd.uniform(-.005, .005), .0258), m=fs, ayrinti=8); L.append(o)
        grup(L, (x, y, z), a)
    tabak((-.110, 0, 0), .098, '#FBF8F1', '#E0B565'); [bk(x, y, .010, a) for x, y, a in ((-.110, .028, 10), (-.140, -.018, -20), (-.078, -.016, 35))]; tabak((.110, 0, 0), .080, '#FBF8F1', '#E0B565'); bk(.110, -.002, .010, 12); ince_belli((.155, .145, 0)); isaret(cok=(-.110, -.095, 0), tek=(.110, -.080, 0)); kam_masa(.70, 34, 0, (0, .0, .02), 58, 5)

@sahne('protein-uclu')
def _():
    studyo(MOR, arka=.5); kutu((-.135, 0, .007), (.13, .17, .014), ahsap('9A6A3E', (14, 1.2, 14)), .005); tavuk_gogsu((-.135, .015, .014), 62, .95); tavuk_gogsu((-.128, -.035, .014), 50, .8); tabak((0, -.004, 0), .055, '#F1ECE2'); yumurta((0, -.006, .008)); yumurta((.028, .020, .008)) if 0 else None
    kase((.135, 0, 0), .056, .046, '#7E6BA8', dolu=YOG()); dolu_kasik((.205, -.02, 0), 160); al(yemek.maydanoz, (.128, .004, .040), .08); isaret(tavuk=(-.135, -.09, 0), yumurta=(0, -.06, 0), yogurt=(.135, -.06, 0)); kam_masa(.62, 26, 0, (0, -.012, .03), 58, 4)

@sahne('protein-ogun')
def _():
    studyo(ADA, arka=.5); r = .066
    for x in (-.150, 0, .150): tabak((x, 0, 0), r, '#FBF8F1', '#7FA77A')
    yumurta((-.170, .004, .007), 30, True); yumurta((-.132, -.010, .007), -20, True); al(yemek.cherry, (-.150, .036, .018), .07); al(yemek.cherry, (-.122, .030, .018), .07); tavuk_gogsu((.0, .004, .008), 20, .74); al(yemek.brokoli, (.028, .034, .016), .07); balik_fileto((.150, .0, .008), 0) if 0 else al('somon-fileto', (.150, .002, .008), .034, 20); limon((.176, -.030, .010))
    ince_belli((-.17, .13, 0)); isaret(kahvalti=(-.150, -.068, 0), ogle=(0, -.068, 0), aksam=(.150, -.068, 0)); kam_masa(.68, 30, 0, (0, .01, .02), 55, 4.5)

@sahne('icecek-sekerli')
def _():
    studyo('#B8506A', 'tas', arka=.5); bardak((-.165, 0, 0), 'kola', .042); bardak((-.055, 0, 0), 'latte', .046) if 'latte' in icecek.ICECEK else fincan((-.055, 0, 0), kopuk='#D9B48A'); ince_belli((.055, 0, 0)); kup_seker((.092, -.034, .008), 20); bardak((.165, 0, 0), 'su', .042); isaret(a=(-.165, -.035, 0), b=(-.055, -.04, 0), c=(.055, -.05, 0), d=(.165, -.035, 0)); kam_masa(.70, 12, 0, (0, 0, .055), 56, 3.4)

@sahne('icecek-sade')
def _():
    studyo(PETROL, 'tas', arka=.5); bardak((-.165, 0, 0), 'su', .042); ince_belli((-.055, 0, 0)); fincan((.052, 0, 0), '#F4EFE6'); bardak((.165, 0, 0), 'soda', .042); limon((-.10, -.075, .001)); al(yemek.nane if hasattr(yemek, 'nane') else yemek3.nane, (-.165, 0, .10), .06); isaret(a=(-.165, -.035, 0), b=(-.055, -.05, 0), c=(.055, -.04, 0), d=(.165, -.035, 0)); kam_masa(.70, 12, 0, (0, 0, .055), 56, 3.4)

@sahne('icecek-yerine')
def _():
    studyo(ADA, 'tas', arka=.5); bardak((-.165, 0, 0), 'su', .042); bardak((-.055, 0, 0), 'soda', .042); bardak((.055, 0, 0), 'ayran', .042); fincan((.160, 0, 0), '#C2694A'); limon((-.02, -.08, .001)); isaret(a=(-.165, -.035, 0), b=(-.055, -.035, 0), c=(.055, -.035, 0), d=(.165, -.04, 0)); kam_masa(.70, 12, 0, (0, 0, .055), 56, 3.4)

@sahne('icecek-yok')
def _():
    studyo('#A8443E', 'tas', arka=.5); bardak((-.130, 0, 0), 'kola', .044); bardak((0, 0, 0), 'portakal', .044); ince_belli((.125, 0, 0)); [kup_seker((.165 + .018 * (i % 2), -.03 + .017 * (i // 2), .0 + .014 * (i == 4)), i * 20) for i in range(5)]; isaret(a=(-.130, -.035, 0), b=(0, -.035, 0), c=(.125, -.05, 0)); kam_masa(.66, 12, 0, (0, 0, .055), 56, 3.4)

@sahne('yag-kasik')
def _():
    studyo('#4F6B3A', arka=.45); dolu_kasik((.035, -.010, .040), -62, 'yag', olcek=1.5); akis((.036, -.010, .150), (.036, -.010, .052)); zeytinyagi(egim=112, mantar=False, agiz=(.034, -.010, .152)); kase((.17, .11, 0), .05, .036, '#EFE7D8', dolu=YAG()); [al(yemek.zeytin, (.10 + .022 * i, .02 + .015 * (i % 2), .006), .085) for i in range(4)]; kam_masa(.60, 12, 0, (.02, 0, .100), 58, 3)

@sahne('yag-tencere')
def _():
    studyo(TERRA, 'tas', arka=.45); tencere((.035, 0, 0), .105, .080, '#D9573F'); s = levha('s', dis_daire(.098, 100), .006, .002, lambda x, y: .003 * noise.noise(V((x * 60, y * 60, 1))), m=mal('sos', hx('#C9421E'), hx('#D9641E'), 40, puruz=.2, cila=.7, ss=.2, sso=.002), nr=50, kenar_k=0); s.location = (.035, 0, .050); bol([yemek.biber_y, yemek.havuc, yemek.bezelye, yemek.mantar], (.035, 0, .050), .085, 46, .075, .15, 2); akis((.0, -.006, .165), (.0, -.006, .056), .0042, .0026); zeytinyagi(egim=112, mantar=False, agiz=(-.002, -.006, .168)); al(yemek.sogan, (.19, .06, .015), .09); isaret(tencere=(.035, -.105, .035)); kam_masa(.72, 20, 0, (.0, 0, .095), 56, 3.4)

@sahne('yag-olcu')
def _():
    studyo(HARDAL, arka=.45); zeytinyagi((-.105, .01, 0), .75); dolu_kasik((.115, .045, .004), 12, 'yag', olcek=1.45); bez(.15, .19, (.112, -.02, 0), 8, '#EFE7D8', serit='#7E8F3E'); [al(yemek.zeytin, (.02 + .02 * i, .10 + .016 * (i % 2), .006), .085) for i in range(4)]; isaret(sise=(-.105, -.035, .0), kasik=(.112, -.11, .0)); kam_masa(.74, 24, 0, (.0, .0, .07), 56, 3.8)

@sahne('makro-uclu')
def _():
    studyo(LACI, arka=.5); kase((-.140, 0, 0), .050, .036, '#F4EFE6', dolu=YAG()); tabak((0, 0, 0), .058); yumurta((-.016, .0, .008), 30, True); yumurta((.024, -.008, .008), -30, True); [dilim_ekmek((.140 + .006 * i, .004 * i, .003 + .0135 * i), 8 + 10 * i, boy=.085) for i in range(3)]; isaret(a=(-.140, -.055, 0), b=(0, -.060, 0), c=(.140, -.055, 0)); kam_masa(.62, 26, 0, (0, -.012, .025), 58, 4)

@sahne('karb-uclu')
def _():
    studyo(HARDAL, arka=.5); tabak((-.140, 0, 0), .058); dilim_ekmek((-.140, 0, .010), 12, boy=.085); kase((0, 0, 0), .054, .040, '#5B8FB9'); pilav((0, 0, .026), .044, False, 700, .35); tabak((.140, 0, 0), .058); pt = mal('pt', hx('#D9B06A'), hx('#B98A48'), 60, puruz=.7, kab=[('gurultu', 90, .5)]); boz(kure(1, (.140, 0, .034), (.040, .029, .026), pt, 60), .003, 30); isaret(a=(-.140, -.060, 0), b=(0, -.056, 0), c=(.140, -.060, 0)); kam_masa(.62, 26, 0, (0, -.012, .025), 58, 4)

@sahne('iki-tabak')
def _():
    studyo(PETROL, arka=.5); tabak((-.110, 0, 0), .098, '#FBF8F1', '#7FA77A'); tabak((.110, 0, 0), .098, '#FBF8F1', '#D98E8E'); dilim_ekmek((-.135, -.022, .012), 20, tam=True, boy=.085); dilim_ekmek((-.128, -.012, .025), 34, tam=True, boy=.085); salata((-.082, .030, .010), .040, 46, .45); al('donut-cilekli', (.088, .022, .008), .030); al('kurabiye-un', (.150, -.020, .008), .026); [kup_seker((.095 + .017 * i, -.052, .009), 15 * i) for i in range(3)]; isaret(a=(-.110, -.10, 0), b=(.110, -.10, 0)); kam_masa(.72, 34, 0, (0, .0, .02), 58, 5)

@sahne('kcal-uclu')
def _():
    studyo(TERRA, arka=.5); tabak((-.140, 0, 0), .058); dilim_ekmek((-.140, 0, .010), 12, boy=.085); tabak((0, 0, 0), .050); yumurta((0, 0, .008)); bardak((.140, 0, 0), 'kola', .042); isaret(a=(-.140, -.060, 0), b=(0, -.056, 0), c=(.140, -.040, 0)); kam_masa(.62, 20, 0, (0, -.012, .040), 58, 3.6)

@sahne('yogunluk-uclu')
def _():
    studyo(ADA, 'tas', arka=.5)
    for x, k in ((-.140, '#8BC86A'), (0, '#E3D35B'), (.140, '#FCA243')): tabak((x, 0, 0), .060, '#FBF8F1', k)
    [al(lambda: yemek.salatalik(.24), (-.140 + .024 * cos(a), .024 * sin(a), .012), .085, 0, (24, 0)) for a in np.linspace(0, 5.3, 6)]; tavuk_gogsu((0, .004, .008), 24, .70); bol(lambda: yemek.top(tatli.km('findik'), .13), (.140, 0, .010), .036, 46, .055, .5, 3); isaret(a=(-.140, -.062, 0), b=(0, -.062, 0), c=(.140, -.062, 0)); kam_masa(.62, 30, 0, (0, -.012, .02), 58, 4.5)

@sahne('ekmek-dilim')
def _():
    studyo(HARDAL, arka=.45); kutu((0, 0, .008), (.26, .18, .016), ahsap('8A5A34', (1.2, 14, 14)), .006); dilim_ekmek((-.010, -.020, .017), 10, boy=.125); somun((.02, .075, .016), -6, .22); isaret(d=(-.01, -.085, .016)); kam_masa(.56, 34, 0, (0, .012, .03), 58, 4)

@sahne('ekmek-iki')
def _():
    studyo(TERRA, arka=.45); kutu((0, 0, .008), (.36, .19, .016), ahsap('8A5A34', (1.2, 14, 14)), .006); [dilim_ekmek((-.085 + .006 * i, -.012 + .010 * i, .017 + .0135 * i), 6 + 9 * i, tam=True, boy=.115) for i in range(2)]; [dilim_ekmek((.085 + .006 * i, -.012 + .010 * i, .017 + .0135 * i), -6 - 9 * i, boy=.115) for i in range(2)]; isaret(tam=(-.085, -.09, .0), beyaz=(.085, -.09, .0)); kam_masa(.62, 34, 0, (0, .0, .02), 58, 4.5)

@sahne('ekmek-tabak')
def _():
    studyo(ADA, arka=.5); tabak((-.03, -.01, 0), .098, '#FBF8F1', '#7FA77A'); [dilim_ekmek((-.040 + .024 * i, -.012 + .014 * i, .010 + .0135 * i), 8 + 14 * i, boy=.105) for i in range(2)]; corba = mal('cr', hx('#D98A2A'), hx('#C9741E'), 40, puruz=.25, cila=.5, ss=.2, sso=.002); kase((.150, .080, 0), .070, .048, '#C2694A', dolu=corba); dolu_kasik((.165, -.055, 0), 24); isaret(d=(-.03, -.10, 0)); kam_masa(.68, 32, 0, (.02, .015, .02), 58, 4.5)

@sahne('tuz-kasik')
def _():
    studyo(LACI, arka=.45); dolu_kasik((-.01, .0, .002), -58, 'tuz', olcek=1.35); t = kure(1, (-.035, .012, -.001), (.034, .026, .004), mal('tz', hx('#FFFFFF'), puruz=.8, ss=.3, sso=.001, kab=[('gurultu', 1500, 1)]), 48)
    donel('tl', [(0, .001), (.024, .001), (.027, .006), (.021, .050), (.018, .062), (0, .062)], cam(), 64).location = (-.115, .070, 0); donel('ts', [(0, .003), (.022, .003), (.0215, .020), (.0190, .040), (0, .040)], mal('tz2', hx('#FFFFFF'), puruz=.85, kab=[('gurultu', 1500, 1)]), 64).location = (-.115, .070, 0); donel('tk', [(0, .062), (.0195, .062), (.0195, .074), (.014, .082), (0, .084)], metal(), 64).location = (-.115, .070, 0); kam_masa(.50, 24, 0, (-.01, .015, .025), 58, 3.6)

@sahne('tuz-gizli')
def _():
    studyo('#4F6B3A', arka=.5); kavanoz((-.140, .01, 0), lambda: yemek.salatalik(.20), 60, .042, .105); tabak((0, 0, 0), .060, '#FBF8F1'); sc = mal('sc', hx('#9E2A1C'), hx('#C9553A'), 260, puruz=.35, cila=.5, kab=[('gurultu', 300, .2)])
    for i in range(7): a = i * .9; o = levha('s', dis_daire(.019, 60), .0065, .0015, m=sc, nr=16, kenar_k=0); o.location = (.026 * cos(a) * (i > 0), .026 * sin(a) * (i > 0), .010 + .002 * i); o.rotation_euler = (rad(rnd.uniform(-9, 9)), rad(rnd.uniform(-9, 9)), 0)
    kase((.140, 0, 0), .056, .038, '#E0B565'); al('cips-misir' if 0 else 'cips-tahil', (.140, 0, .022), .030); isaret(a=(-.140, -.045, 0), b=(0, -.062, 0), c=(.140, -.058, 0)); kam_masa(.68, 22, 0, (0, .0, .04), 55, 4)

@sahne('lif-dortlu')
def _():
    studyo('#3E6B4F', arka=.5); [al(yemek.brokoli, (x, y, .030), .17, a) for x, y, a in ((-.175, .0, 0), (-.140, .022, 90))]; elma((-.055, 0, 0)); kase((.052, 0, 0), .046, .034, '#E0B565'); bol(lambda: yemek.fasulye(), (.052, 0, .020), .036, 70, .055, .4, 2); [dilim_ekmek((.162 + .004 * i, .006 * i, .001 + .0135 * i), 10 * i, tam=True, boy=.082) for i in range(3)]; isaret(a=(-.160, -.045, 0), b=(-.055, -.04, 0), c=(.052, -.048, 0), d=(.162, -.045, 0)); kam_masa(.70, 20, 0, (0, .0, .035), 56, 3.8)

def _cay(kup):
    studyo('#9A4A3A' if kup > 1 else PETROL, arka=.45); ince_belli((-.035, 0, 0), olcek=1.25); [kup_seker((.050 + .020 * i, -.012 + .010 * i, .0), 12 + 25 * i, .0165) for i in range(kup)]; kase((.105, .105, 0), .040, .028, '#F4EFE6'); [kup_seker((.090 + .017 * (i % 3), .092 + .017 * (i // 3), .018 + .003 * (i % 2)), i * 31, .0155) for i in range(7)]; bez(.16, .13, (-.035, -.01, -.001), 10, '#EFE7D8', serit='#C2694A'); isaret(seker=(.058, -.035, 0), cay=(-.035, -.06, 0)); kam_masa(.50, 18, 0, (.012, .01, .042), 58, 3.2)
sahne('cay-iki')(lambda: _cay(2)); sahne('cay-bir')(lambda: _cay(1))

@sahne('seker-yigin')
def _():
    studyo(MOR, arka=.45); [kup_seker((x * .0172 - .03 * (z % 2) * .0 + z * .0086 - .11, .02 + .004 * noise.noise(V((x, z, 1))), z * .0152), rnd.uniform(-6, 6), .0160) for z in range(6) for x in range(6 - z)]; dolu_kasik((.06, -.045, 0), 70); kam_masa(.62, 14, 0, (.0, 0, .095), 56, 3.4)

@sahne('mutfak-tartisi')
def _():
    studyo(ADA, 'tas', arka=.45); mutfak_tartisi((0, 0, 0)); kase((0, .028, .024), .066, .044, '#F4EFE6'); pilav((0, .028, .050), .054, True, 900, .4); zeytinyagi((-.170, .12, 0)); isaret(ekran=(0, -.075, .021)); kam_masa(.60, 26, 0, (0, .0, .045), 58, 3.8)

@sahne('kavanozlar')
def _():
    studyo(HARDAL, arka=.45); kavanoz((-.115, 0, 0), yemek.nohut, 230, .042, .115, tohum=2); kavanoz((0, .015, 0), yemek.fasulye, 230, .042, .125, tohum=3); kavanoz((.115, 0, 0), lambda: yemek.top(yemek.yas('mr', '#8A9A3E', '#6E7F2E', puruz=.6, cila=.05), .055, (1, 1, .5)), 900, .042, .105, tohum=4); bez(.20, .12, (.02, -.09, 0), 6, '#EFE7D8', serit='#C99436'); isaret(a=(-.115, -.042, 0), b=(0, -.03, 0), c=(.115, -.042, 0)); kam_masa(.70, 12, 0, (0, 0, .075), 56, 3.2)

@sahne('hazirlik-kap')
def _():
    studyo(PETROL, 'tas', arka=.5); [saklama((x, 0, 0), .125, .150, .042, 0, k) for x, k in ((-.140, '#5B8FB9'), (0, '#E8A23C'), (.140, '#C2694A'))]; tavuk_gogsu((-.140, .028, .008), 10, .78); tavuk_gogsu((-.140, -.030, .008), -8, .78); [yumurta((x, y, .006), 0) for x, y in ((-.026, .035), (.026, .038), (-.026, -.018), (.026, -.014))]; [al(yemek.brokoli, (.140 + x, y, .024), .115, a) for x, y, a in ((-.028, .034, 0), (.026, .030, 70), (-.022, -.026, 140), (.030, -.030, 200))]; isaret(a=(-.140, -.078, 0), b=(0, -.078, 0), c=(.140, -.078, 0)); kam_masa(.70, 40, 0, (0, .0, .015), 56, 6)

@sahne('su-bekle')
def _():
    studyo(LACI, 'tas', arka=.45); bardak((-.065, 0, 0), 'su', .058); g = donel('zg', [(0, 0), (.036, 0), (.040, .006), (.041, .024), (.038, .030), (.041, .034), (.036, .052), (.020, .062), (0, .064)], mal('zg', hx('#E8684A'), puruz=.3, cila=.7), 64); g.location = (.085, -.005, 0); [kutu((.085 + .0415 * sin(a), -.005 - .0415 * cos(a), .031), (.0016, .0016, .006), m_('#FFFFFF', .5), 0) for a in np.linspace(-1.4, 1.4, 15)]; kutu((.085, -.047, .022), (.0030, .0016, .010), m_('#FFFFFF', .5), 0); tabak((.10, .16, 0), .07); al('kurabiye-acibadem', (.10, .16, .006), .035); isaret(sure=(.085, -.045, .0)); kam_masa(.62, 12, 0, (.005, 0, .068), 56, 3)

@sahne('su-tabak')
def _():
    studyo(PETROL, arka=.5); bardak((-.165, -.02, 0), 'su', .046); bardak((-.105, .060, 0), 'su', .046); tabak((.055, 0, 0), .118, '#FBF8F1', '#5B8FB9'); salata((.030, .022, .010), .046, 55, .45); tavuk_gogsu((.092, -.018, .010), 60, .8); catal((-.090, -.075, 0), 0) if 0 else None; catal((.200, 0, 0), 0, 'bicak'); isaret(su=(-.135, -.055, 0)); kam_masa(.72, 26, 0, (0, .015, .035), 57, 4)

@sahne('su-gunu')
def _():
    studyo('#3A6E9A', 'tas', arka=.5); surahi((-.135, .075, 0)); [bardak((-.060 + .075 * i, -.020 + .060 * (i % 2), 0), 'su', .036) for i in range(4)]; limon((-.12, -.07, .001)); limon((-.075, -.085, .001), 40); saksi((.22, .20, 0), .6); kam_masa(.70, 16, 0, (.0, .01, .070), 56, 3.4)

@sahne('su-bardak')
def _():
    studyo('#2F6390', 'tas', arka=.45); bardak((-.075, 0, 0), 'su', .072); limon((-.0, -.06, .001)); al(yemek3.nane, (.03, -.04, .003), .08); isaret(b=(-.075, 0, .09)); kam_masa(.62, 10, 0, (.02, 0, .080), 56, 3)

@sahne('su-iki')
def _():
    studyo('#2F6390', 'tas', arka=.5); bardak((-.080, 0, 0), 'su', .052); bardak((.075, 0, 0), 'su', .062); L = ayakkabi('e')
    for i, o in enumerate(L): o.scale = (.40,) * 3; o.location = (.185 + .050 * i, .07 + .02 * i, 0); o.rotation_euler.z = rad(-30)
    isaret(a=(-.080, -.045, 0), b=(.075, -.052, 0)); kam_masa(.68, 12, 0, (.02, 0, .072), 56, 3.2)

@sahne('sise')
def _():
    studyo(ADA, arka=.5); m = mal('ss', hx('#4F9BC9'), puruz=.12, cila=.6, gecir=.55); donel('ss', [(0, .001), (.032, .001), (.036, .006), (.036, .080), (.032, .095), (.036, .110), (.036, .165), (.028, .185), (.020, .190), (0, .190)], m, 96).location = (-.03, -.02, 0); donel('kp', [(0, .188), (.022, .188), (.022, .212), (.012, .216), (.010, .236), (0, .238)], mal('kp', hx('#24364A'), puruz=.4), 64).location = (-.03, -.02, 0); laptop((.13, .16, 0), -14, .85); defter((-.16, .06, 0), 18); kalem((-.10, -.10, 0), 30); isaret(s=(-.03, -.05, .1)); kam_masa(.70, 14, 0, (.01, .0, .105), 56, 3)

@sahne('gece-mutfak')
def _():
    studyo('#24304F', 'tas', '#8E93A0', arka=.5, pencere=False, isi=1.2); kutu((.31, .30, .3), (.30, .3, .72), mal('bd', hx('#D9DEE6'), puruz=.3, cila=.5), .02); kutu((.165, .13, .3), (.012, .06, .60), parlayan('#FFE2A8', 6), 0); tabak((-.06, 0, 0), .080, '#FBF8F1'); [al('cookie-kakaolu' if 'cookie-kakaolu' in {**Arsiv.eski, **urun.TUR} else 'biskuvi', (-.06, 0, .008), .038)]; kase((.055, .055, 0), .052, .036, '#C2694A'); al('cips-tahil', (.055, .055, .020), .028); saat((-.13, .492, .195), .075, 23, 40); kam_masa(.72, 14, 0, (.0, .02, .095), 55, 3.2, gece=True)

@sahne('sabah-kahvaltisi')
def _():
    studyo('#D9A441', arka=.5, isi=1.1); tabak((0, 0, 0), .118, '#FBF8F1', '#7FA77A'); yumurta((-.045, .030, .009), 20, True); yumurta((-.005, .045, .009), -30, True); [al(yemek.domates, (.050 + .02 * (i % 2), -.02 + .028 * i, .012), .070, i * 50) for i in range(3)]; [al(lambda: yemek.salatalik(.2), (-.062 + .020 * i, -.022 - .008 * (i % 2), .010 + .002 * i), .075, 0, (10, 0)) for i in range(4)]; al('peynir-ezine', (.015, -.055, .009), .026); ince_belli((.155, .10, 0)); dilim_ekmek((-.165, .06, .002), 20, tam=True, boy=.085); catal((-.150, -.06, 0), 0) if 0 else None; cicek((-.12, .20, 0), .8, '#F0B64A'); kam_masa(.70, 34, 0, (0, .02, .02), 57, 4.5)

@sahne('hafta-sonu')
def _():
    studyo('#C98A86', arka=.5); tabak((-.055, 0, 0), .105, '#FBF8F1'); al('pankek', (-.055, 0, .008), .055); al(lambda: [urun.yer(tatli.cilek(.21), (0, 0, 0)), urun.yer(tatli.cilek(.21), (.5, .2, 0), (0, 60, 0))], (-.062, 0, .070), .050); fincan((.115, .045, 0), '#5B8FB9', kopuk='#D9B48A'); al('kruvasan', (.13, -.055, .002), .040); cicek((-.19, .18, 0), .85, '#F7E08A'); kam_masa(.70, 22, 0, (.01, .01, .045), 56, 3.6)

@sahne('oruc-tabak')
def _():
    studyo(MOR, arka=.42); tabak((0, 0, 0), .150, '#FBF8F1', '#E0B565'); k = m_('#2A2F3C', .5)
    for i in range(12): a = 2 * pi * i / 12; q = kutu((0, 0, 0), (.0035 if i % 3 else .0055, .014 if i % 3 else .022, .0016), k, .0004); q.location = (.082 * sin(a), .082 * cos(a), .0100); q.rotation_euler.z = -a
    catal((-.195, 0, 0)); catal((.190, 0, 0), 0, 'bicak'); isaret(m=(0, 0, .01), k=(.150, 0, .0235)); kam_masa(.74, 74, 0, (0, .008, 0), 58, 0)

@sahne('iftar')
def _():
    studyo('#26345C', arka=.5, pencere=False, isi=1.3); m = metal('#D9A441', .3); L = [donel('fa', [(.030, 0), (.036, .004), (.036, .012), (.028, .016)], m, 6), donel('fc', [(.026, .016), (.030, .020), (.030, .072), (.026, .076)], cam((1, .82, .5, 1)), 6), donel('fk', [(.032, .074), (.034, .080), (.016, .104), (.006, .112), (0, .114)], m, 6), kure(.012, (0, 0, .040), (.8, .8, 1.6), parlayan('#FFC36B', 30), 24), tup('hl', [(.012 * cos(t), 0, .120 + .012 * sin(t)) for t in np.linspace(0, 2 * pi, 30)], .0014, m, 10, 0)]; grup(L, (.150, .100, 0), 20, 1.25)
    corba = mal('cr', hx('#D9882A'), hx('#C9741E'), 40, puruz=.25, cila=.5, ss=.2, sso=.002); tabak((-.065, .01, 0), .090, '#F4EFE6', '#D9A441'); kase((-.065, .01, .006), .066, .044, '#F4EFE6', dolu=corba); al(yemek.maydanoz, (-.065, .01, .046), .09); dolu_kasik((.035, -.03, 0), 10); tabak((.110, -.030, 0), .048, '#C2694A'); hr = mal('hr', hx('#5A2A14'), hx('#7A3E1C'), 60, puruz=.3, cila=.6, kab=[('gurultu', 260, .8)]); [grup([boz(kure(1, (0, 0, 0), (.017, .0095, .0090), hr, 32), .0012, 60)], (.110 + .020 * cos(a), -.030 + .018 * sin(a), .015), rad(1) * 0 + a * 60) for a in (0, 1.3, 2.6, 3.9, 5.2)]; bardak((-.180, .08, 0), 'su', .040); kam_masa(.68, 20, 0, (0, .015, .045), 56, 3.4, gece=True)

@sahne('su-tutma')
def _():
    studyo('#3A6E9A', 'tas', arka=.5); tabak((-.105, 0, 0), .092); al('cubuk-kraker', (-.105, 0, .008), .044); kase((.02, .085, 0), .044, .032, '#C2694A'); al(yemek.zeytin, (.02, .085, .02), .05) if 0 else bol(yemek.zeytin, (.02, .085, .016), .032, 40, .055, .3, 6); bardak((.115, 0, 0), 'su', .056); isaret(tuz=(-.105, -.092, 0), su=(.115, -.045, 0)); kam_masa(.70, 20, 0, (0, .01, .045), 56, 3.6)

@sahne('rakam-uclu')
def _():
    studyo(PETROL, 'tas', arka=.5); tabak((-.140, 0, 0), .060); al('biskuvi' if 0 else 'pogaca-cikolatali', (-.140, 0, .007), .030) if 0 else simit((-.140, 0, .008), 0, .036, .010); tabak((0, 0, 0), .060); yumurta((-.016, .0, .008), 30, True); yumurta((.024, -.008, .008), -30, True); bardak((.140, 0, 0), 'su', .044); isaret(a=(-.140, -.062, 0), b=(0, -.062, 0), c=(.140, -.04, 0)); kam_masa(.62, 20, 0, (0, -.012, .040), 58, 3.6)

@sahne('tabak-telefon')
def _():
    studyo(HARDAL, arka=.45); tabak((-.070, .0, 0), .105, '#FBF8F1', '#5B8FB9'); [kure(rnd.uniform(.0008, .0020), (-.07 + rnd.uniform(-.05, .05), rnd.uniform(-.05, .05), .010), m=mal('kr', hx('#B9763A'), puruz=.8), ayrinti=8) for _ in range(26)]; catal((-.085, .0, .012), 24); catal((-.055, .0, .012), 14, 'bicak'); t = telefon((.115, -.010, .0045), 0, 0); t.rotation_euler = (rad(-90), 0, rad(-10)); ince_belli((.09, .15, 0)); kam_masa(.66, 46, 0, (.01, .01, .01), 58, 6)

@sahne('hosgeldin')
def _():
    studyo(PETROL, arka=.62); kutu((0, 0, -.001), (.01, .01, .001), m_('#000000'), 0); tabak((-.105, .02, 0), .080, '#FBF8F1', '#E0B565'); yumurta((-.130, .030, .008), 20, True); al(yemek.brokoli, (-.085, .045, .018), .085); al(yemek.cherry, (-.100, -.012, .018), .075); al(yemek.cherry, (-.075, .002, .018), .075); bardak((.135, .050, 0), 'su', .042); mezura_rulo((.040, -.070, 0), 0, .10); elma((.205, .10, 0)); L = ayakkabi('e')
    for i, o in enumerate(L): o.scale = (.42,) * 3; o.location = (.045 - .062 * i, .150 + .01 * i, 0); o.rotation_euler.z = rad(-40 - 10 * i)
    saksi((-.23, .22, 0), .8); defter((.19, -.03, 0), -14, .09, .12, '#C2694A'); kam_masa(.74, 24, 0, (.0, .03, .045), 55, 3.6)
