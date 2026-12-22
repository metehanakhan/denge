# Zeminsiz ürün görsellerinde "el gözükmesin, tek ürün gözüksün, masa gözükmesin" denetimi (18 Aralık 2026 kullanıcı
# kuralı). Sezgi işaretler, karar gözle verilir: işaretlenenler paftaya çizilir (urun-kaynak/denetim/*.jpg).
#
# Kullanım (depo kökünden, tools/zemin-sil.py --urun'dan sonra): python tools/urun-gorsel-denetle.py
# Çıktı: tools/veri/gorsel-denetim.json ({görsel: [işaretler]}), urun-kaynak/denetim/pafta-N.jpg
#
# Sezgiler (kesim önbelleğindeki tam çözünürlüklü saydam kesim üzerinde):
#   el     : ten rengi (YCbCr: Cr 135–172, Cb 85–127, Y > 70) ön planın ≥ %6'sı ve bu bölge kesimin bir kenarına
#            değiyor (eller kadraja kenardan girer). Ten rengine yakın ambalajlar da işaretlenir → gözle ayıklanır.
#   masa   : kesimin alt %8'lik şeridi neredeyse tamamen dolu (≥ %92) ve bu şeridin üst kenarı yatay bir çizgi —
#            fotoğraftaki masa/raf yüzeyi. Kutu biçimli ambalajlar da yakalanır → gözle ayıklanır.
#   coklu  : alfa maskesinde alanı en büyüğün ≥ %20'si olan birden çok ayrık nesne.
# Yalnız OFF kaynaklı görsellerde el ve masa aranır (market stüdyo görselleri temiz); çoklu nesne hepsinde.
import importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_spec = importlib.util.spec_from_file_location('zemin_sil', os.path.join(KOK, 'tools', 'zemin-sil.py'))
zs = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(zs)
CIKTI = os.path.join(KOK, 'tools', 'veri', 'gorsel-denetim.json')
PAFTA = os.path.join(KOK, 'urun-kaynak', 'denetim')


def isaretler(kesim, off):
    a = np.asarray(kesim.getchannel('A')) > 128
    if a.sum() < 100:
        return ['boş']
    out = []
    etiket, n = ndimage.label(a)
    if n > 1:
        alan = np.sort(ndimage.sum(a, etiket, range(1, n + 1)))[::-1]
        if alan[1] >= 0.2 * alan[0]:
            out.append('coklu')
    if off:
        ycc = np.asarray(kesim.convert('RGB').convert('YCbCr')).astype(int)
        y, cb, cr = ycc[..., 0], ycc[..., 1], ycc[..., 2]
        ten = a & (cr >= 135) & (cr <= 172) & (cb >= 85) & (cb <= 127) & (y > 70)
        ten = ndimage.binary_opening(ten, iterations=2)
        if ten.sum() >= 0.06 * a.sum():
            kenar = np.concatenate([ten[0], ten[-1], ten[:, 0], ten[:, -1]])
            if kenar.sum() >= 10:
                out.append('el')
        h = a.shape[0]
        serit = a[round(h * 0.92):]
        if serit.size and serit.mean() >= 0.92 and a[round(h * 0.80):round(h * 0.88)].mean() >= 0.92:
            out.append('masa')
    return out


def main():
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    m = json.load(open(os.path.join(KOK, 'tools', 'veri', 'urun-manifest.json'), encoding='utf-8'))
    onbellek = os.path.join(KOK, 'urun-kaynak', 'kesim')
    sonuc = {}
    for u in m['urunler']:
        if not u.get('gorsel'):
            continue
        yol = os.path.join(onbellek, zs.kesim_adi(u))
        if not os.path.exists(yol):
            continue
        isa = isaretler(Image.open(yol), u.get('gorselKaynak') in ('off', 'off-benzer'))
        if isa:
            sonuc[u['gorsel']] = {'isaret': isa, 'marka': u['marka'], 'ad': u['ad'], 'kaynak': u.get('gorselKaynak')}
    with open(CIKTI, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(sonuc, f, ensure_ascii=False, indent=1)
        f.write('\n')
    os.makedirs(PAFTA, exist_ok=True)
    F = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 12) if os.path.exists('C:/Windows/Fonts/segoeui.ttf') else None
    liste, W, C = list(sonuc.items()), 160, 10
    for p in range(0, len(liste), 60):
        parca = liste[p:p + 60]
        sh = Image.new('RGB', (C * W, ((len(parca) + C - 1) // C) * (W + 34)), (40, 44, 54))
        d = ImageDraw.Draw(sh)
        for i, (g, v) in enumerate(parca):
            im = Image.open(os.path.join(KOK, g)).convert('RGBA')
            im.thumbnail((W - 8, W - 8))
            x, y = (i % C) * W, (i // C) * (W + 34)
            sh.paste(im, (x + 4, y + 4), im)
            d.text((x + 3, y + W - 2), f"{p + i}. {','.join(v['isaret'])}", fill=(255, 220, 0), font=F)
            d.text((x + 3, y + W + 14), f"{v['marka']} {v['ad']}"[:26], fill=(230, 230, 230), font=F)
        sh.save(os.path.join(PAFTA, f'pafta-{p // 60}.jpg'), quality=85)
    say = {}
    for v in sonuc.values():
        for i in v['isaret']:
            say[i] = say.get(i, 0) + 1
    print(f'işaretlenen {len(sonuc)}: {say}')


if __name__ == '__main__':
    main()
