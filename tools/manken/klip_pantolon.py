"""Z6-F2 pilot klip: pantolon beli (docs/PLAN_BEDEN2.md §5 storyboard). Blender 4.2, Cycles CPU, şeffaf zemin.
Çalıştır:  blender -b --factory-startup -P tools/manken/klip_pantolon.py -- [e|k] [--ornek 24] [--kare 0,40,95]
Önce:      python tools/manken/pantolon_beli.py   (geo.json'a pantolonBel kesiti)
Çıktı:     cikti/klip/<cins>-pantolonBel/0000.png … + kaplama.json (balon ve parmak ipucunun ekran konumları)
Paketleme: python tools/manken/klip_pantolon_paketle.py  (iki tema, WebM + MP4 + poster)

Zaman çizelgesi (3,2 sn, 30 kare/sn, 96 kare):
  0–18   0,0–0,6 sn  kamera önden, bel–kalça yakın planı, hafifçe yaklaşır; şerit yok
  18–54  0,6–1,8 sn  mezura (#FF8A5B, numaralı) önden izleyicinin sağına doğru çıkar, arkadan dolanır;
                     kemer hizasında, önde hafif aşağı eğik (kesit 8°)
  54–78  1,8–2,6 sn  kamera 15° döner (yan ve arka görünür); yan kenarda bir parmak payı ipucu (kaplama)
  78–96  2,6–3,2 sn  uçlar önde buluşur, kanca belirir; değer balonu (kaplama); hafif uzaklaşma, döngüye geçiş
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


def ilerleme_uv(o):
    """İkinci UV 'ilerle': şerit boyunca 0 → 1 (önden başlar, sağ yan, arka, sol yan, önde kapanır)."""
    me = o.data
    uv = me.uv_layers['UV']
    s = [uv.data[i].uv.x for i in range(len(me.loops))]
    toplam = max(s) or 1.0
    il = me.uv_layers.new(name='ilerle')
    for i, x in enumerate(s):
        il.data[i].uv = (x / toplam, 0.0)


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
        govde_yukle(s, os.path.join(CIKTI, v['obj']), kil, v['gozler'], giysi=v['giysi'])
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
        o = serit(s, k, ileri, mez, met, c)
        # Şerit eni 1,5 cm → 2 cm (rakamlar 720 px'te okunsun): her kesit çifti kendi ortasından açılır
        vs = o.data.vertices
        for i in range(0, len(vs) - 1, 2):
            m_ = (vs[i].co + vs[i + 1].co) / 2
            vs[i].co = m_ + (vs[i].co - m_) * (0.02 / 0.015)
            vs[i + 1].co = m_ + (vs[i + 1].co - m_) * (0.02 / 0.015)
        # UV: 1,6 m'lik numaralı doku boyunca (serit() 10 cm karo kurar: x = uzunluk / 0,10)
        for l in o.data.uv_layers['UV'].data:
            l.uv.x = l.uv.x * 0.10 / 1.6
        ilerleme_uv(o)
        o.modifiers['kalinlik'].use_rim = False
        o.data.materials[0] = acilan(mez, [(0, 0.0), (18, 0.0), (54, 0.80), (78, 0.965), (84, 1.02), (N - 1, 1.02)])
        o.name = 'serit'
        kanca = bpy.data.objects['serit_kanca']
        ks = kanca.scale.copy()
        for f, gizli in ((0, True), (80, False)):
            kanca.hide_render = gizli
            kanca.keyframe_insert('hide_render', frame=f)
        for f, olc in ((80, 0.3), (86, 1.0)):
            kanca.scale = ks * olc
            kanca.keyframe_insert('scale', frame=f)
        bpy.context.view_layer.update()
        on_nokta = kanca.matrix_world.translation.copy()

        # Kamera: önden hafif yaklaşma (0–18), sabit (18–54), 15° dönüş (54–68) ve geri (72–84), hafif uzaklaşma (84–95)
        for f, (aci, olc) in ((0, (ON, olcek * 1.07)), (18, (ON, olcek)), (54, (ON, olcek)), (66, (ON - 15, olcek * 1.02)),
                              (74, (ON - 15, olcek * 1.02)), (84, (ON, olcek)), (N - 1, (ON, olcek * 1.06))):
            kamera(co, c, aci, YUK, olc)
            co.keyframe_insert('location', frame=f)
            co.keyframe_insert('rotation_euler', frame=f)
            co.data.keyframe_insert('ortho_scale', frame=f)

        # Kaplama konumları (her kare): ön buluşma noktası (balon) ve görüntünün solundaki şerit kenarı (parmak ipucu)
        s.render.resolution_x, s.render.resolution_y = KW, KH
        s.render.resolution_percentage = 100
        yol_dunya = [bl(p) for p in yol]
        kap = {'fps': FPS, 'kare': N, 'cevre': round(k['cevre']), 'on': [], 'kenar': []}
        for f in range(N):
            s.frame_set(f)
            kap['on'].append([round(x, 4) for x in iz(s, co, on_nokta)[:2]])
            kenar = min((iz(s, co, p) for p in yol_dunya), key=lambda q: q[0])
            kap['kenar'].append([round(kenar[0], 4), round(kenar[1], 4)])
        klasor = os.path.join(KLIP, f'{cins}-pantolonBel')
        os.makedirs(klasor, exist_ok=True)
        json.dump(kap, open(os.path.join(klasor, 'kaplama.json'), 'w', encoding='utf-8'))
        for f in ([] if yalniz_oku else kareler if kareler is not None else range(N)):
            s.frame_set(f)
            s.render.filepath = os.path.join(klasor, f'{f:04d}.png')
            bpy.ops.render.render(write_still=True)
        # "Oku" kartı: uçların buluştuğu yerin yakın çekimi (kare 86, balon yok); kamera canlandırması silinip sabitlenir
        s.frame_set(86)
        co.animation_data_clear()
        co.data.animation_data_clear()
        kamera(co, on_nokta + Vector((0, 0, 0.004)), ON, YUK, olcek * 0.36)
        s.render.filepath = os.path.join(klasor, 'oku.png')
        bpy.ops.render.render(write_still=True)
        print('klip', cins, 'pantolonBel', flush=True)


ana()
