---
title: Validar comercio en Core Comercios
summary: Consulta en Core Comercios si el comercio existe y si ya está registrado, y dispara en paralelo un poblamiento de listas.
---
# Validar comercio en Core Comercios

Consulta en un servicio externo, que el código llama *Core Comercios*, si el comercio existe y si ya está registrado. En cada llamada dispara además, en paralelo, otra llamada a un servicio de poblamiento. No lee ni escribe tablas.

`POST /v1/qr/ValidateCommerce`

La ruta lleva mayúsculas: `ValidateCommerce`.

## Entrada

No lee cabeceras propias. Los datos llegan en el body y se reenvían como cabeceras a Core Comercios.

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `documentType` | Texto | No | Tipo de documento. Se envía como `DocumentType` |
| `documentNumber` | Texto | No | Número de documento. Se envía como `ID` |
| `bankId` | Texto | No | Banco. Se envía como `X-CompanyId` |
| `ipAddress` | Texto | No | IP del cliente. Se envía como `Client-IP` |
| `userAgent` | Texto | No | Navegador o cliente. Se envía como `User-Agent` |

El código no valida ningún campo. [ValidateQrRequestDto.java · 10-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/ValidateQrRequestDto.java#L10-L16)

**Entrada · lo que recibe**

```
POST /v1/qr/ValidateCommerce
Content-Type: application/json

{
  "documentType": "CC",
  "documentNumber": "1000000001",
  "bankId": "0023",
  "ipAddress": "10.0.0.1",
  "userAgent": "Mozilla/5.0"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). El resultado va en `MsgRsHdr.Status.StatusCode`. La respuesta solo sale con HTTP 500 cuando ese valor es 500; con cualquier otro, sale con HTTP 200. [ValidateQrController.java · 56-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/ValidateQrController.java#L56-L66)

### Respuestas

| HTTP | `StatusCode` | Cuándo ocurre |
|---|---|---|
| 200 | `320` | Core Comercios respondió 200 sin los códigos `NT44` ni `NT46`. `StatusDesc`: `Comercio validado correctamente` |
| 200 | `323` | Core Comercios respondió 200 con el código `NT44`. `StatusDesc`: `NT44` seguido de la descripción que mandó |
| 200 | `300` | Core Comercios respondió 200 con el código `NT46`. `StatusDesc`: `NT46` seguido de la descripción que mandó |
| 200 | El código HTTP de Core Comercios | Core Comercios respondió otro código, incluidos los errores HTTP que no son 500. `StatusDesc`: su código de mensaje y su descripción, o el código HTTP y el cuerpo tal como llegó |
| 500 | `500` | Core Comercios respondió 500, la respuesta no se pudo leer como JSON o la llamada falló, por ejemplo por tiempo agotado. En los dos últimos casos, `StatusDesc`: `Error Consuming Core Rieles Service` |

[ValidateQrHttp.java · 80-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L80-L95), [ValidateQrHttp.java · 105-172](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L105-L172), [ValidateQrHttp.java · 197-208](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L197-L208)

En las respuestas 320, 323 y 300, `ServerStatusCode` lleva el mismo valor que `StatusCode`; en las demás no aparece. `EndDt` existe en el modelo, pero nunca se llena. [ValidateCommerceDto.java · 7-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/validatecommerce/ValidateCommerceDto.java#L7-L15), [StatusDto.java · 7-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/validatecommerce/StatusDto.java#L7-L18)

### Ejemplos

**Salida · lo que responde** cuando el comercio es válido:

```json
{
  "MsgRsHdr": {
    "Status": {
      "StatusCode": 320,
      "ServerStatusCode": 320,
      "StatusDesc": "Comercio validado correctamente"
    }
  }
}
```

**Salida · lo que responde** cuando Core Comercios responde `NT46`. La descripción es de ejemplo:

```json
{
  "MsgRsHdr": {
    "Status": {
      "StatusCode": 300,
      "ServerStatusCode": 300,
      "StatusDesc": "NT46 Descripción de Core Comercios"
    }
  }
}
```

**Salida · lo que responde** cuando la llamada falló: HTTP 500.

```json
{
  "MsgRsHdr": {
    "Status": {
      "StatusCode": 500,
      "StatusDesc": "Error Consuming Core Rieles Service"
    }
  }
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Validación de un comercio en Core Comercios
  autonumber
  participant C as Cliente
  participant S as QR Management
  participant P as Servicio de poblamiento
  participant K as Core Comercios
  C->>S: POST con el body
  S-)P: POST sin body, en paralelo y sin esperar
  S->>K: GET con las cabeceras armadas del body
  K-->>S: Código HTTP y respuesta, o falla
  alt Respondió 200
    S-->>C: HTTP 200, StatusCode 320, 323 o 300
  else Respondió otro código o error HTTP
    S-->>C: StatusCode con el código de Core Comercios
  else Respuesta ilegible o llamada fallida
    S-->>C: HTTP 500, StatusCode 500
  end
```

**Paso a paso del diagrama**

1. El cliente envía el body; el controlador lo pasa al handler, que arma las cabeceras, y el servicio de dominio pasa la llamada al cliente HTTP. [ValidateQrController.java · 54-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/ValidateQrController.java#L54-L57), [ValidateQrHandler.java · 27-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/ValidateQrHandler.java#L27-L33), [ValidateQrService.java · 29-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/ValidateQrService.java#L29-L31)
2. Antes de llamar a Core Comercios, lanza en otro hilo un `POST` sin body al servicio de poblamiento, de la propiedad `commerce-management.populate.api`. No espera su respuesta: solo la deja en el log, y si falla tampoco afecta el resultado. [ValidateQrHttp.java · 65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L65), [ValidateQrHttp.java · 179-195](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L179-L195), [GeneralParamStore.java · 14-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/GeneralParamStore.java#L14-L15)
3. Hace un `GET` sin body a Core Comercios. [ValidateQrHttp.java · 67-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L67-L71), [ValidateQrHttp.java · 98-103](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L98-L103)
4. Lee la respuesta como JSON. [ValidateQrHttp.java · 73-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L73-L78)
5. Con 200, decide `StatusCode` según el código de mensaje: `NT44` da 323, `NT46` da 300 y cualquier otro, 320. [ValidateQrHttp.java · 105-138](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L105-L138)
6. Con otro código, o con un error HTTP, pone en `StatusCode` el código de Core Comercios. El controlador responde HTTP 500 solo si ese código es 500. [ValidateQrHttp.java · 82-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L82-L88), [ValidateQrHttp.java · 140-159](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L140-L159), [ValidateQrHttp.java · 197-203](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L197-L203)
7. Si la respuesta no es JSON, la llamada falla o no se puede leer el cuerpo de un error, responde `StatusCode` 500 y HTTP 500. [ValidateQrHttp.java · 89-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L89-L95), [ValidateQrHttp.java · 161-172](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L161-L172), [ValidateQrHttp.java · 204-207](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L204-L207)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al validar un comercio en Core Comercios
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| P["Lanza el poblamiento en paralelo"]
  P --> C["Llama a Core Comercios"]
  C --> D{"¿Cómo terminó la llamada?"}
  D -->|"Tiempo agotado u otro fallo"| R500["HTTP 500, StatusCode 500"]
  D -->|"Error HTTP"| E{"¿Se puede leer el cuerpo del error?"}
  E -->|No| R500
  E -->|Sí| X["StatusCode con el código de Core Comercios"]
  D -->|Respuesta| F{"¿Es JSON?"}
  F -->|No| R500
  F -->|Sí| G{"¿Respondió 200?"}
  G -->|No| X
  G -->|Sí| H{"¿Qué código de mensaje trae?"}
  H -->|NT44| R323["HTTP 200, StatusCode 323"]
  H -->|NT46| R300["HTTP 200, StatusCode 300"]
  H -->|Otro| R320["HTTP 200, StatusCode 320"]
  X --> Y{"¿Es 500?"}
  Y -->|Sí| R500X["HTTP 500"]
  Y -->|No| R200X["HTTP 200"]
```

### Llamada a Core Comercios

- **Método y URL:** `GET` a la URL de la propiedad `qr.validatecommerce.api`, sin ruta ni parámetros agregados y sin body. [QrRielesParamStore.java · 23-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/QrRielesParamStore.java#L23-L24), [ValidateQrHttp.java · 98-103](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L98-L103)

Lo que recibe Core Comercios:

| Cabecera | Origen |
|---|---|
| `Date` | Generado: fecha actual, `yyyy-MM-dd'T'HH:mm:ss.SSS` |
| `Client-IP` | Body: `ipAddress` |
| `X-Request-ID` | Generado: UUID nuevo |
| `ORIGIN` | Fijo: `www.avalpaycenter.com` |
| `X-Channel` | Fijo: `AvalPay` |
| `X-API-Key` | Configuración: `qr.apikeycore` |
| `Content-Type` | Fijo: `application/json` |
| `X-Apigw-Api-Id` | Configuración: `qr.generation.requestHeaders.apigw-api-id` |
| `ID` | Body: `documentNumber` |
| `DocumentType` | Body: `documentType` |
| `Page` | Fijo: `page` |
| `NumPage` | Fijo: `1` |
| `Limit` | Fijo: `100` |
| `X-CompanyId` | Body: `bankId` |
| `User-Agent` | Body: `userAgent` |

[ValidateQrHeadersFactory.java · 32-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/ValidateQrHeadersFactory.java#L32-L45), [ValidateQrHeadersFactory.java · 67-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/ValidateQrHeadersFactory.java#L67-L80)

De la respuesta de Core Comercios solo usa `MessageInformation`: su código (`MsgCode`) y su descripción (`MsgDescription`). El modelo también lee el nombre de la empresa, el documento, el representante legal, `Status` y `X-Request-ID`, pero no los devuelve. [ValidateCommerceResponseDto.java · 16-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/validatecommerce/ValidateCommerceResponseDto.java#L16-L39)

### Llamada al servicio de poblamiento

- **Método y URL:** `POST` a la URL de la propiedad `commerce-management.populate.api`, sin ruta ni parámetros agregados, con un body vacío y sin cabeceras. [GeneralParamStore.java · 14-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/GeneralParamStore.java#L14-L15), [ValidateQrHttp.java · 179-185](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L179-L185)
- **Cuándo:** en otro hilo, antes de la llamada a Core Comercios; el endpoint no la espera. [ValidateQrHttp.java · 65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L65)
- **Qué lee de la respuesta:** solo el código HTTP, que deja en el log. Un error tampoco cambia la respuesta del endpoint. [ValidateQrHttp.java · 186-194](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L186-L194)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST`, pasa el body al handler y elige HTTP 200 o 500 según `StatusCode`. Lleva `@InboundTrace` con la etiqueta `/v1/qr/ValidateCommerce` y deja el body en el log | [ValidateQrController.java · 53-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/ValidateQrController.java#L53-L66) |
| Handler | Arma las cabeceras y llama al servicio de dominio | [ValidateQrHandler.java · 27-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/ValidateQrHandler.java#L27-L33) |
| Factory de cabeceras | Arma las cabeceras para Core Comercios | [ValidateQrHeadersFactory.java · 32-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/ValidateQrHeadersFactory.java#L32-L45) |
| Servicio de dominio | Pasa la llamada al cliente HTTP | [ValidateQrService.java · 29-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/ValidateQrService.java#L29-L31) |
| Cliente externo | Lanza el poblamiento, hace el `GET` a Core Comercios y convierte cada resultado en `StatusCode` y `StatusDesc` | [ValidateQrHttp.java · 61-208](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L61-L208) |
| Respuesta | `MsgRsHdr` con `Status`, que lleva `StatusCode`, `ServerStatusCode` y `StatusDesc` | [ValidateCommerceDto.java · 7-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/validatecommerce/ValidateCommerceDto.java#L7-L15), [StatusDto.java · 7-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/validatecommerce/StatusDto.java#L7-L18) |
