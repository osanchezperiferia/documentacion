---
title: Guardar trazabilidad
summary: Crea una fila de trazabilidad con el usuario, banco, nombres y fecha actual.
---
# Guardar trazabilidad

Guarda una fila de trazabilidad. El servicio genera el identificador y la fecha antes de escribir DynamoDB.

`POST /v1/key/traceability/save`

## Entrada

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `userName` | Texto | No | Usuario guardado |
| `bankId` | Texto | No | Banco guardado |
| `firstName`, `lastName` | Texto | No | Nombres guardados |
| `rqId` | Texto | No | El DTO lo recibe, pero el repositorio no lo guarda |

**Entrada · lo que recibe**

```json
{"userName":"usuario.ejemplo","bankId":"0023","firstName":"Ana","lastName":"Prueba","rqId":"REQ-001"}
```

## Salida

### Respuestas

| HTTP | `code` | Cuándo ocurre |
|---|---|---|
| 200 | 200 | DynamoDB guarda la fila |
| 200 | Código de DynamoDB o 500 | Ocurre una excepción al guardar |

### Ejemplos

**Salida · lo que responde**

```json
{"code":200,"message":"Traceability saved successfully for user usuario.ejemplo"}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Guardado de trazabilidad
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant D as Tabla de trazabilidad
  C->>S: POST con datos
  S->>D: putItem con id y fecha nuevos
  D-->>S: Resultado
  S-->>C: Código y mensaje
```

**Paso a paso del diagrama**

1. El controlador recibe el body. [TraceabilityController.java · 22-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/TraceabilityController.java#L22-L26)
2. El handler delega al repositorio. [TraceabilityHandler.java · 14-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TraceabilityHandler.java#L14-L21)
3. El repositorio genera UUID, fecha y persiste la entidad. [TraceabilityDynamoRepository.java · 33-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/TraceabilityDynamoRepository.java#L33-L63)

### Flujo

```mermaid
flowchart TD
  accTitle: Flujo de guardado de trazabilidad
  A["Recibe datos"] --> B["Genera id y fecha"] --> C["Guarda tabla"]
  C --> D{"¿Falló?"}
  D -->|No| E["Devuelve 200"]
  D -->|Sí| F["Devuelve código de error"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Entidad | Declara la PK y atributos | [TraceabilityEntity.java · 16-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/TraceabilityEntity.java#L16-L34) |
| Repositorio | Guarda y arma respuesta | [TraceabilityDynamoRepository.java · 21-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/TraceabilityDynamoRepository.java#L21-L64) |