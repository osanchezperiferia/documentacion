---
title: Actualizar llave
summary: Actualiza una llave y completa el banco con la cuenta de pago cuando hace falta.
---
# Actualizar llave

Actualiza una llave externa. Envía la llave actual, la nueva, el nombre del comercio y datos de identidad.

`PUT /v1/key/updateKey`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `idToken` | Sí | Token para consulta de cuenta |

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `documentNumber`, `documentType`, `ipAddress`, `userAgent` | Texto | No | Datos de identidad y cabeceras |
| `key`, `keyType` | Texto | No | Llave actual |
| `newKey`, `newKeyType` | Texto | No | Llave nueva |
| `businessName`, `bankId` | Texto | No | Nombre y banco |

**Entrada · lo que recibe**

```json
{"documentNumber":"1000000001","documentType":"CC","key":"correo@ejemplo.com","keyType":"1","newKey":"3000000000","newKeyType":"2","businessName":"Comercio Ejemplo","bankId":"0023"}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | Resultado | Cuándo ocurre |
|---|---|---|
| 200 | `GeneralKeyResponse` | El cliente procesa respuesta externa |
| 200 | `X-RqUID: ERROR` | Hay fallo de cliente |

### Ejemplos

**Salida · lo que responde**

```json
{"X-RqUID":"123","KeyID":"KEY-001"}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Actualización de llave
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant P as Cuenta de pago
  participant L as Servicio de llaves
  C->>S: PUT /updateKey
  S->>P: GET si falta bankId
  S->>L: PUT con RefInfo
  L-->>S: GeneralKeyResponse
  S-->>C: Respuesta
```

**Paso a paso del diagrama**

1. El controlador delega al handler. [KeyController.java · 49-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L49-L54)
2. El handler completa banco y arma el body. [UpdateKeyHandler.java · 24-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/UpdateKeyHandler.java#L24-L37)
3. El consumidor ejecuta PUT. [UpdateKeyConsumerHttp.java · 23-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/UpdateKeyConsumerHttp.java#L23-L35)

### Flujo

```mermaid
flowchart TD
  accTitle: Flujo de actualización
  A["Recibe llave actual y nueva"] --> B{"¿Llega banco?"}
  B -->|No| C["Consulta cuenta"]
  B -->|Sí| D["Arma RefInfo"]
  C --> D --> E["PUT externo"] --> F["Devuelve respuesta"]
```

### Llamada al servicio de llaves

- **Método y URL:** `PUT` a `key.updateKeyUrl.configUrl`.
- **Cabeceras:** identidad, banco, IP, agente y propiedades de llave.
- **Qué lee de la respuesta:** `GeneralKeyResponse`.

**Estructura · lo que envía al servicio externo**

```json
{"RefInfo":[{"RefType":"1","RefId":"correo@ejemplo.com"},{"RefType":"2","RefId":"3000000000"}]}
```

[UpdateRequestBodyFactory.java · 18-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/UpdateRequestBodyFactory.java#L18-L41)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Handler | Coordina actualización | [UpdateKeyHandler.java · 17-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/UpdateKeyHandler.java#L17-L37) |