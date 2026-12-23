# Tanıtımın ilk ekranındaki 81 il resmini birleştirir: klasördeki <plaka>.png ve iller.json, çıktı 412 × 480 birimin 3 katı
import json, sys
from PIL import Image, ImageDraw
K, cikti = sys.argv[1:3]; B = 3; S = 4; o = Image.new('RGBA', (412 * B, 480 * B))
def daire(r):
    n = round(r * 2 * B); m = Image.new('L', (n * S, n * S)); ImageDraw.Draw(m).ellipse([0, 0, n * S - 1, n * S - 1], fill=255); return m.resize((n, n), Image.LANCZOS)
def koy(im, m, x, y): t = Image.new('RGBA', o.size); t.paste(im, (round(x * B - m.width / 2), round((y - 20) * B - m.height / 2)), m); o.alpha_composite(t)
for p, x, y, r, k in json.load(open(f'{K}/iller.json')):
    d = daire(r + k); koy(Image.new('RGBA', d.size, (11, 16, 32, 255)), d.point(lambda v: v // 4), x, y + k); koy(Image.new('RGBA', d.size, 'white'), d, x, y)
    m = daire(r); im = Image.open(f'{K}/{p}.png').convert('RGBA'); a = min(im.size); im = im.crop(((im.width - a) // 2, (im.height - a) // 2, (im.width + a) // 2, (im.height + a) // 2)).resize(m.size, Image.LANCZOS); koy(im, m, x, y)
o.save(cikti, quality=84, method=6)
