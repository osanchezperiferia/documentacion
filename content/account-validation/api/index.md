---
title: Introducción
summary: Los grupos de endpoints de la API de Account Validation, reglas de sus respuestas, acceso y trazabilidad.
---
# Introducción

La API de Account Validation es REST y responde en JSON. Tiene tres endpoints, en dos grupos: dos validan una cuenta y uno consulta los intentos fallidos. Esta página reúne lo común a toda la API; lo propio de cada endpoint está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Validación de cuenta | Validar una cuenta con los datos del usuario de `idtoken`, y consultar los intentos fallidos del comercio | 2 | [Validación de cuenta](validacion-cuenta/index.md) |
| Validación pública | Validar una cuenta con los datos del cliente en el body, sin `idtoken` | 1 | [Validación pública](validacion-publica/index.md) |

Cada grupo corresponde a un controlador, y los dos usan la ruta base `/account`. Con estos grupos quedan documentadas todas las rutas de los controladores. Micronaut publica además `GET /health`, que `micronaut-management` activa por defecto. [ValidateAccountController.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L45), [AccountValidateController.java · 17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/AccountValidateController.java#L17), [build.gradle · 57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L57)

## Cómo responde la API

Estas reglas valen para toda la API. La Salida de cada endpoint dice cuáles le aplican.

- **HTTP 200 no siempre es éxito:** el resultado va en el campo `stateCode` del cuerpo. `2000` es éxito; los demás códigos son errores o falta de datos, y también llegan con HTTP 200. [GenericData.java · 23-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/data/GenericData.java#L23-L30), [RequiredValueExceptionHandler.java · 26-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L26-L33)
- **Campos nulos:** no aparecen en las respuestas. Por eso un error llega solo con `stateCode`, sin `data`. Es lo que hace Micronaut 3 por defecto, porque `application.yml` no cambia la configuración de Jackson. [application.yml · 1-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/resources/application.yml#L1-L54)
- **Documentación OpenAPI:** la de los endpoints no coincide con lo que produce el código. Declara `4102` y `4112`, que no ocurren, y no declara `4103`, `4106`, `4120` ni `4121`, que sí. Ver [Inconsistencias](../configuracion/inconsistencias.md). [ValidateAccountController.java · 52-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L52-L69), [ResponseCodeConstant.java · 14-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/constant/ResponseCodeConstant.java#L14-L27)

Estos errores los producen Micronaut o el filtro de sesión, fuera del código que arma el `stateCode`:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Falta una cabecera obligatoria | 400 | JSON de Micronaut con `Required Header [<cabecera>] not specified`. La petición no llega al controlador |
| Falta un parámetro de la consulta | 400 | JSON de Micronaut con `Required QueryValue [<parámetro>] not specified`. La petición no llega al controlador |
| Falta el body o no es un JSON válido | 400 | JSON de Micronaut con el error de lectura del body |
| Un valor marcado `@NotBlank` llega vacío | 400 | JSON de Micronaut con la validación que falló, por ejemplo `must not be blank` |
| Una excepción que ningún manejador convierte, como un error del SHA-256 en [Validar cuenta con datos del cliente](validacion-publica/validar-cuenta-banco.md#respuestas) | 500 | JSON de Micronaut con `Internal Server Error` y el mensaje de la excepción |
| `idtoken` que no se descifra, o que se descifra pero cuya segunda parte no es Base64 válido | 500 | `{"code":500,"message":"Internal Server Error"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| `idtoken` que se descifra, pero cuya segunda parte es Base64 y no contiene JSON | 500 | `{"code":500,"message":"Cannot load the token information"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |

Comprobado en Micronaut 3.6.1, la versión que fija el proyecto; no se probó con una llamada. [gradle.properties · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/gradle.properties#L2)

Por ejemplo, la consulta de intentos sin el parámetro `product`:

**Salida · lo que responde**

```json
{
  "message": "Bad Request",
  "_embedded": {
    "errors": [
      {
        "message": "Required QueryValue [product] not specified",
        "path": "/product"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/account/validate-retries",
      "templated": false
    }
  }
}
```

El cuerpo es el formato de error por defecto de Micronaut 3.6.1.

## Autenticación y autorización

El servicio no usa un módulo de seguridad y no comprueba la firma de ningún token. Lo que pide cada grupo:

- **Validación de cuenta:** la cabecera `idtoken`, cifrada con AES. Con ella la librería encuentra al usuario en Redis y el filtro de sesión da el comercio. Quien tenga un `idtoken` válido valida cuentas y consulta intentos de su propio comercio. [ValidateAccountController.java · 82](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L82), [ValidateAccountController.java · 124](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L124)
- **Validación pública:** nada. El comercio, el documento y los datos de sesión llegan en el body y el servicio los usa tal cual. [AccountValidateController.java · 23-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/AccountValidateController.java#L23-L27)

La documentación OpenAPI declara la cabecera `Application` como obligatoria, pero el código no la lee. [ValidateAccountController.java · 71-75](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L71-L75)

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), aunque el código del servicio no lo nombra. Si la petición no trae `idtoken`, o llega vacío, la deja pasar sin tocarla. Si lo trae:

1. Lo descifra con AES, con las propiedades `cipher.aes.secret-key` y `cipher.aes.transformation`. Si no puede, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`.
2. Si el texto descifrado tiene al menos dos partes separadas por punto, decodifica la segunda de Base64 y la lee como JSON, sin verificar la firma. Si no es Base64 válido, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`. Si no contiene JSON, responde HTTP 500 con `{"code":500,"message":"Cannot load the token information"}`.
3. Copia en la petición, como atributos, `cognito:username`, `custom:commerce` y los que diga `cipher.id-token.session-attributes`, y la deja seguir.

El servicio lee uno de esos atributos: `SessionBean.getCommerceId()` devuelve el `custom:commerce` que dejó el filtro. Lo usa [Consultar intentos](validacion-cuenta/consultar-intentos.md); si falta, responde `5005`. Comprobado en `SessionFilter.class`, `JwtUtil.class` y `SessionBean.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`; no se probó con una llamada. [ValidateRetriesService.java · 95-102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateRetriesService.java#L95-L102)

`cipher.id-token.session-attributes` tiene un valor por defecto vacío en la librería, así que el servicio arranca aunque no esté configurada. Comprobado en `SessionFilterConfiguration.class` del mismo `.jar`.

## Trazabilidad

Tres anotaciones de la librería interna `dale-pasarela-application-log`, que AspectJ teje al compilar, escriben en el log la entrada de la petición (`@InboundTrace`), su paso por los servicios (`@TraceLogging`) y sus llamadas a Redis, CSC y DALE (`@OutboundTrace`). Cada endpoint dice qué datos de entrada registra. [ValidateAccountController.java · 80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L80), [ValidateAccountController.java · 118-122](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L118-L122), [AccountValidateController.java · 24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/AccountValidateController.java#L24), [build.gradle · 39-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L39-L42)

El filtro de traza propio pone en el contexto del log un `traceId`: el de la cabecera `x-amzn-requestid`, si no el de `X-Request-ID`, y si no uno nuevo. El formato de cada línea es `fecha [nivel] [traceId] clase(línea) - mensaje`. [TraceIdFilter.java · 14-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/events/TraceIdFilter.java#L14-L35), [logback.xml · 10](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/resources/logback.xml#L10)

[Validar cuenta](validacion-cuenta/validar-cuenta.md) escribe además un evento en el log con `@EventLog`: un JSON con `domainName` `ACCOUNT`, `eventName` `PRODUCTS`, `activity` `VALIDATE` y `status` `SUCCESS`. Lo escribe antes de ejecutar el endpoint; si el método lanza un error, escribe otro con `ERROR`. [ValidateAccountController.java · 78-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L78-L79), [EventLogInterceptor.java · 32-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/events/EventLogInterceptor.java#L32-L62)

El log también guarda datos sensibles. Guarda las cabeceras enviadas a CSC, con el token `Authorization` y `X-IBM-Client-Id`, y las enviadas a DALE con su body. También guarda las respuestas completas de los dos y el body de la validación pública, con el documento, el correo y el teléfono. [CscLowLevelClient.java · 53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/restclient/CscLowLevelClient.java#L53), [CscLowLevelClient.java · 60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/restclient/CscLowLevelClient.java#L60), [DepositDaleConsumer.java · 53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/DepositDaleConsumer.java#L53), [DepositDaleConsumer.java · 61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/DepositDaleConsumer.java#L61), [AccountValidateController.java · 24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/AccountValidateController.java#L24)
