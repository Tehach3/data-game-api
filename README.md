# data-game-api

API backend para un sistema de trivia presencial. Captura estadísticas de partidas en tiempo real, soporta operación offline con sincronización masiva y genera reportes por evento mediante un pipeline de ETL propio.

---

## Tabla de contenidos

- [Requisitos previos](#requisitos-previos)
- [Stack tecnológico](#stack-tecnológico)
- [Instalación desde cero](#instalación-desde-cero)
- [Configuración](#configuración)
- [Levantar el proyecto](#levantar-el-proyecto)
- [Documentación Swagger](#documentación-swagger)
- [Endpoints disponibles](#endpoints-disponibles)
- [Seguridad](#seguridad)
- [Manejo de errores](#manejo-de-errores)
- [Mensajes al cliente](#mensajes-al-cliente)
- [Docker](#docker)
- [Scripts disponibles](#scripts-disponibles)

---

## Requisitos previos

Antes de comenzar, asegúrate de tener instalado lo siguiente:

| Herramienta | Versión requerida | Verificar con |
|---|---|---|
| **Node.js** | `20.20.1` | `node --version` |
| **npm** | `>= 10` | `npm --version` |
| **NestJS CLI** | `^11.0.0` | `nest --version` |
| **MongoDB** | `>= 6.0` (local o Atlas) | `mongod --version` |

### Instalar Node.js 20 (si no lo tienes)

Se recomienda usar [nvm](https://github.com/nvm-sh/nvm) para gestionar versiones de Node:

```bash
# Instalar nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.0/install.sh | bash

# Instalar y usar Node 20
nvm install 20
nvm use 20
```

### Instalar NestJS CLI globalmente

```bash
npm install -g @nestjs/cli
```

---

## Stack tecnológico

| Tecnología | Versión | Rol |
|---|---|---|
| **NestJS** | `^11.0.1` | Framework principal |
| **@nestjs/swagger** | `^11.x` | Documentación OpenAPI / Swagger |
| **TypeScript** | `^5.7.3` | Lenguaje |
| **MongoDB** | `>= 6.0` | Base de datos |
| **Mongoose** | `^9.3.2` | ODM |
| **@nestjs/mongoose** | `^11.0.4` | Integración Mongoose + NestJS |
| **@nestjs/config** | `^4.0.3` | Gestión de configuración |
| **js-yaml** | `^4.1.1` | Parseo de `application.yml` |
| **class-validator** | `^0.15.1` | Validación de DTOs |
| **class-transformer** | `^0.5.x` | Transformación de payloads |

---

## Instalación desde cero

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd data-game-api
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Crear el archivo de variables de entorno

```bash
cp .env.example .env
```

Edita `.env` con tus valores. Como mínimo configura `API_KEY` y los datos de MongoDB (ver sección [Configuración](#configuración)).

### 4. Verificar que MongoDB esté corriendo

**Local sin autenticación (desarrollo):**

```bash
# Iniciar mongod (Linux/Mac)
mongod --dbpath /data/db

# Con Docker
docker run -d -p 27017:27017 --name mongo mongo:6
```

**Con autenticación:**

Configura `MONGO_USER`, `MONGO_PASSWORD` y `MONGO_AUTH_SOURCE` en el `.env`.

**MongoDB Atlas (producción):**

Usa la variable `MONGO_URI` con la URI completa de conexión:

```
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/data-game
```

### 5. Levantar el proyecto

```bash
npm run start:dev
```

La API estará disponible en `http://localhost:3000/api/v1`.

---

## Configuración

La configuración del proyecto se divide en dos archivos:

### `src/application.yml`

Contiene la estructura y los valores por defecto. **No almacena secretos.** Las variables entre `${}` son resueltas desde el `.env` en tiempo de ejecución.

```yaml
app:
  name: data-game-api
  port: 3000
  globalPrefix: api/v1
  requestTimeoutMs: 30000

mongodb:
  host: localhost
  port: 27017
  database: trivia_stats
  authSource: admin

security:
  apiKey: <desde .env>

cors:
  enabled: false
  origin: "*"

messages:
  filePath: ./messages.properties
```

### `.env`

Contiene **todos** los valores configurables del sistema. Nunca se versiona (está en `.gitignore`). Usa `.env.example` como plantilla.

#### Referencia de variables

> `[requerida]` — el sistema **no arranca** o falla en la primera request si está vacía.
> `[opcional]` — tiene valor por defecto y funciona sin configurarla.

| Variable | Obligatoria | Default | Descripción |
|---|:---:|---|---|
| `NODE_ENV` | [opcional] | `development` | Entorno de ejecución (`development` / `production` / `test`) |
| `APP_NAME` | [opcional] | `data-game-api` | Nombre de la aplicación |
| `APP_PORT` | [opcional] | `3000` | Puerto en el que escucha el servidor |
| `APP_GLOBAL_PREFIX` | [opcional] | `api/v1` | Prefijo global de todos los endpoints |
| `APP_REQUEST_TIMEOUT_MS` | [opcional] | `30000` | Tiempo máximo de respuesta por request (ms) |
| `MONGO_HOST` | [requerida] | — | Host de MongoDB. Local: `localhost` · Docker: sobreescrito a `data-game-db` |
| `MONGO_PORT` | [opcional] | `27017` | Puerto de MongoDB |
| `MONGO_DATABASE` | [requerida] | — | Nombre de la base de datos |
| `MONGO_USER` | [requerida]¹ | — | Usuario de MongoDB (requerido con auth o en Docker) |
| `MONGO_PASSWORD` | [requerida]¹ | — | Contraseña de MongoDB (requerida con auth o en Docker) |
| `MONGO_AUTH_SOURCE` | [opcional] | `admin` | Base de datos donde se autentica el usuario |
| `MONGO_URI` | [opcional]² | — | URI completa de conexión. Si se define, sobreescribe `MONGO_HOST/PORT/DATABASE/USER/PASSWORD` |
| `API_KEY` | [requerida] | — | Clave que deben enviar los clientes en el header `x-api-key` |
| `CORS_ENABLED` | [opcional] | `false` | Habilita CORS (`true` / `false`) |
| `CORS_ORIGIN` | [opcional] | `*` | Origen(es) permitidos cuando CORS está activo |
| `SWAGGER_ENABLED` | [opcional] | `true` | Habilita la UI de Swagger. Usar `false` en producción |
| `SWAGGER_PATH` | [opcional] | `docs` | Ruta donde se sirve la UI (`/docs`) |
| `SWAGGER_TITLE` | [opcional] | `data-game-api` | Título del documento Swagger |
| `SWAGGER_DESCRIPTION` | [opcional] | _(descripción del proyecto)_ | Descripción general en Swagger |
| `SWAGGER_VERSION` | [opcional] | `1.0` | Versión del documento Swagger |
| `MESSAGES_FILE_PATH` | [opcional] | `./messages.properties` | Ruta al archivo de mensajes al cliente |
| `LOG_LEVEL` | [opcional] | `log` | Nivel de log (`log` / `error` / `warn` / `debug` / `verbose`) |

> ¹ `MONGO_USER` y `MONGO_PASSWORD` son opcionales en desarrollo local sin autenticación, pero **requeridos** al usar Docker o MongoDB con auth habilitada.
>
> ² Para MongoDB Atlas o cuando se requiere una URI custom, define solo `MONGO_URI` y deja los campos individuales vacíos.

> **Mínimo absoluto para levantar el proyecto:**
> ```dotenv
> MONGO_HOST=localhost   # o MONGO_URI=...
> MONGO_DATABASE=data-game
> API_KEY=cualquier-valor-no-vacio
> ```

---

## Levantar el proyecto

```bash
# Modo desarrollo (hot reload)
npm run start:dev

# Modo producción (requiere build previo)
npm run build
npm run start:prod

# Modo debug
npm run start:debug
```

---

## Documentación Swagger

La API incluye documentación interactiva generada con **Swagger UI**. Disponible en:

```
http://localhost:3000/docs
```

La ruta es configurable con `SWAGGER_PATH` en el `.env`. Para autenticarte en la UI, haz clic en el botón **Authorize** e ingresa tu `API_KEY`.

> **Producción:** establece `SWAGGER_ENABLED=false` en el `.env` para deshabilitar la documentación pública.

| Variable | Default | Descripción |
|---|---|---|
| `SWAGGER_ENABLED` | `true` | Habilita o deshabilita la UI |
| `SWAGGER_PATH` | `docs` | Ruta de la UI (`/docs`) |
| `SWAGGER_TITLE` | `data-game-api` | Título del documento |
| `SWAGGER_DESCRIPTION` | _(descripción del proyecto)_ | Descripción general |
| `SWAGGER_VERSION` | `1.0` | Versión del documento |

---

## Endpoints disponibles

Todos los endpoints tienen el prefijo `/api/v1` y requieren el header `x-api-key`.

| Método | Endpoint | Body | Descripción |
|---|---|---|---|
| `POST` | `/events/open` | `{ "nombreEvento": string }` | Abre una nueva sesión de evento |
| `POST` | `/events/close` | `{ "sessionId": string }` | Cierra la sesión y dispara el ETL |
| `POST` | `/matches` | `CreateMatchDto` | Registra una partida (requiere sesión activa) |
| `POST` | `/matches/bulk` | `Array<CreateMatchDto>` | Ingesta masiva para sincronización offline |
| `GET` | `/dashboard/stats` | Query params | Retorna estadísticas procesadas del evento |

### Ejemplo: abrir un evento

```bash
curl -X POST http://localhost:3000/api/v1/events/open \
  -H "Content-Type: application/json" \
  -H "x-api-key: tu-api-key-secreta" \
  -d '{ "nombreEvento": "Evento Bogotá 2026" }'
```

**Respuesta exitosa `200`:**

```json
{
  "mensaje": "Evento abierto correctamente",
  "nombreEvento": "Evento Bogotá 2026",
  "fechaInicio": "2026-03-23T15:30:00.000Z",
  "estado": "OPEN"
}
```

---

## Seguridad

Todos los endpoints están protegidos con **API Key estática** enviada en el header `x-api-key`.

```
x-api-key: tu-api-key-secreta
```

La clave se configura en el `.env` mediante la variable `API_KEY`. El guard valida cada request antes de llegar al controller.

---

## Manejo de errores

Todos los errores del sistema retornan el mismo formato:

```json
{
  "errorId": "550e8400-e29b-41d4-a716-446655440000",
  "statusCode": 409,
  "mensaje": "Mensaje técnico del error",
  "detalle": "Explicación detallada de la causa",
  "clientMessage": "Mensaje claro para mostrar al usuario final",
  "timestamp": "2026-03-23T15:30:00.000Z",
  "endpoint": "POST /api/v1/events/open"
}
```

| Campo | Descripción |
|---|---|
| `errorId` | UUID único por ocurrencia — útil para cruzar con logs |
| `statusCode` | Código HTTP del error |
| `mensaje` | Descripción técnica del error (para desarrolladores) |
| `detalle` | Explicación específica de la causa |
| `clientMessage` | Mensaje listo para mostrar al usuario final (editable sin recompilar) |
| `timestamp` | Fecha y hora de la request en formato ISO 8601 |
| `endpoint` | Método y ruta que recibió la solicitud |

### Códigos de error principales

| HTTP | Escenario |
|---|---|
| `401` | Header `x-api-key` ausente, vacío o incorrecto |
| `404` | Recurso no encontrado (ej. sessionId inválido) |
| `408` | Request superó el timeout configurado |
| `409` | Conflicto de estado (evento ya abierto o ya cerrado) |
| `422` | Datos del body no superaron la validación |
| `500` | Error interno del servidor |
| `503` | Sin conexión a MongoDB |

---

## Mensajes al cliente

Los mensajes del campo `clientMessage` se leen desde `messages.properties` en la raíz del proyecto. **Se pueden modificar sin recompilar ni reiniciar** — el sistema detecta cambios en el archivo cada 5 segundos y recarga los mensajes automáticamente.

```properties
# Ejemplo de personalización
error.event.already_open=Ya hay un evento activo. Finalízalo antes de crear uno nuevo.
error.auth.invalid_api_key=Credenciales inválidas. Contacta al administrador.
```

La ruta del archivo es configurable con `MESSAGES_FILE_PATH` en el `.env`.

---

## Docker

### Requisitos

| Herramienta | Versión mínima | Verificar con |
|---|---|---|
| **Docker** | `>= 24` | `docker --version` |
| **Docker Compose** | `>= 2.20` (plugin) | `docker compose version` |

### Contenedores

| Contenedor | Imagen | Descripción |
|---|---|---|
| `data-game-api` | Construida desde `Dockerfile` | Backend NestJS |
| `data-game-db` | `mongo:6` | Base de datos MongoDB |

Ambos contenedores están en la red interna `data-game-network` y se comunican por nombre de servicio. El backend resuelve MongoDB como `data-game-db` (el `MONGO_HOST` del `.env` es sobreescrito automáticamente por docker-compose).

### Volúmenes

| Volumen | Tipo | Propósito |
|---|---|---|
| `data-game-mongo-data` | Named volume | Persistencia de datos de MongoDB entre reinicios |
| `./messages.properties` | Bind mount | Permite editar mensajes al cliente en caliente sin reconstruir la imagen |

### Configuración previa

Antes de construir los contenedores, configura las credenciales en el `.env`. Las variables mínimas requeridas para Docker son:

```dotenv
# Credenciales de MongoDB — deben tener valor para que el contenedor arrange con auth
MONGO_USER=           # define el usuario root de MongoDB
MONGO_PASSWORD=       # define la contraseña del usuario root
MONGO_DATABASE=       # nombre de la base de datos a crear al inicializar
MONGO_AUTH_SOURCE=admin

# API Key del backend
API_KEY=              # clave que usarán los clientes para autenticarse
```

> `MONGO_HOST` **no necesita cambiarse** para Docker. El `docker-compose.yml` lo sobreescribe internamente a `data-game-db`.

### Construir y levantar

```bash
# 1. Construir las imágenes (solo necesario la primera vez o tras cambios en el código)
docker compose build

# 2. Levantar todos los servicios en segundo plano
docker compose up -d

# Alternativa: construir y levantar en un solo paso
docker compose up -d --build
```

### Verificar que los servicios están corriendo

```bash
docker compose ps
```

Deberías ver ambos contenedores con estado `running` y el health de `data-game-db` en `healthy`.

### Ver logs

```bash
# Todos los servicios
docker compose logs -f

# Solo el backend
docker compose logs -f data-game-api

# Solo la base de datos
docker compose logs -f data-game-db
```

### Detener los servicios

```bash
# Detiene los contenedores (conserva datos y volúmenes)
docker compose down

# Detiene y elimina también los volúmenes (borra todos los datos de MongoDB)
docker compose down -v
```

### Reconstruir solo el backend

Si haces cambios en el código sin tocar dependencias:

```bash
docker compose build data-game-api
docker compose up -d data-game-api
```

### Acceso a los servicios

| Servicio | URL / Conexión |
|---|---|
| API | `http://localhost:3000/api/v1` |
| Swagger UI | `http://localhost:3000/docs` |
| MongoDB (externo) | `mongodb://localhost:27017` |

---

## Scripts disponibles

```bash
npm run start          # Inicia la aplicación
npm run start:dev      # Modo desarrollo con hot reload
npm run start:debug    # Modo debug
npm run start:prod     # Producción (requiere build)
npm run build          # Compila TypeScript a dist/
npm run lint           # Ejecuta ESLint con corrección automática
npm run format         # Formatea el código con Prettier
npm run test           # Ejecuta tests unitarios
npm run test:watch     # Tests en modo watch
npm run test:cov       # Tests con reporte de cobertura
npm run test:e2e       # Tests end-to-end
```
