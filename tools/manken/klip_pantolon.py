"""Z6-F2 pilot klip: pantolon beli (docs/PLAN_BEDEN2.md §5 storyboard). Blender 4.2, Cycles CPU, şeffaf zemin.
Çalıştır:  "$BLENDER" -b --factory-startup -P tools/manken/klip_pantolon.py -- [e|k] [--ornek 20] [--kare 0,40,95]
           (BLENDER ortam değişkeni Blender 4.2'nin yolu; --oku yalnız yakın çekim ve duruş karesi)
Önce:      python tools/manken/mezura_doku.py ; python tools/manken/pantolon_beli.py   (doku ve geo.json kesiti)
Çıktı:     cikti/klip/<cins>-pantolonBel/0000.png … + oku.png (yakın çekim) + durus.png (bütün beden, 4:3)
           + kaplama.json (balon konumu; 0 ucu ve cm çizgilerinin ekran konumları, okuma noktası denetimi için)
Paketleme: python tools/manken/klip_pantolon_paketle.py  (iki tema, WebM + MP4 + poster + kart görselleri)

Zaman çizelgesi (3,2 sn, 30 kare/sn, 96 kare):
  0–18   0,0–0,6 sn  kamera önden, bel–kalça yakın planı, hafifçe yaklaşır; şerit yok
  18–54  0,6–1,8 sn  metal 0 ucu önde belirir, mezura (#FF8A5B, numaralı) oradan izleyicinin sağına doğru açılır,
                     arkadan dolanır; kemer hizasında, önde hafif aşağı eğik (kesit 8°)
  54–78  1,8–2,6 sn  kamera 15° döner (yan ve arka görünür)
  78–96  2,6–3,2 sn  şerit soldan gelip 0 ucunun altına girer: 0 ucu, alttaki turun 98 çizgisinin tam üstünde;
                     değer balonu (kaplama); hafif uzaklaşma, döngüye geçiş
"""
import json
import math
import os
import sys

import bpy
from mathutils import Vector

KOK = os.path.dirname(os.path.abspath(__file__))
_kaynak = open(os.path.join(KOK, 'render.py'), encoding='utf-8').read()
_kaynak = _kaynak[:_kaynak.rstrip().rfind('main()')]
exec(compile(_kaynak, os.path.join(KOK, 'render.py'), 'exec'))
_klip = open(os.path.join(KOK, 'klip.py'), encoding='utf-8').read()
_klip = _klip[_klip.index('def deger_dugumu'):_klip.index('def ana():')]
exec(compile(_klip, os.path.join(KOK, 'klip.py'), 'exec'))  # deger_dugumu, isikli_malzeme

KLIP = os.path.join(CIKTI, 'klip')
KW = KH = 720
FPS, N = 30, 96
TURUNCU = (1.0, 0.541, 0.357)   # #FF8A5B (Kiloa turuncusu, storyboard)
SONUC = 88                       # 2,95 sn: uçlar buluşmuş (balon, 'Oku' ve 'Neye yarar' kartları)


def argumanlar():
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    ornek, kareler = 24, None
    oku = '--oku' in a
    if oku:
        a.remove('--oku')
    if '--ornek' in a:
        i = a.index('--ornek'); ornek = int(a[i + 1]); del a[i:i + 2]
    if '--kare' in a:
        i = a.index('--kare'); d = a[i + 1]; del a[i:i + 2]
        kareler = []
        for parca in d.split(','):
            bas, _, son = parca.partition('-')
            kareler += list(range(int(bas), int(son) + 1)) if son else [int(bas)]
    return set(a) or {'e'}, ornek, kareler, oku


BINDIR = 0.03      # m: şeridin 0 ucu alttaki tura bu kadar biner
UST = 0.0012       # m: üstteki (0 ucu) katın alttaki katın ne kadar dışında durduğu
UC_BOY = 0.011     # m: metal 0 ucunun boyu (gerçek terzi mezurasındaki gibi ~1 cm)
YARI = 0.01        # m: şerit eninin yarısı (2 cm; rakamlar 720 px'te okunsun)


