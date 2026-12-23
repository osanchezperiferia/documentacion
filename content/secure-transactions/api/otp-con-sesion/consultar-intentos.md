---
title: Consultar intentos
summary: Dice cuántas validaciones fallidas de OTP lleva el comercio del usuario en sesión, si está bloqueado y cuánto falta para que venza el último fallo.
---
# Consultar intentos

Dice cuántos códigos equivocados lleva el comercio del usuario en sesión y si quedó bloqueado. No dice cuántos le quedan: la respuesta no trae el límite. El comercio sale del token `idtoken`; el tipo de transacción llega como parámetro. Solo consulta: no cambia los intentos.

`GET /transaction/authorize-retries`

## Entrada

No recibe body.

### Cabeceras

[SecureTransactionController.java · 252-261](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L252-L261)

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `Application` | Texto | Sí | Aplicación que llama. Debe ser igual a uno de los valores de `validate-header.application`; si no, o si falta, responde `4100` | `MF_PASARELA_AS` |
| `idtoken` | Texto | Sí | Token del usuario, cifrado con AES. Si falta, Micronaut responde HTTP 400. Ver [Filtro de sesión](../index.md#filtro-de-sesión) | `<idtoken cifrado>` |

### Parámetros

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `process` | Texto | Sí | Parámetro de la consulta (query). Tipo de transacción cuyos intentos se consultan. Si falta, Micronaut responde HTTP 400 | `TransactionAccountAssociation` |

El código no revisa el valor de `process`. Con uno que no exista, responde como si no hubiera fallos. [AuthorizeRetriesHandler.java · 36-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeRetriesHandler.java#L36-L48), [GetAuthorizeRetriesService.java · 28-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetAuthorizeRetriesService.java#L28-L35)

**Entrada · lo que recibe**

```
GET /transaction/authorize-retries?process=TransactionAccountAssociation
Application: MF_PASARELA_AS
idtoken: <idtoken cifrado>
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Las respuestas del código son HTTP 200 con `stateCode` y, solo en el éxito, `data`. [GenericDataResponse.java · 13-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/GenericDataResponse.java#L13-L21)

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | Se consultaron los intentos, aunque no haya ninguno |
| 200 | `4100` | `Application` falta o no está permitida |
| 200 | `4109` | No se pudo leer al usuario: no está en la caché o Redis falló. O la segunda parte del `idtoken` trae `-` o `_`: ver [Inconsistencias](../../configuracion/inconsistencias.md#configuración) |
| 400 | — | Falta `idtoken` o `process` |
| 500 | — | `idtoken` no se descifra, falla DynamoDB o no se puede bajar el certificado `avc.jks` |

[AuthorizeRetriesHandler.java · 36-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeRetriesHandler.java#L36-L59), [RequiredAuthFieldExceptionHandler.java · 33-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredAuthFieldExceptionHandler.java#L33-L39), [UserCacheOTPExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/UserCacheOTPExceptionHandler.java#L33-L38)

Cuando el `stateCode` es `2000`, `data` trae:

| Campo | Tipo | Qué es |
|---|---|---|
| `retries` | Número | Intentos fallidos acumulados |
| `locked` | Booleano | Si está bloqueado |
| `timerLock` | Número | Si está bloqueado, segundos que faltan para que venza el último fallo; puede ser negativo si ya pasó. Si no, `0` |

[AuthorizeRetriesResponse.java · 22-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/authorizeretries/AuthorizeRetriesResponse.java#L22-L27), [RetriesMapper.java · 18-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/RetriesMapper.java#L18-L21), `RetryService.class` en `dale-pasarela-commons-1.1.0-6.jar`

El campo del bloqueo se declara `isLocked`, pero en el JSON se llama `locked`. Lombok genera para él el método `isLocked()`, y Jackson toma el nombre de ese método sin el `is`. No se probó con una llamada. [AuthorizeRetriesResponse.java · 25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/authorizeretries/AuthorizeRetriesResponse.java#L25)

Sin fallos registrados responde `retries` en 0, `locked` en `false` y `timerLock` en 0. [GetAuthorizeRetriesService.java · 23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetAuthorizeRetriesService.java#L23), [GetAuthorizeRetriesService.java · 28-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetAuthorizeRetriesService.java#L28-L35)

Que `timerLock` llegue a cero no quita el bloqueo: ningún código lo hace. Ver [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos).

### Ejemplos

**Salida · lo que responde** cuando hay un bloqueo. Los valores son de ejemplo:

```json
{
  "stateCode": "2000",
  "data": {
    "retries": 3,
    "locked": true,
    "timerLock": 540
  }
}
```

**Salida · lo que responde** cuando no hay fallos registrados:

```json
{
  "stateCode": "2000",
  "data": {
    "retries": 0,
    "locked": false,
    "timerLock": 0
  }
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de los intentos fallidos de un comercio
  autonumber
  participant C as Cliente
  participant S as Secure Transactions
  participant R as Redis
  participant I as Tabla de intentos
  C->>S: GET con cabeceras y process
  S->>S: Valida Application
  S->>R: Busca al usuario de idtoken
  R-->>S: Perfil con el comercio
  S->>I: Busca los intentos del comercio y process
  I-->>S: Intentos, bloqueo y vencimiento, si hay fila
  S-->>C: HTTP 200 con stateCode y data
```

**Paso a paso del diagrama**

1. El cliente envía la petición. Antes del controlador pasa por el [filtro de sesión](../index.md#filtro-de-sesión). [SecureTransactionController.java · 252-261](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L252-L261)
2. El handler compara `Application` con los valores permitidos. Si no está, responde `4100`. [AuthorizeRetriesHandler.java · 41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeRetriesHandler.java#L41), [HeaderValidator.java · 31-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L31-L37)
3. La librería de Redis descifra `idtoken` y busca al usuario. [AuthorizeRetriesHandler.java · 43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeRetriesHandler.java#L43), [UserCacheImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L27-L31) Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).
4. Recibe el perfil. Si no está o Redis falla, responde `4109`. [UserCacheAdapter.java · 29-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/UserCacheAdapter.java#L29-L36), [GetUserDataService.java · 26-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetUserDataService.java#L26-L33)
5. Pide a la librería la fila del comercio y `process`. [AuthorizeRetriesHandler.java · 46-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeRetriesHandler.java#L46-L47), [RetriesManager.java · 30-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/retries/RetriesManager.java#L30-L42) Ficha en el diccionario de datos: [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos).
6. Recibe la fila. Si no existe, usa cero intentos y sin bloqueo. [GetAuthorizeRetriesService.java · 28-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetAuthorizeRetriesService.java#L28-L35)
7. Responde `2000` con los intentos, el bloqueo y el tiempo restante. [AuthorizeRetriesHandler.java · 50-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeRetriesHandler.java#L50-L58)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar los intentos de un comercio
  A["Llega la petición"] --> B{"¿idtoken llega y no se descifra?"}
  B -->|Sí| R500["HTTP 500"]
  B -->|No| C{"¿Trae idtoken y process?"}
  C -->|No| R400["HTTP 400"]
  C -->|Sí| D{"¿Application está permitida?"}
  D -->|No| E4100["4100"]
  D -->|Sí| E{"¿El usuario está en la caché?"}
  E -->|"No, o la librería no decodifica idtoken"| E4109["4109"]
  E -->|Sí| F{"¿DynamoDB responde?"}
  F -->|No| R500
  F -->|Sí| G{"¿Hay fila de intentos?"}
  G -->|No| R0["2000 con cero intentos"]
  G -->|Sí| H{"¿Está bloqueada?"}
  H -->|Sí| R1["2000 con locked true y timerLock"]
  H -->|No| R2["2000 con locked false y timerLock 0"]
```

El dibujo no incluye la falla al bajar de S3 el certificado `avc.jks`. Este endpoint no lo usa, pero comparte controlador con los que sí. Sin ese archivo el controlador no se crea y responde HTTP 500. [HttpOtpConfiguration.java · 50-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/HttpOtpConfiguration.java#L50-L71), [SecureTransactionController.java · 53-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L53-L56)

### Lectura de la tabla de intentos

La hace `RetryService.getRetryAttempts` de la librería, con `load` sobre `dale-process_retries`. La clave es el `commerceId` del usuario y `process`. El endpoint no escribe en la tabla. Comprobado en `RetryService.class` de `dale-pasarela-commons-1.1.0-6.jar`. [RetriesManager.java · 30-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/retries/RetriesManager.java#L30-L42)

| Atributo | Qué hace con él |
|---|---|
| `attempts` | Va a `retries` |
| `blocked` | Va a `locked` |
| `expiration` | Si `blocked` es `true`, la librería le resta la hora actual en segundos y el resultado va a `timerLock` |

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET` y pasa las cabeceras y `process` al handler | [SecureTransactionController.java · 252-261](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L252-L261) |
| Handler | Valida la cabecera, busca al usuario y arma la respuesta | [AuthorizeRetriesHandler.java · 25-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeRetriesHandler.java#L25-L60) |
| Validador de cabecera | Compara `Application` con los valores permitidos | [HeaderValidator.java · 18-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L18-L38) |
| Servicio de usuario | Lee al usuario en la caché | [GetUserDataService.java · 20-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetUserDataService.java#L20-L34) |
| Servicio de intentos | Lee los intentos y pone ceros si no hay fila | [GetAuthorizeRetriesService.java · 19-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetAuthorizeRetriesService.java#L19-L36) |
| Adaptador de intentos | Llama a `RetryService` de la librería | [RetriesManager.java · 23-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/retries/RetriesManager.java#L23-L43) |
| Respuesta | `stateCode` y `data` con `retries`, `locked` y `timerLock` | [GenericDataResponse.java · 13-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/GenericDataResponse.java#L13-L21), [AuthorizeRetriesResponse.java · 22-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/authorizeretries/AuthorizeRetriesResponse.java#L22-L27) |
| Manejadores de excepciones | Convierten cada error en su `stateCode` | [RequiredAuthFieldExceptionHandler.java · 28-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredAuthFieldExceptionHandler.java#L28-L39), [UserCacheOTPExceptionHandler.java · 28-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/UserCacheOTPExceptionHandler.java#L28-L38) |
