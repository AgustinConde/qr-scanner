param(
    [ValidateSet("local", "azure")][string]$Env = "local",
    [string]$ApiPort = "7071",
    [string]$WebPort = "5173",
    [switch]$Https
)

$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent

function Test-ToolPresent($name) {
    if (-not (Get-Command $name -ErrorAction SilentlyContinue)) {
        throw "No se encontró '$name' en el PATH. Instálalo o agrégalo al PATH."
    }
}

function Test-FileExists($path, $hint) {
    if (-not (Test-Path $path)) {
        throw "Falta $path. Ejecuta scripts/use-env.ps1 -Env $Env para copiar las plantillas. $hint"
    }
}

Test-ToolPresent "func"
Test-ToolPresent "npm"

Test-FileExists (Join-Path $root "frontend/.env") "Completa VITE_*"
Test-FileExists (Join-Path $root "api/.env") "Completa B2C/DATABASE_URL"
Test-FileExists (Join-Path $root "api/local.settings.json") "Completa settings de Functions"

$viteArgs = "npm run dev -- --host --port $WebPort"
if ($Https) { $viteArgs += " --https" }

Write-Host "[run] Entorno: $Env" -ForegroundColor Cyan
Write-Host "[run] Lanzando Azure Functions en puerto $ApiPort" -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoLogo", "-NoExit", "-Command", "cd `"$(Join-Path $root 'api')`"; func start --port $ApiPort"

Write-Host "[run] Lanzando Vite en puerto $WebPort" -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoLogo", "-NoExit", "-Command", "cd `"$(Join-Path $root 'frontend')`"; $viteArgs"

Write-Host "[run] Servidores iniciados en ventanas separadas. Usa Ctrl+C en cada ventana para detener." -ForegroundColor Cyan
