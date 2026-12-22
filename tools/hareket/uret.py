"""Ev antrenmanı kliplerinin kareleri (Blender bpy, Cycles CPU). Karakterler Microsoft Rocketbox (MIT); depoya girmez, indir.sh çeker.

  python3 tools/hareket/uret.py <cins e|k> <hareket> <kareler: hepsi | 0,12 | 0-59> <en px> <örnek> <çıktı klasörü> [--fps 24] [--tur temiz|kas] [--yakin az,yk,y,z,görüş,kayma]

Pozlar yan düzlemde ters kinematikle kurulur: ayak ve el dayandığı yerde sabit kalır, gövde açıları anahtar karelerden
yumuşak geçişle gelir. Eksen: yüz -y yönüne bakar, +x karakterin solu (kameraya yakın yan), z yukarı. Açı: 0 aşağı, 90 öne,
180 yukarı. Gövde eğimi: + öne. Çalışan kaslar dinlenme pozundaki beden koordinatlarıyla çizilir (UYLUK/KOL/GOVDE_KAS),
parlaklığı hareketin zorlandığı anda artar (caba). Zamanlar js/hareketAnlatim.js ile aynı olmalı.
"""
import bpy, sys, math, os, re, numpy as np
from mathutils import Matrix, Vector
RB = os.environ.get('ROCKETBOX', '/home/claude/microsoft/microsoft-rocketbox') + '/Assets/Avatars/Professions/'
KAR = {'k': ('Sports_Female_02', 'f013'), 'e': ('Sports_Male_04', 'm026')}
B = 'Bip01 '
V = Vector


def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c) + (1,)


def ease(x):
    x = max(0, min(1, x))
    return x * x * x * (x * (6 * x - 15) + 10)


def lerp(a, b, t):
    return a + (b - a) * t


def egri(t, *ks):
    if t <= ks[0][0]:
        return ks[0][1]
    for (t0, v0), (t1, v1) in zip(ks, ks[1:]):
        if t <= t1:
            return lerp(v0, v1, ease((t - t0) / (t1 - t0)))
    return ks[-1][1]


def X(a):
    return Matrix.Rotation(math.radians(a), 3, 'X')


def yn(a, lat=0.0):
    r = math.radians(a)
    return V((lat, -math.sin(r), -math.cos(r))).normalized()


def cer(z, x):
    z = z.normalized(); y = z.cross(x).normalized(); x = y.cross(z)
    return Matrix((x, y, z)).transposed()


