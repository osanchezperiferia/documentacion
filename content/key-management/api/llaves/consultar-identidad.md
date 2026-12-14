---
title: Consultar llave por identidad
summary: Consulta una llave usando documento, banco, IP y agente de usuario.
---
# Consultar llave por identidad

Consulta una llave por identidad. Si no recibe banco, obtiene la cuenta de pago para resolverlo.

`POST /v1/key/identKey`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `idToken` | Sí | Token para consultar cuenta si falta banco |

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `documentNumber`, `documentType` | Texto | No | Identificación externa |
| `ipAddress`, `userAgent` | Texto | No | Cabeceras externas |
| `bankId` | Texto | No | Banco; se deriva si falta |

**Entrada · lo que recibe**

```json
{"documentNumber":"1000000001","documentType":"CC","ipAddress":"0.0.0.0","userAgent":"Mozilla/5.0","bankId":"0023"}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | Resultado | Cuándo ocurre |
|---|---|---|
| 200 | `GeneralKeyResponse` | Termina la consulta externa |
| 200 | `X-RqUID: ERROR` | Falla el cliente externo |

### Ejemplos

**Salida · lo que responde**

```json
{"FullName":"Comercio Ejemplo","BankId":"0023"}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de llave por identidad
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant P as Cuenta de pago
  participant L as Servicio de llaves
  C->>S: POST /identKey
  S->>P: GET si falta bankId
  S->>L: GET por identidad
  L-->>S: GeneralKeyResponse
  S-->>C: Respuesta
```

**Paso a paso del diagrama**

1. El controlador recibe token y body. [KeyController.java · 36-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L36-L41)
2. El handler consulta cuenta solo si falta banco. [IdentInquiryHandler.java · 22-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/IdentInquiryHandler.java#L22-L34)
3. La consulta usa el mismo cliente de llave. [KeyInquiryService.java · 12-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/KeyInquiryService.java#L12-L18)

### Flujo

```mermaid
flowchart TD
  accTitle: Flujo de consulta por identidad
  A["Recibe identidad"] --> B{"¿Llega bankId?"}
  B -->|No| C["Consulta cuenta"]
  B -->|Sí| D["Arma cabeceras"]
  C --> D --> E["Consulta llave"] --> F["Devuelve respuesta"]
```

### Llamada al servicio de llaves

- **Método y URL:** `GET` a `key.inquiry.configUrl`.
- **Cabeceras:** las de consulta de llave, más `X-CustIdentNum`, `X-CustIdentType`, `X-CompanyId` y `X-Channel`.
- **Body:** no lleva.
- **Qué lee de la respuesta:** `GeneralKeyResponse`.

[KeyRequestHeadersFactory.java · 27-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L27-L30)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Handler | Resuelve banco y llama consulta | [IdentInquiryHandler.java · 16-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/IdentInquiryHandler.java#L16-L34) |