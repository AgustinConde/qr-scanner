param(
    [switch]$SkipBackend
)

$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent

Write-Host "[setup] Instalando dependencias frontend..."
Push-Location (Join-Path $root "frontend")
npm install | Out-Host
Pop-Location

if (-not $SkipBackend) {
    Write-Host "[setup] Instalando dependencias backend..."
    Push-Location (Join-Path $root "api")
    npm install | Out-Host
    Write-Host "[setup] Generando cliente Prisma..."
    npm run prisma:generate | Out-Host
    Pop-Location
}

Write-Host "[setup] Listo. Asegúrate de copiar .env.example -> .env en frontend y api con tus valores reales."
