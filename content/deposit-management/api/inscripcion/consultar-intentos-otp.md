---
title: Consultar intentos OTP
summary: Dice cuántos códigos OTP equivocados o reenviados lleva el comercio del idtoken por correo o por celular, si quedó bloqueado y cuánto falta.
---
# Consultar intentos OTP

Dice cuántos códigos OTP equivocados o reenviados lleva el comercio del usuario en la inscripción, por correo o por celular, y si quedó bloqueado. Sirve para mostrar al usuario cuántos intentos le quedan o cuánto tiempo falta para que venza el bloqueo. El comercio sale del token `idtoken`; el canal llega en la ruta. Cuando la petición llega al código y no falla, responde HTTP 200 y el resultado va en `stateCode`.

`GET /enrollment/natural-person-retries/{process}`

## Entrada

No recibe body.

### Cabeceras

El código no declara cabeceras para este endpoint. Lo que sí necesita es el comercio que el filtro de sesión toma de `idtoken`: sin esa cabecera, la respuesta es HTTP 500. La documentación OpenAPI la declara obligatoria. [EnrollmentController.java · 119-128](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L119-L128), [EnrollmentService.java · 465-476](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L465-L476)

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `idtoken` | Texto | Sí, aunque Micronaut no la exige | Token del usuario, cifrado con AES. El filtro de sesión toma de él el comercio (`custom:commerce`). Ver [Filtro de sesión](../index.md#filtro-de-sesión) | `<idtoken cifrado>` |

### Parámetros

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `process` | Texto | Sí | Parámetro de la ruta. Canal del código OTP: `Email` o `Mobile`, con esas mayúsculas. Otro valor da `4100` | `Email` |

[EnrollmentController.java · 123-125](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L123-L125), [EnrollmentValidate.java · 104-107](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/validate/EnrollmentValidate.java#L104-L107), [ArgumentValidator.java · 42-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L42-L46), [Constant.java · 55-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L55-L56)

**Entrada · lo que recibe**

```
GET /enrollment/natural-person-retries/Email
idtoken: <idtoken cifrado>
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Las respuestas del código son HTTP 200 con un objeto que tiene `stateCode` y, solo en el éxito, `data`. Los casos de HTTP 400 y 500 de Micronaut y del filtro de sesión están en esa página. [GenericDataResponse.java · 17-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/GenericDataResponse.java#L17-L27)

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | Hay fila de intentos para el comercio y el canal |
| 200 | `4004` | No hay fila: el comercio no tiene códigos equivocados ni reenviados en ese canal |
| 200 | `4100` | `process` no es `Email` ni `Mobile` |
| 500 | Sin `stateCode` | La petición no trae el comercio del token, porque no llegó `idtoken` o no tiene `custom:commerce`. También si falla DynamoDB |

[EnrollmentService.java · 199-226](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L199-L226), [EnrollmentHandler.java · 44-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/EnrollmentHandler.java#L44-L48), [RequiredValueExceptionHandler.java · 30-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L30-L40)

Sin comercio, `getCommerceId` devuelve un error y el servicio lo espera con `block()`. Ese error no tiene manejador propio, así que Micronaut responde HTTP 500. [EnrollmentService.java · 202-205](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L202-L205), [EnrollmentService.java · 465-476](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L465-L476)

Cuando el `stateCode` es `2000`, `data` trae:

| Campo | Tipo | Qué es |
|---|---|---|
| `retries` | Número | Códigos equivocados o reenviados (`attempts` de la fila) |
| `locked` | Booleano | Si la inscripción del comercio está bloqueada en ese canal (`blocked` de la fila) |
| `timerLock` | Número | Si está bloqueada, segundos que faltan para `expiration`; puede ser negativo si ya pasó. Si no, `0` |

[ResponseRetryValidationOTP.java · 17-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/ResponseRetryValidationOTP.java#L17-L34), [EnrollmentIntegrationHttpAdapter.java · 64-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dale/EnrollmentIntegrationHttpAdapter.java#L64-L71), `RetryService.class` en `dale-pasarela-commons-1.1.0-6.jar`

El campo del bloqueo se declara `isLocked`, pero en el JSON se llama `locked`. Lombok genera para él el método `isLocked()`, y Jackson toma el nombre de ese método sin el `is`. No se probó con una llamada. [ResponseRetryValidationOTP.java · 27-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/ResponseRetryValidationOTP.java#L27-L28)

### Ejemplos

**Salida · lo que responde** cuando la inscripción está bloqueada por correo. Los valores son de ejemplo:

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

**Salida · lo que responde** cuando el comercio no tiene intentos en el canal:

```json
{
  "stateCode": "4004"
}
```

**Salida · lo que responde** cuando `process` no es válido:

```json
{
  "stateCode": "4100"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de los intentos OTP de un comercio
  autonumber
  participant C as Cliente
  participant F as Filtro de sesión
  participant S as Deposit Management
  participant D as Tabla de intentos
  C->>F: GET con idtoken y process
  F->>S: Petición con el comercio del token
  S->>S: Valida process
  S->>S: Toma el comercio de la petición
  S->>D: Lee la fila del comercio y EnrollmentDaleOTP más process
  D-->>S: Intentos, bloqueo y vencimiento
  S-->>C: HTTP 200 con stateCode y data
```

**Paso a paso del diagrama**

1. El cliente envía el `GET` con `process` en la ruta y la cabecera `idtoken`. [EnrollmentController.java · 123-128](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L123-L128)
2. El filtro de sesión descifra `idtoken` y deja `custom:commerce` en la petición; si no puede, responde HTTP 500. Ver [Filtro de sesión](../index.md#filtro-de-sesión). `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`
3. El handler revisa que `process` sea `Email` o `Mobile`; si no, responde `4100`. [EnrollmentHandler.java · 44-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/EnrollmentHandler.java#L44-L48), [ArgumentValidator.java · 42-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L42-L46)
4. El servicio toma el comercio con `SessionBean.getCommerceId()`. Si no está, responde HTTP 500. [EnrollmentService.java · 465-476](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L465-L476)
5. Pide a la librería la fila del comercio y del proceso `EnrollmentDaleOTP` seguido de `process`. Ficha en el diccionario de datos: [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos). [EnrollmentService.java · 202-205](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L202-L205), [Constant.java · 54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L54)
6. Recibe la fila. Si no existe, responde `4004`; si DynamoDB falla, HTTP 500. [EnrollmentIntegrationHttpAdapter.java · 57-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dale/EnrollmentIntegrationHttpAdapter.java#L57-L62), [EnrollmentService.java · 220-225](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L220-L225)
7. Responde HTTP 200 con `2000` y los intentos, el bloqueo y el tiempo restante. [EnrollmentService.java · 207-219](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L207-L219)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar los intentos OTP de un comercio
  A["Llega la petición"] --> C{"¿Trae idtoken?"}
  C -->|No| E{"¿process es Email o Mobile?"}
  C -->|Sí| D{"¿El filtro descifra idtoken?"}
  D -->|No| R500F["HTTP 500 del filtro"]
  D -->|Sí| E
  E -->|No| E4100["4100"]
  E -->|Sí| F{"¿La petición trae el comercio del token?"}
  F -->|No| R500["HTTP 500"]
  F -->|Sí| G{"¿DynamoDB responde?"}
  G -->|No| R500
  G -->|Sí| H{"¿Existe la fila?"}
  H -->|No| E4004["4004"]
  H -->|Sí| I{"¿Está bloqueada?"}
  I -->|Sí| R2000B["2000 con locked true y timerLock"]
  I -->|No| R2000["2000 con locked false y timerLock 0"]
```

### Lectura de la tabla de intentos

La hace `RetryService.getRetryAttempts` de la librería `dale-pasarela-commons`, con `load` de `DynamoDBMapper` sobre `dale-process_retries`. La clave es el comercio del token y el proceso `EnrollmentDaleOTPEmail` o `EnrollmentDaleOTPMobile`. El endpoint no escribe en la tabla. Comprobado en `RetryService.class` de `dale-pasarela-commons-1.1.0-6.jar`. [EnrollmentIntegrationHttpAdapter.java · 57-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dale/EnrollmentIntegrationHttpAdapter.java#L57-L71)

| Atributo | Qué hace con él |
|---|---|
| `attempts` | Va a `retries` |
| `blocked` | Va a `locked` |
| `expiration` | Si `blocked` es `true`, la librería le resta la hora actual en segundos y el resultado va a `timerLock` |

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Filtro de sesión | Descifra `idtoken` y deja el comercio en la petición. Está en la librería de cifrado | `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar` |
| Controlador | Recibe el `GET` con `process` de la ruta y llama al handler | [EnrollmentController.java · 112-128](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L112-L128) |
| Handler | Valida `process` y llama al servicio | [EnrollmentHandler.java · 44-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/EnrollmentHandler.java#L44-L48), [EnrollmentValidate.java · 104-107](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/validate/EnrollmentValidate.java#L104-L107) |
| Validación | Revisa que `process` sea `Email` o `Mobile` | [ArgumentValidator.java · 42-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L42-L46) |
| Servicio de inscripción | Toma el comercio del token, pide la fila y arma la respuesta | [EnrollmentService.java · 199-226](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L199-L226), [EnrollmentService.java · 465-476](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L465-L476) |
| Adaptador de intentos | Lee la fila con la librería y la convierte en `AttemptValidationOTP` | [EnrollmentIntegrationHttpAdapter.java · 57-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dale/EnrollmentIntegrationHttpAdapter.java#L57-L71), [AttemptValidationOTP.java · 11-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/model/response/AttemptValidationOTP.java#L11-L39) |
| Manejador de excepciones | Convierte la `RequiredValueException` en `4100` | [RequiredValueExceptionHandler.java · 23-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L23-L41) |
| Respuesta | `stateCode` y `data` con `retries`, `locked` y `timerLock` | [GenericDataResponse.java · 17-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/GenericDataResponse.java#L17-L27), [ResponseRetryValidationOTP.java · 17-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/ResponseRetryValidationOTP.java#L17-L34) |
