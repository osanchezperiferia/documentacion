---
title: Consultar imagen QR
summary: Devuelve la URL de la imagen QR del comercio; si la encuentra en el bucket, la guarda en la tabla de comercios y en la caché del perfil.
---
# Consultar imagen QR

Devuelve la dirección de la imagen QR del comercio del usuario que hace la petición. Si el perfil no tiene una dirección propia, busca el archivo en el bucket de imágenes QR. Cuando lo encuentra, guarda la dirección en el perfil del comercio.

`GET /v1/commerce-profile/qr-image`

> **Importante.** Aunque es un `GET`, puede escribir: cuando encuentra el archivo en el bucket, reescribe la fila del comercio en la tabla y su entrada en la caché. Lo hace en cada consulta que llegue a ese punto.

La misma ruta con `POST` es otro endpoint: [Consultar datos del QR](consultar-datos-qr.md).

## Entrada

No lleva parámetros de ruta ni de consulta, ni body.

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idtoken` | Texto | Sí | Token de sesión del usuario, cifrado con AES. De él se toma `custom:commerce`, el id del comercio. Ver [Autenticación y autorización](../index.md#autenticación-y-autorización) |

[CommerceProfileController.java · 306-312](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L306-L312), [FindQrImageHandler.java · 58-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindQrImageHandler.java#L58-L62)

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | El perfil tiene un `qrImageUrl` con valor que no contiene `goupagos.com.co`. Responde `data` con ese valor, sin mirar el bucket ni escribir |
| 200 | — | Encontró `<id del comercio>.png` en el bucket de imágenes QR. Responde `data` con `image.resource.qr` + ese nombre y guarda esa dirección en la tabla y en la caché |
| 200 | — | No encontró el archivo, o S3 falló. Responde `data` en `null` y no escribe |
| 400 | — | Falta la cabecera `idtoken`. Respuesta de Micronaut |
| 400 | `"07"` | La fila del comercio no está en la tabla al momento de guardar, aunque el perfil se leyó de la caché. `message`: `ID COMMERCE PROFILE NOT EXIST` |
| 400 | `"10"` | Al guardar en la caché no se pudo descifrar uno de los datos cifrados de la fila. `message`: el de la librería de cifrado |
| 400 | `"INVALID TOKEN"` | El `idtoken` descifrado no es un JWT válido; por ejemplo, no tiene partes separadas por punto y el filtro lo dejó pasar. `message`: `INVALID TOKEN`. El `statusCode` lleva el mensaje, no el código `"11"` |
| 400 | `"01"`, `"02"`, `"03"`, `"04"` o `"06"` | Al guardar, la fila leída por id, o el perfil combinado, no trae `username`, `department`, `municipality`, `address` o `businessName`. `message`: el del campo, como `DEPARTMENT IS REQUIRED` |
| 412 | `"12"` | Uno de esos campos de la fila o del perfil combinado trae un símbolo no permitido. `message`: `SOME VALUES HAS SPECIAL CHARACTER` |
| 500 | `"12"` | La librería no pudo leer el perfil por un error de Redis, de la tabla u otro propio. `message`: `DISABLED CACHE`, `ERROR DATABASE` o `ERROR DATA LIBRARY` |
| 500 | — | `idtoken` no se pudo descifrar, o ya descifrado tiene dos o más partes separadas por punto y la segunda no es JSON. Lo responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del controlador |
| 500 | — | El comercio de `custom:commerce` no existe ni en la caché ni en la tabla: la librería falla con `NullPointerException`. Texto plano `Error, please wait a few minutes before you try again.` seguido del mensaje de la excepción |
| 500 | — | Falló el guardado en la tabla u otro error no previsto. Mismo texto plano |
| 500 | — | La tabla ya se reescribió, pero Redis falló al escribir la caché con un error que no es de conexión. Mismo texto plano |

[FindCommerceExceptionHandler.java · 38-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/FindCommerceExceptionHandler.java#L38-L46), [CipherExceptionHandler.java · 27-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/CipherExceptionHandler.java#L27-L34), [DataCommerceExceptionHandler.java · 27-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/DataCommerceExceptionHandler.java#L27-L36), [GeneralExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L39), [CommerceProfileExceptionState.java · 23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommerceProfileExceptionState.java#L23), [CommonState.java · 21-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L21-L28), [CommerceProfileDaoLibrary.java · 71-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L71-L72)

El `"INVALID TOKEN"` sale de `TokenService`: si no puede leer el JWT, lanza `TokenInvalidException` con el código y el mensaje de `INVALID_TOKEN`. El constructor los recibe como usuario y estado, y el manejador responde el estado en `statusCode` y en `message`. [TokenService.java · 30-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L30-L34), [TokenService.java · 66-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L66-L72), [TokenInvalidException.java · 19-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/TokenInvalidException.java#L19-L23), [TokenInvalidExceptionHandler.java · 28-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/TokenInvalidExceptionHandler.java#L28-L33), [CommonState.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L29)

Al leer la fila, el repositorio arma el modelo con el constructor que valida obligatorios y símbolos, y ningún `try` lo envuelve. El perfil combinado también pasa por ese constructor antes de reescribir la fila. [CommerceProfileRepositoryDynamodb.java · 104-129](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L104-L129), [CommerceProfileModel.java · 199-209](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CommerceProfileModel.java#L199-L209), [RequiredValueExceptionHandler.java · 30-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/RequiredValueExceptionHandler.java#L30-L35), [InvalidValueExceptionHandler.java · 37-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/InvalidValueExceptionHandler.java#L37-L42), [UpdateCommerceProfileService.java · 131-154](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L131-L154), [FindQrImageHandler.java · 79-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindQrImageHandler.java#L79-L80)

Al escribir la caché, `UpdateCacheHandler` solo atrapa `DataCommerceException`. Un error de conexión de Redis o de la librería se registra en el log y la petición responde 200. Un dato que no se descifra responde HTTP 400 `"10"`, y otro error de Redis, HTTP 500 del manejador general. En esos dos casos la tabla ya quedó reescrita. [UpdateCacheHandler.java · 55-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L55-L72), [SaveCommerceProfileCacheService.java · 49-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L49-L58), [SaveCommerceProfileRedisRepository.java · 45-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCommerceProfileRedisRepository.java#L45-L59)

### Ejemplos

**Salida · lo que responde** cuando encuentra la imagen:

```json
{
  "data": "https://dominio-de-prueba.com/qr/0a1b2c3d4e5f.png"
}
```

**Salida · lo que responde** cuando no hay imagen:

```json
{
  "data": null
}
```

`data` sale siempre, aunque sea nulo, por `@JsonInclude(ALWAYS)`. [QrCommerceData.java · 18-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/QrCommerceData.java#L18-L26)

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de la imagen QR del comercio
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant L as Librería de caché
  participant B as Bucket de imágenes QR
  participant T as Tabla de comercios
  participant R as Caché del perfil
  C->>S: GET /qr-image con idtoken
  S->>S: Descifra idtoken y lee custom:commerce
  S->>L: Lee el perfil del comercio
  L-->>S: Perfil (de la caché o de la tabla)
  alt qrImageUrl con valor y sin goupagos.com.co
    S-->>C: HTTP 200, data = qrImageUrl
  else Vacío o con goupagos.com.co
    S->>B: ¿Existe id.png?
    B-->>S: Sí o no
    alt No existe
      S-->>C: HTTP 200, data = null
    else Existe
      S->>T: Lee la fila por id
      T-->>S: Fila o nada
      S->>T: Reescribe la fila con qr_image_url nuevo
      S->>L: Lee el perfil otra vez
      S->>R: Guarda el perfil con el id como clave
      S-->>C: HTTP 200, data = image.resource.qr + id.png
    end
  end
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera y la pasa al handler. [CommerceProfileController.java · 306-312](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L306-L312)
2. Descifra el `idtoken` con AES y lee el claim `custom:commerce`. Si no viene, el id queda vacío. [FindQrImageHandler.java · 59-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindQrImageHandler.java#L59-L61), [TokenService.java · 35-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L35-L37)
3. Pide el perfil a la librería `dale-portal-lib-redis-utilities`. Esta lo lee de Redis con el id como clave o, si no está, de la tabla, y lo deja en la caché. [CommerceProfileFindService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceProfileFindService.java#L29-L32), [CommerceProfileDaoLibrary.java · 34-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L34-L75) Ficha en el diccionario de datos: [Caché del perfil del comercio](../../arquitectura/datos.md#caché-del-perfil-del-comercio).
4. Recibe el perfil con los datos ya descifrados. Si el comercio no existe, la librería falla con `NullPointerException` (HTTP 500); si falla Redis o la tabla, responde HTTP 500 `"12"`. [CommerceProfileDaoLibrary.java · 70-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L70-L74)
5. Si `qrImageUrl` tiene valor y no contiene `goupagos.com.co` (`URL_DNS_GOU`), responde ese valor y termina. [FindQrImageHandler.java · 64-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindQrImageHandler.java#L64-L68), [CommonConstant.java · 152](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L152)
6. Si no, pregunta a S3 si existe el objeto `<id>.png` en el bucket de la propiedad `aws.s3.bucket.qr`. [FindQrImageHandler.java · 70-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindQrImageHandler.java#L70-L71), [FindQrImageService.java · 37-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindQrImageService.java#L37-L40) Ficha en el diccionario de datos: [Bucket de imágenes QR](../../arquitectura/datos.md#bucket-de-imágenes-qr).
7. S3 responde con `doesObjectExist`. Cualquier error del cliente de S3 cuenta como "no existe". [CheckFileS3Repository.java · 29-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/s3/CheckFileS3Repository.java#L29-L37)
8. Si no existe, responde `data` en `null`, sin escribir. [FindQrImageService.java · 46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindQrImageService.java#L46), [FindQrImageHandler.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindQrImageHandler.java#L73)
9. Si existe, la dirección es `image.resource.qr` + `<id>.png`. La pone en el perfil, arma el modelo de actualización y lee la fila por id. Si la fila no existe, responde HTTP 400 `"07"`. [FindQrImageService.java · 42-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindQrImageService.java#L42-L44), [FindQrImageHandler.java · 73-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindQrImageHandler.java#L73-L80), [UpdateCommerceProfileService.java · 57-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L57-L63), [UpdateCommerceProfileService.java · 169-173](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L169-L173) Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).
10. La tabla devuelve la fila y el servicio descifra sus cinco datos cifrados. Ver [Qué guarda](#qué-guarda). [UpdateCommerceProfileService.java · 60-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L60-L62)
11. Une los datos y reescribe la fila completa con `putItem`. [UpdateCommerceProfileService.java · 50-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L50-L55), [CommerceProfileRepositoryDynamodb.java · 47-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L47-L52), [CommerceProfileRepositoryDynamodb.java · 74-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L74-L80) Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).
12. Para la caché, vuelve a pedir el perfil a la librería. Como la librería llena la caché si falta, en la práctica siempre lo encuentra. [UpdateCacheHandler.java · 59-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L59-L61), [FindCommerceProfileCacheService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindCommerceProfileCacheService.java#L29-L32)
13. Guarda el perfil en Redis con el id como clave. Un error de conexión de Redis solo va al log; otro error de Redis responde HTTP 500. [UpdateCacheHandler.java · 64-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L64-L71), [SaveCommerceProfileRedisRepository.java · 45-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCommerceProfileRedisRepository.java#L45-L60) Ficha en el diccionario de datos: [Caché del perfil del comercio](../../arquitectura/datos.md#caché-del-perfil-del-comercio).
14. Responde `data` con la dirección encontrada. [FindQrImageHandler.java · 85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindQrImageHandler.java#L85)

`aws.s3.bucket.qr` e `image.resource.qr` no están en el repositorio: salen de Parameter Store. [FindQrImageService.java · 23-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindQrImageService.java#L23-L27)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar la imagen QR
  A["Llega la petición"] --> B{"¿Trae idtoken?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| F{"¿El filtro descifra idtoken y lee su carga?"}
  F -->|No| R500F["HTTP 500 del filtro de sesión"]
  F -->|Sí| TK{"¿Es un JWT válido?"}
  TK -->|No| R400T["HTTP 400, statusCode INVALID TOKEN"]
  TK -->|Sí| L{"¿La librería leyó el perfil?"}
  L -->|"Error de Redis, de la tabla u otro de la librería"| R12["HTTP 500, statusCode 12"]
  L -->|"No existe"| R500N["HTTP 500 general, NullPointerException"]
  L -->|Sí| U{"¿qrImageUrl con valor y sin goupagos.com.co?"}
  U -->|Sí| OK1["HTTP 200, data = qrImageUrl"]
  U -->|No| E{"¿Existe id.png en el bucket?"}
  E -->|"No, o S3 falló"| OK0["HTTP 200, data = null"]
  E -->|Sí| G{"¿Está la fila en la tabla?"}
  G -->|No| R07["HTTP 400, statusCode 07"]
  G -->|Sí| V{"¿La fila y el perfil combinado pasan las validaciones del modelo?"}
  V -->|No| RV["HTTP 400 con 01, 02, 03, 04 o 06, o HTTP 412 con 12"]
  V -->|Sí| P{"¿Se reescribió la fila?"}
  P -->|No| R500["HTTP 500 general"]
  P -->|Sí| K{"¿Se descifraron los datos para la caché?"}
  K -->|No| R10["HTTP 400, statusCode 10"]
  K -->|Sí| W{"¿Redis guardó?"}
  W -->|"Error que no es de conexión"| R500W["HTTP 500 general, tabla ya reescrita"]
  W -->|"Sí, o error de conexión"| OK2["HTTP 200, data = dirección"]
```

