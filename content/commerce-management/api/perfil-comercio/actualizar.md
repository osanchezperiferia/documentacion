---
title: Actualizar perfil del comercio
summary: Cambia en la tabla de comercios solo los campos que llegan, conserva los demás y deja el perfil actualizado en la caché.
---
# Actualizar perfil del comercio

Actualiza el perfil de un comercio existente. Solo cambia los campos que llegan en el body; los que no llegan conservan su valor. Después deja el perfil actualizado en la caché y envía el evento de analítica. No responde cuerpo.

`PUT /v1/commerce-profile`

## Entrada

No lleva parámetros de ruta ni de consulta.

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idtoken` | Texto | Sí | Token de sesión del usuario. Solo se reenvía al servicio de sesión para armar el evento de analítica. Ver [Autenticación y autorización](../index.md#autenticación-y-autorización) |

[CommerceProfileController.java · 152-157](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L152-L157)

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `commerceId` | Texto | Sí | `id` del comercio que se actualiza |
| `shippingAddress` | Texto | Sí | Dirección de envío. Debe cumplir la expresión regular de `regularExpression.address`. Nula, la petición falla con HTTP 500 |
| `personType` | Texto | No | Tipo de persona: `PJ` o `PN`, exactamente en mayúsculas |
| `address` | Texto | No | Dirección del comercio. Sin los símbolos prohibidos ni `_` |
| `department` | Texto | No | Departamento. Sin los símbolos prohibidos ni `#` o `-` |
| `municipality` | Texto | No | Municipio. Sin los símbolos prohibidos ni `#` o `-` |
| `municipalityCode` | Texto | No | Código DANE del municipio |
| `businessName` | Texto | No | Nombre del comercio. Sin los símbolos prohibidos ni `#`, `-` o `_` |
| `agreementId` | Texto | No | Convenio. Se guarda cifrado con RSA |
| `bondingEntity` | Texto | No | Entidad de vinculación. Se guarda cifrada con RSA |
| `adminEmail` | Texto | No | Correo del administrador. Se guarda cifrado con RSA |
| `adminPhoneNumber` | Texto | No | Teléfono del administrador. Se guarda cifrado con RSA |
| `connectionKey` | Texto | No | Clave de conexión ATH. Se guarda como `ath_connection_key`, cifrada con RSA |
| `shippingDpto` | Texto | No | Departamento de envío |
| `shippingMpio` | Texto | No | Municipio de envío |
| `shippingCodMpio` | Texto | No | Código del municipio de envío |

