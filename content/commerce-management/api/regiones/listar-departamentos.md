---
title: Listar departamentos
summary: Devuelve la lista de departamentos de Colombia desde la caché o, si no está, desde la tabla de regiones, y la deja en la caché.
---
# Listar departamentos

Devuelve la lista de departamentos de Colombia, cada uno con su id y su nombre. Primero la busca en la caché; si no está, la lee de la tabla de regiones y la deja en la caché para las siguientes consultas. El id de cada departamento es el que pide [Listar municipios](listar-municipios.md).

`GET /v1/regions/departments`

## Entrada

No lleva cabeceras propias, parámetros ni body. La versión con validación de cliente es [Listar departamentos (pública)](../regiones-publicas/listar-departamentos.md).

**Entrada · lo que recibe**

```
GET /v1/regions/departments
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Responde la lista de departamentos, de la caché o de la tabla |
| 500 | `"12"` | No hubo conexión con la caché al leer o al guardar la lista. `message`: `DISABLED CACHE` |
| 500 | — | La tabla no tiene el ítem de departamentos, su atributo `name` no es un JSON válido o falló la lectura. Texto plano del manejador general |

[DepartmentCacheService.java · 29-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/DepartmentCacheService.java#L29-L37), [SaveDepartmentCacheService.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveDepartmentCacheService.java#L30-L38), [DataCommerceExceptionHandler.java · 26-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/DataCommerceExceptionHandler.java#L26-L36), [DeptRepositoryDynamodb.java · 50-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/DeptRepositoryDynamodb.java#L50-L64), [GeneralExceptionHandler.java · 29-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L40)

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

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de la lista de departamentos
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant R as Caché de departamentos
  participant T as Tabla de regiones
  C->>S: GET /v1/regions/departments
  S->>R: Lee la clave departments
  R-->>S: Lista de departamentos, o vacío
  opt La caché está vacía
    S->>T: getItem con el id de aws.dynamodb.table.department.id
    T-->>S: Ítem con la lista en el atributo name
    S->>R: Guarda la lista con TTL
  end
  S-->>C: HTTP 200 con la lista
```

**Paso a paso del diagrama**

1. El cliente pide la lista; el controlador llama al handler. [RegionController.java · 103-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/RegionController.java#L103-L110)
2. Lee de Redis la clave `departments`. Sin conexión, responde HTTP 500 con `statusCode` `"12"`. [DeptHandler.java · 53-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/DeptHandler.java#L53-L55), [DepartmentRedisDao.java · 41-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/DepartmentRedisDao.java#L41-L46), [CommonConstant.java · 91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L91) Ficha en el diccionario de datos: [Caché de departamentos](../../arquitectura/datos.md#caché-de-departamentos).
3. Si la clave no existe o su JSON no se puede leer, recibe una lista vacía. [DepartmentRedisDao.java · 47-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/DepartmentRedisDao.java#L47-L56)
4. Con la lista vacía, lee de `dale-portal_regions` el ítem cuyo `id` es el valor de `aws.dynamodb.table.department.id`, que `application.yml` fija en `JSON_DEPT_COLOMBIA`. [DeptHandler.java · 56-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/DeptHandler.java#L56-L58), [DeptRepositoryDynamodb.java · 32-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/DeptRepositoryDynamodb.java#L32-L33), [DeptRepositoryDynamodb.java · 53-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/DeptRepositoryDynamodb.java#L53-L57), [application.yml · 37-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L37-L39), [CommonConstant.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L21) Ficha en el diccionario de datos: [Tabla de regiones](../../arquitectura/datos.md#tabla-de-regiones).
5. El atributo `name` del ítem es un texto JSON con la forma `{"departments":[{"id":...,"name":...}]}`. Lo convierte en la lista de departamentos. Si el ítem no existe o el JSON no es válido, responde HTTP 500. [DeptRepositoryDynamodb.java · 58-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/DeptRepositoryDynamodb.java#L58-L63), [Region.java · 17-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/response/Region.java#L17-L33), [DepartmentStructure.java · 14-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dto/DepartmentStructure.java#L14-L17), [Department.java · 15-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dto/Department.java#L15-L23)
6. Guarda la lista como JSON en la clave `departments` con el TTL de `aws.redis.ttl.regionsCacheTime`. Sin conexión, responde HTTP 500 con `statusCode` `"12"`. [DeptHandler.java · 60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/DeptHandler.java#L60), [SaveDepartmentRedisRepository.java · 37-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveDepartmentRedisRepository.java#L37-L50), [RedisParameter.java · 30-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/aws/parameter/RedisParameter.java#L30-L31) Ficha en el diccionario de datos: [Caché de departamentos](../../arquitectura/datos.md#caché-de-departamentos).
7. Responde la lista. [DeptHandler.java · 64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/DeptHandler.java#L64)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al listar departamentos
  A["Llega la petición"] --> B{"¿Hay conexión con la caché?"}
  B -->|No| R500C["HTTP 500, statusCode 12"]
  B -->|Sí| C{"¿La caché trae la lista?"}
  C -->|Sí| R200C["HTTP 200 con la lista de la caché"]
  C -->|"No, o su JSON no se lee"| D{"¿Existe el ítem y su JSON es válido?"}
  D -->|No| R500T["HTTP 500"]
  D -->|Sí| E{"¿Se guardó en la caché?"}
  E -->|"No, sin conexión"| R500C
  E -->|Sí| R200T["HTTP 200 con la lista de la tabla"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET /departments` | [RegionController.java · 103-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/RegionController.java#L103-L110) |
| Handler | Busca en la caché y, si está vacía, lee la tabla y guarda la lista | [DeptHandler.java · 53-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/DeptHandler.java#L53-L65) |
| Servicios de caché | Leen y guardan la lista y convierten la falta de conexión en `DISABLED CACHE` | [DepartmentCacheService.java · 29-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/DepartmentCacheService.java#L29-L37), [SaveDepartmentCacheService.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveDepartmentCacheService.java#L30-L38) |
| DAO y repositorio de caché | Leen y escriben la clave `departments` | [DepartmentRedisDao.java · 41-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/DepartmentRedisDao.java#L41-L57), [SaveDepartmentRedisRepository.java · 37-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveDepartmentRedisRepository.java#L37-L50) |
| Servicio y repositorio de la tabla | Leen el ítem de departamentos y convierten su JSON en la lista | [DeptService.java · 36-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/DeptService.java#L36-L39), [DeptRepositoryDynamodb.java · 50-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/DeptRepositoryDynamodb.java#L50-L64) |
| Ítem de la tabla | `id` y `name`, este último con el JSON de la lista | [Region.java · 17-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/response/Region.java#L17-L33) |
| Estructura del JSON | `departments`, una lista de `id` y `name` | [DepartmentStructure.java · 14-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dto/DepartmentStructure.java#L14-L17), [Department.java · 15-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dto/Department.java#L15-L23) |
| Respuesta | Cada departamento con `id` y `name` | [DepartmentData.java · 19-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/DepartmentData.java#L19-L27) |
