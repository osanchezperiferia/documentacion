---
title: Inscribir llave
summary: Inscribe la llave de un comercio en el servicio de llaves, con la cuenta que da el servicio de cuentas de pago.
---
# Inscribir llave

Inscribe una llave del comercio en el servicio de llaves. Siempre consulta antes la cuenta de pago del comercio, porque el número y el tipo de cuenta que envía salen de ahí. Responde lo que conteste el servicio de llaves.

`POST /v1/key/enroll`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `idToken` | Sí | Token de sesión del comercio. Pasa por el [filtro de sesión](../index.md#filtro-de-sesión) y se reenvía, tal como llega, al servicio de cuentas de pago |

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `documentNumber` | Texto | Sí | Número de documento del titular. Va en la cabecera `X-CustIdentNum` |
| `documentType` | Texto | Sí | Tipo de documento, como `CC`. Va en la cabecera `X-CustIdentType` |
| `ipAddress` | Texto | Sí | Dirección IP de quien hace la inscripción. Va en la cabecera `X-IPAddr` |
| `userAgent` | Texto | Sí | Navegador o cliente de quien hace la inscripción. Va en la cabecera `User-Agent` |
| `requestDate` | Texto | Sí | Fecha de la solicitud. Va en la cabecera `X-ClientDt`, en lugar de la fecha actual. El servicio no revisa su formato |
| `personType` | Texto | Sí | Tipo de persona. Con `PN` (sin importar mayúsculas) el nombre se envía como persona natural; con otro valor, como razón social. Nulo, la petición falla con HTTP 500 |
| `key` | Texto | No | La llave que se inscribe. Va en el primer `RefInfo` como `RefId` |
| `keyType` | Texto | No | Tipo de la llave, como `PHONE`. Va en el primer `RefInfo` como `RefType` |
| `businessName` | Texto | No | Nombre del comercio. Va en el segundo `RefInfo` y como nombre de la persona |
| `bankId` | Texto | No | Código del banco, de cuatro dígitos, como `0023`. Si llega vacío, se usa el de la cuenta de pago |

El servicio no valida el contenido de ningún campo. Los obligatorios lo son porque, si faltan, la petición falla: `personType` con HTTP 500 y los que van en cabeceras con `Internal Consumer Error`. [EnrollmentRequestDto.java · 13-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/model/dto/EnrollmentRequestDto.java#L13-L22), [EnrollmentRequestBodyFactory.java · 44-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/EnrollmentRequestBodyFactory.java#L44-L56)

**Entrada · lo que recibe**

```json
{
  "documentNumber": "1000000001",
  "documentType": "CC",
  "ipAddress": "0.0.0.0",
  "key": "3001234567",
  "keyType": "PHONE",
  "businessName": "Comercio Prueba",
  "userAgent": "Mozilla/5.0",
  "requestDate": "2026-01-15T10:30:00.000",
  "personType": "PN",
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
| 200 | `X-RqUID` `ERROR`, `MsgDescription` `Internal Consumer Error` | Faltaba `documentNumber`, `documentType`, `ipAddress`, `userAgent` o `requestDate`, que van en cabeceras; o se agotó el tiempo de conexión, o la respuesta llegó sin cuerpo |
| 400 | — | La petición llegó sin body o sin la cabecera `idToken` |
| 500 | — | El [filtro de sesión](../index.md#filtro-de-sesión) no pudo descifrar `idToken`. La petición no llega al controlador |
| 500 | — | Falló la consulta de la cuenta de pago: error HTTP, tiempo agotado, respuesta que no es JSON o token que no se decodifica |
| 500 | — | La respuesta de la cuenta de pago no trae `data`, o su token no trae `accountBank` |
| 500 | — | `personType` llegó nulo. Se consultó la cuenta, pero no se llama al servicio de llaves |

Cómo leer el resultado: la llave quedó inscrita según lo que diga la respuesta del servicio de llaves. Key Management no interpreta esa respuesta ni guarda nada.

### Ejemplos

**Salida · lo que responde** cuando el servicio de llaves contesta. Valores ficticios: qué campos llena depende de ese servicio.

```json
{
  "FullName": "Comercio Prueba",
  "KeyType": "PHONE",
  "X-RqUID": "1768471800000",
  "KeyID": "3001234567",
  "BankId": "0023",
  "AcctId": "123456789",
  "AcctType": "CAHO",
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
  accTitle: Inscripción de una llave
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant P as Servicio de cuentas de pago
  participant L as Servicio de llaves
  C->>S: POST /enroll con idToken y los datos de la llave
  S->>P: GET con idToken
  alt Falla la consulta o el token
    S-->>C: HTTP 500
  else Cuenta leída
    P-->>S: Token con la cuenta y el banco
    alt personType nulo
      S-->>C: HTTP 500
    else Datos para armar la llamada
      S->>L: POST con las cabeceras y el body armados
      alt Respuesta JSON
        L-->>S: Cuerpo de la respuesta
        S-->>C: HTTP 200 con esa respuesta
      else Error, tiempo agotado o cabecera sin valor
        S-->>C: HTTP 200 con X-RqUID ERROR
      end
    end
  end
```

**Paso a paso del diagrama**

1. El cliente envía `idToken` y el body; el controlador los pasa al handler. [KeyController.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L29-L34)
2. El handler consulta siempre la cuenta de pago con el `idToken`. [EnrollmentHandler.java · 25-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/EnrollmentHandler.java#L25-L29)
3. Si la consulta o la lectura del token fallan, responde HTTP 500. [PaymentAccountService.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/PaymentAccountService.java#L27-L42)
4. Toma el `bankId` del body o, si llega vacío, el banco de la cuenta. [EnrollmentHandler.java · 31-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/EnrollmentHandler.java#L31-L35)
5. Arma las cabeceras de identidad y pone `requestDate` como `X-ClientDt`. [KeyRequestHeadersFactory.java · 37-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L37-L44)
6. Arma el body; si `personType` es nulo, falla con HTTP 500. [EnrollmentRequestBodyFactory.java · 24-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/EnrollmentRequestBodyFactory.java#L24-L91)
7. El servicio de dominio pasa las cabeceras y el body al cliente HTTP, que hace un `POST` a `key.enrollment.configUrl`. [EnrollmentService.java · 16-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/EnrollmentService.java#L16-L19), [EnrollmentConsumerHttp.java · 23-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/EnrollmentConsumerHttp.java#L23-L35)
8. Si el servicio de llaves responde JSON, lo devuelve con HTTP 200. [KeyServiceHttpSupport.java · 57-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L57-L64)
9. Si la llamada falla, devuelve HTTP 200 con `X-RqUID` `ERROR` y el motivo. [KeyServiceHttpSupport.java · 66-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L66-L98)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al inscribir una llave
  A["Llega la petición"] --> B{"¿Trae body e idToken?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| F{"¿El filtro de sesión descifra idToken?"}
  F -->|No| R500F["HTTP 500 del filtro"]
  F -->|Sí| C["Consulta la cuenta de pago"]
  C --> D{"¿Se leyó la cuenta?"}
  D -->|No| R500A["HTTP 500"]
  D -->|Sí| E{"¿Llegó bankId?"}
  E -->|No| E2["Usa el banco de la cuenta"]
  E -->|Sí| G{"¿personType es nulo?"}
  E2 --> G
  G -->|Sí| R500P["HTTP 500"]
  G -->|No| H{"¿Todas las cabeceras tienen valor?"}
  H -->|No| RICE["X-RqUID ERROR, Internal Consumer Error"]
  H -->|Sí| I["POST al servicio de llaves"]
  I --> J{"¿Cómo terminó la llamada?"}
  J -->|"Código 400 o mayor"| RSE["X-RqUID ERROR, Service returned error"]
  J -->|"Tiempo de lectura agotado"| RTO["X-RqUID ERROR, Connection Timeout"]
  J -->|"Respuesta que no es JSON"| RJS["X-RqUID ERROR, Error parsing response"]
  J -->|"Otro fallo"| RICE2["X-RqUID ERROR, Internal Consumer Error"]
  J -->|"Respuesta JSON"| ROK["HTTP 200 con la respuesta del servicio de llaves"]
```

### Llamada al servicio de cuentas de pago

Se hace en todas las inscripciones, aunque el body traiga `bankId`: la cuenta aporta `AcctId` y `AcctType`.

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

- **Método y URL:** `POST` a la URL de la propiedad `key.enrollment.configUrl`, sin ruta ni parámetros agregados. [KeyParameters.java · 25-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L25-L26), [EnrollmentConsumerHttp.java · 23-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/EnrollmentConsumerHttp.java#L23-L35)
- **Qué lee de la respuesta:** el cuerpo completo, como `GeneralKeyResponse`; si falla, arma la respuesta de error de [Respuesta de los servicios de llaves](../index.md#respuesta-de-los-servicios-de-llaves). [KeyServiceHttpSupport.java · 45-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L45-L98)
- **Tiempo de espera:** los segundos de `key.integration.timeout.seconds` o, si no está configurada o no es válida, 29. [IntegrationTimeoutProperties.java · 20-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/IntegrationTimeoutProperties.java#L20-L46)

Lo que recibe el servicio de llaves:

| Cabecera | Origen |
|---|---|
| `X-RqUID` | Generado: milisegundos desde 1970 en el momento de la llamada |
| `X-ClientDt` | Body: `requestDate` |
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

[KeyRequestHeadersFactory.java · 74-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L74-L87), [KeyRequestHeadersFactory.java · 89-106](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L89-L106), [KeyRequestHeadersFactory.java · 37-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L37-L44)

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
    }
  ],
  "PersonInfo": {
    "PersonName": {
      "LastName": "null",
      "FirstName": "Comercio Prueba",
      "SecondLastName": "null",
      "MiddleName": "null"
    },
    "PersonType": "PN"
  },
  "XferInfo": {
    "CardAcctIdFrom": {
      "CardAcctId": {
        "AcctId": "123456789",
        "AcctType": "CAHO",
        "BankInfo": {
          "BankId": "0023"
        },
        "PreferredIndicator": "S"
      }
    }
  },
  "BankAcctStatus": {
    "StatusDesc": "ACTIVA",
    "EffDt": "2026-01-15T08:00:00.000",
    "Consent": "S",
    "EffDtConsent": "2026-01-15T08:00:00.000"
  }
}
```

Cómo se arma:

- `RefInfo` lleva tres elementos: la llave y su tipo; `businessName` con `RefType` `1`; y el valor de `key.camara-reference`, con `RefType` `1` si vale `ENT` o `TXSPBVI` si no. [EnrollmentRequestBodyFactory.java · 27-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/EnrollmentRequestBodyFactory.java#L27-L40)
- `PersonName` lleva `businessName` como `FirstName` y el texto `null` en los demás nombres si `personType` es `PN`. Con otro tipo, solo `LegalName`. [EnrollmentRequestBodyFactory.java · 42-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/EnrollmentRequestBodyFactory.java#L42-L56)
- `AcctId` y `AcctType` salen de la cuenta de pago; `BankId`, del `bankId` resuelto. `PreferredIndicator`, `StatusDesc` y `Consent` son fijos. [EnrollmentRequestBodyFactory.java · 63-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/EnrollmentRequestBodyFactory.java#L63-L83)
- `EffDt` y `EffDtConsent` no son la hora de la petición: la fecha se calcula una vez, al crear el armador del body, y se repite hasta que el servicio se reinicia. [EnrollmentRequestBodyFactory.java · 22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/EnrollmentRequestBodyFactory.java#L22)

Los campos sin valor no se envían, por la misma regla de las [respuestas](../index.md#cómo-responde-la-api).

El log de salida marca esta llamada como `identInquiry`, no como inscripción. [EnrollmentConsumerHttp.java · 24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/EnrollmentConsumerHttp.java#L24)

Deja en el log las cabeceras que envía, con la `X-API-Key`, el body y la respuesta. [KeyServiceHttpSupport.java · 53-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L53-L62)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST /enroll` y pasa `idToken` y el body al handler | [KeyController.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L29-L34) |
| Handler | Consulta la cuenta, resuelve el banco, arma la llamada y la delega | [EnrollmentHandler.java · 25-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/EnrollmentHandler.java#L25-L41) |
| Armado de cabeceras de cuenta | Construye `Application` e `idToken` para el servicio de cuentas de pago | [AccountRequestHeadersFactory.java · 15-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/AccountRequestHeadersFactory.java#L15-L23) |
| Servicio de cuenta de pago | Llama al servicio de cuentas por su puerto y decodifica el token | [PaymentAccountService.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/PaymentAccountService.java#L27-L42) |
| Cliente de cuentas de pago | Implementa el puerto: hace el `GET` y convierte cualquier fallo en `PaymentAccountException` | [PaymentAccountConsumerHttp.java · 36-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/portal/PaymentAccountConsumerHttp.java#L36-L80) |
| Conversión del banco | Pasa `accountBank` a código de cuatro dígitos | [CommonOperation.java · 22-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/validation/CommonOperation.java#L22-L37) |
| Armado de cabeceras | Construye las cabeceras de identidad y reemplaza `X-ClientDt` | [KeyRequestHeadersFactory.java · 37-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L37-L44) |
| Armado del body | Construye `RefInfo`, `PersonInfo`, `XferInfo` y `BankAcctStatus` | [EnrollmentRequestBodyFactory.java · 24-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/EnrollmentRequestBodyFactory.java#L24-L91) |
| Servicio de dominio | Pasa las cabeceras y el body al cliente por su puerto, `EnrollmentConsumer` | [EnrollmentService.java · 16-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/EnrollmentService.java#L16-L19) |
| Cliente externo | Implementa el puerto con `POST` a `key.enrollment.configUrl` | [EnrollmentConsumerHttp.java · 23-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/EnrollmentConsumerHttp.java#L23-L35) |
| Soporte HTTP | Hace la llamada, la deja en el log y convierte los fallos en `X-RqUID` `ERROR` | [KeyServiceHttpSupport.java · 45-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L45-L98) |
| Tiempo de espera | Fija cuánto espera el cliente HTTP para conectar y para leer | [IntegrationTimeoutProperties.java · 20-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/IntegrationTimeoutProperties.java#L20-L46), [MicronautHttpClientTimeoutListener.java · 22-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/MicronautHttpClientTimeoutListener.java#L22-L27) |
| Servicio de llaves | Servicio externo que inscribe la llave. Su URL sale de `key.enrollment.configUrl` | [KeyParameters.java · 25-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L25-L26) |
