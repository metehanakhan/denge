#!/usr/bin/env bash
# Yalnız öykünücü denemesi: com.instagram.android adlı boş alıcı. Gelen resmi okuyabiliyor mu diye boyunu günlüğe yazar.
set -euo pipefail
C=$(realpath -m "$1"); D=$(mktemp -d); BT=$(ls -d "$ANDROID_HOME"/build-tools/3[4-9]* | sort -V | tail -1); JAR=$(ls -d "$ANDROID_HOME"/platforms/android-3[4-9]/android.jar | sort -V | tail -1)
cat > "$D/AndroidManifest.xml" <<'X'
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="com.instagram.android" android:versionCode="1"><uses-sdk android:minSdkVersion="26" android:targetSdkVersion="34" /><application android:label="Sahte alici"><activity android:name=".Al" android:exported="true"><intent-filter><action android:name="android.intent.action.SEND" /><category android:name="android.intent.category.DEFAULT" /><data android:mimeType="image/*" /></intent-filter></activity></application></manifest>
X
mkdir -p "$D"/{s,d}; cat > "$D/Al.java" <<'X'
package com.instagram.android;
public class Al extends android.app.Activity { @Override protected void onCreate(android.os.Bundle b) { super.onCreate(b); android.net.Uri u = getIntent().getParcelableExtra("android.intent.extra.STREAM"); String s; try (java.io.InputStream i = getContentResolver().openInputStream(u)) { android.graphics.Bitmap r = android.graphics.BitmapFactory.decodeStream(i); s = getIntent().getType() + " " + r.getWidth() + "x" + r.getHeight(); } catch (Exception e) { s = "HATA " + e; } android.util.Log.i("SAHTE", s); } }
X
"$BT/aapt2" link -I "$JAR" --manifest "$D/AndroidManifest.xml" -o "$D/h.apk"; javac -nowarn -source 17 -target 17 -classpath "$JAR" -d "$D/s" "$D/Al.java"
"$BT/d8" --release --min-api 26 --lib "$JAR" --output "$D/d" $(find "$D/s" -name '*.class'); (cd "$D/d" && zip -q "$D/h.apk" classes.dex); "$BT/zipalign" -f 4 "$D/h.apk" "$D/z.apk"
keytool -genkeypair -keystore "$D/k.jks" -storepass android -keypass android -alias d -keyalg RSA -validity 99 -dname "CN=deneme" 2>/dev/null; "$BT/apksigner" sign --ks "$D/k.jks" --ks-pass pass:android --out "$C" "$D/z.apk"
