---
title: Listar municipios (pública)
summary: Valida el identificador de cliente cifrado y devuelve los municipios de un departamento desde la caché o desde la tabla de regiones.
---
# Listar municipios (pública)

Devuelve los municipios de un departamento, igual que [Listar municipios](../regiones/listar-municipios.md), pero antes exige un identificador de cliente válido. Ese identificador llega cifrado en la cabecera `clientid` y debe coincidir con el configurado en el servicio.

`GET /v1/regions/public/municipality/{departmentCode}`

## Entrada

No lleva body.

### Cabeceras

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `clientid` | Cabecera | Identificador de cliente, cifrado con RSA. Descifrado, debe ser igual al valor de `aws.cognito.client-id`. Obligatoria: si falta, Micronaut responde HTTP 400 | `<clientid cifrado con RSA>` |

`aws.cognito.client-id` no está en `application.yml`: sale de Parameter Store. [PublicRegionController.java · 76-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/PublicRegionController.java#L76-L88), [CommonConstant.java · 93](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L93), [PublicCityHandler.java · 34-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicCityHandler.java#L34-L35)

### Parámetros

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `departmentCode` | Ruta | Id del departamento en la tabla de regiones, tal como lo devuelve la [lista de departamentos](listar-departamentos.md). No es el código DANE: `05` no encuentra nada | `JSON_DEPT1` |

[carga_municipios_1.json · 6-7](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/carga_municipios_1.json#L6-L7)

**Entrada · lo que recibe**

```
GET /v1/regions/public/municipality/JSON_DEPT1
clientid: <clientid cifrado con RSA>
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Responde el texto con los municipios, de la caché o de la tabla |
| 400 | — | Falta la cabecera `clientid`. Responde Micronaut |
| 400 | `"10"` | `clientid` no se pudo descifrar. `message`: el de la librería de cifrado |
| 400 | `"07"` | `clientid` descifrado no es igual a `aws.cognito.client-id`. `message`: `CLIENT ID NOT ALLOWED` |
| 400 | `"02"` | La tabla no tiene un ítem con ese id, o falló su lectura. `message`: `ERROR FIND CITIES` |
| 500 | `"12"` | No hubo conexión con la caché al leer o al guardar los municipios. `message`: `DISABLED CACHE` |

La descripción de Swagger del controlador anuncia el código `14` para un cliente inválido, pero el código responde `"07"`. Una falla de la tabla responde `"02"`, igual que un id que no existe. [PublicCityHandler.java · 50-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicCityHandler.java#L50-L54), [CommonState.java · 17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L17), [CommonState.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L25), [ClientNotAllowedExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/ClientNotAllowedExceptionHandler.java#L26-L35), [CipherExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/CipherExceptionHandler.java#L26-L35), [FindCitiesExceptionHandler.java · 34-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/FindCitiesExceptionHandler.java#L34-L43), [CommonConstant.java · 76-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L76-L77)

El cuerpo es el texto guardado en el atributo `name` del ítem, sin transformarlo. En los datos de carga del repositorio es un JSON con la lista `municipalities`, y cada municipio trae:

| Campo | Tipo | Qué es |
|---|---|---|
| `id` | Texto | Código DANE del municipio |
| `name` | Texto | Nombre del municipio |

[PublicCityHandler.java · 55-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicCityHandler.java#L55-L65), [carga_municipios_1.json · 6-7](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/carga_municipios_1.json#L6-L7)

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
  accTitle: Consulta pública de los municipios de un departamento
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant R as Caché de municipios
  participant T as Tabla de regiones
  C->>S: GET /v1/regions/public/municipality/{departmentCode} con clientid
  S->>S: Descifra clientid y lo compara con aws.cognito.client-id
  alt No coincide
    S-->>C: HTTP 400, statusCode 07
  else Coincide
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
  end
```

**Paso a paso del diagrama**

1. El cliente envía `clientid` y el id del departamento; el controlador arma el departamento con ese id y llama al handler. [PublicRegionController.java · 76-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/PublicRegionController.java#L76-L88)
2. Descifra `clientid` con RSA y lo compara con `aws.cognito.client-id`. Si no se puede descifrar, responde HTTP 400 con `statusCode` `"10"`. [PublicCityHandler.java · 50-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicCityHandler.java#L50-L52), [RSADecryptionLibrary.java · 32-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L32-L44)
3. Si no coincide, responde HTTP 400 con `statusCode` `"07"`. [PublicCityHandler.java · 52-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicCityHandler.java#L52-L54)
4. Lee de Redis la clave `cities/<departmentCode>`. Sin conexión, responde HTTP 500 con `statusCode` `"12"`. [PublicCityHandler.java · 55-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicCityHandler.java#L55-L56), [CityRedisDao.java · 35-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/CityRedisDao.java#L35-L40), [CityCacheService.java · 28-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CityCacheService.java#L28-L36) Ficha en el diccionario de datos: [Caché de municipios](../../arquitectura/datos.md#caché-de-municipios).
5. La caché guarda el texto como una cadena JSON y el DAO la vuelve a convertir en texto. Si la clave no existe o no se puede leer, recibe nada. [CityRedisDao.java · 41-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/CityRedisDao.java#L41-L49)
6. Si no está en la caché, lee de `dale-portal_regions` el ítem cuyo `id` es `departmentCode`. [PublicCityHandler.java · 58-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicCityHandler.java#L58-L60), [FindCitiesElasticCacheDao.java · 43-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/FindCitiesElasticCacheDao.java#L43-L49) Ficha en el diccionario de datos: [Tabla de regiones](../../arquitectura/datos.md#tabla-de-regiones).
7. Toma el texto del atributo `name`. Si no hay ítem o la lectura falla, recibe nada; el error solo queda en el log. [FindCitiesElasticCacheDao.java · 50-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/FindCitiesElasticCacheDao.java#L50-L61)
8. Sin texto, responde HTTP 400 con `statusCode` `"02"`. [CityService.java · 25-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CityService.java#L25-L37)
9. Con texto, lo guarda en `cities/<departmentCode>` con el TTL de `aws.redis.ttl.regionsCacheTime`. Sin conexión, responde HTTP 500 con `statusCode` `"12"`. [PublicCityHandler.java · 62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicCityHandler.java#L62), [SaveCityRedisRepository.java · 35-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCityRedisRepository.java#L35-L47), [SaveCityCacheService.java · 28-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCityCacheService.java#L28-L36) Ficha en el diccionario de datos: [Caché de municipios](../../arquitectura/datos.md#caché-de-municipios).
10. Responde el texto tal cual. [PublicCityHandler.java · 65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicCityHandler.java#L65)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al listar municipios desde la ruta pública
  A["Llega la petición"] --> B{"¿Trae clientid?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿clientid se descifra?"}
  C -->|No| R400C["HTTP 400, statusCode 10"]
  C -->|Sí| D{"¿Coincide con aws.cognito.client-id?"}
  D -->|No| R400N["HTTP 400, statusCode 07"]
  D -->|Sí| E{"¿Hay conexión con la caché?"}
  E -->|No| R500C["HTTP 500, statusCode 12"]
  E -->|Sí| F{"¿Está en la caché?"}
  F -->|Sí| R200C["HTTP 200 con el texto de la caché"]
  F -->|No| G{"¿La tabla tiene el ítem y se leyó?"}
  G -->|No| R400T["HTTP 400, statusCode 02"]
  G -->|Sí| H{"¿Se guardó en la caché?"}
  H -->|"No, sin conexión"| R500C
  H -->|Sí| R200T["HTTP 200 con el texto de la tabla"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET /public/municipality/{departmentCode}` con la cabecera `clientid` | [PublicRegionController.java · 76-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/PublicRegionController.java#L76-L88) |
| Handler | Valida `clientid` y luego hace lo mismo que la ruta sin validación | [PublicCityHandler.java · 50-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/PublicCityHandler.java#L50-L66) |
| Descifrado | Descifra `clientid` con RSA y convierte el error de la librería en `"10"` | [RSADecryptionLibrary.java · 32-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L32-L44) |
| Error de cliente | Responde HTTP 400 con el código y el mensaje del estado `CLIENT_ID_NOT_ALLOWED` | [ClientNotAllowedException.java · 20-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/ClientNotAllowedException.java#L20-L23), [ClientNotAllowedExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/ClientNotAllowedExceptionHandler.java#L26-L35) |
| Factory y modelo | Arman el departamento solo con el id de la ruta | [DepartmentFactory.java · 25-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/DepartmentFactory.java#L25-L27), [DepartmentModel.java · 16-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/DepartmentModel.java#L16-L23) |
| Servicios de caché | Leen y guardan el texto y convierten la falta de conexión en `DISABLED CACHE` | [CityCacheService.java · 28-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CityCacheService.java#L28-L36), [SaveCityCacheService.java · 28-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCityCacheService.java#L28-L36) |
| DAO y repositorio de caché | Leen y escriben la clave `cities/<departmentCode>` | [CityRedisDao.java · 35-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/CityRedisDao.java#L35-L50), [SaveCityRedisRepository.java · 35-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCityRedisRepository.java#L35-L47) |
| Servicio de municipios | Lee la tabla y responde `"02"` si no hay texto | [CityService.java · 25-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CityService.java#L25-L37) |
| DAO de la tabla | Lee el ítem por id y devuelve su `name`; cualquier error lo convierte en vacío | [FindCitiesElasticCacheDao.java · 41-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/FindCitiesElasticCacheDao.java#L41-L62) |
| Ítem de la tabla | `id` y `name`, este último con el texto de los municipios | [Region.java · 17-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/response/Region.java#L17-L33) |
