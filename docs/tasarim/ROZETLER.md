# Rozetler (1.20.2)

ONAY BEKLİYOR: `docs/tasarim/onay/rozetler-koyu.jpg`, `rozetler-acik.jpg` (üstte önce, altta sonra).

Simgeli sarı yuvarlaklar yerine 26 madalya. Beş aile; biçim ve renk aileyi, metal basamağı söyler (bronz, gümüş, altın).

| Aile | Biçim | Mine | Rozetler |
|---|---|---|---|
| Kayıt | dilimli yuvarlak | lacivert | ilk-tam-gun, seri-7, seri-30, gun-30, gun-100 |
| Kilo | kalkan | yeşil | ilk-kg, kg-5…25, yuzde-5, yuzde-10, hedef-yari, hedef-tamam |
| Ölçü | sekizgen | mor | bel-5, bel-10, beden-1 |
| Hareket | altıgen | turuncu | antrenman-1, antrenman-12, adim-hedef-7, adim-yuzbin |
| Beslenme | dalgalı yuvarlak | turkuaz | su-7, protein-7, tarif-5, denge-hafta |

- Eski kimlikler ve kazanma tarihleri korunur (`s.rozetler`). Koşullar telefondaki kayıttan hesaplanır (`js/rozet.js`).
- Hedefi değişebilen rozetler (`kalici`) kazanıldıktan sonra hedef değişse de rafta kalır.
- Hamilelik ve emzirmede kilo, ölçü ve dengeli hafta rozetleri gösterilmez, kazanılmaz.
- Kazanılmamış rozet gri ve soluktur; altında ne kadar kaldığı yazar. Dokununca büyüğü açılır.
- Görseller `img/rozet/*.webp` (320 px, toplam 475 KB), önceden indirilmez. Yeniden çizmek için `tools/rozet-ciz` (Python, numpy, scipy, Pillow ve Chrome; uygulamaya girmez).
