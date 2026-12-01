# Denge APK imzası için dört GitHub Secret'ı anahtar/ klasöründeki dosyalardan ekler.
# Hiçbir değer ekrana yazılmaz.
# Önce: gh auth login ve .\tools\anahtar-olustur.ps1
# Kullanım (PowerShell, proje klasöründe):  .\tools\gizli-ayarla.ps1

$ErrorActionPreference = 'Stop'
$depo = 'metehanakhan/denge'
$klasor = Join-Path (Split-Path $PSScriptRoot -Parent) 'anahtar'
$b64 = Join-Path $klasor 'keystore-base64.txt'
$sifre = Join-Path $klasor 'denge-sifre.txt'
foreach ($f in $b64, $sifre) { if (-not (Test-Path $f)) { Write-Host "Bulunamadı: $f  (önce .\tools\anahtar-olustur.ps1)" -ForegroundColor Yellow; exit 1 } }
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { Write-Host 'gh bulunamadı: yeni bir PowerShell penceresi aç.' -ForegroundColor Yellow; exit 1 }

# Değerler --body ile verilir (PowerShell borusu sona satır sonu ekler, şifre bozulurdu); hiçbiri ekrana yazılmaz
$b64Deger = (Get-Content -Raw $b64).Trim()
$sifreDeger = (Get-Content -Raw $sifre).Trim()
gh secret set ANDROID_KEYSTORE_B64  -R $depo --body $b64Deger
gh secret set ANDROID_KEYSTORE_PASS -R $depo --body $sifreDeger
gh secret set ANDROID_KEY_ALIAS     -R $depo --body 'denge'
gh secret set ANDROID_KEY_PASS      -R $depo --body $sifreDeger
Remove-Variable b64Deger, sifreDeger

Write-Host ''
Write-Host 'GitHub Secrets eklendi (değerler gösterilmez):' -ForegroundColor Green
gh secret list -R $depo