# ------------------------------------------------------------------ karakter
class Insan:
    def __init__(s, cins):
        ad, kod = KAR[cins]; s.cins = cins; s.tex = RB + ad + '/Textures/' + kod
        bpy.ops.import_scene.fbx(filepath=RB + ad + '/Export/' + ad + '.fbx')
        s.arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); s.mesh = next(o for o in bpy.data.objects if o.type == 'MESH')
        if s.arm.animation_data: s.arm.animation_data_clear()
        for pb in s.arm.pose.bones: pb.matrix_basis = Matrix()
        bpy.context.view_layer.update()
        s.W = s.arm.matrix_world.copy(); s.Wi = s.W.inverted()
        s.rest = {b.name: (s.W @ b.matrix_local) for b in s.arm.data.bones}
        s.h = {k: m.translation.copy() for k, m in s.rest.items()}
        s.sira = []
        def gez(b):
            s.sira.append(b)
            for c in b.children: gez(c)
        for b in s.arm.data.bones:
            if not b.parent: gez(b)
        for p in s.mesh.data.polygons: p.use_smooth = True
        s.koordinat()
        sub = s.mesh.modifiers.new('sub', 'SUBSURF'); sub.levels = 0; sub.render_levels = 1
        h = s.h
        s.kalca0 = (h[B + 'L Thigh'] + h[B + 'R Thigh']) / 2
        s.L1 = (h[B + 'L Thigh'] - h[B + 'L Calf']).length; s.L2 = (h[B + 'L Calf'] - h[B + 'L Foot']).length
        s.K1 = (h[B + 'L UpperArm'] - h[B + 'L Forearm']).length; s.K2 = (h[B + 'L Forearm'] - h[B + 'L Hand']).length
        s.bacak = s.L1 + s.L2; s.kol = s.K1 + s.K2
        s.el0 = {}
        for yan, sx in (('L', 1), ('R', -1)):
            F = (h[B + yan + ' Finger2'] - h[B + yan + ' Hand']).normalized(); Ti = h[B + yan + ' Finger1'] - h[B + yan + ' Finger3']
            P = F.cross(Ti).normalized() * (1 if yan == 'L' else -1)
            s.el0[yan] = (F, P)

    def koordinat(s):
        me = s.mesh.data; M = s.mesh.matrix_world; n = len(me.vertices); R3 = M.to_3x3()
        a = {k: np.zeros(n, np.float32) for k in ('u', 'tc', 'ts', 'ge', 'ku', 'kc', 'ks', 'kg', 'gx', 'gz', 'gn', 'gg')}
        gr = {g.index: g.name for g in s.mesh.vertex_groups}
        zb, zt = s.h[B + 'Pelvis'].z, s.h[B + 'Neck'].z
        for v in me.vertices:
            p = M @ v.co; nn = (R3 @ v.normal).normalized(); sx = 1 if p.x > 0 else -1; y = 'L' if sx > 0 else 'R'; i = v.index
            kw = sum(g.weight for g in v.groups if any(k in gr[g.group] for k in ('Arm', 'Hand', 'Finger', 'Forearm')))
            bw = sum(g.weight for g in v.groups if 'Head' in gr[g.group] or 'M' == gr[g.group][-1:])
            H, K = s.h[B + y + ' Thigh'], s.h[B + y + ' Calf']
            q = (p - H).dot((K - H).normalized()) / (K - H).length; d = p - H.lerp(K, max(-.1, min(1.05, q)))
            a['u'][i] = q; a['tc'][i] = -d.y / .08; a['ts'][i] = d.x * sx / .08; a['ge'][i] = 1 if kw < .3 and -.6 < q < 1.3 and p.z > .3 else 0
            O, D = s.h[B + y + ' UpperArm'], s.h[B + y + ' Forearm']; ax = (D - O).normalized()
            q = (p - O).dot(ax) / (D - O).length; d = p - (O + ax * (q * (D - O).length)); dis = V((0, 1, 0)).cross(ax) * -1
            if dis.x * sx < 0: dis = -dis
            a['ku'][i] = q; a['kc'][i] = -d.y / .05; a['ks'][i] = d.dot(dis.normalized()) / .05; a['kg'][i] = min(1, kw * 1.6) if -.35 < q < 1.3 else 0
            a['gx'][i] = abs(p.x); a['gz'][i] = (p.z - zb) / (zt - zb); a['gn'][i] = -nn.y; a['gg'][i] = max(0, 1 - kw * 1.8) if zb - .05 < p.z < zt + .03 else 0
        for k, x in a.items(): me.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', x)

    # ---- ileri kinematik (dünya dönüşleri)
    def zincir(s, T, G={}):
        D = {}
        for b in s.sira:
            d = D[b.parent.name].copy() if b.parent else Matrix()
            h = s.h[b.name]
            if b.name in T:
                R, bas = T[b.name]
                d = Matrix.Translation(d @ h if bas is None else bas) @ R.to_4x4() @ Matrix.Translation(-h)
            elif b.name in G:
                d = d @ Matrix.Translation(h) @ G[b.name].to_4x4() @ Matrix.Translation(-h)
            D[b.name] = d
        return D

    def poz(s, P):
        h = s.h; T = {}; G = {}
        g = P['govde']; kal = V((0, P['kalca'][0], P['kalca'][1])); Rp = X(g[0])
        T[B + 'Pelvis'] = (Rp, kal + Rp @ (h[B + 'Pelvis'] - s.kalca0))
        burk = Matrix.Rotation(math.radians(P.get('burk', 0)), 3, 'Z')
        for n, a, k in zip(('Spine', 'Spine1', 'Spine2', 'Neck', 'Head'), g[1:], (.3, .7, 1, .6, .2)):
            T[B + n] = (X(a) @ Matrix.Rotation(math.radians(P.get('burk', 0) * k), 3, 'Z'), None)
        for yan, sx in (('L', 1), ('R', -1)):
            hj, kj, aj = (h[B + yan + e] for e in (' Thigh', ' Calf', ' Foot'))
            H = kal + Rp @ (hj - s.kalca0); ay = P['ayak'][yan]
            if 'top' in ay:  # parmak ucu sabit, topuk ay['kalk'] derece kalkık
                top = V((0, h[B + yan + ' Toe0'].y, .0)); A = V((aj.x + sx * ay.get('x', 0), ay['top'], ay.get('z', 0))) + X(ay['kalk']) @ (V((0, aj.y, aj.z)) - top); fp = ay['kalk']
            else:
                A = V((aj.x + sx * ay.get('x', 0), ay['y'], ay['z'] if 'z' in ay else aj.z)); fp = ay.get('egim', 0)
            d = A - H; L = min(max(d.length, .1), s.bacak - .0006); u = d.normalized()
            a = math.acos(max(-1, min(1, (s.L1 ** 2 + L * L - s.L2 ** 2) / (2 * s.L1 * L))))
            on = V((sx * ay.get('acik', .13), *ay.get('diz', (-1, 0)))); w = (on - u * on.dot(u)).normalized()
            K = H + (u * math.cos(a) + w * math.sin(a)) * s.L1; A = K + (A - K).normalized() * s.L2
            T[B + yan + ' Thigh'] = ((kj - hj).normalized().rotation_difference((K - H).normalized()).to_matrix(), H)
            T[B + yan + ' Calf'] = ((aj - kj).normalized().rotation_difference((A - K).normalized()).to_matrix(), K)
            T[B + yan + ' Foot'] = (X(fp), A); T[B + yan + ' Toe0'] = (X(ay.get('parmak', 0 if 'top' in ay else fp)), None)
        s.D = D = s.zincir(T, G)
        for yan, sx in (('L', 1), ('R', -1)):
            k = P['kol'][yan]
            if 'omuz' in k:  # köprücük: + öne/yukarı itiş (derece)
                G[B + yan + ' Clavicle'] = Matrix.Rotation(math.radians(sx * -k['omuz']), 3, 'Z')
                D = s.zincir(T, G)
            u0, f0, e0 = (h[B + yan + e] for e in (' UpperArm', ' Forearm', ' Hand')); S = D[B + yan + ' UpperArm'] @ u0
            if 'hedef' in k:
                W = V(k['hedef']); d = W - S; L = min(d.length, s.kol - .0008); u = d.normalized()
                a = math.acos(max(-1, min(1, (s.K1 ** 2 + L * L - s.K2 ** 2) / (2 * s.K1 * L))))
                e = V(k['dirsek']); e.x *= sx; w = (e - u * e.dot(u)).normalized(); E = S + (u * math.cos(a) + w * math.sin(a)) * s.K1
                du, df = (E - S).normalized(), (W - E).normalized(); hn = w.cross(u)
            else:
                a, b = k['yon']; la, lb = k.get('yan', (.16, .06)); du, df = yn(a, sx * la), yn(b, sx * lb)
                r = math.radians((a + b) / 2); hn = V((0, math.cos(r), -math.sin(r))).cross(yn((a + b) / 2))
                c = du.cross(df)
                if c.length > .25: hn = c
            r, rf = f0 - u0, e0 - f0; nrm = r.cross(rf)
            Ru = cer(du, hn) @ cer(r, nrm).transposed(); Rf = cer(df, hn) @ cer(rf, nrm).transposed(); Rh = Rf
            if 'el' in k:  # (parmak yönü, avuç yönü)
                F, Pn = V(k['el'][0]), V(k['el'][1]); F.x *= sx; Pn.x *= sx
                Rh = cer(F, Pn) @ cer(*s.el0[yan]).transposed()
                # bükülmenin yarısı ön kola: bilekte burulma olmasın
                q = (Rh @ Rf.transposed()).to_quaternion(); pr = V((q.x, q.y, q.z)).dot(df); tw = 2 * math.atan2(pr, q.w)
                tw = (tw + math.pi) % (2 * math.pi) - math.pi
                Rf = Matrix.Rotation(tw * .5, 3, df) @ Rf
            T[B + yan + ' UpperArm'] = (Ru, None); T[B + yan + ' Forearm'] = (Rf, None); T[B + yan + ' Hand'] = (Rh, None)
            F0, P0 = s.el0[yan]; ek = F0.cross(P0).normalized(); kv = k.get('kavra', 12)
            for f in '1234':
                for b, o in (('', .8), ('1', 1.2), ('2', .9)):
                    G[B + f'{yan} Finger{f}{b}'] = Matrix.Rotation(math.radians(kv * o), 3, ek)
        D = s.D = s.zincir(T, G)
        for b in s.sira:
            pm = s.Wi @ D[b.name] @ s.rest[b.name]
            if b.parent:
                pp = s.Wi @ D[b.parent.name] @ s.rest[b.parent.name]
                bas = (b.parent.matrix_local.inverted() @ b.matrix_local).inverted() @ pp.inverted() @ pm
            else: bas = b.matrix_local.inverted() @ pm
            s.arm.pose.bones[b.name].matrix_basis = bas

    def nokta(s, ad): return s.D[B + ad] @ s.h[B + ad]

    def en_alt(s):
        bpy.context.view_layer.update(); ev = s.mesh.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.to_mesh()
        v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', v); ev.to_mesh_clear(); M = np.array(s.mesh.matrix_world)
        return v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]


