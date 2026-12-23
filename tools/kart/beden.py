"""İnsan, ölçü ve oda sahneleri. Kişi olan sahne kadın (-k) ve erkek (-e) için ayrı çekilir."""
from esya import *
B = uret.B


def beden_halka(i, z, renk='#FF7A59', en=.018, gen=.30, pay=.009):
    """Verilen yükseklikte bedeni saran mezura: gerçek kesitin dış zarfından."""
    P = i.en_alt(); q = P[(abs(P[:, 2] - z) < .032 * (gen > .15) + .010) & (abs(P[:, 0]) < gen)][:, :2]; m = (q.min(0) + q.max(0)) / 2; q = q - m; u = np.linspace(-pi, pi, 145)[:-1]; h = np.array([(q @ np.array([cos(t), sin(t)])).max() for t in u])
    r = np.array([min(hh / cos(t - w) for hh, w in zip(h, u) if cos(t - w) > .25) for t in u]) + pay; r = np.convolve(np.concatenate([r[-3:], r, r[:3]]), np.ones(7) / 7, 'valid')
    return mezura([(m[0] + r[k % 144] * cos(u[k % 144]), m[1] + r[k % 144] * sin(u[k % 144]), z) for k in range(145)], en, renk), float(r[72] + m[0])


YAN = {'yon': (4, 10), 'yan': (.34, .30)}


@sahne('doydum', kisi=True)
def _(c):
    e = c == 'e'; i, _g = insan(c, lambda i: otur(i, .46, {'L': {'hedef': (.045, -.165 if e else -.150, 1.02 if e else .97), 'dirsek': (.85, .1, -.7), 'el': ((-1, -.02, .22), (0, 1, 0)), 'kavra': 8}, 'R': {'hedef': (-.24, -.50, .775), 'dirsek': (.8, .3, -.4), 'el': ((-.1, -1, 0), (0, 0, -1)), 'kavra': 10}}, govde=(-2, -2, 0, 2, 4, 6)))
    oda('#C8785A', arka=1.35, zemin='B98B5E'); kutu((0, -.66, .72), (1.7, .72, .035), ahsap('A8743F', (1.2, 14, 14)), .008); uret.sandalye(.03, .46); tabak((.04, -.60, .738), .125); al('borek-kalem', (.36, -.66, .742), .062); tabak((.36, -.66, .7375), .11); tabak((-.40, -.68, .7375), .10); al('kurabiye-un', (-.40, -.68, .745), .055); ince_belli((.22, -.46, .738), olcek=1.2); ince_belli((-.17, -.78, .738), olcek=1.2); saksi((-.95, .85, 0), 2.8, '#EFE6D6'); saksi((1.05, 1.0, 0), 2.3, '#5B8FB9', tohum=5)
    isaret(bas=(0, -.1, 1.45), agiz=(.10, -.12, 1.28 if e else 1.20)); kamera((.31, -.20, 1.15), 2.40, 12, 8, 62, 2.4, isik_r=1.35, duvar_y=1.35)


def _el(c, el, kavra, fn, tuval, uzak=.62, basp=None):
    """Masanın üstünde uzanan el; avuçta ya da yanında yiyecek."""
    i, _g = insan(c, lambda i: dur(i, {'R': {'hedef': (-.075, -.52, 1.02), 'dirsek': (.9, .2, -.7), 'el': el, 'kavra': kavra, **({'basp': basp} if basp else {})}}, govde=(4, 6, 6, 4, 0, 0))); p, F, P, T = i.avuc('R')
    studyo(tuval, 'ahsap', arka=.55)
    for o in [o for o in bpy.data.objects if o.name.startswith(('Cube', 'duvar'))]: o.location.z += .93; o.location.y -= .30
    fn(p, F, P, T, i); kamera(tuple(p + V((.0, 0, -.005))), uzak, 0, 24, 62, 3.4, duvar_y=.31, isik_r=.42)
    return i, p

