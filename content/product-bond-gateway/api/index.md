---
title: Introducción
summary: El grupo de endpoints de la API de Product Bond Gateway, reglas de sus respuestas, acceso y trazabilidad.
---
# Introducción

La API de Product Bond Gateway es REST y trabaja con JSON. Esta página reúne su grupo de endpoints y lo común a todos; lo propio de cada uno está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Vinculación al modelo Gateway | Recibir y guardar la solicitud de un comercio para vincularse a un producto del modelo Gateway | 1 | [Vinculación al modelo Gateway](vinculacion/index.md) |

Con este grupo queda documentada la única ruta del controlador. Micronaut publica además `GET /health`, que `micronaut-management` activa por defecto, y las rutas de la documentación OpenAPI: `/swagger/**`, `/rapidoc/**` y `/swagger-ui/**`. [application.yml · 4-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L4-L20), [build.gradle · 50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L50)

El servicio no lee colas: todo su trabajo entra por la API.

## Cómo responde la API

Estas reglas valen para todos los endpoints, y sus páginas no las repiten. La Salida de cada endpoint dice cuáles le aplican.

- **HTTP 200 no siempre es éxito:** los errores de negocio responden HTTP 200 con un `stateCode` distinto de `"2000"`. Los arman tres manejadores de excepciones, que siempre usan `HttpResponse.ok`. [GlobalExceptionHandler.java · 74-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/GlobalExceptionHandler.java#L74-L78), [RequiredValueExceptionHandler.java · 56-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L56-L60), [NotRequiredValueExceptionHandler.java · 56-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/NotRequiredValueExceptionHandler.java#L56-L60)
- **Cuerpo de la respuesta:** un objeto con un solo campo, `stateCode`, de tipo texto. [GenericDataResponse.java · 21-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/data/GenericDataResponse.java#L21-L24), [CustomExceptionHandler.java · 22-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/model/CustomExceptionHandler.java#L22-L24)
- **Error interno:** HTTP 500 con el JSON de Micronaut para errores no manejados. Lo producen las excepciones que no tienen manejador, como la de cifrado y la de la caché del usuario.
- **Campos nulos o vacíos:** no aparecen en las respuestas. Es lo que hace Micronaut 3 por defecto, y el repositorio no lo cambia.

Estos errores los producen Micronaut o los manejadores globales de excepciones, antes o después del código de cada endpoint:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Petición sin body | 400 | JSON de Micronaut con `Required Body [request] not specified`. La petición no llega al controlador |
| JSON mal formado | 400 | JSON de Micronaut con un mensaje que empieza por `Invalid JSON` y dice qué encontró y en qué línea y columna |
| `Content-Type` que no es `application/json` | 415 | JSON de Micronaut con `Content Type [text/plain] not allowed. Allowed types: [application/json]` |
| `idtoken` que no se descifra, o que se descifra pero cuya segunda parte no es Base64 válido | 500 | `{"code":500,"message":"Internal Server Error"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| `idtoken` que se descifra, pero cuya segunda parte es Base64 y no contiene JSON | 500 | `{"code":500,"message":"Cannot load the token information"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| Excepción sin manejador | 500 | JSON de Micronaut con `Internal Server Error` |

Por ejemplo, Solicitar vinculación sin body:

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
      "href": "/bond",
      "templated": false
    }
  }
}
```

## Autenticación y autorización

El endpoint no autentica (no comprueba quién llama) ni autoriza (no comprueba si quien llama puede tocar ese dato). El servicio no usa un módulo de seguridad, y el filtro de sesión no rechaza una petición por no traer token. El comercio sale del `idtoken`: sin él, la solicitud responde `4106` y no guarda nada. [ProductBondService.java · 119-131](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L119-L131)

El `idtoken`, cifrado con AES, se descifra y se lee como JWT para sacar el usuario, el comercio y sus atributos, pero nadie verifica su firma.

La cabecera `Application` no autentica: solo se compara con la lista de `validate-header.application`, separada por comas. [ArgumentValidator.java · 85-91](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L85-L91), [ParameterStoreImpl.java · 29-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L29-L30)

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), aunque el código del servicio no lo nombra. Si la petición no trae `idtoken`, o llega vacío, la deja pasar sin tocarla. Si lo trae:

1. Lo descifra con AES, con las propiedades `cipher.aes.secret-key` y `cipher.aes.transformation`. Si no puede, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`.
2. Si el texto descifrado tiene al menos dos partes separadas por punto, decodifica la segunda de Base64 y la lee como JSON, sin verificar la firma. Si no es Base64 válido, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`. Si no contiene JSON, responde HTTP 500 con `{"code":500,"message":"Cannot load the token information"}`.
3. Copia en la petición, como atributos, `cognito:username`, `custom:commerce` y los que diga `cipher.id-token.session-attributes`, y la deja seguir. [application.yml · 42-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L42-L48)

`application.yml` pide los atributos `email`, `custom:last_name`, `custom:first_name` y `nickname`. El servicio lee `custom:commerce` con `SessionBean.getCommerceId()` para saber el comercio, y `email`, `custom:first_name` y `custom:last_name` para los correos. Ningún código lee `nickname`. [ProductBondService.java · 119-131](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L119-L131), [NotificationService.java · 74-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/NotificationService.java#L74-L78)

Las dos respuestas del filtro llevan `Content-Type: application/json`, y el error va al log. Comprobado en `SessionFilter.class`, `JwtUtil.class` y `SessionBean.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.26.jar`; no se probó con una llamada.

## Trazabilidad

El servicio no genera un identificador propio de la petición. Toma la cabecera `x-request-id`, si llega, y la reenvía: como `RequestId` al servicio de productos y como `audit.requestId` en el evento de analítica. [HeaderConstant.java · 13-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/HeaderConstant.java#L13-L15), [ProductManagementLowLevelClient.java · 73-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/pasarela/restclient/ProductManagementLowLevelClient.java#L73-L79), [AnalyticsService.java · 56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L56)

El patrón de `logback.xml` reserva una columna para `%X{requestId}`, pero ni el código ni sus librerías llenan ese valor, así que va vacía. Cada línea tiene la forma `[fecha] [] [product-bond-gateway] clase [nivel] mensaje`. [logback.xml · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/logback.xml#L3), [logback.xml · 10](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/logback.xml#L10), [log.properties · 1](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/log.properties#L1)

La anotación `@LoggingIn` de la librería `dale-pasarela-application-log`, que AspectJ teje al compilar, escribe una línea `Start ->` con el método `Post`, la ruta `/bond` y los argumentos del controlador. Comprobado en `LoggingInAspect.class` de `dale-pasarela-application-log-1.0.2-3.jar`. [ProductBondController.java · 56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/controller/ProductBondController.java#L56)

El controlador deja en el log el body completo. El correo y el celular del contacto llegan cifrados, pero el documento de la empresa y del contacto, sus nombres y las ventas van en claro. [ProductBondController.java · 60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/controller/ProductBondController.java#L60), [Constant.java · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/Constant.java#L22)
