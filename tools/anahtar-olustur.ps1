# Denge için TEK SEFERLİK Android imza anahtarı (keystore) üretir.
# Aynı anahtarla imzalanan APK'lar birbirinin üstüne kurulur ve veriler korunur.
# Anahtarı kaybedersen yeni APK eskisinin üstüne KURULAMAZ: dosyayı ve şifreyi güvenli bir yerde sakla.
#
# Kullanım (PowerShell):  .\tools\anahtar-olustur.ps1
# Gerekli: keytool (JDK ile gelir). Yoksa:  winget install EclipseAdoptium.Temurin.17.JDK

$ErrorActionPreference = 'Stop'

$keytool = (Get-Command keytool -ErrorAction SilentlyContinue).Source
if (-not $keytool) {
    $adaylar = @()
    if ($env:JAVA_HOME) { $adaylar += Join-Path $env:JAVA_HOME 'bin\keytool.exe' }
    $adaylar += 'C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe'
    $adaylar += Get-ChildItem 'C:\Program Files\Eclipse Adoptium\*\bin\keytool.exe' -ErrorAction SilentlyContinue | ForEach-Object FullName
    $adaylar += Get-ChildItem 'C:\Program Files\Java\*\bin\keytool.exe' -ErrorAction SilentlyContinue | ForEach-Object FullName
    $keytool = $adaylar | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
}
if (-not $keytool) {
    Write-Host 'keytool bulunamadı. Önce JDK kur:' -ForegroundColor Yellow
    Write-Host '  winget install EclipseAdoptium.Temurin.17.JDK'
    Write-Host 'Sonra yeni bir PowerShell penceresinde bu betiği tekrar çalıştır.'
    exit 1
}

$klasor = Join-Path (Split-Path $PSScriptRoot -Parent) 'anahtar'
New-Item -ItemType Directory -Force -Path $klasor | Out-Null
$dosya = Join-Path $klasor 'denge-release.keystore'
if (Test-Path $dosya) {
    Write-Host "Anahtar zaten var: $dosya" -ForegroundColor Yellow
    Write-Host 'Üzerine yazılmadı. Yeni anahtar üretmek eski APK ile uyumu bozar; gerçekten istiyorsan dosyayı kendin sil.'
    exit 1
}

$alias = 'denge'
$harfler = [char[]]'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'
$sifre = -join (1..24 | ForEach-Object { $harfler | Get-Random })

# PKCS12 anahtar deposunda anahtar şifresi depo şifresiyle aynı olmak zorunda.
& $keytool -genkeypair -keystore $dosya -storetype PKCS12 -alias $alias -keyalg RSA -keysize 2048 -validity 10000 `
    -storepass $sifre -keypass $sifre -dname 'CN=Denge, OU=Kisisel, O=Denge, C=TR' | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'keytool başarısız oldu.' }

$b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($dosya))
$b64Dosya = Join-Path $klasor 'keystore-base64.txt'
Set-Content -Path $b64Dosya -Value $b64 -NoNewline -Encoding ascii

Write-Host ''
Write-Host 'Anahtar oluşturuldu.' -ForegroundColor Green
Write-Host "Dosya: $dosya"
Write-Host ''
Write-Host 'GitHub → depo → Settings → Secrets and variables → Actions → New repository secret ile şu dördünü ekle:' -ForegroundColor Cyan
Write-Host "  ANDROID_KEYSTORE_B64   = $b64Dosya dosyasının içeriği (tamamını kopyala)"
Write-Host "  ANDROID_KEYSTORE_PASS  = $sifre"
Write-Host "  ANDROID_KEY_ALIAS      = $alias"
Write-Host "  ANDROID_KEY_PASS       = $sifre"
Write-Host ''
Write-Host 'Bu klasör (.gitignore içinde) asla commit edilmez. Keystore dosyasını ve şifreyi parola yöneticine ya da güvenli bir yere yedekle.' -ForegroundColor Yellow