[UpdateCommerceProfileData.java · 27-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/UpdateCommerceProfileData.java#L27-L49), [UpdateCommerceProfileFactory.java · 20-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/UpdateCommerceProfileFactory.java#L20-L42)

Un campo cambia si llega con cualquier valor distinto de nulo, incluido el texto vacío. Un texto vacío en `department`, `municipality`, `address` o `businessName` hace fallar la actualización (HTTP 500). Los campos desconocidos se ignoran. [UpdateCommerceProfileService.java · 165-167](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L165-L167), [UpdateCommerceProfileData.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/UpdateCommerceProfileData.java#L26)

`postalCode` no se recibe: siempre se guarda `0000`. Por eso la validación "envía algún campo con valor" (`statusCode` `"10"`, `SEND ANY FIELD WITH VALUES`) nunca falla: la lista que revisa siempre tiene ese valor. [UpdateCommerceProfileFactory.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/UpdateCommerceProfileFactory.java#L28), [UpdateCommerceProfileModel.java · 67-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/UpdateCommerceProfileModel.java#L67-L80)

**Entrada · lo que recibe**

```json
{
  "commerceId": "5f0c2a9e8b7d4c1fa3e2b1c0d9e8f7a6",
  "shippingAddress": "Carrera 7 80 20",
  "personType": "PN",
  "businessName": "Tienda Prueba Norte",
  "adminEmail": "admin.prueba@example.com",
  "adminPhoneNumber": "3000000001",
  "shippingDpto": "Cundinamarca",
  "shippingMpio": "Bogota",
  "shippingCodMpio": "11001"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Se actualizó la tabla. Sin cuerpo |
| 400 | — | Falta la cabecera `idtoken` o la petición llegó sin body. Respuesta de Micronaut |
| 500 | — | `idtoken` no se pudo descifrar, o ya descifrado tiene dos o más partes separadas por punto y la segunda no es JSON. Lo responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del controlador |
| 500 | — | `shippingAddress` llegó nula. Texto del manejador general |
| 412 | `"12"` | `shippingAddress` no cumple la expresión regular. `message`: `ERROR ADDRESS VALIDATION` |
| 500 | `"14"` | `personType` trae un valor distinto de `PJ` y `PN`. `message`: `PERSON TYPE NOT VALID` |
| 400 | `"10"` | `commerceId` nulo o vacío. `message`: `ID IS REQUIRED` |
| 500 | — | No existe un comercio con ese `id`. La librería falla al descifrar un comercio nulo. Texto del manejador general |
| 500 | `"12"` | La librería no pudo leer la caché o la tabla. `message`: `DISABLED CACHE`, `ERROR DATABASE` o `ERROR DATA LIBRARY` |
| 500 | — | Falló la lectura o el guardado en la tabla, o el perfil combinado no pasa las validaciones del comercio. Texto `Error, please wait a few minutes before you try again.null`. No se guarda nada |
| 400 | `"10"` | La tabla ya se actualizó, pero un dato no se pudo descifrar al armar la caché. `message`: `FAILURE RSA DECRYPTION` |
| 500 | — | La tabla ya se actualizó, pero Redis falló al escribir la caché con un error que no es de conexión. Texto del manejador general |

[AddressValidationExceptionHandler.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/AddressValidationExceptionHandler.java#L29-L34), [DataCommerceExceptionHandler.java · 30-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/DataCommerceExceptionHandler.java#L30-L35), [RequiredValueExceptionHandler.java · 30-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/RequiredValueExceptionHandler.java#L30-L35), [CipherExceptionHandler.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/CipherExceptionHandler.java#L29-L34), [GeneralExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L39), [CommerceProfileExceptionState.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommerceProfileExceptionState.java#L27-L32), [CommonState.java · 21-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L21-L23)

El texto de los errores de guardado termina en `null` porque `CommerceException` no lleva mensaje y el manejador general lo concatena. [CommerceException.java · 20-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommerceException.java#L20-L23)

Al escribir la caché al final, `UpdateCacheHandler` solo atrapa `DataCommerceException`. Un error de conexión de Redis o de la librería se registra en el log y la petición responde HTTP 200. Un dato que no se descifra responde HTTP 400 `"10"`, y otro error de Redis, HTTP 500 del manejador general. En esos dos casos la tabla ya quedó actualizada. Los errores del evento de analítica no cambian la respuesta. [UpdateCacheHandler.java · 55-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L55-L72), [SaveCommerceProfileCacheService.java · 49-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L49-L58), [SaveCommerceProfileRedisRepository.java · 45-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCommerceProfileRedisRepository.java#L45-L59)

### Ejemplos

**Salida · lo que responde** cuando actualiza: HTTP 200 sin cuerpo.

**Salida · lo que responde** con un tipo de persona inválido:

```json
{
  "statusCode": "14",
  "message": "PERSON TYPE NOT VALID"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Actualización del perfil de un comercio
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant U as Servicio de sesión
  participant L as Librería de datos del comercio
  participant T as Tabla de comercios
  participant R as Caché del perfil del comercio
  participant A as Cola de analítica
  C->>S: PUT /v1/commerce-profile con idtoken y body
  S->>S: Valida shippingAddress y personType
  S->>U: GET user-from-cache con idtoken
  U-->>S: Datos de la sesión (o NOT FOUND si falla)
  S->>L: Pide el comercio por id
  L-->>S: Comercio antes del cambio (caché o tabla)
  S->>T: Lee la fila por id
  S->>T: Guarda la fila combinada (putItem)
  alt Falló la lectura o el guardado
    S->>A: Evento de fallo
    S-->>C: HTTP 500
  else Guardado
    S->>A: Evento de éxito
    S->>L: Pide el comercio por id
    S->>R: Guarda el perfil actualizado
    S-->>C: HTTP 200
  end
```

**Paso a paso del diagrama**

1. El controlador recibe el body y la cabecera y los pasa al handler. [CommerceProfileController.java · 152-157](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L152-L157)
2. Valida `shippingAddress` con la expresión regular y `personType` contra `PJ` y `PN`. [UpdateCommerceProfileHandler.java · 115-119](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L115-L119), [UpdateCommerceProfileHandler.java · 151-162](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L151-L162), [PersonTypeEnum.java · 11-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/PersonTypeEnum.java#L11-L23)
3. Pide los datos de la sesión (ver [Llamada al servicio de sesión](#llamada-al-servicio-de-sesión)). [UpdateCommerceProfileHandler.java · 121](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L121)
4. Si la llamada falla, usa `NOT FOUND` en los datos del usuario y sigue. Después arma el modelo y exige `commerceId`. [UserCacheService.java · 40-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/usercache/UserCacheService.java#L40-L60), [UpdateCommerceProfileHandler.java · 122-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L122-L123)
5. Pide el comercio a la librería `dale-portal-lib-redis-utilities`: primero la caché con clave = `id` y, si no está, la tabla, y deja el resultado en la caché. Solo lo usa para el evento de analítica. [UpdateCommerceProfileHandler.java · 125-126](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L125-L126), [CommerceProfileDaoLibrary.java · 34-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L34-L75) Ficha en el diccionario de datos: [Caché del perfil del comercio](../../arquitectura/datos.md#caché-del-perfil-del-comercio).
6. Recibe el comercio antes del cambio. Si no existe, la librería falla con `NullPointerException` (HTTP 500). Si no puede leer la caché o la tabla, responde HTTP 500 con `statusCode` `"12"`. [CommerceProfileDaoLibrary.java · 70-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L70-L74)
7. Lee la fila por `id` directo en la tabla y descifra sus datos sensibles. Si no está, lanza `ID COMMERCE PROFILE NOT EXIST`, que termina como HTTP 500. [UpdateCommerceProfileService.java · 57-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L57-L63), [CommerceProfileRepositoryDynamodb.java · 88-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L88-L102) Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).
8. Combina: cada campo toma el valor nuevo si llegó y, si no, el guardado. Valida el resultado como un comercio, cifra los datos sensibles y escribe la fila completa. [UpdateCommerceProfileService.java · 49-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L49-L55), [UpdateCommerceProfileService.java · 65-162](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L65-L162), [CommerceProfileModel.java · 199-209](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CommerceProfileModel.java#L199-L209) Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).
9. Si la lectura, la validación o el guardado fallan, envía el evento de fallo. Un error al enviarlo solo va al log. [UpdateCommerceProfileHandler.java · 138-149](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L138-L149), [UpdateCommerceProfileHandler.java · 164-197](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L164-L197)
10. Responde HTTP 500 con el texto del manejador general. [UpdateCommerceProfileHandler.java · 146-147](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L146-L147)
11. Si guardó, envía el evento de éxito. Un error al enviarlo solo va al log. [UpdateCommerceProfileHandler.java · 199-228](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L199-L228)
12. Para la caché, vuelve a pedir el comercio a la librería. Como la librería llena la caché si falta, el comercio casi siempre aparece. [UpdateCacheHandler.java · 55-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L55-L61), [FindCommerceProfileCacheService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindCommerceProfileCacheService.java#L29-L32)
13. Guarda en la caché el perfil combinado, con los datos sensibles descifrados, con clave = `id` y vencimiento `aws.redis.ttl.commerceCacheTime`. Un error de conexión de la caché o de la librería solo va al log. [UpdateCacheHandler.java · 61-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L61-L71), [SaveCommerceProfileCacheService.java · 48-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L48-L79), [SaveCommerceProfileRedisRepository.java · 45-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCommerceProfileRedisRepository.java#L45-L60) Ficha en el diccionario de datos: [Caché del perfil del comercio](../../arquitectura/datos.md#caché-del-perfil-del-comercio).
14. Responde HTTP 200 sin cuerpo. [CommerceProfileController.java · 153-157](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L153-L157)

El guardado del paso 8 cifra el mismo objeto que después va a la caché. Por eso la caché descifra `username`, correo, teléfono, convenio, clave ATH y entidad antes de escribir. [UpdateCommerceProfileService.java · 51-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L51-L54), [RsaCipherDataCommerceUtil.java · 36-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaCipherDataCommerceUtil.java#L36-L72)

Si un dato sensible guardado no se puede descifrar en el paso 7, la librería de cifrado lo deja vacío sin error. Si el body no trae ese campo, la fila queda sin él. [RsaDecipherDataCommerceUtil.java · 57-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaDecipherDataCommerceUtil.java#L57-L62)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al actualizar el perfil de un comercio
  A["Llega la petición"] --> B{"¿Trae body e idtoken?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| F{"¿El filtro descifra idtoken y lee su carga?"}
  F -->|No| R500F["HTTP 500 del filtro de sesión"]
  F -->|Sí| C{"¿shippingAddress es nula?"}
  C -->|Sí| R500N["HTTP 500"]
  C -->|No| D{"¿Cumple la expresión regular?"}
  D -->|No| R412["HTTP 412, statusCode 12"]
  D -->|Sí| E{"¿personType vacío, PJ o PN?"}
  E -->|No| R500P["HTTP 500, statusCode 14"]
  E -->|Sí| G["Pide la sesión, sin cortar si falla"]
  G --> H{"¿Trae commerceId?"}
  H -->|No| R400I["HTTP 400, statusCode 10"]
  H -->|Sí| I{"¿La librería lee el comercio?"}
  I -->|"No existe"| R500L["HTTP 500"]
  I -->|"Error de caché o tabla"| R500D["HTTP 500, statusCode 12"]
  I -->|Sí| J{"¿Se leyó, validó y guardó la fila?"}
  J -->|No| R500S["Evento de fallo y HTTP 500"]
  J -->|Sí| K["Evento de éxito"]
  K --> L{"¿Se descifró todo para la caché?"}
  L -->|No| R400C["HTTP 400, statusCode 10, tabla ya actualizada"]
  L -->|Sí| W{"¿Redis guardó?"}
  W -->|"Error que no es de conexión"| R500W["HTTP 500 general, tabla ya actualizada"]
  W -->|"Sí, o error de conexión"| R200["HTTP 200"]
```

### Llamada al servicio de sesión

- **Método y URL:** `GET` a `${api.portal.security}` + `/v1/security-layer/session/user-from-cache`. La propiedad no está en el repositorio: sale de Parameter Store. [UserCacheConsumer.java · 15-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/consumer/UserCacheConsumer.java#L15-L19)
- **Qué lee de la respuesta:** el JSON de la sesión. Solo usa `userId`, `sessionId`, `ipAddress` y `userAgent`, para el evento de analítica. [CommerceAnalyticEventFactory.java · 83-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceAnalyticEventFactory.java#L83-L95)
- **Si falla:** cualquier error deja `NOT FOUND` en esos campos y el flujo sigue. [UserCacheService.java · 40-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/usercache/UserCacheService.java#L40-L60)
- **Tiempo de espera:** el de `commerce.integration.timeout.seconds` o, si no está, `commerce.integration.timeout.default-seconds` (29). [MicronautHttpClientTimeoutListener.java · 25-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/MicronautHttpClientTimeoutListener.java#L25-L32)

| Cabecera | Origen |
|---|---|
| `idtoken` | Cabecera `idtoken` de la petición, tal como llega |

### Mensaje a la cola de analítica

- **Cola:** la envía la librería `dale-portal-lib-analytics-queuer` (`AnalyticMessageService`), en la propiedad `aws.sqs.analytic-queue`, por defecto `dale-portal-sqs-analytics-kinesis-sender`.
- **Evento:** código `330000`, nombre `Update commerce profile`, nemónico `UPDATE_COMMERCE`; `result` `true` en el éxito y `false` en el fallo. Aplicación `COMMERCE_MANAGEMENT`, canal `PORTAL`, versión `1.0`. [application.yml · 55-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L55-L68)
- **Detalles:** `commerceId`, `department`, `municipality` y `address` del comercio antes del cambio, y `shippingAddress` del body. El evento de fallo agrega `error` con `CAN NOT SAVE COMMERCE`. [UpdateCommerceProfileHandler.java · 164-228](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L164-L228)
- **Auditoría:** igual que en [Crear perfil del comercio](crear.md#mensaje-a-la-cola-de-analítica). [AnalyticEventLibrary.java · 51-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/analytic/AnalyticEventLibrary.java#L51-L89)

| Campo | Tipo | Qué es |
|---|---|---|
| `version` | Texto | `analytics-logging.version` (`1.0`) |
| `eventCode` | Número | `330000` |
| `eventName` | Texto | `Update commerce profile` |
| `eventMnemonic` | Texto | `UPDATE_COMMERCE` |
| `timestamp` | Fecha | Momento del envío |
| `result` | Booleano | `false` en el fallo, `true` en el éxito |
| `details` | Lista | Pares `key` y `value`: `commerceId`, `department`, `municipality` y `address` del comercio antes del cambio, y `shippingAddress` del body. En el fallo, además `error` con `CAN NOT SAVE COMMERCE` |
| `audit.application` | Texto | `analytics-logging.application-name` (`COMMERCE_MANAGEMENT`) |
| `audit.clientIdType` | Texto | Los dos primeros caracteres de `userId` de la sesión, en mayúsculas |
| `audit.clientId` | Texto | `userId` de la sesión sin sus dos primeros caracteres |
| `audit.channel` | Texto | `analytics-logging.channel` (`PORTAL`) |
| `audit.requestId` | Texto | UUID nuevo |
| `audit.ipAddress` | Texto | `ipAddress` de la sesión |
| `audit.sessionId` | Texto | `sessionId` de la sesión |
| `source.userAgent` | Texto | `userAgent` de la sesión |

[AnalyticEventLibrary.java · 51-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/analytic/AnalyticEventLibrary.java#L51-L89), [application.yml · 55-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L55-L68), [UpdateCommerceProfileHandler.java · 164-228](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L164-L228)

Los detalles se arman con `Map.of`, que no acepta nulos. Si el comercio no tenía departamento, municipio o dirección, el evento no se envía y el error solo va al log.

**Estructura · lo que envía**

```json
{
  "version": "1.0",
  "eventCode": 330000,
  "eventName": "Update commerce profile",
  "eventMnemonic": "UPDATE_COMMERCE",
  "result": true,
  "details": [
    { "key": "commerceId", "value": "5f0c2a9e8b7d4c1fa3e2b1c0d9e8f7a6" },
    { "key": "department", "value": "Cundinamarca" },
    { "key": "municipality", "value": "Bogota" },
    { "key": "shippingAddress", "value": "Carrera 7 80 20" },
    { "key": "address", "value": "Calle 123 45 67" }
  ],
  "audit": {
    "application": "COMMERCE_MANAGEMENT",
    "clientIdType": "CC",
    "clientId": "1000000001",
    "channel": "PORTAL",
    "requestId": "e4eaaaf2-0000-4000-8000-000000000001",
    "ipAddress": "0.0.0.0",
    "sessionId": "sesion-prueba-001"
  },
  "source": {
    "userAgent": "Mozilla/5.0"
  }
}
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `PUT` y responde sin cuerpo | [CommerceProfileController.java · 139-157](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L139-L157) |
| Handler | Valida, pide la sesión, actualiza, envía la analítica y actualiza la caché | [UpdateCommerceProfileHandler.java · 115-228](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L115-L228) |
| Validación de dirección | Compara `shippingAddress` con la expresión regular de `regularExpression.address` | [AddressValidationService.java · 22-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/AddressValidationService.java#L22-L33) |
| Tipos de persona | `PJ` y `PN` | [PersonTypeEnum.java · 11-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/PersonTypeEnum.java#L11-L23) |
| Armado del cambio | Copia el body al modelo con `postalCode` `0000` y exige `commerceId` | [UpdateCommerceProfileFactory.java · 20-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/UpdateCommerceProfileFactory.java#L20-L42), [UpdateCommerceProfileModel.java · 46-101](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/UpdateCommerceProfileModel.java#L46-L101) |
| Consulta por librería | Lee el comercio en la caché o la tabla y convierte sus errores en `statusCode` `"12"` | [CommerceProfileFindService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceProfileFindService.java#L29-L32), [CommerceProfileDaoLibrary.java · 34-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L34-L75) |
| Servicio de actualización | Lee la fila, combina los campos, cifra y guarda | [UpdateCommerceProfileService.java · 49-173](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L49-L173) |
| Modelo del comercio | Su constructor valida obligatorios y símbolos del perfil combinado | [CommerceProfileModel.java · 175-233](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CommerceProfileModel.java#L175-L233) |
| Repositorio | Lee por `id` y escribe la fila completa con `putItem` | [CommerceProfileRepositoryDynamodb.java · 47-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L47-L102) |
| Actualización de caché | Escribe el perfil combinado en la caché y solo registra sus errores de datos | [UpdateCacheHandler.java · 55-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L55-L72), [CommerceProfileCacheFactory.java · 51-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileCacheFactory.java#L51-L80) |
| Guardado en caché | Descifra los datos sensibles y escribe con `setex` | [SaveCommerceProfileCacheService.java · 48-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L48-L79), [SaveCommerceProfileRedisRepository.java · 45-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCommerceProfileRedisRepository.java#L45-L60), [RedisParameter.java · 21-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/aws/parameter/RedisParameter.java#L21-L28) |
| Servicio de sesión | Pide la sesión y nunca corta el flujo | [UserCacheService.java · 40-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/usercache/UserCacheService.java#L40-L60) |
| Analítica | Arma los eventos de actualización y los entrega a la librería | [CommerceAnalyticEventFactory.java · 83-111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceAnalyticEventFactory.java#L83-L111), [AnalyticEventLibrary.java · 51-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/analytic/AnalyticEventLibrary.java#L51-L89) |
