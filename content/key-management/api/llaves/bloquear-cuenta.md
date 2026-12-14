---
title: Bloquear cuenta
summary: Envía una operación de bloqueo para una llave y cuenta de comercio.
---
# Bloquear cuenta

Bloquea una cuenta asociada a una llave. Completa el banco desde la cuenta de pago cuando el body no lo informa.

`PUT /v1/key/blockAccount`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `idToken` | Sí | Token para consulta de cuenta |

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `documentNumber`, `documentType`, `ipAddress`, `userAgent` | Texto | No | Identidad y cabeceras |
| `key`, `keyType` | Texto | No | Llave a bloquear |
| `merchantId`, `actionType` | Texto | No | Identificador y estado enviados externamente |
| `bankId` | Texto | No | Banco; se obtiene si falta |

**Entrada · lo que recibe**

```json
{"documentNumber":"1000000001","documentType":"CC","key":"correo@ejemplo.com","keyType":"1","merchantId":"MERCH-001","actionType":"BLOCK"}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | Resultado | Cuándo ocurre |
|---|---|---|
| 200 | `GeneralKeyResponse` | El cliente procesa respuesta externa |
| 200 | `X-RqUID: ERROR` | El cliente falla |

### Ejemplos

**Salida · lo que responde**

```json
{"X-RqUID":"123"}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Bloqueo de cuenta
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant P as Cuenta de pago
  participant L as Servicio de llaves
  C->>S: PUT /blockAccount
  S->>P: GET si falta bankId
  S->>L: PUT con RefInfo
  L-->>S: GeneralKeyResponse
  S-->>C: Respuesta
```

**Paso a paso del diagrama**

1. El controlador delega el body. [KeyController.java · 63-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L63-L68)
2. El handler completa banco y arma `RefInfo`. [BlockAccountHandler.java · 24-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/BlockAccountHandler.java#L24-L37)
3. El consumidor ejecuta la llamada configurada. [BlockAccountConsumerHttp.java · 23-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/BlockAccountConsumerHttp.java#L23-L35)

### Flujo

```mermaid
flowchart TD
  accTitle: Flujo de bloqueo de cuenta
  A["Recibe datos"] --> B{"¿Llega banco?"}
  B -->|No| C["Consulta cuenta"]
  B -->|Sí| D["Arma body"]
  C --> D --> E["PUT externo"] --> F["Devuelve respuesta"]
```

### Llamada al servicio de llaves

- **Método y URL:** `PUT` a `key.blockKeyUrl.configUrl`.
- **Cabeceras:** identidad, banco, IP, agente y configuración.
- **Qué lee de la respuesta:** `GeneralKeyResponse`.

**Estructura · lo que envía al servicio externo**

```json
{"RefInfo":{"RefType":"1","RefId":"correo@ejemplo.com","KeyStatus":"BLOCK","MerchantId":"MERCH-001"}}
```

[BlockAccountRequestBodyFactory.java · 11-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/BlockAccountRequestBodyFactory.java#L11-L19)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Handler | Coordina el bloqueo | [BlockAccountHandler.java · 17-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/BlockAccountHandler.java#L17-L37) |