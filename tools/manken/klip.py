"""Prompt R §4b: "nasıl ölçülür" için kısa döngülü 3B klip kareleri (Blender 4.2, Cycles CPU).
Çalıştır:  blender -b --factory-startup -P tools/manken/klip.py -- [e-bel k-kalca ...] [--ornek 16] [--kare 0,36,71]
Çıktı:     tools/manken/cikti/klip/<cins>-<bolge>/0000.png … (şeffaf zemin); paketleme: tools/manken/klip_paketle.py

Akış (3 sn, 24 kare/sn, 72 kare; bel klibinin anlatımı, diğer temel bölgeler aynı dille):
  0–20   kamera mankene yakınlaşır (3/4 açıya döner)       → kare 20: "Bul" durağanı (şerit yok)
  14–44  mercan şerit arkadan çıkar, iki yandan dolanıp önde kapanır; kamera 22–42 hafifçe yana döner,
         arka da görünür ("arkada da aynı yükseklik")      → "Sar" bölümü (≈ 0,6–2,1 sn)
  40–46  metal kanca görünür
  44–54  ince yeşil yatay çizgi belirir: şerit yere paralel
  50–60  nefes verme anı: şerit hafifçe oturur (gevşek → oturmuş)
  58–68  okuma noktası parlar, son karelerde sabit kalır
Sahne, ışık, kil ten ve mezura malzemesi render.py'den gelir (aynı görünüm).
"""
import math
import os
import sys

import bpy
from mathutils import Vector

KOK = os.path.dirname(os.path.abspath(__file__))
_kaynak = open(os.path.join(KOK, 'render.py'), encoding='utf-8').read()
_kaynak = _kaynak[:_kaynak.rstrip().rfind('main()')]
exec(compile(_kaynak, os.path.join(KOK, 'render.py'), 'exec'))  # sahne_kur, malzemeler, govde_yukle, serit, kamera, bl …

KLIP = os.path.join(CIKTI, 'klip')
KW = KH = 720
FPS, N = 24, 72
TEMEL = ['bel', 'karin', 'kalca', 'boyun']
YESIL = (0.357, 0.894, 0.608)   # #5BE49B (nane)


def argumanlar():
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    ornek, kareler, motor = 16, None, 'cycles'
    if '--motor' in a:
        i = a.index('--motor'); motor = a[i + 1]; del a[i:i + 2]
    if '--ornek' in a:
        i = a.index('--ornek'); ornek = int(a[i + 1]); del a[i:i + 2]
    if '--kare' in a:
        i = a.index('--kare'); del_ = a[i + 1]; del a[i:i + 2]
        kareler = []
        for parca in del_.split(','):  # "0,30,50" ya da "0-43"
            bas, _, son = parca.partition('-')
            kareler += list(range(int(bas), int(son) + 1)) if son else [int(bas)]
    return set(a), ornek, kareler, motor


def deger_dugumu(nt, ad, kareler):
    """Malzemede canlandırılan tek sayı (0–1)."""
    d = nt.nodes.new('ShaderNodeValue')
    d.name = ad
    for f, v in kareler:
        d.outputs[0].default_value = v
        d.outputs[0].keyframe_insert('default_value', frame=f)
    return d


def ilerleme_uv(o):
    """İkinci UV: açılma sırası. Arkada (0) başlar, iki yandan dolanır, önde (1) kapanır; üst üste binen uç en son."""
    me = o.data
    uv = me.uv_layers['UV']
    s = [uv.data[i].uv.x * 0.10 for i in range(len(me.loops))]
    toplam = max(s)
    halka = max(toplam - 0.03, 1e-6)
    il = me.uv_layers.new(name='ilerle')
    for i, x in enumerate(s):
        v = 1.0 if x > halka else 1.0 - min(x, halka - x) / (halka / 2)
        il.data[i].uv = (max(0.0, min(1.0, v)), 0.0)


def acilan_mezura(mez):
    """Mezura malzemesinin kopyası: 'acilim' değerinden küçük ilerleme görünür, kalanı şeffaf."""
    m = mez.copy()
    m.name = 'mezura_klip'
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    cikis = nt.nodes['Material Output']
    uvn = nt.nodes.new('ShaderNodeUVMap'); uvn.uv_map = 'ilerle'
    ayir = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(uvn.outputs['UV'], ayir.inputs[0])
    ac = deger_dugumu(nt, 'acilim', [(14, 0.0), (44, 1.02)])
    kucuk = nt.nodes.new('ShaderNodeMath'); kucuk.operation = 'LESS_THAN'
    nt.links.new(ayir.outputs['X'], kucuk.inputs[0]); nt.links.new(ac.outputs[0], kucuk.inputs[1])
    seffaf = nt.nodes.new('ShaderNodeBsdfTransparent')
    karis = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(kucuk.outputs[0], karis.inputs['Fac'])
    nt.links.new(seffaf.outputs[0], karis.inputs[1])
    nt.links.new(b.outputs[0], karis.inputs[2])
    nt.links.new(karis.outputs[0], cikis.inputs['Surface'])
    return m


