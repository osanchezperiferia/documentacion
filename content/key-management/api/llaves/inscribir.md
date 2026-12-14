---
title: Inscribir llave
summary: Inscribe una llave después de completar la cuenta y el banco del comercio.
---
# Inscribir llave

Inscribe una llave. Si `bankId` no llega, consulta la cuenta de pago y traduce su entidad a un código de banco.

`POST /v1/key/enroll`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `idToken` | Sí | Token enviado a la consulta de cuenta de pago |

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `documentNumber`, `documentType` | Texto | No | Identificación usada en cabeceras externas |
| `ipAddress`, `userAgent` | Texto | No | Datos usados en cabeceras externas |
| `key`, `keyType` | Texto | No | Llave que se inscribe |
| `businessName`, `personType` | Texto | No | Datos del body externo |
| `requestDate` | Texto | No | Fecha externa `X-ClientDt` |
| `bankId` | Texto | No | Banco; si falta, se deriva de la cuenta |

El DTO no declara validaciones de campo. [EnrollmentRequestDto.java · 8-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/model/dto/EnrollmentRequestDto.java#L8-L23)

**Entrada · lo que recibe**

```json
{"documentNumber":"1000000001","documentType":"CC","ipAddress":"0.0.0.0","key":"correo@ejemplo.com","keyType":"1","businessName":"Comercio Ejemplo","userAgent":"Mozilla/5.0","requestDate":"2026-12-14T10:00:00.000","personType":"PN","bankId":"0023"}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `X-RqUID` | Cuándo ocurre |
|---|---|---|
| 200 | El devuelto por el servicio externo | La llamada responde con JSON compatible |
| 200 | `ERROR` | Hay error HTTP, timeout, JSON inválido u otro fallo del cliente |
| 400 | — | Falta body o `idToken` |

### Ejemplos

**Salida · lo que responde**

```json
{"X-RqUID":"123","KeyID":"KEY-001","BankId":"0023"}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Inscripción de una llave
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant P as Cuenta de pago
  participant L as Servicio de llaves
  C->>S: POST /v1/key/enroll
  S->>P: GET si bankId falta
  P-->>S: Token de cuenta
  S->>L: POST de inscripción
  L-->>S: GeneralKeyResponse
  S-->>C: Respuesta
```

**Paso a paso del diagrama**

1. El controlador recibe `idToken` y body. [KeyController.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L29-L34)
2. El handler consulta cuenta y resuelve banco cuando falta. [EnrollmentHandler.java · 25-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/EnrollmentHandler.java#L25-L40)
3. El cliente envía inscripción a la URL configurada. [EnrollmentConsumerHttp.java · 23-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/EnrollmentConsumerHttp.java#L23-L35)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al inscribir una llave
  A["Recibe body"] --> B{"¿Llega bankId?"}
  B -->|No| C["Consulta cuenta"]
  B -->|Sí| D["Arma llamada"]
  C --> D --> E["Inscribe llave"] --> F{"¿Hay respuesta válida?"}
  F -->|Sí| G["Devuelve respuesta"]
  F -->|No| H["Devuelve ERROR"]
```

### Llamada al servicio de cuenta de pago

- **Método y URL:** `GET` a `api.account.configUrl` más `?product=QR`.
- **Cabeceras:** `Application: MF_PASARELA_PBG` e `idToken` desde la cabecera recibida.
- **Body:** no lleva.
- **Qué lee de la respuesta:** `data.token`, que decodifica para `accountNumber`, `accountType` y `accountBank`.

[PaymentAccountConsumerHttp.java · 70-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/portal/PaymentAccountConsumerHttp.java#L70-L79), [PaymentAccountService.java · 27-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/PaymentAccountService.java#L27-L40)

### Llamada al servicio de llaves

- **Método y URL:** `POST` a `key.enrollment.configUrl`.
- **Cabeceras:** `X-RqUID`, `X-ClientDt`, `User-Agent`, `X-IPAddr`, `X-API-Key`, `X-Apigw-Api-Id`, `Content-Type`, identificación y banco.
- **Qué lee de la respuesta:** deserializa `GeneralKeyResponse` completo.

**Estructura · lo que envía al servicio externo**

```json
{"RefInfo":[{"RefType":"1","RefId":"correo@ejemplo.com"}],"PersonInfo":{"PersonType":"PN"},"XferInfo":{"CardAcctIdFrom":{"CardAcctId":{"AcctId":"<cuenta>","AcctType":"<tipo>","BankInfo":{"BankId":"0023"}}}}}
```

[EnrollmentRequestBodyFactory.java · 24-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/EnrollmentRequestBodyFactory.java#L24-L90), [KeyRequestHeadersFactory.java · 37-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L37-L43)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe la ruta | [KeyController.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L29-L34) |
| Handler | Coordina cuenta, headers y body | [EnrollmentHandler.java · 17-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/EnrollmentHandler.java#L17-L40) |
| Cliente HTTP | Ejecuta POST externo | [EnrollmentConsumerHttp.java · 16-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/EnrollmentConsumerHttp.java#L16-L35) |