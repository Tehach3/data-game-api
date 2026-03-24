# DOCUMENTO MAESTRO DE ESPECIFICACIÓN TÉCNICA: API TRIVIA STATS

Este documento constituye la única fuente de verdad para el desarrollo del backend, la integración del juego y el contexto de entrenamiento para agentes de IA. Contiene la arquitectura completa, estándares de codificación, definición de persistencia, lógica de negocio detallada, manejo de resiliencia e instrucciones de agentes.

---

## 1. RESUMEN DEL STACK TÉCNICO
* **Framework:** NestJS (Node.js 20.20.1)
* **Base de Datos:** MongoDB
* **ODM:** Mongoose
* **Validación:** `class-validator` + `class-transformer`
* **Seguridad:** API-Key estática en el Header (`x-api-key`)
* **Arquitectura:** Orientada a Servicios con lógica de refinamiento (ETL) diferida al cierre del evento.

---

## 2. DIAGRAMA DE ARQUITECTURA Y FLUJO DE DATOS

```mermaid
graph TD
    subgraph Cliente_Juego
        A[Juego Trivia] -->|POST Individual| C
        A -->|POST Bulk Offline| C
    end

    subgraph NestJS_Backend
        C{AuthGuard: API-Key} --> D{SessionGuard: ¿Evento Abierto?}
        D -->|No| E[403 Forbidden]
        D -->|Si| F[Match Service: Inserción]

        G[Admin: /events/open] --> H[(EventSessions)]
        I[Admin: /events/close] --> J[Refinement Process ETL]
    end

    subgraph MongoDB_Persistence
        F --> K[(Colección: Matches)]
        J -->|Lee Crudos| K
        J -->|Escribe Refinados| L[(Colección: EventStats)]
    end
```

---

## 3. CAPA DE PERSISTENCIA (DEFINICIÓN DE COLECCIONES)

### 3.1. Colección: `EventSessions`
Administra el estado de disponibilidad del sistema y agrupa las partidas por sesión.

* **`_id`**: **ObjectId** (Generado automáticamente por MongoDB).
* **`nombreEvento`**: **String** (Requerido).
* **`estado`**: **Enum** (`['OPEN', 'CLOSED']`).
* **`fechaInicio`**: **Date** (Default: `now`).
* **`fechaFin`**: **Date | null** (Se completa al cerrar el evento).
* **`metadata`**:
    * **`totalMatches`**: **Number** (Contador opcional de partidas registradas).

---

### 3.2. Colección: `Matches` (Datos Atómicos / Crudos)

Registro histórico e inmutable de cada partida. Diseñada para inserciones masivas y sin dependencias externas.

* **`_id`**: **ObjectId** (Generado automáticamente).

* **`session`** (Subdocumento):
    * **`id`**: **ObjectId** (Referencia lógica a `EventSessions`).
    * **`nombreEvento`**: **String** (Duplicado para evitar joins).

* **`jugador`** (Subdocumento):
    * **`nombre`**: **String** (Requerido).
    * **`apellido`**: **String** (Requerido).
    * **`telefono`**: **String** (Requerido).
    * **`correo`**: **String** (Requerido, validado).
    * **`ciudad`**: **String** (Requerido).

* **`juego`** (Subdocumento):
    * **`respuestasCorrectas`**: **Number** (Rango entero de 0 a 5).
    * **`tiempoJuego`**: **Number** (Segundos transcurridos).
    * **`ganoPremio1`**: **Boolean**.
    * **`ganoPremio2`**: **Boolean**.

* **`createdAt`**: **Date** (Fecha de inserción).

#### Notas de diseño:
- Modelo **append-only** (no se actualizan documentos).
- Se utiliza **desnormalización controlada** para evitar `$lookup`.
- Cada documento es **autocontenido** y procesable en ETL sin joins.

---

### 3.3. Colección: `EventStats` (Datos Refinados para Dashboard)

Almacena el resultado del procesamiento ETL al cierre de cada evento. Optimizada para lectura y consultas rápidas.

