#!/usr/bin/env bash
# Denge için TEK SEFERLİK Android imza anahtarı (keystore) üretir. Ayrıntılar: tools/anahtar-olustur.ps1
# Kullanım: bash tools/anahtar-olustur.sh   (keytool gerekir: JDK 17)
set -euo pipefail

if ! command -v keytool >/dev/null 2>&1; then
  echo "keytool bulunamadı. JDK 17 kur (ör. sudo apt install openjdk-17-jdk-headless ya da brew install openjdk@17)." >&2
  exit 1
fi

kok="$(cd "$(dirname "$0")/.." && pwd)"
klasor="$kok/anahtar"
dosya="$klasor/denge-release.keystore"
mkdir -p "$klasor"
if [ -e "$dosya" ]; then
  echo "Anahtar zaten var: $dosya — üzerine yazılmadı. Yeni anahtar eski APK ile uyumu bozar." >&2
  exit 1
fi

alias=denge
sifre="$(LC_ALL=C tr -dc 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789' </dev/urandom | head -c 24)"

# PKCS12 anahtar deposunda anahtar şifresi depo şifresiyle aynı olmak zorunda.
keytool -genkeypair -keystore "$dosya" -storetype PKCS12 -alias "$alias" -keyalg RSA -keysize 2048 -validity 10000 \
  -storepass "$sifre" -keypass "$sifre" -dname "CN=Denge, OU=Kisisel, O=Denge, C=TR" >/dev/null

base64 < "$dosya" | tr -d '\n' > "$klasor/keystore-base64.txt"

cat <<BILGI

Anahtar oluşturuldu: $dosya

GitHub → depo → Settings → Secrets and variables → Actions → New repository secret:
  ANDROID_KEYSTORE_B64   = $klasor/keystore-base64.txt dosyasının içeriği
  ANDROID_KEYSTORE_PASS  = $sifre
  ANDROID_KEY_ALIAS      = $alias
  ANDROID_KEY_PASS       = $sifre

anahtar/ klasörü .gitignore içinde; asla commit edilmez. Keystore'u ve şifreyi güvenli bir yere yedekle.
BILGI
