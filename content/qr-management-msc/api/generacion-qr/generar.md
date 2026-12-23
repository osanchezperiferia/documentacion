---
title: Generar QR
summary: Envía una llave al servicio de generación y devuelve el QR o el mensaje de error recibido.
---
# Generar QR

Pide un código QR al servicio de generación con la llave que llega en el body y devuelve el QR o el motivo por el que no se generó. Es una generación directa: no guarda una traza, no publica estados y no avisa a otros sistemas. Esas acciones solo ocurren en el proceso que llega por cola, [Generación de QR](../../procesos/generacion-qr.md).

Siempre responde HTTP 200, también cuando el servicio de generación falla. El resultado se lee en los dos campos de la respuesta: `qrCode` trae el QR y `errorMessage` el motivo del fallo.

`POST /v1/qr/qrcode/create`

## Entrada

No lleva cabeceras propias ni parámetros de ruta o consulta.

### Body

El código no valida ningún campo: todos son opcionales para el servicio. Lo que falte llega vacío a la cabecera o al campo del servicio externo que lo usa. [QrGenerationRequestDto.java · 8-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/dto/QrGenerationRequestDto.java#L8-L21)

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `key` | Texto | No | Llave del comercio. Va en `keyInfo.key` del body externo |
| `keyType` | Texto | No | Tipo de llave. Va en `keyInfo.type`. Si llega como texto vacío (`""`) se usa el valor fijo `5`; si no llega, el campo no se envía |
| `bankId` | Texto | No | Va en la cabecera externa `X-CompanyId` |
| `userAgent` | Texto | No | Va en la cabecera externa `User-Agent` |
| `ipAddress` | Texto | No | Va en la cabecera externa `X-IPAddr` |
| `merchantId` | Texto | No | Va en la cabecera externa `X-KeyAcctId` |
| `documentNumber` | Texto | No | El código lo acepta, pero no lo usa |
| `documentType` | Texto | No | El código lo acepta, pero no lo usa |

El body ignora los campos que no conoce, por la anotación `@JsonIgnoreProperties(ignoreUnknown = true)`. [QrGenerationRequestDto.java · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/dto/QrGenerationRequestDto.java#L11)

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

El handler llena siempre los dos campos: el que sobra lleva un espacio (`" "`). Micronaut omite los campos nulos, así que un `qrCode` nulo no aparece en la respuesta. [GenerateQrCodeHandler.java · 30-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GenerateQrCodeHandler.java#L30-L40)

| HTTP | `errorMessage` | Cuándo ocurre |
|---|---|---|
| 200 | `" "` | El servicio externo responde 201. `qrCode` trae `QRCodeImage` |
| 200 | `StatusDesc` del servicio externo | El servicio externo responde otro código 2xx o 3xx con su cuerpo de estado |
| 200 | `StatusDesc` del servicio externo | El servicio externo responde 4xx o 5xx y su cuerpo trae `MsgRsHdr` |
| 200 | `Service returned HTTP error: <código>` | El servicio externo responde 4xx o 5xx y su cuerpo no se puede leer como respuesta de estado |
| 200 | `Connection Timeout` | Se vence el tiempo de lectura |
| 200 | `Error parsing JSON request/response` | El body que se envía o la respuesta no se pueden convertir a JSON |
| 200 | `Internal Consumer Error: <mensaje>` | Cualquier otro error del cliente, incluido el vencimiento del tiempo de conexión |
| 400 | — | El body no llega o no es JSON. Responde Micronaut, no el código del servicio |
| 500 | — | Una excepción fuera del cliente externo. Responde el manejador general |

[AthQrGenerationConsumer.java · 46-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L46-L85), [AthQrGenerationConsumer.java · 100-131](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L100-L131), [GeneralExceptionHandler.java · 22-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/GeneralExceptionHandler.java#L22-L30)

Si el servicio externo responde 201 sin `QRCodeImage`, la respuesta solo trae `errorMessage` con un espacio. Si su respuesta 201 no trae `MsgRsHdr.Status.AdditionalStatus`, la lectura falla y la respuesta es `Internal Consumer Error: <mensaje>`. [AthQrGenerationConsumer.java · 108-113](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L108-L113)

### Ejemplos

**Salida · lo que responde** cuando genera el QR:

```json
{
  "qrCode": "<contenido del QR>",
  "errorMessage": " "
}
```

**Salida · lo que responde** cuando el servicio externo no entrega el QR:

```json
{
  "qrCode": " ",
  "errorMessage": "<StatusDesc del servicio externo>"
}
```

**Salida · lo que responde** cuando se vence el tiempo de lectura:

```json
{
  "qrCode": " ",
  "errorMessage": "Connection Timeout"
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
  C->>S: POST /v1/qr/qrcode/create con llave y datos
  S->>S: Arma el body con la llave y valores fijos
  S->>S: Arma las cabeceras con el body y la configuración
  S->>G: POST al valor de qr.generation.api
  alt Responde 201
    G-->>S: Cuerpo con QRCodeImage
    S-->>C: HTTP 200 con qrCode
  else Responde otro código o falla la llamada
    G-->>S: Cuerpo de error, error HTTP o tiempo vencido
    S-->>C: HTTP 200 con errorMessage
  end
```

**Paso a paso del diagrama**

1. El controlador recibe el body y llama al handler. [GenerationQrController.java · 65-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L65-L70)
2. El factory arma el body con `key`, `keyType` y valores fijos. [GenerateQrCodeHandler.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GenerateQrCodeHandler.java#L25), [QrGenerationRequestBodyFactory.java · 18-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrGenerationRequestBodyFactory.java#L18-L65)
3. El factory de cabeceras toma cuatro campos del body y tres propiedades. [GenerateQrCodeHandler.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GenerateQrCodeHandler.java#L26), [QrRequestHeadersFactory.java · 33-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrRequestHeadersFactory.java#L33-L71)
4. El cliente HTTP de Micronaut hace el `POST` y espera la respuesta. [AthQrGenerationConsumer.java · 53-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L53-L59)
5. El servicio de generación responde 201 y el cliente toma `QRCodeImage` del cuerpo. [AthQrGenerationConsumer.java · 100-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L100-L114)
6. El handler lo devuelve en `qrCode`, con HTTP 200. [GenerateQrCodeHandler.java · 37-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GenerateQrCodeHandler.java#L37-L40), [GenerationQrController.java · 65-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L65-L70)
7. Si el servicio responde otro código o la llamada falla, el cliente arma un mensaje de error. [AthQrGenerationConsumer.java · 63-84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L63-L84), [AthQrGenerationConsumer.java · 104-106](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L104-L106)
8. El handler lo devuelve en `errorMessage`, con HTTP 200. [GenerateQrCodeHandler.java · 30-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GenerateQrCodeHandler.java#L30-L35), [GenerationQrController.java · 65-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L65-L70)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones de la generación directa
  A["Llega el body"] --> B{"¿keyType es texto vacío?"}
  B -->|Sí| C["Usa el tipo 5"]
  B -->|No| D["Usa keyType tal como llega"]
  C --> E["Arma cabeceras y llama al servicio"]
  D --> E
  E --> F{"¿Qué pasó en la llamada?"}
  F -->|"201"| G{"¿Trae MsgRsHdr con AdditionalStatus?"}
  G -->|Sí| H["HTTP 200 con qrCode"]
  G -->|No| M["HTTP 200, Internal Consumer Error"]
  F -->|"2xx o 3xx distinto de 201"| I["HTTP 200 con StatusDesc"]
  F -->|"4xx o 5xx"| J{"¿El cuerpo trae MsgRsHdr?"}
  J -->|Sí| I
  J -->|No| K["HTTP 200, Service returned HTTP error"]
  F -->|"Tiempo de lectura vencido"| L["HTTP 200, Connection Timeout"]
  F -->|"JSON inválido"| N["HTTP 200, Error parsing JSON"]
  F -->|"Otro error"| M
```

### Llamada al servicio de generación QR

- **Método y URL:** `POST` al valor de `qr.generation.api`. El código no agrega ruta ni parámetros. [GenerateQrParams.java · 11-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/parameter/GenerateQrParams.java#L11-L12), [AthQrGenerationConsumer.java · 91-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L91-L98)
- **Cliente y tiempo de espera:** usa el cliente HTTP de Micronaut. Sus tiempos de lectura y de conexión valen `qr.management.msc.integration.timeout.seconds` o, si falta o no es válida, `qr.integration.timeout.default-seconds`. Ver [Propiedades](../../configuracion/propiedades.md#clientes-http). [IntegrationTimeoutProperties.java · 19-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/http/IntegrationTimeoutProperties.java#L19-L52), [MicronautHttpClientTimeoutListener.java · 17-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/http/MicronautHttpClientTimeoutListener.java#L17-L24)
- **Qué lee de la respuesta:** con HTTP 201, `MsgRsHdr.Status.AdditionalStatus.AdditionalInformation.QRCodeImage`. Con otro código, `MsgRsHdr.Status.AdditionalStatus.StatusDesc`. [AthQrGenerationConsumer.java · 100-125](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L100-L125), [AdditionalStatusDto.java · 15-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/dto/AdditionalStatusDto.java#L15-L30)
- **Log:** escribe en el log las cabeceras y el body que envía, y el código y el cuerpo que recibe. [AthQrGenerationConsumer.java · 50-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L50-L59)

| Cabecera | Origen |
|---|---|
| `X-ClientDt` | Fecha y hora actuales, con el formato `yyyy-MM-dd'T'HH:mm:ss.SSS` |
| `X-camera-reference` | Propiedad `qr.generation.camara-reference` |
| `X-IPAddr` | Body: `ipAddress` |
| `X-CompanyId` | Body: `bankId` |
| `X-RqUID` | Milisegundos actuales |
| `X-Origin` | Fijo: `www.avalpaycenter.com` |
| `X-Channel` | Fijo: `AvalPay` |
| `User-Agent` | Body: `userAgent` |
| `X-API-Key` | Propiedad `qr.apikeycore` |
| `Content-Type` | Fijo: `application/json` |
| `X-KeyAcctId` | Body: `merchantId` |
| `X-Apigw-Api-Id` | Propiedad `qr.generation.requestHeaders.apigw-api-id`. No se envía si vale `-` |

[QrRequestHeadersFactory.java · 33-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrRequestHeadersFactory.java#L33-L58), [CommonConstant.java · 60-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/constants/CommonConstant.java#L60-L69), [CommonConstant.java · 115-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/constants/CommonConstant.java#L115-L124), [GenerateQrParams.java · 14-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/parameter/GenerateQrParams.java#L14-L21)

El body se arma con las clases de `QrGenerationBody`, que no tienen `@JsonProperty`. Micronaut lo convierte a JSON con Jackson, que nombra cada campo a partir de su getter: `QRCodeInfo` sale como `qrcodeInfo`, `QRType` como `qrtype` y `Key` como `key`. Comprobado con Jackson 2.13.3, la versión que trae la plataforma de Micronaut 3.6.0. Ver [Inconsistencias](../../configuracion/inconsistencias.md). [QrGenerationBody.java · 7-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/request/generation/request/QrGenerationBody.java#L7-L65)

| Campo | Tipo | Valor |
|---|---|---|
| `qrcodeInfo.qrtype` | Texto | Fijo: `STATIC` |
| `qrcodeInfo.purposeOfTransaction` | Texto | Fijo: `00` |
| `qrcodeInfo.qrchannel` | Texto | Fijo: `APP` |
| `qrcodeInfo.qrterminal` | Texto | Fijo: `000` |
| `qrcodeInfo.partyType` | Texto | Fijo: `COMMERCE` |
| `qrcodeInfo.merchantCategoryCode` | Texto | Fijo: `5411` |
| `qrcodeInfo.transactionID` | Texto | Milisegundos actuales |
| `qrcodeInfo.incTaxIndicator.condition` | Texto | Fijo: `01` |
| `qrcodeInfo.incTaxIndicator.percentage` | Texto | Fijo: `0` |
| `qrcodeInfo.ivaTaxIndicator.base` | Texto | Fijo: `0` |
| `qrcodeInfo.ivaTaxIndicator.condition` | Texto | Fijo: `01` |
| `qrcodeInfo.ivaTaxIndicator.percentage` | Texto | Fijo: `0` |
| `qrcodeInfo.curAmt.amt` | Número | Fijo: `0` |
| `qrcodeInfo.curAmt.curCode` | Texto | Fijo: `COP` |
| `qrcodeInfo.keyInfo.key` | Texto | Body: `key` |
| `qrcodeInfo.keyInfo.type` | Texto | Body: `keyType`, o `5` si llega vacío |

[QrGenerationRequestBodyFactory.java · 18-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrGenerationRequestBodyFactory.java#L18-L65), [CommonConstant.java · 75-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/constants/CommonConstant.java#L75-L87)

**Estructura · lo que envía.** Jackson omite los campos nulos y no garantiza el orden:

```json
{
  "qrcodeInfo": {
    "qrtype": "STATIC",
    "purposeOfTransaction": "00",
    "qrchannel": "APP",
    "qrterminal": "000",
    "partyType": "COMMERCE",
    "merchantCategoryCode": "5411",
    "transactionID": "1792780200000",
    "incTaxIndicator": {
      "condition": "01",
      "percentage": "0"
    },
    "ivaTaxIndicator": {
      "base": "0",
      "condition": "01",
      "percentage": "0"
    },
    "curAmt": {
      "amt": 0,
      "curCode": "COP"
    },
    "keyInfo": {
      "key": "LLAVE-PRUEBA",
      "type": "5"
    }
  }
}
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `GenerationQrController` | Recibe `POST /v1/qr/qrcode/create` y registra el body en el log con `@InboundTrace` | [GenerationQrController.java · 65-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L65-L70) |
| `QrGenerationRequestDto` | Body que recibe | [QrGenerationRequestDto.java · 8-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/dto/QrGenerationRequestDto.java#L8-L21) |
| `GenerateQrCodeHandler` | Arma la llamada y convierte el resultado en `qrCode` o `errorMessage` | [GenerateQrCodeHandler.java · 16-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GenerateQrCodeHandler.java#L16-L41) |
| `QrGenerationRequestBodyFactory` | Construye el body del servicio externo | [QrGenerationRequestBodyFactory.java · 16-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrGenerationRequestBodyFactory.java#L16-L66) |
| `QrRequestHeadersFactory` | Construye las cabeceras del servicio externo | [QrRequestHeadersFactory.java · 27-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrRequestHeadersFactory.java#L27-L72) |
| `GenerateQrParams` | Lee la URL, la API key y dos valores de cabecera | [GenerateQrParams.java · 9-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/parameter/GenerateQrParams.java#L9-L21) |
| `QrGenerationService` | Servicio de dominio que pasa la llamada al puerto | [QrGenerationService.java · 30-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrGenerationService.java#L30-L34) |
| `AthQrGenerationConsumer` | Hace la llamada HTTP y convierte la respuesta o el error | [AthQrGenerationConsumer.java · 40-133](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L40-L133) |
| `QrResponseDto` | Respuesta con `qrCode` y `errorMessage` | [QrResponseDto.java · 6-11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/dto/QrResponseDto.java#L6-L11) |
| `GeneralExceptionHandler` | Responde 500 ante una excepción sin manejador propio | [GeneralExceptionHandler.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/GeneralExceptionHandler.java#L19-L31) |