### Qué guarda

En la tabla reescribe la fila completa del comercio con `putItem`. Cada dato toma el valor del perfil que dio la librería si no es nulo, y si no, el de la fila. `qr_image_url` queda con la dirección encontrada. [UpdateCommerceProfileFactory.java · 44-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/UpdateCommerceProfileFactory.java#L44-L65), [UpdateCommerceProfileService.java · 65-166](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L65-L166)

- `username`, `username_hash` e `image_url` y los datos de documento, tipo de carga, razón social, dígito de verificación, asesor y banco salen siempre de la fila. [UpdateCommerceProfileService.java · 131-161](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L131-L161)
- `admin_email`, `admin_phone_number`, `agreement_id`, `ath_connection_key` y `bonding_entity` se cifran con RSA antes de guardar. El cifrado cambia el mismo objeto que después va a la caché. [RsaCipherDataCommerceUtil.java · 36-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaCipherDataCommerceUtil.java#L36-L72)

En la caché guarda ese mismo perfil con el id del comercio como clave, con `setex` y el TTL de `aws.redis.ttl.commerceCacheTime` ([RedisParameter.java · 27-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/aws/parameter/RedisParameter.java#L27-L28)). Antes descifra con RSA `username` y los cinco datos cifrados. Si uno no se descifra, responde HTTP 400 `"10"` después de haber escrito la tabla. [SaveCommerceProfileCacheService.java · 49-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L49-L79), [CommerceProfileCacheFactory.java · 51-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileCacheFactory.java#L51-L80), [RSADecryptionLibrary.java · 32-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L32-L44)

Fichas en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios) y [Caché del perfil del comercio](../../arquitectura/datos.md#caché-del-perfil-del-comercio).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET /qr-image` y pasa la cabecera al handler | [CommerceProfileController.java · 289-312](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L289-L312) |
| Handler | Lee el perfil, decide si mira el bucket y, si encuentra la imagen, guarda en la tabla y en la caché | [FindQrImageHandler.java · 58-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindQrImageHandler.java#L58-L86) |
| Lectura del token | Lee el claim `custom:commerce` del JWT | [TokenService.java · 27-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L27-L44) |
| Lectura del perfil | Pide el perfil a la librería de caché y convierte sus errores en `DataCommerceException` | [CommerceProfileDaoLibrary.java · 34-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L34-L75) |
| Búsqueda en el bucket | Arma la dirección si existe `<id>.png` en `aws.s3.bucket.qr` | [FindQrImageService.java · 37-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindQrImageService.java#L37-L47) |
| Repositorio S3 | Pregunta si existe el objeto; los errores cuentan como "no existe" | [CheckFileS3Repository.java · 29-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/s3/CheckFileS3Repository.java#L29-L37) |
| Modelo de actualización | Pasa el perfil leído, con la dirección nueva, al modelo de actualización | [UpdateCommerceProfileFactory.java · 44-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/UpdateCommerceProfileFactory.java#L44-L65) |
| Actualización del perfil | Lee la fila, une los datos, cifra y reescribe la fila | [UpdateCommerceProfileService.java · 49-173](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L49-L173) |
| Repositorio | Lee la fila por id y la reescribe con `putItem` en `dale-portal_businesses` | [CommerceProfileRepositoryDynamodb.java · 45-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L45-L102) |
| Actualización de la caché | Guarda el perfil en Redis si la librería lo encuentra; ignora `DataCommerceException` | [UpdateCacheHandler.java · 55-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L55-L72) |
| Guardado en la caché | Descifra seis datos y escribe con `setex` | [SaveCommerceProfileCacheService.java · 48-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L48-L79), [SaveCommerceProfileRedisRepository.java · 43-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCommerceProfileRedisRepository.java#L43-L60) |
| Tabla de comercios | Donde queda `qr_image_url`. Ver [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios) | [CommerceProfileTableDynamodb.java · 221](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/CommerceProfileTableDynamodb.java#L221) |
| Caché del perfil del comercio | Clave = id del comercio. Ver [Caché del perfil del comercio](../../arquitectura/datos.md#caché-del-perfil-del-comercio) | [SaveCommerceProfileRedisRepository.java · 54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCommerceProfileRedisRepository.java#L54) |
| Bucket de imágenes QR | Donde se busca `<id>.png`. Ver [Bucket de imágenes QR](../../arquitectura/datos.md#bucket-de-imágenes-qr) | [FindQrImageService.java · 23-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindQrImageService.java#L23-L24) |
