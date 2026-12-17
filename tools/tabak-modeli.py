#!/usr/bin/env python3
# Diyetisyen denetimi, detay (17 Aralık): "Tabağın dengesi" kartının gerçek fotoğraflı tabağı.
# Üç gerçek, tam üstten yemek fotoğrafından (uygulamada zaten olan, kaynakları docs/gorsel/KAYNAKLAR.md'de) tek tabak:
#   sağ yarı  çoban salata   (img/yemek/coban-salata.webp,  Pexels 37206681, Mavi Yıldız Restoran Cumalıkızık Bursa)
#   sol üst   bulgur pilavı  (img/yemek/bulgur-pilavi.webp, Pexels 37146143, Melike)
#   sol alt   ızgara somon   (img/yemek/somon-izgara.webp,  Pexels 16064365, Nadin Sh)
# Tabağın kendisi çoban salata fotoğrafının tabağıdır; sol yarının yemeği aynı tabak yüzeyinin rengiyle örtülüp diğer iki
# yemek yerleştirilir. Pexels License düzenlemeye izin verir. Çıktı: img/tabak-modeli.webp (480 px, saydam zemin, < 60 KB).
#   python tools/tabak-modeli.py
import numpy as np
import cv2
from PIL import Image, ImageFilter

K = 1200
C = 600.0
R = 467.0  # tabak dış yarıçapı (alfa sınırı)
rng = np.random.default_rng(20261217)

def yukle(ad):
    return np.array(Image.open(f'img/yemek/{ad}.webp').convert('RGBA')).astype(np.float32)

taban = yukle('coban-salata')
yy, xx = np.mgrid[0:K, 0:K].astype(np.float32)
dx, dy = xx - C, yy - C
r = np.hypot(dx, dy)
aci = np.degrees(np.arctan2(dy, dx))  # ekranda: 0 sağ, 90 aşağı, ±180 sol, -90 yukarı

