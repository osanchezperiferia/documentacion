---
title: Consultar notificaciones fallidas
summary: Recupera los datos de notificación pendientes para un usuario.
---
# Consultar notificaciones fallidas

Recupera las filas de notificación con estado `false` para el usuario indicado.

`GET /v1/key/save/notification/failed`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `userName` | Sí | Clave de partición de la consulta |

## Salida

### Respuestas

| HTTP | Resultado | Cuándo ocurre |
|---|---|---|
| 200 | Lista de datos de llave | DynamoDB responde la consulta |
| 400 | — | Falta `userName` |

### Ejemplos

**Salida · lo que responde**

```json
[{"userName":"CC1000000001","pswd":"1234","pswdStatus":"201","notified":"false","date":"2026-12-14T10:00:00.000"}]
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de notificaciones fallidas
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant D as Tabla de notificaciones
  C->>S: GET con userName
  S->>D: Query por userName
  D-->>S: Filas
  S-->>C: Lista con notified false
```

**Paso a paso del diagrama**

1. El controlador recibe `userName`. [SuggestionController.java · 36-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/SuggestionController.java#L36-L40)
2. El handler delega al repositorio. [SaveNotificationHandler.java · 14-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/SaveNotificationHandler.java#L14-L20)
3. El repositorio filtra las filas con `notified` igual a `false`. [SaveNotificationDynamoRepository.java · 54-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L54-L75)

### Flujo

```mermaid
flowchart TD
  accTitle: Flujo de consulta de notificaciones fallidas
  A["Recibe userName"] --> B["Consulta tabla"] --> C["Filtra notified false"] --> D["Devuelve lista"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Repositorio | Consulta por clave de partición | [SaveNotificationDynamoRepository.java · 54-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L54-L80) |