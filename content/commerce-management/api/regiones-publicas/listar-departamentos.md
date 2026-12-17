---
title: Listar departamentos (pública)
summary: Valida el identificador de cliente cifrado y devuelve la lista de departamentos de Colombia desde la caché o desde la tabla de regiones.
---
# Listar departamentos (pública)

Devuelve la lista de departamentos de Colombia, igual que [Listar departamentos](../regiones/listar-departamentos.md), pero antes exige un identificador de cliente válido. Ese identificador llega cifrado en la cabecera `clientid` y debe coincidir con el configurado en el servicio.

`GET /v1/regions/public/departments`

## Entrada

No lleva parámetros de ruta ni body.

### Cabeceras

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `clientid` | Cabecera | Identificador de cliente, cifrado con RSA. Descifrado, debe ser igual al valor de `aws.cognito.client-id`. Obligatoria: si falta, Micronaut responde HTTP 400 | `<clientid cifrado con RSA>` |

`aws.cognito.client-id` no está en `application.yml`: sale de Parameter Store. [PublicRegionController.java · 109-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/PublicRegionController.java#L109-L117), [CommonConstant.java · 93](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L93), [PublicDepartmentHandler.java · 33-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepartmentHandler.java#L33-L34)

**Entrada · lo que recibe**

```
GET /v1/regions/public/departments
clientid: <clientid cifrado con RSA>
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Responde la lista de departamentos, de la caché o de la tabla |
| 400 | — | Falta la cabecera `clientid`. Responde Micronaut |
| 400 | `"10"` | `clientid` no se pudo descifrar. `message`: el de la librería de cifrado |
| 400 | `"07"` | `clientid` descifrado no es igual a `aws.cognito.client-id`. `message`: `CLIENT ID NOT ALLOWED` |
| 500 | `"12"` | No hubo conexión con la caché al leer o al guardar la lista. `message`: `DISABLED CACHE` |
| 500 | — | La tabla no tiene el ítem de departamentos, su atributo `name` no es un JSON válido o falló la lectura. Texto plano del manejador general |

La descripción de Swagger del controlador anuncia el código `14` para un cliente inválido, pero el código responde `"07"`. [PublicDepartmentHandler.java · 55-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepartmentHandler.java#L55-L59), [CommonState.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L25), [ClientNotAllowedExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/ClientNotAllowedExceptionHandler.java#L26-L35), [RSADecryptionLibrary.java · 32-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L32-L44), [CipherExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/CipherExceptionHandler.java#L26-L35), [CommonConstant.java · 78-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L78-L79)

Cada elemento de la lista trae:

| Campo | Tipo | Qué es |
|---|---|---|
| `id` | Texto | Id del ítem de la tabla de regiones que guarda los municipios del departamento, como `JSON_DEPT1`. No es el código DANE |
| `name` | Texto | Nombre del departamento |

[DepartmentData.java · 19-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/DepartmentData.java#L19-L27), [carga_departamentos.json · 6-7](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/carga_departamentos.json#L6-L7)

### Ejemplos

**Salida · lo que responde** (recortada):

```json
[
  {
    "id": "JSON_DEPT1",
    "name": "AMAZONAS"
  },
  {
    "id": "JSON_DEPT2",
    "name": "ANTIOQUIA"
  }
]
```

**Salida · lo que responde** con un `clientid` que no coincide: HTTP 400.

```json
{
  "statusCode": "07",
  "message": "CLIENT ID NOT ALLOWED"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta pública de la lista de departamentos
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant R as Caché de departamentos
  participant T as Tabla de regiones
  C->>S: GET /v1/regions/public/departments con clientid
  S->>S: Descifra clientid y lo compara con aws.cognito.client-id
  alt No coincide
    S-->>C: HTTP 400, statusCode 07
  else Coincide
    S->>R: Lee la clave departments
    R-->>S: Lista de departamentos, o vacío
    opt La caché está vacía
      S->>T: getItem con el id de aws.dynamodb.table.department.id
      T-->>S: Ítem con la lista en el atributo name
      S->>R: Guarda la lista con TTL
    end
    S-->>C: HTTP 200 con la lista
  end
```

**Paso a paso del diagrama**

1. El cliente envía `clientid`; el controlador lo pasa al handler. [PublicRegionController.java · 109-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/PublicRegionController.java#L109-L117)
2. Descifra `clientid` con RSA y lo compara con `aws.cognito.client-id`. Si no se puede descifrar, responde HTTP 400 con `statusCode` `"10"`. [PublicDepartmentHandler.java · 55-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepartmentHandler.java#L55-L57), [RSADecryptionLibrary.java · 32-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L32-L44)
3. Si no coincide, responde HTTP 400 con `statusCode` `"07"`. [PublicDepartmentHandler.java · 57-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepartmentHandler.java#L57-L59)
4. Lee de Redis la clave `departments`. Sin conexión, responde HTTP 500 con `statusCode` `"12"`. [PublicDepartmentHandler.java · 60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepartmentHandler.java#L60), [DepartmentRedisDao.java · 41-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/DepartmentRedisDao.java#L41-L46), [DepartmentCacheService.java · 29-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/DepartmentCacheService.java#L29-L37) Ficha en el diccionario de datos: [Caché de departamentos](../../arquitectura/datos.md#caché-de-departamentos).
5. Si la clave no existe o su JSON no se puede leer, recibe una lista vacía. [DepartmentRedisDao.java · 47-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/DepartmentRedisDao.java#L47-L56)
6. Con la lista vacía, lee de `dale-portal_regions` el ítem cuyo `id` es el valor de `aws.dynamodb.table.department.id`, que `application.yml` fija en `JSON_DEPT_COLOMBIA`. [PublicDepartmentHandler.java · 61-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepartmentHandler.java#L61-L63), [DeptRepositoryDynamodb.java · 32-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/DeptRepositoryDynamodb.java#L32-L33), [DeptRepositoryDynamodb.java · 53-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/DeptRepositoryDynamodb.java#L53-L57), [application.yml · 37-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L37-L39) Ficha en el diccionario de datos: [Tabla de regiones](../../arquitectura/datos.md#tabla-de-regiones).
7. El atributo `name` del ítem es un texto JSON con la forma `{"departments":[{"id":...,"name":...}]}`. Lo convierte en la lista. Si el ítem no existe o el JSON no es válido, responde HTTP 500. [DeptRepositoryDynamodb.java · 58-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/DeptRepositoryDynamodb.java#L58-L63), [DepartmentStructure.java · 14-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dto/DepartmentStructure.java#L14-L17)
8. Guarda la lista como JSON en la clave `departments` con el TTL de `aws.redis.ttl.regionsCacheTime`. Sin conexión, responde HTTP 500 con `statusCode` `"12"`. [PublicDepartmentHandler.java · 65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepartmentHandler.java#L65), [SaveDepartmentRedisRepository.java · 37-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveDepartmentRedisRepository.java#L37-L50), [SaveDepartmentCacheService.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveDepartmentCacheService.java#L30-L38) Ficha en el diccionario de datos: [Caché de departamentos](../../arquitectura/datos.md#caché-de-departamentos).
9. Responde la lista. [PublicDepartmentHandler.java · 69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepartmentHandler.java#L69)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al listar departamentos desde la ruta pública
  A["Llega la petición"] --> B{"¿Trae clientid?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿clientid se descifra?"}
  C -->|No| R400C["HTTP 400, statusCode 10"]
  C -->|Sí| D{"¿Coincide con aws.cognito.client-id?"}
  D -->|No| R400N["HTTP 400, statusCode 07"]
  D -->|Sí| E{"¿Hay conexión con la caché?"}
  E -->|No| R500C["HTTP 500, statusCode 12"]
  E -->|Sí| F{"¿La caché trae la lista?"}
  F -->|Sí| R200C["HTTP 200 con la lista de la caché"]
  F -->|"No, o su JSON no se lee"| G{"¿Existe el ítem y su JSON es válido?"}
  G -->|No| R500T["HTTP 500"]
  G -->|Sí| H{"¿Se guardó en la caché?"}
  H -->|"No, sin conexión"| R500C
  H -->|Sí| R200T["HTTP 200 con la lista de la tabla"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET /public/departments` con la cabecera `clientid` | [PublicRegionController.java · 109-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/PublicRegionController.java#L109-L117) |
| Handler | Valida `clientid` y luego hace lo mismo que la ruta sin validación | [PublicDepartmentHandler.java · 55-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepartmentHandler.java#L55-L70) |
| Descifrado | Descifra `clientid` con RSA y convierte el error de la librería en `"10"` | [RSADecryptionLibrary.java · 32-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L32-L44) |
| Error de cliente | Responde HTTP 400 con el código y el mensaje del estado `CLIENT_ID_NOT_ALLOWED` | [ClientNotAllowedException.java · 20-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/ClientNotAllowedException.java#L20-L23), [ClientNotAllowedExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/ClientNotAllowedExceptionHandler.java#L26-L35) |
| Servicios de caché | Leen y guardan la lista y convierten la falta de conexión en `DISABLED CACHE` | [DepartmentCacheService.java · 29-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/DepartmentCacheService.java#L29-L37), [SaveDepartmentCacheService.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveDepartmentCacheService.java#L30-L38) |
| DAO y repositorio de caché | Leen y escriben la clave `departments` | [DepartmentRedisDao.java · 41-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/DepartmentRedisDao.java#L41-L57), [SaveDepartmentRedisRepository.java · 37-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveDepartmentRedisRepository.java#L37-L50) |
| Servicio y repositorio de la tabla | Leen el ítem de departamentos y convierten su JSON en la lista | [DeptService.java · 36-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/DeptService.java#L36-L39), [DeptRepositoryDynamodb.java · 50-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/DeptRepositoryDynamodb.java#L50-L64) |
| Ítem de la tabla | `id` y `name`, este último con el JSON de la lista | [Region.java · 17-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/response/Region.java#L17-L33) |
| Respuesta | Cada departamento con `id` y `name` | [DepartmentData.java · 19-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/DepartmentData.java#L19-L27) |