def yumusak(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def serit_pantolon(s, k, ileri, mez, met, govde, isin=0.08, yuz=False):
    """Pantolon beli şeridi: 0 ucu önde ve ÜSTTE, alttaki turun kesit çevresi çizgisinin (98) tam üstünde.

    Ölçek: doku u koordinatı kesit yolunun kendi yay uzunluğundan verilir ve tam tur kesit çevresine eşitlenir
    (yol 0,5 cm'lik çokgen; çevre ise zarfın kendisi). Gövdeden dışarı itilen noktaların uzunluğu kullanılmaz:
    1-2 mm dışarı itmek turu ~1 cm uzatıyor ve okunan sayıyı kaydırıyordu (ilk teslimdeki hata buydu; ayrıca
    şeridin sonu üstteydi ve 0 ucu altta kalıyordu).
    Yol önden başlar, görüntünün sağına ilerler (rakamlar düz okunur), arkadan dolanır, soldan gelip 0 ucunun
    ALTINA girer ve BINDIR kadar ilerler. Bir nokta ile tam tur sonraki nokta aynı taban noktasıdır; bu yüzden
    0 ucunun altındaki nokta u = çevre (cm) olur.
    Gövdeye oturma: kesit düzlemine dik 2 cm'lik şeridin üst kenarı karnın eğiminde gövdenin içinde kalıyordu
    (çizgiler örtülüyordu). Her enine satır (alt, orta, üst) gövde yüzeyine dışarıdan ışın atılarak yalnız dışa
    doğru itilir: şerit karna yatar, içbükey yerlerde (bel çukuru) yine köprü kurar; uzunluk ölçeği değişmez.
    Uzuvlar (Sıra 17, klip_olcu.py): isin ışının dışarıdan başladığı mesafe (m); yuz=True ise yalnız dışa bakan yüzey
    sayılır (uyluk iç yanında öbür uyluğun, kol iç yanında gövdenin içi şeridi itmesin). Varsayılanlar pilotunkiyle aynı.
    Dönüş: (şerit, metal uç, bilgi); bilgi['nokta'](cm, alt) şeritte u = cm olan noktanın dünya konumu."""
    yol = [bl(p) for p in k['yol']]
    n = (bl(k['normal']) - bl([0, 0, 0])).normalized()
    c = bl(k['merkez'])
    on = max(range(len(yol)), key=lambda i: -((yol[i] - c).normalized().dot(ileri)))
    yol = yol[on:] + yol[:on]
    N = len(yol)
    L = sum((yol[(i + 1) % N] - yol[i]).length for i in range(N))
    olc = k['cevre'] / 100.0 / L            # taban yay uzunluğu → gerçek cm (tam tur = kesit çevresi)
    adim = L / N
    tasma = int(round(BINDIR / adim))
    rampa = int(round(0.015 / adim))       # üst kat, bindirme bitince 1,5 cm içinde gövdeye iner
    M = N + tasma
    t = [0.0]
    for i in range(1, M):
        t.append(t[-1] + (yol[i % N] - yol[(i - 1) % N]).length * olc)

    def disa(i):
        p = yol[i % N]
        d = (p - c) - n * (p - c).dot(n)
        return d.normalized()

    def ek(i):
        if i < tasma:
            kat = 1.0
        elif i < tasma + rampa:
            kat = 1.0 - yumusak((i - tasma + 1) / (rampa + 1))
        else:
            kat = 0.0
        return 0.001 + UST * kat

    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get()
    agac = BVHTree.FromObject(govde.evaluated_get(dg), dg)   # alt bölümlemeli (render) yüzey
    ENINE = (-1.0, 0.0, 1.0)                                 # alt kenar, orta, üst kenar (YARI katı)

    def otur(o_, d):
        """o_ noktasından d yönünde gövde yüzeyi o_'nun ne kadar dışında (≤ 0: içeride ya da köprü)."""
        hit = agac.ray_cast(o_ + d * isin, -d, isin * 2)
        if hit[0] is None or (yuz and hit[1].dot(d) <= 0):
            return 0.0
        return max(0.0, isin - hit[3])

    itme = [[otur(yol[i % N] + n * (YARI * e), disa(i)) for e in ENINE] for i in range(M)]
    # İtme miktarı (yalnız dışa doğru sayı) boyuna yumuşatılır, konum değil: konumu yumuşatmak uçları şerit
    # boyunca içeri çekiyordu (0 ucu ~2 mm kayıyordu). Böylece her satırın u konumu tam t[i]'de kalır.
    for _ in range(2):
        itme = [[(itme[max(i - 1, 0)][e] + itme[i][e] * 2 + itme[min(i + 1, M - 1)][e]) / 4 for e in range(3)] for i in range(M)]
    R = [[yol[i % N] + n * (YARI * e) + disa(i) * (itme[i][j] + ek(i)) for j, e in enumerate(ENINE)] for i in range(M)]
    P = [r[1] for r in R]
    kv, uv, il = [], [], []
    for i in range(M):
        kv += R[i]
        uv += [(t[i] / 1.6, 0.0), (t[i] / 1.6, 0.5), (t[i] / 1.6, 1.0)]  # doku 1,6 m (mezura_doku.py); v = 1 üst kenar
        il += [(t[i] / t[-1], 0.0)] * 3                    # açılma sırası: 0 ucundan başlar
    ky = [q for i in range(M - 1) for q in ((3 * i, 3 * i + 3, 3 * i + 4, 3 * i + 1), (3 * i + 1, 3 * i + 4, 3 * i + 5, 3 * i + 2))]
    me = bpy.data.meshes.new('serit')
    me.from_pydata([tuple(x) for x in kv], [], ky)
    uvl = me.uv_layers.new(name='UV')
    ill = me.uv_layers.new(name='ilerle')
    for poly in me.polygons:
        for li in poly.loop_indices:
            vi = me.loops[li].vertex_index
            uvl.data[li].uv = uv[vi]
            ill.data[li].uv = il[vi]
    me.uv_layers.active = uvl
    me.shade_smooth()
    o = bpy.data.objects.new('serit', me)
    s.collection.objects.link(o)
    o.data.materials.append(mez)
    kal = o.modifiers.new('kalinlik', 'SOLIDIFY')
    kal.thickness = 0.0005
    kal.offset = 0.0
    kal.use_rim = False

    def nokta(cm, alt=False, e=1):
        """Şeritte u = cm olan nokta (e: 0 alt kenar, 1 orta, 2 üst kenar) ve dışa yön. alt=True: alttaki tur."""
        tt = cm / 100.0
        bas = N if alt and tt >= t[N] else 0
        for i in range(bas, M - 1):
            if t[i] <= tt <= t[i + 1]:
                f = (tt - t[i]) / (t[i + 1] - t[i])
                return R[i][e].lerp(R[i + 1][e], f), disa(i).lerp(disa(i + 1), f).normalized()
        raise ValueError(cm)

    def enine(cm, oran, alt=False):
        """Enine konum: oran -1 alt kenar, 0 orta, 1 üst kenar (orta ile kenar arasında doğrusal)."""
        q1, d = nokta(cm, alt, 1)
        q2, _ = nokta(cm, alt, 2 if oran >= 0 else 0)
        return q1.lerp(q2, abs(oran)), d

    # Metal 0 ucu: şeridin ilk UC_BOY'unu saran ince kılıf; ucu tam u = 0'da (0 çizgisi = metalin ucu)
    halka = []
    for j in range(9):
        cm = UC_BOY * 100 * j / 8
        qa, d = nokta(cm, e=0)
        qu, _ = nokta(cm, e=2)
        a_, b_ = -0.0005, 0.0006                           # radyal: şeridin altından üstüne (şerit ±0,25 mm)
        w_ = 0.0006                                        # kenarlardan taşma
        halka.append([qa + d * a_ - n * w_, qu + d * a_ + n * w_, qu + d * b_ + n * w_, qa + d * b_ - n * w_])
    mv = [tuple(x) for h in halka for x in h]
    mf = []
    for j in range(len(halka) - 1):
        for e in range(4):
            mf.append((4 * j + e, 4 * j + (e + 1) % 4, 4 * (j + 1) + (e + 1) % 4, 4 * (j + 1) + e))
    mf.append((3, 2, 1, 0))
    son = 4 * (len(halka) - 1)
    mf.append((son, son + 1, son + 2, son + 3))
    mm = bpy.data.meshes.new('serit_uc')
    mm.from_pydata(mv, [], mf)
    mm.validate()
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(mm)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mm)
    bm.free()
    uc = bpy.data.objects.new('serit_uc', mm)
    s.collection.objects.link(uc)
    uc.data.materials.append(met)
    pah = uc.modifiers.new('pah', 'BEVEL')
    pah.width = 0.00035
    pah.segments = 2
    bilgi = {'N': N, 'tasma': tasma, 'L_yol_cm': L * 100, 'cevre_cm': k['cevre'], 'olcek': olc, 'tur_cm': t[N] * 100,
             'nokta': nokta, 'enine': enine, 'n': n}
    return o, uc, bilgi


