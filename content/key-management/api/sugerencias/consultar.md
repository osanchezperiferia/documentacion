---
title: Consultar sugerencias
summary: Obtiene sugerencias de llave usando una estrategia elegida por banco.
---
# Consultar sugerencias

Obtiene sugerencias de llave. Selecciona una estrategia por `bankId`, obtiene un token y llama el endpoint configurado para ese banco.

`POST /v1/key/suggestionKey`

## Entrada

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `bankId` | Texto | No | Selecciona la estrategia |
| `documentType`, `documentNumber`, `ipAddress` | Texto | No | Cabeceras externas |
| `customerType`, `legalDocumentNumber` | Texto | No | Datos usados por algunas estrategias |
| `tokenId` | Texto | No | Si llega, permite consultar cuenta |
| `firstName`, `lastName` | Texto | No | Datos usados por algunas estrategias |

**Entrada · lo que recibe**

```json
{"bankId":"0001","documentType":"CC","documentNumber":"1000000001","ipAddress":"0.0.0.0","tokenId":"<token>","firstName":"Ana","lastName":"Prueba"}
```

## Salida

### Respuestas

| HTTP | Resultado | Cuándo ocurre |
|---|---|---|
| 200 | `tag` | La respuesta trae contraseña o alternas |
| 200 | `errorCode`, `errorMessage` | La respuesta trae estado de error o falla el cliente |

### Ejemplos

**Salida · lo que responde**

```json
{"tag":["1234","5678"]}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de sugerencias
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant A as Autorización
  participant B as Servicio por banco
  C->>S: POST /suggestionKey
  S->>A: POST para token
  A-->>S: access_token
  S->>B: POST con token y body
  B-->>S: PswdInfo o Status
  S-->>C: tags o error
```

**Paso a paso del diagrama**

1. El controlador pasa el body al handler. [SuggestionController.java · 24-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/SuggestionController.java#L24-L28)
2. El handler selecciona estrategia por banco. [SuggestionKeyHandler.java · 29-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/SuggestionKeyHandler.java#L29-L40)
3. La estrategia obtiene token y endpoint. [BbogStrategy.java · 47-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/BbogStrategy.java#L47-L65)
4. El servicio toma contraseña y alternas de `PswdInfo`. [SuggestionKeyService.java · 32-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/SuggestionKeyService.java#L32-L63)

### Flujo

```mermaid
flowchart TD
  accTitle: Flujo de sugerencias
  A["Recibe banco"] --> B["Resuelve estrategia"] --> C["Obtiene token"] --> D["POST externo"]
  D --> E{"¿Trae error?"}
  E -->|Sí| F["Devuelve error"]
  E -->|No| G["Devuelve tags"]
```

### Llamada de autorización

- **Método y URL:** `POST` a `key.authorization.endpoint-<banco>`.
- **Cabeceras:** `Content-Type: application/x-www-form-urlencoded` y `Accept: application/json`.
- **Body:** `grant_type=client_credentials`, client id, secreto y scope.
- **Qué lee de la respuesta:** `token_type` y `access_token`.

[AuthTokenConsumerHttp.java · 37-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/AuthTokenConsumerHttp.java#L37-L64)

### Llamada al servicio por banco

- **Método y URL:** `POST` a `key.suggestion.<banco>.url`.
- **Cabeceras:** `Authorization`, `X-IBM-Client-Id`, banco, documento, IP y fecha.
- **Qué lee de la respuesta:** `PswdInfo.Pswd`, `PswdInfo.AlternatePswd` y `MsgRsHdr.Status`.

**Estructura · lo que envía al servicio externo**

```json
{"PswdInfo":{"PswdType":"4","Pswd":" "}}
```

[SuggestionKeyConsumerHttp.java · 44-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/SuggestionKeyConsumerHttp.java#L44-L67)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Resolver | Selecciona estrategia | [BankSuggestionStrategyResolver.java · 10-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/BankSuggestionStrategyResolver.java#L10-L22) |
| Cliente | Ejecuta POST con certificado | [SuggestionKeyConsumerHttp.java · 31-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/SuggestionKeyConsumerHttp.java#L31-L67) |