# ------------------------------------------------------------------ kaslar
# Her kas kümesi anatomideki sınırıyla: komşu başlar bitişik, aralarında ince oluk; dış kenar kumaşa yumuşak geçer; lifler
# gerçek yönünde (düz bacak çift kanatlı, dış baş aşağı-içe, iç baş aşağı-dışa, kalça kası dışa-aşağı, göğüs ve sırt koltuk
# altına toplanır). Koordinat dinlenme pozunda bedene bağlı olduğu için kas hareketle birlikte uzar ve kısalır.
# Kaynak: docs/bilim/HAREKET_ANLATIM.md (OpenStax Anatomy & Physiology 2e, 11. bölüm şekilleriyle karşılaştırıldı).
class D:
    """Blender Math düğümleri için işleç kısayolu."""
    nt = None
    def __init__(z, v): z.v = v
    def o(z, op, k=0):
        x = D.nt.nodes.new('ShaderNodeMath'); x.operation = op
        for i, q in enumerate((z.v, k.v if isinstance(k, D) else k)):
            if isinstance(q, (int, float)): x.inputs[i].default_value = q
            else: D.nt.links.new(q, x.inputs[i])
        return D(x.outputs[0])
    __add__ = __radd__ = lambda z, k: z.o('ADD', k); __sub__ = lambda z, k: z.o('SUBTRACT', k); __mul__ = __rmul__ = lambda z, k: z.o('MULTIPLY', k); __truediv__ = lambda z, k: z.o('DIVIDE', k)
    __rsub__ = lambda z, k: z * -1 + k; __neg__ = lambda z: z * -1
    mx = lambda z, k: z.o('MAXIMUM', k); mn = lambda z, k: z.o('MINIMUM', k); us = lambda z, k: z.o('POWER', k); sin = lambda z: z.o('SINE'); mut = lambda z: z.o('ABSOLUTE'); ar = lambda z: z.mx(0).mn(1)
    def yum(z, a0, a1): q = ((z - a0) / (a1 - a0)).ar(); return q * q * (3 - q * 2)
    def yay(z, a0, a1, us=.6): return (((z - a0) / (a1 - a0)).mx(.001).mn(.999) * math.pi).sin().mx(.001).us(us)


def at(n): a = D.nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = n; return D(a.outputs['Fac'])
def aci_fark(a, m): d = a - m; return d - (d / 360 + .5).o('FLOOR') * 360


class Kaslar:
    """Kümeleri biriktirir: ort (örtü), yuk (kabartı), lif, ten (kiriş), hepsi 0-1."""
    def __init__(z, cins): z.c = cins; z.ort = z.yuk = z.lif = z.ten = None
    def ekle(z, e, faz, ortu, ten, guc, ic=(1, 1)):
        """e: kas eninde -1..1; ic: (e<0, e>0) yanında oluk mu (1) yoksa yumuşak dış kenar mı (0)."""
        r = e.mut(); keskin = r.yum(1.0, .90); yumusak = r.yum(1.0, .52); sag = e.yum(-.01, .01)
        k = lambda i: keskin if i else yumusak
        m = (k(ic[0]) * (1 - sag) + k(ic[1]) * sag) * ortu; h = (1 - r * r).mx(0).us(.5) * m; l = (faz.sin() * .5 + .5) * m; t = (ten if isinstance(ten, D) else D(ten) * 1) * m; m = m * guc
        if z.ort is None: z.ort, z.yuk, z.lif, z.ten = m, h, l, t
        else: z.ort, z.yuk, z.lif, z.ten = z.ort.mx(m), z.yuk.mx(h), z.lif.mx(l), z.ten.mx(t)
    def uyluk(z): return at('u'), at('ts').o('ARCTAN2', at('tc')) * 57.2958, at('ge').yum(.4, .9)
    def kol(z): return at('ku'), at('ks').o('ARCTAN2', at('kc')) * 57.2958, at('kg').yum(.4, .9)
    def on_bacak(z, g):
        U, T, M = z.uyluk(); y = U.yay(.0, .94, .55); bl, bm = 6 + y * 25, 3 - y * 23
        z.ekle((T - (bl + bm) / 2) / ((bl - bm) / 2).mx(1), ((T - (bl + bm) / 2) / ((bl - bm) / 2).mx(1)).mut() * 9 + U * 75, M * U.yum(.02, .16) * U.yum(.93, .84), U.yum(.70, .88), g)
        o = bl + U.yay(-.02, .99, .5) * 78; e = (T - bl) / (o - bl).mx(1) * 2 - 1; z.ekle(e, e * 11 + U * 62, M * U.yum(.06, .20) * U.yum(.97, .86), U.yum(.80, .94) * .8, g, (1, 0))
        v = ((U - .30) / .70).ar().us(1.5); ic = bm - (v * .97 + .001).yay(0, 1, .62) * 74; e = (bm - T) / (bm - ic).mx(1) * 2 - 1; z.ekle(e, e * 9 - U * 66, M * U.yum(.34, .50) * U.yum(.985, .90), U.yum(.88, .97) * .8, g, (1, 0))
    def kalca(z, g):
        U, T, M = z.uyluk(); t = aci_fark(T, 146) / 66; v = (U + .07) / .285; r = (t * t + v * v).us(.5); ok = r.yum(1.0, .62)
        z.ekle(t * .001, t * 15 + v * 13, M * ok, 0, g); z.yuk = z.yuk.mx((1 - r * r).mx(0).us(.5) * M * ok)
    def arka_bacak(z, g):
        U, T, M = z.uyluk(); y = U.yay(.04, .99, .5)
        for m, w, s, i in ((150, 30, 1, (0, 1)), (-157, 30, -1, (0, 1))):
            e = aci_fark(T, m) / (y * w).mx(1); z.ekle(e, e * 12 + U * 26 * s, M * U.yum(.12, .28) * U.yum(.97, .84), U.yum(.74, .92) * .8, g, (0, 1) if m > 0 else (1, 0))
    def triseps(z, g):
        U, T, M = z.kol(); y = U.yay(.0, 1.02, .5)
        for m, i in ((146, (0, 1)), (-146, (1, 0))):
            e = aci_fark(T, m) / (y * 36).mx(1); z.ekle(e, e * 10 + U * 40 * (1 if m > 0 else -1), M * U.yum(.10, .26) * U.yum(.99, .86), U.yum(.62, .86) * .9, g, i)
    def biseps(z, g):
        U, T, M = z.kol(); e = aci_fark(T, 0) / (U.yay(.12, 1.0, .6) * 48).mx(1); z.ekle(e, e * 12, M * U.yum(.20, .34) * U.yum(.97, .86), U.yum(.78, .93), g, (0, 0))
    def omuz(z, g):
        U, T, M = z.kol(); w = ((.52 - U) / .74).ar().us(.55) * 118; t = aci_fark(T, 82) / w.mx(1); o = M * U.yum(-.30, -.12) * U.yum(.50, .38)
        for a, b, i in ((-1, -.34, (0, 1)), (-.34, .34, (1, 1)), (.34, 1, (1, 0))): z.ekle((t - (a + b) / 2) / ((b - a) / 2), t * 26, o, U.yum(.34, .48) * .7, g, i)
    def yelpaze(z, m0, m1, ra, rb, don, k0, k1, on, g, sik=26):
        """Göğüs ve sırt: oval alan, lifler (k0, k1) noktasına toplanır. Boy birimi 0,5 m."""
        gx, gz, gn, gg = at('gx'), at('gz') * .5, at('gn'), at('gg'); cs, sn = math.cos(math.radians(don)), math.sin(math.radians(don)); dx, dz = gx - m0, gz - m1 * .5
        p, q = (dx * cs + dz * sn) / ra, (dz * cs - dx * sn) / rb; r = (p * p + q * q).us(.5); a = (gz - k1 * .5).o('ARCTAN2', k0 - gx)
        ok = r.yum(1.0, .66) * gg.yum(.35, .85) * (gn * on).yum(.0, .4) * gx.yum(.004, .016); z.ekle(p * .001, a * sik, ok, 0, g); z.yuk = z.yuk.mx((1 - r * r).mx(0).us(.5) * ok)
    def gogus(z, g): z.yelpaze(.085, .79 if z.c == 'k' else .77, .098, .062 if z.c == 'k' else .078, 14, .20, .84, 1, g)
    def sirt(z, g): z.yelpaze(.088, .52, .078, .155, 12, .19, .86, -1, g, 30); z.yelpaze(.052, .84, .055, .085, -24, .20, .90, -1, g * .8, 22)
    def karin(z, g):
        gx, gz, gn, gg = at('gx'), at('gz'), at('gn'), at('gg'); o = gg.yum(.35, .85) * gn.yum(.05, .45)
        for a, b in ((.05, .30), (.30, .45), (.45, .60)): z.ekle((gx - .037) / .036, gx * 260, o * gz.yum(a, a + .018) * gz.yum(b, b - .018), 0, g, (1, 1))
        e = (gx - .102) / .032; z.ekle(e, gx * 150 + gz * 60, gg.yum(.35, .85) * gn.yum(-.35, .1) * gz.yum(.08, .24) * gz.yum(.62, .44), 0, g * .7, (1, 0))
    def bel(z, g):
        gx, gz, gn, gg = at('gx'), at('gz'), at('gn'), at('gg'); e = (gx - .034) / .029; z.ekle(e, gx * 420 + gz * 6, gg.yum(.35, .85) * (gn * -1).yum(.1, .5) * gz.yum(-.12, .05) * gz.yum(.78, .5), gz.yum(.12, -.02) * .6, g, (1, 0))


