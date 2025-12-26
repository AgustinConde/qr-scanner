# Secrets locales

Flujo recomendado:
1) Copia cada *.example a un archivo sin la extensión .example en este directorio (estos no se versionan):
	- frontend.env.example -> frontend.env
	- api.env.example -> api.env
	- functions.local.settings.json.example -> functions.local.settings.json
2) Completa los valores reales en esos archivos.
3) Ejecuta `pwsh ./scripts/use-env.ps1 -Env local` para copiarlos a las rutas de ejecución:
	- frontend/.env
	- api/.env
	- api/local.settings.json
