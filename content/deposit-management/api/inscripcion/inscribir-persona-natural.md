---
title: Inscribir persona natural
summary: Hace uno de los tres pasos de la inscripción en DALE del usuario de idtoken, cuenta los códigos OTP equivocados o reenviados y envía eventos de analítica.
---
# Inscribir persona natural

Hace uno de los tres pasos con que el usuario del portal se inscribe en DALE como persona natural. En el primero acepta los términos y DALE le envía un código al correo. En el segundo valida ese código y DALE le envía otro al celular. En el tercero valida el segundo código y la inscripción termina.

Los datos de la persona salen de la caché del usuario de `idtoken`, no de la petición. Cada código equivocado o reenviado suma un intento, y con demasiados la inscripción del comercio queda bloqueada. Cuando la petición llega al código y no falla, responde HTTP 200 y el resultado va en `stateCode`.

`POST /enrollment/natural-person`

## Entrada

### Cabeceras

Las tres cabeceras son obligatorias: si falta alguna, Micronaut responde HTTP 400 sin llegar al controlador. La documentación OpenAPI solo declara `idtoken` y `Application`. [EnrollmentController.java · 87-105](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L87-L105)

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `idtoken` | Texto | Sí | Token del usuario, cifrado con AES. Con él la librería de Redis encuentra al usuario. Ver [Filtro de sesión](../index.md#filtro-de-sesión) | `<idtoken cifrado>` |
| `Application` | Texto | Sí | Aplicación que llama. Va en mayúsculas a `audit.application` de los eventos de analítica | `MF_PASARELA` |
| `x-request-id` | Texto | Sí | Identificador de la petición. Va a `audit.requestId` de los eventos de analítica | `9f1c2b7e-1a2b-4c3d-8e9f-0a1b2c3d4e5f` |

[EnrollmentController.java · 102-104](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L102-L104), [EnrollmentAnalyticsEventAdapter.java · 55-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/EnrollmentAnalyticsEventAdapter.java#L55-L64)

### Body

El body es un objeto con `data`, que trae los campos del paso. Si falta `data`, la respuesta es HTTP 500. [GenericDataRequest.java · 15-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/request/GenericDataRequest.java#L15-L21), [EnrollmentController.java · 105-109](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L105-L109), [EnrollmentValidate.java · 47-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/validate/EnrollmentValidate.java#L47-L50)

| Campo | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `data.step` | Número | Sí | Paso del cliente: 1, 2 o 3. Si falta vale 0, que está fuera de rango y da `4100` | `1` |
| `data.idProcess` | Número | Según el paso | Identificador de la inscripción en DALE. Va en la ruta de la llamada a DALE | `123456` |
| `data.termsConditionsConfirmation` | Booleano | Según el paso | Si el usuario aceptó los términos y condiciones | `true` |
| `data.dataTreatmentConfirmation` | Booleano | Según el paso | Si el usuario aceptó el tratamiento de datos | `true` |
| `data.resendOTP` | Booleano | No | `true` para reenviar el código del paso, en los pasos 1 y 2. En el paso 3 no se lee | `false` |
| `data.codeOTP` | Texto | Según el paso | Código OTP que recibió el usuario | `123456` |
| `data.payload` | Texto | Según el paso | Dato que se reenvía a DALE con el celular, en el paso 2 | `<payload>` |
| `data.hdmData` | Texto | Según el paso | Dato que se reenvía a DALE con el celular, en el paso 2 | `<hdmData>` |

[RequestEnrollment.java · 22-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/request/enrollment/RequestEnrollment.java#L22-L47)

Qué pide `EnrollmentValidate` en cada paso. Un campo obligatorio nulo o vacío da `4100`. [EnrollmentValidate.java · 47-102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/validate/EnrollmentValidate.java#L47-L102), [ArgumentValidator.java · 23-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L23-L34)

| Paso | Con `resendOTP` en `true` | Sin `resendOTP`, o en `false` |
|---|---|---|
| 1 | `idProcess` | `termsConditionsConfirmation` y `dataTreatmentConfirmation`, los dos en `true`. Si alguno es `false`, la respuesta es `4124` |
| 2 | `payload`, `hdmData` e `idProcess` | `payload`, `hdmData`, `idProcess` y `codeOTP` |
| 3 | `idProcess` y `codeOTP`; `resendOTP` no se lee | `idProcess` y `codeOTP` |

**Entrada · lo que recibe** en el paso 1:

```json
{
  "data": {
    "step": 1,
    "termsConditionsConfirmation": true,
    "dataTreatmentConfirmation": true
  }
}
```

**Entrada · lo que recibe** en el paso 2:

```json
{
  "data": {
    "step": 2,
    "idProcess": 123456,
    "codeOTP": "123456",
    "payload": "<payload>",
    "hdmData": "<hdmData>"
  }
}
```

**Entrada · lo que recibe** en el paso 3:

```json
{
  "data": {
    "step": 3,
    "idProcess": 123456,
    "codeOTP": "654321"
  }
}
```

Para reenviar el código del correo se envía el paso 1 con `resendOTP` en `true` e `idProcess`. Para reenviar el del celular, el paso 2 con `resendOTP` en `true`, `idProcess`, `payload` y `hdmData`.

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Las respuestas del código son HTTP 200 con un objeto que tiene `stateCode` y, en algunos casos, `data`. Los casos de HTTP 400 y 500 de Micronaut y del filtro de sesión están en esa página. [GenericDataResponse.java · 17-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/GenericDataResponse.java#L17-L27)

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | El último paso de DALE del paso del cliente respondió `isSuccess` en `true` |
| 200 | `4100` | Falta un campo del body, `step` está fuera de 1 a 3, o falta una confirmación del paso 1. También si un dato que se envía a DALE llega vacío o con formato inválido |
| 200 | `4109` | No se pudo leer el usuario en Redis: `idtoken` no se descifra o Redis falla |
| 200 | `4110` | No se pudo leer el comercio, ni en Redis ni en la tabla de comercios |
| 200 | `4120` | La inscripción del comercio está bloqueada por intentos, por correo o por celular |
| 200 | `4124` | El paso 1 trae una confirmación en `false`, o DALE no completó su paso 1 |
| 200 | `4125` | DALE no completó su paso 2, la validación de identidad |
| 200 | `4126` | DALE no completó su paso 3, el envío del código al correo, en el paso 1 o en su reenvío |
| 200 | `4127` | DALE no completó su paso 4: el código del correo es incorrecto. Trae `data.timerOtp` |
| 200 | `4128` | DALE no completó su paso 5, el envío del código al celular, en el paso 2 o en su reenvío |
| 200 | `4129` | DALE no completó su paso 6: el código del celular es incorrecto. Trae `data.timerOtp` |
| 200 | `4130` | DALE no completó su paso 7, el fin de la inscripción |
| 200 | `4131` | No se pudo obtener la ciudad de DALE del municipio del comercio. Ver [Búsqueda de la ciudad](#búsqueda-de-la-ciudad) |
| 500 | Sin `stateCode` | Falta `data`, la llave del usuario no está en Redis, o DynamoDB falla. También un error HTTP de DALE, un tiempo agotado o un error al pedir el token, salvo en la búsqueda de la ciudad |
| 500 | Sin `stateCode` | La segunda parte del `idtoken` trae `-` o `_`: el filtro de sesión la lee, pero la librería de Redis no. El servicio no atrapa ese error, así que no responde `4109`. Ver [Inconsistencias](../../configuracion/inconsistencias.md) |

[EnrollmentService.java · 93-197](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L93-L197), [EnrollmentService.java · 504-581](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L504-L581), [RequiredValueExceptionHandler.java · 30-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L30-L40), [AttemptValidationExceptionHandler.java · 29-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/AttemptValidationExceptionHandler.java#L29-L37), [TermsConditionDataTreatmentAcceptedExceptionHandler.java · 48-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/TermsConditionDataTreatmentAcceptedExceptionHandler.java#L48-L77)

DALE "no completó" un paso cuando su respuesta trae `isSuccess` en `false` o sin valor. [EnrollmentService.java · 261-262](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L261-L262), [EnrollmentService.java · 174-175](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L174-L175)

Otros casos que dan HTTP 500:

- Una fecha de la caché del usuario sin `/`, o un `gender` o `phoneNumber` vacíos en la caché. [CustomerMapper.java · 58-74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/mapper/CustomerMapper.java#L58-L74), [EnrollmentService.java · 339](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L339)
- Un paso 1 con una confirmación en `false` cuando el usuario no se puede leer en Redis: falla el manejador que envía el evento. [TermsConditionDataTreatmentAcceptedExceptionHandler.java · 61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/TermsConditionDataTreatmentAcceptedExceptionHandler.java#L61)

El código también tiene `5005` para un paso de DALE fuera de 1 a 7, pero no ocurre: cada rama fija su paso. [EnrollmentService.java · 575-579](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L575-L579)

Cuando el `stateCode` es `2000`, `data` trae:

| Campo | Tipo | Qué es |
|---|---|---|
| `id` | Número | `id` de la última respuesta de DALE. No aparece si es 0 |
| `isSuccess` | Booleano | `isSuccess` de la última respuesta de DALE: `true` |
| `description` | Texto | `description` de la última respuesta de DALE. No aparece si DALE no la envía |
| `timerOtp` | Número | Tiempo de bloqueo del canal del código que se acaba de enviar. Ver [Tiempo de bloqueo](../../arquitectura/datos.md#tiempo-de-bloqueo). No aparece si es 0 |

[EnrollmentService.java · 453-463](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L453-L463), [ResponseEnrollment.java · 22-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/ResponseEnrollment.java#L22-L43)

`ResponseEnrollment` excluye los valores por defecto (`NON_DEFAULT`), así que `token` y `daleStepNumber` nunca aparecen: el servicio no los llena. [ResponseEnrollment.java · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/ResponseEnrollment.java#L22), [ResponseEnrollment.java · 35-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/ResponseEnrollment.java#L35-L42)

Qué trae `timerOtp` en el éxito de cada caso:

| Caso | `timerOtp` |
|---|---|
| Paso 1 | El del correo, con `time-lock-one` si el comercio aún no tiene intentos de correo |
| Paso 1 con reenvío, o paso 2 con reenvío | El que se usó al registrar el intento de correo |
| Paso 2 | El del celular |
| Paso 3 | No aparece |

[EnrollmentService.java · 314-319](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L314-L319), [EnrollmentService.java · 250](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L250), [EnrollmentService.java · 344](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L344), [EnrollmentService.java · 387-393](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L387-L393)

Con `4127` y `4129`, `data` solo trae `timerOtp`: el tiempo que se usó al registrar el intento. Los demás errores no traen `data`. [EnrollmentService.java · 552-569](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L552-L569)

### Ejemplos

**Salida · lo que responde** cuando el paso 1 termina bien. Los valores son de ejemplo:

```json
{
  "stateCode": "2000",
  "data": {
    "id": 123456,
    "isSuccess": true,
    "description": "<descripción de DALE>",
    "timerOtp": 120
  }
}
```

**Salida · lo que responde** cuando el código del correo es incorrecto:

```json
{
  "stateCode": "4127",
  "data": {
    "timerOtp": 300
  }
}
```

**Salida · lo que responde** cuando la inscripción del comercio está bloqueada:

```json
{
  "stateCode": "4120"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Un paso de la inscripción en DALE
  autonumber
  participant C as Cliente
  participant F as Filtro de sesión
  participant S as Deposit Management
  participant R as Redis
  participant D as DynamoDB
  participant DA as DALE
  participant Q as Cola de analítica
  C->>F: POST con idtoken, Application, x-request-id y body
  F->>S: Petición con el usuario del token
  S->>S: Valida el body según el paso
  S->>R: Lee el usuario con idtoken
  R-->>S: Datos del usuario
  S->>R: Lee el comercio del usuario
  R-->>S: Municipio del comercio
  S->>D: Lee los intentos de correo y de celular
  S->>D: Lee la ciudad guardada
  S->>DA: GET /cities, si la ciudad guardada no es la del municipio
  DA-->>S: Lista de ciudades
  S->>DA: Pasos de DALE del paso del cliente
  DA-->>S: isSuccess, id y description
  S->>D: Suma un intento si el código falló o se reenvió
  S-)Q: Evento de analítica, según el paso y el resultado
  S-->>C: HTTP 200 con stateCode y data
```

**Paso a paso del diagrama**

1. El cliente envía el `POST` con las tres cabeceras y el body. Si falta una cabecera o el body, Micronaut responde HTTP 400. [EnrollmentController.java · 100-110](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L100-L110)
2. El filtro de sesión descifra `idtoken`; si no puede, responde HTTP 500. Ver [Filtro de sesión](../index.md#filtro-de-sesión). `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`
3. El handler valida los campos del paso. Un campo que falta da `4100`; una confirmación en `false`, `4124` y un evento de falla. [EnrollmentHandler.java · 34-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/EnrollmentHandler.java#L34-L42), [EnrollmentValidate.java · 47-102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/validate/EnrollmentValidate.java#L47-L102)
4. El servicio pide el usuario a la librería de Redis con `idtoken`. Ver [Lectura del usuario y del comercio](#lectura-del-usuario-y-del-comercio). [EnrollmentService.java · 93-95](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L93-L95)
5. Recibe el usuario. Si la librería falla, responde `4109`; si la llave no existe, HTTP 500. [EnrollmentService.java · 96-102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L96-L102)
6. Pide el comercio del usuario. [EnrollmentService.java · 104-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L104-L106)
7. Recibe el comercio, de Redis o de la tabla de comercios. Si falla, responde `4110`. [EnrollmentService.java · 108-114](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L108-L114)
8. Lee las filas de intentos de correo y de celular del comercio. Si alguna está bloqueada, responde `4120`. Ver [Revisión del bloqueo](#revisión-del-bloqueo). [EnrollmentService.java · 116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L116), [EnrollmentService.java · 478-502](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L478-L502)
9. Lee la ciudad guardada en la tabla de datos volátiles. Ver [Búsqueda de la ciudad](#búsqueda-de-la-ciudad). [EnrollmentService.java · 122-129](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L122-L129)
10. Si no hay ciudad guardada, o es de otro municipio, pide la lista a DALE. [EnrollmentService.java · 130-139](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L130-L139)
11. Busca en la lista la ciudad del municipio. Si algo falla, responde `4131` y envía un evento de falla. [EnrollmentService.java · 142-156](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L142-L156)
12. Hace los pasos de DALE que tocan al paso del cliente. Ver [Llamadas a DALE](#llamadas-a-dale). [EnrollmentService.java · 158-167](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L158-L167)
13. Cada respuesta de DALE dice si el paso salió bien. El servicio sigue con el siguiente paso de DALE solo si salió bien. [EnrollmentService.java · 259-321](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L259-L321)
14. Si un código falla o se reenvía, suma un intento al canal. Ver [Registro de intentos](#registro-de-intentos). [EnrollmentService.java · 234-241](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L234-L241), [EnrollmentService.java · 361-369](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L361-L369)
15. Envía un evento de analítica de éxito o de falla, sin esperar a la cola. Ver [Publicación de los eventos de analítica](#publicación-de-los-eventos-de-analítica). [EnrollmentService.java · 170-196](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L170-L196)
16. Responde HTTP 200 con `2000` y `data`, o con el código de error del paso de DALE que falló. [EnrollmentService.java · 182-195](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L182-L195)

### Flujo

Las decisiones comunes a los tres pasos:

```mermaid
flowchart TD
  accTitle: Decisiones comunes de un paso de la inscripción
  A["Llega la petición"] --> B{"¿Trae las tres cabeceras y un body JSON?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿El filtro descifra idtoken?"}
  C -->|No| R500F["HTTP 500 del filtro"]
  C -->|Sí| D{"¿El body trae data?"}
  D -->|No| R500["HTTP 500"]
  D -->|Sí| E{"¿step está entre 1 y 3 y trae los campos del paso?"}
  E -->|No| E4100["4100"]
  E -->|Sí| F{"¿Es el paso 1 sin reenvío?"}
  F -->|Sí| G{"¿Las dos confirmaciones son true?"}
  G -->|No| E4124["4124 y evento de falla"]
  G -->|Sí| H
  F -->|No| H{"¿Lee el usuario en Redis?"}
  H -->|Falla la librería| E4109["4109"]
  H -->|No existe la llave, o la librería no puede decodificar idtoken| R500
  H -->|Sí| I{"¿Lee el comercio?"}
  I -->|No| E4110["4110"]
  I -->|Sí| J{"¿Alguna fila de intentos está bloqueada?"}
  J -->|Sí| E4120["4120"]
  J -->|No| K{"¿Obtiene la ciudad de DALE?"}
  K -->|No| E4131["4131 y evento de falla"]
  K -->|Sí| L{"¿Qué paso es?"}
  L -->|1| P1["Paso 1"]
  L -->|2| P2["Paso 2"]
  L -->|3| P3["Paso 3"]
```

En el paso 1:

```mermaid
flowchart TD
  accTitle: Decisiones del paso 1 de la inscripción
  A{"¿resendOTP es true?"} -->|Sí| B["Suma un intento de correo"]
  B --> C["DALE paso 3 con idProcess"]
  A -->|No| D["DALE paso 1"]
  D --> E{"¿isSuccess es true?"}
  E -->|No| E4124["4124 y evento de falla"]
  E -->|Sí| F["Evento de éxito y DALE paso 2 con el id recibido"]
  F --> G{"¿isSuccess es true?"}
  G -->|No| E4125["4125 y evento de falla"]
  G -->|Sí| H["Evento de éxito y DALE paso 3 con el id recibido"]
  H --> I{"¿isSuccess es true?"}
  C --> I
  I -->|No| E4126["4126 y evento de falla"]
  I -->|Sí| R2000["2000, timerOtp y evento de código enviado"]
```

En el paso 2:

```mermaid
flowchart TD
  accTitle: Decisiones del paso 2 de la inscripción
  A{"¿resendOTP es true?"} -->|Sí| B["Suma un intento de correo"]
  B --> C["DALE paso 5 con el correo como identificador"]
  A -->|No| D["DALE paso 4 con idProcess, correo y código"]
  D --> E{"¿isSuccess es true?"}
  E -->|No| F["Suma un intento de correo"]
  F --> E4127["4127 con timerOtp"]
  E -->|Sí| G["DALE paso 5 con el id recibido"]
  G --> H{"¿isSuccess es true?"}
  C --> H
  H -->|No| E4128["4128"]
  H -->|Sí| R2000["2000 con timerOtp"]
```

En el paso 3:

```mermaid
flowchart TD
  accTitle: Decisiones del paso 3 de la inscripción
  A["DALE paso 6 con idProcess, celular y código"] --> B{"¿isSuccess es true?"}
  B -->|No| C["Suma un intento de celular"]
  C --> E4129["4129 con timerOtp"]
  B -->|Sí| D["DALE paso 7 con el id recibido"]
  D --> E{"¿isSuccess es true?"}
  E -->|No| E4130["4130"]
  E -->|Sí| R2000["2000"]
```

En cualquier llamada a DALE, un error HTTP, un tiempo agotado o un error al pedir el token terminan en HTTP 500. Lo mismo un dato vacío de la caché que el servicio no valida antes de usarlo. [DaleLowLevelClient.java · 47-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L47-L69), [TokenUtil.java · 28-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L28-L38)

### Lectura del usuario y del comercio

`UserCacheImpl` pide el usuario a `UserDataService` de la librería de Redis, con `idtoken`. La librería descifra el token y lee la llave `<cognito:username>-<custom:commerce>`. Ver [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario). [UserCacheImpl.java · 31-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L31-L42)

`CommerceProfileImpl` pide el comercio a `CommerceDataService` con el `commerceId` del usuario. La librería lo busca en Redis y, si no está, en la tabla `dale-portal_businesses`, y lo guarda en Redis. Ver [Caché de comercios](../../arquitectura/datos.md#caché-de-comercios). [CommerceProfileImpl.java · 31-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L31-L44)

Qué datos usa de cada uno, y para qué, está en el [Diccionario de datos](../../arquitectura/datos.md#diccionario-de-datos).

### Revisión del bloqueo

Antes de cualquier llamada a DALE, el servicio lee con `RetryService.getRetryAttempts` las filas `EnrollmentDaleOTPEmail` y `EnrollmentDaleOTPMobile` del comercio. Si alguna tiene `blocked` en `true`, lanza `AttemptValidationException` y la respuesta es `4120`. [EnrollmentService.java · 478-502](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L478-L502), [EnrollmentIntegrationHttpAdapter.java · 57-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dale/EnrollmentIntegrationHttpAdapter.java#L57-L71)

La revisión vale para los tres pasos: un bloqueo por celular impide también reenviar el código del correo.

### Búsqueda de la ciudad

DALE necesita el id de su ciudad en el paso 1, y el comercio solo tiene el código del municipio. El servicio busca esa ciudad antes de despachar el paso, en los tres pasos, aunque solo el paso 1 la usa. [EnrollmentService.java · 118-156](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L118-L156), [CustomerMapper.java · 22-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/mapper/CustomerMapper.java#L22-L31)

1. Lee la fila `CITIES_DALE_LIST` de la tabla de datos volátiles. Ver [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles). [CommonUtil.java · 55-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L55-L58)
2. Si hay fila y su `code` es el municipio del comercio, usa su `id`. [EnrollmentService.java · 126-129](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L126-L129)
3. Si hay fila de otro municipio, pide la lista a DALE y busca la ciudad, sin guardarla. [EnrollmentService.java · 130-134](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L130-L134)
4. Si no hay fila, pide la lista a DALE, busca la ciudad y la guarda por `dale.timer-data-volatile.cities-timer` segundos. [EnrollmentService.java · 135-140](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L135-L140), [CommonUtil.java · 50-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L50-L53)

Cualquier error en estos pasos da `4131` y un evento de falla con `enrollmentId` 0. Por ejemplo, un error de DynamoDB o de DALE, el token, un JSON que no se puede leer o un municipio que no está en la lista. [EnrollmentService.java · 142-156](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L142-L156), [LocationService.java · 33-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/LocationService.java#L33-L43)

La petición a DALE es un `GET` a la URL de `dale.config.url` más `/cities`, sin body. Usa el cliente HTTP de DALE, con su certificado y su tiempo de espera. Ver [Clientes HTTP](../../configuracion/propiedades.md#clientes-http). [DaleLowLevelClient.java · 99-108](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L99-L108)

| Cabecera | Origen |
|---|---|
| `Content-Type` | Fijo: `application/json` |
| `User-Agent` | Caché del usuario: `userAgent`. El filtro del cliente agrega además `Micronaut HTTP Client Dale` |
| `Authorization` | Generado: `Bearer ` y el token de [Llamada al servicio de token de DALE](#llamada-al-servicio-de-token-de-dale) |

[DaleLowLevelClient.java · 101-104](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L101-L104), [DaleClientFilter.java · 25-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/filter/DaleClientFilter.java#L25-L30)

Lo que lee de la respuesta: una lista JSON de ciudades. La convierte con un `ObjectMapper` nuevo, sin la configuración de Micronaut, así que un campo distinto de estos cuatro hace fallar la lectura. [LocationService.java · 49-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/LocationService.java#L49-L54), [ResponseCityModel.java · 20-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/model/response/ResponseCityModel.java#L20-L26)

| Campo | Qué hace con él |
|---|---|
| `id` | Va a `CityId` del paso 1 de DALE |
| `code` | Se compara con `municipalityCode` del comercio |
| `name` | Se guarda con la ciudad; no se usa |
| `departmentId` | Se guarda con la ciudad; no se usa |

Ejemplo de la respuesta de DALE, con valores de prueba:

```json
[
  {
    "id": 1001,
    "code": "11001",
    "name": "<ciudad>",
    "departmentId": "11"
  }
]
```

### Llamadas a DALE

El paso 1 de DALE es un `POST` a la URL de `dale.config.url` más `/initiate-enrollment`. Los pasos 2 a 7 son un `POST` a la misma URL más `/enrollment-wizard/` y un identificador. Usan el cliente HTTP de DALE. [DaleLowLevelClient.java · 47-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L47-L69), [EnrollmentNaturalPersonIntegrationImpl.java · 29-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/EnrollmentNaturalPersonIntegrationImpl.java#L29-L43)

| Paso de DALE | Ruta | Identificador |
|---|---|---|
| 1 | `/initiate-enrollment` | No tiene |
| 2 | `/enrollment-wizard/{id}` | `id` de la respuesta del paso 1 |
| 3 | `/enrollment-wizard/{id}` | `id` de la respuesta del paso 2. En el reenvío, `idProcess` del body |
| 4 | `/enrollment-wizard/{id}` | `idProcess` del body |
| 5 | `/enrollment-wizard/{id}` | `id` de la respuesta del paso 4. En el reenvío, el `email` de la caché del usuario |
| 6 | `/enrollment-wizard/{id}` | `idProcess` del body |
| 7 | `/enrollment-wizard/{id}` | `id` de la respuesta del paso 6 |

[EnrollmentService.java · 246-249](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L246-L249), [EnrollmentService.java · 284-287](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L284-L287), [EnrollmentService.java · 310-313](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L310-L313), [EnrollmentService.java · 342-343](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L342-L343), [EnrollmentService.java · 353-357](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L353-L357), [EnrollmentService.java · 383-386](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L383-L386), [EnrollmentService.java · 413-417](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L413-L417), [EnrollmentService.java · 437-440](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L437-L440)

Lo que recibe DALE:

| Cabecera | Origen |
|---|---|
| `Content-Type` | Fijo: `application/json` |
| `User-Agent` | Caché del usuario: `userAgent`. El filtro del cliente agrega además `Micronaut HTTP Client Dale` |
| `Authorization` | Generado: `Bearer ` y el token de [Llamada al servicio de token de DALE](#llamada-al-servicio-de-token-de-dale) |

[DaleLowLevelClient.java · 49-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L49-L52), [DaleLowLevelClient.java · 62-65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L62-L65), [DaleClientFilter.java · 25-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/filter/DaleClientFilter.java#L25-L30)

El body tiene `Step`, el paso de DALE, y `CustomerDTO`, con los datos del paso. El paso 5 lleva además `Payload` y `HdmData`, y el paso 7 solo lleva `Step`. Los campos sin valor no se envían. [EnrollmentModel.java · 18-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/data/request/EnrollmentModel.java#L18-L47), [Customer.java · 24-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/data/Customer.java#L24-L63)

| Paso de DALE | Campos de `CustomerDTO` | Origen |
|---|---|---|
| 1 | `FirstName`, `LastName`, `IpAddress` | Caché del usuario: `firstName`, `lastName` e `ipAddress` |
| 1 | `CityId` | `id` de la ciudad de DALE. No puede ser 0 ni negativo |
| 1 | `TermsAndConditionsAccepted`, `DataManagementAccepted` | Body: `termsConditionsConfirmation` y `dataTreatmentConfirmation` |
| 2 | `CardNumber` | Caché del usuario: el número de `document`, sin las letras del tipo |
| 2 | `ExpeditionDate`, `BirthDate` | Caché del usuario: `dateExpeditionIdentity` y `dateBirth`, de `dd/mm/aaaa` a `aaaa-mm-ddT00:00:00.000Z` |
| 2 | `Gender` | Caché del usuario: `gender`. `0` si es `M`; `1` en cualquier otro caso |
| 3 | `Email` | Caché del usuario: `email` |
| 4 | `Email`, `OTPCode` | Caché del usuario: `email`. Body: `codeOTP` |
| 5 | `PhoneNumber` | Caché del usuario: `phoneNumber` sin sus tres primeros caracteres. `Payload` y `HdmData` salen del body |
| 6 | `PhoneNumber`, `OTPCode` | Caché del usuario: `phoneNumber` sin sus tres primeros caracteres. Body: `codeOTP` |

[CustomerMapper.java · 22-74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/mapper/CustomerMapper.java#L22-L74), [CommonUtil.java · 33-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L33-L48), [EnrollmentService.java · 253-255](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L253-L255), [EnrollmentService.java · 273-282](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L273-L282), [EnrollmentService.java · 336-341](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L336-L341), [EnrollmentService.java · 406-410](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L406-L410), [EnrollmentService.java · 434-435](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L434-L435)

Los constructores de `Customer` exigen cada campo de su paso. Un campo nulo o vacío, una ciudad en 0 o una fecha que no queda en formato ISO dan `4100`. [Customer.java · 90-167](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/data/Customer.java#L90-L167), [ArgumentValidator.java · 54-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L54-L60)

**Estructura · lo que envía al servicio externo** en el paso 1 de DALE. Los valores son de prueba:

```json
{
  "Step": 1,
  "CustomerDTO": {
    "FirstName": "Ana",
    "LastName": "Pérez",
    "IpAddress": "10.0.0.1",
    "CityId": 1001,
    "TermsAndConditionsAccepted": true,
    "DataManagementAccepted": true
  }
}
```

**Estructura · lo que envía al servicio externo** en el paso 2 de DALE:

```json
{
  "Step": 2,
  "CustomerDTO": {
    "CardNumber": "1000000001",
    "ExpeditionDate": "2010-03-15T00:00:00.000Z",
    "BirthDate": "1992-07-20T00:00:00.000Z",
    "Gender": 0
  }
}
```

**Estructura · lo que envía al servicio externo** en el paso 5 de DALE:

```json
{
  "Step": 5,
  "CustomerDTO": {
    "PhoneNumber": "3001234567"
  },
  "Payload": "<payload>",
  "HdmData": "<hdmData>"
}
```

Lo que lee de la respuesta:

| Campo | Qué hace con él |
|---|---|
| `isSuccess` | Si es `true`, el paso salió bien; si es `false` o no viene, el paso falló |
| `id` | Identificador del siguiente paso de DALE y `data.id` de la respuesta |
| `description` | Va a `data.description` de la respuesta |

[EnrollmentDTO.java · 20-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/data/response/EnrollmentDTO.java#L20-L28), [EnrollmentNaturalPersonMapper.java · 18-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/EnrollmentNaturalPersonMapper.java#L18-L27), [EnrollmentService.java · 453-463](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L453-L463)

`EnrollmentDTO` declara también `otac`, `otp` y `userId`. El servicio los copia al modelo del dominio, pero no los usa. [EnrollmentDTO.java · 25-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/data/response/EnrollmentDTO.java#L25-L27)

Ejemplo de lo que lee de la respuesta de DALE, con valores de prueba:

```json
{
  "id": 123456,
  "isSuccess": true,
  "description": "<descripción de DALE>"
}
```

Un error HTTP de DALE o un tiempo agotado no se convierten: suben como excepción y el endpoint responde HTTP 500. `HttpClientTimeoutLog` solo escribe en el log la fase del tiempo agotado y los tiempos del cliente. [DaleLowLevelClient.java · 53-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L53-L55), [HttpClientTimeoutLog.java · 33-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/dale/HttpClientTimeoutLog.java#L33-L50)

### Llamada al servicio de token de DALE

`TokenUtil.getToken` pide el token a `Util.daleTokenResponse` de `dale-pasarela-commons`, con la ruta de `dale.path-parameter-store`. Comprobado en `Util.class` y `DaleTokenService.class` de `dale-pasarela-commons-1.1.0-6.jar`. [TokenUtil.java · 25-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L25-L38)

1. La librería busca en la tabla de datos volátiles la fila `DALETK_` más los últimos diez caracteres del parámetro `/<ruta>/lib/dale/client-id`. Si está vigente, usa ese token.
2. Si no, hace un `POST` a la URL del parámetro `/<ruta>/lib/dale/auth-url`, con un certificado de cliente que baja de S3.
3. Guarda el token en la misma fila, por los segundos de `expires_in`.

Lo que recibe el servicio de token:

| Cabecera | Origen |
|---|---|
| `Content-Type` | Fijo: `application/x-www-form-urlencoded` |
| `Accept` | Fijo: `application/json` |

El body va como formulario:

| Campo | Origen |
|---|---|
| `client_id` | Parámetro `/<ruta>/lib/dale/client-id` |
| `client_secret` | Parámetro `/<ruta>/lib/dale/client-secret` |
| `grant_type` | Parámetro `/<ruta>/lib/dale/grant-type` |

**Estructura · lo que envía al servicio externo**

```text
client_id=<client-id>&client_secret=<client-secret>&grant_type=<grant-type>
```

Lo que lee de la respuesta:

| Campo | Qué hace con él |
|---|---|
| `access_token` | Va en la cabecera `Authorization` de DALE |
| `expires_in` | Segundos que dura guardado el token |

La clase `Token` lee además `token_type`, `scope` y `consentedOn`, que el servicio no usa. Un error de la librería termina en `TokenException`, que da HTTP 500 en los pasos de DALE y `4131` en la búsqueda de la ciudad. [TokenUtil.java · 31-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L31-L36)

### Registro de intentos

El servicio llama a `RetryService.saveRetryAttempts` en cuatro casos. Le pasa el comercio de la caché del usuario, el proceso, el límite y el tiempo de bloqueo que eligió con los intentos que ya había. Cómo cuenta y cuándo bloquea está en [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos). [EnrollmentService.java · 597-613](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L597-L613)

| Caso | Proceso | Límite | Momento |
|---|---|---|---|
| Paso 1 con reenvío | `EnrollmentDaleOTPEmail` | `dale.attempt-OTP.email-retries` | Antes de llamar a DALE |
| Paso 2 con reenvío | `EnrollmentDaleOTPEmail`, aunque el código reenviado es el del celular | `dale.attempt-OTP.email-retries` | Antes de llamar a DALE |
| Paso 2, código de correo rechazado | `EnrollmentDaleOTPEmail` | `dale.attempt-OTP.email-retries` | Después del paso 4 de DALE |
| Paso 3, código de celular rechazado | `EnrollmentDaleOTPMobile` | `dale.attempt-OTP.mobile-retries` | Después del paso 6 de DALE |

[EnrollmentService.java · 234-241](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L234-L241), [EnrollmentService.java · 328-335](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L328-L335), [EnrollmentService.java · 361-370](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L361-L370), [EnrollmentService.java · 421-430](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L421-L430), [ParameterStoreValues.java · 23-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/aws/ps/ParameterStoreValues.java#L23-L33)

En los reenvíos, el intento se registra aunque DALE falle después.

### Publicación de los eventos de analítica

El servicio envía a la cola de analítica un evento cuando un paso de DALE de la primera parte sale bien o falla. Lo hace con `@Async`: la respuesta no espera a la cola y un error solo queda en el log. Ver [Colas](../../arquitectura/integraciones.md#colas). [AnalyticsService.java · 47-132](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L47-L132)

| Cuándo | Evento | `result` | `statusCode` | `error` |
|---|---|---|---|---|
| DALE completa su paso 1 | `ENROLLMENT_SUITABILITY_VALIDATION` | `true` | `2000` | No va |
| DALE completa su paso 2 | `ENROLLMENT_SUITABILITY_VALIDATION` | `true` | `2000` | No va |
| DALE completa su paso 3, en el paso 1 o en su reenvío | `ENROLLMENT_OTP_GENERATION` | `true` | `2000` | No va |
| DALE no completa su paso 1 | `ENROLLMENT_SUITABILITY_VALIDATION` | `false` | `4124` | `Error starting enrollment process` |
| DALE no completa su paso 2 | `ENROLLMENT_SUITABILITY_VALIDATION` | `false` | `4124` | `Identity validation error in enrollment process` |
| DALE no completa su paso 3 | `ENROLLMENT_SUITABILITY_VALIDATION` | `false` | `4126` | `Error in OTP code generation in enrollment process` |
| Falla la búsqueda de la ciudad | `ENROLLMENT_SUITABILITY_VALIDATION` | `false` | `4131` | `Error trying get cities` |
| El paso 1 trae una confirmación en `false` | `ENROLLMENT_SUITABILITY_VALIDATION` | `false` | `4100` | `The terms and conditions and privacy policy must be accepted` |

[EnrollmentService.java · 266-272](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L266-L272), [EnrollmentService.java · 298-304](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L298-L304), [EnrollmentService.java · 583-595](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L583-L595), [EnrollmentService.java · 512-551](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L512-L551), [EnrollmentService.java · 144-151](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L144-L151), [TermsConditionDataTreatmentAcceptedExceptionHandler.java · 63-70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/TermsConditionDataTreatmentAcceptedExceptionHandler.java#L63-L70), [ErrorMessageConstant.java · 26-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/ErrorMessageConstant.java#L26-L32), [EnrollmentValidate.java · 37-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/validate/EnrollmentValidate.java#L37-L38)

Los pasos 4 a 7 de DALE no envían eventos. [EnrollmentService.java · 552-574](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L552-L574)

`ENROLLMENT_SUITABILITY_VALIDATION` tiene el código `140001` y `ENROLLMENT_OTP_GENERATION`, el `140002`; los dos van en la versión `1.0.0`. [AnalyticConstant.java · 13-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/AnalyticConstant.java#L13-L23), [AnalyticsService.java · 199-215](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L199-L215)

El mensaje lo arma `EnrollmentAnalyticsEventAdapter` y lo envía `AnalyticMessageService` de la librería de analítica. [EnrollmentAnalyticsEventAdapter.java · 39-102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/EnrollmentAnalyticsEventAdapter.java#L39-L102)

| Campo | Origen |
|---|---|
| `version`, `eventCode`, `eventMnemonic`, `eventName` | Fijos, según el evento |
| `timestamp` | Hora del envío, `yyyy-MM-dd'T'HH:mm:ss.SSSZZ` en la zona `GMT-5` |
| `result` | `true` en el éxito; `false` en la falla |
| `details` | Lista de `key` y `value`: `statusCode`, `enrollmentId`, los del evento y `error` si lo hay |
| `audit.application` | Cabecera `Application`, en mayúsculas |
| `audit.sessionId` | Caché del usuario: `sessionId` |
| `audit.clientIdType` | Caché del usuario: las letras de `document`, en mayúsculas |
| `audit.clientId` | Caché del usuario: el número de `document` |
| `audit.channel` | Fijo: `PASARELA` |
| `audit.requestId` | Cabecera `x-request-id` |
| `audit.ipAddress` | Caché del usuario: `ipAddress` |
| `source.userAgent` | Caché del usuario: `userAgent` |

[AnalyticsService.java · 55-82](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L55-L82), [AnalyticsService.java · 134-197](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L134-L197), [AnalyticConstant.java · 24-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/AnalyticConstant.java#L24-L36), `AnalyticMessageData.class` en `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar`

`enrollmentId` es el `id` de la respuesta de DALE, o 0 cuando aún no hay inscripción. Los detalles propios de `ENROLLMENT_SUITABILITY_VALIDATION` son `dateExpeditionIdentity`, `dateBirth` y `gender` de la caché del usuario. Los de `ENROLLMENT_OTP_GENERATION` son `targetGeneration`, fijo en `email`, y `email`. [AnalyticsService.java · 158-197](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L158-L197)

La librería deja vacíos `audit.transactionId`, `audit.advisorId` y `source.rsa`, y los campos vacíos no se envían. Como la clase del mensaje no es `Serializable`, Micronaut JMS lo envía como texto JSON. Comprobado en `AnalyticMessageService.class` y `AnalyticMessageData.class`, y en `DefaultSerializerDeserializer` de micronaut-jms-core.

**Estructura · lo que envía al servicio externo** cuando DALE completa su paso 1. Los valores son de prueba:

```json
{
  "version": "1.0.0",
  "eventCode": 140001,
  "eventMnemonic": "ENROLLMENT_SUITABILITY_VALIDATION",
  "eventName": "Suitability validation of a natural person client during deposit enrollment Dale",
  "timestamp": "2026-12-18T10:15:30.123-0500",
  "result": true,
  "details": [
    {
      "key": "statusCode",
      "value": "2000"
    },
    {
      "key": "enrollmentId",
      "value": 123456
    },
    {
      "key": "dateExpeditionIdentity",
      "value": "15/03/2010"
    },
    {
      "key": "dateBirth",
      "value": "20/07/1992"
    },
    {
      "key": "gender",
      "value": "F"
    }
  ],
  "audit": {
    "application": "MF_PASARELA",
    "sessionId": "<sessionId>",
    "clientIdType": "CC",
    "clientId": "1000000001",
    "channel": "PASARELA",
    "requestId": "9f1c2b7e-1a2b-4c3d-8e9f-0a1b2c3d4e5f",
    "ipAddress": "10.0.0.1"
  },
  "source": {
    "userAgent": "Mozilla/5.0"
  }
}
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Filtro de sesión | Descifra `idtoken` antes del controlador. Está en la librería de cifrado | `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar` |
| Controlador | Recibe el `POST`, escribe el body en el log y llama al handler | [EnrollmentController.java · 100-110](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L100-L110) |
| Handler | Valida el body y llama al servicio | [EnrollmentHandler.java · 34-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/EnrollmentHandler.java#L34-L42) |
| Validación del body | Revisa los campos de cada paso y las confirmaciones | [EnrollmentValidate.java · 21-108](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/validate/EnrollmentValidate.java#L21-L108), [ArgumentValidator.java · 19-68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L19-L68) |
| Servicio de inscripción | Lee el usuario y el comercio, revisa el bloqueo, busca la ciudad, hace los pasos de DALE, registra intentos y arma la respuesta | [EnrollmentService.java · 84-197](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L84-L197), [EnrollmentService.java · 228-613](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L228-L613) |
| Servicio de ciudades | Pide la lista de ciudades a DALE y busca la del municipio | [LocationService.java · 23-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/LocationService.java#L23-L55) |
| Mapper del dominio | Arma los datos de la persona para cada paso de DALE | [CustomerMapper.java · 16-75](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/mapper/CustomerMapper.java#L16-L75), [Customer.java · 24-168](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/data/Customer.java#L24-L168) |
| Caché del usuario y del comercio | Leen el usuario y el comercio con la librería de Redis | [UserCacheImpl.java · 21-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L21-L43), [CommerceProfileImpl.java · 21-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L21-L45) |
| Adaptador de inscripción | Llama al cliente de DALE y lee los intentos con la librería | [EnrollmentIntegrationHttpAdapter.java · 23-72](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dale/EnrollmentIntegrationHttpAdapter.java#L23-L72), [EnrollmentNaturalPersonIntegrationImpl.java · 19-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/EnrollmentNaturalPersonIntegrationImpl.java#L19-L44) |
| Cliente HTTP de DALE | Hace las llamadas a `/initiate-enrollment`, `/enrollment-wizard` y `/cities` | [DaleLowLevelClient.java · 32-109](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L32-L109), [TokenUtil.java · 21-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L21-L51), [DaleClientFilter.java · 21-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/filter/DaleClientFilter.java#L21-L31) |
| Servicio de analítica | Arma los eventos de éxito y de falla | [AnalyticsService.java · 27-216](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L27-L216) |
| Adaptador de analítica | Convierte el evento al mensaje de la librería y lo envía | [EnrollmentAnalyticsEventAdapter.java · 25-112](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/EnrollmentAnalyticsEventAdapter.java#L25-L112) |
| Manejadores de excepciones | Convierten la validación en `4100`, el bloqueo en `4120` y las confirmaciones en `4124` | [RequiredValueExceptionHandler.java · 23-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L23-L41), [AttemptValidationExceptionHandler.java · 22-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/AttemptValidationExceptionHandler.java#L22-L38), [TermsConditionDataTreatmentAcceptedExceptionHandler.java · 27-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/TermsConditionDataTreatmentAcceptedExceptionHandler.java#L27-L78) |
| Respuesta | `stateCode` y `data` con `id`, `isSuccess`, `description` y `timerOtp` | [GenericDataResponse.java · 17-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/GenericDataResponse.java#L17-L27), [ResponseEnrollment.java · 18-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/ResponseEnrollment.java#L18-L43) |