def malzeme(ins, kaslar):
    """kaslar: {ad: güç} (1 asıl çalışan, ~0.5 yardımcı). 'guc' düğümü 0 iken görüntü kassız hâlin aynısıdır."""
    for sl in ins.mesh.material_slots:
        ad = sl.material.name; bol = 'body' if 'body' in ad else 'head' if 'head' in ad else 'opacity'
        m = bpy.data.materials.new('m_' + bol); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links; N_ = nt.nodes.new; D.nt = nt
        def resim(u, renksiz=False):
            t = N_('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{ins.tex}_{bol}_{u}.tga', check_existing=True)
            if renksiz: t.image.colorspace_settings.name = 'Non-Color'
            return t
        def mix(f, a, bb, tur='RGBA'):
            x = N_('ShaderNodeMix'); x.data_type = tur
            for v, k in ((f, 'Factor'), (a, 'A'), (bb, 'B')):
                q = next(q for q in x.inputs if q.name == k and q.enabled)
                if isinstance(v, (tuple, float)): q.default_value = v
                else: L.new(v.v if isinstance(v, D) else v, q)
            return next(q for q in x.outputs if q.enabled)
        out = N_('ShaderNodeOutputMaterial'); b = N_('ShaderNodeBsdfPrincipled'); L.new(b.outputs[0], out.inputs[0]); c = resim('color'); renk = c.outputs['Color']
        b.inputs['Specular IOR Level'].default_value = .35
        if bol == 'opacity': L.new(c.outputs['Alpha'], b.inputs['Alpha']); L.new(renk, b.inputs['Base Color']); sl.material = m; continue
        nn = N_('ShaderNodeNormalMap'); L.new(resim('normal', True).outputs[0], nn.inputs['Color'])
        mr = N_('ShaderNodeMapRange'); mr.inputs['From Max'].default_value = .5; mr.inputs['To Min'].default_value = .78; mr.inputs['To Max'].default_value = .42; L.new(resim('specular', True).outputs[0], mr.inputs[0])
        b.inputs['Subsurface Weight'].default_value = .12 if bol == 'head' else .06; b.inputs['Subsurface Radius'].default_value = (.02, .008, .004); b.inputs['Subsurface Scale'].default_value = .5
        if bol == 'head' or not kaslar: L.new(renk, b.inputs['Base Color']); L.new(nn.outputs[0], b.inputs['Normal']); L.new(mr.outputs[0], b.inputs['Roughness']); sl.material = m; continue
        K = Kaslar(ins.cins)
        for k, g in kaslar.items(): getattr(K, k)(g)
        gv = N_('ShaderNodeValue'); gv.name = 'guc'; gv.outputs[0].default_value = 1; ort = K.ort * D(gv.outputs[0])
        isi = N_('ShaderNodeValue'); isi.name = 'isi'; isi.outputs[0].default_value = 1  # kasılınca renk canlanır
        govde = (K.yuk * .78 + K.lif * .22).ar(); kir = mix(govde, srgb('5A1512'), srgb('D9543F')); kir = mix(D(isi.outputs[0]) * .55 * govde, kir, srgb('FF7A55')); kir = mix(K.ten * .75, kir, srgb('E8CDBD'))
        L.new(mix(ort * .94, renk, kir), b.inputs['Base Color']); L.new(mix(ort, mr.outputs[0], .40, 'FLOAT'), b.inputs['Roughness'])
        bp = N_('ShaderNodeBump'); bp.inputs['Distance'].default_value = .010; bp.inputs['Strength'].default_value = .75; L.new((ort * (K.yuk * .85 + K.lif * .10)).v, bp.inputs['Height']); L.new(nn.outputs[0], bp.inputs['Normal']); L.new(bp.outputs[0], b.inputs['Normal'])
        L.new(kir, b.inputs['Emission Color']); L.new((ort * govde * D(isi.outputs[0]) * .16).v, b.inputs['Emission Strength'])
        sl.material = m