* **`_id`**: **ObjectId** (Generado automáticamente).
* **`sessionId`**: **ObjectId** (Identificador de la sesión).
* **`nombreEvento`**: **String** (Duplicado para acceso directo).
* **`fechaEvento`**: **Date**.


* **`distribucion`**: Array de objetos:
    * **`aciertos`**: **Number**
    * **`jugadores`**: **Number**
    * **`porcentaje`**: **Number**

* **`resumenGeneral`**:
    * **`totalJugadores`**: **Number**
    * **`totalPacksEntregados`**: **Number**
    * **`totalMerchEntregado`**: **Number**
    * **`promedioPonderadoAciertos`**: **Number**
    * **`tiempoJuegoPromedio`**: **Number**
    * **`porcentajePonderadoAciertos`**: **Number** (Escala 0–100%)

* **`breakdowns`** (Opcional, extensible para filtros futuros):
    * **`porCiudad`**:
        * **`ciudad`**: **String**
        * **`jugadores`**: **Number**
        * **`promedioAciertos`**: **Number**

* **`createdAt`**: **Date** (Fecha de generación del documento).

#### Notas de diseño:
- Modelo **read-optimized** (todo precomputado).
- Evita cálculos en tiempo real desde el backend.
- Permite agregar nuevas dimensiones de análisis sin romper estructura.
- Puede regenerarse completamente desde `Matches`.

---

## 4. DEFINICIÓN DE APIS (CONTRATO DE ENDPOINTS)

| Método | Endpoint | Payload (Body) | Descripción |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/v1/events/open` | `{ "nombreEvento": string }` | Inicia sesión. Error si ya existe una `OPEN`. |
| **POST** | `/api/v1/matches` | `CreateMatchDto` | Ingesta unitaria. Requiere sesión activa. |
| **POST** | `/api/v1/matches/bulk` | `Array<CreateMatchDto>` | Ingesta masiva tras recuperación de internet. |
| **POST** | `/api/v1/events/close` | `{ "sessionId": string }` | Cierra sesión y dispara el Refinamiento. |
| **GET** | `/api/v1/dashboard/stats` | `Query Params` | Retorna los datos finales procesados. |

---

## 5. LÓGICA DE REFINAMIENTO Y ESTADÍSTICAS (ETL)

El refinamiento se ejecuta exclusivamente al cerrar la sesión mediante un **Aggregation Pipeline** en MongoDB.

### 5.1. Distribución de Respuestas Correctas
Para cada categoría de aciertos $n \in \{0, 1, 2, 3, 4, 5\}$:
$$
\text{Porcentaje}_n = \left( \frac{\text{Conteo de jugadores con } n \text{ aciertos}}{\text{Total de jugadores del evento}} \right) \times 100
$$

### 5.2. Métricas Ponderadas Globales
* **Promedio Ponderado de Respuestas Correctas ($\bar{R}$):**
$$
\bar{R} = \frac{\sum_{i=1}^{N} \text{respuestasCorrectas}_i}{N}
$$

* **Tiempo de Juego Promedio ($\bar{T}$):**
$$
\bar{T} = \frac{\sum_{i=1}^{N} \text{tiempoJuego}_i}{N}
$$

---

## 6. MANEJO DE RESILIENCIA (ESTRATEGIA OFFLINE)
1. **Detección de fallo:** El juego almacena localmente el JSON si la API no responde o hay error de red.
2. **Sincronización:** Al recuperar red, el juego dispara el endpoint `/api/v1/matches/bulk`.
3. **Procesamiento Masivo:** El servidor usa `insertMany({ ordered: false })` para asegurar que errores en registros individuales no detengan la carga del resto del lote.

---

## 7. NORMAS DE CALIDAD Y ESTÁNDARES DE CÓDIGO (NESTJS)
1. **Validación Global:** Uso de `ValidationPipe` con `whitelist: true`.
2. **DTOs Estrictos:** Uso obligatorio de `class-validator` para validar correos, teléfonos y tipos numéricos.
3. **Separación de Capas:** Los `Controllers` no deben contener lógica de base de datos; esta reside exclusivamente en los `Services`.
4. **Cálculos:** Prohibido realizar cálculos estadísticos en memoria de Node.js; usar `Mongoose Aggregate`.

---

