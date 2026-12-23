---
title: Guardar aceptación de términos
summary: Guarda que una persona aceptó los términos de la llave, si no estaba guardado.
---
# Guardar aceptación de términos

Guarda que una persona aceptó los términos de la llave. Si la persona ya tenía la aceptación guardada, no hace nada: la fecha que vale es la primera.

`POST /v1/key/terms/save`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `documentNumber` | Sí | Número de documento de la persona |
| `documentType` | Sí | Tipo de documento, como `CC`. Se pasa a minúsculas antes de calcular el hash, así que `CC` y `cc` dan la misma persona |

No lleva body ni parámetros de ruta o de consulta. [TermsController.java · 20-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/TermsController.java#L20-L25)

La persona se identifica por un hash SHA-256 de `documentType` en minúsculas seguido de `documentNumber`, como `cc1000000001`. Lo calcula `SHA256EncryptionService` de la librería de cifrado, con la sal de `cipher.sha.salt` o la que trae por defecto. Si falla, responde HTTP 500. [TermsKeyHandler.java · 25-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TermsKeyHandler.java#L25-L27), [SHA256EncryptionLibrary.java · 17-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/cipher/SHA256EncryptionLibrary.java#L17-L26)

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | Cuerpo | Cuándo ocurre |
|---|---|---|
| 200 | Vacío | Se guardó la aceptación, o ya estaba guardada |
| 400 | — | Falta `documentNumber` o `documentType` |
| 500 | — | Falló el cálculo del hash |
| 500 | — | Falló la consulta o el guardado en la tabla |

Cómo leer el resultado: HTTP 200 dice que la aceptación quedó guardada, ahora o antes. Para saber cuál, usa [Consultar aceptación de términos](consultar.md) antes de guardar.

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Guardado de la aceptación de términos
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant T as Tabla de términos
  C->>S: POST /terms/save con documentNumber y documentType
  S->>S: Calcula el hash de la persona
  S->>T: Busca el hash en el índice username-index
  alt Ya existe
    S-->>C: HTTP 200 sin cambios
  else No existe
    S->>T: Guarda una fila nueva
    S-->>C: HTTP 200
  end
```

**Paso a paso del diagrama**

1. El cliente envía las dos cabeceras; el controlador las pasa al handler. [TermsController.java · 20-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/TermsController.java#L20-L25)
2. El handler calcula el hash de la persona. [TermsKeyHandler.java · 25-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TermsKeyHandler.java#L25-L27)
3. Busca el hash en el índice `username-index` y toma la primera fila. [SaveTermsDynamoRepository.java · 50-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L50-L66)
4. Si ya hay fila, responde HTTP 200 sin cambiar nada. [TermsKeyHandler.java · 29-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TermsKeyHandler.java#L29-L31), [TermsController.java · 20-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/TermsController.java#L20-L25)
5. Si no hay fila, guarda una nueva con un `id` UUID, el hash y la fecha en segundos desde 1970. [TermsKeyHandler.java · 29-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TermsKeyHandler.java#L29-L38), [SaveTermsDynamoRepository.java · 32-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L32-L48)
6. Responde HTTP 200. Si el hash, la búsqueda o el guardado fallan, responde HTTP 500, un caso que el diagrama no muestra. [TermsController.java · 20-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/TermsController.java#L20-L25), [SaveTermsDynamoRepository.java · 44-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L44-L47), [SaveTermsDynamoRepository.java · 67-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L67-L70)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al guardar la aceptación de términos
  A["Llega la petición"] --> B{"¿Trae las dos cabeceras?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se calculó el hash?"}
  C -->|No| R500H["HTTP 500"]
  C -->|Sí| D["Busca en username-index"]
  D --> E{"¿Falló la búsqueda?"}
  E -->|Sí| R500Q["HTTP 500"]
  E -->|No| F{"¿Ya existe?"}
  F -->|Sí| R200A["HTTP 200 sin cambios"]
  F -->|No| G["Guarda la fila"]
  G --> H{"¿Se guardó?"}
  H -->|No| R500P["HTTP 500"]
  H -->|Sí| R200["HTTP 200"]
```

### Escritura en la tabla de términos

Ficha en el diccionario de datos: [Tabla de términos](../../arquitectura/datos.md#tabla-de-términos).

- **Operación:** `putItem` en la tabla de `key.terms.table-name`, solo si la búsqueda no encontró a la persona. [KeyParameters.java · 37-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L37-L38), [SaveTermsDynamoRepository.java · 32-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L32-L48)
- **Lectura previa:** consulta (`query`) del índice `username-index` por el hash. [SaveTermsDynamoRepository.java · 50-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L50-L71)

| Atributo | Valor |
|---|---|
| `id` | UUID nuevo. Es la clave de la tabla |
| `username` | El hash de la persona. Es la clave del índice `username-index` |
| `dateSaveTerms` | Segundos desde 1970 en el momento del guardado |

[SaveKeyTermsEntity.java · 16-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/SaveKeyTermsEntity.java#L16-L31)

Dos peticiones al mismo tiempo para la misma persona pueden crear dos filas: la búsqueda y el guardado no son una sola operación.

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST /save` y pasa las cabeceras al handler | [TermsController.java · 20-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/TermsController.java#L20-L25) |
| Handler | Calcula el hash, busca a la persona y la guarda si no existe | [TermsKeyHandler.java · 25-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TermsKeyHandler.java#L25-L39) |
| Hash | Adaptador del puerto `SHA256Encryption` sobre la librería de cifrado | [SHA256EncryptionLibrary.java · 12-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/cipher/SHA256EncryptionLibrary.java#L12-L26) |
| Repositorio | Busca en el índice y guarda la fila | [SaveTermsDynamoRepository.java · 17-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L17-L72) |
| Tabla de términos | Una fila por persona que aceptó. Ver [Dónde se guarda](index.md#dónde-se-guarda) | [SaveKeyTermsEntity.java · 16-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/SaveKeyTermsEntity.java#L16-L31) |
