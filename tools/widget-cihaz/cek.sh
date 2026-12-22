#!/usr/bin/env bash
# Öykünücüde sahneleri kurar ve ekran görüntüsü alır.  cek.sh <apk> <veri klasörü> <çıktı klasörü> <once|sonra>
set -uo pipefail
APK=$1; V=$2; C=$3; TUR=$4; P=io.github.denge.saglik; mkdir -p "$C"
saat() { adb shell "date $(TZ=Europe/Istanbul date +%m%d)$1$(TZ=Europe/Istanbul date +%Y).00" >/dev/null; }
sahne() { # ad veri düzen
  adb shell am start -W -n $P/.SahneActivity --es veri "$([ "$2" = yok ] && echo yok || cat "$V/$2.b64")" --es duzen "'$3'" --es ad "$1" >/dev/null 2>&1
  sleep 2.2; adb exec-out screencap -p > "$C/$TUR-$1.png"
}
if [ "$TUR" = once ]; then adb install -r -g "$APK" >/dev/null; adb shell appwidget grantbind --package $P --user 0; else adb install -r "$APK"; fi
adb logcat -c
A1="OzetWidget:360x234@26,24;HizliEkleWidget:360x109@26,274;SuWidget:78x109@26,399;MebranWidget:172x234@120,399;SuWidget:78x109@308,399;KiloWidget:360x234@26,649"
A2="KiloWidget:172x234@26,24;SuWidget:172x234@214,24;HizliEkleWidget:360x234@26,274;SuWidget:360x109@26,524;MebranWidget:360x109@26,649;SuWidget:172x109@26,774;SuWidget:78x78@214,774"
A3="OzetWidget:360x330@26,24;OzetWidget:360x120@26,370;OzetWidget:172x234@26,506;OzetWidget:155x115@214,506;KiloWidget:360x120@26,756;KiloWidget:155x110@214,632"
A4="HizliEkleWidget:360x60@26,24;HizliEkleWidget:200x70@26,100;HizliEkleWidget:200x190@26,186;MebranWidget:155x115@240,100;MebranWidget:115x115@240,230;MebranWidget:360x234@26,392;SuWidget:57x57@240,360;SuWidget:360x70@26,642;KiloWidget:360x180@26,728"
for T in gece gun; do
  adb shell cmd uimode night $([ $T = gece ] && echo yes || echo no) >/dev/null; sleep 1.5
  saat 1910
  sahne ana-$T normal "$A1"
  if [ "$TUR" = sonra ]; then
    sahne ana2-$T normal "$A2"; sahne boylar-$T normal "$A3"; sahne boylar2-$T normal "$A4"
    sahne asim-$T asim "$A1"; sahne uzun-$T uzun "$A1"; sahne uzun2-$T uzun "$A4"; sahne bos-$T bos "$A1"; sahne kurulum-$T kurulum "$A1"; sahne hicyok-$T yok "$A1"; sahne eski-$T eski "$A1"; sahne sade-$T sade "$A3"
    saat 0815; sahne tarti-$T tarti "$A1"; saat 1430; sahne su-$T normal "$A2"; saat 2340; sahne gecesaati-$T normal "$A2"
  fi
done
if [ "$TUR" = sonra ]; then # Büyük yazı tipi (Ayarlar > Ekran > Yazı boyutu)
  saat 1910
  for B in 1.15 1.3; do
    adb shell settings put system font_scale $B; sleep 2
    for D in 1 2 3 4; do A=A$D; sahne yazi$B-$D normal "${!A}"; done
  done
  sahne yazi1.3-uzun uzun "$A1"
  adb shell settings put system font_scale 1.0; sleep 2
fi
adb logcat -d -s KILOAWG:V AndroidRuntime:E AppWidgetHostView:W AppWidgetServiceImpl:W RemoteViews:W > "$C/$TUR-gunluk.txt"
