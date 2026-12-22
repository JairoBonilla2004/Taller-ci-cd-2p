# Frontend - Biblioteca (React + Vite + TypeScript)

Cubre solo los servicios que expone el backend: registro con OTP, verificación/reenvío, login JWT,
perfil, usuarios (admin), y CRUD de personas y roles (admin).

El backend no habilita CORS, por eso el navegador llama a `/api/*` y Vite lo reenvía al backend
(`BACKEND_URL`, por defecto `http://localhost:3000`), tanto en `dev` como en `preview`.

## Uso local

```bash
docker compose up -d                 # PostgreSQL (5434) y Mailpit (8025) desde la raiz
cd backend && npm run start          # API en :3000
cd frontend && npm ci && npm run dev # http://localhost:5173
```

Para volverse administrador: `bash lab04-kit/promover-admin.sh <username>`.

## Calidad

| Comando | Que hace |
| --- | --- |
| `npm run lint` | ESLint (TypeScript, hooks de React) |
| `npm test` / `npm run test:cov` | Vitest + Testing Library (umbral de cobertura configurado) |
| `npm run test:e2e` | Playwright contra front + backend real + PostgreSQL + Mailpit |

Las pruebas e2e leen el codigo OTP de la API de Mailpit y promueven al admin por SQL
(variables `DB_*`, `POSTGRES_PASSWORD`, `MAILPIT_URL`). El backend limita registro a 3/min y login a
10/min por IP: si se repite la suite en menos de un minuto puede responder 429; basta esperar 60 s.

## Pipeline (`.github/workflows/ci.yml`)

`validar-frontend` (lint, tipos, unit, build; en paralelo al backend) -> `e2e-frontend`
(necesita `integrar-auth` y `validar-frontend`; levanta PostgreSQL, Mailpit y el backend compilado).
