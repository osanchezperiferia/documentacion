---
title: Actualizar llave
summary: Cambia en el servicio de llaves una llave del comercio por otra.
---
# Actualizar llave

Pide al servicio de llaves que cambie una llave por otra. Envía la llave actual, el nombre del comercio, la referencia de cámara y la llave nueva en `RefInfo`.

`PUT /v1/key/updateKey`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `idToken` | Sí | Token de sesión del comercio. Pasa por el [filtro de sesión](../index.md#filtro-de-sesión). Solo se usa si `bankId` llega vacío, para consultar la cuenta de pago; aun así, Micronaut exige que llegue |

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `documentNumber` | Texto | Sí | Número de documento del titular. Va en la cabecera `X-CustIdentNum` |
| `documentType` | Texto | Sí | Tipo de documento, como `CC`. Va en la cabecera `X-CustIdentType` |
| `ipAddress` | Texto | Sí | Dirección IP de quien hace la operación. Va en la cabecera `X-IPAddr` |
| `userAgent` | Texto | Sí | Navegador o cliente de quien hace la operación. Va en la cabecera `User-Agent` |
| `key` | Texto | No | Llave actual. Va en el primer `RefInfo` |
| `keyType` | Texto | No | Tipo de la llave actual, como `PHONE` |
| `businessName` | Texto | No | Nombre del comercio. Va en el segundo `RefInfo` |
| `newKey` | Texto | No | Llave nueva. Va en el cuarto `RefInfo` |
| `newKeyType` | Texto | No | Tipo de la llave nueva, como `NIT` |
| `bankId` | Texto | No | Código del banco, de cuatro dígitos, como `0023`. Va en `X-CompanyId`. Si llega vacío, se usa el de la cuenta de pago |

El servicio no valida el contenido de ningún campo. Los obligatorios lo son porque van en cabeceras: si faltan, la llamada falla con `Internal Consumer Error`. [UpdateKeyRequestDto.java · 13-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/model/dto/UpdateKeyRequestDto.java#L13-L22)

**Entrada · lo que recibe**

```json
{
  "documentNumber": "1000000001",
  "documentType": "CC",
  "ipAddress": "0.0.0.0",
  "userAgent": "Mozilla/5.0",
  "key": "3001234567",
  "keyType": "PHONE",
  "businessName": "Comercio Prueba",
  "newKey": "900000001",
  "newKeyType": "NIT",
  "bankId": "0023"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api) y de [Respuesta de los servicios de llaves](../index.md#respuesta-de-los-servicios-de-llaves).

### Respuestas

| HTTP | Cuerpo | Cuándo ocurre |
|---|---|---|
| 200 | La respuesta del servicio de llaves | Respondió con éxito y un cuerpo JSON. Pasan solo los campos que conoce `GeneralKeyResponse` |
| 200 | `X-RqUID` `ERROR`, `MsgDescription` `Service returned error: <código>` | El servicio de llaves respondió con un código de error (400 o mayor) |
| 200 | `X-RqUID` `ERROR`, `MsgDescription` `Connection Timeout` | Se agotó el tiempo de lectura de la llamada |
| 200 | `X-RqUID` `ERROR`, `MsgDescription` `Error parsing response` | La respuesta no se pudo leer como JSON |
| 200 | `X-RqUID` `ERROR`, `MsgDescription` `Internal Consumer Error` | Faltaba `documentNumber`, `documentType`, `ipAddress` o `userAgent`, que van en cabeceras; o se agotó el tiempo de conexión, o la respuesta llegó sin cuerpo |
| 400 | — | La petición llegó sin body o sin la cabecera `idToken` |
| 500 | — | El [filtro de sesión](../index.md#filtro-de-sesión) no pudo descifrar `idToken`. La petición no llega al controlador |
| 500 | — | `bankId` llegó vacío y falló la consulta de la cuenta de pago o la lectura de su token |
| 500 | — | `bankId` llegó vacío y la cuenta de pago no trae `data` o `accountBank` |

Cómo leer el resultado: Key Management no interpreta la respuesta del servicio de llaves ni guarda nada. Una respuesta sin `X-RqUID` `ERROR` es la del servicio de llaves.

### Ejemplos

**Salida · lo que responde** cuando el servicio de llaves contesta. Valores ficticios: qué campos llena depende de ese servicio.

```json
{
  "X-RqUID": "1768471800000",
  "KeyID": "900000001",
  "KeyType": "NIT",
  "xrqUID": "1768471800000"
}
```

**Salida · lo que responde** cuando la llamada falla:

```json
{
  "MessageInformation": {
    "MsgDescription": "Connection Timeout"
  },
  "X-RqUID": "ERROR",
  "xrqUID": "ERROR"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Actualizar llave
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant P as Servicio de cuentas de pago
  participant L as Servicio de llaves
  C->>S: PUT /updateKey con idToken y el body
  opt bankId vacío
    S->>P: GET con idToken
    alt Falla la consulta o el token
      S-->>C: HTTP 500
    else Cuenta leída
      P-->>S: Token con el banco
    end
  end
  S->>L: PUT con las cabeceras y el body
  alt Respuesta JSON
    L-->>S: Cuerpo de la respuesta
    S-->>C: HTTP 200 con esa respuesta
  else Error, tiempo agotado o cabecera sin valor
    S-->>C: HTTP 200 con X-RqUID ERROR
  end
```

**Paso a paso del diagrama**

1. El cliente envía `idToken` y el body; el controlador los pasa al handler. [KeyController.java · 49-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L49-L54)
2. Si `bankId` llega vacío, el handler consulta la cuenta de pago con el `idToken`. [UpdateKeyHandler.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/UpdateKeyHandler.java#L27-L32)
3. Si esa consulta o la lectura del token fallan, responde HTTP 500. [PaymentAccountService.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/PaymentAccountService.java#L27-L42)
4. El servicio de cuentas de pago responde un token. El servicio de dominio lo lee y el handler toma de él el banco. [PaymentAccountService.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/PaymentAccountService.java#L27-L42), [UpdateKeyHandler.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/UpdateKeyHandler.java#L27-L32)
5. Arma las cabeceras de identidad y el body, y el servicio de dominio las pasa al cliente HTTP, que hace un `PUT` a `key.updateKeyUrl.configUrl`. [KeyRequestHeadersFactory.java · 32-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L32-L35), [KeyRequestHeadersFactory.java · 74-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L74-L87), [KeyRequestHeadersFactory.java · 89-106](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L89-L106), [UpdateKeyService.java · 16-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/UpdateKeyService.java#L16-L19), [UpdateKeyConsumerHttp.java · 23-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/UpdateKeyConsumerHttp.java#L23-L35)
6. El servicio de llaves responde y el cliente lee el cuerpo como JSON. [KeyServiceHttpSupport.java · 57-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L57-L64)
7. Devuelve esa respuesta con HTTP 200. [KeyController.java · 49-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L49-L54)
8. Si la llamada falla, devuelve HTTP 200 con `X-RqUID` `ERROR` y el motivo. [KeyServiceHttpSupport.java · 66-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L66-L98)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones de actualizar llave
  A["Llega la petición"] --> B{"¿Trae body e idToken?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| F{"¿El filtro de sesión descifra idToken?"}
  F -->|No| R500F["HTTP 500 del filtro"]
  F -->|Sí| E{"¿Llegó bankId?"}
  E -->|No| C["Consulta la cuenta de pago"]
  C --> D{"¿Se leyó la cuenta?"}
  D -->|No| R500A["HTTP 500"]
  D -->|Sí| H
  E -->|Sí| H{"¿Todas las cabeceras tienen valor?"}
  H -->|No| RICE["X-RqUID ERROR, Internal Consumer Error"]
  H -->|Sí| I["PUT al servicio de llaves"]
  I --> J{"¿Cómo terminó la llamada?"}
  J -->|"Código 400 o mayor"| RSE["X-RqUID ERROR, Service returned error"]
  J -->|"Tiempo de lectura agotado"| RTO["X-RqUID ERROR, Connection Timeout"]
  J -->|"Respuesta que no es JSON"| RJS["X-RqUID ERROR, Error parsing response"]
  J -->|"Otro fallo"| RICE2["X-RqUID ERROR, Internal Consumer Error"]
  J -->|"Respuesta JSON"| ROK["HTTP 200 con la respuesta del servicio de llaves"]
```

### Llamada al servicio de cuentas de pago

Solo se hace si `bankId` llega nulo o vacío; de la cuenta solo se usa el banco.

- **Método y URL:** `GET` a la URL de la propiedad `api.account.configUrl`, con el parámetro `?product=QR` agregado. [AccountParameters.java · 11-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/AccountParameters.java#L11-L12), [PaymentAccountConsumerHttp.java · 70-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/portal/PaymentAccountConsumerHttp.java#L70-L79)
- **Qué lee de la respuesta:** `data.token`, un JWT que decodifica con `JwtManger` de la librería `dale-pasarela-commons` y la clave de `jwt.key.sha512`. Del contenido toma `accountNumber`, `accountType` y `accountBank`. [PaymentAccountService.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/PaymentAccountService.java#L27-L42), [PaymentAccountModel.java · 13-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/model/response/account/PaymentAccountModel.java#L13-L18)
- **Body:** no lleva.
- **Errores:** cualquier fallo de la llamada o del token se convierte en `PaymentAccountException`, que termina en HTTP 500. [PaymentAccountConsumerHttp.java · 51-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/portal/PaymentAccountConsumerHttp.java#L51-L67)

Lo que recibe el servicio de cuentas de pago:

| Cabecera | Origen |
|---|---|
| `Application` | Fijo: `MF_PASARELA_PBG` |
| `idToken` | Cabecera: `idToken`, tal como llegó |

[AccountRequestHeadersFactory.java · 15-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/AccountRequestHeadersFactory.java#L15-L23)

El banco se saca de `accountBank`, sin importar mayúsculas: `BBOG` da `0001`, `BPOP` da `0002`, `BOCC` da `0023`, `BAVV` da `0052` y `DALE` da `0097`. Cualquier otro valor da texto vacío, y `X-CompanyId` se envía vacío. [CommonOperation.java · 22-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/validation/CommonOperation.java#L22-L37)

Deja en el log el código y el cuerpo de la respuesta, con el token. [PaymentAccountConsumerHttp.java · 46-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/portal/PaymentAccountConsumerHttp.java#L46-L47)

### Llamada al servicio de llaves

- **Método y URL:** `PUT` a la URL de la propiedad `key.updateKeyUrl.configUrl`, sin ruta ni parámetros agregados. [KeyParameters.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L22-L23), [UpdateKeyConsumerHttp.java · 23-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/UpdateKeyConsumerHttp.java#L23-L35)
- **Qué lee de la respuesta:** el cuerpo completo, como `GeneralKeyResponse`; si falla, arma la respuesta de error de [Respuesta de los servicios de llaves](../index.md#respuesta-de-los-servicios-de-llaves). [KeyServiceHttpSupport.java · 45-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L45-L98)
- **Tiempo de espera:** los segundos de `key.integration.timeout.seconds` o, si no está configurada o no es válida, 29. [IntegrationTimeoutProperties.java · 20-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/IntegrationTimeoutProperties.java#L20-L46)

Lo que recibe el servicio de llaves:

| Cabecera | Origen |
|---|---|
| `X-RqUID` | Generado: milisegundos desde 1970 en el momento de la llamada |
| `X-ClientDt` | Generado: fecha y hora actuales, `yyyy-MM-dd'T'HH:mm:ss.SSS` |
| `User-Agent` | Body: `userAgent` |
| `X-IPAddr` | Body: `ipAddress` |
| `X-API-Key` | Configuración: `key.apikeycore` |
| `Content-Type` | Fijo: `application/json` |
| `X-Apigw-Api-Id` | Configuración: `key.apigw-api-id` |
| `X-CustIdentNum` | Body: `documentNumber` |
| `X-CustIdentType` | Body: `documentType` |
| `X-CompanyId` | Body: `bankId` o, si llega vacío, el banco de la cuenta de pago |
| `X-Channel` | Fijo: `AvalPay` |
| `X-MainDirectory` | Configuración: `key.camara-reference`, solo si vale `ENT`; si no, no se envía |

[KeyRequestHeadersFactory.java · 32-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L32-L35), [KeyRequestHeadersFactory.java · 74-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L74-L87), [KeyRequestHeadersFactory.java · 89-106](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L89-L106)

**Estructura · lo que envía al servicio externo**

```json
{
  "RefInfo": [
    {
      "RefType": "PHONE",
      "RefId": "3001234567"
    },
    {
      "RefType": "1",
      "RefId": "Comercio Prueba"
    },
    {
      "RefType": "TXSPBVI",
      "RefId": "<key.camara-reference>"
    },
    {
      "RefType": "NIT",
      "RefId": "900000001"
    }
  ]
}
```

`RefInfo` lleva cuatro elementos, en este orden: la llave actual, `businessName` con `RefType` `1`, el valor de `key.camara-reference` (con `RefType` `1` si vale `ENT` o `TXSPBVI` si no) y la llave nueva. El modelo admite `PersonInfo` y `XferInfo`, pero el armado no los llena. [UpdateRequestBodyFactory.java · 18-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/UpdateRequestBodyFactory.java#L18-L42)

Deja en el log las cabeceras que envía, con la `X-API-Key`, el body y la respuesta. [KeyServiceHttpSupport.java · 53-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L53-L62)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe la petición y pasa `idToken` y el body al handler | [KeyController.java · 49-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L49-L54) |
| Handler | Resuelve el banco, arma la llamada y la delega | [UpdateKeyHandler.java · 24-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/UpdateKeyHandler.java#L24-L38) |
| Armado de cabeceras de cuenta | Construye `Application` e `idToken` para el servicio de cuentas de pago | [AccountRequestHeadersFactory.java · 15-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/AccountRequestHeadersFactory.java#L15-L23) |
| Servicio de cuenta de pago | Llama al servicio de cuentas por su puerto y decodifica el token | [PaymentAccountService.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/PaymentAccountService.java#L27-L42) |
| Cliente de cuentas de pago | Implementa el puerto: hace el `GET` y convierte cualquier fallo en `PaymentAccountException` | [PaymentAccountConsumerHttp.java · 36-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/portal/PaymentAccountConsumerHttp.java#L36-L80) |
| Conversión del banco | Pasa `accountBank` a código de cuatro dígitos | [CommonOperation.java · 22-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/validation/CommonOperation.java#L22-L37) |
| Armado de cabeceras | Construye las cabeceras de identidad | [KeyRequestHeadersFactory.java · 32-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L32-L35), [KeyRequestHeadersFactory.java · 74-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L74-L87), [KeyRequestHeadersFactory.java · 89-106](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L89-L106) |
| Armado del body | Construye los cuatro `RefInfo` | [UpdateRequestBodyFactory.java · 18-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/UpdateRequestBodyFactory.java#L18-L42) |
| Servicio de dominio | Pasa la llamada al cliente por su puerto | [UpdateKeyService.java · 16-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/UpdateKeyService.java#L16-L19) |
| Cliente externo | Implementa el puerto con `PUT` a `key.updateKeyUrl.configUrl` | [UpdateKeyConsumerHttp.java · 23-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/UpdateKeyConsumerHttp.java#L23-L35) |
| Soporte HTTP | Hace la llamada, la deja en el log y convierte los fallos en `X-RqUID` `ERROR` | [KeyServiceHttpSupport.java · 45-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L45-L98) |
| Tiempo de espera | Fija cuánto espera el cliente HTTP para conectar y para leer | [IntegrationTimeoutProperties.java · 20-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/IntegrationTimeoutProperties.java#L20-L46), [MicronautHttpClientTimeoutListener.java · 22-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/MicronautHttpClientTimeoutListener.java#L22-L27) |
| Servicio de llaves | Servicio externo. Su URL sale de `key.updateKeyUrl.configUrl` | [KeyParameters.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L22-L23) |
