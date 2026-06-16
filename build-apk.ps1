# Generar APK instalable para tablet Android
# Requisito: cuenta gratuita en https://expo.dev

Write-Host "=== Build APK - Informe Levantamiento ===" -ForegroundColor Cyan
Set-Location $PSScriptRoot

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Node.js no esta instalado." -ForegroundColor Red
    exit 1
}

if (-not (Test-Path "node_modules")) {
    Write-Host "Instalando dependencias..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

Write-Host ""
Write-Host "Paso 1: Inicia sesion en Expo (solo la primera vez)" -ForegroundColor Green
Write-Host "  npx eas-cli login"
Write-Host ""
Write-Host "Paso 2: Vincula el proyecto a Expo (solo la primera vez)" -ForegroundColor Green
Write-Host "  npx eas-cli init"
Write-Host ""
Write-Host "Paso 3: Genera el APK en la nube de Expo" -ForegroundColor Green
Write-Host "  npm run build:apk"
Write-Host ""
Write-Host "Cuando termine, descarga el APK desde el enlace que muestra la terminal" -ForegroundColor Yellow
Write-Host "y copialo a la tablet para instalarlo." -ForegroundColor Yellow
Write-Host ""

$runNow = Read-Host "Quieres iniciar el build ahora? (s/n)"
if ($runNow -eq "s" -or $runNow -eq "S") {
    npx eas-cli build -p android --profile preview
}