def isikli_malzeme(ad, renk, kareler_guc, kareler_gorunur):
    """Yayan (emission) malzeme; görünürlük ve güç canlandırılır."""
    m = bpy.data.materials.new(ad)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    cikis = nt.nodes['Material Output']
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (*srgb_dogrusal(renk), 1)
    g = deger_dugumu(nt, 'guc', kareler_guc)
    nt.links.new(g.outputs[0], em.inputs['Strength'])
    seffaf = nt.nodes.new('ShaderNodeBsdfTransparent')
    karis = nt.nodes.new('ShaderNodeMixShader')
    gor = deger_dugumu(nt, 'gorunur', kareler_gorunur)
    nt.links.new(gor.outputs[0], karis.inputs['Fac'])
    nt.links.new(seffaf.outputs[0], karis.inputs[1])
    nt.links.new(em.outputs[0], karis.inputs[2])
    nt.links.new(karis.outputs[0], cikis.inputs['Surface'])
    return m


def ana():
    secili, ornek, kareler, motor = argumanlar()
    import json
    with open(os.path.join(CIKTI, 'geo.json'), encoding='utf-8') as f:
        geo = json.load(f)
    s, co = sahne_kur(ornek)
    s.render.use_persistent_data = True
    s.cycles.max_bounces = 3            # klipte yeterli; kare süresini kısaltır
    # Saydam yüzey sınırı: önde üst üste binen şerit ucu (2 kabuk) + şerit + yeşil çizgi + parıltı küresi saydamken
    # ışın 8'den çok yüzeyden geçer; varsayılan 8'de kesilip kara bir çizgi bırakıyordu.
    s.cycles.transparent_max_bounces = 32
    s.cycles.denoising_prefilter = 'FAST'
    if motor == 'eevee':
        s.render.engine = 'BLENDER_EEVEE_NEXT'
        s.eevee.taa_render_samples = ornek
        s.eevee.use_raytracing = True
        s.eevee.use_shadows = True
    s.render.fps = FPS
    s.frame_start, s.frame_end = 0, N - 1
    kil, mez, met = malzeme_kil(), malzeme_mezura(), malzeme_metal()
    os.makedirs(KLIP, exist_ok=True)
    kyol = os.path.join(KLIP, 'klip.json')
    konum = json.load(open(kyol, encoding='utf-8')) if os.path.exists(kyol) else {}
    for cins, bolgeler in geo['yakin'].items():
        for b, y in bolgeler.items():
            ad = f'{cins}-{b}'
            if b not in TEMEL or (secili and ad not in secili):
                continue
            k = y['dogru']
            v = next(x for x in geo['varyantlar'] if x['id'] == y['varyant'])
            temizle('govde', 'goz', 'serit', 'isaret', 'giysi', 'hata', 'klip')
            for m in [m for m in bpy.data.materials if m.name.startswith(('mezura_klip', 'klip_'))]:
                bpy.data.materials.remove(m)
            govde_yukle(s, os.path.join(CIKTI, k.get('obj') or v['obj']), kil, v['gozler'], giysi=v['giysi'])
            c = bl(k['elips']['merkez'])
            a = k['elips']['a'] / 100.0
            olcek = 2 * a * 1.75 if b in ('gogus', 'bel', 'karin', 'kalca') else max(0.34, 2 * a * 2.6)
            ileri = kamera(co, c, ACI_34, YUKSEKLIK_YAKIN, olcek)

            # Şerit (render.py ile aynı geometri) + açılma
            o = serit(s, k, ileri, mez, met, c)
            ilerleme_uv(o)
            o.modifiers['kalinlik'].use_rim = False  # uç yüzlerinde 'ilerle' UV'si yok: açılmadan koyu leke bırakıyordu
            o.data.materials[0] = acilan_mezura(mez)
            o.name = 'serit'
            # Gevşek → oturmuş (nefes verme anı): merkez etrafında ölçek
            bos = bpy.data.objects.new('klip_pivot', None)
            s.collection.objects.link(bos)
            bos.location = c
            bpy.context.view_layer.update()  # yoksa ebeveyn matrisi birim kalır, şerit kadrajdan kayar
            kanca = bpy.data.objects['serit_kanca']
            for x in (o, kanca):
                x.parent = bos
                x.matrix_parent_inverse = bos.matrix_world.inverted()
            for f, olc in ((0, 1.018), (50, 1.018), (60, 1.0)):
                bos.scale = (olc, olc, 1.0)
                bos.keyframe_insert('scale', frame=f)
            # Kanca: şerit bitince belirir
            # (sıfır ölçek Cycles'ta koyu bir leke bırakıyor; görünürlükle gizle, sonra küçükten büyüt)
            ks = kanca.scale.copy()
            for f, gizli in ((0, True), (40, False)):
                kanca.hide_render = gizli
                kanca.keyframe_insert('hide_render', frame=f)
            for f, olc in ((40, 0.3), (46, 1.0)):
                kanca.scale = ks * olc
                kanca.keyframe_insert('scale', frame=f)

            bpy.context.view_layer.update()
            # Ön nokta (kameraya en yakın şerit noktası) ve kameraya göre sağ yön
            on_nokta = kanca.matrix_world.translation.copy()
            # Yeşil yatay çizgi: şeridin önünde, yere paralel, kameraya dik
            yesil = isikli_malzeme('klip_yesil', YESIL, [(0, 3.0)], [(44, 0.0), (54, 1.0), (66, 1.0), (71, 0.85)])
            bpy.ops.mesh.primitive_cylinder_add(radius=0.0016, depth=2 * a * 1.55, vertices=12,
                                                location=on_nokta - ileri * 0.05)  # bakış doğrultusunda: kancanın üstünde görünür
            cz = bpy.context.active_object
            cz.name = 'klip_cizgi'
            if b == 'boyun':  # boyunda şerit önde hafif aşağı eğik olabilir; "yere paralel" çizgisi yanıltır
                cz.hide_render = True
            cz.rotation_euler = (0, math.radians(90), math.radians(ACI_34))
            cz.data.materials.append(yesil)
            cz.visible_shadow = False
            # Okuma noktası: kanca yanında parlayan küçük küre
            parilti = isikli_malzeme('klip_parilti', (1.0, 0.95, 0.85), [(56, 0.0), (61, 14.0), (66, 4.0), (71, 4.0)],
                                     [(56, 0.0), (58, 1.0)])
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.0055, location=on_nokta - ileri * 0.006, segments=24, ring_count=12)
            pn = bpy.context.active_object
            pn.name = 'klip_nokta'
            pn.data.materials.append(parilti)
            pn.visible_shadow = False

            # Kamera: geniş ve hafif yandan başlar, yakın çekim kadrajına iner (20); şerit sarılırken yana döner,
            # arka görünür (31); geri gelir (42) ve sabit kalır. Nirengi konumları son kameradan (= kare 20) hesaplanır.
            for f, (aci, yuk, olc) in ((0, (ACI_34 + 18, YUKSEKLIK_YAKIN + 4, olcek * 1.9)), (20, (ACI_34, YUKSEKLIK_YAKIN, olcek)),
                                       (31, (ACI_34 - 50, YUKSEKLIK_YAKIN + 3, olcek * 1.08)), (42, (ACI_34, YUKSEKLIK_YAKIN, olcek)),
                                       (N - 1, (ACI_34, YUKSEKLIK_YAKIN, olcek))):
                kamera(co, c, aci, yuk, olc)
                co.keyframe_insert('location', frame=f)
                co.keyframe_insert('rotation_euler', frame=f)
                co.data.keyframe_insert('ortho_scale', frame=f)

            # Bul adımı için ekran konumları (0–1): nirengi noktaları, ölçü çizgisi (ön nokta ± yarı genişlik)
            s.render.resolution_x, s.render.resolution_y = KW, KH
            s.frame_set(N - 1)
            ix = lambda p: [round(x, 4) for x in iz(s, co, p)[:2]]
            yan = Vector((math.cos(math.radians(ACI_34)), math.sin(math.radians(ACI_34)), 0))
            konum[ad] = {
                'isaret': [[ad_, *ix(bl(p))] for ad_, p in k.get('isaret', [])],
                'nokta': ix(on_nokta),
                'cizgi': [*ix(on_nokta - yan * a * 1.15), *ix(on_nokta + yan * a * 1.15)],
            }
            json.dump(konum, open(os.path.join(KLIP, 'klip.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

            # Tanı: KLIP_GIZLE="serit,serit_kanca" verilirse o nesneler çekimden çıkarılır (kusurun kaynağını bulmak için)
            for gizle in filter(None, os.environ.get('KLIP_GIZLE', '').split(',')):
                if gizle in bpy.data.objects:
                    bpy.data.objects[gizle].hide_render = True
                    bpy.data.objects[gizle].animation_data_clear()
            klasor = os.path.join(KLIP, os.environ.get('KLIP_KLASOR', ad))
            os.makedirs(klasor, exist_ok=True)
            s.render.resolution_x, s.render.resolution_y = KW, KH
            s.render.resolution_percentage = 100
            for f in (kareler if kareler is not None else range(N)):
                s.frame_set(f)
                s.render.filepath = os.path.join(klasor, f'{f:04d}.png')
                bpy.ops.render.render(write_still=True)
            print('klip', ad, flush=True)


ana()
