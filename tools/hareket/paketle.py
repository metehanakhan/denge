"""Kareler → <cins>-<hareket>.webm (VP9, 640 px, 24 kare/sn), <ad>.webp (ilk kare) ve <ad>-b.webp (zorlanma anı).
python3 paketle.py <çıktı> <kare klasörü> [<eski kare klasörü> ...] [--crf 33]
Klasörler alt klasörleriyle taranır. Bir hareket bütünüyle ilk bulunduğu klasörden alınır: yeniden çekilen hareketin eski
kareleri ve haritası hiç karışmaz. Eksik karesi olan hareket paketlenmez, betik hata koduyla biter."""
import json, os, re, subprocess, sys, tempfile
from PIL import Image
A = sys.argv[1:]; CRF = '33'
if '--crf' in A: k = A.index('--crf'); CRF = A[k + 1]; del A[k:k + 2]
C, KL = A[0], A[1:]; os.makedirs(C, exist_ok=True); H = {}
for kl in KL:
    bu = {}
    for d, _, fs in os.walk(kl):
        for f in fs:
            m = re.fullmatch(r'([ek]-[a-z-]+?)(?:-(\d{3})\.png|\.json)', f)
            if m and not m[1].endswith('-kas'): x = bu.setdefault(m[1], {'kare': {}, 'harita': None}); x.__setitem__('harita', os.path.join(d, f)) if m[2] is None else x['kare'].__setitem__(int(m[2]), os.path.join(d, f))
    for ad, x in bu.items(): H.setdefault(ad, x)
hata = 0
for ad, x in sorted(H.items()):
    L = json.load(open(x['harita']))['temiz'] if x['harita'] else list(range(max(x['kare']) + 1)); n = len(L)  # harita: her karenin göstereceği tekil kare
    ek = [u for u in L if u not in x['kare']]
    if ek: print('EKSİK', ad, n, 'kare, yok:', sorted(set(ek))[:8]); hata = 1; continue
    with tempfile.TemporaryDirectory() as T:
        for k, u in enumerate(L): os.symlink(os.path.abspath(x['kare'][u]), f'{T}/{k:03d}.png')
        for p in ('1', '2'): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '24', '-i', f'{T}/%03d.png', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', CRF, '-g', '240', '-row-mt', '1', '-pix_fmt', 'yuv420p', '-an', '-pass', p, '-passlogfile', f'{T}/log'] + (['-f', 'null', '/dev/null'] if p == '1' else [f'{C}/{ad}.webm']), check=True)
        for s, k in (('', 0), ('-b', int(n * .42))): Image.open(f'{T}/{k:03d}.png').convert('RGB').save(f'{C}/{ad}{s}.webp', quality=80, method=6)
    print(ad, n, 'kare', os.path.getsize(f'{C}/{ad}.webm') // 1024, 'KB', flush=True)
sys.exit(hata)
