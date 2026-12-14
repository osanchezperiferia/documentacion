---
title: Consultar llave
summary: Consulta una llave con su tipo, IP y agente de usuario.
---
# Consultar llave

Consulta una llave enviando sus datos como cabeceras al servicio configurado.

`POST /v1/key`

## Entrada

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `key`, `keyType` | Texto | No | Llave y tipo enviados como `X-RefId` y `X-RefType` |
| `ipAddress`, `userAgent` | Texto | No | Cabeceras de la llamada externa |

**Entrada · lo que recibe**

```json
{"key":"correo@ejemplo.com","keyType":"1","ipAddress":"0.0.0.0","userAgent":"Mozilla/5.0"}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | Resultado | Cuándo ocurre |
|---|---|---|
| 200 | `GeneralKeyResponse` | El cliente recibe y lee la respuesta |
| 200 | `X-RqUID: ERROR` | Falla la llamada o la respuesta |

### Ejemplos

**Salida · lo que responde**

```json
{"KeyID":"KEY-001","KeyType":"1","BankId":"0023"}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de llave
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant L as Servicio de llaves
  C->>S: POST /v1/key
  S->>L: GET con cabeceras
  L-->>S: GeneralKeyResponse
  S-->>C: Respuesta
```

**Paso a paso del diagrama**

1. El controlador entrega el body al handler. [KeyController.java · 43-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L43-L47)
2. La factory forma las cabeceras con llave, IP y agente. [KeyRequestHeadersFactory.java · 56-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L56-L71)
3. El cliente ejecuta GET a la URL configurada. [KeyInquiryConsumerHttp.java · 22-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/KeyInquiryConsumerHttp.java#L22-L30)

### Flujo

```mermaid
flowchart TD
  accTitle: Flujo de consulta de llave
  A["Recibe llave"] --> B["Arma cabeceras"] --> C["GET externo"]
  C --> D{"¿Respuesta válida?"}
  D -->|Sí| E["Devuelve datos"]
  D -->|No| F["Devuelve ERROR"]
```

### Llamada al servicio de llaves

- **Método y URL:** `GET` a `key.inquiry.configUrl`.
- **Cabeceras:** `X-RefType`, `X-RefId`, `X-RqUID`, `X-ClientDt`, `User-Agent`, `X-IPAddr`, `X-API-Key`, `X-Apigw-Api-Id` y `Content-Type`.
- **Body:** no lleva.
- **Qué lee de la respuesta:** `GeneralKeyResponse`.

[KeyInquiryConsumerHttp.java · 17-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/KeyInquiryConsumerHttp.java#L17-L30), [KeyServiceHttpSupport.java · 45-97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L45-L97)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe consulta | [KeyController.java · 43-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L43-L47) |
| Cliente externo | Ejecuta GET | [KeyInquiryConsumerHttp.java · 15-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/KeyInquiryConsumerHttp.java#L15-L30) |