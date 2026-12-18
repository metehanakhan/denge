#!/usr/bin/env python3
# "Tabağın dengesi" kartının örnek tabağı: TEK gerçek fotoğraf (birleştirme yok; 17 Aralık geri bildirimi).
#
#   python tools/tabak-modeli.py
#
# Kaynak: Pexels 8051852 "A Meal on a Plate", Shamil Ahamed (Pexels lisansı; kayıt docs/gorsel/KAYNAKLAR.md).
# Tam üstten tabak: sağ yarı salata, sol üst pilav, sol alt ızgara tavuk; sos kâsesi ve bıçak fotoğrafta olduğu gibi.
# Adımlar (içerik değiştirilmez: yalnız dekupe, kırpma, ölçek):
#   1. gorsel-kaynak/pexels-8051852.jpg (yoksa 2400 px indirilir; depoya girmez).
#   2. rembg (isnet-general-use) maskesi: tabak, taşan marul ve bıçak. Bıçak ağzı masa rengine yakın olduğu için maskede
#      yarı saydam kalıyor; elle ölçülen bıçak çokgeni tam opak yapılır.
#   3. Tabak dairesi (Hough) ortada; kadraj yarıçapın 1,2 katı: tabak çapı kadrajın %83'ü. 540 px, webp, saydam, ≤ 60 KB.
#   4. Kenar sıkılaştırma: yarı saydam kenardaki masa rengi Gün temasında gri hale olarak görünüyordu; alfa daraltılır.
# Bölüm sınırları (js/beslenmeKalite.js TABAK_YEMEK) aynı daireye göre, fotoğraftaki gerçek yemek kenarlarından çizildi.
import os, urllib.request
import cv2
import numpy as np
from PIL import Image

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KAYNAK = os.path.join(KOK, 'gorsel-kaynak', 'pexels-8051852.jpg')
MASKE = os.path.join(KOK, 'gorsel-kaynak', 'maske', 'pexels-8051852.png')
CIKTI = os.path.join(KOK, 'img', 'tabak-modeli.webp')
URL = 'https://images.pexels.com/photos/8051852/pexels-photo-8051852.jpeg?auto=compress&cs=tinysrgb&w=2400'
KADRAJ = 1.2      # kadraj yarı kenarı / tabak yarıçapı
BOYUT = 540      # kartta en çok ~270 css px; 2x ekran için keskin

if not os.path.exists(KAYNAK):
    os.makedirs(os.path.dirname(KAYNAK), exist_ok=True)
    req = urllib.request.Request(URL, headers={'User-Agent': 'Mozilla/5.0'})
    open(KAYNAK, 'wb').write(urllib.request.urlopen(req, timeout=60).read())
foto = Image.open(KAYNAK).convert('RGB')
W, H = foto.size

if not os.path.exists(MASKE):
    os.environ.setdefault('U2NET_HOME', os.path.expanduser('~/.rembg/models/isnet-general-use'))
    from rembg import remove, new_session
    os.makedirs(os.path.dirname(MASKE), exist_ok=True)
    remove(foto, session=new_session('isnet-general-use'), only_mask=True).save(MASKE)
m = np.asarray(Image.open(MASKE).convert('L')).astype(np.float32)

# Tabak dairesi: küçültülmüş gri görüntüde Hough, en güçlü daire
k = 600 / W
g = cv2.medianBlur(cv2.cvtColor(cv2.resize(np.asarray(foto), (600, round(H * k))), cv2.COLOR_RGB2GRAY), 5)
c = cv2.HoughCircles(g, cv2.HOUGH_GRADIENT, dp=1.2, minDist=100, param1=80, param2=40, minRadius=200, maxRadius=260)[0][0]
cx, cy, r = c[0] / k, c[1] / k, c[2] / k
print(f'tabak: merkez ({cx:.0f}, {cy:.0f}), yarıçap {r:.0f}')

# Bıçak: ağzı masa rengine yakın olduğu için maskede yarı saydam; kaynak fotoğraftan elle ölçülen çokgen tam opak
# (2400 × 3200 kaynakta piksel; sap üst-sol, sırt, uç, dişli ağız, sap alt-sağ, sap alt-sol)
BICAK = [(584, 2432), (1300, 2246), (2058, 2024), (2030, 2084), (1480, 2320), (1374, 2364), (644, 2560), (580, 2480)]
bicak = np.zeros((H, W), np.uint8)
cv2.fillPoly(bicak, [np.array([(x * W / 2400, y * H / 3200) for x, y in BICAK], np.int32)], 1)
bicak = cv2.GaussianBlur(bicak.astype(np.float32) * 255, (0, 0), 1.6)
alfa = np.maximum(m, bicak)

# Kırp, ölçekle
y = int(round(KADRAJ * r))
kutu = (int(cx) - y, int(cy) - y, int(cx) + y, int(cy) + y)
rgba = foto.copy()
rgba.putalpha(Image.fromarray(alfa.clip(0, 255).astype(np.uint8)))
out = rgba.crop(kutu).resize((BOYUT, BOYUT), Image.LANCZOS)
a = np.asarray(out)[..., 3].astype(np.float32)
a = ((a - 70) * 255 / 175).clip(0, 255).astype(np.uint8)   # kenar sıkılaştırma: masa rengi sızmasın
out.putalpha(Image.fromarray(a))
out.save(CIKTI, 'WEBP', quality=76, method=6)
print(CIKTI, os.path.getsize(CIKTI), 'bayt')