@sahne('el-avuc', kisi=True)
def _(c): _el(c, ((.85, -.45, 0), (0, 0, 1)), 6, lambda p, F, P, T, i: (tavuk_gogsu(tuple(p + V((.010, -.005, -.004))), -24, .74), isaret(el=tuple(p))), '#5B4A7E')

@sahne('el-yumruk', kisi=True)
def _(c): _el(c, ((.80, -.60, 0), (0, 0, -1)), 82, lambda p, F, P, T, i: (kase((p.x + .145, p.y + .02, .932), .062, .046, '#5B8FB9'), pilav((p.x + .145, p.y + .02, .962), .052, False, 800, .45), isaret(el=tuple(p), kase=(p.x + .145, p.y - .04, .93))), '#C2694A', .72)

@sahne('el-dolu', kisi=True)
def _(c): _el(c, ((.85, -.45, .05), (0, 0, 1)), 26, lambda p, F, P, T, i: (bol([lambda: yemek.top(tatli.km('findik'), .14), lambda: yemek.topak(tatli.km('ceviz'), .20, (1.1, 1, .7)), lambda: urun.kure(.16, (0, 0, 0), (1.35, .8, .5), tatli.km('badem'), 18)], tuple(p + V((.006, -.004, -.014))), .030, 34, .052, .45, 3), kase((p.x + .155, p.y + .05, .932), .055, .038, '#C99436'), bol(lambda: yemek.topak(tatli.km('ceviz'), .20, (1.1, 1, .7)), (p.x + .155, p.y + .05, .95), .042, 40, .055, .4, 5), isaret(el=tuple(p))), '#6E8F72', .68)

@sahne('el-basparmak', kisi=True)
def _(c): _el(c, ((.85, -.50, 0), (-.5, -.86, 0)), 84, lambda p, F, P, T, i: (dolu_kasik((p.x + .150, p.y + .02, .934), 12, 'yag', olcek=1.05), zeytinyagi((p.x + .10, p.y + .21, .932), .75), isaret(el=tuple(p))), '#C99436', .72, basp=42)


@sahne('yuruyus', kisi=True)
def _(c):
    def pz(i): y0 = i.h[B + 'L Foot'].y; return {'kalca': (0, i.kalca0.z - .055), 'govde': [3, 4, 4, 2, -2, -3], 'ayak': {'L': {'y': y0 - .30, 'z': i.h[B + 'L Foot'].z + .012, 'egim': -12, 'x': -.03}, 'R': {'top': .235, 'kalk': 38, 'x': -.03}}, 'kol': {'L': {'yon': (-26, 4), 'yan': (.16, .06), 'kavra': 34}, 'R': {'yon': (24, 62), 'yan': (.14, -.02), 'kavra': 34}}}
    i, _g = insan(c, pz); kutu((0, 0, -.06), (14, 14, .1), mal('ot', hx('#8DB36A'), hx('#6E9A52'), 1.2, puruz=.95, kab=[('gurultu', 60, 1)]), 0); kutu((0, 0, -.008), (1.7, 14, .012), mal('yol', hx('#E3CDA8'), hx('#D3B98E'), 5, puruz=.9, kab=[('gurultu', 90, .6)]), .004)
    for x, y, b, t in ((-1.5, 1.3, 2.4, 1), (1.7, 2.3, 2.9, 2), (-2.5, 3.0, 3.1, 3), (2.7, .9, 2.2, 4), (-.4, 4.6, 3.0, 5), (1.0, 4.9, 2.6, 6), (-1.6, -.1, .0, 7)): b and agac((x, y, 0), b, ('#6BA35C', '#7FB05E', '#5E9A66')[t % 3], tohum=t)
    [tepe((x, 9.5, -.3), 5.5, 2.6, k, None, 60, .05, t) for x, k, t in ((-4, '#7FA98C', 1), (3.4, '#94B89A', 2))]; kutu((-11, 10, 5), (60, .1, 24), parlayan('#A9D8EC', .85), 0, (0, 0, rad(48))); [kutu((x, .6, .22), (.05, .05, .45), m_('#F4EFE6'), .01) for x in ()]
    ISIK['pencere'] = False; ISIK['poz'] = .12; isaret(bas=(0, -.2, 1.55)); kamera((.02, -.05, 1.11), 4.35, 48, 5, 58, 2.6, isik_r=1.7); g = lamba((-4, -3, 6), (0, 0, .8), 4.2, 0, (1, .88, .70), 'SUN'); g.data.angle = .02


