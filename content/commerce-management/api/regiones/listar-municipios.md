---
title: Listar municipios
summary: Devuelve los municipios de un departamento desde la caché o, si no están, desde la tabla de regiones, y los deja en la caché.
---
# Listar municipios

Devuelve los municipios de un departamento, cada uno con su código DANE y su nombre. Primero los busca en la caché; si no están, los lee de la tabla de regiones y los deja en la caché. El departamento se pide con el id que devuelve [Listar departamentos](listar-departamentos.md).

`GET /v1/regions/municipality/{departmentCode}`

## Entrada

No lleva cabeceras propias ni body. La versión con validación de cliente es [Listar municipios (pública)](../regiones-publicas/listar-municipios.md).

### Parámetros

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `departmentCode` | Ruta | Id del departamento en la tabla de regiones, tal como lo devuelve la lista de departamentos. No es el código DANE: `05` no encuentra nada | `JSON_DEPT1` |

[RegionController.java · 76-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/RegionController.java#L76-L83), [carga_municipios_1.json · 6-7](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/carga_municipios_1.json#L6-L7)

**Entrada · lo que recibe**

```
GET /v1/regions/municipality/JSON_DEPT1
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Responde el texto con los municipios, de la caché o de la tabla |
| 400 | `"02"` | La tabla no tiene un ítem con ese id, o falló su lectura. `message`: `ERROR FIND CITIES` |
| 500 | `"12"` | No hubo conexión con la caché al leer o al guardar los municipios. `message`: `DISABLED CACHE` |

Una falla de la tabla también responde `"02"`, igual que un id que no existe: el DAO captura cualquier error, lo escribe en el log y devuelve vacío. [FindCitiesElasticCacheDao.java · 41-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/FindCitiesElasticCacheDao.java#L41-L62), [CityService.java · 25-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CityService.java#L25-L37), [FindCitiesExceptionHandler.java · 34-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/FindCitiesExceptionHandler.java#L34-L43), [CommonState.java · 17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L17), [CityCacheService.java · 28-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CityCacheService.java#L28-L36), [SaveCityCacheService.java · 28-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCityCacheService.java#L28-L36)

El cuerpo es el texto guardado en el atributo `name` del ítem, sin transformarlo. En los datos de carga del repositorio es un JSON con la lista `municipalities`, y cada municipio trae:

| Campo | Tipo | Qué es |
|---|---|---|
| `id` | Texto | Código DANE del municipio |
| `name` | Texto | Nombre del municipio |

[CityHandler.java · 40-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CityHandler.java#L40-L52), [carga_municipios_1.json · 6-7](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/carga_municipios_1.json#L6-L7)

### Ejemplos

**Salida · lo que responde** (recortada):

```json
{
  "municipalities": [
    {
      "id": "91001",
      "name": "LETICIA"
    },
    {
      "id": "91263",
      "name": "EL ENCANTO"
    }
  ]
}
```

**Salida · lo que responde** con un id que no existe: HTTP 400.

```json
{
  "statusCode": "02",
  "message": "ERROR FIND CITIES"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de los municipios de un departamento
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant R as Caché de municipios
  participant T as Tabla de regiones
  C->>S: GET /v1/regions/municipality/{departmentCode}
  S->>R: Lee la clave cities/{departmentCode}
  R-->>S: Texto de los municipios, o ninguno
  opt No está en la caché
    S->>T: getItem con id = departmentCode
    T-->>S: Ítem con los municipios en el atributo name, o ninguno
    alt No hay ítem o falló la lectura
      S-->>C: HTTP 400, statusCode 02
    else Hay ítem
      S->>R: Guarda el texto con TTL
    end
  end
  S-->>C: HTTP 200 con el texto de los municipios
```

**Paso a paso del diagrama**

1. El cliente pide los municipios; el controlador arma el departamento con el id de la ruta y llama al handler. [RegionController.java · 76-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/RegionController.java#L76-L83), [DepartmentFactory.java · 25-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/DepartmentFactory.java#L25-L27)
2. Lee de Redis la clave `cities/<departmentCode>`. Sin conexión, responde HTTP 500 con `statusCode` `"12"`. [CityHandler.java · 41-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CityHandler.java#L41-L42), [CityRedisDao.java · 35-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/CityRedisDao.java#L35-L40), [CommonConstant.java · 92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L92) Ficha en el diccionario de datos: [Caché de municipios](../../arquitectura/datos.md#caché-de-municipios).
3. La caché guarda el texto como una cadena JSON y el DAO la vuelve a convertir en texto. Si la clave no existe o no se puede leer, recibe nada. [CityRedisDao.java · 41-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/CityRedisDao.java#L41-L49)
4. Si no está en la caché, lee de `dale-portal_regions` el ítem cuyo `id` es `departmentCode`. [CityHandler.java · 44-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CityHandler.java#L44-L46), [FindCitiesElasticCacheDao.java · 43-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/FindCitiesElasticCacheDao.java#L43-L49), [CommonConstant.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L21) Ficha en el diccionario de datos: [Tabla de regiones](../../arquitectura/datos.md#tabla-de-regiones).
5. Toma el texto del atributo `name`. Si no hay ítem o la lectura falla, recibe nada. [FindCitiesElasticCacheDao.java · 50-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/FindCitiesElasticCacheDao.java#L50-L61), [Region.java · 17-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/response/Region.java#L17-L33)
6. Sin texto, responde HTTP 400 con `statusCode` `"02"`. [CityService.java · 25-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CityService.java#L25-L37)
7. Con texto, lo guarda en `cities/<departmentCode>` con el TTL de `aws.redis.ttl.regionsCacheTime`. Sin conexión, responde HTTP 500 con `statusCode` `"12"`. [CityHandler.java · 48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CityHandler.java#L48), [SaveCityRedisRepository.java · 35-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCityRedisRepository.java#L35-L47), [RedisParameter.java · 30-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/aws/parameter/RedisParameter.java#L30-L31) Ficha en el diccionario de datos: [Caché de municipios](../../arquitectura/datos.md#caché-de-municipios).
8. Responde el texto tal cual. [CityHandler.java · 51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CityHandler.java#L51)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al listar los municipios de un departamento
  A["Llega la petición"] --> B{"¿Hay conexión con la caché?"}
  B -->|No| R500C["HTTP 500, statusCode 12"]
  B -->|Sí| C{"¿Está en la caché?"}
  C -->|Sí| R200C["HTTP 200 con el texto de la caché"]
  C -->|No| D{"¿La tabla tiene el ítem y se leyó?"}
  D -->|No| R400["HTTP 400, statusCode 02"]
  D -->|Sí| E{"¿Se guardó en la caché?"}
  E -->|"No, sin conexión"| R500C
  E -->|Sí| R200T["HTTP 200 con el texto de la tabla"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET /municipality/{departmentCode}` | [RegionController.java · 76-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/RegionController.java#L76-L83) |
| Factory y modelo | Arman el departamento solo con el id de la ruta | [DepartmentFactory.java · 25-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/DepartmentFactory.java#L25-L27), [DepartmentData.java · 19-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/DepartmentData.java#L19-L27), [DepartmentModel.java · 16-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/DepartmentModel.java#L16-L23) |
| Handler | Busca en la caché y, si no está, lee la tabla y guarda el texto | [CityHandler.java · 40-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CityHandler.java#L40-L52) |
| Servicios de caché | Leen y guardan el texto y convierten la falta de conexión en `DISABLED CACHE` | [CityCacheService.java · 28-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CityCacheService.java#L28-L36), [SaveCityCacheService.java · 28-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCityCacheService.java#L28-L36) |
| DAO y repositorio de caché | Leen y escriben la clave `cities/<departmentCode>` | [CityRedisDao.java · 35-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/CityRedisDao.java#L35-L50), [SaveCityRedisRepository.java · 35-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCityRedisRepository.java#L35-L47) |
| Servicio de municipios | Lee la tabla y responde `"02"` si no hay texto | [CityService.java · 25-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CityService.java#L25-L37) |
| DAO de la tabla | Lee el ítem por id y devuelve su `name`; cualquier error lo convierte en vacío. Su traza lo marca como `RedisClient`, aunque lee DynamoDB | [FindCitiesElasticCacheDao.java · 41-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/FindCitiesElasticCacheDao.java#L41-L62) |
| Ítem de la tabla | `id` y `name`, este último con el texto de los municipios | [Region.java · 17-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/response/Region.java#L17-L33) |
