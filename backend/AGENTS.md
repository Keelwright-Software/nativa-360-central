# nativa-360-backend

API de Nativa 360. NestJS + TypeScript, pensado para correr contra Postgres
(Supabase) vía Prisma.

## Documentación

Antes de crear un módulo, endpoint o tabla, leé [`docs/`](docs/):

- [`docs/requirements.md`](docs/requirements.md): recursos que expone la
  API, reglas de negocio que hace cumplir y requisitos no funcionales.
- [`docs/system-design.md`](docs/system-design.md): módulos, modelo de datos,
  endpoints, formato de errores y seguridad.
- [`docs/epics.md`](docs/epics.md): las épicas de la API (EP-21 a EP-28), una por
  módulo.
- [`docs/user-stories.md`](docs/user-stories.md): la parte de la API de cada
  HU, con escenarios Gherkin. Cada escenario es un criterio de aceptación y
  necesita su test (unitario o e2e).

Cada HU de la API usa el mismo código que su HU de frontend
(`../admin/docs/user-stories.md`, `../e-com/docs/user-stories.md`,
`../landing/docs/user-stories.md`). Las reglas de negocio y los permisos
se validan acá aunque el frontend también los valide. Si cambia un endpoint,
una tabla o un escenario, actualizá el documento en el mismo PR.

## Stack

- **NestJS** (Express) + TypeScript estricto (`strict`,
  `noUncheckedIndexedAccess`, etc. en `tsconfig.json`).
- **Prisma Next** (`src/prisma/contract.prisma`, editar y correr
  `npm run contract:emit`) + extensión de Supabase
  (`@prisma/orm-extension-supabase`) para las queries a la base, más
  **`@supabase/supabase-js`** (`src/supabase/`) para todo lo que no es DB
  (Auth admin, Storage, Realtime). Ambos clientes se arman perezosamente —
  la app arranca sin credenciales reales, y solo tiran error si algo los usa
  de verdad (ver TODO).
- **Scalar** (`@scalar/nestjs-api-reference`) — documentación de la API en
  `/docs`. `@nestjs/swagger` arma el documento OpenAPI, que también se sirve
  como JSON en `/docs-json`.
- **Zod** (`zod`) — esquemas de entrada y salida (ver "Validación" abajo).
  `nestjs-zod` todavía no soporta NestJS 12, por eso se usa `zod` directo.
- **Cache** (`@nestjs/cache-manager`) — usa Redis si `REDIS_URL` está seteada,
  si no cae a memoria.
- **ESLint** (typescript-eslint strict + `eslint-plugin-security`) +
  **Prettier** + **cspell** + **Husky/lint-staged** (pre-commit) +
  `npm audit` (pre-push).
- **Jest** para unit e2e tests, **Docker** multi-stage para producción.

Además del scaffold (`GET /` y `GET /health`), ya existe el módulo
`business` (`src/business/`) con `GET /v1/business` (HU-01) y `products`
(`src/products/`) con `GET /v1/products` (HU-02). Las rutas van versionadas
en la URI (`/v1`, ver "Versioning" en `docs/system-design.md`).

**Idioma:** todo va en inglés: carpetas, archivos, clases, funciones,
variables, comentarios, nombres de los tests, rutas de la API, campos del
JSON, documentación de la API (OpenAPI), modelos de Prisma, tablas y columnas. Lo único
en español es el texto que ve el usuario final, como el `message` de los
errores (los frontends lo muestran tal cual, ver `docs/system-design.md`).
Las tablas que el SRS nombra en español se pasan a inglés cuando su HU las
crea.

**Validación:** los datos de entrada y salida se describen con esquemas de
[Zod](https://zod.dev/) (`*.schema.ts`). El tipo sale con `z.infer` y la
documentación OpenAPI con `z.toJSONSchema(..., { target: "openapi-3.0" })`.

## Base de datos

- El proyecto de Supabase de desarrollo es `nativa-360-develop`. Las
  credenciales salen de Doppler, sin archivos `.env` (ver "Variables de
  entorno" en `README.md`): `DATABASE_URL` es la del **Session pooler**
  (puerto 5432), nunca la del puerto 6543.
- Flujo para cambiar tablas: editar `src/prisma/contract.prisma` →
  `npm run contract:emit` → `npm run migration:plan -- --name <cambio>` →
  `npm run db:migrate`. Se commitean `contract.json`, `contract.d.ts` y la
  carpeta `migrations/`.
- Las tablas tienen RLS. Las rutas públicas leen con `PrismaService.forAnon()`,
  así que cada tabla pública necesita su política `policy_select` para `anon`.
- `doppler run -- npx prisma db verify` marca diferencias en los esquemas
  internos de Supabase (`storage`, `iceberg_*`): la extensión de Prisma conoce
  una versión anterior. No son de nuestras tablas y no bloquean las consultas.

## TODO — antes de construir features reales

- [x] Crear el proyecto de Supabase de desarrollo (`nativa-360-develop`).
- [ ] Crear el proyecto de producción y cargar `DATABASE_URL`,
      `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` en la
      config `prd` de Doppler, y recién ahí crear su sync con el servicio de
      producción de Render (`stg` ya sincroniza con develop).
      `SUPABASE_JWKS_URL` es opcional (se deriva de `SUPABASE_URL` si no se
      setea).
- [ ] Modelar el resto de `src/prisma/contract.prisma` (ya está `business`):
      cada HU agrega sus tablas con su migración.
- [ ] Decidir si Redis es necesario ahora o si memoria alcanza por un tiempo;
      si se provisiona, setear `REDIS_URL` en Doppler.
- [ ] Crear el repo remoto en GitHub y cargar los secrets que ya esperan los
      workflows: `RENDER_DEPLOY_HOOK_URL_PRODUCTION`,
      `RENDER_DEPLOY_HOOK_URL_DEVELOP` (Settings → Secrets), y
      `RENDER_HEALTH_URL` por ambiente (Settings → Environments).
- [ ] Extender `GET /health` (`src/health/health.controller.ts`) para
      chequear la conexión real a la base una vez esté conectada.
- [ ] Definir el esquema de auth (probablemente JWT de Supabase Auth, como en
      otros proyectos del equipo) y agregar el guard correspondiente.
- [ ] Reemplazar `AppController`/`AppService` por los módulos de dominio
      reales del proyecto.
