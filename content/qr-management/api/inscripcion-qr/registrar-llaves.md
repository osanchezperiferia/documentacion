---
title: Registrar llaves de la cuenta
summary: Busca la cuenta del comercio y pide al servicio de llaves que registre una llave para ella.
---
# Registrar llaves de la cuenta

Busca la cuenta bancaria del comercio en un servicio de cuentas y le pide a un servicio de llaves que registre una llave con esa cuenta. Responde con el código HTTP que devolvió el servicio de llaves. No lee ni escribe tablas.

`POST /v1/qr/register-keys`

## Entrada

### Cabeceras

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `userAgent` | Cabecera, obligatoria | Navegador o cliente. Se envía como `User-Agent` al servicio de llaves | `Mozilla/5.0` |

Sin la cabecera `userAgent`, Micronaut responde HTTP 400 sin llegar al controlador. [ValidateQrController.java · 80-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/ValidateQrController.java#L80-L85)

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `commerceId` | Texto | Sí | Comercio. Con él se busca la cuenta |
| `numberDocument` | Texto | Sí | Número de documento. Se envía como `X-CustIdentNum` y arma el `X-Request-ID` |
| `typeDocument` | Texto | Sí | Tipo de documento. Se envía en mayúsculas como `X-CustIdentType` |
| `email` | Texto | No | Correo de contacto. Se envía en el body como `emailContact` |

El código no valida los campos, pero los tres primeros son obligatorios en la práctica: sin `commerceId` falla antes de buscar la cuenta, y sin `numberDocument` o `typeDocument` falla al armar las cabeceras del servicio de llaves. En los tres casos responde HTTP 500. [RegisterAccountKeysRequestDto.java · 10-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/RegisterAccountKeysRequestDto.java#L10-L15), [RegisterAccountKeysHandler.java · 38-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterAccountKeysHandler.java#L38-L48), [GenerateKeysRequestHeadersFactory.java · 42-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/GenerateKeysRequestHeadersFactory.java#L42-L57)

**Entrada · lo que recibe**

```
POST /v1/qr/register-keys
Content-Type: application/json
userAgent: Mozilla/5.0

{
  "commerceId": "MER-001",
  "numberDocument": "1000000001",
  "typeDocument": "cc",
  "email": "prueba@example.com"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). El código HTTP de la respuesta es el mismo que va en `statusCode`. [ValidateQrController.java · 85-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/ValidateQrController.java#L85-L87)

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | `"200"` | El servicio de llaves respondió 200. `message`: `Ok` |
| 412 | `"412"` | La búsqueda de la cuenta no devolvió respuesta: la respuesta no se pudo leer como JSON o la llamada falló, por ejemplo por tiempo agotado. `message`: `Account not found for the given commerce` |
| El del servicio de llaves | El mismo | El servicio de llaves respondió otro código, incluido un error HTTP. `message`: `Error registering account keys` |
| 500 | `"500"` | La llamada al servicio de llaves falló sin respuesta, por ejemplo por tiempo agotado. `message`: `Error registering account keys` |
| 500 | — | Faltó un campo obligatorio, o el servicio de llaves respondió un código que Micronaut no reconoce. Lo arma el manejador general |

[RegisterAccountKeysHandler.java · 36-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterAccountKeysHandler.java#L36-L55), [GenerateKeysConsumerHttp.java · 63-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/GenerateKeysConsumerHttp.java#L63-L74), [CommonConstant.java · 36-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L36-L37), [CommonConstant.java · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L44)

Un 201 del servicio de llaves no cuenta como éxito: la respuesta sale con HTTP 201, pero `message` dice `Error registering account keys`.

Si el servicio de cuentas responde un error HTTP (400 o mayor), no se detiene: sigue con una cuenta vacía y le pide la llave al servicio de llaves sin número, tipo ni banco de cuenta. [AccountCommerceConsumerHttp.java · 46-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AccountCommerceConsumerHttp.java#L46-L48), [AccountCommerceConsumerHttp.java · 76-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AccountCommerceConsumerHttp.java#L76-L81)

### Ejemplos

**Salida · lo que responde** cuando registró la llave:

```json
{
  "statusCode": "200",
  "message": "Ok"
}
```

**Salida · lo que responde** cuando no encontró la cuenta: HTTP 412.

```json
{
  "statusCode": "412",
  "message": "Account not found for the given commerce"
}
```

**Salida · lo que responde** cuando el servicio de llaves respondió 400: HTTP 400.

```json
{
  "statusCode": "400",
  "message": "Error registering account keys"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Registro de llaves de la cuenta de un comercio
  autonumber
  participant C as Cliente
  participant S as QR Management
  participant A as Servicio de cuentas
  participant K as Servicio de llaves
  C->>S: POST con el body y la cabecera userAgent
  S->>A: GET con el commerceId en la cabecera ID
  A-->>S: Cuenta del comercio, o falla
  alt Sin respuesta legible
    S-->>C: HTTP 412, statusCode 412
  else Con cuenta, o vacía si hubo error HTTP
    S->>K: POST con la cuenta y el correo
    K-->>S: Código HTTP, o falla
    S-->>C: HTTP y statusCode con ese código
  end
```

**Paso a paso del diagrama**

1. El cliente envía el body y la cabecera `userAgent`; el controlador los pasa al handler. [ValidateQrController.java · 80-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/ValidateQrController.java#L80-L85)
2. Pide la cuenta al servicio de cuentas con un `GET` sin body y una sola cabecera, `ID`, con el `commerceId`. [RegisterAccountKeysHandler.java · 38-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterAccountKeysHandler.java#L38-L40), [AccountCommerceConsumerHttp.java · 58-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AccountCommerceConsumerHttp.java#L58-L63)
3. Lee la respuesta como JSON: número, tipo y banco de la cuenta. Con un error HTTP devuelve una cuenta vacía; con cualquier otro fallo, ninguna. [AccountCommerceConsumerHttp.java · 69-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AccountCommerceConsumerHttp.java#L69-L81), [AccountBody.java · 10-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/AccountBody.java#L10-L14)
4. Sin cuenta, responde HTTP 412. [RegisterAccountKeysHandler.java · 42-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterAccountKeysHandler.java#L42-L44)
5. Arma las cabeceras y el body, y hace un `POST` al servicio de llaves. [RegisterAccountKeysHandler.java · 46-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterAccountKeysHandler.java#L46-L51), [RegisterAccountKeysHandler.java · 57-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterAccountKeysHandler.java#L57-L64), [GenerateKeysConsumerHttp.java · 52-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/GenerateKeysConsumerHttp.java#L52-L57)
6. Toma solo el código HTTP de la respuesta, sin leer su cuerpo. Si la llamada falla sin respuesta, usa 500. [GenerateKeysConsumerHttp.java · 63-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/GenerateKeysConsumerHttp.java#L63-L74)
7. Responde ese código como HTTP y como `statusCode`, con `Ok` si fue 200 y con el mensaje de error si no. [RegisterAccountKeysHandler.java · 52-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterAccountKeysHandler.java#L52-L54), [ValidateQrController.java · 87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/ValidateQrController.java#L87)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al registrar las llaves de la cuenta
  A["Llega la petición"] --> B{"¿Trae body y la cabecera userAgent?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Llegó commerceId?"}
  C -->|No| E500["HTTP 500"]
  C -->|Sí| D["Busca la cuenta"]
  D --> E{"¿Cómo terminó la búsqueda?"}
  E -->|"Tiempo agotado, otro fallo o respuesta no JSON"| R412["HTTP 412, Account not found"]
  E -->|"Error HTTP"| V["Sigue con una cuenta vacía"]
  E -->|Respuesta| W["Sigue con la cuenta"]
  V --> F{"¿Llegaron numberDocument y typeDocument?"}
  W --> F
  F -->|No| E500
  F -->|Sí| G["Llama al servicio de llaves"]
  G --> H{"¿Qué código obtuvo?"}
  H -->|200| R200["HTTP 200, Ok"]
  H -->|"Sin respuesta"| R500["HTTP 500, Error registering account keys"]
  H -->|Otro| ROTRO["Ese HTTP, Error registering account keys"]
```

### Llamada al servicio de cuentas

- **Método y URL:** `GET` a la URL de la propiedad `api.account.commerce`, sin ruta ni parámetros agregados y sin body. [QrRielesParamStore.java · 47-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/QrRielesParamStore.java#L47-L48), [AccountCommerceConsumerHttp.java · 58-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AccountCommerceConsumerHttp.java#L58-L63)
- **Cabeceras:** una sola, `ID`, con el `commerceId` del body. [RegisterAccountKeysHandler.java · 38-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterAccountKeysHandler.java#L38-L40)
- **Qué lee de la respuesta:** el JSON con `accountType`, `accountNumber` y `accountBank`, que van al body de la llamada al servicio de llaves. Con un error HTTP usa una cuenta vacía y sigue; con cualquier otro fallo no hay cuenta y responde HTTP 412. [AccountBody.java · 10-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/AccountBody.java#L10-L13), [AccountCommerceConsumerHttp.java · 69-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AccountCommerceConsumerHttp.java#L69-L81), [RegisterAccountKeysHandler.java · 42-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterAccountKeysHandler.java#L42-L44)

### Llamada al servicio de llaves

- **Método y URL:** `POST` a la URL de la propiedad `qr.resgister.keys`, sin ruta ni parámetros agregados. [QrRielesParamStore.java · 50-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/QrRielesParamStore.java#L50-L51), [GenerateKeysConsumerHttp.java · 52-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/GenerateKeysConsumerHttp.java#L52-L57)
- **Qué lee de la respuesta:** solo el código HTTP, sin leer el cuerpo; sin respuesta usa 500. Ese código es el de la respuesta del endpoint. [GenerateKeysConsumerHttp.java · 63-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/GenerateKeysConsumerHttp.java#L63-L74), [RegisterAccountKeysHandler.java · 51-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterAccountKeysHandler.java#L51-L54)

Lo que recibe el servicio de llaves:

| Cabecera | Origen |
|---|---|
| `X-Request-ID` | Generado: fecha y hora `yyyyMMddHHmmss` seguidas de los últimos cinco dígitos de `numberDocument` |
| `User-Agent` | Cabecera `userAgent` |
| `X-CustIdentNum` | Body: `numberDocument` |
| `X-CustIdentType` | Body: `typeDocument`, en mayúsculas |
| `X-API-Key` | Configuración: `qr.apikeycore` |
| `X-Apigw-Api-Id` | Configuración: `qr.generation.requestHeaders.apigw-api-id` |
| `Content-Type` | Fijo: `application/json` |

[GenerateKeysRequestHeadersFactory.java · 36-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/GenerateKeysRequestHeadersFactory.java#L36-L58)

**Estructura · lo que envía al servicio externo**

```json
{
  "accountNumber": "123456789",
  "accountType": "CAHO",
  "emailContact": "prueba@example.com",
  "bankId": "0023"
}
```

`accountNumber`, `accountType` y `bankId` salen de la cuenta que devolvió el servicio de cuentas (`bankId` es su `accountBank`); `emailContact`, del body. [GenerateKeyRequestBody.java · 12-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/GenerateKeyRequestBody.java#L12-L17), [RegisterAccountKeysHandler.java · 57-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterAccountKeysHandler.java#L57-L64)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST`, pasa el body y la cabecera al handler y responde con el código de `statusCode`. Lleva `@InboundTrace` con la etiqueta `/v1/qr/register-keys` y deja el body en el log | [ValidateQrController.java · 79-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/ValidateQrController.java#L79-L88) |
| Handler | Busca la cuenta, arma el body, llama al servicio de llaves y arma la respuesta | [RegisterAccountKeysHandler.java · 35-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterAccountKeysHandler.java#L35-L71) |
| Factory de cabeceras | Arma las cabeceras para el servicio de llaves y genera su `X-Request-ID` | [GenerateKeysRequestHeadersFactory.java · 36-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/GenerateKeysRequestHeadersFactory.java#L36-L58) |
| Cliente de cuentas | Hace el `GET` al servicio de cuentas. Con error HTTP devuelve una cuenta vacía; con otro fallo, ninguna | [AccountCommerceConsumerHttp.java · 38-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AccountCommerceConsumerHttp.java#L38-L81) |
| Cliente de llaves | Hace el `POST` al servicio de llaves y devuelve solo el código HTTP | [GenerateKeysConsumerHttp.java · 34-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/GenerateKeysConsumerHttp.java#L34-L74) |
| Respuesta | `statusCode` y `message` | [RegisterAccountKeysResponseDto.java · 7-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/RegisterAccountKeysResponseDto.java#L7-L13) |
