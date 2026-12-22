---
title: Introducción
summary: Grupos de endpoints de la API de SDS Management, reglas de sus respuestas, acceso y trazabilidad.
---
# Introducción

La API de SDS Management es REST y trabaja con JSON. Esta página reúne sus grupos de endpoints y lo común a todos; lo propio de cada uno está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Autenticación | Comprobar en SDS el usuario y su contraseña | 1 | [Autenticación](autenticacion/index.md) |
| Contraseña | Cambiar en SDS la contraseña de un usuario | 1 | [Contraseña](contrasena/index.md) |
| Registro | Registrar un usuario en SDS o, si ya existe, asignarle la contraseña | 1 | [Registro](registro/index.md) |

Con estos tres grupos quedan documentadas las 3 rutas de los controladores. Micronaut publica además `GET /health`, que `micronaut-management` activa por defecto. [build.gradle · 52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/build.gradle#L52)

Lo que hace el servicio al leer colas de SQS no pasa por la API: está en [Procesos asíncronos](../procesos/index.md).

## Cómo responde la API

Estas reglas valen para todos los endpoints, y sus páginas no las repiten. La Salida de cada endpoint dice cuáles le aplican.

- **HTTP 200 no siempre es éxito:** los tres endpoints responden HTTP 200 con un `SdsProcessResult` aunque SDS rechace la operación. El resultado está en `success`. [SdsProcessResult.java · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/response/SdsProcessResult.java#L6-L13)
- **Errores del servicio:** HTTP 412 con un JSON de dos campos, `statusCode` y `message`. Lo arman los manejadores de excepciones del servicio. [ErrorCode.java · 16-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/exception/ErrorCode.java#L16-L25), [FindUserSDSExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/exception/FindUserSDSExceptionHandler.java#L26-L35)
- **Campos nulos o vacíos:** no aparecen en las respuestas, ni los nulos ni los de texto vacío (`""`). Es lo que hace Micronaut 3 por defecto, y el repositorio no lo cambia. `success` es un booleano y siempre aparece.

Estos son los errores comunes a todos los endpoints. Los producen Micronaut, el filtro de sesión o los manejadores globales:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Petición sin body | 400 | JSON de Micronaut con `Required Body [<parámetro>] not specified`; entre corchetes va el nombre del parámetro en el controlador. La petición no llega al controlador |
| JSON mal formado | 400 | JSON de Micronaut con un mensaje que empieza por `Invalid JSON` y dice qué encontró y en qué línea y columna |
| `Content-Type` que no es `application/json` | 415 | JSON de Micronaut con `Content Type [text/plain] not allowed. Allowed types: [application/json]` |
| `idtoken` que no se descifra, o que se descifra pero cuya segunda parte no es Base64 válido | 500 | `{"code":500,"message":"Internal Server Error"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| `idtoken` que se descifra, pero cuya segunda parte es Base64 y no contiene JSON | 500 | `{"code":500,"message":"Cannot load the token information"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| La contraseña no se pudo descifrar con RSA o no se pudo cifrar para SDS | 412 | `statusCode` `"01"` y el mensaje de la librería, por ejemplo `FAILURE RSA DECRYPTION`. [RSADecryptionLibrary.java · 33-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L33-L40), [ATHAESEncryptionLibrary.java · 41-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/cipher/ATHAESEncryptionLibrary.java#L41-L43), [EncryptionExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/exception/EncryptionExceptionHandler.java#L26-L35) |
| Falló la obtención del token de SDS | 412 | `statusCode` `"01"` y `message` `FIND USER SDS FAILED`. [TokenManagerUtil.java · 30-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L30-L39), [UsersSDSState.java · 15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/exception/UsersSDSState.java#L15) |
| Error que no maneja el servicio, como un dato obligatorio que llega nulo | 500 | JSON de Micronaut con `message` igual a `Internal Server Error: ` seguido del mensaje de la excepción |

El servicio no tiene un manejador general de excepciones: lo que no atrapan sus 11 manejadores lo responde Micronaut. El texto `Internal Server Error: ` sale de `RouteExecutor` en micronaut-http-server 3.6.0. Los demás manejadores existen, pero sus excepciones no se lanzan en ningún flujo: ver [Desviaciones del estilo](../arquitectura/desviaciones.md).

Por ejemplo, Registrar usuario sin body. En otros endpoints cambian `href` y el nombre entre corchetes.

**Salida · lo que responde**

```json
{
  "message": "Bad Request",
  "_embedded": {
    "errors": [
      {
        "message": "Required Body [userSDSData] not specified",
        "path": "/userSDSData"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/v1/sds-management/register",
      "templated": false
    }
  }
}
```

## Autenticación y autorización

Los endpoints no autentican (no comprueban quién llama) ni autorizan (no comprueban si quien llama puede tocar ese usuario). El servicio no usa un módulo de seguridad, y su único filtro, el de sesión, no rechaza una petición por no traer token. Quien llegue al servicio puede registrar, cambiar la contraseña o autenticar a cualquier usuario si conoce sus datos. CORS está activado sin lista de orígenes, así que Micronaut acepta llamadas de navegador desde cualquier origen. [application.yml · 4-6](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/application.yml#L4-L6)

La contraseña llega cifrada con RSA y nunca viaja en claro a SDS: el servicio la descifra y la vuelve a cifrar con el cifrado de ATH antes de enviarla. [PasswordCipherHelper.java · 15-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/PasswordCipherHelper.java#L15-L22)

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), aunque el código del servicio no lo nombra. Si la petición no trae `idtoken`, o llega vacío, la deja pasar sin tocarla. Si lo trae:

1. Lo descifra con AES, con las propiedades `cipher.aes.secret-key` y `cipher.aes.transformation`. Si no puede, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`.
2. Si el texto descifrado tiene al menos dos partes separadas por punto, decodifica la segunda de Base64 y la lee como JSON, sin verificar la firma. Si no es Base64 válido, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`. Si no contiene JSON, responde HTTP 500 con `{"code":500,"message":"Cannot load the token information"}`.
3. Copia en la petición, como atributos, `cognito:username`, `custom:commerce` y los que diga `cipher.id-token.session-attributes`, y la deja seguir. Ningún código del servicio lee esos atributos.

Las dos respuestas llevan `Content-Type: application/json`. Comprobado en `SessionFilter.class`, `JwtUtil.class`, `SessionFilterConfiguration.class`, `FilterEnum.class` y `AESDecryptionService.class` de `dale-portal-lib-encryption-utilities-3.7.0.jar`; no se probó con una llamada.

## Trazabilidad

Tres anotaciones de la librería interna `dale-pasarela-application-log`, que AspectJ teje al compilar, escriben en el log la entrada de la petición (`@InboundTrace`), su paso por handlers y servicios (`@TraceLogging`) y sus llamadas externas (`@OutboundTrace`). Cada línea tiene la forma `fecha [nivel] clase(línea) - mensaje`. El servicio no tiene un filtro de `traceId`: para seguir una petición hay que buscar por la cabecera `X-RqUID`, que se genera nueva en cada llamada a SDS y queda en la línea `Headers:`. [build.gradle · 7](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/build.gradle#L7), [build.gradle · 42-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/build.gradle#L42-L45), [logback.xml · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/logback.xml#L8), [RequestHeadersFactory.java · 61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L61)

Los endpoints dejan en el log más que un identificador. Escriben todas las cabeceras que envían a SDS, incluida `Authorization` con el token, y el body con la contraseña ya cifrada para SDS. También escriben la respuesta completa de SDS. Además, `@InboundTrace` registra el body completo de Cambiar contraseña y Registrar usuario, con la contraseña cifrada con RSA. [UserSDSConsumerHttp.java · 73-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L73-L79), [SdsHttpClientExecutor.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L41), [PassController.java · 20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/PassController.java#L20), [RegisterController.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/RegisterController.java#L21)