# ------------------------------------------------------------------ eşya ve oda
def duz(ad, renk, rough=.6, ahsap=None):
    m = bpy.data.materials.new(ad); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = srgb(renk); b.inputs['Roughness'].default_value = rough
    if ahsap:
        w = nt.nodes.new('ShaderNodeTexNoise'); co = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = ahsap; w.inputs['Scale'].default_value = 3; w.inputs['Detail'].default_value = 8
        r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7; c = srgb(renk)
        r.color_ramp.elements[0].color = (c[0] * .62, c[1] * .58, c[2] * .52, 1); r.color_ramp.elements[1].color = c
        for a, z in ((co.outputs['Object'], mp.inputs[0]), (mp.outputs[0], w.inputs[0]), (w.outputs[0], r.inputs[0]), (r.outputs[0], b.inputs['Base Color'])): nt.links.new(a, z)
    return m


def kutu(c, o, m, y=.012, rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c); q = bpy.context.active_object; q.scale = o; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if rot: q.rotation_euler = rot
    if y: b = q.modifiers.new('b', 'BEVEL'); b.width = y; b.segments = 4
    for p in q.data.polygons: p.use_smooth = True
    q.data.materials.append(m); return q


def silindir(a, b, r1, r2, m):
    a, b = V(a), V(b); d = b - a; bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=r1, radius2=r2, depth=d.length, location=(a + b) / 2); q = bpy.context.active_object
    q.rotation_mode = 'QUATERNION'; q.rotation_quaternion = V((0, 0, 1)).rotation_difference(d.normalized())
    for p in q.data.polygons: p.use_smooth = len(p.vertices) == 4
    q.data.materials.append(m); return q


MEŞE = 'C99A66'


def sandalye(y, h=.41, yon=1):
    """y: oturağın ortası; yon 1: arkalık +y'de (oturan -y'ye bakar), -1: arkalık -y'de."""
    ah = duz('ah', MEŞE, .45, (14, 1.2, 14)); ku = duz('ku', 'E9E3D8', .9); Y = lambda d: y + yon * d
    kutu((0, y, h - .03), (.46, .46, .06), ku, .028); kutu((0, y, h - .072), (.43, .43, .03), ah, .008)
    for sx in (-1, 1):
        silindir((sx * .22, Y(-.21), 0), (sx * .19, Y(-.18), h - .06), .013, .019, ah); silindir((sx * .22, Y(.25), 0), (sx * .19, Y(.19), h - .06), .013, .019, ah)
        silindir((sx * .19, Y(.19), h - .06), (sx * .2, Y(.28), h + .42), .019, .014, ah)
    kutu((0, Y(.265), h + .33), (.44, .035, .2), ku, .016, (math.radians(-10 * yon), 0, 0))


def isik(yer, hedef, guc, boy, renk=(1, 1, 1)):
    d = bpy.data.lights.new('l', 'AREA'); d.energy = guc; d.size = boy; d.color = renk; o = bpy.data.objects.new('l', d); bpy.context.collection.objects.link(o); o.location = yer; o.rotation_euler = (V(hedef) - V(yer)).to_track_quat('-Z', 'Y').to_euler()


def oda(mat_yer=None, mat_boy=(.9, 1.9), on_duvar=None, bitki=(-1.75, 1.5)):
    zem = duz('z', 'D8B88F', .4, (14, 1.2, 14)); du = duz('du', 'DDE3E0', .9); sp = duz('sp', 'F6F6F3', .5)
    for i in range(-5, 30): kutu((-1.6 + i * .19, -1.5, -.01), (.186, 11, .02), zem, .002)
    kutu((-2.35, -1.5, 1.5), (.1, 12, 3.2), du, 0); kutu((-2.28, -1.5, .05), (.03, 12, .1), sp, .004); kutu((0, 3.1, 1.5), (9, .1, 3.2), du, 0); kutu((0, 3.04, .05), (9, .03, .1), sp, .004)
    if on_duvar is not None:
        kutu((-1.0, on_duvar - .06, 1.5), (4.2, .12, 3.2), duz('du3', 'E6E1D6', .92), .004); kutu((-1.0, on_duvar + .012, .05), (4.2, .024, .1), sp, .004)
    if mat_yer is not None: kutu((0, mat_yer, .005), (*mat_boy, .010), duz('mat', '6FA79B', .85), .004)
    bx, by = bitki; silindir((bx, by, 0), (bx, by, .34), .13, .17, duz('sak', 'F0EDE6', .6)); yp = duz('yp', '3F7A53', .5); rng = np.random.default_rng(4)
    for _ in range(26):
        a = rng.uniform(0, 6.28); e = rng.uniform(.35, 1.0); L = rng.uniform(.45, .85); u = V((math.cos(a) * (1 - e * .75), math.sin(a) * (1 - e * .75), e)).normalized(); p0 = V((bx, by, .33)); p1 = p0 + u * L; silindir(p0, p1, .006, .004, yp)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=p1 + u * .08, segments=16, ring_count=10); q = bpy.context.active_object; q.scale = (.055, .008, .15); q.rotation_mode = 'QUATERNION'; q.rotation_quaternion = V((0, 0, 1)).rotation_difference((u + V((0, 0, -.35))).normalized()); q.data.materials.append(yp)
        for p in q.data.polygons: p.use_smooth = True


# ------------------------------------------------------------------ hareketler
class OturKalk:
    sure = 4.75; kas = {'on_bacak': 1, 'kalca': 1, 'arka_bacak': .5}; kam = (-58, 5, .06, .83, 2.02, .10)
    def __init__(s, i): s.i = i; s.y = i.h[B + 'L Foot'].y; s.hz = .505
    def esya(s): oda(s.y - .02); sandalye(s.y + .35)
    def caba(s, t): return egri(t, (0, .12), (.4, .12), (1.1, 1), (2.2, 1), (2.6, .3), (3.0, 1), (3.8, 1), (4.5, .12))
    def poz(s, t):
        i = s.i; S = egri(t, (.4, 0), (2.3, 1), (2.95, 1), (4.25, 0)); le = egri(t, (.35, 2), (1.75, 36), (2.45, 9), (2.6, 9), (3.1, 38), (4.25, 2)); k = egri(t, (.3, 6), (1.6, 82), (2.6, 80), (3.2, 84), (4.35, 6)); n = math.sin(2 * math.pi * t / s.sure) * .5
        r = math.sin(math.radians(k)); kol = {'yon': (k - 4, k + 8 + 6 * r), 'yan': (.16, .06 - .04 * r)}
        return {'kalca': (lerp(s.y - .02, s.y + .33, ease(min(1, S * 1.12))), lerp(i.kalca0.z - .012, s.hz, S)), 'govde': [le * .92, le, le * 1.03, le - n * .8, le * .66, le * .34],
                'ayak': {y: {'y': s.y} for y in 'LR'}, 'kol': {y: kol for y in 'LR'}}


