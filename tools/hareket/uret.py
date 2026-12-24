"""Ev antrenmanı kliplerinin kareleri (Blender bpy, Cycles CPU). Karakterler Microsoft Rocketbox (MIT); depoya girmez, indir.sh çeker.

  python3 tools/hareket/uret.py <cins e|k> <hareket> <kareler: hepsi | 0,12 | 0-59> <en px> <örnek> <çıktı klasörü> [--fps 24] [--tur temiz] [--yakin az,yk,y,z,görüş,kayma]

Pozlar yan düzlemde ters kinematikle kurulur: ayak ve el dayandığı yerde sabit kalır, gövde açıları anahtar karelerden
yumuşak geçişle gelir. Eksen: yüz -y yönüne bakar, +x karakterin solu (kameraya yakın yan), z yukarı. Açı: 0 aşağı, 90 öne,
180 yukarı. Gövde eğimi: + öne. Çalışan kaslar dinlenme pozundaki beden koordinatlarıyla çizilir (UYLUK/KOL/GOVDE_KAS),
parlaklığı hareketin zorlandığı anda artar (caba). Zamanlar js/hareketAnlatim.js ile aynı olmalı.
"""
import json, bpy, sys, math, os, re, numpy as np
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
        once = set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=RB + ad + '/Export/' + ad + '.fbx'); yeni = [o for o in bpy.data.objects if o not in once]
        s.arm = next(o for o in yeni if o.type == 'ARMATURE'); s.mesh = next(o for o in yeni if o.type == 'MESH')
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
        a = {k: np.zeros(n, np.float32) for k in ('alt', 'u', 'tc', 'ts', 'ge', 'cu', 'cc', 'cs', 'cg', 'ku', 'kc', 'ks', 'kg', 'gx', 'gz', 'gn', 'gg', 'sol')}
        gr = {g.index: g.name for g in s.mesh.vertex_groups}
        zb, zt = s.h[B + 'Pelvis'].z, s.h[B + 'Neck'].z
        for v in me.vertices:
            p = M @ v.co; nn = (R3 @ v.normal).normalized(); sx = 1 if p.x > 0 else -1; y = 'L' if sx > 0 else 'R'; i = v.index
            kw = sum(g.weight for g in v.groups if any(k in gr[g.group] for k in ('Arm', 'Hand', 'Finger', 'Forearm')))
            bw = sum(g.weight for g in v.groups if 'Head' in gr[g.group] or 'M' == gr[g.group][-1:])
            H, K = s.h[B + y + ' Thigh'], s.h[B + y + ' Calf']
            q = (p - H).dot((K - H).normalized()) / (K - H).length; d = p - H.lerp(K, max(-.1, min(1.05, q)))
            a['u'][i] = q; a['tc'][i] = -d.y / .08; a['ts'][i] = d.x * sx / .08; a['ge'][i] = 1 if kw < .3 and -.6 < q < 1.3 and p.z > .3 else 0
            F_ = s.h[B + y + ' Foot']; q = (p - K).dot((F_ - K).normalized()) / (F_ - K).length; d = p - K.lerp(F_, max(0, min(1, q)))
            a['cu'][i] = q; a['cc'][i] = -d.y / .06; a['cs'][i] = d.x * sx / .06; a['cg'][i] = 1 if kw < .3 and -.2 < q < 1.1 else 0
            O, D = s.h[B + y + ' UpperArm'], s.h[B + y + ' Forearm']; ax = (D - O).normalized()
            q = (p - O).dot(ax) / (D - O).length; d = p - (O + ax * (q * (D - O).length)); dis = V((0, 1, 0)).cross(ax) * -1
            if dis.x * sx < 0: dis = -dis
            a['ku'][i] = q; a['kc'][i] = -d.y / .05; a['ks'][i] = d.dot(dis.normalized()) / .05; a['kg'][i] = min(1, kw * 1.6) if -.35 < q < 1.3 else 0
            a['sol'][i] = 1 if p.x > 0 else 0; a['alt'][i] = 1 if s.cins == 'e' and .40 < p.z < 1.12 else 0; a['gx'][i] = abs(p.x); a['gz'][i] = (p.z - zb) / (zt - zb); a['gn'][i] = -nn.y; a['gg'][i] = max(0, 1 - kw * 1.8) if zb - .05 < p.z < zt + .03 else 0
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
        g = P['govde']; kal = V((P.get('x', 0), P['kalca'][0], P['kalca'][1])); Rp = X(g[0])
        T[B + 'Pelvis'] = (Rp, kal + Rp @ (h[B + 'Pelvis'] - s.kalca0))
        burk = Matrix.Rotation(math.radians(P.get('burk', 0)), 3, 'Z')
        for n, a, k in zip(('Spine', 'Spine1', 'Spine2', 'Neck', 'Head'), g[1:], (.3, .7, 1, .6, .2)):
            T[B + n] = (X(a) @ Matrix.Rotation(math.radians(P.get('burk', 0) * k), 3, 'Z'), None)
        for yan, sx in (('L', 1), ('R', -1)):
            hj, kj, aj = (h[B + yan + e] for e in (' Thigh', ' Calf', ' Foot'))
            H = kal + Rp @ (hj - s.kalca0); ay = P['ayak'][yan]
            if 'top' in ay:  # parmak ucu sabit, topuk ay['kalk'] derece kalkık
                top = V((0, h[B + yan + ' Toe0'].y, .0)); A = V((aj.x + sx * ay.get('x', 0) + ay.get('dx', 0), ay['top'], ay.get('z', 0))) + X(ay['kalk']) @ (V((0, aj.y, aj.z)) - top); fp = ay['kalk']
            else:
                A = V((aj.x + sx * ay.get('x', 0) + ay.get('dx', 0), ay['y'], ay['z'] if 'z' in ay else aj.z)); fp = ay.get('egim', 0)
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
            if 'basp' in k: G[B + yan + ' Finger0'] = Matrix.Rotation(math.radians(sx * k['basp']), 3, P0)  # başparmak avuç düzleminde açılır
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

    def avuc(s, yan):
        """Kavranan nesnenin geçtiği nokta ve avuç eksenleri (parmak, avuç, tutamak yönü)."""
        F, P = s.el0[yan]; R3 = s.D[B + yan + ' Hand'].to_3x3(); return s.D[B + yan + ' Hand'] @ (s.h[B + yan + ' Hand'] + F * .078 + P * .032), R3 @ F, R3 @ P, (R3 @ F).cross(R3 @ P)

    def nokta(s, ad): return s.D[B + ad] @ s.h[B + ad]

    def en_alt(s):
        bpy.context.view_layer.update(); ev = s.mesh.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.to_mesh()
        v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', v); ev.to_mesh_clear(); M = np.array(s.mesh.matrix_world)
        return v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]


# ------------------------------------------------------------------ kaslar
# Her kas kümesi anatomideki sınırıyla: komşu başlar bitişik, aralarında ince oluk; dış kenar kumaşa yumuşak geçer; lifler
# gerçek yönünde (düz bacak çift kanatlı, dış baş aşağı-içe, iç baş aşağı-dışa, kalça kası dışa-aşağı, göğüs ve sırt koltuk
# altına toplanır). Koordinat dinlenme pozunda bedene bağlı olduğu için kas hareketle birlikte uzar ve kısalır.
# Kaynak: docs/bilim/HAREKET_ANLATIM.md (OpenStax Anatomy and Physiology 2e, 11.6 metniyle karşılaştırıldı).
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
    def kalca_yan(z, g):
        U, T, M = z.uyluk(); t = aci_fark(T, 82) / 46; v = (U + .16) / .19; k = (t * t + v * v).us(.5); ok = k.yum(1.0, .6); z.ekle(t * .001, t * 20, M * ok, 0, g); z.yuk = z.yuk.mx((1 - k * k).mx(0).us(.5) * M * ok)
    def baldir(z, g):
        U, T, M = at('cu'), at('cs').o('ARCTAN2', at('cc')) * 57.2958, at('cg').yum(.4, .9); y = U.yay(-.04, .72, .6)
        for m, i in ((152, (0, 1)), (-152, (1, 0))): e = aci_fark(T, m) / (y * 30).mx(1); z.ekle(e, e * 10 + U * 20 * (1 if m > 0 else -1), M * U.yum(.02, .14) * U.yum(.80, .52), U.yum(.46, .62), g, i)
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
    def sirt(z, g):
        """Geniş sırt kası: belden (içte kiriş) koltuk altına daralan üçgen; üstünde kürek arası kasları."""
        gx, gz, gn, gg = at('gx'), at('gz'), at('gn') * -1, at('gg'); ic = gz.yum(.44, .10) * .055 + .012; dis = (gz - .12) * .155 + .080
        ok = gg.yum(.35, .85) * gn.yum(-.55, .05) * (gx - ic).yum(-.004, .020) * (dis - gx).yum(-.012, .022) * gz.yum(.08, .22) * (gz - gx * 1.05).yum(.66, .58)
        a = (gz * .5 - .43).o('ARCTAN2', gx * -1 + .20); z.ekle(gx * .001, a * 34, ok, gz.yum(.26, .12) * .7, g); q = (gx - ic) / (dis - ic).mx(.01) * 2 - 1; z.yuk = z.yuk.mx((1 - q * q).mx(0).us(.5) * ok)
        z.yelpaze(.052, .84, .055, .085, -24, .20, .90, -1, g * .8, 22)
    def karin(z, g):
        gx, gz, gn, gg = at('gx'), at('gz'), at('gn'), at('gg'); o = gg.yum(.35, .85) * gn.yum(.05, .45)
        for a, b in ((.05, .30), (.30, .45), (.45, .60)): z.ekle((gx - .037) / .036, gx * 260, o * gz.yum(a, a + .018) * gz.yum(b, b - .018), 0, g, (1, 1))
        e = (gx - .102) / .032; z.ekle(e, gx * 150 + gz * 60, gg.yum(.35, .85) * gn.yum(-.35, .1) * gz.yum(.08, .24) * gz.yum(.62, .44), 0, g * .7, (1, 0))
    def bel(z, g):
        gx, gz, gn, gg = at('gx'), at('gz'), at('gn'), at('gg'); e = (gx - .034) / .029; z.ekle(e, gx * 420 + gz * 6, gg.yum(.35, .85) * (gn * -1).yum(.1, .5) * gz.yum(-.12, .05) * gz.yum(.78, .5), gz.yum(.12, -.02) * .6, g, (1, 0))


