---
title: Introducción
summary: El grupo de endpoints de la API de Product Transactions, reglas de sus respuestas, acceso y trazabilidad.
---
# Introducción

La API de Product Transactions es REST y responde en JSON. Tiene un solo endpoint, de consulta. Esta página reúne lo común a toda la API; lo propio del endpoint está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Transacciones | Consultar las transacciones de un producto del comercio en un rango de fechas, por páginas | 1 | [Transacciones](transacciones/index.md) |

Con este grupo queda documentada la única ruta del controlador. Micronaut publica además `GET /health`, que `micronaut-management` activa por defecto. [build.gradle · 58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L58)

## Cómo responde la API

Estas reglas valen para toda la API. La Salida del endpoint dice cuáles le aplican.

- **HTTP 200 no siempre es éxito:** el resultado va en el campo `stateCode` del cuerpo. `2000` es éxito; los demás códigos son errores o falta de datos, y también llegan con HTTP 200. [RequiredValueExceptionHandler.java · 29-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/exception/handler/RequiredValueExceptionHandler.java#L29-L36), [ProductTransactionService.java · 118-153](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L118-L153)
- **Campos nulos o vacíos:** no aparecen en las respuestas, salvo `resultSummary` y `transactions`, que la clase `Response` pide mostrar siempre. Es lo que hace Micronaut 3 por defecto. [Response.java · 19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/data/response/Response.java#L19)
- **Documentación OpenAPI:** el controlador declara otros códigos (`4102`, `4103`, `4104`, `4108`, `4111`, `4112`, `4113` y `5005`) que el código no produce. Ver [Inconsistencias](../configuracion/inconsistencias.md). [ProductTransactionsController.java · 38-72](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/controller/ProductTransactionsController.java#L38-L72)

Estos errores los producen Micronaut o el filtro de sesión, antes de llegar al código del endpoint:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Falta un parámetro de la consulta | 400 | JSON de Micronaut con `Required QueryValue [<parámetro>] not specified`. La petición no llega al controlador |
| Falta una cabecera obligatoria | 400 | JSON de Micronaut con `Required Header [<cabecera>] not specified`. La petición no llega al controlador |
| `idtoken` que no se descifra, o que se descifra pero cuya segunda parte no es Base64 válido | 500 | `{"code":500,"message":"Internal Server Error"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| `idtoken` que se descifra, pero cuya segunda parte es Base64 y no contiene JSON | 500 | `{"code":500,"message":"Cannot load the token information"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |

El repositorio tiene manejadores para los dos primeros casos, que responderían HTTP 200 con `4100`, pero Micronaut no los usa. Usan `@Error` en clases que no son controladores, y Micronaut solo registra los métodos `@Error` de clases `@Controller`. Comprobado en `DefaultBeanContext` (micronaut-inject) y `AnnotatedMethodRouteBuilder` (micronaut-router), en la versión 3.6.1 que usa el proyecto; no se probó con una llamada. [UnsatisfiedHeaderRouteExceptionHandler.java · 21-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/UnsatisfiedHeaderRouteExceptionHandler.java#L21-L34), [UnsatisfiedQueryValueRouteExceptionHandler.java · 21-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/UnsatisfiedQueryValueRouteExceptionHandler.java#L21-L34)

Por ejemplo, la consulta sin el parámetro `startDate`:

**Salida · lo que responde**

```json
{
  "message": "Bad Request",
  "_embedded": {
    "errors": [
      {
        "message": "Required QueryValue [startDate] not specified",
        "path": "/startDate"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/product/transactions?endDate=2026-01-31&page=1&records=10&product=QR",
      "templated": false
    }
  }
}
```

El cuerpo es el formato de error por defecto de Micronaut 3.6.1, la versión que fija el proyecto. [gradle.properties · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/gradle.properties#L2)

## Autenticación y autorización

El servicio no usa un módulo de seguridad y no comprueba la firma de ningún token. Exige estas cabeceras:

- `Application`, con uno de los valores de la propiedad `validate-header.application`.
- `idtoken`, cifrado con AES. Con él la librería encuentra al usuario y al comercio en Redis.
- `Authorization`, que el servicio no revisa: la reenvía al servicio de selección de cuenta.

Si el usuario del token no está en la caché, la consulta falla con `4109`. Quien tenga un `idtoken` válido consulta las transacciones de su propio comercio: el comercio no llega como parámetro. [HeaderValidator.java · 30-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L30-L36), [ProductTransactionService.java · 96-98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L96-L98), [AccountSelectionConsumer.java · 76-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L76-L78)

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), aunque el código del servicio no lo nombra. Si la petición no trae `idtoken`, o llega vacío, la deja pasar sin tocarla. Si lo trae:

1. Lo descifra con AES, con las propiedades `cipher.aes.secret-key` y `cipher.aes.transformation`. Si no puede, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`.
2. Si el texto descifrado tiene al menos dos partes separadas por punto, decodifica la segunda de Base64 y la lee como JSON, sin verificar la firma. Si no es Base64 válido, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`. Si no contiene JSON, responde HTTP 500 con `{"code":500,"message":"Cannot load the token information"}`.
3. Copia en la petición, como atributos, `cognito:username`, `custom:commerce` y los que diga `cipher.id-token.session-attributes`, y la deja seguir.

El servicio lee uno de esos atributos: `SessionBean.getUserId()` devuelve el `cognito:username` que dejó el filtro. Si falta, la consulta responde `4100`. Comprobado en `SessionFilter.class`, `JwtUtil.class` y `SessionBean.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`; no se probó con una llamada. [ProductTransactionService.java · 268-274](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L268-L274), [application.yml · 33-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/resources/application.yml#L33-L39)

## Trazabilidad

Tres anotaciones de la librería interna `dale-pasarela-application-log`, que AspectJ teje al compilar, escriben en el log la entrada de la petición (`@InboundTrace`), su paso por el servicio y los adaptadores (`@TraceLogging`) y sus llamadas a servicios externos (`@OutboundTrace`). La de entrada registra solo `page`, `records` y `product`. Cada línea tiene la forma `fecha [nivel] clase(línea) - mensaje`. [ProductTransactionsController.java · 75](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/controller/ProductTransactionsController.java#L75), [build.gradle · 40-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L40-L43), [logback.xml · 10](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/resources/logback.xml#L10)

El servicio no tiene un filtro de traza propio: el `x-request-id` de la petición viaja a ATH como `X-RqUID`, y es el dato para unir las dos trazas. [ATHLowLevelClient.java · 94-95](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ath/restclient/ATHLowLevelClient.java#L94-L95)

El log también guarda datos sensibles: el perfil completo del comercio, el token `Authorization`, las cabeceras enviadas a ATH con la `X-API-Key` y la respuesta completa de ATH, con los datos de los pagadores sin cifrar. [ProductTransactionService.java · 178](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L178), [AccountSelectionConsumer.java · 80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L80), [ATHLowLevelClient.java · 112-113](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ath/restclient/ATHLowLevelClient.java#L112-L113), [ATHLowLevelClient.java · 59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ath/restclient/ATHLowLevelClient.java#L59)