class Sinav:
    """Eller sabit, beden ayak bileğinden (duvar) ya da parmak ucundan (tezgâh) tek parça döner."""
    sure = 4.0; kas = {'gogus': 1, 'triseps': 1, 'omuz': .6}
    def __init__(s, i, tezgah):
        s.i = i; s.tz = tezgah; s.a0, s.a1 = (35, 49) if tezgah else (8, 20.5); s.kam = (12, 7, -.42, .72, 2.05, 0) if tezgah else (22, 5, -.32, .84, 2.05, 0)
        s.el = None; i.poz(s.poz(0)); O = i.nokta('L UpperArm'); a = math.radians(s.a0); L = i.kol * .972; x = O.x + (.03 if tezgah else .045)
        yan = math.sqrt(L * L - (x - O.x) ** 2)
        if tezgah: s.el = V((x, O.y - math.cos(a) * yan * .93, O.z - math.sqrt(max(0, yan ** 2 - (math.cos(a) * yan * .93) ** 2))))
        else: s.el = V((x, O.y - yan * .995, O.z - .05))
        s.yuz = s.el.z - .034 if tezgah else s.el.y - .034
    def esya(s):
        if s.tz:
            oda(None, bitki=(-1.8, .9)); kn = s.el.y - .13; b = duz('dolap', 'F1EFE9', .55); ah = duz('tz', MEŞE, .4, (1.2, 14, 14)); kl = duz('kulp', '8C8578', .35)
            for x in (-1.5, -.9, -.3, .3): kutu((x, kn - .16 + .13 - .32, (s.yuz - .04) / 2 + .04), (.594, .58, s.yuz - .12), b, .006); silindir((x - .09, kn + .0 - .035, s.yuz - .13), (x + .09, kn - .035, s.yuz - .13), .006, .006, kl)
            kutu((-.6, kn - .35, .04), (2.4, .5, .08), duz('ayak', '6B665E', .7), 0); kutu((-.6, kn - .2, s.yuz - .02), (2.46, .72, .04), ah, .008)
            sk = duz('ks', 'E07B5C', .45); silindir((-.95, kn - .3, s.yuz), (-.95, kn - .3, s.yuz + .08), .09, .15, sk); kutu((-.95, kn - 2.2, 1.5), (5, .1, 3.2), duz('du4', 'E6E1D6', .92), 0)
        else: oda(None, on_duvar=s.yuz, bitki=(-1.8, 1.1))
    def S(s, t): return egri(t, (.2, 0), (2.1, 1), (2.35, 1), (3.6, 0))
    def caba(s, t): return egri(t, (0, .3), (.3, .3), (1.2, 1), (3.1, 1), (3.8, .3), (4, .3))
    def poz(s, t):
        i = s.i; a = lerp(s.a0, s.a1, s.S(t)); r = math.radians(a); y0 = i.h[B + 'L Foot'].y; bz = i.h[B + 'L Foot'].z; L = i.bacak - .004
        if s.tz: ay = {'top': 0.0, 'kalk': a - 6}; tp = V((0, i.h[B + 'L Toe0'].y, 0)); A = X(a - 6) @ (V((0, y0, bz)) - tp); ya, za = A.y, A.z
        else: ay = {'y': y0}; ya, za = y0, bz
        el = {'yon': (60, 60)} if s.el is None else {'hedef': s.el, 'dirsek': (.62, .35, -.7), 'el': ((.12, -1, 0), (0, 0, -1)) if s.tz else ((.1, 0, 1), (0, -1, 0)), 'kavra': 2}
        kol = {'L': el, 'R': {**el, **({'hedef': V((-s.el.x, s.el.y, s.el.z))} if s.el else {})}}
        return {'kalca': (ya - math.sin(r) * L, za + math.cos(r) * L), 'govde': [a - 1, a, a + 1, a + 1, a - 3, a - 8], 'ayak': {y: ay for y in 'LR'}, 'kol': kol}


class Kopru:
    sure = 4.5; kas = {'kalca': 1, 'arka_bacak': .8}; kam = (-14, 9, .02, .26, 1.92, 0)
    def __init__(s, i):
        s.i = i; s.dy = s.dz = 0; s.ay = None; s.ref = None
        for k in range(2):
            i.poz(s.poz(1.9)); H = i.nokta('L Thigh'); s.ay = H.y - i.L1 * .93; s.poz(0)
    def esya(s): oda(.12, (.85, 2.05), bitki=(-1.75, .95))
    def S(s, t): return egri(t, (.2, 0), (1.5, 1), (2.5, 1), (4.2, 0))
    def caba(s, t): return egri(t, (0, .15), (.3, .2), (1.2, 1), (2.6, 1), (4.1, .15))
    def poz(s, t):
        i = s.i; S = s.S(t); g = [lerp(a, b, S) for a, b in ((-93, -121), (-92, -119), (-90, -111), (-88, -99), (-84, -84), (-86, -86))]
        # omuzlar yerde sabit: kalçayı boyun kökünden geriye doğru bul
        N = V((0, .52, .118 if i.cins == 'k' else .135)); kal = N.copy(); z = [B + n for n in ('Neck', 'Spine2', 'Spine1', 'Spine', 'Pelvis')]
        for a, b, r in zip(z, z[1:], (g[3], g[2], g[1], g[0])): kal = kal + X(r) @ (i.h[b] - i.h[a])
        kal = kal + X(g[0]) @ (i.kalca0 - i.h[B + 'Pelvis']); ay = s.ay if s.ay is not None else kal.y - .42
        el = lambda sx: {'hedef': V((sx * (.27 if i.cins == 'k' else .32), .13, .045)), 'dirsek': (.5, .3, -.6), 'el': ((.05, -1, 0), (0, 0, -1)), 'kavra': 4}
        return {'kalca': (kal.y, kal.z), 'govde': g, 'ayak': {y: {'y': ay, 'z': i.h[B + 'L Foot'].z + .01, 'diz': (-.25, 1), 'acik': .06} for y in 'LR'}, 'kol': {'L': el(1), 'R': el(-1)}}


