---
title: Introducción
summary: Los grupos de endpoints de la API de Secure Transactions, reglas de sus respuestas, acceso y trazabilidad.
---
# Introducción

La API de Secure Transactions es REST y responde en JSON. Tiene siete endpoints, en dos grupos: uno para un usuario en sesión y otro para un cliente sin sesión. Los dos generan un código OTP, lo validan y consultan los intentos fallidos. Esta página reúne lo común a toda la API; lo propio de cada endpoint está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| OTP con sesión | Generar y autorizar un código, generar un reto y consultar intentos, con los datos del usuario de `idtoken` | 4 | [OTP con sesión](otp-con-sesion/index.md) |
| OTP sin sesión | Generar y validar un código y consultar intentos, con los datos del cliente en el body | 3 | [OTP sin sesión](otp-sin-sesion/index.md) |

Cada grupo corresponde a un controlador, y los dos usan la ruta base `/transaction`. Con estos grupos quedan documentadas todas las rutas de los controladores. Micronaut publica además `GET /health`, que `micronaut-management` activa por defecto. [SecureTransactionController.java · 50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L50), [OtpController.java · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L22), [build.gradle · 53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L53)

## Cómo responde la API

Estas reglas valen para toda la API. La Salida de cada endpoint dice cuáles le aplican.

