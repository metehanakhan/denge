"""Sıra 17 (ANA_PLAN §3.5, PLAN_BEDEN2 F2): kalan gövde ölçülerinin klibi, pilot (pantolon beli) hattıyla.
Blender 4.x, Cycles CPU, şeffaf zemin. Sahne, ışık, kil manken, numaralı #FF8A5B mezura, metal 0 ucu, şeridin
gövdeye oturması ve zaman çizelgesi klip_pantolon.py'den gelir (aynı görsel dil, koordinatör onayı KARARLAR 8).

Çalıştır:  "$BLENDER" -b --factory-startup -P tools/manken/klip_olcu.py -- boyun gogus ... [--ornek 20] [--kare 0,40,95]
Önce:      python tools/manken/mezura_doku.py   (doku; kesitler geo.json'da, uret.py ile aynı nirengi kuralları)
Çıktı:     cikti/klip/e-<bölge>/0000.png … 0095.png + oku.png (0 ucunun yakın çekimi) + kaplama.json
Paketleme: python tools/manken/klip_olcu_paketle.py <bölge> ...
Sıra 17 üretimi: --ornek 10 (OIDN gürültü gidermeyle 20 örnekten ayırt edilmiyor; 8 çekirdekli CPU'da ~10 sn/kare,
           bölge başına ~20 dk). KLIP_CERCEVE_KAT ortam değişkeni yalnız denetim içindir (geniş kadraj; çıktının
           üstüne yazar, sonra bölge yeniden çekilmeli).

Yalnız erkek manken (KARARLAR 4 (e): kadın manken 1.17.0 F3 ile). Ölçü değerleri mankenin kendi kesit çevresidir
(geo.json, yakin.e.<bölge>.dogru); kullanıcı ölçüsü hiçbir yerde kullanılmaz.

Zaman çizelgesi pilotla aynı (3,2 sn, 30 kare/sn, 96 kare):
  0–18   kamera ölçü bölgesine hafifçe yaklaşır; şerit yok (kare 17: "Bul" durağanı, nirengi noktaları)
  18–54  metal 0 ucu önde belirir, mezura oradan izleyicinin sağına açılır, arkadan dolanır
  54–78  kamera 15° döner (yan ve arka görünür)
  78–96  şerit soldan gelip 0 ucunun altına girer; 0 ucu kesit çevresi çizgisinin tam üstünde; değer balonu
"""
import json
import math
import os
import sys

import bpy
from mathutils import Vector

KOK = os.path.dirname(os.path.abspath(__file__))
_kaynak = open(os.path.join(KOK, 'klip_pantolon.py'), encoding='utf-8').read()
_kaynak = _kaynak[:_kaynak.index('\ndef ana():')]
exec(compile(_kaynak, os.path.join(KOK, 'klip_pantolon.py'), 'exec'))  # render.py + klip.py + serit_pantolon, acilan

BUL = 17   # "Bul" durağanı: kamera yerinde, şerit ve metal uç henüz yok

# Bölge başına kamera: aci (derece; 0 önden, eksi: mankenin sağ yanı kameraya döner), yuk (derece, yukarıdan),
# cerceve (ortografik genişlik, m) ve şeridin gövdeye oturma ışını (isin, m; uzuvlarda kısa, yalnız dışa bakan yüzey).
# Gövde çevrelerinde çerçeve pilot gibi halkanın 2,5 katı; uzuvlarda en az 30 cm (el, dirsek ya da diz görünsün).
GOVDE = ('omuz', 'gogus', 'karin', 'kalca')


def ayar(b, a):
    if b in GOVDE:
        return {'aci': 0.0, 'yuk': 8.0, 'cerceve': 2 * a * (1.15 if b == 'omuz' else 1.25), 'isin': 0.08, 'yuz': False}
    if b == 'boyun':  # önden biraz yandan ve düz: çene boynun önünü örtmesin
        return {'aci': -25.0, 'yuk': 2.0, 'cerceve': 0.30, 'isin': 0.03, 'yuz': True}
    if b in ('uyluk', 'baldir'):
        return {'aci': -35.0, 'yuk': 6.0, 'cerceve': max(0.32, 2 * a * 2.0), 'isin': 0.02, 'yuz': True}
    return {'aci': -35.0, 'yuk': 8.0, 'cerceve': max(0.30, 2 * a * 2.4), 'isin': 0.02, 'yuz': True}  # kol, onkol, bilek


