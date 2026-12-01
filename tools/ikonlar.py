"""Uygulama simgelerini üretir: üç seçilebilir simge (F6 varsayılan, Mevcut, T6).

Kullanım:  python tools/ikonlar.py
Gerekenler: Google Chrome ya da Edge (SVG'yi çizmek için, başsız) ve Pillow.

Kaynak: docs/ikon-onerileri/secilen/<ad>.svg (tam ikon) ve <ad>-on-plan.svg (uyarlanabilir ikon ön planı,
zeminsiz, %72 ölçekli). Arka plan renkleri ve adlar icons/simgeler.json'da.

Üretilenler, her simge için icons/<ad>/:
  icon.svg                          temizlenmiş SVG (c2pa üst verisi çıkarılmış); uygulama içi logo
  icon-192.png, icon-512.png        köşeleri yuvarlak, "any" amaçlı
  maskable-512.png                  tam kare zemin, çizim ortadaki %80 güvenli alanda
  apple-touch-icon.png (180)        tam kare zemin (iOS köşeleri kendisi yuvarlar)
  favicon-32.png                    sekme ikonu
  android-on-plan.png (432)         uyarlanabilir ikon ön planı (şeffaf zemin)
  android-yuvarlak.png (512)        eski cihazlar için yuvarlak ikon
  android/mipmap-<dpi>/ic_launcher.png, ic_launcher_round.png, ic_launcher_foreground.png
Varsayılan simgenin (F6) dosyaları ayrıca icons/ köküne kopyalanır (manifest ve index.html bunları kullanır).
"""
import json, os, re, shutil, subprocess, tempfile
from PIL import Image

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IKON = os.path.join(KOK, 'icons')
KAYNAK = os.path.join(KOK, 'docs', 'ikon-onerileri', 'secilen')
CHROME_ADAYLARI = [
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
    r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
]
# Android yoğunlukları: ikon boyutu (px). Ön plan 108 dp tuvalde çizilir: boyut × 9/4.
DPI = [('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)]


def temizle(svg):
    """c2pa imza bloğunu ve ad alanını çıkarır (web'de ~100 KB'lık gereksiz veri)."""
    svg = re.sub(r'<metadata>.*?</metadata>', '', svg, flags=re.S)
    return svg.replace(' xmlns:c2pa="http://c2pa.org/manifest"', '').strip() + '\n'


def parcala(svg):
    defs = re.search(r'<defs>.*?</defs>', svg, re.S).group(0)
    govde = svg[svg.index('</defs>') + len('</defs>'):svg.rindex('</svg>')]
    zemin = re.findall(r'<rect width="512" height="512"[^>]*/>', govde)
    cizim = govde
    for z in zemin:
        cizim = cizim.replace(z, '')
    return defs, zemin, cizim.strip()


def svg_olustur(defs, zemin, cizim, olcek=1.0, kose=True, sekil='kare'):
    if sekil == 'daire':
        arka = ''.join(re.sub(r'<rect width="512" height="512"( rx="\d+")?', '<circle cx="256" cy="256" r="256"', z) for z in zemin)
    else:
        arka = ''.join(z if kose else re.sub(r' rx="\d+"', '', z) for z in zemin)
    donus = f'<g transform="translate(256 256) scale({olcek}) translate(-256 -256)">{cizim}</g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{defs}{arka}{donus}</svg>'


def ciz(chrome, svg_metin, hedef, boyut):
    gecici = tempfile.mkdtemp()
    try:
        html = os.path.join(gecici, 'i.html')
        with open(html, 'w', encoding='utf-8') as f:
            f.write('<!doctype html><html><body style="margin:0;background:transparent">'
                    + svg_metin.replace('<svg ', '<svg width="1024" height="1024" ', 1) + '</body></html>')
        png = os.path.join(gecici, 'i.png')
        subprocess.run([chrome, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
                        '--default-background-color=00000000', '--window-size=1024,1024',
                        f'--screenshot={png}', 'file:///' + html.replace('\\', '/')],
                       check=True, capture_output=True, timeout=60)
        resim = Image.open(png).convert('RGBA').crop((0, 0, 1024, 1024)).resize((boyut, boyut), Image.LANCZOS)
        resim.save(hedef, optimize=True)
        return resim
    finally:
        shutil.rmtree(gecici, ignore_errors=True)


def simge_uret(chrome, ad):
    hedef = os.path.join(IKON, ad)
    os.makedirs(hedef, exist_ok=True)
    with open(os.path.join(KAYNAK, f'{ad}.svg'), encoding='utf-8') as f:
        tam = temizle(f.read())
    with open(os.path.join(KAYNAK, f'{ad}-on-plan.svg'), encoding='utf-8') as f:
        on_plan = temizle(f.read())
    with open(os.path.join(hedef, 'icon.svg'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(tam)
    defs, zemin, cizim = parcala(tam)
    tam_kare = svg_olustur(defs, zemin, cizim, kose=False)
    # Maskeleme güvenli alanı: merkezde çapı %80 olan daire → çizim 0,9 ölçekle rahatça içinde kalır.
    maskeli = svg_olustur(defs, zemin, cizim, olcek=0.9, kose=False)
    yuvarlak = svg_olustur(defs, zemin, cizim, olcek=0.88, sekil='daire')
    r512 = ciz(chrome, tam, os.path.join(hedef, 'icon-512.png'), 512)
    r512.resize((192, 192), Image.LANCZOS).save(os.path.join(hedef, 'icon-192.png'), optimize=True)
    r512.resize((32, 32), Image.LANCZOS).save(os.path.join(hedef, 'favicon-32.png'), optimize=True)
    ciz(chrome, maskeli, os.path.join(hedef, 'maskable-512.png'), 512)
    ciz(chrome, tam_kare, os.path.join(hedef, 'apple-touch-icon.png'), 180)
    onp = ciz(chrome, on_plan, os.path.join(hedef, 'android-on-plan.png'), 432)
    yuv = ciz(chrome, yuvarlak, os.path.join(hedef, 'android-yuvarlak.png'), 512)
    for dpi, boyut in DPI:
        k = os.path.join(hedef, 'android', f'mipmap-{dpi}')
        os.makedirs(k, exist_ok=True)
        r512.resize((boyut, boyut), Image.LANCZOS).save(os.path.join(k, 'ic_launcher.png'), optimize=True)
        yuv.resize((boyut, boyut), Image.LANCZOS).save(os.path.join(k, 'ic_launcher_round.png'), optimize=True)
        on = boyut * 9 // 4
        onp.resize((on, on), Image.LANCZOS).save(os.path.join(k, 'ic_launcher_foreground.png'), optimize=True)
    print('üretildi:', ad)


def main():
    chrome = next((c for c in CHROME_ADAYLARI if os.path.exists(c)), None)
    if not chrome:
        raise SystemExit('Chrome bulunamadı; CHROME_ADAYLARI listesine yolunu ekle.')
    with open(os.path.join(IKON, 'simgeler.json'), encoding='utf-8') as f:
        ayar = json.load(f)
    for s in ayar['simgeler']:
        simge_uret(chrome, s['id'])
    # Varsayılan simge köke: manifest, favicon ve apple-touch-icon bunları kullanır
    v = os.path.join(IKON, ayar['varsayilan'])
    for ad in ['icon.svg', 'icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple-touch-icon.png', 'favicon-32.png',
               'android-on-plan.png', 'android-yuvarlak.png']:
        shutil.copyfile(os.path.join(v, ad), os.path.join(IKON, ad))
    print('varsayılan:', ayar['varsayilan'])


if __name__ == '__main__':
    main()