@sahne('uyku', kisi=True)
def _(c):
    kz = .555
    def pz(i): ky = -.10; el = lambda s: {'yon': (88, 87), 'yan': (.14, .02)}; return {'kalca': (ky, kz), 'govde': [-90, -90, -89, -84, -76, -72], 'ayak': {y: {'y': ky - i.bacak * .985, 'z': kz - .015, 'diz': (-.3, 1), 'acik': .05, 'egim': -62} for y in 'LR'}, 'kol': {y: el(1) for y in 'LR'}}
    i, _g = insan(c, pz); P = i.en_alt(); P = P[P[:, 1] < (.36 if c == 'e' else .30)]; oda('#2C3B66', zemin='7A5C44', arka=1.18, pencere=False, isi=1.25); yatak(dolu=P, ort='#4E6FA3', carsaf='#DAD8E0'); pencere(-.95, 1.17, 1.45, .7, .9, '#8FA6E8', 1.1, 'E4E6EE', '#5C6FA8')
    ay = kure(.075, (-1.02, 1.155, 1.60), m=parlayan('#FFF3CF', 6)); kutu((.82, .92, .26), (.42, .40, .52), ahsap('8A5A34', (14, 1.2, 14)), .01); silindir((.86, .98, .52), (.86, .98, .70), .018, .012, metal('#D9B26A')); donel('ab', [(.11, .70), (.075, .90)], parlayan('#FFC98A', 2.2), 48).location = (.86, .98, 0); calar_saat((.72, .84, .52), 23, 5, 0, '#E8A23C')
    isaret(yastik=(0, .74, .8)); kamera((.08, .16, .66), 3.0, 36, 30, 60, 3, isik_r=1.3, gece=True, duvar_y=1.18)


@sahne('sabah-yatak')
def _():
    oda('#E9C9A0', zemin='C9A57C', arka=1.18, isi=1.1); yatak(ort='#6E9FC4'); pencere(-.70, 1.17, 1.35, .95, 1.15, '#CDEBFA', 2.2); kutu((.86, .92, .26), (.42, .40, .52), ahsap('B98555', (14, 1.2, 14)), .01); calar_saat((.80, .84, .52), 7, 0, -10, '#E8684A'); saksi((1.0, 1.0, .52), 1.1); isaret(saat=(.80, .8, .6)); kamera((.26, .46, .78), 2.4, 20, 20, 56, 3, isik_r=1.3, duvar_y=1.18)

@sahne('calar-saat')
def _():
    studyo('#D98E6A', arka=.45, isi=1.05); calar_saat((-.02, 0, 0), 7, 0, -8, '#2F7F86'); fincan((.13, .03, 0), '#F4EFE6'); defter((-.16, .05, 0), 14); saksi((.25, .22, 0), .7); isaret(saat=(-.02, -.05, .063)); kamera((0, 0, .066), .60, 0, 9, 58, 3)


def _otur_masa(c, kolL, kolR, renk, **k):
    i, _g = insan(c, lambda i: otur(i, .46, {'L': kolL, 'R': kolR}, **k)); oda(renk, arka=1.35, zemin='B98B5E'); kutu((0, -.62, .72), (1.7, .70, .035), ahsap('B07B4A', (1.2, 14, 14)), .008); uret.sandalye(.03, .46); return i

@sahne('nabiz', kisi=True)
def _(c):
    i = _otur_masa(c, {'hedef': (.115, -.52, .768), 'dirsek': (.9, .2, -.3), 'el': ((-1, -.05, 0), (0, 0, 1)), 'kavra': 14}, {'hedef': (-.055, -.47, .865), 'dirsek': (.9, .1, -.3), 'el': ((-.78, -.18, -.60), (.60, 0, -.78)), 'kavra': 14}, '#7FA08A', govde=(4, 5, 5, 6, 10, 14)); p = i.nokta('L Hand'); isaret(bilek=tuple(p)); saksi((.62, -.45, .738), 1.1); kamera((p.x + .0, p.y + .06, p.z + .10), 1.02, 0, 26, 60, 3, isik_r=.8, duvar_y=1.35)

