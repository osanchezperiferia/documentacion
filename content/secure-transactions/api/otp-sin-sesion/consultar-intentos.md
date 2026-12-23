---
title: Consultar intentos del cliente
summary: Dice cuántas validaciones fallidas de OTP lleva un cliente sin sesión, si está bloqueado y cuánto falta para que venza el último fallo.
---
# Consultar intentos del cliente

Dice cuántos códigos equivocados lleva un cliente que no ha entrado al portal y si quedó bloqueado. Es la misma consulta de [Consultar intentos](../otp-con-sesion/consultar-intentos.md), pero el cliente se identifica por el documento que llega en el body. Solo consulta: no cambia los intentos.

`POST /transaction/retries`

## Entrada

No pide cabeceras propias. [OtpController.java · 43-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L43-L48)

### Body

El código no valida los campos. La columna Obligatorio dice qué pasa sin ellos.

| Campo | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `transactionType` | Texto | Sí | Tipo de transacción cuyos intentos se consultan. Debe ser el mismo que se usó al validar el código | `TransactionAccountAssociation` |
| `documentType` | Texto | Sí | Tipo de documento. Si falta, responde HTTP 500 | `CC` |
| `documentNumber` | Texto | Sí | Número de documento. Si falta, busca a un cliente que no existe y responde cero intentos | `1000000001` |

[RetriesBodyRequest.java · 10-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/dto/request/RetriesBodyRequest.java#L10-L14), [RetriesOtpHandler.java · 27-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/RetriesOtpHandler.java#L27-L33)

**Entrada · lo que recibe**

```json
{
  "transactionType": "TransactionAccountAssociation",
  "documentType": "CC",
  "documentNumber": "1000000001"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). La respuesta del código es HTTP 200 con `stateCode` y `data`. [GenericDataResponse.java · 13-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/GenericDataResponse.java#L13-L21)

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | Se consultaron los intentos, aunque no haya ninguno |
| 400 | — | Falta el body o no es un JSON válido |
| 500 | — | Falta `documentType` o `transactionType`, falla el SHA-256, falla DynamoDB o no se puede bajar el certificado `avc.jks` |

[RetriesOtpHandler.java · 27-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/RetriesOtpHandler.java#L27-L37), [SHA256EncryptionLibrary.java · 16-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/cipher/SHA256EncryptionLibrary.java#L16-L26)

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
  accTitle: Consulta de los intentos fallidos de un cliente sin sesión
  autonumber
  participant C as Cliente
  participant S as Secure Transactions
  participant I as Tabla de intentos
  C->>S: POST con el documento y transactionType
  S->>S: Calcula el identificador del cliente
  S->>I: Busca los intentos del cliente y transactionType
  I-->>S: Intentos, bloqueo y vencimiento, si hay fila
  S-->>C: HTTP 200 con stateCode y data
```

**Paso a paso del diagrama**

1. El cliente envía la petición. [OtpController.java · 43-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L43-L48)
2. El handler calcula el SHA-256 de una sal, el tipo de documento en minúsculas y el número. [RetriesOtpHandler.java · 29-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/RetriesOtpHandler.java#L29-L30), [SHA256EncryptionLibrary.java · 16-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/cipher/SHA256EncryptionLibrary.java#L16-L26)
3. Pide a la librería la fila de ese identificador y `transactionType`. [RetriesOtpHandler.java · 32-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/RetriesOtpHandler.java#L32-L33), [RetriesManager.java · 30-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/retries/RetriesManager.java#L30-L42) Ficha en el diccionario de datos: [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos).
4. Recibe la fila. Si no existe, usa cero intentos y sin bloqueo. [GetAuthorizeRetriesService.java · 28-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetAuthorizeRetriesService.java#L28-L35)
5. Responde `2000` con los intentos, el bloqueo y el tiempo restante. [RetriesOtpHandler.java · 36-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/RetriesOtpHandler.java#L36-L45)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar los intentos de un cliente sin sesión
  A["Llega la petición"] --> B{"¿El body es un JSON válido?"}
  B -->|No| R400["HTTP 400"]
  B -->|Sí| C{"¿Trae documentType y transactionType?"}
  C -->|No| R500["HTTP 500"]
  C -->|Sí| D["Calcula el SHA-256 de la sal y el documento"]
  D --> E{"¿DynamoDB responde?"}
  E -->|No| R500
  E -->|Sí| F{"¿Hay fila de intentos?"}
  F -->|No| R0["2000 con cero intentos"]
  F -->|Sí| G{"¿Está bloqueada?"}
  G -->|Sí| R1["2000 con locked true y timerLock"]
  G -->|No| R2["2000 con locked false y timerLock 0"]
```

El dibujo no incluye la falla al bajar de S3 el certificado `avc.jks`. Este endpoint no lo usa, pero comparte controlador con los que sí. Sin ese archivo el controlador no se crea y responde HTTP 500. [HttpOtpConfiguration.java · 50-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/HttpOtpConfiguration.java#L50-L71), [OtpController.java · 25-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L25-L27)

### Lectura de la tabla de intentos

La hace `RetryService.getRetryAttempts` de la librería, con `load` sobre `dale-process_retries`. La clave es el SHA-256 del documento y `transactionType`. El endpoint no escribe en la tabla. Comprobado en `RetryService.class` de `dale-pasarela-commons-1.1.0-6.jar`. [RetriesManager.java · 30-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/retries/RetriesManager.java#L30-L42)

| Atributo | Qué hace con él |
|---|---|
| `attempts` | Va a `retries` |
| `blocked` | Va a `locked` |
| `expiration` | Si `blocked` es `true`, la librería le resta la hora actual en segundos y el resultado va a `timerLock` |

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el body y se lo pasa al handler | [OtpController.java · 43-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L43-L48) |
| Handler | Calcula el identificador, pide los intentos y arma la respuesta | [RetriesOtpHandler.java · 18-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/RetriesOtpHandler.java#L18-L46) |
| Cifrado SHA-256 | Adaptador que usa la librería de cifrado, con la sal de `cipher.sha.salt` | [SHA256EncryptionLibrary.java · 10-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/cipher/SHA256EncryptionLibrary.java#L10-L27) |
| Servicio de intentos | Lee los intentos y pone ceros si no hay fila | [GetAuthorizeRetriesService.java · 19-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetAuthorizeRetriesService.java#L19-L36) |
| Adaptador de intentos | Llama a `RetryService` de la librería | [RetriesManager.java · 23-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/retries/RetriesManager.java#L23-L43) |
| Respuesta | `stateCode` y `data` con `retries`, `locked` y `timerLock` | [GenericDataResponse.java · 13-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/GenericDataResponse.java#L13-L21), [AuthorizeRetriesResponse.java · 22-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/authorizeretries/AuthorizeRetriesResponse.java#L22-L27) |