class Cekis:
    sure = 4.0; kas = {'sirt': 1, 'biseps': .6}; kam = (-28, 9, -.12, .66, 1.98, 0)
    def __init__(s, i):
        s.i = i; s.dest = None; i.poz(s.poz(0)); O = i.nokta('R UpperArm'); s.dest = V((O.x - .02, O.y - .13, .41 + .035)); s.torba = None
    def esya(s):
        oda(None, bitki=(-1.75, 1.3)); sandalye(s.dest.y - .04, .41, -1)
        kum = duz('kum', '3E6F8E', .9); s.torba = kutu((0, 0, 0), (.15, .30, .24), kum, .05); ip = duz('ip', 'E9E3D8', .8); s.ip = [silindir((0, y, .10), (0, y * .35, .27), .009, .009, ip) for y in (-.09, .09)]
        for q in s.ip: q.parent = s.torba
    def S(s, t): return egri(t, (.2, 0), (1.4, 1), (1.8, 1), (3.6, 0))
    def caba(s, t): return egri(t, (0, .25), (.3, .3), (1.1, 1), (2.0, 1), (3.6, .25))
    def poz(s, t):
        i = s.i; S = s.S(t); k = i.bacak / .82
        sag = {'yon': (50, 20)} if s.dest is None else {'hedef': s.dest, 'dirsek': (.5, .7, 0), 'el': ((0, -1, 0), (0, 0, -1)), 'kavra': 4}
        return {'kalca': (.20, .1 + i.bacak * .935), 'govde': [58, 63, 67, 68, 60, 50], 'burk': lerp(-3, 5, S), 'ayak': {'L': {'y': .30, 'egim': 0, 'x': .02}, 'R': {'y': -.10, 'x': .02}},
                'kol': {'R': sag, 'L': {'yon': (lerp(3, -84, S), lerp(2, 6, S)), 'yan': (lerp(.05, .14, S), .02), 'el': ((0, 0, -1), (-1, 0, 0)), 'kavra': 62}}}
    def sonra(s, t):
        h = s.i.nokta('L Hand'); s.torba.location = h + V((0, 0, -.375)); s.torba.rotation_euler = (math.radians(4 * math.sin(2 * math.pi * t / s.sure)), 0, 0)


class DuvarPlank:
    sure = 4.0; kas = {'karin': 1, 'omuz': .5}; kam = (-164, 5, -.34, .84, 2.05, 0)
    def __init__(s, i):
        s.i = i; i.poz(s.poz(0)); s.kam = (20, 5, -.32, .84, 2.05, 0); s.yuz = i.nokta('L Forearm').y - .047
    def esya(s): oda(None, on_duvar=s.yuz, bitki=(-1.8, 1.1))
    def caba(s, t): return .78 + .22 * math.sin(2 * math.pi * t / s.sure)
    def poz(s, t):
        i = s.i; a = 19.5; r = math.radians(a); n = math.sin(2 * math.pi * t / s.sure); y0, bz = i.h[B + 'L Foot'].y, i.h[B + 'L Foot'].z; L = i.bacak - .004
        kol = {'yon': (90 + n * .5, 178), 'yan': (.06, -.10), 'el': ((-.1, 0, 1), (-.5, -1, 0)), 'kavra': 10}
        return {'kalca': (y0 - math.sin(r) * L, bz + math.cos(r) * L), 'govde': [a - 2, a, a + 1 - n * .7, a + 1 - n * 1.3, a - 2, a - 6], 'ayak': {y: {'y': y0} for y in 'LR'}, 'kol': {y: kol for y in 'LR'}}


class Basamak:
    sure = 5.2; kas = {'on_bacak': 1, 'kalca': 1}; kam = (-52, 6, -.24, .90, 2.25, .02); BH, BD = .165, .30
    def __init__(s, i): s.i = i; s.y0 = i.h[B + 'L Foot'].y; s.b0 = s.y0 - .235
    def esya(s):
        oda(None, bitki=(-1.75, 1.3)); ah = duz('bs', MEŞE, .4, (1.2, 14, 14)); by = duz('by', 'F4F2EC', .6)
        for k in range(4): (lambda y0, y1, z: kutu((-.12, (y0 + y1) / 2, z / 2), (1.12, y0 - y1, z), by, .002))(s.b0 - .30 * k, s.b0 - (.30 * (k + 1) if k < 3 else 3.0), s.BH * (k + 1) - .03); kutu((-.12, s.b0 - .30 * k - .15 + .012, s.BH * (k + 1) - .015), (1.14, .325, .03), ah, .006)
        for k in range(5): silindir((-.60, s.b0 + .14 - .30 * k, max(0, s.BH * k)), (-.60, s.b0 + .14 - .30 * k, s.BH * k + .92), .012, .012, by)
        silindir((-.60, s.b0 + .30, .90 - s.BH * .53 + .02), (-.60, s.b0 - 1.2, .90 + s.BH * 4.47 + .02), .024, .024, ah)
    def caba(s, t): return egri(t, (0, .15), (.5, .2), (1.1, 1), (1.9, 1), (2.4, .25), (2.9, .3), (3.4, .9), (4.0, .8), (4.7, .15))
    def poz(s, t):
        i = s.i; a0 = i.h[B + 'L Foot'].z; ust, D = s.BH, -.30
        def ayak(t0, t1, t2, t3):  # t0-t1 çıkış, t2-t3 iniş
            y = egri(t, (t0, 0), (t1, 1), (t2, 1), (t3, 0)); z = egri(t, (t0, 0), (lerp(t0, t1, .72), 1), (t2 + (t3 - t2) * .3, 1), (t3, 0)); h = .05 * (math.sin(math.pi * max(0, min(1, (t - t0) / (t1 - t0)))) + math.sin(math.pi * max(0, min(1, (t - t2) / (t3 - t2)))))
            return y, z, h
        L, R = ayak(.25, 1.0, 2.75, 3.55), ayak(1.45, 2.2, 3.75, 4.6)
        g = egri(t, (.35, 0), (1.0, .30), (1.95, 1), (2.8, 1), (3.55, .42), (4.5, 0)); yk = egri(t, (.9, 0), (1.95, 1), (2.75, 1), (3.6, .0), (4.5, 0)); le = egri(t, (.2, 2), (1.05, 13), (2.0, 2), (2.8, 2), (3.4, 9), (4.5, 2))
        cok = egri(t, (.2, 0), (.9, .012), (1.9, 0), (2.7, 0), (3.5, .02), (4.5, 0)); fy = lambda q: s.y0 + D * q[0]; fz = lambda q: a0 + ust * q[1] + q[2]
        kr = egri(t, (.9, 0), (1.45, 24), (1.75, 30), (2.2, 0)); ki = egri(t, (2.75, 0), (3.5, 14), (3.8, 20), (4.6, 0))
        ay = {'L': {'y': fy(L), 'z': fz(L), 'egim': egri(t, (2.75, 0), (3.3, 22), (3.6, 0))}, 'R': {'y': fy(R), 'z': fz(R) + .16 * math.sin(math.radians(kr)) * (1 - R[0]) , 'egim': kr if t < 2.4 else ki * R[0]}}
        if t >= 2.4: ay['R']['z'] += .16 * math.sin(math.radians(ki)) * R[0]
        gy = s.y0 + D * g; el = V((-.60 + .02, gy - .26, .945 + .55 * (-(gy - .26) + s.b0 + .30 - .30) + .02))
        sal = egri(t, (.2, 4), (1.0, -14), (2.0, 4), (2.8, 4), (3.5, 16), (4.5, 4))
        return {'kalca': (gy - .01, i.kalca0.z - .010 + ust * yk - cok), 'govde': [le * .8, le, le, le, le * .5, le * .3 + 4], 'ayak': ay,
                'kol': {'R': {'hedef': el, 'dirsek': (.6, .7, -.3), 'el': ((.1, -1, .5), (.3, -.3, -1)), 'kavra': 38}, 'L': {'yon': (sal, sal + 14)}}}


