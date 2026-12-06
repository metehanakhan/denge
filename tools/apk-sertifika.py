# APK v2 imza bloğundan ilk imzalayanın sertifikasının SHA-256 özeti (keytool v2-yalnız APK'da çalışmıyor).
import struct, hashlib, sys, glob, os
def sertifika(yol):
    d = open(yol, 'rb').read()
    eocd = d.rfind(b'PK\x05\x06')
    cd_ofs = struct.unpack('<I', d[eocd + 16:eocd + 20])[0]
    assert d[cd_ofs - 16:cd_ofs] == b'APK Sig Block 42', 'imza bloğu yok'
    boy = struct.unpack('<Q', d[cd_ofs - 24:cd_ofs - 16])[0]
    blok = d[cd_ofs - boy - 8:cd_ofs - 24]
    i = 8
    while i < len(blok):
        n, kimlik = struct.unpack('<QI', blok[i:i + 12])
        deger = blok[i + 12:i + 8 + n]
        if kimlik == 0x7109871a:  # APK Signature Scheme v2
            def lp(b, o): l = struct.unpack('<I', b[o:o + 4])[0]; return b[o + 4:o + 4 + l], o + 4 + l
            imzalayanlar, _ = lp(deger, 0); imzalayan, _ = lp(imzalayanlar, 0); imzali, _ = lp(imzalayan, 0)
            _, o = lp(imzali, 0)          # özetler
            sertler, _ = lp(imzali, o); sert, _ = lp(sertler, 0)
            return hashlib.sha256(sert).hexdigest()
        i += 8 + n
    return None
for y in sorted(glob.glob(os.path.join(sys.argv[1], '*.apk'))):
    print(os.path.basename(y), (sertifika(y) or 'v2 yok')[:16])
