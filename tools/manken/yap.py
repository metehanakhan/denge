"""Manken varlıklarını baştan üretir: indir → geometri → Blender render → paketle.

  BLENDER=/yol/blender python tools/manken/yap.py [--ornek 32]

Gerekenler: Python 3.10+ ve numpy, Pillow (yalnızca bu araç için); Blender 4.2 LTS (çalışma anında değil, yalnızca derlemede).
Süre: 8 çekirdekli işlemcide ~1,5 saat (384 gövde karesi + 44 yakın çekim). Çıktılar img/manken/ ve docs/tasarim/vucut3d/.
"""
import os
import subprocess
import sys

KOK = os.path.dirname(os.path.abspath(__file__))


def calistir(*arg):
    print('→', ' '.join(arg), flush=True)
    subprocess.run(arg, check=True)


def main():
    ornek = sys.argv[sys.argv.index('--ornek') + 1] if '--ornek' in sys.argv else '32'
    blender = os.environ.get('BLENDER', 'blender')
    py = sys.executable
    calistir(py, os.path.join(KOK, 'indir.py'))
    calistir(py, os.path.join(KOK, 'uret.py'))
    calistir(blender, '-b', '--factory-startup', '-P', os.path.join(KOK, 'render.py'), '--', 'govde', '--ornek', ornek)
    calistir(blender, '-b', '--factory-startup', '-P', os.path.join(KOK, 'render.py'), '--', 'yakin', '--ornek', '64')
    calistir(py, os.path.join(KOK, 'paketle.py'))


if __name__ == '__main__':
    main()
