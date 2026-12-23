"""Gerçek kas biçimleri: BodyParts3D (© The Database Center for Life Science, CC BY 4.0) kas ağları antrenörün bedenine
oturtulur. Her kas noktası kemik eksenine göre (boy, açı, yarıçap) taşınır; yarıçap iki bedenin deri uzaklığı oranıyla
ölçeklenir, böylece kas kadında da erkekte de kendi çizgisini izler. Ağırlıklar en yakın deri noktalarından gelir: kas
hareketle birlikte uzar ve kısalır. Ağlar depoya girmez (BP3D klasörü: anatomi_indir.sh)."""
import bpy, math, os, numpy as np
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
BP = os.environ.get('BP3D', '/home/claude/bp3d') + '/'
B = 'Bip01 '
BACAK = {'on_bacak': ['rectus femoris', 'vastus lateralis', 'vastus medialis', 'vastus intermedius'], 'kalca': ['gluteus maximus'], 'kalca_yan': ['gluteus medius', 'tensor fasciae latae'],
         'arka_bacak': ['long head of {} biceps femoris', 'short head of {} biceps femoris', 'semitendinosus', 'semimembranosus'],
         'baldir': ['medial head of {} gastrocnemius', 'lateral head of {} gastrocnemius', 'soleus']}
KOMSU = ['sartorius', 'gracilis', 'adductor longus', 'adductor magnus', 'gluteus medius', 'tensor fasciae latae']


def yukle(ad): d = np.load(BP + ad + '.npz'); return d['v'].astype(np.float64), d['t']
def yumusat(a, n=2):
    for _ in range(n): a = (np.roll(a, 1, 1) + 2 * a + np.roll(a, -1, 1)) / 4; a[1:-1] = (a[:-2] + 2 * a[1:-1] + a[2:]) / 4
    return a


class Silindir:
    """Bir uzvun ekseni ve derisinin (boy, açı) → yarıçap haritası."""
    T0, T1, NT, NA = -.65, 1.05, 70, 72
    def __init__(s, agac, O, K, sx, orta):
        s.O, s.K, s.sx = np.array(O), np.array(K), sx; s.L = np.linalg.norm(s.K - s.O); s.ax = (s.K - s.O) / s.L
        on = np.array([0, -1., 0]); s.on = on - s.ax * on.dot(s.ax); s.on /= np.linalg.norm(s.on); yan = np.cross(s.ax, s.on); s.yan = yan * (1 if yan[0] * sx > 0 else -1)
        R = np.full((s.NT, s.NA), np.nan)
        for i in range(s.NT):
            c = s.O + s.ax * (s.T0 + (s.T1 - s.T0) * i / (s.NT - 1)) * s.L
            for j in range(s.NA):
                a = 2 * math.pi * j / s.NA; d = s.on * math.cos(a) + s.yan * math.sin(a); sn = abs(c[0] / d[0]) if orta and d[0] * sx < 0 else .3
                # dıştan içe: en dıştaki deri, orta düzlemi geçmeden
                u = min(sn, .3); h = agac.ray_cast(V(c + d * u), V(-d), u); r = u if u < .3 and h[0] is not None and h[3] < 1e-3 else (u - h[3] if h[0] is not None else u if u < .3 else np.nan)
                R[i, j] = r
        for j in range(s.NA):
            k = np.isnan(R[:, j])
            if k.any() and not k.all(): R[k, j] = np.interp(np.flatnonzero(k), np.flatnonzero(~k), R[~k, j])
        s.R = yumusat(np.nan_to_num(R, nan=.08))
    def kutup(s, p):
        d = p - s.O; t = d @ s.ax / s.L; d = d - np.outer(t * s.L, s.ax); return t, np.arctan2(d @ s.yan, d @ s.on) % (2 * math.pi), np.linalg.norm(d, axis=1)
    def yari(s, t, a):
        x = np.clip((t - s.T0) / (s.T1 - s.T0) * (s.NT - 1), 0, s.NT - 1.001); y = a / (2 * math.pi) * s.NA; i, j = x.astype(int), y.astype(int) % s.NA; f, g = x - i, y - np.floor(y); k = (j + 1) % s.NA
        return (s.R[i, j] * (1 - g) + s.R[i, k] * g) * (1 - f) + (s.R[i + 1, j] * (1 - g) + s.R[i + 1, k] * g) * f
    def nokta(s, t, a, r): return s.O + np.outer(t * s.L, s.ax) + (np.cos(a) * r)[:, None] * s.on + (np.sin(a) * r)[:, None] * s.yan