- **HTTP 200 no siempre es éxito:** el resultado va en el campo `stateCode` del cuerpo. `2000` es éxito; los demás códigos son errores, y también llegan con HTTP 200. [RiskDto.java · 16-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/dto/risk/RiskDto.java#L16-L20), [StateCodeResponse.java · 13-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/StateCodeResponse.java#L13-L20), [RequiredFieldExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredFieldExceptionHandler.java#L33-L38)
- **Campos nulos:** no aparecen en las respuestas. Por eso un error llega casi siempre solo con `stateCode`. Es lo que hace Micronaut 3 por defecto, porque `application.yml` no cambia la configuración de Jackson. [application.yml · 1-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/resources/application.yml#L1-L45)
- **Documentación OpenAPI:** la de los endpoints no coincide del todo con el código. Declara `4111` y `5005`, que no ocurren, y no dice que `Authorization` es obligatoria en dos endpoints. Ver [Inconsistencias](../configuracion/inconsistencias.md#documentación-de-la-api).

Los códigos que puede devolver el servicio en `stateCode`:

| `stateCode` | Qué significa | Evidencia |
|---|---|---|
| `2000` | Éxito | [Constant.java · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L21) |
| `4100` | Falta un dato obligatorio o no es válido | [RequiredFieldExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredFieldExceptionHandler.java#L33-L38), [RequiredAuthFieldExceptionHandler.java · 33-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredAuthFieldExceptionHandler.java#L33-L39) |
| `4109` | No se encontró el usuario en la caché, no se pudo decodificar `idtoken` para buscarlo o no están los datos de la transacción | [UserCacheOTPExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/UserCacheOTPExceptionHandler.java#L33-L38) |
| `4120` | El comercio o el cliente está bloqueado por intentos fallidos | [AuthorizeRetriesLockedExceptionHandler.java · 30-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/AuthorizeRetriesLockedExceptionHandler.java#L30-L40), [GenerateLegalOtpHandler.java · 37-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L37-L42) |
| `4132` | ATH no generó el código, o no se pudo obtener el token de acceso a ATH | [OtpGenerationExceptionHandler.java · 30-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpGenerationExceptionHandler.java#L30-L38), [GenerateLegalOtpHandler.java · 44-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L44-L49) |
| `4133` | ATH no aceptó el código o falló la llamada | [OtpAuthorizationExceptionHandler.java · 30-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpAuthorizationExceptionHandler.java#L30-L39), [ValidateLegalOtpHandler.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateLegalOtpHandler.java#L45) |
| `4134` | ATH no generó el reto o falló la llamada | [ChallengeGenerationExceptionHandler.java · 34-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/ChallengeGenerationExceptionHandler.java#L34-L41) |

`4004` tiene su manejador, pero ninguna clase lanza la excepción que lo produce. [AuthorizeRetriesExceptionHandler.java · 29-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/AuthorizeRetriesExceptionHandler.java#L29-L34)

Estos errores los producen Micronaut o el filtro de sesión, fuera del código que arma el `stateCode`:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Falta `idtoken` en [Generar reto](otp-con-sesion/generar-reto.md) o en [Consultar intentos](otp-con-sesion/consultar-intentos.md) | 400 | JSON de Micronaut con `Required Header [idtoken] not specified`. La petición no llega al controlador |
| Falta el parámetro `process` de la consulta | 400 | JSON de Micronaut con `Required QueryValue [process] not specified`. La petición no llega al controlador |
| Falta el body o no es un JSON válido | 400 | JSON de Micronaut con el error de lectura del body |
| Una excepción que ningún manejador convierte, como una falla de DynamoDB o un dato nulo que el código no revisa | 500 | JSON de Micronaut con `Internal Server Error` y el mensaje de la excepción |
| `idtoken` que no se descifra, o cuya segunda parte no es Base64 válido | 500 | `{"code":500,"message":"Internal Server Error"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| `idtoken` que se descifra, pero cuya segunda parte no contiene JSON | 500 | `{"code":500,"message":"Cannot load the token information"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |

Comprobado en Micronaut 3.6.0, la versión que fija el proyecto; no se probó con una llamada. [gradle.properties · 12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/gradle.properties#L12)

Por ejemplo, la consulta de intentos sin el parámetro `process`:

**Salida · lo que responde**

```json
{
  "message": "Bad Request",
  "_embedded": {
    "errors": [
      {
        "message": "Required QueryValue [process] not specified",
        "path": "/process"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/transaction/authorize-retries",
      "templated": false
    }
  }
}
```

El cuerpo es el formato de error por defecto de Micronaut 3.6.0.

## Autenticación y autorización

El servicio no usa un módulo de seguridad y no comprueba la firma de ningún token. Lo que pide cada grupo:

- **OTP con sesión:** la cabecera `idtoken`, cifrada con AES. Con ella la librería de Redis encuentra al usuario y su comercio. También pide `Application`; generar y autorizar piden además `Authorization`. [GenerateOtpHandler.java · 55-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L55-L57), [AuthorizeOtpHandler.java · 47-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeOtpHandler.java#L47-L49)
- **OTP sin sesión:** nada. El documento y la IP del cliente llegan en el body y el servicio los usa tal cual. [OtpController.java · 29-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L29-L48)

`Application` se revisa de dos formas. [Generar OTP](otp-con-sesion/generar-otp.md) y [Autorizar OTP](otp-con-sesion/autorizar-otp.md) solo exigen que no esté vacía. [Generar reto](otp-con-sesion/generar-reto.md) y [Consultar intentos](otp-con-sesion/consultar-intentos.md) exigen que sea uno de los valores de `validate-header.application`. [HeaderValidator.java · 31-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L31-L37)

El valor de `Authorization` que llega solo se revisa que no esté vacío: el servicio no lo valida ni lo envía a ATH. La cabecera `Authorization` de las llamadas a ATH lleva otro token, que pide la librería. [GenerateOtpHandler.java · 57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L57), [GenerateOtpRequestHeadersFactory.java · 54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L54)

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), aunque el código del servicio no lo nombra. Si la petición no trae `idtoken`, o llega vacío, la deja pasar sin tocarla. Si lo trae:

1. Lo descifra con AES, con las propiedades `cipher.aes.secret-key` y `cipher.aes.transformation`. Si no puede, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`.
2. Decodifica de Base64 la segunda parte del texto, entre puntos, y la lee como JSON, sin verificar la firma. Si no puede, responde HTTP 500.
3. Copia en la petición, como atributos, `cognito:username`, `custom:commerce` y los que diga `cipher.id-token.session-attributes`, y la deja seguir.

El servicio no lee esos atributos: vuelve a descifrar `idtoken` con la librería de Redis para buscar al usuario. Por eso un `idtoken` que no se descifra termina en HTTP 500 del filtro y no en un `stateCode`. Comprobado en `SessionFilter.class` y `JwtUtil.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`; no se probó con una llamada. [UserCacheImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L27-L31)

## Trazabilidad

Tres anotaciones de la librería interna `dale-pasarela-application-log` escriben en el log. `@InboundTrace` registra la entrada de la petición; `@TraceLogging`, su paso por los handlers y servicios; y `@OutboundTrace`, algunas llamadas hacia afuera. AspectJ las teje al compilar. [build.gradle · 38-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L38-L41), [OtpController.java · 30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L30), [GenerateOtpHandler.java · 47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L47), [AthRiskConsumerHttp.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L45)

El formato de cada línea es `fecha [nivel] clase(línea) - mensaje`. El servicio no pone un identificador de petición en el log. [logback.xml · 10](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/resources/logback.xml#L10)

El log también guarda datos sensibles:

| Qué guarda | Evidencia |
|---|---|
| Las cabeceras enviadas a ATH, con `Authorization` y `X-IBM-Client-Id`, y el body al generar un código | [AthRiskConsumerHttp.java · 48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L48) |
| Las mismas cabeceras y el body al validar un código, que lleva el código OTP | [AthAuthorizeOtpConsumerHttp.java · 56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L56) |
| Las respuestas completas de ATH | [AthRiskConsumerHttp.java · 56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L56), [AthAuthorizeOtpConsumerHttp.java · 62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L62), [ChallengeRiskHttp.java · 78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L78) |
| Los datos de la transacción que se guardan, con su secreto | [GenerateOtpHandler.java · 70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L70), [VolatileDataDynamodbDaoAdapter.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dao/VolatileDataDynamodbDaoAdapter.java#L32) |
| El perfil del usuario: documento, correo, teléfono e IP | [AuthorizeOtpHandler.java · 53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeOtpHandler.java#L53), [AuthorizeRetriesHandler.java · 44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeRetriesHandler.java#L44) |