def acilan(mez, kareler_):
    m = mez.copy()
    m.name = 'mezura_klip'
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    cikis = nt.nodes['Material Output']
    uvn = nt.nodes.new('ShaderNodeUVMap'); uvn.uv_map = 'ilerle'
    ayir = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(uvn.outputs['UV'], ayir.inputs[0])
    ac = deger_dugumu(nt, 'acilim', kareler_)
    kucuk = nt.nodes.new('ShaderNodeMath'); kucuk.operation = 'LESS_THAN'
    nt.links.new(ayir.outputs['X'], kucuk.inputs[0]); nt.links.new(ac.outputs[0], kucuk.inputs[1])
    seffaf = nt.nodes.new('ShaderNodeBsdfTransparent')
    karis = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(kucuk.outputs[0], karis.inputs['Fac'])
    nt.links.new(seffaf.outputs[0], karis.inputs[1])
    nt.links.new(b.outputs[0], karis.inputs[2])
    nt.links.new(karis.outputs[0], cikis.inputs['Surface'])
    # Şeridin açılma fcurve'leri doğrusal olsun (eşit hızla sarılsın), uçlarda yumuşak
    return m


def ana():
    global MERCAN
    secili, ornek, kareler, yalniz_oku = argumanlar()
    geo = json.load(open(os.path.join(CIKTI, 'geo.json'), encoding='utf-8'))
    s, co = sahne_kur(ornek)
    s.render.use_persistent_data = True
    s.cycles.max_bounces = 3
    s.cycles.transparent_max_bounces = 32
    s.cycles.denoising_prefilter = 'FAST'
    s.render.fps = FPS
    s.frame_start, s.frame_end = 0, N - 1
    MERCAN = TURUNCU  # malzeme_mezura bu rengi kullanır (yalnız bu klip)
    kil, mez, met = malzeme_kil(), malzeme_mezura(), malzeme_metal()
    # Metal 0 ucu: nikel kaplama gibi açık, hafif mat (koyu stüdyoda ayna metal siyah görünüyordu)
    mb = met.node_tree.nodes['Principled BSDF']
    mb.inputs['Base Color'].default_value = (0.86, 0.86, 0.88, 1)
    mb.inputs['Metallic'].default_value = 0.65
    mb.inputs['Roughness'].default_value = 0.38
    # Numaralı doku (mezura_doku.py): 0–160 cm, uçların buluştuğu yerde gerçek çevre okunur
    doku = os.path.join(CIKTI, 'mezura-turuncu.png')
    if os.path.exists(doku):
        t = next(n for n in mez.node_tree.nodes if n.type == 'TEX_IMAGE')
        t.image = bpy.data.images.load(doku)
        t.image.colorspace_settings.name = 'sRGB'
        t.extension = 'CLIP'
    for cins in secili:
        y = geo['yakin'][cins]['pantolonBel']
        k = y['dogru']
        v = next(x for x in geo['varyantlar'] if x['id'] == y['varyant'])
        temizle('govde', 'goz', 'serit', 'isaret', 'giysi', 'hata', 'klip')
        govde = govde_yukle(s, os.path.join(CIKTI, v['obj']), kil, v['gozler'], giysi=v['giysi'])
        c = bl(k['elips']['merkez'])
        a = k['elips']['a'] / 100.0
        olcek = 2 * a * 1.25
        ON, YUK = 0.0, 8.0                    # önden, hafif yukarıdan (şerit elips görünür)
        ileri = kamera(co, c, ON, YUK, olcek)
        # Yol yönü: önden izleyicinin sağına (görüntünün sağı) doğru gitsin. Mezura rakamları ilerleme yönünde
        # basılı; şerit ekranda sağa ilerlerse rakamlar düz okunur (sola ilerleyince ayna görüntüsü çıkıyordu).
        yol = list(k['yol'])
        goruntu_sag = Vector((math.cos(math.radians(ON)), math.sin(math.radians(ON)), 0))
        on_i = max(range(len(yol)), key=lambda i: -((bl(yol[i]) - c).normalized().dot(ileri)))
        sonraki = bl(yol[(on_i + 3) % len(yol)]) - bl(yol[on_i])
        if sonraki.dot(goruntu_sag) < 0:
            yol = yol[::-1]
        k = {**k, 'yol': yol}
        o, uc, bilgi = serit_pantolon(s, k, ileri, mez, met, govde)
        print(f"yol {bilgi['L_yol_cm']:.2f} cm, kesit çevresi {bilgi['cevre_cm']:.2f} cm, ölçek {bilgi['olcek']:.5f}, "
              f"tam tur (doku) {bilgi['tur_cm']:.3f} cm", flush=True)
        o.data.materials[0] = acilan(mez, [(0, 0.0), (18, 0.0), (54, 0.80), (78, 0.965), (84, 1.0), (N - 1, 1.0)])
        # Metal uç: şerit açılmaya başladığında (0,6 sn) görünür; önce 0 ucu konur, şerit oradan sarılır
        for f, gizli in ((0, True), (18, False)):
            uc.hide_render = gizli
            uc.keyframe_insert('hide_render', frame=f)
        bpy.context.view_layer.update()
        q0, _ = bilgi['nokta'](0.0)
        on_nokta, _ = bilgi['nokta'](0.0, e=2)                 # 0 ucunun üst köşesi (balon buraya iner)

        # Kamera: önden hafif yaklaşma (0–18), sabit (18–54), 15° dönüş (54–68) ve geri (72–84), hafif uzaklaşma (84–95)
        for f, (aci, olc) in ((0, (ON, olcek * 1.07)), (18, (ON, olcek)), (54, (ON, olcek)), (66, (ON - 15, olcek * 1.02)),
                              (74, (ON - 15, olcek * 1.02)), (84, (ON, olcek)), (N - 1, (ON, olcek * 1.06))):
            kamera(co, c, aci, YUK, olc)
            co.keyframe_insert('location', frame=f)
            co.keyframe_insert('rotation_euler', frame=f)
            co.data.keyframe_insert('ortho_scale', frame=f)

        # Kaplama: her karede 0 ucunun ekran konumu (değer balonu). Ölçüm: 0 ucu ve alttaki turun cm çizgilerinin
        # ekran konumu (çizgiler şeridin üst kenarından iner; noktalar üst kenarın biraz altında). Paketleyici render
        # karesinde koyu çizgileri bulup 0 ucunun hangi çizgiye denk geldiğini piksel olarak ölçer.
        s.render.resolution_x, s.render.resolution_y = KW, KH
        s.render.resolution_percentage = 100
        kap = {'fps': FPS, 'kare': N, 'cevre': round(k['cevre']), 'cevre_tam': k['cevre'], 'on': []}

        def olcum_iz():
            cizgi = {}
            for cm in range(90, 101):
                q, _ = bilgi['enine'](float(cm), 0.7, alt=cm >= round(bilgi['tur_cm']))
                cizgi[str(cm)] = iz(s, co, q)[:2]
            return {'uc': iz(s, co, bilgi['enine'](0.0, 0.7)[0])[:2], 'cizgi': cizgi}
        for f in range(N):
            s.frame_set(f)
            kap['on'].append([round(x, 4) for x in iz(s, co, on_nokta)[:2]])
            if f == SONUC:
                kap['olcum_kare'] = olcum_iz()
        klasor = os.path.join(KLIP, f'{cins}-pantolonBel')
        os.makedirs(klasor, exist_ok=True)
        for f in ([] if yalniz_oku else kareler if kareler is not None else range(N)):
            s.frame_set(f)
            s.render.filepath = os.path.join(klasor, f'{f:04d}.png')
            bpy.ops.render.render(write_still=True)
        # "Oku" kartı: 0 ucunun yakın çekimi (kare SONUC, balon yok); kamera canlandırması silinip sabitlenir
        s.frame_set(SONUC)
        co.animation_data_clear()
        co.data.animation_data_clear()
        kamera(co, q0 + Vector((0, 0, 0.002)), ON, YUK, olcek * 0.34)
        kap['olcum_oku'] = olcum_iz()
        s.render.filepath = os.path.join(klasor, 'oku.png')
        bpy.ops.render.render(write_still=True)
        # "Duruş" kartı: bütün beden önden, şerit yok (kare 0), 4:3 kutuya sığar
        s.frame_set(0)
        g_ = bpy.data.objects['govde']
        zs = [(g_.matrix_world @ v.co) for v in g_.data.vertices]
        alt_, ust_ = min(p.z for p in zs), max(p.z for p in zs)
        boy = ust_ - alt_
        s.render.resolution_x, s.render.resolution_y = 720, 540
        kamera(co, Vector((c.x, c.y, (alt_ + ust_) / 2)), ON, 3.0, boy * 1.10 / 0.75)
        s.render.filepath = os.path.join(klasor, 'durus.png')
        bpy.ops.render.render(write_still=True)
        json.dump(kap, open(os.path.join(klasor, 'kaplama.json'), 'w', encoding='utf-8'))
        print('klip', cins, 'pantolonBel', flush=True)


ana()
