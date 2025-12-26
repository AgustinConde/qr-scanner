param(
    [ValidateSet("local", "azure")][string]$Env = "local",
    [switch]$Force,
    [switch]$SkipFrontend,
    [switch]$SkipApi,
    [switch]$LoadProfile
)

$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$secretsBase = Join-Path $root "config/secrets/$Env"
$profilePath = Join-Path $root "config/environments/$Env.ps1"

if (-not (Test-Path $secretsBase)) {
    throw "No existe el directorio de secrets: $secretsBase"
}

function Copy-Required($src, $dest, $label) {
    if (-not (Test-Path $src)) {
        throw "Falta archivo de plantilla para ${label}: ${src}"
    }
    if ((Test-Path $dest) -and (-not $Force)) {
        Write-Host "[use-env] Ya existe $dest, usa -Force para sobrescribir." -ForegroundColor Yellow
        return
    }
    New-Item -ItemType Directory -Path (Split-Path $dest) -Force | Out-Null
    Copy-Item $src $dest -Force
    Write-Host "[use-env] Copiado $src -> $dest" -ForegroundColor Green
}

if (-not $SkipFrontend) {
    Copy-Required (Join-Path $secretsBase "frontend.env.example") (Join-Path $root "frontend/.env") "frontend"
}

if (-not $SkipApi) {
    Copy-Required (Join-Path $secretsBase "api.env.example") (Join-Path $root "api/.env") "api env"
    $functionsTemplate = if ($Env -eq "local") { "functions.local.settings.json.example" } else { "functions.appsettings.azure.example" }
    Copy-Required (Join-Path $secretsBase $functionsTemplate) (Join-Path $root "api/local.settings.json") "functions settings"
}

if ($LoadProfile) {
    if (Test-Path $profilePath) {
        . $profilePath
        Write-Host "[use-env] Perfil de entorno cargado: $profilePath" -ForegroundColor Cyan
    }
    else {
        Write-Host "[use-env] No hay perfil ps1 en config/environments/$Env.ps1 (opcional)." -ForegroundColor Yellow
    }
}

Write-Host "[use-env] Listo. Revisa y completa los archivos copiados." -ForegroundColor Cyan
