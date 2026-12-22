---
title: Introducción
summary: Grupos de endpoints de la API de Commerce Management, reglas de sus respuestas, acceso y trazas.
---
# Introducción

La API de Commerce Management es REST y trabaja con JSON. Esta página reúne sus grupos de endpoints y lo común a todos; lo propio de cada uno está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Comercio | Registrar un comercio con sus datos básicos y listar los bancos según el tipo de persona | 2 | [Comercio](comercio/index.md) |
| Nombre del comercio | Validar que el nombre de un comercio no tenga palabras bloqueadas | 1 | [Nombre del comercio](nombre-comercio/index.md) |
| Perfil del comercio | Crear, actualizar y consultar el perfil; subir y consultar la imagen; consultar los datos y la imagen del QR y pedir la URL para subirla | 9 | [Perfil del comercio](perfil-comercio/index.md) |
| Correo del QR | Dejar en la cola de notificaciones el correo con el QR del comercio | 1 | [Correo del QR](correo-qr/index.md) |
| Regiones públicas | Listar departamentos y municipios con un `clientid` cifrado, y consultar una ciudad | 3 | [Regiones públicas](regiones-publicas/index.md) |
| Regiones | Listar departamentos y municipios sin cabeceras | 2 | [Regiones](regiones/index.md) |

Con estos seis grupos quedan documentadas las 18 rutas de los seis controladores. Micronaut publica además `GET /health`, que viene activo por defecto con `micronaut-management`. La línea de `application.yml` que parece activarlo usa un nombre que Micronaut 3.6.0 no lee: ver [Inconsistencias](../configuracion/inconsistencias.md). [build.gradle · 55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L55)

Lo que hace el servicio al leer colas de SQS no pasa por la API: está en [Procesos asíncronos](../procesos/index.md).

## Cómo responde la API

Estas reglas valen para todos los endpoints, y sus páginas no las repiten. La Salida de cada endpoint dice cuáles le aplican.

