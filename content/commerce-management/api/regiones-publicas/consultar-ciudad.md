---
title: Consultar ciudad
summary: Recibe el código DANE de un municipio y devuelve el nombre del municipio y el de su departamento, leyendo siempre la tabla de regiones.
---
# Consultar ciudad

Recibe el código DANE de un municipio y devuelve su nombre y el de su departamento. El departamento sale de los dos primeros dígitos del código, con una lista fija del servicio; el nombre del municipio sale de la tabla de regiones. Esta ruta no usa caché ni pide `clientid`.

`GET /v1/regions/public/queryCity`

## Entrada

No lleva parámetros de ruta ni body.

### Cabeceras

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `cityid` | Cabecera | Código DANE del municipio, de cinco dígitos. Sus dos primeros dígitos son el código del departamento. Obligatoria: si falta, Micronaut responde HTTP 400 | `91001` |

[PublicRegionController.java · 139-146](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/PublicRegionController.java#L139-L146), [CommonConstant.java · 94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L94)

**Entrada · lo que recibe**

```
GET /v1/regions/public/queryCity
cityid: 91001
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Encontró el municipio. Responde `departmentName` y `cityName` |
| 400 | — | Falta la cabecera `cityid`. Responde Micronaut |
| 500 | — | `cityid` tiene menos de dos caracteres. Texto plano: `Error, please wait a few minutes before you try again.El ID de la ciudad es inválido o nulo` |
| 500 | — | Los dos primeros dígitos no son un departamento de la lista. Texto plano: `Error, please wait a few minutes before you try again.Departamento no encontrado para el código: <código>` |
| 400 | `"02"` | La tabla no tiene el ítem del departamento, falló su lectura o su texto no es un JSON válido. `message`: `ERROR FIND CITIES` |
| 500 | — | El código no está en los municipios del departamento. Texto plano: `Error, please wait a few minutes before you try again.Ciudad no encontrada en el departamento especificado` |

Los tres 500 son `IllegalArgumentException` que lanza el propio servicio; no tienen manejador, así que responde el manejador general. [PublicDepCityHandler.java · 26-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepCityHandler.java#L26-L67), [DepartmentEnum.java · 58-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/DepartmentEnum.java#L58-L64), [GeneralExceptionHandler.java · 29-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L40), [FindCitiesExceptionHandler.java · 34-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/FindCitiesExceptionHandler.java#L34-L43), [CommonState.java · 17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L17)

| Campo | Tipo | Qué es |
|---|---|---|
| `departmentName` | Texto | Nombre del departamento según la lista fija del servicio, no según la tabla. Por ejemplo, el código `11` responde `BOGOTA` y el `54`, `N. DE SANTANDER` |
| `cityName` | Texto | Nombre del municipio, tal como está en la tabla |

[DepartmentResponseDto.java · 6-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/dto/DepartmentResponseDto.java#L6-L12), [DepartmentEnum.java · 12-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/DepartmentEnum.java#L12-L44)

### Ejemplos

**Salida · lo que responde** con `cityid: 91001`:

```json
{
  "departmentName": "AMAZONAS",
  "cityName": "LETICIA"
}
```

**Salida · lo que responde** si la tabla no tiene el ítem del departamento: HTTP 400.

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
  accTitle: Consulta del nombre de un municipio y su departamento
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant T as Tabla de regiones
  C->>S: GET /v1/regions/public/queryCity con cityid
  S->>S: Toma los dos primeros dígitos y busca el departamento en la lista fija
  alt cityid corto o departamento desconocido
    S-->>C: HTTP 500
  else Departamento encontrado
    S->>T: getItem con el id del departamento en la tabla
    T-->>S: Texto con los municipios, o ninguno
    S->>S: Busca cityid en municipalities
    S-->>C: HTTP 200 con departmentName y cityName
  end
```

**Paso a paso del diagrama**

1. El cliente envía `cityid`; el controlador lo pasa al handler. [PublicRegionController.java · 139-146](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/PublicRegionController.java#L139-L146)
2. Si `cityid` tiene menos de dos caracteres, lanza un error. Si no, busca sus dos primeros dígitos en la lista fija de 33 departamentos, que asocia cada código con un nombre y con el id del ítem en la tabla. [PublicDepCityHandler.java · 28-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepCityHandler.java#L28-L33), [DepartmentEnum.java · 12-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/DepartmentEnum.java#L12-L64)
3. Con `cityid` corto o un código que no está en la lista, responde HTTP 500 del manejador general. [DepartmentEnum.java · 58-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/DepartmentEnum.java#L58-L64), [GeneralExceptionHandler.java · 29-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L40)
4. Lee de `dale-portal_regions` el ítem cuyo `id` es el de la lista, como `JSON_DEPT1` para el código `91`. No consulta la caché. [PublicDepCityHandler.java · 37-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepCityHandler.java#L37-L39), [CityService.java · 25-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CityService.java#L25-L37), [FindCitiesElasticCacheDao.java · 41-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/FindCitiesElasticCacheDao.java#L41-L62) Ficha en el diccionario de datos: [Tabla de regiones](../../arquitectura/datos.md#tabla-de-regiones).
5. Recibe el texto del atributo `name`. Si no hay ítem o la lectura falla, responde HTTP 400 con `statusCode` `"02"`. [FindCitiesElasticCacheDao.java · 50-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/FindCitiesElasticCacheDao.java#L50-L61), [CityService.java · 33-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CityService.java#L33-L37)
6. Lee el texto como JSON y recorre `municipalities` hasta encontrar un `id` igual a `cityid`. Si el texto no es JSON, responde HTTP 400 con `"02"`. Si no lo encuentra, responde HTTP 500. [PublicDepCityHandler.java · 41-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepCityHandler.java#L41-L66)
7. Responde el nombre del departamento de la lista fija y el `name` del municipio. [PublicDepCityHandler.java · 48-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepCityHandler.java#L48-L55)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar una ciudad
  A["Llega la petición"] --> B{"¿Trae cityid?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Tiene al menos dos caracteres?"}
  C -->|No| R500A["HTTP 500, El ID de la ciudad es inválido o nulo"]
  C -->|Sí| D{"¿Los dos primeros dígitos están en la lista?"}
  D -->|No| R500B["HTTP 500, Departamento no encontrado"]
  D -->|Sí| E{"¿La tabla tiene el ítem y se leyó?"}
  E -->|No| R400A["HTTP 400, statusCode 02"]
  E -->|Sí| F{"¿El texto es JSON?"}
  F -->|No| R400B["HTTP 400, statusCode 02"]
  F -->|Sí| G{"¿cityid está en municipalities?"}
  G -->|No| R500C["HTTP 500, Ciudad no encontrada"]
  G -->|Sí| R200["HTTP 200 con departmentName y cityName"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET /public/queryCity` con la cabecera `cityid` | [PublicRegionController.java · 139-146](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/PublicRegionController.java#L139-L146) |
| Handler | Valida `cityid`, ubica el departamento, lee sus municipios y busca el código | [PublicDepCityHandler.java · 26-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicDepCityHandler.java#L26-L67) |
| Lista de departamentos | 33 departamentos con código DANE, nombre e id en la tabla; un código que no está lanza `IllegalArgumentException` | [DepartmentEnum.java · 12-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/DepartmentEnum.java#L12-L64) |
| Factory | Arma el departamento con el id de la tabla | [DepartmentFactory.java · 25-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/DepartmentFactory.java#L25-L27) |
| Servicio de municipios | Lee la tabla y responde `"02"` si no hay texto | [CityService.java · 25-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CityService.java#L25-L37) |
| DAO de la tabla | Lee el ítem por id y devuelve su `name`; cualquier error lo convierte en vacío | [FindCitiesElasticCacheDao.java · 41-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/FindCitiesElasticCacheDao.java#L41-L62) |
| Respuesta | `departmentName` y `cityName` | [DepartmentResponseDto.java · 6-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/dto/DepartmentResponseDto.java#L6-L12) |