class Anatomi:
    def __init__(s, ins, kaslar, boru=False, komsu=True, pay=.985):
        """kaslar: uret.py'deki gibi {ad: güç}. Nesneler gizli başlar; goster(True) ile açılır."""
        s.ins = ins; s.nesne = []; me = ins.mesh.data; W = np.array(ins.mesh.matrix_world); n = len(me.vertices); v = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3) @ W[:3, :3].T + W[:3, 3]; s.v = v
        me.calc_loop_triangles(); t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', t); av = BVHTree.FromPolygons(v.tolist(), t.reshape(-1, 3).tolist())
        dv, dt = yukle('skin'); bs = BVHTree.FromPolygons(dv.tolist(), dt.tolist()); kd = KDTree(n)
        for i, p in enumerate(v): kd.insert(p, i)
        kd.balance(); s.kd = kd; gad = {g.index: g.name for g in ins.mesh.vertex_groups}; s.gr = [[(gad[g.group], g.weight) for g in x.groups] for x in me.vertices]
        s.hedef = np.zeros(n)
        for yon, y, sx in (('left', 'L', 1), ('right', 'R', -1)):
            f = yukle(yon + ' femur')[0]; ti = yukle(yon + ' tibia')[0]; ust = f[f[:, 2] > f[:, 2].max() - .05]; bas = ust[np.abs(ust[:, 0]) < np.abs(ust[:, 0]).min() + .045].mean(0)
            diz = f[f[:, 2] < f[:, 2].min() + .035].mean(0); bil = ti[ti[:, 2] < ti[:, 2].min() + .03].mean(0); h = ins.h
            uy = (Silindir(bs, bas, diz, sx, True), Silindir(av, h[B + y + ' Thigh'], h[B + y + ' Calf'], sx, True)); bl = None
            is_ = {}
            for k, g in kaslar.items():
                if '@' in k and not (sx > 0): continue
                for m in BACAK.get(k.split('@')[0], []): is_[m] = (g, k)
            for m in KOMSU if komsu else (): is_.setdefault(m, (0, 'komsu'))
            for m, (g, k) in is_.items():
                if k.startswith('baldir'): bl = bl or (Silindir(bs, diz, bil, sx, True), Silindir(av, h[B + y + ' Calf'], h[B + y + ' Foot'], sx, True)); a, b = bl
                else: a, b = uy
                ad = m.format(yon) if '{}' in m else f'{yon} {m}'; p, tr = yukle(ad); tt, aa, rr = a.kutup(p); q = b.nokta(tt, aa, rr * np.clip(b.yari(tt, aa) / a.yari(tt, aa), .5, 1.8) * pay)
                s.kur(ad, q, tr, g, a, tt)
            if boru: s.boru(uy[1], y)
        s.maske()
    def kur(s, ad, q, tr, g, a, tt):
        me = bpy.data.meshes.new(ad); me.from_pydata(q.tolist(), [], tr.tolist()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o = bpy.data.objects.new('kas ' + ad, me); bpy.context.collection.objects.link(o)
        c = q - q.mean(0); _, _, U = np.linalg.svd(c, full_matrices=False); l = c @ U[0]; l = (l - l.min()) / (np.ptp(l) + 1e-9); me.attributes.new('boy', 'FLOAT', 'POINT').data.foreach_set('value', l)
        for k, e in (('e1', c @ U[1]), ('e2', c @ U[2]), ('e0', c @ U[0])): me.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', e)
        me.attributes.new('ek', 'FLOAT', 'POINT').data.foreach_set('value', np.ones(len(q)) if tt is None else tt)
        W = {}; ters = B + ('R ' if a.sx > 0 else 'L ')  # uyluk araları yakın: öbür bacağın kemiği karışmasın
        for i, p in enumerate(q):
            for (_, j, d) in s.kd.find_n(V(p), 14):
                w = 1 / (d + .012) ** 2
                for gn, gw in s.gr[j]:
                    if gn.startswith(ters): continue
                    W.setdefault(gn, {}); W[gn][i] = W[gn].get(i, 0) + w * gw
        T = np.zeros(len(q))
        for d in W.values(): T[list(d)] += list(d.values())
        for i in np.flatnonzero(T == 0): W.setdefault(B + 'Pelvis', {})[i] = 1; T[i] = 1
        for gn, d in W.items():
            vg = o.vertex_groups.new(name=gn)
            for i, w in d.items(): vg.add([i], w / T[i], 'REPLACE')
        md = o.modifiers.new('arm', 'ARMATURE'); md.object = s.ins.arm; o.hide_render = True; o['guc'] = g; s.nesne.append((o, g, q, tr))
    def maske(s):
        """Derinin altında çalışan kas olan yer (0-1), kenarları yumuşak: 'kasalan' (güç) ve 'acik' (kumaşın saydamlaştığı yer)."""
        me = s.ins.mesh.data; n = len(s.v); nn = np.empty(n * 3, np.float32); me.vertices.foreach_get('normal', nn); W = np.array(s.ins.mesh.matrix_world)[:3, :3]; nn = nn.reshape(-1, 3) @ W.T; nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-9
        A = np.zeros(n); K = np.zeros(n)
        for o, g, q, tr in s.nesne:
            if g <= 0: continue
            ag = BVHTree.FromPolygons(q.tolist(), tr.tolist()); lo, hi = q.min(0) - .05, q.max(0) + .05
            for i in np.flatnonzero(((s.v > lo) & (s.v < hi)).all(1)):
                h = ag.ray_cast(V(s.v[i] + nn[i] * .012), V(-nn[i]), .075)
                if h[0] is None: continue
                c = ag.ray_cast(h[0] - V(nn[i]) * .001, V(-nn[i]), .1); kal = c[3] if c[0] is not None else .01  # kasın kalınlığı: karın ortası parlak, uçlar sönük
                A[i] = max(A[i], g); K[i] = max(K[i], g * (.22 + .78 * min(1, kal / .034) ** 1.4))
        if (K > 0).any(): K = np.minimum(K / np.percentile(K[K > 0], 80), 1) * max(g for _, g, *_ in s.nesne)
        kn = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get('vertices', kn); kn = kn.reshape(-1, 2)
        # dikişlerde ayrık noktalar aynı yerde: ortak ortalama
        anah = {}; es = np.array([anah.setdefault(tuple(np.round(p, 4)), len(anah)) for p in s.v]); N = len(anah); say = np.bincount(es, minlength=N); e = es[kn]; e = e[e[:, 0] != e[:, 1]]
        dg = np.bincount(e.ravel(), minlength=N).clip(1)
        def yay(X, k):
            for _ in range(k): Y = np.bincount(e[:, 0], X[e[:, 1]], N) + np.bincount(e[:, 1], X[e[:, 0]], N); X = X * .4 + Y / dg * .6
            return X
        for ad, k, X in (('acik', 3, A), ('kasalan', 4, K)): me.attributes.new(ad, 'FLOAT', 'POINT').data.foreach_set('value', yay(np.bincount(es, X, N) / say, k)[es].astype(np.float32))
    def boru(s, sil, y):
        """Kasların ardındaki doku: uzvun deri haritasından, içeride düz bir gövde (aralardan arka plan görünmesin)."""
        ts = np.linspace(-.12, .97, 40); n = sil.NA; aa = np.arange(n) * 2 * math.pi / n; q = np.concatenate([sil.nokta(np.full(n, t), aa, sil.yari(np.full(n, t), aa) * .80) for t in ts])
        tr = [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n] for i in range(39) for j in range(n)] + [[i * n + j, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(39) for j in range(n)]
        s.kur('ic ' + y, q, np.array(tr), -1, sil, None)
    def goster(s, ac):
        for o, *_ in s.nesne: o.hide_render = not ac


# ------------------------------------------------------------------ köşedeki kas haritası: ayakta duran beden, bütün kaslar
GOVDE = {'gogus': ['clavicular part of {} pectoralis major', 'sternocostal part of {} pectoralis major', 'abdominal part of {} pectoralis major'],
         'sirt': ['latissimus dorsi', 'teres major', 'ascending part of {} trapezius', 'transverse part of {} trapezius'],
         'sirt_ust': ['ascending part of {} trapezius', 'transverse part of {} trapezius', 'infraspinatus muscle', 'teres major', 'rhomboid major'],
         'karin': ['rectus abdominis', 'external oblique'], 'bel': ['iliocostalis lumborum', 'iliocostalis thoracis', 'longissimus thoracis']}
KOL = {'omuz': ['clavicular part of {} deltoid', 'acromial part of {} deltoid', 'spinal part of {} deltoid'], 'biseps': ['short head of {} biceps brachii', 'long head of {} biceps brachii'],
       'triseps': ['medial head of {} triceps brachii', 'lateral head of {} triceps brachii', 'long head of {} triceps brachii']}


class Ayakta:
    """Kasları o anki duruşa (ayakta, kollar yanda) doğrudan oturtur; iskelete bağlamaz. s.kas[(ad, yan)] = nesneler."""
    def __init__(s, ins, pay=.97):
        s.ins, s.pay, s.kas = ins, pay, {}; v = ins.en_alt(); me = ins.mesh.data; me.calc_loop_triangles(); t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', t); t = t.reshape(-1, 3)
        gad = {g.index: g.name for g in ins.mesh.vertex_groups}; w = lambda *k: np.array([sum(g.weight for g in x.groups if any(a in gad[g.group] for a in k)) for x in me.vertices]); kolw = w('UpperArm', 'Forearm', 'Hand', 'Finger'); s.ustkol = w('UpperArm')
        dv, dt = yukle('skin'); bk = (np.abs(dv[:, 0]) > np.where(dv[:, 2] > 1.2, .30, np.where(dv[:, 2] > .85, .163, .20))); sec = lambda tr, k: tr[~k[tr].any(1)]
        s.av = BVHTree.FromPolygons(v.tolist(), sec(t, kolw > .5).tolist()); s.bs = BVHTree.FromPolygons(dv.tolist(), sec(dt, bk).tolist()); s.v, s.kolw, s.dv, s.bk = v, kolw, dv, bk
        n = ins.nokta
        for yon, y, sx in (('left', 'L', 1), ('right', 'R', -1)):
            f = yukle(yon + ' femur')[0]; ti = yukle(yon + ' tibia')[0]; ust = f[f[:, 2] > f[:, 2].max() - .05]; bas = ust[np.abs(ust[:, 0]) < np.abs(ust[:, 0]).min() + .045].mean(0); diz = f[f[:, 2] < f[:, 2].min() + .035].mean(0); bil = ti[ti[:, 2] < ti[:, 2].min() + .03].mean(0)
            hu = yukle(yon + ' humerus')[0]; b1 = hu[hu[:, 2] > hu[:, 2].max() - .045]; om = b1[np.abs(b1[:, 0]) < np.abs(b1[:, 0]).min() + .04].mean(0); dir_ = hu[hu[:, 2] < hu[:, 2].min() + .03].mean(0)
            s.bp = {'kalca': bas, 'omuz': om}; a, b = Silindir(s.bs, bas, diz, sx, True), Silindir(s.av, n(y + ' Thigh'), n(y + ' Calf'), sx, True); c, d = Silindir(s.bs, diz, bil, sx, True), Silindir(s.av, n(y + ' Calf'), n(y + ' Foot'), sx, True)
            for k, L in BACAK.items():
                p, q = (c, d) if k == 'baldir' else (a, b)
                for m in L: s.ekle(k, y, m, yon, lambda x, p=p, q=q: (lambda t, u, r: q.nokta(t, u, r * np.clip(q.yari(t, u) / p.yari(t, u), .5, 1.8) * pay))(*p.kutup(x)))
            gv = s.govde(bas, om, n(y + ' Thigh'), n(y + ' UpperArm'))
            for k, L in GOVDE.items():
                for m in L: s.ekle(k, y, m, yon, gv)
            kl = s.kol(om, dir_, np.array(n(y + ' UpperArm')), np.array(n(y + ' Forearm')))
            for k, L in KOL.items():
                for m in L: s.ekle(k, y, m, yon, kl)
    def ekle(s, k, y, m, yon, f):
        ad = m.format(yon) if '{}' in m else f'{yon} {m}'; o = bpy.data.objects.get('kas ' + ad)
        if not o:
            p, tr = yukle(ad); q = f(p); me = bpy.data.meshes.new(ad); me.from_pydata(q.tolist(), [], tr.tolist()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o = bpy.data.objects.new('kas ' + ad, me); bpy.context.collection.objects.link(o)
            c = q - q.mean(0); _, _, U = np.linalg.svd(c, full_matrices=False); l = c @ U[0]; l = (l - l.min()) / (np.ptp(l) + 1e-9)
            for a, e in (('boy', l), ('e0', c @ U[0]), ('e1', c @ U[1]), ('e2', c @ U[2])): me.attributes.new(a, 'FLOAT', 'POINT').data.foreach_set('value', e)
        s.kas.setdefault((k, y), []).append(o)
    def govde(s, kb, ob, ka, oa):
        """Gövde: boy kalça ve omuz eklemine göre, en her yükseklikte iki bedenin gövde genişliği (omuzda eklem aralığı) oranıyla."""
        zb, zo = kb[2], ob[2]; yb, yo = ka.z, oa.z; u = np.linspace(-.15, 1.35, 31)
        def kesit(v, z): q = v[np.abs(v[:, 2] - z) < .02]; return (np.percentile(np.abs(q[:, 0]), 98), q[:, 1].min(), q[:, 1].max()) if len(q) > 8 else (np.nan,) * 3
        B_ = np.array([kesit(s.dv[~s.bk], zb + (zo - zb) * i) for i in u]); A_ = np.array([kesit(s.v[s.kolw < .3], yb + (yo - yb) * i) for i in u])
        r = A_[:, 0] / B_[:, 0]; ro = abs(oa.x) / abs(ob[0]); k = np.clip((u - .62) / .25, 0, 1); r = np.where(np.isnan(r), ro, r) * (1 - k) + ro * k; r = np.convolve(np.pad(r, 2, 'edge'), np.ones(5) / 5, 'valid')
        for M in (A_, B_):
            for j in (1, 2): i = np.isnan(M[:, j]); M[i, j] = np.interp(u[i], u[~i], M[~i, j]); M[:, j] = np.convolve(np.pad(M[:, j], 5, 'edge'), np.ones(11) / 11, 'valid')  # göğüs çıkıntısı karnı kırıştırmasın
        def f(p):
            t = (p[:, 2] - zb) / (zo - zb); I = lambda M: np.interp(t, u, M); d = (p[:, 1] - I(B_[:, 1])) / (I(B_[:, 2]) - I(B_[:, 1])); return np.stack([p[:, 0] * I(r), I(A_[:, 1]) + d * (I(A_[:, 2]) - I(A_[:, 1])), yb + t * (yo - yb)], 1)
        return f
    def kol(s, O, K, P, Q):
        ax, bx = (K - O) / np.linalg.norm(K - O), (Q - P) / np.linalg.norm(Q - P); R = np.array(V(ax).rotation_difference(V(bx)).to_matrix())
        def kal(v, O, a, L): d = v - O; t = d @ a / L; r = np.linalg.norm(d - np.outer(t * L, a), axis=1); return np.median(r[(np.abs(t - .55) < .12) & (r < .075)])
        LO, LP = np.linalg.norm(K - O), np.linalg.norm(Q - P); m = kal(s.v[s.ustkol > .6], P, bx, LP) / kal(s.dv, O, ax, LO); m = float(np.clip(m, .75, 1.25)) if m == m else 1.0
        def f(p): d = p - O; t = d @ ax; e = (d - np.outer(t, ax)) * m; return P + np.outer(t * LP / LO, bx) + e @ R.T
        return f
