---
title: Generar QR
summary: Envía una llave al servicio de generación y devuelve el QR o el mensaje de error recibido.
---
# Generar QR

Genera un QR de forma directa con la llave y los datos enviados en el body. No guarda una traza ni publica estados; esas acciones pertenecen al proceso que llega por cola.

`POST /v1/qr/qrcode/create`

## Entrada

No lleva cabeceras propias ni parámetros de ruta o consulta.

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `key` | Texto | Sí | Llave enviada como `QRCodeInfo.KeyInfo.Key` |
| `keyType` | Texto | No | Tipo de llave. Si llega vacío, usa el valor fijo `5` |
| `bankId` | Texto | Sí | Va a la cabecera externa `X-CompanyId` |
| `userAgent` | Texto | Sí | Va a la cabecera externa `User-Agent` |
| `ipAddress` | Texto | Sí | Va a la cabecera externa `X-IPAddr` |
| `merchantId` | Texto | Sí | Va a la cabecera externa `X-KeyAcctId` |
| `documentNumber`, `documentType` | Texto | No | El código los acepta, pero no los usa |

**Entrada · lo que recibe**

```json
{
  "key": "LLAVE-PRUEBA",
  "keyType": "5",
  "bankId": "0097",
  "userAgent": "Cliente de prueba",
  "ipAddress": "0.0.0.0",
  "merchantId": "MERCH-001",
  "documentNumber": "1000000001",
  "documentType": "CC"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | El servicio externo responde 201 y trae `QRCodeImage` |
| 200 | — | El servicio externo responde sin QR. Devuelve el mensaje de error en `errorMessage` |
| 500 | — | Ocurre una excepción no controlada |

### Ejemplos

**Salida · lo que responde** cuando genera el QR:

```json
{
  "qrCode": "<contenido del QR>",
  "errorMessage": " "
}
```

**Salida · lo que responde** cuando no llega QR:

```json
{
  "qrCode": " ",
  "errorMessage": "<mensaje del servicio externo>"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Generación directa de QR
  autonumber
  participant C as Cliente
  participant S as QR Management MSC
  participant G as Servicio de generación QR
  C->>S: POST con llave y datos
  S->>S: Arma body y cabeceras
  S->>G: POST de generación
  G-->>S: HTTP y cuerpo
  alt HTTP 201 con QRCodeImage
    S-->>C: HTTP 200 con qrCode
  else Otro resultado
    S-->>C: HTTP 200 con errorMessage
  end
```

**Paso a paso del diagrama**

1. El controlador recibe el body y llama al handler. [GenerationQrController.java · 65-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L65-L70)
2. El handler arma el body y las cabeceras externas. [GenerateQrCodeHandler.java · 23-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GenerateQrCodeHandler.java#L23-L28)
3. El cliente hace un `POST` a la URL configurada. [AthQrGenerationConsumer.java · 91-97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L91-L97)
4. Con HTTP 201 toma `QRCodeImage`; con otro resultado toma `StatusDesc`. [AthQrGenerationConsumer.java · 100-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L100-L114)
5. El handler deja un espacio en el campo que no aplica. [GenerateQrCodeHandler.java · 30-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GenerateQrCodeHandler.java#L30-L40)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones de la generación directa
  A["Llega el body"] --> B["Arma body y cabeceras"]
  B --> C["Llama al servicio de generación"]
  C --> D{"¿Respondió 201 con QR?"}
  D -->|Sí| E["HTTP 200 con qrCode"]
  D -->|No| F["HTTP 200 con errorMessage"]
```

### Llamada al servicio de generación QR

- **Método y URL:** `POST` al valor de `qr.generation.api`. El código no agrega ruta ni parámetros. [GenerateQrParams.java · 9-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/parameter/GenerateQrParams.java#L9-L21), [AthQrGenerationConsumer.java · 91-97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L91-L97)
- **Qué lee de la respuesta:** `MsgRsHdr.Status.AdditionalStatus.AdditionalInformation.QRCodeImage` con HTTP 201. Para otros resultados usa `MsgRsHdr.Status.AdditionalStatus.StatusDesc`. [AthQrGenerationConsumer.java · 100-125](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L100-L125)

| Cabecera | Origen |
|---|---|
| `X-ClientDt` | Generada con la fecha actual |
| `X-camera-reference` | `qr.generation.camara-reference` |
| `X-IPAddr` | Body: `ipAddress` |
| `X-CompanyId` | Body: `bankId` |
| `X-RqUID` | Generada con el tiempo actual |
| `X-Origin` | Fijo: `www.avalpaycenter.com` |
| `X-Channel` | Fijo: `AvalPay` |
| `User-Agent` | Body: `userAgent` |
| `X-API-Key` | `qr.apikeycore` |
| `Content-Type` | Fijo: `application/json` |
| `X-KeyAcctId` | Body: `merchantId` |
| `X-Apigw-Api-Id` | `qr.generation.requestHeaders.apigw-api-id`, salvo que valga `-` |

[QrRequestHeadersFactory.java · 33-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrRequestHeadersFactory.java#L33-L57)

**Estructura · lo que envía al servicio externo**

```json
{
  "QRCodeInfo": {
    "QRType": "STATIC",
    "PurposeOfTransaction": "00",
    "QRChannel": "APP",
    "QRTerminal": "000",
    "PartyType": "COMMERCE",
    "MerchantCategoryCode": "5411",
    "TransactionID": "<tiempo actual>",
    "IncTaxIndicator": {
      "condition": "01",
      "percentage": "0"
    },
    "IvaTaxIndicator": {
      "base": "0",
      "condition": "01",
      "percentage": "0"
    },
    "CurAmt": {
      "Amt": 0,
      "CurCode": "COP"
    },
    "KeyInfo": {
      "Key": "LLAVE-PRUEBA",
      "Type": "5"
    }
  }
}
```

[QrGenerationRequestBodyFactory.java · 18-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrGenerationRequestBodyFactory.java#L18-L64)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe `POST /create` | [GenerationQrController.java · 65-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L65-L70) |
| Handler | Arma la llamada y adapta la respuesta | [GenerateQrCodeHandler.java · 16-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GenerateQrCodeHandler.java#L16-L40) |
| Factory de body | Construye el cuerpo del servicio externo | [QrGenerationRequestBodyFactory.java · 16-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrGenerationRequestBodyFactory.java#L16-L64) |
| Cliente externo | Ejecuta HTTP y convierte la respuesta | [AthQrGenerationConsumer.java · 40-131](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L40-L131) |
