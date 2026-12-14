---
title: Eliminar llave
summary: Elimina una llave externa usando identificación, banco y la llave indicada.
---
# Eliminar llave

Elimina una llave en el servicio configurado. Completa el banco con la cuenta de pago si el body no lo trae.

`PUT /v1/key/deleteKey`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `idToken` | Sí | Token para consulta de cuenta |

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `documentNumber`, `documentType`, `ipAddress`, `userAgent` | Texto | No | Identidad y cabeceras |
| `key`, `keyType` | Texto | No | Llave que se elimina |
| `bankId` | Texto | No | Banco; se obtiene si falta |

**Entrada · lo que recibe**

```json
{"documentNumber":"1000000001","documentType":"CC","key":"correo@ejemplo.com","keyType":"1","bankId":"0023"}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | Resultado | Cuándo ocurre |
|---|---|---|
| 200 | `GeneralKeyResponse` | Llega la respuesta externa |
| 200 | `X-RqUID: ERROR` | Falla cliente externo |

### Ejemplos

**Salida · lo que responde**

```json
{"X-RqUID":"123"}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Eliminación de llave
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant P as Cuenta de pago
  participant L as Servicio de llaves
  C->>S: PUT /deleteKey
  S->>P: GET si falta bankId
  S->>L: PUT con RefInfo
  L-->>S: GeneralKeyResponse
  S-->>C: Respuesta
```

**Paso a paso del diagrama**

1. El controlador recibe token y body. [KeyController.java · 56-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L56-L61)
2. El handler completa banco y body de borrado. [AccountDeleteHandler.java · 24-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/AccountDeleteHandler.java#L24-L38)
3. El cliente llama la URL de borrado. [AccountDeleteConsumerHttp.java · 23-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/AccountDeleteConsumerHttp.java#L23-L35)

### Flujo

```mermaid
flowchart TD
  accTitle: Flujo de eliminación
  A["Recibe llave"] --> B{"¿Llega banco?"}
  B -->|No| C["Consulta cuenta"]
  B -->|Sí| D["Arma RefInfo"]
  C --> D --> E["PUT externo"] --> F["Devuelve respuesta"]
```

### Llamada al servicio de llaves

- **Método y URL:** `PUT` a `key.accountDelete.configUrl`.
- **Cabeceras:** identidad, banco, IP, agente y configuración.
- **Qué lee de la respuesta:** `GeneralKeyResponse`.

**Estructura · lo que envía al servicio externo**

```json
{"RefInfo":{"RefType":"1","RefId":"correo@ejemplo.com"}}
```

[BlockAccountRequestBodyFactory.java · 22-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/BlockAccountRequestBodyFactory.java#L22-L29)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Handler | Coordina eliminación | [AccountDeleteHandler.java · 17-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/AccountDeleteHandler.java#L17-L38) |