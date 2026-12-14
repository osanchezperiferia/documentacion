---
title: Notificar llave
summary: Notifica una llave al servicio seleccionado por banco y guarda el resultado.
---
# Notificar llave

Notifica una contraseña y su estado. Si el servicio externo informa error, guarda la notificación como pendiente. Si no, la guarda como completada.

`POST /v1/key/notificationKey`

## Entrada

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `bankId`, `documentType`, `documentNumber`, `ipAddress` | Texto | No | Selección y cabeceras |
| `tokenId` | Texto | No | Consulta opcional de cuenta |
| `firstName`, `lastName` | Texto | No | Datos para algunas estrategias |
| `pswd`, `pswdStatus` | Texto | No | Contraseña y estado enviados externamente |

**Entrada · lo que recibe**

```json
{"bankId":"0001","documentType":"CC","documentNumber":"1000000001","ipAddress":"0.0.0.0","pswd":"1234","pswdStatus":"201"}
```

## Salida

### Respuestas

| HTTP | Resultado | Cuándo ocurre |
|---|---|---|
| 200 | `code: "200"` | No hay `errorCode` externo |
| 200 | `code`, `errorMessage` | El servicio externo informa error |

### Ejemplos

**Salida · lo que responde**

```json
{"code":"200"}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Notificación de llave
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant A as Autorización
  participant B as Servicio por banco
  participant D as Tabla de notificaciones
  C->>S: POST /notificationKey
  S->>A: POST para token
  S->>B: PUT con contraseña
  B-->>S: Respuesta
  S->>D: Guarda resultado
  S-->>C: Código y error opcional
```

**Paso a paso del diagrama**

1. El controlador entrega el body. [SuggestionController.java · 30-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/SuggestionController.java#L30-L34)
2. El handler llama servicio y guarda según el error. [NotificationKeyHandler.java · 35-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/NotificationKeyHandler.java#L35-L61)
3. El repositorio escribe la fila. [SaveNotificationDynamoRepository.java · 33-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L33-L51)

### Flujo

```mermaid
flowchart TD
  accTitle: Flujo de notificación
  A["Recibe contraseña"] --> B["Obtiene token"] --> C["PUT externo"]
  C --> D{"¿Hay error?"}
  D -->|Sí| E["Guarda pendiente y devuelve error"]
  D -->|No| F["Guarda completada y devuelve 200"]
```

### Llamada al servicio por banco

- **Método y URL:** `PUT` a `key.suggestion.<banco>.url`.
- **Cabeceras:** `Authorization`, `X-IBM-Client-Id`, documento, IP, banco y fecha.
- **Qué lee de la respuesta:** `MsgRsHdr.Status`; también reconoce `httpCode` y `httpMessage` en respuestas no compatibles.

**Estructura · lo que envía al servicio externo**

```json
{"PswdInfo":{"PswdType":"4","Pswd":"1234","PswdStatus":"ACTIVA"}}
```

[NotificationKeyConsumerHttp.java · 45-125](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/NotificationKeyConsumerHttp.java#L45-L125)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Handler | Guarda según respuesta | [NotificationKeyHandler.java · 26-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/NotificationKeyHandler.java#L26-L68) |
| Repositorio | Persiste resultado | [SaveNotificationDynamoRepository.java · 21-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L21-L80) |