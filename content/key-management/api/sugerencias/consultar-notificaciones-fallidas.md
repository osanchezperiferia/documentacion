---
title: Consultar notificaciones fallidas
summary: Devuelve la última notificación de llave de una persona si falló.
---
# Consultar notificaciones fallidas

Busca en la tabla de notificaciones la fila de una persona y la devuelve si su aviso falló. Como la tabla guarda solo la última notificación de cada persona, la lista trae como mucho un elemento.

`GET /v1/key/save/notification/failed`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `userName` | Sí | Clave de la persona en la tabla: `documentType` y `documentNumber` pegados, como `CC1000000001`. Así la arma [Notificar llave](notificar.md#escritura-en-la-tabla-de-notificaciones) |

No lleva body ni parámetros de ruta o de consulta. [SuggestionController.java · 36-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/SuggestionController.java#L36-L40)

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | Cuerpo | Cuándo ocurre |
|---|---|---|
| 200 | Lista con una fila | La última notificación de esa persona tiene `notified` `false` |
| 200 | `[]` | No hay fila para esa persona, o su última notificación funcionó |
| 400 | — | Falta la cabecera `userName` |
| 500 | — | Falló la consulta a la tabla |

Cómo leer el resultado: una lista vacía no dice si la persona nunca notificó o si su último aviso funcionó.

### Ejemplos

**Salida · lo que responde** cuando el último aviso falló:

```json
[
  {
    "userName": "CC1000000001",
    "pswd": "3001234567",
    "pswdStatus": "201",
    "notified": "false",
    "date": "2026-01-15T10:30:00.000"
  }
]
```

Cada elemento trae la llave en `pswd`, tal como se guardó.

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de notificaciones fallidas
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant T as Tabla de notificaciones
  C->>S: GET /save/notification/failed con userName
  S->>T: Consulta por la clave userName
  alt Falla la consulta
    S-->>C: HTTP 500
  else Responde la tabla
    T-->>S: Fila de esa persona, si existe
    S-->>C: HTTP 200 con las filas que tienen notified false
  end
```

**Paso a paso del diagrama**

1. El cliente envía `userName`; el controlador lo pasa al handler. [SuggestionController.java · 36-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/SuggestionController.java#L36-L40), [SaveNotificationHandler.java · 18-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/SaveNotificationHandler.java#L18-L20)
2. El repositorio consulta la tabla por la clave `userName`. [SaveNotificationDynamoRepository.java · 54-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L54-L64)
3. Si la consulta falla, responde HTTP 500. [SaveNotificationDynamoRepository.java · 77-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L77-L80)
4. La tabla devuelve la fila de esa persona, si existe. [SaveNotificationDynamoRepository.java · 64-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L64-L66)
5. Se queda con las filas que tienen `notified` igual a `false` y las devuelve con HTTP 200. [SaveNotificationDynamoRepository.java · 67-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L67-L75), [SuggestionController.java · 36-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/SuggestionController.java#L36-L40)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar notificaciones fallidas
  A["Llega la petición"] --> B{"¿Trae userName?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C["Consulta la tabla"]
  C --> D{"¿Falló la consulta?"}
  D -->|Sí| R500["HTTP 500"]
  D -->|No| E{"¿Hay fila con notified false?"}
  E -->|Sí| R1["HTTP 200 con esa fila"]
  E -->|No| R0["HTTP 200 con lista vacía"]
```

### Lectura de la tabla de notificaciones

Ficha en el diccionario de datos: [Tabla de notificaciones](../../arquitectura/datos.md#tabla-de-notificaciones).

- **Operación:** consulta (`query`) por la clave `userName`, en la tabla de `key.notif.table-name`. [KeyParameters.java · 40-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L40-L41), [SaveNotificationDynamoRepository.java · 59-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L59-L64)
- **Filtro:** `notified` igual a `false`, aplicado en el servicio después de leer, no en la consulta. [SaveNotificationDynamoRepository.java · 67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L67)
- **Qué devuelve:** `userName`, `pswd`, `pswdStatus`, `notified` y `date`. [SaveNotificationDynamoRepository.java · 68-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L68-L74)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET` y pasa `userName` al handler | [SuggestionController.java · 36-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/SuggestionController.java#L36-L40) |
| Handler | Pide al repositorio las notificaciones fallidas | [SaveNotificationHandler.java · 18-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/SaveNotificationHandler.java#L18-L20) |
| Repositorio | Consulta la tabla y filtra por `notified` | [SaveNotificationDynamoRepository.java · 54-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L54-L81) |
| Tabla de notificaciones | Una fila por persona con el último aviso. Ver [Dónde se guarda](index.md#dónde-se-guarda) | [SaveKeyResponseEntity.java · 15-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/SaveKeyResponseEntity.java#L15-L33) |