# Düşük frekanslı gürültü: kenarlar cetvel gibi düz olmasın
def gurultu(olcek, genlik):
    n = rng.standard_normal((K // olcek + 2, K // olcek + 2)).astype(np.float32)
    n = cv2.resize(n, (K, K), interpolation=cv2.INTER_CUBIC)
    return cv2.GaussianBlur(n, (0, 0), olcek / 2) * genlik

# 1) Tabak yüzeyi: çoban salata tabağının kenar halkasından (0,88–0,95 R) renk ve ışık; içe doğru hafif aydınlık
halka = (r > 0.88 * R) & (r < 0.95 * R)
renk = np.median(taban[halka][:, :3], axis=0)
yuzey = np.zeros((K, K, 3), np.float32)
isik = 1.0 + 0.035 * (1 - np.clip(r / R, 0, 1)) - 0.02 * (dy / R)  # üstten hafif ışık
for k in range(3):
    yuzey[..., k] = renk[k] * isik
# Kenar ışığı: sağ yarının (yemeksiz kenar) yarıçapa göre parlaklık profili sol yarıya da uygulanır, dikiş görünmesin
lum = taban[..., :3].mean(axis=2)
doy = taban[..., :3].max(axis=2) - taban[..., :3].min(axis=2)
tabakRengi = (doy < 18) & (lum > 0.7 * renk.mean())  # yalnız tabak yüzeyi (yemek değil)
kutu = np.clip(((r / R - 0.84) / 0.004).astype(int), 0, 60)
profil = np.ones(61, np.float32)
for i in range(61):
    sec = (kutu == i) & (dx > 0.2 * R) & (r > 0.84 * R) & (taban[..., 3] > 250) & tabakRengi
    if sec.sum() > 50:
        profil[i] = np.median(lum[sec]) / renk.mean()
profil = np.minimum(profil, 1.0)
profil = np.convolve(np.pad(profil, 4, mode='edge'), np.ones(9) / 9, mode='valid')
profil = profil / profil[0]  # 0,84 R'de 1: içte basamak yok
kenar = np.where(r > 0.84 * R, profil[kutu], 1.0)
yuzey *= kenar[..., None]
yuzey += gurultu(6, 1.2)[..., None]
yuzey = np.clip(yuzey, 0, 255)

# Sol yarıyı ve ortadaki aralığı (salatanın sol kısmı) tabak yüzeyiyle ört; kenar biraz düzensiz
ARALIK = 26
sinir = C - ARALIK / 2 + gurultu(40, 13)
ort = ((xx < sinir) & (r < 1.02 * R)).astype(np.float32)
ort = cv2.GaussianBlur(ort, (0, 0), 2.6)
ort *= np.clip((1.02 * R - r) / (0.015 * R), 0, 1)  # tabak kenarının gölgesi kalsın
cikti = taban.copy()
for k in range(3):
    cikti[..., k] = cikti[..., k] * (1 - ort) + yuzey[..., k] * ort

# Gölge ve yapıştırma yardımcısı
def yapistir(cikti, kaynak, maske, golge=0.32, kayma=(7, 9), bulanik=11):
    m = np.clip(maske, 0, 1)
    g = cv2.GaussianBlur(m, (0, 0), bulanik)
    g = np.roll(np.roll(g, kayma[1], axis=0), kayma[0], axis=1) * golge
    g *= (r < 0.97 * R)
    for k in range(3):
        cikti[..., k] = cikti[..., k] * (1 - g)
    for k in range(3):
        cikti[..., k] = cikti[..., k] * (1 - m) + kaynak[..., k] * m
    return cikti

# 2) Sol üst çeyrek: bulgur pilavı (fotoğrafın sol üst bölgesinden, kaşık sağda kalır)
bulgur = yukle('bulgur-pilavi')
# Yığın: çeyreğin ortasında düzensiz kenarlı bir öbek (cetvelle kesilmiş dilim gibi durmasın); fotoğraf öbeğin merkezine kaydırılır
bm = (C - 0.37 * R, C - 0.37 * R)
bdx, bdy = xx - bm[0], yy - bm[1]
baci = np.arctan2(bdy, bdx)
bsin = 0.335 * R * (1 + 0.06 * np.sin(3 * baci + 0.7) + 0.04 * np.sin(5 * baci + 2.1)) + gurultu(18, 7)
m = (np.hypot(bdx, bdy) < bsin).astype(np.float32)
m *= ((dx < -ARALIK / 2 - 6) & (dy < -ARALIK / 2 - 6) & (r < 0.86 * R))
m = cv2.GaussianBlur(m, (0, 0), 1.8)
bulgur = np.roll(np.roll(bulgur, int(bm[1] - C), axis=0), int(bm[0] - C), axis=1)
cikti = yapistir(cikti, bulgur, m, golge=0.22, kayma=(5, 7), bulanik=8)

# 3) Sol alt çeyrek: ızgara somon (dekupe edilmiş fileto, çeyreğin köşegenine yatırılır)
somon = Image.open('img/yemek/somon-izgara.webp').convert('RGBA')
a = np.array(somon)[..., 3]
ys, xs = np.where(a > 40)
# Fotoğrafta limon ve sos kâsesi de var: en büyük bağlı parça filetodur
sayi, etiket, ist, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx((a > 200).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)))
en = 1 + int(np.argmax(ist[1:, cv2.CC_STAT_AREA]))
x0, y0, w0, h0 = ist[en, :4]
fileto_a = cv2.dilate((etiket == en).astype(np.uint8), np.ones((9, 9), np.uint8)) * 255
fileto = np.array(somon)
fileto[..., 3] = np.minimum(fileto[..., 3], fileto_a)
fileto = Image.fromarray(fileto).crop((x0, y0, x0 + w0, y0 + h0))
# Çeyreğe sığdır: uzun ekseni köşegene (sol alt yöne) yatır
fileto = fileto.rotate(6, expand=True, resample=Image.BICUBIC)
hedef = int(0.74 * R)
olc = hedef / max(fileto.size)
fileto = fileto.resize((int(fileto.width * olc), int(fileto.height * olc)), Image.LANCZOS)
katman = Image.new('RGBA', (K, K))
merkez = (C - 0.40 * R, C + 0.40 * R)
katman.paste(fileto, (int(merkez[0] - fileto.width / 2), int(merkez[1] - fileto.height / 2)), fileto)
kat = np.array(katman).astype(np.float32)
m = kat[..., 3] / 255.0
m *= ((dx < -ARALIK / 2 - 4) & (dy > ARALIK / 2 + 4) & (r < 0.88 * R))
cikti = yapistir(cikti, kat, m, golge=0.30, kayma=(6, 9), bulanik=10)

# 4) Saydam zemin korunur (tabak dışı); 480 px, keskinleştir, webp
# Kaynağın yumuşak gölgesi kare kenarda kesilmesin: yalnız tabak (yuvarlak, 1,5 px yumuşak kenar); gölgeyi CSS verir
cikti[..., 3] = 255.0 * np.clip((R + 0.5 - r) / 1.5, 0, 1)
im = Image.fromarray(np.clip(cikti, 0, 255).astype(np.uint8), 'RGBA')
im = im.crop((int(C - R - 6), int(C - R - 6), int(C + R + 6), int(C + R + 6))).resize((480, 480), Image.LANCZOS)
im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
for q in (82, 76, 70, 64, 58):
    im.save('img/tabak-modeli.webp', 'WEBP', quality=q, method=6)
    import os
    boyut = os.path.getsize('img/tabak-modeli.webp')
    if boyut < 60_000:
        break
print('img/tabak-modeli.webp', boyut, 'bayt, kalite', q)