def argumanlar():
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    ornek, kareler = 20, None
    if '--ornek' in a:
        i = a.index('--ornek'); ornek = int(a[i + 1]); del a[i:i + 2]
    if '--kare' in a:
        i = a.index('--kare'); d = a[i + 1]; del a[i:i + 2]
        kareler = []
        for parca in d.split(','):
            bas, _, son = parca.partition('-')
            kareler += list(range(int(bas), int(son) + 1)) if son else [int(bas)]
    return a, ornek, kareler


def ana():
    global MERCAN
    secili, ornek, kareler = argumanlar()
    geo = json.load(open(os.path.join(CIKTI, 'geo.json'), encoding='utf-8'))
    s, co = sahne_kur(ornek)
    s.render.use_persistent_data = True
    s.cycles.max_bounces = 3
    s.cycles.transparent_max_bounces = 32
    s.cycles.denoising_prefilter = 'FAST'
    s.render.fps = FPS
    s.frame_start, s.frame_end = 0, N - 1
    MERCAN = TURUNCU
    kil, mez, met = malzeme_kil(), malzeme_mezura(), malzeme_metal()
    mb = met.node_tree.nodes['Principled BSDF']
    mb.inputs['Base Color'].default_value = (0.86, 0.86, 0.88, 1)
    mb.inputs['Metallic'].default_value = 0.65
    mb.inputs['Roughness'].default_value = 0.38
    doku = os.path.join(CIKTI, 'mezura-turuncu.png')
    t = next(n for n in mez.node_tree.nodes if n.type == 'TEX_IMAGE')
    t.image = bpy.data.images.load(doku)
    t.image.colorspace_settings.name = 'sRGB'
    t.extension = 'CLIP'
    cins = 'e'
    for b in secili:
        y = geo['yakin'][cins][b]
        k = y['dogru']
        v = next(x for x in geo['varyantlar'] if x['id'] == y['varyant'])
        temizle('govde', 'goz', 'serit', 'isaret', 'giysi', 'hata', 'klip')
        # Sahne her bölgede baştan: önceki bölgenin canlandırması (kamera, malzeme) kalmasın
        co.animation_data_clear()
        co.data.animation_data_clear()
        govde = govde_yukle(s, os.path.join(CIKTI, v['obj']), kil, v['gozler'], giysi=v['giysi'])
        c = bl(k['elips']['merkez'])
        a = k['elips']['a'] / 100.0
        A = ayar(b, a)
        ON, YUK, olcek = A['aci'], A['yuk'], A['cerceve'] * float(os.environ.get('KLIP_CERCEVE_KAT', '1'))
        ileri = kamera(co, c, ON, YUK, olcek)
        # Yol yönü: 0 ucundan izleyicinin sağına (rakamlar düz okunur); pilotla aynı kural
        yol = list(k['yol'])
        goruntu_sag = Vector((math.cos(math.radians(ON)), math.sin(math.radians(ON)), 0))
        on_i = max(range(len(yol)), key=lambda i: -((bl(yol[i]) - c).normalized().dot(ileri)))
        sonraki = bl(yol[(on_i + 3) % len(yol)]) - bl(yol[on_i])
        if sonraki.dot(goruntu_sag) < 0:
            yol = yol[::-1]
        # Şeridin üst kenarı (çizgiler ve rakamların üstü) ekranda yukarı baksın: uzuvlarda kesit normali kola ya da
        # bacağa doğru aşağı bakıyor, şerit ters (rakamlar baş aşağı) çıkıyordu
        yukari = co.matrix_world.to_3x3() @ Vector((0.0, 1.0, 0.0))
        normal = list(k['normal'])
        if (bl(normal) - bl([0, 0, 0])).dot(yukari) < 0:
            normal = [-x for x in normal]
        k = {**k, 'yol': yol, 'normal': normal}
        o, uc, bilgi = serit_pantolon(s, k, ileri, mez, met, govde, isin=A['isin'], yuz=A['yuz'])
        print(f"{b}: yol {bilgi['L_yol_cm']:.2f} cm, kesit çevresi {bilgi['cevre_cm']:.2f} cm, ölçek {bilgi['olcek']:.5f}, "
              f"tam tur (doku) {bilgi['tur_cm']:.3f} cm", flush=True)
        o.data.materials[0] = acilan(mez, [(0, 0.0), (18, 0.0), (54, 0.80), (78, 0.965), (84, 1.0), (N - 1, 1.0)])
        for f, gizli in ((0, True), (18, False)):
            uc.hide_render = gizli
            uc.keyframe_insert('hide_render', frame=f)
        bpy.context.view_layer.update()
        q0, _ = bilgi['nokta'](0.0)
        on_nokta, _ = bilgi['nokta'](0.0, e=2)
        for f, (aci, olc) in ((0, (ON, olcek * 1.07)), (18, (ON, olcek)), (54, (ON, olcek)), (66, (ON - 15, olcek * 1.02)),
                              (74, (ON - 15, olcek * 1.02)), (84, (ON, olcek)), (N - 1, (ON, olcek * 1.06))):
            kamera(co, c, aci, YUK, olc)
            co.keyframe_insert('location', frame=f)
            co.keyframe_insert('rotation_euler', frame=f)
            co.data.keyframe_insert('ortho_scale', frame=f)

        s.render.resolution_x, s.render.resolution_y = KW, KH
        s.render.resolution_percentage = 100
        r = round(k['cevre'])
        kap = {'bolge': b, 'fps': FPS, 'kare': N, 'cevre': r, 'cevre_tam': k['cevre'], 'on': [], 'bul_kare': BUL}

        def olcum_iz():
            cizgi = {}
            for cm in range(r - 8, r + 2):   # okuma, 0 ucunun solundaki alttaki tur çizgileriyle (r-8 … r-1)
                try:
                    q, _ = bilgi['enine'](float(cm), 0.7, alt=cm >= round(bilgi['tur_cm']))
                except ValueError:            # bindirme payının ötesi (küçük çevrelerde)
                    continue
                cizgi[str(cm)] = iz(s, co, q)[:2]
            return {'uc': iz(s, co, bilgi['enine'](0.0, 0.7)[0])[:2], 'cizgi': cizgi}
        for f in range(N):
            s.frame_set(f)
            kap['on'].append([round(x, 4) for x in iz(s, co, on_nokta)[:2]])
            if f == SONUC:
                kap['olcum_kare'] = olcum_iz()
            if f == BUL:
                # Nirengi noktaları (geo.json isaret) ve kesitin ekrandaki yatay uzanımı ("Bul" kaplaması)
                kap['isaret'] = [[ad, *[round(x, 4) for x in iz(s, co, bl(p))[:2]]] for ad, p in k.get('isaret', [])]
                xs = [iz(s, co, bl(p))[0] for p in k['yol']]
                kap['cizgi'] = [round(min(xs), 4), round(iz(s, co, q0)[1], 4), round(max(xs), 4)]
        klasor = os.path.join(KLIP, f'{cins}-{b}')
        os.makedirs(klasor, exist_ok=True)
        for f in (kareler if kareler is not None else range(N)):
            s.frame_set(f)
            s.render.filepath = os.path.join(klasor, f'{f:04d}.png')
            bpy.ops.render.render(write_still=True)
        # "Oku" görseli: 0 ucunun yakın çekimi (kare SONUC, balon yok); kamera canlandırması silinip sabitlenir
        s.frame_set(SONUC)
        co.animation_data_clear()
        co.data.animation_data_clear()
        kamera(co, q0 + Vector((0, 0, 0.002)), ON, YUK, 0.15 if b in GOVDE else 0.12)
        kap['olcum_oku'] = olcum_iz()
        s.render.filepath = os.path.join(klasor, 'oku.png')
        bpy.ops.render.render(write_still=True)
        json.dump(kap, open(os.path.join(klasor, 'kaplama.json'), 'w', encoding='utf-8'), ensure_ascii=False)
        print('klip', cins, b, flush=True)


ana()