@sahne('tansiyon', kisi=True)
def _(c):
    i = _otur_masa(c, {'hedef': (.34, -.56, .775), 'dirsek': (.7, .2, -.5), 'el': ((.1, -1, 0), (0, 0, 1)), 'kavra': 16}, {'hedef': (-.18, -.42, .775), 'dirsek': (.8, .3, -.4), 'el': ((.3, -1, 0), (0, 0, -1)), 'kavra': 10}, '#5E8CA8', govde=(-3, -2, 0, 0, 0, 2)); a, b = i.nokta('L UpperArm'), i.nokta('L Forearm'); q0, q1 = a.lerp(b, .38), a.lerp(b, .88); r = .062 if c == 'e' else .050; m = mal('mn', hx('#2F5F8F'), puruz=.85, kab=[('gurultu', 400, .5)]); g = donel('mans', [(r - .008, 0), (r, .004), (r + .004, .05), (r, (q1 - q0).length - .004), (r - .008, (q1 - q0).length)], m, 64); g.rotation_mode = 'QUATERNION'; g.rotation_quaternion = V((0, 0, 1)).rotation_difference((q1 - q0).normalized()); g.location = q0
    cz = kutu((-.02, -.70, .775), (.20, .13, .055), mal('cz', hx('#F3F1EC'), puruz=.35, cila=.4), .014); e = kutu((-.045, -.715, .8035), (.105, .075, .003), mal('ek', hx('#10151F'), puruz=.08, cila=1), .001); kutu((.058, -.715, .8045), (.030, .030, .005), mal('dg', hx('#E8684A'), puruz=.4), .003); tup('hr', [tuple(q1.lerp(V((.09, -.68, .775)), t) + V((.05 * sin(pi * t), 0, -.10 * sin(pi * t) * (1 - t)))) for t in np.linspace(0, 1, 40)], .0042, m_('#3A3F4A', .6), 12, 3)
    isaret(ekran=(-.045, -.76, .80), mans=tuple(q0.lerp(q1, .5)), kalp=(.03, -.12, 1.17 if c == 'e' else 1.09)); saksi((-1.0, .9, 0), 2.6); kamera((.09, -.30, 1.06), 2.10, 14, 12, 60, 2.8, isik_r=1.2, duvar_y=1.35)

@sahne('dinlen', kisi=True)
def _(c):
    kl = lambda s: {'hedef': (s * .11, -.36, .60), 'dirsek': (.7, .3, -.4), 'el': ((-.25, -1, -.05), (0, 0, -1)), 'kavra': 8}; i, _g = insan(c, lambda i: otur(i, .46, {'L': kl(1), 'R': kl(-1)}, govde=(-6, -4, -2, 0, 2, 2))); oda('#8FB0A2', arka=1.0); uret.sandalye(.03, .46); saat((.62, .985, 1.62), .15, 8, 0); saksi((-.85, .55, 0), 3.0, '#EFE6D6'); kutu((.72, .30, .27), (.42, .38, .54), ahsap('B07B4A', (14, 1.2, 14)), .01); bardak((.72, .22, .54), 'su', .055); isaret(saat=(.62, .98, 1.62)); kamera((.10, -.05, .97), 3.55, 18, 7, 60, 3, isik_r=1.6, duvar_y=1.0)


