# Secrets para Azure

Flujo para despliegue/CI:
1) Copia cada *.example a un archivo sin .example en este directorio (no versionado):
	- frontend.env.azure.example -> frontend.env.azure
	- api.env.azure.example -> api.env.azure
	- functions.appsettings.azure.example -> functions.appsettings.azure
2) Completa los valores reales.
3) Ejecuta `pwsh ./scripts/use-env.ps1 -Env azure` para copiarlos a las rutas de ejecución (frontend/.env, api/.env, api/local.settings.json).
