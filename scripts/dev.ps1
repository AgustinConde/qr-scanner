param(
    [string]$ApiPort = "7071",
    [string]$WebPort = "5173"
)

$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent

Write-Host "[dev] Lanzando Azure Functions en puerto $ApiPort" -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoLogo", "-NoExit", "-Command", "cd `"$(Join-Path $root 'api')`"; func start --port $ApiPort"

Write-Host "[dev] Lanzando Vite en puerto $WebPort" -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoLogo", "-NoExit", "-Command", "cd `"$(Join-Path $root 'frontend')`"; npm run dev -- --host --port $WebPort"

Write-Host "[dev] Servidores iniciados en ventanas separadas. Usa Ctrl+C en cada ventana para detener."