@sahne('insan-olcu', kisi=True)
def _(c):
    i, _g = insan(c, lambda i: dur(i, {'L': YAN, 'R': YAN})); n = lambda a: i.nokta(a); zb = n('Neck').z + (.004 if c == 'e' else .012); bel = n('Spine1').z - .01; kar = n('Spine').z - .02; kal = n('L Thigh').z - .035; oda('#4F6F9A', arka=.85, zemin='B98B5E')
    L = [('boyun', zb, .10), ('bel', bel, .20)] + ([('kalca', kal, .22)] if c == 'k' else [('karin', kar - .02, .21)])
    for ad, z, g in L: _h, r = beden_halka(i, z, gen=g); isaret(**{ad: (r, -.02, z)})
    isaret(tepe=(0, 0, i.en_alt()[:, 2].max()), taban=(0, 0, 0)); saksi((-.95, .35, 0), 2.7, '#EFE6D6'); kamera((.10, 0, 1.34 if c == 'e' else 1.27), 3.2, 0, 3, 60, 3, isik_r=1.6, duvar_y=.85)

@sahne('insan-boy', kisi=True)
def _(c):
    i, _g = insan(c, lambda i: dur(i, {'L': YAN, 'R': YAN})); oda('#3E7A72', arka=.60, zemin='B98B5E'); bel = i.nokta('Spine1').z - .01; _h, r = beden_halka(i, bel, gen=.2); tz = float(i.en_alt()[:, 2].max()); kutu((-.46, .585, .95), (.11, .018, 1.9), ahsap('E0B982', (14, 14, 1.2)), .004)
    for k in range(38): w = .055 if k % 10 == 0 else .040 if k % 5 == 0 else .024; kutu((-.515 + w / 2 + .004, .574, .05 * k + .02), (w, .002, .0045), m_('#3A2A1C'), 0)
    isaret(tepe=(-.40, .57, tz), taban=(-.40, .57, 0), bel=(r, -.02, bel)); kamera((-.02, 0, 1.08), 4.75, 0, 3, 62, 4, isik_r=1.7, duvar_y=.60)

@sahne('foto-poz', kisi=True)
def _(c):
    for x, a in ((-.62, 0), (0, 90), (.62, 180)): i, _g = insan(c, lambda i: dur(i, {'L': {'yon': (2, 6), 'yan': (.18, .12)}, 'R': {'yon': (2, 6), 'yan': (.18, .12)}}), (x, 0, 0), a)
    oda('#B9A5C9', arka=.85, zemin='C9A57C'); isaret(on=(-.62, -.1, 0), yan=(0, -.1, 0), arka=(.62, -.1, 0), **{'o' + s: (.62 - i.nokta(s + ' UpperArm').x * 1.18, -.1, i.nokta(s + ' UpperArm').z + .035) for s in 'LR'}, kemer=(-.01, -.16, i.nokta('Spine').z - .075), yer=(-.01, -.16, 0)); kamera((0, 0, 1.11), 4.62, 0, 4, 60, 4, isik_r=1.8, duvar_y=.85)

@sahne('foto-hizala', kisi=True)
def _(c):
    i, _g = insan(c, lambda i: dur(i, {'L': {'yon': (2, 6), 'yan': (.18, .12)}, 'R': {'yon': (2, 6), 'yan': (.18, .12)}})); P = i.en_alt(); n = lambda a: i.nokta(a)
    en = lambda z: float(abs(P[(abs(P[:, 2] - z) < .035) & (abs(P[:, 0]) < .20)][:, 0]).max()); bz, kz = n('Spine1').z - .01, n('Spine').z - .075
    isaret(omuz=tuple(n('L UpperArm') + V((.035, -.08, .045))), dirsek=tuple(n('L Forearm') + V((.02, -.08, 0))), bilek=tuple(n('L Hand') + V((.012, -.08, 0))), **{a + s: (k * en(z), -.08, z) for a, z in (('bel', bz), ('kemer', kz)) for s, k in (('1', -1), ('2', 1))}); oda('#D9A28A', arka=.75, zemin='B98B5E'); saksi((-.85, .35, 0), 2.6, '#EFE6D6'); isaret(tepe=(0, 0, 1.82 if c == 'e' else 1.72), taban=(0, 0, 0), sol=(-.36, 0, .9), sag=(.36, 0, .9)); kamera((0, 0, 1.10), 4.55, 0, 3, 60, 4, isik_r=1.7, duvar_y=.75)