class Superman:
    sure = 7.2; kas = {'bel': 1, 'kalca': .7}; kam = (-24, 13, -.02, .16, 2.42, 0)
    def __init__(s, i): s.i = i
    def esya(s): oda(0, (.85, 2.3), bitki=(-1.75, 1.0)); kutu((0, s.i.nokta('Head').y - .07 if hasattr(s.i, 'D') else -.6, .028), (.26, .20, .034), duz('hav', 'F4EFE6', .95), .014)
    def ab(s, t): return egri(t, (.2, 0), (1.2, 1), (2.7, 1), (3.5, 0)), egri(t, (3.8, 0), (4.8, 1), (6.3, 1), (7.1, 0))
    def caba(s, t): return .15 + .85 * max(s.ab(t))
    def poz(s, t):
        i = s.i; a, b = s.ab(t); m = max(a, b); hz = .112 if i.cins == 'k' else .118; hy = .12
        def bacak(q): r = math.radians(1.5 + 13 * q); L = i.bacak - .006; return {'y': hy + math.cos(r) * L, 'z': hz - .012 + math.sin(r) * L - .035 * (1 - q), 'egim': 158, 'parmak': 150, 'diz': (0, -1), 'acik': 0}
        kol = lambda q: {'yon': (90 + 17 * q - 2, 91 + 17 * q), 'yan': (.10, .02), 'el': ((0, -1, .22 * q), (0, -.2 * q, -1)), 'kavra': 5}
        return {'kalca': (hy, hz), 'govde': [90, 89 - 2 * m, 88 - 4 * m, 87 - 6 * m, 86 - 7 * m, 84 - 5 * m], 'burk': 3 * (a - b), 'ayak': {'L': bacak(b), 'R': bacak(a)}, 'kol': {'L': kol(a), 'R': kol(b)}}


HAREKET = {'otur-kalk': OturKalk, 'duvar-sinav': lambda i: Sinav(i, False), 'tezgah-sinav': lambda i: Sinav(i, True), 'kalca-kopru': Kopru, 'tek-kol-cekis': Cekis, 'duvar-plank': DuvarPlank, 'basamak': Basamak, 'superman': Superman}


def sahne(h, en, ornek):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = ornek; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.use_adaptive_sampling = True; c.adaptive_threshold = .04
    s.render.resolution_x = s.render.resolution_y = en; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'; s.render.use_persistent_data = True
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .34
    az, yk, ty, tz, gor, kay = h.kam; a = math.radians(az); uz = 5.05; k = bpy.data.cameras.new('k'); ko = bpy.data.objects.new('k', k); bpy.context.collection.objects.link(ko); s.camera = ko
    hed = V((0, ty, tz)) - V((-math.sin(a), math.cos(a), 0)) * kay; e = math.radians(yk); ko.location = hed + V((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))) * uz
    ko.rotation_euler = (hed - ko.location).to_track_quat('-Z', 'Y').to_euler(); k.sensor_fit = 'VERTICAL'; k.sensor_height = 30; k.lens = 30 * uz / gor; k.dof.use_dof = True; k.dof.focus_distance = uz; k.dof.aperture_fstop = 2.0
    # ana ışık hep kameranın sol önünden, dolgu öbür yandan
    d = lambda r, u, z: (hed.x * 0 + math.cos(a + r) * u, ty + math.sin(a + r) * u, z)
    isik(d(-.12 if az < 0 else -.7, 3.5, 2.6), (0, ty, .8), 190, 1.6, (1, .94, .86)); isik(d(1.45, 3.4, 2.2), (0, ty, .9), 60, 2.5, (.88, .94, 1)); isik((.5, ty + 2.4, 2.6), (0, ty, 1.0), 45, 1.2, (1, .95, .9))


def main():
    a = sys.argv[1:]; fps = 24
    if '--fps' in a: k = a.index('--fps'); fps = int(a[k + 1]); del a[k:k + 2]
    tur = ''; yakin = None
    if '--tur' in a: k = a.index('--tur'); tur = {'temiz': 'temiz', 'kas': '-kas'}[a[k + 1]]; del a[k:k + 2]
    if '--yakin' in a: k = a.index('--yakin'); yakin = [float(x) for x in a[k + 1].split(',')]; del a[k:k + 2]  # az,yk,y,z,görüş,kayma
    cins, hid, kar, en, orn, cik = a[0], a[1], a[2], int(a[3]), int(a[4]), a[5]; os.makedirs(cik, exist_ok=True)
    for hid in hid.split(','):
        bpy.ops.wm.read_factory_settings(use_empty=True); ins = Insan(cins); h = HAREKET[hid](ins); ins.poz(h.poz(0)); malzeme(ins, h.kas); h.esya(); h.kam = yakin or h.kam; sahne(h, en, orn)
        n = round(h.sure * fps); pr = re.match(r'parca:(\d+)/(\d+)', kar); ks = range(n * int(pr[1]) // int(pr[2]), n * (int(pr[1]) + 1) // int(pr[2])) if pr else range(n) if kar == 'hepsi' else range(int(kar.split('-')[0]), min(n, int(kar.split('-')[1]) + 1)) if '-' in kar else [int(x) for x in kar.split(',') if int(x) < n]
        for k in ks:
            t = k / fps; ins.poz(h.poz(t)); hasattr(h, 'sonra') and h.sonra(t)
            for ek, guc in (('', 0), ('-kas', 1)):
                if tur and ek != tur.replace('temiz', ''): continue
                yol = f'{cik}/{cins}-{hid}{ek}-{k:03d}.png'
                if os.path.exists(yol): continue
                for m in bpy.data.materials:
                    n_ = m.node_tree.nodes if m.node_tree else {}
                    if 'guc' in n_: n_['guc'].outputs[0].default_value = guc; n_['isi'].outputs[0].default_value = h.caba(t)
                bpy.context.scene.render.filepath = yol; bpy.ops.render.render(write_still=True)
        al = ins.en_alt()[:, 2].min(); print('ÖZET', cins, hid, n, 'kare, en alt z', round(float(al), 3))


if __name__ == '__main__': main()
