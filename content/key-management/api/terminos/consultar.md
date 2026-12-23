---
title: Consultar aceptación de términos
summary: Dice si una persona ya aceptó los términos de la llave.
---
# Consultar aceptación de términos

Dice si una persona ya tiene guardada la aceptación de los términos de la llave. La respuesta lleva su propio `code`: `200` si la tiene y `404` si no, siempre con HTTP 200.

`GET /v1/key/terms`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `documentNumber` | Sí | Número de documento de la persona |
| `documentType` | Sí | Tipo de documento, como `CC`. Se pasa a minúsculas antes de calcular el hash, así que `CC` y `cc` dan la misma persona |

No lleva body ni parámetros de ruta o de consulta. [TermsController.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/TermsController.java#L27-L32)

La persona se identifica por un hash SHA-256 de `documentType` en minúsculas seguido de `documentNumber`, como `cc1000000001`. Lo calcula `SHA256EncryptionService` de la librería de cifrado, con la sal de `cipher.sha.salt` o la que trae por defecto. Si falla, responde HTTP 500. [TermsKeyHandler.java · 25-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TermsKeyHandler.java#L25-L27), [SHA256EncryptionLibrary.java · 17-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/cipher/SHA256EncryptionLibrary.java#L17-L26)

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `code` | Cuándo ocurre |
|---|---|---|
| 200 | `200` | La persona tiene la aceptación guardada. `message`: `The user already has the key terms saved.` |
| 200 | `404` | No la tiene. `message`: `The user has not accepted the key terms.` |
| 400 | — | Falta `documentNumber` o `documentType` |
| 500 | — | Falló el cálculo del hash o la consulta a la tabla |

Cómo leer el resultado: mira `code`, no el código HTTP. La respuesta no trae la fecha de aceptación; solo queda en el log. [TermsKeyHandler.java · 46-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TermsKeyHandler.java#L46-L47)

### Ejemplos

**Salida · lo que responde** cuando la persona aceptó:

```json
{
  "code": 200,
  "message": "The user already has the key terms saved."
}
```

**Salida · lo que responde** cuando no aceptó:

```json
{
  "code": 404,
  "message": "The user has not accepted the key terms."
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de la aceptación de términos
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant T as Tabla de términos
  C->>S: GET /terms con documentNumber y documentType
  S->>S: Calcula el hash de la persona
  S->>T: Busca el hash en el índice username-index
  alt Falla
    S-->>C: HTTP 500
  else Existe
    S-->>C: HTTP 200, code 200
  else No existe
    S-->>C: HTTP 200, code 404
  end
```

**Paso a paso del diagrama**

1. El cliente envía las dos cabeceras; el controlador las pasa al handler. [TermsController.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/TermsController.java#L27-L32)
2. El handler calcula el hash de la persona. [TermsKeyHandler.java · 41-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TermsKeyHandler.java#L41-L43)
3. Busca el hash en el índice `username-index`. [SaveTermsDynamoRepository.java · 50-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L50-L66)
4. Si el hash o la búsqueda fallan, responde HTTP 500. [SaveTermsDynamoRepository.java · 67-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L67-L70)
5. Si hay fila, responde HTTP 200 con `code` `200`. [TermsKeyHandler.java · 44-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TermsKeyHandler.java#L44-L53)
6. Si no hay fila, responde HTTP 200 con `code` `404`. [TermsKeyHandler.java · 55-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TermsKeyHandler.java#L55-L61)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar la aceptación de términos
  A["Llega la petición"] --> B{"¿Trae las dos cabeceras?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se calculó el hash?"}
  C -->|No| R500H["HTTP 500"]
  C -->|Sí| D["Busca en username-index"]
  D --> E{"¿Falló la búsqueda?"}
  E -->|Sí| R500Q["HTTP 500"]
  E -->|No| F{"¿Existe?"}
  F -->|Sí| R200["code 200"]
  F -->|No| R404["code 404"]
```

### Lectura de la tabla de términos

Ficha en el diccionario de datos: [Tabla de términos](../../arquitectura/datos.md#tabla-de-términos).

- **Operación:** consulta (`query`) del índice `username-index` de la tabla de `key.terms.table-name`, por el hash; toma la primera fila. [KeyParameters.java · 37-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L37-L38), [SaveTermsDynamoRepository.java · 50-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L50-L71)
- **Qué usa:** solo si hay fila; `dateSaveTerms` va al log. [TermsKeyHandler.java · 44-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TermsKeyHandler.java#L44-L53)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET` y pasa las cabeceras al handler | [TermsController.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/TermsController.java#L27-L32) |
| Handler | Calcula el hash, busca a la persona y arma la respuesta | [TermsKeyHandler.java · 41-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TermsKeyHandler.java#L41-L61) |
| Hash | Adaptador del puerto `SHA256Encryption` sobre la librería de cifrado | [SHA256EncryptionLibrary.java · 12-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/cipher/SHA256EncryptionLibrary.java#L12-L26) |
| Repositorio | Consulta el índice `username-index` | [SaveTermsDynamoRepository.java · 50-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L50-L71) |
| Tabla de términos | Una fila por persona que aceptó. Ver [Dónde se guarda](index.md#dónde-se-guarda) | [SaveKeyTermsEntity.java · 16-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/SaveKeyTermsEntity.java#L16-L31) |