CAM = [.80, .055]  # camın kenar ve yüz örtüsü
import os as _o; HARITA_TON, HARITA_KARISIM = _o.environ.get('HT', '2B3E7A'), float(_o.environ.get('HK', .35))
GORUNUM = 'boya'  # boya | isima | anatomi | temiz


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
        if bol == 'body' and ins.cins == 'e' and GORUNUM == 'isima':  # açık renk şort ışığı yutuyor: antrenman lacivertine boyanır
            hs = N_('ShaderNodeSeparateColor'); hs.mode = 'HSV'; L.new(renk, hs.inputs[0]); renk = mix(at('alt').yum(.4, .6) * D(hs.outputs[1]).yum(.30, .16) * D(hs.outputs[2]).yum(.12, .25), renk, mix(D(hs.outputs[2]), srgb('0B0F1A'), srgb('2A3347')))
        if GORUNUM == 'harita':  # antrenörün kendisi (ten, saç, kıyafet), hafif koyu ve mat: üstünde çalışan kas parlar
            if bol == 'opacity': L.new(c.outputs['Alpha'], b.inputs['Alpha'])
            k_ = srgb(HARITA_TON); L.new(mix(HARITA_KARISIM, renk, k_), b.inputs['Base Color']); b.inputs['Roughness'].default_value = .75; sl.material = m; continue
        if GORUNUM == 'cam':
            # Kaslı görüntüde antrenör buzlu cama döner; gerçek biçimli kaslar içinde renkli durur
            gv = N_('ShaderNodeValue'); gv.name = 'guc'; gv.outputs[0].default_value = 1; isi = N_('ShaderNodeValue'); isi.name = 'isi'; lw = N_('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .42; tr = N_('ShaderNodeBsdfTransparent'); cm = N_('ShaderNodeBsdfPrincipled'); cm.inputs['Base Color'].default_value = srgb('DCE6F2'); cm.inputs['Roughness'].default_value = .35; cm.inputs['Emission Color'].default_value = srgb('DCE6F2'); cm.inputs['Emission Strength'].default_value = .12
            al = D(lw.outputs[1]).us(1.5) * CAM[0] + CAM[1]; al = al * D(c.outputs['Alpha']) * .6 if bol == 'opacity' else al; x1 = N_('ShaderNodeMixShader'); L.new(al.v, x1.inputs[0]); L.new(tr.outputs[0], x1.inputs[1]); L.new(cm.outputs[0], x1.inputs[2])
            x2 = N_('ShaderNodeMixShader'); L.new(gv.outputs[0], x2.inputs[0]); L.new(b.outputs[0], x2.inputs[1]); L.new(x1.outputs[0], x2.inputs[2]); L.new(x2.outputs[0], out.inputs[0])
        if bol == 'opacity': L.new(c.outputs['Alpha'], b.inputs['Alpha']); L.new(renk, b.inputs['Base Color']); sl.material = m; continue
        nn = N_('ShaderNodeNormalMap'); L.new(resim('normal', True).outputs[0], nn.inputs['Color'])
        mr = N_('ShaderNodeMapRange'); mr.inputs['From Max'].default_value = .5; mr.inputs['To Min'].default_value = .78; mr.inputs['To Max'].default_value = .42; L.new(resim('specular', True).outputs[0], mr.inputs[0])
        b.inputs['Subsurface Weight'].default_value = .12 if bol == 'head' else .06; b.inputs['Subsurface Radius'].default_value = (.02, .008, .004); b.inputs['Subsurface Scale'].default_value = .5
        if bol == 'head' or not kaslar or GORUNUM in ('temiz', 'cam'): L.new(renk, b.inputs['Base Color']); L.new(nn.outputs[0], b.inputs['Normal']); L.new(mr.outputs[0], b.inputs['Roughness']); sl.material = m; continue
        if GORUNUM in ('isima', 'anatomi'):
            L.new(renk, b.inputs['Base Color']); L.new(nn.outputs[0], b.inputs['Normal']); L.new(mr.outputs[0], b.inputs['Roughness'])
            gv = N_('ShaderNodeValue'); gv.name = 'guc'; gv.outputs[0].default_value = 1; isi = N_('ShaderNodeValue'); isi.name = 'isi'; isi.outputs[0].default_value = 1; G, I = D(gv.outputs[0]), D(isi.outputs[0])
            if GORUNUM == 'isima':
                # Kumaşın altından gelen sıcak ışık: çizgi yok, kenar eriyerek biter; kumaşın kendi dokusu ışığın içinde kalır
                a = at('kasalan').yum(.03, .98).us(1.7) * G; ton = mix(a, srgb('FF3A14'), srgb('FFB878')); kum = N_('ShaderNodeRGBToBW'); L.new(renk, kum.inputs[0]); par = D(kum.outputs[0]).ar(); ay = par * -.9 + 1.45
                L.new(mix(a.us(.6) * (par * .95 + .15).ar(), renk, srgb('C93A14')), b.inputs['Base Color']); L.new(ton, b.inputs['Emission Color']); L.new((a * (I * .45 + .55) * ay * .85).v, b.inputs['Emission Strength'])
            else:
                # Kumaş (ya da deri) kasın üstünde saydamlaşır; ince bir parlak zar kalır
                a = at('acik').yum(.30, .75) * G; tr = N_('ShaderNodeBsdfTransparent'); gl = N_('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .35; L.new(nn.outputs[0], gl.inputs['Normal'])
                fr = N_('ShaderNodeLayerWeight'); fr.inputs[0].default_value = .25; zar = N_('ShaderNodeMixShader'); L.new((D(fr.outputs[1]) * .12 + .012).v, zar.inputs[0]); L.new(tr.outputs[0], zar.inputs[1]); L.new(gl.outputs[0], zar.inputs[2])
                son = N_('ShaderNodeMixShader'); L.new(a.v, son.inputs[0]); L.new(b.outputs[0], son.inputs[1]); L.new(zar.outputs[0], son.inputs[2]); L.new(son.outputs[0], out.inputs[0])
            sl.material = m; continue
        K = Kaslar(ins.cins)
        for k, g in kaslar.items(): getattr(K, k.split('@')[0])(at('sol').yum(.4, .6) * g if '@' in k else g)
        gv = N_('ShaderNodeValue'); gv.name = 'guc'; gv.outputs[0].default_value = 1; ort = K.ort * D(gv.outputs[0])
        isi = N_('ShaderNodeValue'); isi.name = 'isi'; isi.outputs[0].default_value = 1  # kasılınca renk canlanır
        govde = (K.yuk * .78 + K.lif * .22).ar(); kir = mix(govde, srgb('5A1512'), srgb('D9543F')); kir = mix(D(isi.outputs[0]) * .55 * govde, kir, srgb('FF7A55')); kir = mix(K.ten * .75, kir, srgb('E8CDBD'))
        L.new(mix(ort * .94, renk, kir), b.inputs['Base Color']); L.new(mix(ort, mr.outputs[0], .40, 'FLOAT'), b.inputs['Roughness'])
        bp = N_('ShaderNodeBump'); bp.inputs['Distance'].default_value = .010; bp.inputs['Strength'].default_value = .75; L.new((ort * (K.yuk * .85 + K.lif * .10)).v, bp.inputs['Height']); L.new(nn.outputs[0], bp.inputs['Normal']); L.new(bp.outputs[0], b.inputs['Normal'])
        L.new(kir, b.inputs['Emission Color']); L.new((ort * govde * D(isi.outputs[0]) * .16).v, b.inputs['Emission Strength'])
        sl.material = m


def kas_malzeme(ad, calisan):
    """Gerçek kas: derin kırmızı, boyuna ince lif demetleri, uçta sedef kiriş, hafif ıslak parlaklık. Çalışmayan komşu soluk."""
    m = bpy.data.materials.new('kas ' + ad); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links; N_ = nt.nodes.new; D.nt = nt
    co = N_('ShaderNodeCombineXYZ'); L.new((at('e0') * 7).v, co.inputs[0]); L.new((at('e1') * 260).v, co.inputs[1]); L.new((at('e2') * 260).v, co.inputs[2]); no = N_('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1; no.inputs['Detail'].default_value = 3; no.inputs['Distortion'].default_value = .5; L.new(co.outputs[0], no.inputs['Vector'])
    c2 = N_('ShaderNodeCombineXYZ'); L.new((at('e0') * 3).v, c2.inputs[0]); L.new((at('e1') * 62).v, c2.inputs[1]); L.new((at('e2') * 62).v, c2.inputs[2]); n2 = N_('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 1; n2.inputs['Detail'].default_value = 1; L.new(c2.outputs[0], n2.inputs['Vector'])
    lif = D(no.outputs[0]).yum(.3, .72); dem = D(n2.outputs[0]).yum(.32, .68)
    def mix(f, a, bb):
        x = N_('ShaderNodeMix'); x.data_type = 'RGBA'; g = {k: next(q for q in x.inputs if q.name == k and q.enabled) for k in ('Factor', 'A', 'B')}
        for v, q in ((f, g['Factor']), (a, g['A']), (bb, g['B'])):
            if isinstance(v, tuple): q.default_value = v
            else: L.new(v.v if isinstance(v, D) else v, q)
        return next(q for q in x.outputs if q.enabled)
    isi = N_('ShaderNodeValue'); isi.name = 'isi'; isi.outputs[0].default_value = 1; gz = N_('ShaderNodeValue'); gz.name = 'guc'; u = at('boy'); kir = (u.yum(.10, .02) + u.yum(.86, .97)).ar() * (lif * .5 + .5)
    if calisan: r = mix(lif * .55 + dem * .45, srgb('A8322A'), srgb('E05A45')); r = mix(D(isi.outputs[0]) * .30, r, srgb('FF6A4A'))
    else: r = mix(lif * .5 + dem * .5, srgb('8C5A52'), srgb('B98B80'))
    r = mix(kir * .85, r, srgb('E9DACB')); L.new(r, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .5; b.inputs['Specular IOR Level'].default_value = .5; b.inputs['Subsurface Weight'].default_value = .15; b.inputs['Subsurface Radius'].default_value = (.02, .006, .004); b.inputs['Subsurface Scale'].default_value = .4
    bp = N_('ShaderNodeBump'); bp.inputs['Distance'].default_value = .003; bp.inputs['Strength'].default_value = .5; L.new((lif * .5 + dem).v, bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    if GORUNUM == 'cam' and calisan: L.new(r, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .35
    if GORUNUM == 'cam' and not ad.startswith('kas ic'):  # kiriş uçları camın içinde eriyerek biter
        t = at('ek'); tr = N_('ShaderNodeBsdfTransparent'); x = N_('ShaderNodeMixShader'); L.new((t.yum(-.27, -.06) * t.yum(1.02, .90)).v, x.inputs[0]); L.new(tr.outputs[0], x.inputs[1]); L.new(b.outputs[0], x.inputs[2]); L.new(x.outputs[0], next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])
    return m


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


def sandalye(y, h=.41, yon=1, ark=0):
    """y: oturağın ortası; yon 1: arkalık +y'de (oturan -y'ye bakar), -1: arkalık -y'de."""
    ah = duz('ah', MEŞE, .45, (14, 1.2, 14)); ku = duz('ku', 'E9E3D8', .9); Y = lambda d: y + yon * d
    kutu((0, y, h - .03), (.46, .46, .06), ku, .028); kutu((0, y, h - .072), (.43, .43, .03), ah, .008)
    for sx in (-1, 1):
        silindir((sx * .22, Y(-.21), 0), (sx * .19, Y(-.18), h - .06), .013, .019, ah); silindir((sx * .22, Y(.25), 0), (sx * .19, Y(.19), h - .06), .013, .019, ah)
        silindir((sx * .19, Y(.19), h - .06), (sx * .2, Y(.28 + ark * .25), h + .42 + ark), .019, .014, ah)
    kutu((0, Y(.265 + ark * .16), h + .33 + ark * .6), (.44, .035, .2 + ark * .8), ku, .016, (math.radians(-10 * yon), 0, 0))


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
        s.i = i; s.nz = .12; s.ay = None; s.omy = .445 if i.cins == 'k' else .43; s.nz += mindere_oturt(i, s)
        for k in range(2):
            i.poz(s.poz(1.9)); H = i.nokta('L Thigh'); s.ay = H.y - i.L1 * .93; s.poz(0)
    def esya(s): oda(.12, (.85, 2.05), bitki=(-1.75, .95))
    def S(s, t): return egri(t, (.2, 0), (1.5, 1), (2.5, 1), (4.2, 0))
    def caba(s, t): return egri(t, (0, .15), (.3, .2), (1.2, 1), (2.6, 1), (4.1, .15))
    def poz(s, t):
        i = s.i; S = s.S(t); g = [lerp(a, b, S) for a, b in ((-93, -121), (-92, -119), (-90, -111), (-88, -99), (-84, -84), (-86, -86))]
        # omuzlar yerde sabit: kalçayı boyun kökünden geriye doğru bul
        N = V((0, .52, s.nz)); kal = N.copy(); z = [B + n for n in ('Neck', 'Spine2', 'Spine1', 'Spine', 'Pelvis')]
        for a, b, r in zip(z, z[1:], (g[3], g[2], g[1], g[0])): kal = kal + X(r) @ (i.h[b] - i.h[a])
        kal = kal + X(g[0]) @ (i.kalca0 - i.h[B + 'Pelvis']); ay = s.ay if s.ay is not None else kal.y - .42
        el = lambda sx: {'hedef': V((sx * (.27 if i.cins == 'k' else .32), s.omy - i.kol * .955, .067)), 'dirsek': (1, 0, .12), 'el': ((.05, -1, 0), (0, 0, -1)), 'kavra': 4}
        return {'kalca': (kal.y, kal.z), 'govde': g, 'ayak': {y: {'y': ay, 'z': i.h[B + 'L Foot'].z + .01, 'diz': (-.25, 1), 'acik': .06} for y in 'LR'}, 'kol': {'L': el(1), 'R': el(-1)}}


class Cekis:
    sure = 4.0; kas = {'sirt@L': 1, 'biseps@L': .6}; kam = (14, 17, -.14, .64, 1.95, 0)
    def __init__(s, i):
        s.i = i; s.dest = None; i.poz(s.poz(0)); O = i.nokta('R UpperArm'); s.dest = V((O.x - .02, O.y - .10, .41 + .055)); s.torba = None
    def esya(s):
        oda(None, bitki=(-1.75, 1.3)); once = set(bpy.data.objects); sandalye(s.dest.y - .04, .41, -1)
        for o in set(bpy.data.objects) - once: o.location.x -= .17
        kum = duz('kum', '3E6F8E', .9); s.torba = kutu((0, 0, 0), (.15, .30, .18), kum, .045); ip = duz('ip', 'E9E3D8', .8); s.ip = [silindir((0, y, .07), (0, y * .35, .20), .009, .009, ip) for y in (-.09, .09)]
        for q in s.ip: q.parent = s.torba
    def S(s, t): return egri(t, (.2, 0), (1.4, 1), (1.8, 1), (3.6, 0))
    def caba(s, t): return egri(t, (0, .25), (.3, .3), (1.1, 1), (2.0, 1), (3.6, .25))
    def poz(s, t):
        i = s.i; S = s.S(t); k = i.bacak / .82
        sag = {'yon': (50, 20)} if s.dest is None else {'hedef': s.dest, 'dirsek': (.5, .7, 0), 'el': ((0, -1, 0), (0, 0, -1)), 'kavra': 4}
        return {'kalca': (.22, .1 + i.bacak * (.868 if i.cins == 'k' else .945)), 'govde': [x + (4 if i.cins == 'k' else 0) for x in (71, 77, 81, 81, 66, 52)], 'burk': lerp(-3, 5, S), 'ayak': {'L': {'y': .30, 'egim': 0, 'x': .02}, 'R': {'y': -.10, 'x': .02}},
                'kol': {'R': sag, 'L': {'yon': (lerp(3, -84, S), lerp(2, 6, S)), 'yan': (lerp(.05, .14, S), .02), 'el': ((0, 0, -1), (-1, 0, 0)), 'kavra': 62}}}
    def sonra(s, t):
        h = s.i.nokta('L Hand'); s.torba.location = h + V((0, 0, -.305)); s.torba.rotation_euler = (math.radians(4 * math.sin(2 * math.pi * t / s.sure)), 0, 0)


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
    sure = 5.2; kas = {'on_bacak': 1, 'kalca': 1, 'arka_bacak': .5}; kam = (28, 8, -.22, .92, 2.25, .0); BH, BD = .165, .30
    def __init__(s, i): s.i = i; s.y0 = i.h[B + 'L Foot'].y; s.b0 = s.y0 - .235; s.rx = -.50 if i.cins == 'k' else -.56
    def esya(s):
        oda(None, bitki=(-1.75, 1.3)); ah = duz('bs', MEŞE, .4, (1.2, 14, 14)); by = duz('by', 'F4F2EC', .6)
        for k in range(4): (lambda y0, y1, z: kutu((-.12, (y0 + y1) / 2, z / 2), (1.12, y0 - y1, z), by, .002))(s.b0 - .30 * k, s.b0 - (.30 * (k + 1) if k < 3 else 3.0), s.BH * (k + 1) - .03); kutu((-.12, s.b0 - .30 * k - .15 + .012, s.BH * (k + 1) - .015), (1.14, .325, .03), ah, .006)
        for k in range(5): silindir((s.rx, s.b0 + .14 - .30 * k, max(0, s.BH * k)), (s.rx, s.b0 + .14 - .30 * k, s.BH * k + .92), .012, .012, by)
        silindir((s.rx, s.b0 + .30, .90 - s.BH * .53 + .02), (s.rx, s.b0 - 1.2, .90 + s.BH * 4.47 + .02), .024, .024, ah)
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
        gy = s.y0 + D * g; ey = gy - (.17 if i.cins == 'k' else .20); el = V((s.rx + .012, ey, 1.022 + .55 * (s.b0 - ey)))
        sal = egri(t, (.2, 4), (1.0, -14), (2.0, 4), (2.8, 4), (3.5, 16), (4.5, 4))
        return {'kalca': (gy - .01, i.kalca0.z - .010 + ust * yk - cok), 'govde': [le * .8, le, le, le, le * .5, le * .3 + 4], 'ayak': ay,
                'kol': {'R': {'hedef': el, 'dirsek': (.6, .7, -.3), 'el': ((.1, -1, .5), (.3, -.3, -1)), 'kavra': 38}, 'L': {'yon': (sal, sal + 14)}}}


class Superman:
    sure = 7.2; kas = {'bel': 1, 'kalca': .7, 'sirt': .4}; kam = (-24, 13, -.02, .16, 2.42, 0)
    def __init__(s, i): s.i = i; s.hz = .115; s.hz += mindere_oturt(i, s)
    def esya(s): oda(0, (.85, 2.3), bitki=(-1.75, 1.0)); kutu((0, s.i.nokta('Head').y - .07 if hasattr(s.i, 'D') else -.6, .028), (.26, .20, .034), duz('hav', 'F4EFE6', .95), .014)
    def ab(s, t): return egri(t, (.2, 0), (1.2, 1), (2.7, 1), (3.5, 0)), egri(t, (3.8, 0), (4.8, 1), (6.3, 1), (7.1, 0))
    def caba(s, t): return .15 + .85 * max(s.ab(t))
    def poz(s, t):
        i = s.i; a, b = s.ab(t); m = max(a, b); hz = s.hz; hy = .12
        def bacak(q): r = math.radians(.3 + 7.2 * q); L = i.bacak - .006; return {'y': hy + math.cos(r) * L, 'z': hz - .012 + math.sin(r) * L - .048 * (1 - q), 'egim': 158, 'parmak': 150, 'diz': (0, -1), 'acik': 0}
        kol = lambda q: {'yon': (77 + 27 * q, 79 + 27 * q), 'yan': (.10, .02), 'el': ((0, -1, .22 * q), (0, -.2 * q, -1)), 'kavra': 5}
        return {'kalca': (hy, hz), 'govde': [90, 89 - 2 * m, 88 - 4 * m, 87 - 6 * m, 86 - 7 * m, 84 - 5 * m], 'burk': 3 * (a - b), 'ayak': {'L': bacak(b), 'R': bacak(a)}, 'kol': {'L': kol(a), 'R': kol(b)}}


def mindere_oturt(ins, h, t=0):
    """Gövdenin (baş, kol, bacak hariç) en alt noktası minderin üstüne gelecek kadar yükseklik."""
    ins.poz(h.poz(t)); v = ins.en_alt()
    if not hasattr(ins, 'gvd'):
        gr = {g.index: g.name for g in ins.mesh.vertex_groups}; ins.gvd = np.array([sum(g.weight for g in q.groups if gr[g.group] in (B + 'Pelvis', B + 'Spine', B + 'Spine1', B + 'Spine2')) > .75 for q in ins.mesh.data.vertices])
    return .006 - float(v[ins.gvd][:, 2].min())


# ---- eşya: hortum lastik (tutamaklı), halka lastik, step tahtası
class Lastik:
    def __init__(s, tutamak=True, renk='E8674A'):
        c = bpy.data.curves.new('lastik', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .0065; c.bevel_resolution = 3; s.c = c; s.o = bpy.data.objects.new('lastik', c); bpy.context.collection.objects.link(s.o); c.materials.append(duz('lst', renk, .42)); s.t = []
        if tutamak: k = duz('tut', '2C303A', .7); s.t = [silindir((0, 0, -.055), (0, 0, .055), .0155, .0155, k) for _ in 'LR']
    def kur(s, noktalar, ins=None):
        s.c.splines.clear(); q = s.c.splines.new('NURBS'); q.points.add(len(noktalar) - 1); q.order_u = 3; q.use_endpoint_u = True
        for p, n in zip(q.points, noktalar): p.co = (*n, 1)
        for o, y in zip(s.t, 'LR'):
            c, F, P, T = ins.avuc(y); o.location = c; o.rotation_quaternion = V((0, 0, 1)).rotation_difference(T.normalized())


class Halka:
    """Dizlerin hemen üstünde iki bacağı saran geniş lastik (mini bant)."""
    def __init__(s, u=.80, en=.055, renk='E8674A'):
        s.u, s.en = u, en; n = 48; me = bpy.data.meshes.new('halka'); me.from_pydata([(0, 0, 0)] * (n * 2), [], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]); s.o = bpy.data.objects.new('halka', me); bpy.context.collection.objects.link(s.o); me.materials.append(duz('hlk', renk, .55)); s.n = n
        k = s.o.modifiers.new('k', 'SOLIDIFY'); k.thickness = .003; k.offset = 1
        for p in me.polygons: p.use_smooth = True
    def kur(s, ins):
        h = {y: ins.nokta(y + ' Thigh') for y in 'LR'}; k = {y: ins.nokta(y + ' Calf') for y in 'LR'}; c = {y: h[y].lerp(k[y], s.u) for y in 'LR'}; ek = ((k['L'] - h['L']) + (k['R'] - h['R'])).normalized(); X_ = (c['L'] - c['R']); X_ -= ek * X_.dot(ek); X_.normalize(); Y_ = ek.cross(X_)
        rr = .083 if ins.cins == 'k' else .080; v = []
        for d in (-.5, .5):
            for i in range(s.n):
                a = 2 * math.pi * i / s.n; y = 'L' if math.cos(a) >= 0 else 'R'; rk = rr * (1.03 - .08 * d); v.append(c[y] + Y_ * (.004) + (X_ * math.cos(a) + Y_ * math.sin(a)) * rk + ek * d * s.en)
        s.o.data.vertices.foreach_set('co', np.array(v, np.float32).ravel()); s.o.data.update()


def step_tahtasi(y, x=0, h=.13, boy=.72, en=.30, don=False):
    g = duz('st1', '3B4150', .75); a = duz('st2', 'E8674A', .6); bx, by = (en, boy) if don else (boy, en)
    kutu((x, y, h - .022), (bx, by, .044), g, .014); kutu((x, y, h - .001), (bx - .05, by - .05, .004), duz('st3', '4C5466', .95), .001)
    for k in (-1, 1): kutu((x + (0 if don else k * (boy / 2 - .09)), y + (k * (boy / 2 - .09) if don else 0), (h - .044) / 2), ((en - .02) if don else .15, .15 if don else (en - .02), h - .044), a, .012)


def ayakta(i, **k):
    y = i.h[B + 'L Foot'].y; d = {'kalca': (y - .015, i.kalca0.z - .012), 'govde': [1, 1, 1, 1, 0, 0], 'ayak': {'L': {'y': y}, 'R': {'y': y}}, 'kol': {q: {'yon': (4, 12)} for q in 'LR'}}; d.update(k); return d


def dalga(t, sure, bas=.1, tut=.12, inis=.45):
    """Güç evresi hızlı, dönüş yavaş: 0 → 1 → 0."""
    return egri(t, (sure * bas, 0), (sure * (bas + .30), 1), (sure * (bas + .30 + tut), 1), (sure * .95, 0))


class LastikOturKalk(OturKalk):
    kas = {'on_bacak': 1, 'kalca': 1, 'kalca_yan': .8}
    def esya(s): super().esya(); s.b = Halka()
    def poz(s, t): p = super().poz(t); p['ayak'] = {q: {'y': s.y, 'x': .045, 'acik': .27} for q in 'LR'}; return p
    def sonra(s, t): s.b.kur(s.i)


class LastikCekis:
    sure = 4.0; kas = {'sirt': 1, 'biseps': .6, 'omuz': .4}; kam = (28, 12, -.08, .42, 1.62, 0)
    def __init__(s, i): s.i = i; s.hz = .115; s.hz += mindere_oturt(i, s)
    def esya(s): oda(-.05, (.9, 1.9), bitki=(-1.75, .95)); s.b = Lastik()
    def caba(s, t): return .2 + .8 * dalga(t, s.sure)
    def poz(s, t):
        i = s.i; S = dalga(t, s.sure); hz = s.hz; g = lerp(9, -4, S); Oz = hz + (i.h[B + 'L UpperArm'].z - i.kalca0.z); Oy = .34; ay = {'y': .34 - i.bacak * .945, 'z': .105, 'egim': -78, 'diz': (0, 1), 'acik': .05}
        w = lambda sx: V((sx * lerp(.13, .20 if i.cins == 'k' else .24, S), lerp(Oy - .52, Oy - .12, S), lerp(Oz - .20, hz + .23, S)))
        return {'kalca': (.34, hz), 'govde': [g * .5 - 6, g * .8, g, g, 0, 0], 'ayak': {q: ay for q in 'LR'}, 'kol': {q: {'hedef': w(1 if q == 'L' else -1), 'dirsek': (.30, 1, -.55), 'el': ((0, -1, .05), (-1, 0, 0)), 'kavra': 66} for q in 'LR'}}
    def sonra(s, t):
        i = s.i; a, b = i.avuc('L')[0], i.avuc('R')[0]; f = [i.nokta(q + ' Foot') + V((0, -.075, .075)) for q in 'LR']; yan = V((.035, .0, .0))
        s.b.kur([a, a.lerp(f[0] + yan, .5), f[0] + yan + V((0, .05, .01)), f[0] + V((.03, -.012, 0)), f[0] + V((0, -.02, 0)), f[1] + V((0, -.02, 0)), f[1] + V((-.03, -.012, 0)), f[1] - yan + V((0, .05, .01)), b.lerp(f[1] - yan, .5), b], i)


class LastikGogus:
    sure = 4.0; kas = {'gogus': 1, 'triseps': .8, 'omuz': .6}; kam = (-48, 6, -.10, 1.02, 1.72, .02)
    def __init__(s, i): s.i = i
    def esya(s): oda(None, bitki=(-1.75, 1.3)); s.b = Lastik()
    def caba(s, t): return .2 + .8 * dalga(t, s.sure)
    def poz(s, t):
        i = s.i; S = dalga(t, s.sure); y = i.h[B + 'L Foot'].y; Z = i.h[B + 'L UpperArm'].z - .05; O = i.h[B + 'L UpperArm']; w = lambda sx: V((sx * lerp(O.x + .10, .14, S), O.y - lerp(.10, i.kol * .95, S), Z - lerp(.06, .02, S)))
        return ayakta(i, kalca=(y - .03, i.kalca0.z - .035), govde=[3, 4, 4, 4, 1, 0], ayak={'L': {'y': y - .20, 'x': .02}, 'R': {'y': y + .22, 'x': .02, 'egim': 0}}, kol={q: {'hedef': w(1 if q == 'L' else -1), 'dirsek': (.75, .3, -1), 'el': ((-.08, -1, 0), (0, 0, -1)), 'kavra': 66} for q in 'LR'})
    def sonra(s, t):
        i = s.i; a, b = i.avuc('L')[0], i.avuc('R')[0]; z = i.nokta('L UpperArm').z - .115; y = i.nokta('Spine2').y; g = .165 if i.cins == 'k' else .20; k = lambda x, d, h=0: V((x, y + d, z + h))
        s.b.kur([a, a.lerp(k(g + .02, -.05), .6), k(g + .012, .0), k(g - .02, .085), k(g * .5, .135), k(0, .142), k(-g * .5, .135), k(-g + .02, .085), k(-g - .012, .0), b.lerp(k(-g - .02, -.05), .6), b], i)


class LastikAcis:
    sure = 4.0; kas = {'sirt': 1, 'omuz': .8}; kam = (-62, 6, -.02, 1.06, 1.75, 0)
    def __init__(s, i): s.i = i
    def esya(s): oda(None, bitki=(-1.75, 1.4)); s.b = Lastik(False)
    def caba(s, t): return .2 + .8 * dalga(t, s.sure)
    def poz(s, t):
        i = s.i; S = dalga(t, s.sure); O = i.h[B + 'L UpperArm']; f = math.radians(lerp(6, 72, S)); w = lambda sx: V((sx * (O.x + math.sin(f) * i.kol * .955), O.y - math.cos(f) * i.kol * .955, O.z - .04)); F = lambda: (math.sin(f), -math.cos(f), 0)
        return ayakta(i, govde=[1, 1, 0, -1 - 2 * S, 0, 0], ayak={q: {'y': i.h[B + 'L Foot'].y, 'x': .03} for q in 'LR'}, kol={q: {'hedef': w(1 if q == 'L' else -1), 'dirsek': (.3, .2, -1), 'el': (F(), (0, 0, -1)), 'kavra': 66} for q in 'LR'})
    def sonra(s, t): a, b = s.i.avuc('L'), s.i.avuc('R'); s.b.kur([a[0] - a[3].normalized() * -.05, a[0], a[0].lerp(b[0], .5), b[0], b[0] - b[3].normalized() * .05], s.i)


class LastikBiseps:
    sure = 4.0; kas = {'biseps': 1}; kam = (-50, 5, -.04, .84, 1.98, .0)
    def __init__(s, i): s.i = i
    def esya(s): oda(None, bitki=(-1.75, 1.4)); s.b = Lastik()
    def caba(s, t): return .2 + .8 * dalga(t, s.sure)
    def poz(s, t):
        b = lerp(10, 128, dalga(t, s.sure)); r = math.radians(b); return ayakta(s.i, kol={q: {'yon': (1 + b * .03, b), 'yan': (.10, .03), 'el': ((0, -math.sin(r), -math.cos(r)), (0, -math.cos(r), math.sin(r))), 'kavra': 66} for q in 'LR'}, ayak={q: {'y': s.i.h[B + 'L Foot'].y, 'x': .02} for q in 'LR'})
    def sonra(s, t):
        i = s.i; a, b = i.avuc('L')[0], i.avuc('R')[0]; f = [i.nokta(q + ' Foot') + V((0, -.06, -.082)) for q in 'LR']; d = V((.062, 0, .006))
        s.b.kur([a, a.lerp(f[0] + d, .55) + V((.03, 0, 0)), f[0] + d + V((.012, 0, .07)), f[0] + d, f[0], (f[0] + f[1]) / 2 + V((0, 0, .004)), f[1], f[1] - V((d.x, 0, -d.z)), f[1] + V((-d.x - .012, 0, .076)), b.lerp(f[1] - V((d.x, 0, 0)), .55) - V((.03, 0, 0)), b], i)


class LastikYana:
    sure = 4.8; kas = {'kalca_yan': 1, 'kalca': .7, 'on_bacak': .5}; kam = (-74, 6, .0, .82, 2.02, .0)
    def __init__(s, i): s.i = i; s.y = i.h[B + 'L Foot'].y
    def esya(s): oda(None, bitki=(-1.75, 1.9)); s.b = Halka()
    def caba(s, t): return .55 + .45 * abs(math.sin(math.pi * t / 1.2))
    def poz(s, t):
        i = s.i; A = .26; k = lambda a, b: (lambda q: (q, .045 * math.sin(math.pi * max(0, min(1, (t - a) / (b - a))))))(ease((t - a) / (b - a)))
        L1, R1, R2, L2 = k(.1, 1.0), k(1.2, 2.1), k(2.5, 3.4), k(3.6, 4.5); lx = A * (L1[0] - L2[0]); rx = A * (R1[0] - R2[0]); x = (lx + rx) / 2 - A / 2; a0 = i.h[B + 'L Foot'].z; on = {'yon': (28, 108), 'yan': (.18, -.30), 'el': ((-.6, -.4, .5), (-.4, .5, -.4)), 'kavra': 40}
        return {'x': x, 'kalca': (s.y + .10, i.kalca0.z - .115), 'govde': [22, 22, 21, 20, 8, 2], 'ayak': {'L': {'y': s.y, 'z': a0 + L1[1] + L2[1], 'dx': lx - A / 2 + .05, 'acik': .20}, 'R': {'y': s.y, 'z': a0 + R1[1] + R2[1], 'dx': rx - A / 2 - .05, 'acik': .20}}, 'kol': {q: on for q in 'LR'}}
    def sonra(s, t): s.b.kur(s.i)


class StepCik(Basamak):
    BH = .13; kam = (-52, 7, -.16, .86, 2.15, .0)
    def esya(s): oda(None, bitki=(-1.75, 1.3)); step_tahtasi(s.y0 - .30 - .055, h=s.BH)
    def poz(s, t):
        p = super().poz(t); a = egri(t, (.2, 4), (1.0, -18), (2.0, 4), (2.8, 4), (3.5, 16), (4.5, 4)); p['kol'] = {'L': {'yon': (a, a + 34)}, 'R': {'yon': (8 - a, 42 - a)}}; return p


class StepDokunus:
    sure = 2.8; kas = {'on_bacak': 1, 'kalca': .6}; kam = (-52, 7, -.14, .84, 2.1, .0)
    def __init__(s, i): s.i = i; s.y = i.h[B + 'L Foot'].y
    def esya(s): oda(None, bitki=(-1.75, 1.3)); step_tahtasi(s.y - .40, h=.13)
    def caba(s, t): return .5 + .5 * abs(math.sin(2 * math.pi * t / s.sure))
    def poz(s, t):
        i = s.i; T = s.sure / 2; a0 = i.h[B + 'L Foot'].z
        def ay(u):  # 0..1 yalnız kendi yarısında
            if not 0 < u < 1: return {'y': s.y, 'z': a0}
            q = egri(u, (.05, 0), (.45, 1), (.55, 1), (.95, 0)); return {'y': s.y - .27 * q, 'z': a0 + .150 * q + .10 * math.sin(math.pi * q) * (1 - q * .4), 'egim': 16 * q}
        u = t / T; n = math.sin(math.pi * (u % 1)) ** 2 * (1 if u < 1 else -1)
        return {'x': -.035 * n, 'kalca': (s.y - .02, i.kalca0.z - .02 - .008 * abs(n)), 'govde': [4, 5, 5, 5, 2, 0], 'burk': -5 * n, 'ayak': {'L': ay(u), 'R': ay(u - 1)}, 'kol': {'L': {'yon': (10 - 26 * n, 78 - 14 * n)}, 'R': {'yon': (10 + 26 * n, 78 + 14 * n)}}}


class StepYan:
    sure = 5.0; kas = {'on_bacak': 1, 'kalca': 1, 'kalca_yan': .7}; kam = (-70, 7, .0, .86, 2.15, .0)
    def __init__(s, i): s.i = i; s.y = i.h[B + 'L Foot'].y
    def esya(s): oda(None, bitki=(-1.75, 1.9)); step_tahtasi(s.y - .05, x=.24, h=.13, boy=.72, en=.36, don=True)
    def caba(s, t): return egri(t, (0, .2), (.8, .3), (1.3, 1), (2.0, 1), (2.6, .4), (3.4, 1), (4.0, .8), (4.7, .2))
    def poz(s, t):
        i = s.i; a0 = i.h[B + 'L Foot'].z; H = .13; D_ = .30
        def ay(t0, t1, t2, t3): q = egri(t, (t0, 0), (t1, 1), (t2, 1), (t3, 0)); z = egri(t, (t0, 0), (lerp(t0, t1, .7), 1), (t2 + (t3 - t2) * .35, 1), (t3, 0)); return {'y': s.y, 'z': a0 + H * z + .04 * math.sin(math.pi * q), 'dx': D_ * q - .17, 'acik': .08}
        L, R = ay(.2, .9, 3.7, 4.5), ay(1.5, 2.2, 2.7, 3.5); x = egri(t, (.3, 0), (.95, .42), (1.75, 1), (2.8, 1), (3.5, .45), (4.6, 0)) * D_ - .17; yk = egri(t, (.9, 0), (1.8, 1), (2.7, 1), (3.55, 0)); le = egri(t, (.3, 3), (1.0, 14), (1.9, 3), (2.7, 3), (3.4, 14), (4.5, 3)); k = lerp(6, 44, le / 14)
        return {'x': x, 'kalca': (s.y - .01 + .05 * le / 14, i.kalca0.z - .012 + H * yk - .012 * le / 14), 'govde': [le, le, le, le, le * .5, 0], 'ayak': {'L': L, 'R': R}, 'kol': {q: {'yon': (k, k + 30)} for q in 'LR'}}


class Topuk:
    sure = 3.6; kas = {'baldir': 1}; kam = (24, 5, -.20, .93, 2.16, 0)
    def __init__(s, i): s.i = i; s.w = V((i.h[B + 'L UpperArm'].x, -.44, i.h[B + 'L UpperArm'].z - .10 + .13)); s.yuz = -.44 - .034
    def esya(s): oda(None, on_duvar=s.yuz, bitki=(-1.8, 1.1)); step_tahtasi(s.i.h[B + 'L Toe0'].y - .02, h=.13, en=.26)
    def caba(s, t): return .15 + .85 * dalga(t, s.sure)
    def poz(s, t):
        i = s.i; S = dalga(t, s.sure); k = lerp(-3, 30, S); T0 = i.h[B + 'L Toe0'].y; A = X(k) @ V((0, i.h[B + 'L Foot'].y - T0, i.h[B + 'L Foot'].z)); y = T0 + A.y
        return {'kalca': (y - .02 - .01 * S, .13 + A.z + i.bacak - .006), 'govde': [2, 3, 3, 3, 0, 0], 'ayak': {q: {'top': T0, 'z': .13, 'kalk': k} for q in 'LR'}, 'kol': {q: {'hedef': V((s.w.x * (1 if q == 'L' else -1), s.w.y, s.w.z)), 'dirsek': (.5, .2, -1), 'el': ((.05, 0, 1), (0, -1, 0)), 'kavra': 3} for q in 'LR'}}


class Yuruyus:
    sure = 2.4; kas = {'on_bacak': 1, 'karin': .6, 'kalca': .5}; kam = (-56, 5, .0, .86, 2.05, .0)
    def __init__(s, i): s.i = i; s.y = i.h[B + 'L Foot'].y
    def esya(s): oda(s.y - .02)
    def caba(s, t): return .5 + .5 * abs(math.sin(2 * math.pi * t / s.sure))
    def poz(s, t):
        i = s.i; u = t / (s.sure / 2); a0 = i.h[B + 'L Foot'].z; q = math.sin(math.pi * (u % 1)) ** 2; n = q * (1 if u < 1 else -1); dz = {'y': s.y - .16 * q, 'z': a0 + .33 * q, 'egim': 12 * q}; ds = {'y': s.y, 'z': a0}; kl = lambda m: {'yon': (6 - 34 * m, 84 - 22 * m), 'yan': (.16, -.06), 'el': None}
        kol = {'L': kl(n), 'R': kl(-n)}; [k.pop('el') for k in kol.values()]; [k.update(kavra=48) for k in kol.values()]
        return {'x': -.03 * n, 'kalca': (s.y - .015, i.kalca0.z - .012 - .006 * q), 'govde': [2, 2, 2, 2, 0, 0], 'burk': -6 * n, 'ayak': {'L': dz if u < 1 else ds, 'R': ds if u < 1 else dz}, 'kol': kol}


class YanaAdim:
    sure = 3.2; kas = {'kalca_yan': 1, 'on_bacak': .7, 'omuz': .5}; kam = (-78, 5, .0, .84, 2.1, .0)
    def __init__(s, i): s.i = i; s.y = i.h[B + 'L Foot'].y
    def esya(s): oda(None, bitki=(-1.75, 2.0))
    def caba(s, t): return .5 + .5 * abs(math.sin(2 * math.pi * t / s.sure))
    def poz(s, t):
        i = s.i; A = .34; a0 = i.h[B + 'L Foot'].z; k = lambda a, b: ease((t - a) / (b - a)); h = lambda a, b: .05 * math.sin(math.pi * max(0, min(1, (t - a) / (b - a)))); l = A * (k(.05, .7) - k(2.35, 3.0)); r_ = A * (k(.75, 1.4) - k(1.65, 2.3)); lz, rz = h(.05, .7) + h(2.35, 3.0), h(.75, 1.4) + h(1.65, 2.3)
        ac = abs(l - r_) / A; x = (l + r_) / 2 - A / 2; ar = 14 + 62 * ac; f = math.radians(ar); kol = {q: {'hedef': None} for q in 'LR'}
        def kl(sx): O = V((x + sx * i.h[B + 'L UpperArm'].x, i.h[B + 'L UpperArm'].y, i.h[B + 'L UpperArm'].z - .02 - .05 * ac)); return {'hedef': O + V((sx * math.sin(f), -.18, -math.cos(f))).normalized() * i.kol * .95, 'dirsek': (.2, .6, -.6), 'kavra': 14}
        return {'x': x, 'kalca': (s.y + .01 * ac, i.kalca0.z - .016 - .045 * ac), 'govde': [3 + 4 * ac] * 4 + [2, 0], 'ayak': {'L': {'y': s.y, 'z': a0 + lz, 'dx': l - A / 2}, 'R': {'y': s.y, 'z': a0 + rz, 'dx': r_ - A / 2}}, 'kol': {'L': kl(1), 'R': kl(-1)}}


class YanaBacak:
    sure = 3.8; kas = {'kalca_yan@L': 1, 'kalca@L': .6}; kam = (34, 7, -.12, .82, 2.05, .0)
    def __init__(s, i): s.i = i; s.y = i.h[B + 'L Foot'].y; s.el = .97; s.ey = -.262 if i.cins == 'k' else -.285
    def esya(s): oda(None, bitki=(-1.75, 1.6)); sandalye(s.ey - .36, .41, 1, .13)
    def caba(s, t): return .2 + .8 * dalga(t, s.sure)
    def poz(s, t):
        i = s.i; S = dalga(t, s.sure); f = math.radians(26 * S); L = i.bacak - .004; hx = i.h[B + 'L Thigh'].x; kz = i.kalca0.z - .008; x = -.05 * ease(min(1, t / .4)) * 0 - .045
        return {'x': x, 'kalca': (s.y - .015, kz), 'govde': [3, 3, 3, 3, 0, 0], 'ayak': {'R': {'y': s.y, 'dx': -.02}, 'L': {'y': s.y - .01 - .02 * S, 'z': kz - math.cos(f) * L + .004 + .012 * S, 'dx': x + math.sin(f) * L - .02 * (1 - S), 'acik': .2}}, 'kol': {q: {'hedef': V((.15 * (1 if q == 'L' else -1), s.ey, s.el + .035)), 'dirsek': (.7, .8, -.3), 'el': ((0, -1, -.1), (0, 0, -1)), 'kavra': 22} for q in 'LR'}}


class DortAyak:
    """Dizler kalçanın, eller omzun altında."""
    kam = (-20, 9, .0, .38, 1.95, 0); anlar = {0: 0}
    def __init__(s, i): s.i = i; s.hz = i.L1 + .052; s.hy = .30; s.ky = s.hy; s.w = None; s.ek = {0: 0, 1: 0, -1: 0}; s.kur()
    def kur(s):  # gövde eğimi: omuz, düz kolun avucu mindere tam bastığı yükseklikte
        for u, t in s.anlar.items():
            for _ in range(6): s.i.poz(s.poz(t)); O = s.i.nokta('L UpperArm'); s.ek[u] += math.degrees(((O.z - (.064 + s.i.kol * .985))) / .46)
            if u == 0: s.i.poz(s.poz(t)); O = s.i.nokta('L UpperArm'); w = V((O.x, O.y - .01, .064))
        s.w = w
    def esya(s): oda(.05, (.85, 2.1), bitki=(-1.75, .95))
    def taban(s, g):
        i = s.i; ay = {'y': s.hy + i.L2 * .995, 'z': .062, 'egim': 162, 'parmak': 156, 'diz': (-.15, -1), 'acik': 0}
        kol = {q: ({'yon': (0, 0)} if s.w is None else {'hedef': V((s.w.x * (1 if q == 'L' else -1), s.w.y, s.w.z)), 'dirsek': (.5, .8, 0), 'el': ((.05, -1, 0), (0, 0, -1)), 'kavra': 3}) for q in 'LR'}
        return {'kalca': (s.hy, s.hz), 'govde': g, 'ayak': {q: dict(ay) for q in 'LR'}, 'kol': kol}


class KusKopek(DortAyak):
    sure = 6.8; kas = {'bel': 1, 'kalca': 1, 'karin': .5}; kam = (-22, 9, -.02, .40, 2.25, 0)
    def ab(s, t): return egri(t, (.2, 0), (1.2, 1), (2.5, 1), (3.3, 0)), egri(t, (3.6, 0), (4.6, 1), (5.9, 1), (6.7, 0))
    def caba(s, t): return .25 + .75 * max(s.ab(t))
    def poz(s, t):
        a, b = s.ab(t); i = s.i; p = s.taban([x + s.ek[0] for x in (87, 86, 85, 84, 82, 78)]); p['burk'] = 2 * (a - b)
        for q, k, m in (('L', a, b), ('R', b, a)):  # k: bu yanın kolu, m: bu yanın bacağı
            if k > 0:
                w = V(p['kol'][q]['hedef']) if s.w is not None else V((0, 0, 0)); O = i.h[B + 'L UpperArm']; sx = 1 if q == 'L' else -1; uc = V((sx * (O.x + .02), s.w.y + .02 - i.kol * .97, s.hz + .06)); yol = w.lerp(uc, k); yol.z += .06 * math.sin(math.pi * k)
                p['kol'][q] = {'hedef': yol, 'dirsek': (.5, .5, -.6 * k), 'el': ((0, -1, .02), (-.4 * k, 0, -1 + .3 * k)), 'kavra': 5}
            if m > 0:
                y0, z0 = p['ayak'][q]['y'], .062; p['ayak'][q].update(y=lerp(y0, s.hy + i.bacak * .99, m), z=lerp(z0, s.hz + .01, m) + .02 * math.sin(math.pi * m), egim=lerp(162, 100, m), parmak=lerp(156, 100, m), diz=(-.15, -1))
        return p


class KediDeve(DortAyak):
    anlar = {0: 0, 1: 2.0, -1: 4.8}; sure = 6.0; kas = {'bel': 1, 'sirt': .7, 'karin': .6}; kam = (-16, 7, -.02, .40, 1.85, 0)
    def caba(s, t): return .7 + .3 * math.sin(2 * math.pi * t / s.sure)
    def poz(s, t):
        k = egri(t, (.2, 0), (1.5, 1), (2.6, 1), (4.4, -1), (5.2, -1), (6.0, 0)); d, c = max(k, 0), max(-k, 0)
        f = lambda n, u, a: n + (u - n) * d + (a - n) * c; e = s.ek[0] + (s.ek[1] - s.ek[0]) * d + (s.ek[-1] - s.ek[0]) * c; g = [f(87, 62, 103), f(86, 72, 97), f(85, 96, 84), f(84, 116, 74), f(82, 140, 52), f(78, 150, 40)]; p = s.taban([x + e for x in g]); p['kalca'] = (s.hy + .0, s.hz + .01 * d - .008 * c); return p


class OluBocek:
    sure = 6.8; kas = {'karin': 1}; kam = (-20, 14, .04, .34, 2.12, 0)
    def __init__(s, i): s.i = i; s.hz = .11; s.hz += mindere_oturt(i, s)
    def esya(s): oda(.15, (.85, 2.15), bitki=(-1.75, .95))
    def ab(s, t): return egri(t, (.2, 0), (1.5, 1), (2.0, 1), (3.2, 0)), egri(t, (3.6, 0), (4.9, 1), (5.4, 1), (6.6, 0))
    def caba(s, t): return .4 + .6 * max(s.ab(t))
    def poz(s, t):
        a, b = s.ab(t); i = s.i; hy = .05
        def bacak(q): return {'y': lerp(hy - i.L2 * .99, hy - i.bacak * .955, q), 'z': lerp(s.hz + i.L1 * .985, s.hz + .13, q), 'egim': -70, 'diz': (-.35, 1), 'acik': .03}
        kol = lambda q: {'yon': (180 + 78 * q, 181 + 80 * q), 'yan': (.04, .0), 'el': ((0, math.sin(math.radians(80 * q)), math.cos(math.radians(80 * q))), (-1, 0, 0)), 'kavra': 8}
        return {'kalca': (hy, s.hz), 'govde': [-93, -92, -90, -88, -84, -86], 'ayak': {'L': bacak(b), 'R': bacak(a)}, 'kol': {'L': kol(a), 'R': kol(b)}}


class GogusAcma:
    sure = 5.6; kas = {'gogus': 1, 'omuz': .5}; kam = (-56, 6, -.0, 1.06, 1.75, 0)
    def __init__(s, i): s.i = i
    def esya(s): oda(None, bitki=(-1.75, 1.5))
    def caba(s, t): return .3 + .5 * egri(t, (.2, 0), (1.6, 1), (4.0, 1), (5.4, 0))
    def poz(s, t):
        i = s.i; S = egri(t, (.2, 0), (1.6, 1), (4.0, 1), (5.4, 0)); O = i.h[B + 'L UpperArm']; f = math.radians(lerp(34, 106, S)); d = V((math.sin(f), -math.cos(f), -.10)); w = lambda sx: V((sx * (O.x + d.x * i.kol * .95), O.y + d.y * i.kol * .95, O.z + d.z * i.kol + .02))
        n = math.sin(2 * math.pi * t / 2.8) * .8 * S; return ayakta(i, govde=[1, 0, -2 * S, -5 * S - n, -5 * S, -6 * S], kol={q: {'hedef': w(1 if q == 'L' else -1), 'dirsek': (0, .3, -1), 'el': ((d.x, d.y, 0), (math.cos(f) * 1.0, -abs(math.sin(f)), .15)), 'kavra': 5} for q in 'LR'})


class ArkaBacakGerme:
    sure = 5.6; kas = {'arka_bacak@L': 1}; kam = (-14, 3, -.14, .56, 1.66, 0)
    def __init__(s, i): s.i = i; s.y = i.h[B + 'L Foot'].y; s.hy = s.y + .30
    def esya(s): oda(s.y - .15); sandalye(s.y + .35 + .10)
    def caba(s, t): return .3 + .5 * egri(t, (.2, 0), (1.8, 1), (4.2, 1), (5.4, 0))
    def poz(s, t):
        i = s.i; S = egri(t, (.2, 0), (1.8, 1), (4.2, 1), (5.4, 0)); g = lerp(4, 33, S) + math.sin(2 * math.pi * t / 2.8) * .6 * S; hz = .505; hy = s.hy; ot = hy - math.sqrt(max(.01, (i.bacak * .985) ** 2 - (hz - .085) ** 2))
        diz = lambda sx: V((sx * -1 * 0 + sx * .11 * 1.0, 0, 0)); w = lambda sx: V((-.13 if sx < 0 else lerp(.10, -.055, S), lerp(hy - .24, hy - .34, S), hz + (.105 if i.cins == 'k' else .09)))
        return {'kalca': (hy, hz), 'govde': [g * .9, g, g * 1.02, g * 1.02, g * .8, g * .5], 'ayak': {'L': {'y': ot, 'z': .085, 'egim': -26, 'diz': (-.3, 1), 'acik': .03}, 'R': {'y': s.y - .06}}, 'kol': {q: {'hedef': w(1 if q == 'L' else -1), 'dirsek': (.8, .5, -.3), 'el': ((-.2, -1, -.05), (0, 0, -1)), 'kavra': 10} for q in 'LR'}}


class BaldirGerme:
    sure = 5.6; kas = {'baldir@L': 1}; kam = (20, 5, -.22, .82, 2.02, 0)
    def __init__(s, i): s.i = i; O = i.h[B + 'L UpperArm']; s.w = V((O.x + .02, -.62, O.z - .10)); s.y = i.h[B + 'L Foot'].y; i.poz(s.poz(0)); q = i.nokta('L UpperArm'); s.w = V((q.x + .015, q.y - i.kol * .965, q.z - .09)); s.yuz = s.w.y - .034
    def esya(s): oda(None, on_duvar=s.yuz, bitki=(-1.8, 1.1))
    def caba(s, t): return .3 + .5 * egri(t, (.2, 0), (1.6, 1), (4.2, 1), (5.4, 0))
    def poz(s, t):
        i = s.i; S = egri(t, (.2, 0), (1.6, 1), (4.2, 1), (5.4, 0)); a = lerp(11.5, 19, S) + math.sin(2 * math.pi * t / 2.8) * .3 * S; ar = .34; L = i.bacak - .003; r = math.radians(a + 6); hy = ar - math.sin(r) * L; hz = i.h[B + 'L Foot'].z + math.cos(r) * L
        return {'kalca': (hy, hz), 'govde': [a - 3, a - 2, a - 1, a - 1, a - 8, a - 12], 'ayak': {'L': {'y': ar, 'x': 0}, 'R': {'y': -.12}}, 'kol': {q: {'hedef': V((s.w.x * (1 if q == 'L' else -1), s.w.y, s.w.z)), 'dirsek': (.45, .2, -1), 'el': ((.08, 0, 1), (0, -1, 0)), 'kavra': 3} for q in 'LR'}}


class OnBacakGerme:
    sure = 5.6; kas = {'on_bacak@L': 1}; kam = (-38, 5, -.06, .84, 2.02, 0)
    def __init__(s, i): s.i = i; s.y = i.h[B + 'L Foot'].y; s.om = None; s.ey = -.262 if i.cins == 'k' else -.295; i.poz(s.poz(0)); s.om = i.nokta('L UpperArm').copy()
    def esya(s): oda(None, bitki=(-1.75, 1.3)); sandalye(s.ey - .36, .41, 1, .13)
    def caba(s, t): return .3 + .5 * egri(t, (.2, .3), (1.6, 1), (4.2, 1), (5.4, .3))
    def poz(s, t):
        i = s.i; S = egri(t, (.2, 0), (1.6, 1), (4.2, 1), (5.4, 0)); hz = i.kalca0.z - .008; hy = s.y - .01; hx = i.h[B + 'L Thigh'].x; d = math.radians(lerp(-2, 6, S)); K = V((hx, hy + math.sin(d) * i.L1 - .02, hz - math.cos(d) * i.L1)); f = math.radians(lerp(141, 153, S)); A = K + V((0, math.sin(f) * i.L2, -math.cos(f) * i.L2))
        # el ayak bileğini hep tutar: bilek ekleminden omza doğru bir avuç geride
        q = V((hx - .04, A.y, A.z)); u = ((s.om or V((.13, .09, 1.37))) - q).normalized(); el = q + u * .092 + V((.014, .012, 0))
        return {'x': -.04, 'kalca': (hy, hz), 'govde': [2, 2, 2, 2, 0, 0], 'ayak': {'R': {'y': s.y, 'dx': -.02}, 'L': {'y': A.y, 'z': A.z, 'dx': -.04, 'egim': 128 - 20 * (1 - S), 'diz': (0, -1), 'acik': 0}}, 'kol': {'R': {'hedef': V((-.14, s.ey, 1.005)), 'dirsek': (.7, .8, -.3), 'el': ((0, -1, -.1), (0, 0, -1)), 'kavra': 22}, 'L': {'hedef': el, 'dirsek': (.5, 1, .1), 'el': (tuple(-u), (-.35, -1, -.2)), 'kavra': 52}}}


YENI = {'lastik-otur-kalk': LastikOturKalk, 'lastik-cekis': LastikCekis, 'lastik-gogus': LastikGogus, 'lastik-acis': LastikAcis, 'lastik-biseps': LastikBiseps, 'lastik-yana': LastikYana,
        'step-cik': StepCik, 'step-dokunus': StepDokunus, 'step-yan': StepYan, 'step-topuk': Topuk, 'yerinde-yuruyus': Yuruyus, 'yana-adim': YanaAdim, 'yana-bacak': YanaBacak, 'kus-kopek': KusKopek, 'olu-bocek': OluBocek,
        'kedi-deve': KediDeve, 'gogus-acma': GogusAcma, 'arka-bacak-germe': ArkaBacakGerme, 'baldir-germe': BaldirGerme, 'on-bacak-germe': OnBacakGerme}
HAREKET = {'otur-kalk': OturKalk, 'duvar-sinav': lambda i: Sinav(i, False), 'tezgah-sinav': lambda i: Sinav(i, True), 'kalca-kopru': Kopru, 'tek-kol-cekis': Cekis, 'duvar-plank': DuvarPlank, 'basamak': Basamak, 'superman': Superman, **YENI}


def sahne(h, en, ornek):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = ornek; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.transparent_max_bounces = 32; c.denoising_prefilter = 'FAST'; c.denoising_quality = 'BALANCED'; c.use_adaptive_sampling = True; c.adaptive_threshold = .04
    s.render.resolution_x = s.render.resolution_y = en; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'; s.render.use_persistent_data = True
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .34
    az, yk, ty, tz, gor, kay = h.kam; a = math.radians(az); uz = 5.05; k = bpy.data.cameras.new('k'); ko = bpy.data.objects.new('k', k); bpy.context.collection.objects.link(ko); s.camera = ko
    hed = V((0, ty, tz)) - V((-math.sin(a), math.cos(a), 0)) * kay; e = math.radians(yk); ko.location = hed + V((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))) * uz
    ko.rotation_euler = (hed - ko.location).to_track_quat('-Z', 'Y').to_euler(); k.sensor_fit = 'VERTICAL'; k.sensor_height = 30; k.lens = 30 * uz / gor; k.dof.use_dof = True; k.dof.focus_distance = uz; k.dof.aperture_fstop = 2.0
    # ana ışık hep kameranın sol önünden, dolgu öbür yandan
    d = lambda r, u, z: (hed.x * 0 + math.cos(a + r) * u, ty + math.sin(a + r) * u, z)
    isik(d(-.12 if az < 0 else -.7, 3.5, 2.6), (0, ty, .8), 190, 1.6, (1, .94, .86)); isik(d(1.45, 3.4, 2.2), (0, ty, .9), 60, 2.5, (.88, .94, 1)); isik((.5, ty + 2.4, 2.6), (0, ty, 1.0), 45, 1.2, (1, .95, .9))


def sigdir(ins, h):
    """Baş, el ve ayak hareketin hiçbir anında kadrajdan taşmaz; bilerek belden yukarı çekilen kadrajın altı kalır."""
    from bpy_extras.object_utils import world_to_camera_view as w
    s = bpy.context.scene; k = s.camera.data; q = []
    for i in range(13): ins.poz(h.poz(h.sure * i / 13)); q += [w(s, s.camera, V(p))[:2] for p in ins.en_alt()[::7]]
    q = np.array(q); a, b = q.min(0), q.max(0); a[1] = max(a[1], .03) if a[1] < -.05 else a[1]
    if a.min() >= .015 and b.max() <= .985: return
    f = max(1, (b - a).max() / .94); k.lens /= f; a, b = .5 + (a - .5) / f, .5 + (b - .5) / f
    kay = [(-(.03 - a[i]) if a[i] < .03 else b[i] - .97 if b[i] > .97 else 0) for i in (0, 1)]; k.shift_x, k.shift_y = kay; print('SIĞDIR', h.__class__.__name__, round(f, 3), kay)


def main():
    a = sys.argv[1:]; fps = 24
    global GORUNUM
    if '--gorunum' in a: k = a.index('--gorunum'); GORUNUM = a[k + 1]; del a[k:k + 2]
    if '--fps' in a: k = a.index('--fps'); fps = int(a[k + 1]); del a[k:k + 2]
    tur = ''; yakin = None; alt_k = None
    if '--alt' in a: k = a.index('--alt'); alt_k = a[k + 1]; del a[k:k + 2]  # önceden çekilmiş temiz karelerin klasörü (--tur kas)
    if '--tur' in a: k = a.index('--tur'); tur = a[k + 1]; del a[k:k + 2]
    if '--yakin' in a: k = a.index('--yakin'); yakin = [float(x) for x in a[k + 1].split(',')]; del a[k:k + 2]  # az,yk,y,z,görüş,kayma
    cins, hid, kar, en, orn, cik = a[0], a[1], a[2], int(a[3]), int(a[4]), a[5]; os.makedirs(cik, exist_ok=True)
    for hid in hid.split(','):
        bpy.ops.wm.read_factory_settings(use_empty=True); ins = Insan(cins); h = HAREKET[hid](ins); an = None
        if GORUNUM in ('isima', 'anatomi', 'cam'):
            import anatomi; an = anatomi.Anatomi(ins, h.kas, GORUNUM == 'anatomi', GORUNUM != 'cam', .945 if GORUNUM == 'cam' else .985)
        ins.poz(h.poz(0)); malzeme(ins, h.kas)
        for o, g, *_ in (an.nesne if an else []): o.data.materials.append(kas_malzeme(o.name, g > 0) if g >= 0 else duz('ic doku', '9A4A40', .6))
        h.esya(); hasattr(h, 'sonra') and h.sonra(0); h.kam = yakin or h.kam; sahne(h, en, orn)
        yakin or sigdir(ins, h)
        n = round(h.sure * fps); pr = re.match(r'parca:(\d+)/(\d+)', kar)
        # Oda sabit: bir kez bütün kare çekilir (zemin), sonra yalnız bedenin ve gölgesinin olduğu pencere; kaslı hâl yalnız beden penceresi.
        sc = bpy.context.scene; from bpy_extras.object_utils import world_to_camera_view as wcv; from PIL import Image, ImageDraw, ImageFilter
        oynar = [o for o in bpy.data.objects if o.name.startswith(('lastik', 'halka')) or o in getattr(getattr(h, 'b', None), 't', []) or o is getattr(h, 'torba', None)]
        def pencere(ts, pay):
            q = []
            for t in ts:
                ins.poz(h.poz(t)); hasattr(h, 'sonra') and h.sonra(t); v = ins.en_alt()[::5]; nk = [V(x) for x in v]
                if pay > .03: nk += [V((x[0], x[1], 0)) for x in v[::3]]
                for o in oynar: nk += [o.matrix_world @ V(c) for c in o.bound_box]
                q += [wcv(sc, sc.camera, x)[:2] for x in nk]
            q = np.array(q); return [max(0, q[:, 0].min() - pay), min(1, q[:, 0].max() + pay), max(0, q[:, 1].min() - pay), min(1, q[:, 1].max() + pay)]
        genel = pencere([h.sure * i / 10 for i in range(11)], .09)
        def cek(yol, p, alt=None):
            r = sc.render; r.use_border = r.use_crop_to_border = p is not None
            if p: r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = p
            r.filepath = yol; bpy.ops.render.render(write_still=True)
            if alt is None: return Image.open(yol).convert('RGB').copy()
            im = Image.open(yol).convert('RGB')
            if GORUNUM == 'isima' and 'kas-' in yol:  # ışık kumaştan taşar: kendisinden gelen fark bulanıp üstüne eklenir
                e = np.asarray(im, np.float32); t0 = np.asarray(alt.crop((int(p[0] * en), en - int(p[2] * en) - im.height, int(p[0] * en) + im.width, en - int(p[2] * en))), np.float32); fk = np.clip((e - t0)[..., :1], 0, 90) * np.array([1, .42, .16], np.float32); b_ = sum(np.asarray(Image.fromarray(np.clip(fk, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r_)), np.float32) for r_ in (en * .008, en * .026)); im = Image.fromarray((255 - (255 - e) * (1 - np.clip(b_ * .55, 0, 255) / 255)).astype(np.uint8))
            x = int(p[0] * en); y = en - int(p[2] * en) - im.height; f = 10; m = Image.new('L', im.size, 0)
            ImageDraw.Draw(m).rectangle((0 if x <= 1 else f, 0 if y <= 1 else f, im.width - (1 if x + im.width >= en - 1 else f), im.height - (1 if y + im.height >= en - 1 else f)), fill=255); m = m.filter(ImageFilter.GaussianBlur(f / 2.5)); o = alt.copy(); o.paste(im, (x, y), m); o.save(yol); return o
        def guc(v, t):
            if an: an.goster(v > 0 and GORUNUM in ('anatomi', 'cam'))
            for m in bpy.data.materials:
                n_ = m.node_tree.nodes if m.node_tree else {}
                if 'guc' in n_: n_['guc'].outputs[0].default_value = v; n_['isi'].outputs[0].default_value = h.caba(t)
        # Beden aynı yerdeyken (duraklar, inişle kalkışın örtüşen yerleri) kare yeniden çekilmez: harita, her karenin hangi kareyi göstereceğini söyler.
        def tekrar():
            v = []; T = []; K = []
            for k in range(n):
                t = k / fps; ins.poz(h.poz(t)); hasattr(h, 'sonra') and h.sonra(t); q = [ins.en_alt()[::7]] + [np.array([o.matrix_world @ V(c) for c in o.bound_box], np.float32) for o in oynar]; q = np.concatenate(q); cb = h.caba(t); v.append((q, cb))
                es = lambda L, gc: next((j for j in sorted(set(L), key=lambda j: abs(v[j][0] - q).max()) if abs(v[j][0] - q).max() < .0016 and (not gc or abs(v[j][1] - cb) < .06)), k)
                T.append(es(T, False)); K.append(es(K, True))
            return T, K
        if pr or kar == 'hepsi':
            T, K = tekrar(); json.dump({'temiz': T, 'kas': K}, open(f'{cik}/{cins}-{hid}.json', 'w')); pay = lambda L: (lambda u: u[len(u) * int(pr[1]) // int(pr[2]):len(u) * (int(pr[1]) + 1) // int(pr[2])] if pr else u)(sorted(set(L)))
            kt, kk = pay(T), pay(K); print('TEKİL', cins, hid, n, len(set(T)), len(set(K)))
        else: ks = range(int(kar.split('-')[0]), min(n, int(kar.split('-')[1]) + 1)) if '-' in kar else [int(x) for x in kar.split(',') if int(x) < n]; T = list(range(n)); kt = kk = list(ks)
        if tur == 'temiz': kk = []
        if tur == 'kas': kt = []
        kt = sorted(set(kt) | (set() if alt_k else {T[k] for k in kk}))
        def dur(k): t = k / fps; ins.poz(h.poz(t)); hasattr(h, 'sonra') and h.sonra(t); return t
        if kt: dur(0); guc(0, 0); zemin = cek(f'{cik}/zemin-{cins}-{hid}.png', None); os.remove(f'{cik}/zemin-{cins}-{hid}.png')
        for k in kt: guc(0, dur(k)); cek(f'{cik}/{cins}-{hid}-{k:03d}.png', genel, zemin)
        for k in kk: t = dur(k); p = pencere([t], .05 if GORUNUM == 'cam' else .02); guc(1, t); cek(f'{cik}/{cins}-{hid}-kas-{k:03d}.png', p, Image.open(f'{alt_k or cik}/{cins}-{hid}-{T[k]:03d}.png').convert('RGB'))
        al = ins.en_alt()[:, 2].min(); print('ÖZET', cins, hid, n, 'kare, en alt z', round(float(al), 3))


if __name__ == '__main__': main()
