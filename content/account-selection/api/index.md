---
title: Introducción
summary: El grupo de endpoints de la API de Account Selection, las reglas de sus respuestas, el acceso y la trazabilidad.
---
# Introducción

La API de Account Selection es REST y responde en JSON. Tiene cinco endpoints en un solo grupo: tres guardan, asocian y consultan la cuenta del comercio de la sesión, y dos entregan la cuenta del QR de un comercio. Esta página reúne lo común a toda la API; lo propio de cada endpoint está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Cuenta seleccionada | Guardar la cuenta de un producto como `Pendiente`, pasarla a `Asociada`, consultarla como token y entregar la cuenta del QR de un comercio | 5 | [Cuenta seleccionada](cuenta-seleccionada/index.md) |

El grupo corresponde al único controlador, con la ruta base `/account`. Con él quedan documentadas todas las rutas del código. Micronaut publica además `GET /health`, que `micronaut-management` activa por defecto. [AccountController.java · 46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L46), [build.gradle · 52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L52)

El servicio no tiene procesos asíncronos: no escucha colas.

## Cómo responde la API

Estas reglas valen para toda la API. La Salida de cada endpoint dice cuáles le aplican.

- **HTTP 200 no siempre es éxito:** en los tres endpoints de la cuenta de la sesión, el resultado va en el campo `stateCode` del cuerpo. `2000` es éxito; los demás códigos son errores y también llegan con HTTP 200. [CodeStatusConstant.java · 13-18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/constant/CodeStatusConstant.java#L13-L18)
- **Las consultas del QR por comercio no llevan `stateCode` cuando salen bien:** responden la cuenta o los tokens directamente. Si fallan, responden el cuerpo de error de la tabla de abajo. [AccountController.java · 193-218](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L193-L218)
- **Campos nulos o vacíos:** no aparecen en las respuestas. Por eso un error llega solo con `stateCode`, sin `data`. Es lo que hace Micronaut 3.6.0 por defecto (`NON_EMPTY` en `JacksonConfiguration` de micronaut-jackson-databind), y `application.yml` no lo cambia. [application.yml · 1-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/resources/application.yml#L1-L23)
- **Documentación OpenAPI:** no coincide del todo con el código. Declara `5000` en Asociar cuenta y `4105` como "ya existe la cuenta", y no declara `4122` ni las respuestas de las consultas por comercio. Ver [Inconsistencias](../configuracion/inconsistencias.md). [AccountController.java · 56-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L56-L63), [AccountController.java · 101-108](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L101-L108)

Estos errores los producen los manejadores globales, Micronaut o el filtro de sesión:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Una validación falla (`BadRequestException`) | 200 | `{"stateCode":"4100"}`. [RequiredValueExceptionHandler.java · 28-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L28-L35) |
| El token de la cuenta del body no se puede leer (`JwtException`) | 200 | `{"stateCode":"4122"}`. [JwtExceptionHandler.java · 29-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/exception/handler/JwtExceptionHandler.java#L29-L35) |
| Falla el guardado o no se encuentra la cuenta (`AccountSelectionException`) | 200 | `{"stateCode":"<mensaje de la excepción>"}`: `4105`, `4004` o `No found Item`, según el endpoint. [AccountSelectionExceptionHandler.java · 28-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/AccountSelectionExceptionHandler.java#L28-L32) |
| Falta una cabecera obligatoria (`id` en las consultas por comercio) | 400 | JSON de Micronaut con `Required Header [id] not specified`. La petición no llega al handler |
| Falta el body o no es un JSON válido | 400 | JSON de Micronaut con el error de lectura del body |
| Una excepción que ningún manejador convierte, como la falta del comercio en la sesión en Consultar cuenta o un `NullPointerException` | 500 | JSON de Micronaut con `Internal Server Error` y el mensaje de la excepción |
| `idtoken` que no se descifra, o que se descifra pero cuya segunda parte no es Base64 válido | 500 | `{"code":500,"message":"Internal Server Error"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| `idtoken` que se descifra, pero cuya segunda parte es Base64 y no contiene JSON | 500 | `{"code":500,"message":"Cannot load the token information"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |

Comprobado en Micronaut 3.6.0, la versión que fija el proyecto; no se probó con una llamada. [gradle.properties · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/gradle.properties#L2)

Por ejemplo, una petición con la cabecera `Application` fuera de la lista permitida:

**Salida · lo que responde**

```json
{
  "stateCode": "4100"
}
```

## Autenticación y autorización

El servicio no usa un módulo de seguridad y no comprueba la firma de `idtoken`. Lo que pide cada tipo de endpoint:

- **Cuenta de la sesión** (`POST`, `PUT` y `GET /account`): la cabecera `idtoken`, cifrada con AES, de la que el filtro de sesión toma el comercio. También la cabecera `Application`, que tiene que estar en la lista separada por comas de `header.application`. [HeaderValidator.java · 29-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L29-L35), [AccountService.java · 106-116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L106-L116)
- **Cuentas del QR por comercio** (`GET /account/commerce` y `GET /account/commerce/accounts`): solo la cabecera `id` con el comercio. No piden `idtoken` ni `Application`, y el servicio usa el comercio tal como llega. [AccountController.java · 193-218](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L193-L218)

La documentación OpenAPI declara la cabecera `RequestId` como obligatoria en guardar y consultar, pero el código no la lee. [AccountController.java · 66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L66), [AccountController.java · 150](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L150)

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), aunque el código del servicio no lo nombra. Si la petición no trae `idtoken`, o llega vacío, la deja pasar sin tocarla. Si lo trae:

1. Lo descifra con AES, con las propiedades `cipher.aes.secret-key` y `cipher.aes.transformation`. Si no puede, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`.
2. Si el texto descifrado tiene al menos dos partes separadas por punto, decodifica la segunda de Base64 y la lee como JSON, sin verificar la firma. Si no es Base64 válido, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`. Si no contiene JSON, responde HTTP 500 con `{"code":500,"message":"Cannot load the token information"}`.
3. Copia en la petición, como atributos, `cognito:username`, `custom:commerce` y los que diga `cipher.id-token.session-attributes`, y la deja seguir.

El servicio lee uno de esos atributos: `SessionBean.getCommerceId()` devuelve el `custom:commerce` que dejó el filtro. Si falta, guardar y asociar responden `4105` y consultar responde HTTP 500. Comprobado en `SessionFilter.class`, `JwtUtil.class`, `FilterEnum.class` y `SessionBean.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`; no se probó con una llamada. [AccountService.java · 106-116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L106-L116)

`cipher.id-token.session-attributes` tiene un valor por defecto vacío en la librería, así que el servicio arranca aunque no esté configurada. Comprobado en `SessionFilterConfiguration.class` del mismo `.jar`.

## Trazabilidad

Tres anotaciones de la librería interna `dale-pasarela-application-log`, que AspectJ teje al compilar, escriben en el log la entrada de la petición (`@InboundTrace`), su paso por los handlers y el servicio (`@TraceLogging`) y sus llamadas a DynamoDB (`@OutboundTrace`). Sus puntos de corte son `execution`, así que también aplican a los métodos privados del controlador. Comprobado en `InboundTraceAspect.class` de `dale-pasarela-application-log-1.0.6-0.jar`. [AccountController.java · 88-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L88-L92), [build.gradle · 39-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L39-L42)

`@InboundTrace` registra las cabeceras `application` y `x-request-id` y el body o los parámetros de cada endpoint. El body incluye el token de la cuenta y, en las cuentas DALE, el número de cuenta. `@OutboundTrace` registra el modelo que va a DynamoDB, con el número de cuenta en claro. [AccountController.java · 88-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L88-L92), [AccountIntegrationImpl.java · 48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L48)

El formato de cada línea es `fecha requestId nivel clase mensaje`, con el `requestId` del contexto del log. El código del servicio no pone ese valor. [logback.xml · 10](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/resources/logback.xml#L10)

[Guardar cuenta](cuenta-seleccionada/guardar-cuenta.md) escribe además un evento en el log con `@EventLog`: un JSON con `domainName` `ACCOUNT`, `eventName` `PRODUCTS`, `activity` `REGISTER` y `status` `SUCCESS`. Lo escribe antes de ejecutar el endpoint; si el método lanza un error, escribe otro con `ERROR`. [AccountController.java · 78-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L78-L81), [EventLogInterceptor.java · 32-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/events/EventLogInterceptor.java#L32-L62)
