#!/usr/bin/env bash
# Widget kaynaklarından (native/android/widget) deneme APK'sı üretir. Bağımlılık yok: yalnız Android SDK araçları.
# Kullanım: tools/widget-cihaz/kur.sh <native/android/widget klasörü> <çıktı.apk>
set -euo pipefail
W=$(cd "$1" && pwd); CIKTI=$(realpath -m "$2"); BU=$(cd "$(dirname "$0")" && pwd); D=$(mktemp -d)
BT=$(ls -d "$ANDROID_HOME"/build-tools/3[4-9]* | sort -V | tail -1); JAR=$(ls -d "$ANDROID_HOME"/platforms/android-3[4-9]/android.jar | sort -V | tail -1)
python3 - "$BU/AndroidManifest.xml" "$D/AndroidManifest.xml" <<'P'
import sys
W=[('OzetWidget','ozet'),('HizliEkleWidget','hizli'),('SuWidget','su'),('KiloWidget','kilo'),('MebranWidget','mebran')]
a=''.join(f'<receiver android:name=".{s}" android:exported="true" android:label="@string/wg_{x}_ad"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/wg_{x}_bilgi" /></receiver>' for s,x in W)
a+='<receiver android:name=".WidgetEylemAlici" android:exported="false" />'
open(sys.argv[2],'w').write(open(sys.argv[1]).read().replace('<!--ALICILAR-->',a))
P
mkdir -p "$D"/{res,src,gen,sinif,dex}
"$BT/aapt2" compile --dir "$W/res" -o "$D/res.zip"
"$BT/aapt2" link -I "$JAR" --manifest "$D/AndroidManifest.xml" --java "$D/gen" --auto-add-overlay -o "$D/ham.apk" "$D/res.zip"
cp "$W"/java/*.java "$D/src/"; cp "$BU"/java/*.java "$D/src/"
javac -nowarn -source 17 -target 17 -classpath "$JAR" -d "$D/sinif" $(find "$D/src" "$D/gen" -name '*.java') 2>&1 | grep -v '^Note\|^warning\|^[0-9]* warning' || true
[ -f "$D/sinif/io/github/denge/saglik/SahneActivity.class" ] || { echo "derleme hatası"; exit 1; }
"$BT/d8" --release --min-api 26 --lib "$JAR" --output "$D/dex" $(find "$D/sinif" -name '*.class')
(cd "$D/dex" && zip -q "$D/ham.apk" classes.dex)
"$BT/zipalign" -f 4 "$D/ham.apk" "$D/hiza.apk"
A="${TMPDIR:-/tmp}/kiloa-deneme.jks"
[ -f "$A" ] || keytool -genkeypair -keystore "$A" -storepass android -keypass android -alias d -keyalg RSA -validity 9999 -dname "CN=deneme" 2>/dev/null
"$BT/apksigner" sign --ks "$A" --ks-pass pass:android --out "$CIKTI" "$D/hiza.apk"
rm -rf "$D"; ls -la "$CIKTI"
