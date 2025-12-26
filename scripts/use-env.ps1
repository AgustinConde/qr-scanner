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

function Resolve-Source($base, $preferred, $label) {
    $preferredPath = Join-Path $base $preferred
    if (Test-Path $preferredPath) {
        return $preferredPath
    }
    throw "Falta archivo de secretos para ${label}: $preferredPath (crea otro archivo sin el '.example' tomando de referencia el de ejemplo)"
}

function Copy-Required($src, $dest) {
    if ((Test-Path $dest) -and (-not $Force)) {
        Write-Host "[use-env] Ya existe $dest, usa -Force para sobrescribir." -ForegroundColor Yellow
        return
    }
    New-Item -ItemType Directory -Path (Split-Path $dest) -Force | Out-Null
    Copy-Item $src $dest -Force
    Write-Host "[use-env] Copiado $src -> $dest" -ForegroundColor Green
}

if (-not $SkipFrontend) {
    $frontendSrc = Resolve-Source $secretsBase "frontend.env" "frontend"
    Copy-Required $frontendSrc (Join-Path $root "frontend/.env")
}

if (-not $SkipApi) {
    $apiSrc = Resolve-Source $secretsBase "api.env" "api env"
    Copy-Required $apiSrc (Join-Path $root "api/.env")
    $functionsPreferred = if ($Env -eq "local") { "functions.local.settings.json" } else { "functions.appsettings.azure.json" }
    $functionsSrc = Resolve-Source $secretsBase $functionsPreferred "functions settings"
    Copy-Required $functionsSrc (Join-Path $root "api/local.settings.json")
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