@sahne('insan-enerji', kisi=True)
def _(c):
    kl = {'hedef': (.215, -.10, 1.0 if c == 'e' else .97), 'dirsek': (1, .5, .1), 'el': ((-.75, -.5, -.4), (-.5, .85, 0)), 'kavra': 14}; i, _g = insan(c, lambda i: dur(i, {'L': {**kl}, 'R': {**kl, 'hedef': (-kl['hedef'][0],) + kl['hedef'][1:]}}, x=.05), (-.40, 0, 0), 8); oda('#D98A4A', arka=.80, zemin='B98B5E'); saksi((-1.15, .35, 0), 2.4, '#EFE6D6'); isaret(o=(.45, 0, 1.1)); kamera((0, 0, 1.41 if c == 'e' else 1.33), 2.75, 0, 3, 60, 3, isik_r=1.5, duvar_y=.80)

@sahne('kas', kisi=True)
def _(c):
    om = 1.44 if c == 'e' else 1.36; kl = lambda s: {'hedef': (s * (.36 if c == 'e' else .33), -.10, om + .24), 'dirsek': (1, -.05, -.05), 'el': ((-.35, .1, .9), (-.8, .3, 0)), 'kavra': 80}; i, _g = insan(c, lambda i: dur(i, {'L': kl(1), 'R': kl(-1)}, x=.04)); oda('#3F5E8C', arka=.80, zemin='B98B5E'); isaret(kol=tuple(i.nokta('L UpperArm').lerp(i.nokta('L Forearm'), .5)), bas=(0, 0, 1.8)); kamera((0, 0, 1.43 if c == 'e' else 1.35), 2.45, 0, 2, 60, 3, isik_r=1.35, duvar_y=.80)

@sahne('ic-bacak', kisi=True)
def _(c):
    i, _g = insan(c, lambda i: dur(i, {'L': YAN, 'R': YAN}, x=.045)); oda('#C98A5A', arka=.42, zemin='B98B5E'); kz = i.nokta('L Thigh').z - (.085 if c == 'e' else .075); k = kutu((0, -.02, kz - .10), (.026, .15, .20), m_('#2F7F86', .6), .003); isaret(ust=(0, -.12, kz), taban=(0, -.12, 0)); kamera((.05, 0, .60), 2.9, 0, 6, 60, 4, isik_r=1.4, duvar_y=.42)

@sahne('ayakkabi')
def _():
    oda('#5E8F86', arka=.55, zemin='C9A57C'); L = ayakkabi('e'); L[0].location = (.10, -.02, 0); L[0].rotation_euler.z = rad(-52); L[1].location = (-.08, .06, 0); L[1].rotation_euler.z = rad(-66); kutu((.0, .06, .003), (.72, .46, .008), kumas('#D9B98A', '#C9A06A', 200, 1), .003); saksi((-.46, .32, 0), 1.6, '#EFE6D6'); isaret(a=(0, -.2, 0)); kamera((.02, 0, .11), 1.35, 6, 14, 58, 2.8, isik_r=.8, duvar_y=.55)


def _banyo(duvar='#7FB0B8', zemin='#F1EEE6', arka=.62):
    k = mal('fy', hx(zemin), hx('#E3DDD0'), 12, puruz=.22, cila=.5)
    for x in range(-5, 6):
        for y in range(-5, 5): kutu((x * .202, y * .202, -.005), (.198, .198, .010), k, .003)
    kutu((0, 0, -.014), (4, 4, .012), m_('#BDB6A8', .9), 0); d = kutu((0, arka + .06, 1.0), (5, .1, 3.0), mal('duvar', hx(duvar), puruz=.9, kab=[('gurultu', 9, .25)]), 0); d.name = 'duvar'; kutu((0, arka + .004, .05), (5, .014, .10), duz('sp', 'F6F4EF', .5), .003); ISIK['pencere'] = True

