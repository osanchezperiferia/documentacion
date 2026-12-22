---
title: Introducción
summary: El grupo de endpoints de la API de Product Management, reglas de sus respuestas, acceso y trazabilidad.
---
# Introducción

La API de Product Management es REST y trabaja con JSON. Tiene tres endpoints, todos sobre los productos del comercio de quien llama. Esta página reúne lo común a toda la API; lo propio de cada endpoint está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Productos | Registrar un producto del comercio, listar sus productos y actualizar uno | 3 | [Productos](productos/index.md) |

Con este grupo quedan documentadas las 3 rutas del único controlador. Micronaut publica además `GET /health`, que `micronaut-management` activa por defecto. [build.gradle · 53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/build.gradle#L53)

Lo que hace el servicio al leer su cola de SQS no pasa por la API: está en [Procesos asíncronos](../procesos/index.md).

## Cómo responde la API

Estas reglas valen para toda la API. La Salida de cada endpoint dice cuáles le aplican.

- **HTTP 200 no siempre es éxito:** el resultado va en el campo `stateCode` del cuerpo. `2000` es éxito; los demás códigos son errores o falta de datos, y también llegan con HTTP 200. [StatusCodes.java · 12-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/constant/StatusCodes.java#L12-L20)
- **Datos de entrada no válidos:** HTTP 200 con `{"stateCode":"4100"}`, sin decir qué campo falló. El mensaje de la validación no llega a la respuesta. [BadRequestExceptionHandler.java · 26-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/BadRequestExceptionHandler.java#L26-L31)
- **Usuario no encontrado:** HTTP 200 con `stateCode` `4109` si el usuario del `idtoken` no se pudo leer de Redis, por cualquier motivo. [ProductManagementService.java · 301-308](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L301-L308)
- **Campos nulos o vacíos:** no aparecen en las respuestas. Es lo que hace Micronaut 3 por defecto, y el repositorio no lo cambia.

| `stateCode` | Qué significa | Lo producen |
|---|---|---|
| `2000` | La operación terminó bien | Los tres endpoints |
| `4100` | Falta la cabecera `Application`, no es una de las permitidas o un campo del body no es válido | Los tres endpoints; Listar solo por la cabecera |
| `4004` | El comercio no tiene productos | Listar productos |
| `4105` | DynamoDB rechazó la escritura o no encontró la fila que se iba a cambiar | Registrar y Actualizar producto |
| `4109` | No se pudo leer el usuario del `idtoken` en Redis | Los tres endpoints |
| `5005` | Otro error | Los tres endpoints |

`StatusCodes` declara también `4106`, `4111` y `4123`. Ningún endpoint los responde: ver [Inconsistencias](../configuracion/inconsistencias.md). [StatusCodes.java · 16-19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/constant/StatusCodes.java#L16-L19)

Estos errores los producen Micronaut o el filtro de sesión, antes o fuera del código de cada endpoint:

| Caso | HTTP | Cuerpo |
|---|---|---|
| `POST` o `PUT` sin body | 400 | JSON de Micronaut con `Required Body [request] not specified`. La petición no llega al controlador |
| JSON mal formado | 400 | JSON de Micronaut con un mensaje que empieza por `Invalid JSON`. La petición no llega al controlador |
| Body sin el campo `data`, con una cabecera `Application` válida | 500 | JSON de Micronaut con `Internal Server Error`. El modelo del producto falla al leer el `data` nulo. [ProductManagementMapper.java · 20-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/mapper/ProductManagementMapper.java#L20-L22), [ProductManagement.java · 61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L61) |
| `idtoken` que no se descifra, o que se descifra pero cuya segunda parte no es Base64 válido | 500 | `{"code":500,"message":"Internal Server Error"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| `idtoken` que se descifra, pero cuya segunda parte es Base64 y no contiene JSON | 500 | `{"code":500,"message":"Cannot load the token information"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |

Por ejemplo, Registrar producto sin body:

**Salida · lo que responde**

```json
{
  "message": "Bad Request",
  "_embedded": {
    "errors": [
      {
        "message": "Required Body [request] not specified",
        "path": "/request"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/product",
      "templated": false
    }
  }
}
```

El cuerpo es el formato de error por defecto de Micronaut 3.6.1, la versión que fija el proyecto. El nombre entre corchetes es el del parámetro del controlador. [gradle.properties · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/gradle.properties#L2), [ProductManagementController.java · 83-85](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L83-L85)

## Autenticación y autorización

El servicio no usa un módulo de seguridad y no comprueba la firma de ningún token. Los tres endpoints piden estas cabeceras:

- `Application`, con uno de los valores de la propiedad `validate-header.application`, una lista separada por comas. La comparación distingue mayúsculas y minúsculas.
- `idtoken`, cifrado con AES. Con él la librería de Redis encuentra al usuario y, en él, su comercio.

El comercio no llega como dato de la petición: es el `commerceId` del usuario en Redis. Por eso, quien tenga un `idtoken` válido solo registra, lista y actualiza los productos de su propio comercio. [HeadersModel.java · 31-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/HeadersModel.java#L31-L39), [ArgumentValidator.java · 53-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L53-L59), [ProductManagementService.java · 86](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L86), [ProductManagementService.java · 315](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L315)

Si falta `idtoken`, el filtro de sesión deja pasar la petición y el endpoint responde `4109`. [ProductManagementService.java · 301-308](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L301-L308)

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), aunque el código del servicio no lo nombra. Si la petición no trae `idtoken`, o llega vacío, la deja pasar sin tocarla. Si lo trae:

1. Lo descifra con AES, con las propiedades `cipher.aes.secret-key` y `cipher.aes.transformation`. Si no puede, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`.
2. Si el texto descifrado tiene al menos dos partes separadas por punto, decodifica la segunda de Base64 y la lee como JSON, sin verificar la firma. Si no es Base64 válido, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`. Si no contiene JSON, responde HTTP 500 con `{"code":500,"message":"Cannot load the token information"}`.
3. Copia en la petición, como atributos, `cognito:username`, `custom:commerce` y los que diga `cipher.id-token.session-attributes`, y la deja seguir. Ningún código del servicio lee esos atributos.

Las dos respuestas llevan `Content-Type: application/json`, y el error va al log. Comprobado en `SessionFilter.class` y `JwtUtil.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`; no se probó con una llamada.

El repositorio tiene además su propio filtro, `GangwayClientFilter`, también sobre `/**`. No revisa nada: deja pasar la petición tal como llega. [GangwayClientFilter.java · 19-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/util/GangwayClientFilter.java#L19-L28)

## Trazabilidad

Tres anotaciones de la librería interna `dale-pasarela-application-log`, que AspectJ teje al compilar, escriben en el log la entrada de la petición (`@InboundTrace`), su paso por el servicio (`@TraceLogging`) y sus llamadas a DynamoDB, Redis y la cola de notificaciones (`@OutboundTrace`). La de entrada registra la cabecera `Application` y el body. Cada línea tiene la forma `fecha [NIVEL] clase - mensaje`, con el nivel resaltado en color; no lleva el `requestId` de la petición. [ProductManagementController.java · 89-98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L89-L98), [build.gradle · 40-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/build.gradle#L40-L43), [logback.xml · 10](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/logback.xml#L10)

Registrar producto escribe además dos líneas propias en nivel `info`, armadas con Gson 2.7. El controlador escribe el body completo de la petición en JSON y el servicio, las cabeceras ya leídas: `tokenId`, `application` y `requestId`. [ProductManagementController.java · 96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L96), [ProductManagementService.java · 63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L63), [build.gradle · 56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/build.gradle#L56)

> **Advertencia.** Con esa línea del servicio, el valor de la cabecera `idtoken`, el token de sesión cifrado, queda en el log en cada registro de producto. [ProductManagementService.java · 63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L63), [HeadersMapper.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/mapper/HeadersMapper.java#L31)

Registrar y Actualizar producto llevan además la anotación `@EventLog`, del propio repositorio. Antes de ejecutar el endpoint escribe en el log un evento `SUCCESS` con su dominio, nombre y actividad. Si el endpoint lanza un error, escribe otro `ERROR`. [ProductManagementController.java · 79-82](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L79-L82), [EventLogInterceptor.java · 31-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/events/EventLogInterceptor.java#L31-L42)

El `x-request-id` de la petición no vuelve al cliente: solo viaja, como `requestId`, en el evento de analítica. [HeadersMapper.java · 29-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/mapper/HeadersMapper.java#L29-L35), [AnalyticsService.java · 68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L68)