- **Errores con código:** casi todos los errores del servicio responden un JSON `ErrorCode` con dos campos de texto: `statusCode` y `message`. [ErrorCode.java · 17-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/ErrorCode.java#L17-L26)
- **Error interno:** HTTP 500 con un texto plano, no JSON. El texto es `Error, please wait a few minutes before you try again.` seguido, sin espacio, del mensaje de la excepción, que puede ser `null`. [GeneralExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L39)
- **Comercio que no existe:** los endpoints que leen el comercio con la librería interna de Redis responden ese error interno cuando el comercio no está en la tabla. La librería falla con una `NullPointerException` al descifrar un comercio nulo, y nadie la captura. Comprobado en `CommerceDataService.class` de `dale-portal-lib-redis-utilities-3.6.0-0.18.jar`.
- **Caché o tabla caída al leer el comercio:** HTTP 500 con `ErrorCode`, `statusCode` `"12"` y el mensaje de la librería (`DISABLED CACHE` o `ERROR DATABASE`). [DataCommerceExceptionHandler.java · 30-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/DataCommerceExceptionHandler.java#L30-L35)
- **Campos nulos o vacíos:** no aparecen en las respuestas, ni los nulos ni los de texto vacío (`""`). Es lo que hace Micronaut 3 por defecto, y el repositorio no lo cambia.

Cada excepción del servicio tiene su manejador global, que fija el código HTTP. El cuerpo es siempre un `ErrorCode`, salvo en `ImageException` (ver abajo).

| Excepción | HTTP | Evidencia |
|---|---|---|
| `FindCommerceException`, `FindCitiesException`, `CipherException`, `ClientNotAllowedException`, `TokenInvalidException`, `UserExistException`, `UpdateProductException`, `RequiredValueException`, `DateFormatException` | 400 | [FindCommerceExceptionHandler.java · 40-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/FindCommerceExceptionHandler.java#L40-L45), [TokenInvalidExceptionHandler.java · 28-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/TokenInvalidExceptionHandler.java#L28-L29) |
| `AddressValidationException`, `FindImageException`, `RedisException`, `UserCacheException`, `InvalidValueException`, `BusinessValidationException` | 412 | [RedisExceptionHandler.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/RedisExceptionHandler.java#L29-L34), [UserCacheExceptionHandler.java · 30-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/UserCacheExceptionHandler.java#L30-L31) |
| `DataCommerceException` | 500 | [DataCommerceExceptionHandler.java · 30-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/DataCommerceExceptionHandler.java#L30-L31) |
| `ImageException` | 500 propio de Micronaut, sin `ErrorCode` | [ImageExceptionHandler.java · 21-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/ImageExceptionHandler.java#L21-L24), [UploadImageExceptionHandler.java · 21-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/UploadImageExceptionHandler.java#L21-L24) |
| Cualquier otra | 500, texto plano | [GeneralExceptionHandler.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L25) |

`ImageException` tiene dos manejadores con las mismas anotaciones y sin `@Primary`, `@Replaces` ni `@Order`: `ImageExceptionHandler` responde HTTP 400 y `UploadImageExceptionHandler`, HTTP 500. Con Micronaut 3.6.0, al buscar el manejador encuentra dos candidatos iguales y lanza `NonUniqueBeanException`, así que no gana ninguno. El cliente recibe un error 500 propio de Micronaut, sin el cuerpo del servicio. [ImageExceptionHandler.java · 21-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/ImageExceptionHandler.java#L21-L24), [ImageExceptionHandler.java · 36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/ImageExceptionHandler.java#L36), [UploadImageExceptionHandler.java · 21-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/UploadImageExceptionHandler.java#L21-L24), [UploadImageExceptionHandler.java · 36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/UploadImageExceptionHandler.java#L36), [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/gradle.properties#L11)

Estos errores los produce Micronaut antes de llegar al controlador:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Petición sin body | 400 | JSON de Micronaut con `Required Body [<parámetro>] not specified`; entre corchetes va el nombre del parámetro en el controlador |
| Cabecera obligatoria ausente | 400 | JSON de Micronaut con `Required Header [<cabecera>] not specified` |
| JSON mal formado | 400 | JSON de Micronaut con un mensaje que empieza por `Invalid JSON` |
| `Content-Type` que no es `application/json` | 415 | JSON de Micronaut con `Content Type [text/plain] not allowed. Allowed types: [application/json]` |
| `idtoken` que no se descifra, o que se descifra pero cuya segunda parte no es Base64 válido | 500 | `{"code":500,"message":"Internal Server Error"}`, del [filtro de sesión](#filtro-de-sesión) |
| `idtoken` que se descifra, pero cuya segunda parte es Base64 y no contiene JSON | 500 | `{"code":500,"message":"Cannot load the token information"}`, del [filtro de sesión](#filtro-de-sesión) |

Por ejemplo, Crear perfil sin body. En otros endpoints cambian `href` y el nombre entre corchetes.

**Salida · lo que responde**

```json
{
  "message": "Bad Request",
  "_embedded": {
    "errors": [
      {
        "message": "Required Body [data] not specified",
        "path": "/data"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/v1/commerce-profile",
      "templated": false
    }
  }
}
```

## Autenticación y autorización

Los endpoints no autentican (no comprueban quién llama) ni autorizan (no comprueban si quien llama puede tocar ese dato). El servicio no usa un módulo de seguridad. CORS está activado sin lista de orígenes. [application.yml · 6-7](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L6-L7)

Los endpoints que reciben la cabecera `idtoken` la descifran con AES y la leen como JWT para sacar el usuario o el comercio, pero no verifican su firma. [TokenService.java · 66-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L66-L73), [FindImageHandler.java · 40-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindImageHandler.java#L40-L43)

Los dos listados de regiones públicas sí comparan la cabecera `clientid`, descifrada con RSA, con `aws.cognito.client-id`. Si no coincide, responden HTTP 400 con `statusCode` `"07"` y `CLIENT ID NOT ALLOWED`. [PublicDepartmentHandler.java · 55-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepartmentHandler.java#L55-L59), [PublicCityHandler.java · 49-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicCityHandler.java#L49-L53)

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), aunque el código del servicio no lo nombra. Si la petición no trae `idtoken`, o llega vacío, la deja pasar sin tocarla. Si lo trae:

1. Lo descifra con AES, con las propiedades `cipher.aes.secret-key` y `cipher.aes.transformation`. Si no puede, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`.
2. Si el texto descifrado tiene al menos dos partes separadas por punto, decodifica la segunda de Base64 y la lee como JSON, sin verificar la firma. Si no es Base64 válido, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`. Si no contiene JSON, responde HTTP 500 con `{"code":500,"message":"Cannot load the token information"}`.
3. Copia en la petición, como atributos, `cognito:username`, `custom:commerce` y los que diga `cipher.id-token.session-attributes`, y la deja seguir. Ningún código del servicio lee esos atributos.

Las dos respuestas llevan `Content-Type: application/json`. Como el filtro descifra igual que los endpoints, un `idtoken` que no se descifra recibe el 500 del filtro y nunca el 400 de `CipherException`. Comprobado en `SessionFilter.class` y `JwtUtil.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`; no se probó con una llamada.

## Trazabilidad

El repositorio no tiene un filtro propio que le dé un identificador a cada petición. Tres anotaciones de la librería interna `dale-pasarela-application-log` escriben en el log la entrada de una petición o mensaje (`@InboundTrace`), su paso por handlers y servicios (`@TraceLogging`) y sus llamadas a tablas y servicios externos (`@OutboundTrace`). El código las usa en 92 lugares. [CommerceProfileController.java · 130](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L130)

AspectJ las teje al compilar, porque `build.gradle` agrega la librería con `inpath`. Al correr en local con los `.jar` de `librerias/`, esas líneas no salen: ver [Correr en local](../primeros-pasos/correr-en-local.md#librerías-internas). [build.gradle · 41-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L41-L44)
