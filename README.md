# QR_scanner

Aplicativo QR Scanner multi-plataforma (PWA + Azure Functions + Postgres).

## Setup rápido (Windows)

1) Prepara secretos (elige entorno: local o azure):

- Copia cada *.example en `config/secrets/<env>/` a un archivo sin la extensión .example y completa los valores reales (p. ej. frontend.env, api.env, functions.local.settings.json).

Luego copia a las rutas de ejecución:

```
pwsh ./scripts/use-env.ps1 -Env local
```

Opciones: `-Env azure` usa `config/secrets/azure`; `-Force` sobrescribe; `-LoadProfile` carga `config/environments/<env>.ps1` si existe. Esto genera `frontend/.env`, `api/.env` y `api/local.settings.json` a partir de los archivos reales (no de las .example).

2) Instala dependencias:

```
pwsh ./scripts/setup.ps1
```

3) Desarrollo local (Functions + Vite en ventanas separadas):

```
pwsh ./scripts/run.ps1 -Env local
```

Opciones: `-ApiPort 7071 -WebPort 5173`, `-Https` para servir Vite con HTTPS.

## Scripts
- `scripts/use-env.ps1`: copia plantillas de `config/secrets/<env>/` a archivos reales (.env y local.settings.json). Flags: `-Env local|azure`, `-Force`, `-LoadProfile`.
- `scripts/setup.ps1`: instala dependencias en frontend y api, genera cliente Prisma.
- `scripts/run.ps1`: verifica prerequisitos y arranca Functions + Vite (puertos configurables, `-Https`).

## Estructura
- frontend/: React + Vite + Tailwind + PWA.
- api/: Azure Functions (Node/TS) + Prisma + Postgres.
- config/environments/: perfiles ps1 de ejemplo (local/azure) para cargar variables en sesión.
- config/secrets/: plantillas .example para .env y local.settings.json (local y azure).
- scripts/: utilidades PowerShell para onboarding y dev.

## Requisitos locales
- Node.js 18+
- Azure Functions Core Tools
- PostgreSQL accesible (para `DATABASE_URL`).

## Comandos útiles
- Frontend: `npm run dev`, `npm run build`, `npm run typecheck` (en `frontend/`).
- Backend: `npm run start`, `npm run prisma:generate`, `npm run prisma:migrate` (en `api/`).
