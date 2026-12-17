---
title: Validar nombre del comercio
summary: Revisa si el nombre de un comercio tiene demasiadas palabras bloqueadas y responde el código 200 si se aprueba o 400 si se bloquea, siempre con HTTP 200.
---
# Validar nombre del comercio

Revisa si el nombre que propone un comercio tiene demasiadas palabras de la lista de palabras bloqueadas. Responde el código `"200"` si el nombre se aprueba y `"400"` si se bloquea. En los dos casos la respuesta HTTP es 200: el resultado va en el campo `code`.

`GET /v1/commerce/validate-name`

## Entrada

No lleva parámetros de ruta ni body.

### Cabeceras

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `commerceName` | Cabecera | Nombre del comercio que se quiere validar. Obligatoria: si falta, Micronaut responde HTTP 400. Micronaut también la acepta como `Commerce-Name`: `@Header` sin nombre busca el del parámetro y, si no está, su forma con guiones. [CommerceNameController.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceNameController.java#L21) | `Tienda Prueba` |

[CommerceNameController.java · 19-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceNameController.java#L19-L23)

**Entrada · lo que recibe**

```
GET /v1/commerce/validate-name
commerceName: Tienda Prueba
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `code` | Cuándo ocurre |
|---|---|---|
| 200 | `"200"` | El nombre se aprueba: no supera ninguno de los dos umbrales |
| 200 | `"200"` | El nombre queda vacío después de normalizarlo, por ejemplo si solo trae símbolos. No consulta la lista |
| 200 | `"200"` | La lista de palabras bloqueadas está vacía |
| 200 | `"400"` | El nombre se bloquea: supera el umbral de densidad o el de unicidad |
| 400 | — | Falta la cabecera `commerceName`. Responde Micronaut |
| 500 | — | Falló la consulta a la tabla de palabras bloqueadas. Texto plano del manejador general |

La respuesta solo trae `code`, que es texto. No lleva `statusCode` ni `message`. Los errores de Redis no cambian la respuesta: el servicio los escribe en el log y sigue. [CommerceNameValidatorHandler.java · 19-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceNameValidatorHandler.java#L19-L50), [CommerceNameResponseDto.java · 6-10](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/dto/CommerceNameResponseDto.java#L6-L10), [GeneralExceptionHandler.java · 29-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L40)

### Ejemplos

**Salida · lo que responde** cuando el nombre se aprueba:

```json
{
  "code": "200"
}
```

**Salida · lo que responde** cuando el nombre se bloquea, también con HTTP 200:

```json
{
  "code": "400"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Validación del nombre de un comercio contra la lista de palabras bloqueadas
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant R as Caché de palabras bloqueadas
  participant T as Tabla de palabras bloqueadas
  C->>S: GET /v1/commerce/validate-name con commerceName
  S->>S: Normaliza el nombre
  alt Nombre vacío después de normalizar
    S-->>C: HTTP 200, code 200
  else Nombre con texto
    S->>R: Lee COMMERCE_BLACKLIST_WORDS
    R-->>S: Lista de palabras, o vacío
    opt La caché está vacía o falló
      S->>T: Consulta la partición BLACKLIST_WORD
      T-->>S: Palabras bloqueadas
      S->>R: Guarda las palabras normalizadas con TTL
    end
    S->>S: Calcula densidad y unicidad y las compara con los umbrales
    S-->>C: HTTP 200, code 200 o 400
  end
```

**Paso a paso del diagrama**

1. El cliente envía el nombre en la cabecera `commerceName`; el controlador lo pasa al handler. [CommerceNameController.java · 19-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceNameController.java#L19-L23)
2. Normaliza el nombre: quita las tildes, borra todo lo que no sea letra, número, espacio o `@`, lo pasa a minúsculas y quita los espacios de los extremos. [CommerceNameValidatorHandler.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceNameValidatorHandler.java#L28), [TextNormalizationUtil.java · 15-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/util/TextNormalizationUtil.java#L15-L22)
3. Si el nombre queda vacío, responde `code` `"200"` sin consultar la lista. [CommerceNameValidatorHandler.java · 30-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceNameValidatorHandler.java#L30-L32)
4. Lee de Redis la clave `COMMERCE_BLACKLIST_WORDS`, un arreglo JSON de palabras. [BlacklistDictionaryHandler.java · 21-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/BlacklistDictionaryHandler.java#L21-L26), [NameCommerceRedisDao.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/NameCommerceRedisDao.java#L26-L35), [CommonConstant.java · 154](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L154) Ficha en el diccionario de datos: [Caché de palabras bloqueadas](../../arquitectura/datos.md#caché-de-palabras-bloqueadas).
5. Si la clave no existe, viene vacía, no se puede leer o Redis falla, recibe una lista vacía; el error solo queda en el log. Si trae palabras, las usa tal cual. [NameCommerceRedisDao.java · 36-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/NameCommerceRedisDao.java#L36-L39)
6. Con la lista vacía, consulta la tabla `dale-portal_commerce_name` por la partición `type` = `BLACKLIST_WORD` y lee solo el atributo `name` de cada fila. Un error aquí termina en HTTP 500. [NameCommerceRepositoryDynamoDb.java · 23-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/NameCommerceRepositoryDynamoDb.java#L23-L38), [NameCommerceEntity.java · 18-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/NameCommerceEntity.java#L18-L32), [CommonConstant.java · 155-156](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L155-L156) Ficha en el diccionario de datos: [Tabla de palabras bloqueadas](../../arquitectura/datos.md#tabla-de-palabras-bloqueadas).
7. Recibe las palabras y las normaliza con la misma regla del paso 2; descarta las que quedan vacías. [BlacklistDictionaryHandler.java · 30-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/BlacklistDictionaryHandler.java#L30-L35)
8. Guarda la lista normalizada en `COMMERCE_BLACKLIST_WORDS` con el TTL de `aws.redis.ttl.regionsCacheTime`. Si la lista está vacía no guarda nada, y cada petición vuelve a consultar la tabla. Si Redis falla, solo lo escribe en el log. [BlacklistDictionaryHandler.java · 37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/BlacklistDictionaryHandler.java#L37), [NameCommerceRedisDao.java · 42-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/NameCommerceRedisDao.java#L42-L58), [RedisParameter.java · 30-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/aws/parameter/RedisParameter.java#L30-L31) Ficha en el diccionario de datos: [Caché de palabras bloqueadas](../../arquitectura/datos.md#caché-de-palabras-bloqueadas).
9. Calcula la densidad y la unicidad del nombre (ver [Cálculo de densidad y unicidad](#cálculo-de-densidad-y-unicidad)) y las compara con `commerce.validator.density-threshold` y `commerce.validator.unique-threshold`. [CommerceNameValidatorHandler.java · 36-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceNameValidatorHandler.java#L36-L41), [CommerceNameEvaluationService.java · 16-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceNameEvaluationService.java#L16-L45), [ParametersCommerce.java · 14-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/parameter/ParametersCommerce.java#L14-L18)
10. Si supera algún umbral responde `code` `"400"`; si no, `"200"`. [CommerceNameValidatorHandler.java · 43-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceNameValidatorHandler.java#L43-L45)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al validar el nombre de un comercio
  A["Llega la petición"] --> B{"¿Trae commerceName?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C["Normaliza el nombre"]
  C --> D{"¿Queda vacío?"}
  D -->|Sí| R200A["HTTP 200, code 200"]
  D -->|No| E{"¿La caché trae palabras?"}
  E -->|Sí| H["Calcula densidad y unicidad"]
  E -->|"No, o Redis falló"| F{"¿Se pudo consultar la tabla?"}
  F -->|No| R500["HTTP 500"]
  F -->|Sí| G["Normaliza las palabras y las guarda en la caché si hay alguna"]
  G --> I{"¿La lista tiene palabras?"}
  I -->|No| R200B["HTTP 200, code 200"]
  I -->|Sí| H
  H --> J{"¿Densidad o unicidad mayor que su umbral?"}
  J -->|Sí| R200C["HTTP 200, code 400"]
  J -->|No| R200D["HTTP 200, code 200"]
```

### Cálculo de densidad y unicidad

El nombre normalizado se parte por espacios en palabras. Con esas palabras se calculan dos puntajes, entre 0 y 1:

- **Densidad:** cuántas palabras del nombre están en la lista, contando las repetidas, dividido entre el total de palabras.
- **Unicidad:** cuántas palabras distintas del nombre están en la lista, dividido entre el número de palabras distintas.

El nombre se bloquea si la densidad es **mayor** que `commerce.validator.density-threshold` o si la unicidad es **mayor** que `commerce.validator.unique-threshold`. Un puntaje igual al umbral no bloquea. Las dos propiedades no están en `application.yml`: salen de Parameter Store. [CommerceNameEvaluationService.java · 21-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceNameEvaluationService.java#L21-L40), [TextNormalizationUtil.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/util/TextNormalizationUtil.java#L24-L27)

Ejemplo con datos ficticios: la lista bloquea la palabra `apuestas` y los umbrales son 0.4 para densidad y 0.5 para unicidad.

| Paso | Valor |
|---|---|
| Nombre recibido | `Casa Apuestas apuestas Juan` |
| Nombre normalizado | `casa apuestas apuestas juan` |
| Palabras | `casa`, `apuestas`, `apuestas`, `juan`: 4 |
| Palabras en la lista | `apuestas` dos veces: 2 |
| Densidad | 2 / 4 = 0.5 |
| Palabras distintas | `casa`, `apuestas`, `juan`: 3 |
| Palabras distintas en la lista | `apuestas`: 1 |
| Unicidad | 1 / 3 = 0.33 |
| Resultado | 0.5 es mayor que 0.4: se bloquea, `code` `"400"` |

Lo que conviene saber de la comparación:

- La comparación es palabra por palabra. Una entrada de la lista con espacios, como una frase de dos palabras, nunca coincide con nada.
- La normalización borra los guiones y demás símbolos sin dejar espacio. `Mega-Apuestas` queda como `megaapuestas`, una sola palabra.
- Las tildes se quitan en los dos lados: `Apuéstas` y `apuestas` coinciden. [TextNormalizationUtil.java · 19-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/util/TextNormalizationUtil.java#L19-L21)
- El nombre llega en una cabecera HTTP, y el servidor HTTP lee cada byte como un carácter ISO-8859-1. Por eso la tilde solo se quita si el cliente envía el nombre en Latin-1. En UTF-8 la `é` llega deformada como `Ã©` y no coincide.

[CommerceNameEvaluationService.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceNameEvaluationService.java#L26-L35), [TextNormalizationUtil.java · 8-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/util/TextNormalizationUtil.java#L8-L22)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET /validate-name` con la cabecera `commerceName` | [CommerceNameController.java · 19-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceNameController.java#L19-L23) |
| Handler | Normaliza el nombre, obtiene la lista, pide la evaluación y arma `code` | [CommerceNameValidatorHandler.java · 14-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceNameValidatorHandler.java#L14-L51) |
| Normalización | Quita tildes y símbolos, pasa a minúsculas y cuenta palabras | [TextNormalizationUtil.java · 6-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/util/TextNormalizationUtil.java#L6-L28) |
| Diccionario | Toma la lista de la caché o, si está vacía, de la tabla, y la deja en la caché | [BlacklistDictionaryHandler.java · 21-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/BlacklistDictionaryHandler.java#L21-L42) |
| DAO de caché | Lee y guarda `COMMERCE_BLACKLIST_WORDS`; sus errores solo van al log | [NameCommerceRedisDao.java · 26-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/NameCommerceRedisDao.java#L26-L58) |
| Repositorio | Consulta la partición `BLACKLIST_WORD` de la tabla | [NameCommerceRepositoryDynamoDb.java · 23-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/NameCommerceRepositoryDynamoDb.java#L23-L38) |
| Tabla de palabras bloqueadas | `dale-portal_commerce_name`, con llave `type` y `name`. Ver [Tabla de palabras bloqueadas](../../arquitectura/datos.md#tabla-de-palabras-bloqueadas) | [NameCommerceEntity.java · 18-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/NameCommerceEntity.java#L18-L32), [CommonConstant.java · 156](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L156) |
| Evaluación | Calcula densidad y unicidad y las compara con los umbrales | [CommerceNameEvaluationService.java · 16-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceNameEvaluationService.java#L16-L45) |
| Parámetros | Cargan los dos umbrales | [ParametersCommerce.java · 14-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/parameter/ParametersCommerce.java#L14-L18) |
