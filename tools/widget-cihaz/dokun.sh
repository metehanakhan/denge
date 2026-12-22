#!/usr/bin/env bash
# Dokunma denemesi: su +, su −, öğün, barkod, tartı düğmeleri gerçekten doğru işi yapıyor mu (deneme uygulamasının günlüğü).
set -uo pipefail
V=$1; C=$2; P=io.github.denge.saglik; hata=0
adb shell "date $(TZ=Europe/Istanbul date +%m%d)1910$(TZ=Europe/Istanbul date +%Y).00" >/dev/null; adb shell cmd uimode night yes >/dev/null; sleep 1
ac() { adb shell am start -W -n $P/.SahneActivity --es veri "$(cat "$V/${2:-normal}.b64")" --es duzen "'$1'" >/dev/null 2>&1; sleep 2; adb logcat -c; }
tik() { adb shell input tap $(python3 -c "print(round($1*2.625), round($2*2.625))"); sleep 1.2; }
bekle() { local s; s=$(adb logcat -d -s KILOAWG:V | grep -o 'EYLEM.*' | tail -1); if [ "$s" = "$1" ]; then echo "TAMAM $2: $s"; else echo "HATA $2: beklenen '$1', gelen '$s'"; hata=1; fi; }
kuyruk() { local n; n=$(adb shell "su 0 cat /data/data/$P/shared_prefs/kiloa_widget.xml" | grep suKuyruk | grep -o 'ml&quot;:-\?[0-9]*' | sed 's/.*://' | tr '\n' ' '); if [ "$n" = "$1" ]; then echo "TAMAM $2: $n"; else echo "HATA $2: beklenen '$1', gelen '$n'"; hata=1; fi; }
ac "SuWidget:360x109@26,24"
tik 350 78; tik 350 78; kuyruk "250 250 " "su iki kez eklendi"; tik 285 78; kuyruk "250 250 -250 " "su geri alındı"; adb exec-out screencap -p > "$C/dokun-su.png"
tik 80 78; bekle "EYLEM bugun|null" "su yazısı"
ac "SuWidget:78x109@26,24"; tik 65 78; kuyruk "250 " "küçük su"
ac "OzetWidget:360x234@26,24"; tik 130 230; bekle "EYLEM ogun|aksam" "özet öğün düğmesi"; ac "OzetWidget:360x234@26,24"; tik 340 230; kuyruk "250 " "özet su düğmesi"; tik 100 100; bekle "EYLEM bugun|null" "özet"
ac "HizliEkleWidget:360x234@26,24"; tik 350 60; bekle "EYLEM barkod|null" "barkod"; ac "HizliEkleWidget:360x234@26,24"; tik 120 60; bekle "EYLEM ogun|aksam" "arama"; ac "HizliEkleWidget:360x109@26,24"; tik 55 78; bekle "EYLEM ogun|kahvalti" "kahvaltı"
ac "MebranWidget:172x234@26,24"; tik 110 225; bekle "EYLEM ogun|aksam" "sıradaki düğme"; ac "MebranWidget:172x234@26,24"; tik 60 60; bekle "EYLEM mebran|Akşama ne yesem?" "asistan"
ac "KiloWidget:360x234@26,24"; tik 200 150; bekle "EYLEM kilo|null" "kilo"; ac "KiloWidget:360x234@26,24" tarti; tik 330 60; bekle "EYLEM tarti|null" "tartı ekle"
exit $hata