@sahne('tarti')
def _():
    _banyo(); tarti((0, 0, 0)); bez(.34, .20, (-.40, .16, 0), 16, '#F2EADA', serit='#E8845E', kirisik=.02); saksi((.42, .30, 0), 1.6, '#EFE6D6'); isaret(ekran=(0, .108, .036), a=(-.054, .13, .036), b=(.054, .086, .036)); kamera((0, .03, .02), 1.15, 0, 44, 58, 5, isik_r=.62)

@sahne('tarti-zemin')
def _():
    _banyo('#C98A5A'); h = levha('hali', dis_dik(.50, .56, .04, 300, .004), .034, .014, lambda x, y: .010 * noise.noise(V((x * 22, y * 22, 1))) + .004 * noise.noise(V((x * 90, y * 90, 2))), m=mal('hl', hx('#B8506A'), hx('#9A3E58'), 90, puruz=1, tuy=1, kab=[('gurultu', 900, 1), ('voronoi', 700, 1)]), nr=110, kenar_k=0); h.location = (.29, 0, 0); tarti((-.27, 0, 0), en=.27); tarti((.29, 0, .028), en=.27, egim=(3, 7)); isaret(sert=(-.27, -.16, 0), hali=(.29, -.16, .03)); kamera((0, .0, .02), 1.62, 0, 40, 55, 5, isik_r=.65)

@sahne('tarti-mezura')
def _():
    _banyo('#8A7FB8'); tarti((-.06, .03, 0), 8); mezura_rulo((.20, -.05, 0), -14, .16, en=.026); L = ayakkabi('k') if 0 else None; saksi((-.42, .30, 0), 1.6, '#EFE6D6'); isaret(ekran=(-.075, .135, .036)); kamera((.03, .02, .03), 1.05, 0, 34, 58, 4, isik_r=.6)

@sahne('mezura')
def _():
    studyo('#5B4A7E', arka=.45); mezura_rulo((-.04, .0, 0), 0, .20, en=.026); defter((-.17, .10, 0), 16, renk='#C2694A'); kalem((.05, -.085, 0), 12); saksi((.25, .20, 0), .7); isaret(m=(0, 0, .03)); kamera((.015, .0, .035), .60, 0, 22, 58, 3.4)

@sahne('kiyafet')
def _():
    oda('#7FA08A', arka=.30, zemin='B98B5E'); kutu((0, .10, 1.62), (1.3, .03, .04), ahsap('8A5A34', (1.2, 14, 14)), .006); tisort((-.30, .10, 1.215), 1.0, '#E8A23C'); tisort((.36, .11, 1.215), 1.0, '#5B8FB9', 4); kutu((.0, -.10, .42), (1.5, .40, .84), ahsap('B98555', (1.2, 14, 14)), .01); saat((.03, .285, 1.42), .10, 7, 0) if 0 else None; tarti((-.02, -.12, .84), en=.0001) if 0 else None; saksi((.52, -.10, .84), 1.2); isaret(t=(-.30, .06, 1.2)); kamera((.02, 0, 1.20), 1.75, 0, 5, 58, 3.4, isik_r=1.0, duvar_y=.30)

@sahne('kot-kemer')
def _():
    studyo('#C2694A', arka=.5); kot((-.05, .03, 0), 6); kemer((.165, -.045, 0), 20); isaret(kot=(-.05, -.08, .05), kemer=(.165, -.11, 0)); kamera((.03, .01, .035), .72, 0, 30, 57, 4)

@sahne('gomlek-olcu')
def _():
    oda('#5E8F86', arka=.30, zemin='B98B5E'); kutu((0, .10, 1.62), (1.3, .03, .04), ahsap('8A5A34', (1.2, 14, 14)), .006); tisort((0, .10, 1.215), 1.25, '#F1ECE2'); isaret(omuzS=(-.24, .06, 1.55), omuzD=(.24, .06, 1.55), yakaU=(0, .06, 1.565), etek=(0, .06, .86), kolU=(.36, .06, 1.38), gogusS=(-.22, .06, 1.36), gogusD=(.22, .06, 1.36)); kamera((0, 0, 1.22), 1.95, 0, 2, 58, 4, isik_r=1.1, duvar_y=.30)
