# Yemek kapaklarında tabak dairesinin içinde kalan masa/altlık zeminini siler (18 Aralık 2026, 1.20.1).
#
# tools/gorsel-hazirla.py yemekleri tabak dairesinden keser. Kâse tabaksız çekilmişse (ör. sütlaç) daire, kâsenin
# çevresindeki masayı da alır. Bu araç ham kaynağa gerek duymadan, yayımlanmış 1200 px kapak üzerinde çalışır:
#   1. Kapak alfasından tabak dairesi (opak bölge, gölge hariç) ayrılır.
#   2. Dairenin dış kenar halkasındaki baskın renk (masa) bulunur; kenardan başlayan dolgu bu renge yakın (RGB
#      uzaklığı ≤ --esik, varsayılan 30), kenara bağlı pikselleri seçer; masaya bağlı renksiz (gri) pikseller,
#      yani kâsenin masaya düşen gölgesi de seçilir. Yemeğin içindeki benzer renk korunur.
#   3. Seçilen bölge saydam yapılır, kenar 1 px yumuşatılır, ortak gölge yeni alfadan aynı formülle
#      (gorsel-hazirla.py) yeniden çizilir. Ölçek ve konum değişmez. Küçük sürüm (k/, 400 px) aynı sonuçtan üretilir.
# Kenar halkası tabağın kendi kenarıysa dolgu tabağı da yer; bu yüzden yalnız gözle seçilmiş kimliklerle çalışır.
# (rembg denendi: tabakları zemin sayıp siliyor, otomatik tarama için güvenilmez.)
#
# Kullanım (depo kökünden): python tools/yemek-serit.py <id> [<id> ...] [--esik 30] [--olc]
#   --olc: yalnız seçilecek payı yazar, dosyaya dokunmaz.
import importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIZIN = os.path.join(KOK, 'img', 'yemek')
RAPOR = os.path.join(KOK, 'tools', 'veri', 'yemek-serit.json')


def modul(ad, dosya):
    sp = importlib.util.spec_from_file_location(ad, os.path.join(KOK, 'tools', dosya))
    m = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(m)
    return m


def kenar_dolgu(rgb, daire, esik):
    kenar = daire & ~ndimage.binary_erosion(daire, iterations=max(3, round(daire.shape[0] * 0.012)))
    renk = np.median(rgb[kenar], axis=0)
    yakin = (np.linalg.norm(rgb.astype(np.float32) - renk, axis=2) <= esik) & daire
    etiket, _ = ndimage.label(yakin)
    tohum = np.unique(etiket[kenar & yakin])
    zemin = np.isin(etiket, tohum[tohum > 0])
    # Kâsenin masaya düşen gölgesi: renksiz (gri) ve masaya bağlı pikseller de zemindir.
    r = rgb.astype(np.int16)
    gri = ((r.max(axis=2) - r.min(axis=2)) <= 16) & daire
    etiket, _ = ndimage.label(gri)
    tohum = np.unique(etiket[ndimage.binary_dilation(zemin, iterations=2) & gri])
    return zemin | np.isin(etiket, tohum[tohum > 0]), renk


def main():
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    gh = modul('gorsel_hazirla', 'gorsel-hazirla.py')
    olc = '--olc' in sys.argv
    esik = float(sys.argv[sys.argv.index('--esik') + 1]) if '--esik' in sys.argv else 30.0
    ids = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and sys.argv[i - 1] != '--esik']
    rapor = json.load(open(RAPOR, encoding='utf-8')) if os.path.exists(RAPOR) else {}
    for y in ids:
        yol = os.path.join(DIZIN, y + '.webp')
        im = Image.open(yol).convert('RGBA')
        S = im.width
        arr = np.asarray(im)
        daire = ndimage.binary_fill_holes(ndimage.binary_opening(arr[..., 3] > 247, iterations=2))
        zemin, renk = kenar_dolgu(arr[..., :3], daire, esik)
        zemin = ndimage.binary_opening(zemin, iterations=2)
        pay = zemin.sum() / daire.sum()
        print(f'{y}: masa payı {pay:.2f}, renk {renk.astype(int).tolist()}')
        if olc or pay < 0.03:
            continue
        on = daire & ~zemin
        etiket, n = ndimage.label(on)
        if n > 1:
            alan = ndimage.sum(on, etiket, range(1, n + 1))
            on = np.isin(etiket, [i + 1 for i, s in enumerate(alan) if s >= 0.05 * alan.max()])
        on = ndimage.binary_fill_holes(on)
        alfa = Image.fromarray((on * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))
        tuval = Image.fromarray(arr[..., :3].copy(), 'RGB').convert('RGBA')
        tuval.putalpha(alfa)
        golge_a = alfa.filter(ImageFilter.GaussianBlur(S * 0.022)).point(lambda v: int(v * 0.42))
        golge = Image.new('RGBA', (S, S), (24, 16, 10, 0))
        golge.putalpha(golge_a)
        sonuc = Image.new('RGBA', (S, S), (0, 0, 0, 0))
        sonuc.alpha_composite(golge, (round(S * 0.014), round(S * 0.022)))
        sonuc.alpha_composite(tuval)
        gh.kaydet_webp(sonuc, yol, S, 120)
        gh.kaydet_webp(sonuc, os.path.join(DIZIN, 'k', y + '.webp'), 400, 25)
        rapor[y] = {'masaPayi': round(float(pay), 3), 'esik': esik, 'masaRengi': renk.astype(int).tolist()}
    if not olc:
        with open(RAPOR, 'w', encoding='utf-8', newline='\n') as f:
            json.dump(rapor, f, ensure_ascii=False, indent=1)
            f.write('\n')


if __name__ == '__main__':
    main()
