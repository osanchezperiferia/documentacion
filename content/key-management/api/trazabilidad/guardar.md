---
title: Guardar trazabilidad
summary: Guarda un registro de quién hizo una operación en la tabla de trazabilidad.
---
# Guardar trazabilidad

Guarda un registro con el usuario, el banco y el nombre de quien hizo una operación. Cada llamada crea una fila nueva. Los errores de la tabla no dan HTTP 500: vuelven en el cuerpo con HTTP 200.

`POST /v1/key/traceability/save`

## Entrada

No lleva cabeceras propias ni parámetros de ruta o de consulta.

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `userName` | Texto | No | Usuario que hizo la operación. Se guarda y va en el mensaje de la respuesta |
| `bankId` | Texto | No | Código del banco. Solo se guarda |
| `firstName` | Texto | No | Nombre. Solo se guarda |
| `lastName` | Texto | No | Apellido. Solo se guarda |
| `rqId` | Texto | No | Se acepta pero no se usa ni se guarda |

El servicio no valida el contenido de ningún campo: un body vacío (`{}`) también crea una fila. [TraceabilityRequestDto.java · 13-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/model/dto/TraceabilityRequestDto.java#L13-L17)

**Entrada · lo que recibe**

```json
{
  "userName": "usuario.prueba",
  "bankId": "0023",
  "firstName": "Ana",
  "lastName": "Prueba",
  "rqId": "REQ-001"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `code` | Cuándo ocurre |
|---|---|---|
| 200 | `200` | Se guardó. `message`: `Traceability saved successfully for user <userName>` |
| 200 | El código HTTP que devolvió DynamoDB | DynamoDB rechazó el guardado. `message`: el error de DynamoDB |
| 200 | `500` | Otro fallo al guardar. `message`: el del error |
| 400 | — | La petición llegó sin body |

Cómo leer el resultado: mira `code`, no el código HTTP. Solo `200` dice que la fila quedó guardada.

### Ejemplos

**Salida · lo que responde** cuando se guarda:

```json
{
  "code": 200,
  "message": "Traceability saved successfully for user usuario.prueba"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Guardado de trazabilidad
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant T as Tabla de trazabilidad
  C->>S: POST /traceability/save con los datos
  S->>T: Guarda una fila con un id nuevo
  alt Se guardó
    S-->>C: HTTP 200, code 200
  else Falló
    S-->>C: HTTP 200, code del error
  end
```

**Paso a paso del diagrama**

1. El cliente envía el body; el controlador lo pasa al handler, que llama al repositorio. [TraceabilityController.java · 22-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/TraceabilityController.java#L22-L26), [TraceabilityHandler.java · 18-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TraceabilityHandler.java#L18-L21)
2. El repositorio arma la fila con un `id` UUID y la fecha actual, y la guarda con `putItem`. [TraceabilityDynamoRepository.java · 34-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/TraceabilityDynamoRepository.java#L34-L47)
3. Si DynamoDB rechaza el guardado, responde su código y su mensaje. [TraceabilityDynamoRepository.java · 49-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/TraceabilityDynamoRepository.java#L49-L51)
4. Si falla por otro motivo, responde `code` `500`. [TraceabilityDynamoRepository.java · 53-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/TraceabilityDynamoRepository.java#L53-L56)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al guardar trazabilidad
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C["Guarda la fila"]
  C --> D{"¿Cómo terminó?"}
  D -->|"Guardada"| R200["code 200"]
  D -->|"Error de DynamoDB"| RDB["code de DynamoDB"]
  D -->|"Otro fallo"| R500["code 500"]
```

### Escritura en la tabla de trazabilidad

Ficha en el diccionario de datos: [Tabla de trazabilidad](../../arquitectura/datos.md#tabla-de-trazabilidad).

- **Operación:** `putItem` en la tabla de `key.traceability.table-name`. [KeyParameters.java · 43-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L43-L44), [TraceabilityDynamoRepository.java · 45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/TraceabilityDynamoRepository.java#L45)

| Atributo | Valor |
|---|---|
| `id` | UUID nuevo. Es la clave de la tabla |
| `userName` | Body: `userName`. Es la clave del índice `username-index` |
| `bankId` | Body: `bankId` |
| `firstName` | Body: `firstName` |
| `lastName` | Body: `lastName` |
| `date` | Fecha y hora del guardado, `yyyy-MM-dd'T'HH:mm:ss.SSS` |

[TraceabilityDynamoRepository.java · 36-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/TraceabilityDynamoRepository.java#L36-L43), [TraceabilityEntity.java · 16-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/TraceabilityEntity.java#L16-L34)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST /save` y pasa el body al handler | [TraceabilityController.java · 22-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/TraceabilityController.java#L22-L26) |
| Handler | Pasa el body al repositorio | [TraceabilityHandler.java · 18-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TraceabilityHandler.java#L18-L21) |
| Repositorio | Guarda la fila y convierte los errores en `code` | [TraceabilityDynamoRepository.java · 34-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/TraceabilityDynamoRepository.java#L34-L64) |
| Tabla de trazabilidad | Una fila por llamada. Ver [Dónde se guarda](index.md#dónde-se-guarda) | [TraceabilityEntity.java · 16-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/TraceabilityEntity.java#L16-L34) |
