---
title: Consultar sugerencias de llave
summary: Pide al banco del comercio sugerencias de llave y responde la lista.
---
# Consultar sugerencias de llave

Pide al banco del comercio una lista de llaves sugeridas. El banco sale de `bankId`, y cada banco recibe cabeceras y body distintos. Antes pide un token al servicio de autorización del banco y, si llega `tokenId`, consulta la cuenta de pago.

`POST /v1/key/suggestionKey`

## Entrada

No lleva cabeceras propias ni parámetros de ruta o de consulta.

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `bankId` | Texto | Sí | Código del banco: `0001`, `0002`, `0023`, `0052` o `0097`. Elige la estrategia del banco; con otro valor, la petición falla con HTTP 500. Va en `X-CompanyId` |
| `tokenId` | Texto | Depende | Token de sesión del comercio. Se usa como `idToken` para consultar la cuenta. Sin él, los bancos que envían la cuenta (`0001`, `0002`, `0023`, `0052`) fallan con HTTP 500 |
| `documentType` | Texto | No | Tipo de documento, como `CC`. Va en `X-GovIssueIdentType` y, para `0023`, en `X-CustIdentType` |
| `documentNumber` | Texto | No | Número de documento. Va en `X-IdentSerialNum` y, para `0023`, en `X-CustIdentNum` |
| `ipAddress` | Texto | No | Dirección IP de quien consulta. Va en `X-IPAddr`, salvo para `0023`, que la envía vacía |
| `customerType` | Texto | No | Tipo de cliente. Solo lo usa `0002`, en `CustInfo.CustType` |
| `legalDocumentNumber` | Texto | No | Documento para el inicio de sesión. Solo lo usa `0052`, en `X-CustLoginId` |
| `firstName` | Texto | No | Nombre. Lo usan `0023` y `0052`, en `PersonInfo` |
| `lastName` | Texto | No | Apellido. Lo usan `0023` y `0052`, en `PersonInfo` |

El servicio no valida el contenido de ningún campo. [SuggestionKeyDto.java · 13-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/model/dto/SuggestionKeyDto.java#L13-L21)

**Entrada · lo que recibe**

```json
{
  "bankId": "0023",
  "documentType": "CC",
  "documentNumber": "1000000001",
  "ipAddress": "0.0.0.0",
  "customerType": "PN",
  "legalDocumentNumber": "1000000001",
  "tokenId": "<idToken del comercio>",
  "firstName": "Ana",
  "lastName": "Prueba"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Responde `tag`, `errorCode` y `errorMessage`; los vacíos no aparecen.

### Respuestas

| HTTP | Cuerpo | Cuándo ocurre |
|---|---|---|
| 200 | `tag` con las sugerencias | El banco respondió sin `MsgRsHdr.Status.StatusCode`. `tag` junta `PswdInfo.Pswd` y los `PswdInfo.AlternatePswd` que no están en blanco |
| 200 | `{}` | El banco respondió sin `StatusCode` y sin sugerencias |
| 200 | `errorCode` y `errorMessage` del banco | La respuesta del banco trae `MsgRsHdr.Status.StatusCode` con valor, sea cual sea su código HTTP |
| 200 | `errorCode` `ERROR`, `errorMessage` `Service returned error: <código>` | El banco respondió con un código fuera de 2xx y un cuerpo que no se puede leer |
| 200 | `errorCode` `ERROR`, `errorMessage` `Error parsing request/response` | El banco respondió 2xx con un cuerpo que no es JSON |
| 200 | `errorCode` `ERROR`, `errorMessage` con el error de red | Se agotó el tiempo de conexión o de lectura, o falló la red o el TLS |
| 200 | `errorCode` `ERROR`, `errorMessage` `Internal Consumer Error` | Otro fallo de la llamada al banco |
| 400 | — | La petición llegó sin body |
| 500 | — | `bankId` no es uno de los cinco bancos |
| 500 | — | `tokenId` llegó y falló la consulta de la cuenta de pago o la lectura de su token |
| 500 | — | El banco no es `0097` y no llegó `tokenId`: el body necesita la cuenta |
| 500 | — | Falló la creación del cliente Apache, por ejemplo porque no se pudo leer `gou.jks` |

Cómo leer el resultado: hay sugerencias si llega `tag`. Si llega `errorCode`, la consulta falló y `errorMessage` dice por qué.

### Ejemplos

**Salida · lo que responde** con sugerencias:

```json
{
  "tag": [
    "3001234567",
    "comercio.prueba"
  ]
}
```

**Salida · lo que responde** si el banco rechaza la consulta. Valores ficticios:

```json
{
  "errorCode": "ERROR",
  "errorMessage": "Service returned error: 401"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de sugerencias de llave
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant P as Servicio de cuentas de pago
  participant A as Autorización del banco
  participant B as Servicio de sugerencias del banco
  C->>S: POST /suggestionKey con el banco y los datos
  alt bankId desconocido
    S-->>C: HTTP 500
  else Banco conocido
    opt Llega tokenId
      S->>P: GET con tokenId como idToken
      P-->>S: Token con la cuenta
    end
    S->>A: POST con el client_id y el client_secret del banco
    A-->>S: Token de acceso, o el texto del error
    alt Falta la cuenta que el banco necesita
      S-->>C: HTTP 500
    else Body armado
      S->>B: POST con las cabeceras y el body del banco
      B-->>S: Respuesta
      S-->>C: HTTP 200 con tag o con errorCode
    end
  end
```

**Paso a paso del diagrama**

1. El cliente envía el body; el controlador lo pasa al handler. [SuggestionController.java · 24-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/SuggestionController.java#L24-L28)
2. El handler elige la estrategia del banco por `bankId`; si no existe, responde HTTP 500. [BankSuggestionStrategyResolver.java · 19-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/BankSuggestionStrategyResolver.java#L19-L22)
3. Si `tokenId` no está en blanco, consulta la cuenta de pago con él. Si no, sigue sin cuenta. [SuggestionKeyHandler.java · 43-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/SuggestionKeyHandler.java#L43-L48)
4. El servicio de cuentas de pago responde un token, y el servicio de dominio lee de él la cuenta. [PaymentAccountService.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/PaymentAccountService.java#L27-L42)
5. Arma las cabeceras comunes; al pedir `Authorization`, la estrategia llama al servicio de autorización del banco. [SuggestionRequestHeadersFactory.java · 19-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/SuggestionRequestHeadersFactory.java#L19-L37), [AuthTokenConsumerHttp.java · 37-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/AuthTokenConsumerHttp.java#L37-L51)
6. El banco responde el token de acceso. Si la llamada falla, el cliente devuelve el texto del error, que viaja igual en `Authorization`. [AuthTokenConsumerHttp.java · 51-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/AuthTokenConsumerHttp.java#L51-L80)
7. La estrategia agrega sus cabeceras y arma su body; los bancos que envían la cuenta fallan con HTTP 500 si no la hay. [SuggestionKeyHandler.java · 29-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/SuggestionKeyHandler.java#L29-L41), [AbstractBankSuggestionStrategy.java · 23-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/AbstractBankSuggestionStrategy.java#L23-L27)
8. El servicio de dominio pasa todo al cliente Apache, que hace un `POST` a la URL de sugerencias del banco. [SuggestionKeyService.java · 23-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/SuggestionKeyService.java#L23-L30), [SuggestionKeyConsumerHttp.java · 44-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/SuggestionKeyConsumerHttp.java#L44-L82)
9. El banco responde y el cliente lee el cuerpo. Si no hay una respuesta que se pueda leer, arma una con `StatusCode` `ERROR`. [SuggestionKeyConsumerHttp.java · 56-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/SuggestionKeyConsumerHttp.java#L56-L82), [SuggestionKeyConsumerHttp.java · 88-105](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/SuggestionKeyConsumerHttp.java#L88-L105)
10. Si la respuesta trae `StatusCode`, la devuelve como `errorCode`; si no, junta las sugerencias en `tag`. En los dos casos responde HTTP 200. [SuggestionKeyService.java · 32-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/SuggestionKeyService.java#L32-L64), [SuggestionController.java · 24-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/SuggestionController.java#L24-L28)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar sugerencias de llave
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿bankId es uno de los cinco bancos?"}
  C -->|No| R500B["HTTP 500"]
  C -->|Sí| D{"¿Llega tokenId?"}
  D -->|Sí| E["Consulta la cuenta de pago"]
  E --> E2{"¿Se leyó la cuenta?"}
  E2 -->|No| R500A["HTTP 500"]
  E2 -->|Sí| F["Pide el token al banco"]
  D -->|No| F
  F --> G{"¿El body necesita la cuenta y no la hay?"}
  G -->|Sí| R500C["HTTP 500"]
  G -->|No| H["POST al servicio de sugerencias"]
  H --> I{"¿Cómo terminó la llamada?"}
  I -->|"Fallo de red o tiempo agotado"| RNET["errorCode ERROR con el error"]
  I -->|"Código fuera de 2xx sin cuerpo legible"| RSE["errorCode ERROR, Service returned error"]
  I -->|"2xx que no es JSON"| RJS["errorCode ERROR, Error parsing request/response"]
  I -->|"Respuesta legible"| J{"¿Trae StatusCode?"}
  J -->|Sí| RERR["errorCode y errorMessage del banco"]
  J -->|No| ROK["tag con las sugerencias"]
```

### Llamada al servicio de cuentas de pago

Solo se hace si `tokenId` llega con valor. La usan todos los bancos menos `0097`.

- **Método y URL:** `GET` a la URL de la propiedad `api.account.configUrl`, con el parámetro `?product=QR` agregado. [AccountParameters.java · 11-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/AccountParameters.java#L11-L12), [PaymentAccountConsumerHttp.java · 70-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/portal/PaymentAccountConsumerHttp.java#L70-L79)
- **Qué lee de la respuesta:** `data.token`, un JWT que decodifica con `JwtManger` de la librería `dale-pasarela-commons` y la clave de `jwt.key.sha512`. Del contenido toma `accountNumber` y `accountType`. [PaymentAccountService.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/PaymentAccountService.java#L27-L42), [PaymentAccountModel.java · 13-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/model/response/account/PaymentAccountModel.java#L13-L18)
- **Body:** no lleva.
- **Errores:** cualquier fallo de la llamada o del token termina en HTTP 500. [PaymentAccountConsumerHttp.java · 51-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/portal/PaymentAccountConsumerHttp.java#L51-L67)

Lo que recibe el servicio de cuentas de pago:

| Cabecera | Origen |
|---|---|
| `Application` | Fijo: `MF_PASARELA_PBG` |
| `idToken` | Body: `tokenId` |

[AccountRequestHeadersFactory.java · 15-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/AccountRequestHeadersFactory.java#L15-L23)

### Llamada al servicio de autorización del banco

Se hace en cada petición, antes de la llamada al banco: el token no se guarda entre peticiones.

- **Método y URL:** `POST` a la URL de la propiedad `key.authorization.endpoint-<banco>` del banco elegido (`bbog`, `bpop`, `bocc`, `bavv` o `dale`). [KeyParameters.java · 61-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L61-L74), [AuthTokenConsumerHttp.java · 38-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/AuthTokenConsumerHttp.java#L38-L64)
- **Qué lee de la respuesta:** `token_type` y `access_token`, y arma `Authorization` como `token_type access_token`. [TokenResponse.java · 15-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/model/response/token/TokenResponse.java#L15-L25)
- **Cliente:** Apache HttpClient con el certificado de `gou.jks`, TLSv1.3, sin verificar el nombre del servidor y confiando en cualquier certificado. Ver [Inconsistencias](../../configuracion/inconsistencias.md). [HttpClientKeyConfiguration.java · 106-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/HttpClientKeyConfiguration.java#L106-L164)

Lo que recibe el servicio de autorización:

| Cabecera | Origen |
|---|---|
| `Content-Type` | Fijo: `application/x-www-form-urlencoded` |
| `Accept` | Fijo: `application/json` |

**Estructura · lo que envía al servicio externo**

```text
grant_type=client_credentials&client_id=<key.client.id-banco>&client_secret=<key.client.secret-banco>&scope=scope_1
```

Las propiedades del banco usan sufijos cortos: `avv`, `bog`, `pop`, `occ` y `dale`. [KeyParameters.java · 85-113](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L85-L113)

Si el servicio de autorización falla, el texto que devuelve no es un token, pero igual se envía como `Authorization` al banco. [AuthTokenConsumerHttp.java · 57-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/AuthTokenConsumerHttp.java#L57-L80)

| Resultado | Valor de `Authorization` |
|---|---|
| Respuesta 2xx con JSON | `token_type access_token` |
| Código fuera de 2xx | El cuerpo de la respuesta, tal cual |
| Tiempo agotado o fallo de red | `Internal Consumer Error` |
| Respuesta 2xx que no es JSON | `Error parsing response` |

Deja en el log la URL, el código y el cuerpo de la respuesta, con el token. [AuthTokenConsumerHttp.java · 55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/AuthTokenConsumerHttp.java#L55)

### Llamada al servicio de sugerencias del banco

- **Método y URL:** `POST` a la URL de la propiedad `key.suggestion.<banco>.url` del banco elegido, sin ruta ni parámetros agregados. [KeyParameters.java · 46-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L46-L59), [SuggestionKeyConsumerHttp.java · 107-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/SuggestionKeyConsumerHttp.java#L107-L114)
- **Qué lee de la respuesta:** `MsgRsHdr.Status.StatusCode` y `StatusDesc` para saber si hubo error, y `PswdInfo.Pswd` y `PswdInfo.AlternatePswd` para las sugerencias. [SuggestionKeyResponse.java · 14-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/model/response/suggestion/SuggestionKeyResponse.java#L14-L21)
- **Errores:** un código fuera de 2xx se lee igual si el cuerpo es JSON; si no, da `Service returned error`. [SuggestionKeyConsumerHttp.java · 62-94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/SuggestionKeyConsumerHttp.java#L62-L94)
- **Tiempo de espera:** el de `key.integration.timeout.seconds` o 29 segundos, para conectar y para leer. [IntegrationTimeoutProperties.java · 20-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/IntegrationTimeoutProperties.java#L20-L46)

Cabeceras comunes a todos los bancos:

| Cabecera | Origen |
|---|---|
| `X-RqUID` | Generado: milisegundos desde 1970 |
| `X-Channel` | Fijo: `MB` |
| `X-CompanyId` | Body: `bankId` |
| `X-GovIssueIdentType` | Body: `documentType` |
| `X-IdentSerialNum` | Body: `documentNumber` |
| `X-IPAddr` | Body: `ipAddress` |
| `X-ClientDt` | Generado: fecha y hora actuales, `yyyy-MM-dd'T'HH:mm:ss.SSS` |
| `Authorization` | Generado: resultado de la llamada de autorización |
| `X-IBM-Client-Id` | Configuración: `key.client.id-<banco>` |

[SuggestionRequestHeadersFactory.java · 19-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/SuggestionRequestHeadersFactory.java#L19-L37)

Lo que cambia por banco:

| Banco | Cabeceras que agrega o cambia | Body | Evidencia |
|---|---|---|---|
| `0001` | `X-Name`: `SPI` | `PswdInfo` y `DepAcctId` con la cuenta | [BbogStrategy.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/BbogStrategy.java#L29-L39) |
| `0002` | Ninguna nueva | `PswdInfo`, `DepAcctId` con la cuenta y `BankInfo.BankId` (`bankId`), y `CustInfo.CustType` (`customerType`) | [BpopStrategy.java · 29-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/BpopStrategy.java#L29-L46) |
| `0023` | `X-CustIdentNum` y `X-CustIdentType` del body; `X-IPAddr` vacía | `PswdInfo`, `DepAcctId` con el tipo de cuenta traducido (`SDA` a `CAHO`, `DDA` a `CCTE`), `PersonInfo` y `BankAcctStatus` con `INICIADO` y la fecha actual más `Z` | [BoccStrategy.java · 29-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/BoccStrategy.java#L29-L65) |
| `0052` | `X-NextDt`: fecha actual; `X-CustLoginId`: `legalDocumentNumber` | `PswdInfo`, `DepAcctId` con la cuenta y `PersonInfo` | [BavvStrategy.java · 29-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/BavvStrategy.java#L29-L48) |
| `0097` | Ninguna nueva | Solo `PswdInfo`; no usa la cuenta | [DaleStrategy.java · 29-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/DaleStrategy.java#L29-L38) |

`PswdInfo` es siempre `PswdType` `4` y `Pswd` con un espacio. `PersonInfo` lleva `firstName`, `lastName` y `PersonType` `PN`. [AbstractBankSuggestionStrategy.java · 16-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/AbstractBankSuggestionStrategy.java#L16-L27)

**Estructura · lo que envía al servicio externo** para el banco `0023`:

```json
{
  "PswdInfo": {
    "PswdType": "4",
    "Pswd": " "
  },
  "DepAcctId": {
    "AcctType": "CAHO",
    "AcctId": "123456789"
  },
  "PersonInfo": {
    "PersonType": "PN",
    "PersonName": {
      "FirstName": "Ana",
      "LastName": "Prueba"
    }
  },
  "BankAcctStatus": {
    "StatusDesc": "INICIADO",
    "EffDt": "2026-01-15T10:30:00.000Z"
  }
}
```

Deja en el log la URL, las cabeceras con `Authorization`, el body y la respuesta. [SuggestionKeyConsumerHttp.java · 52-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/SuggestionKeyConsumerHttp.java#L52-L60)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST /suggestionKey` y pasa el body al handler | [SuggestionController.java · 24-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/SuggestionController.java#L24-L28) |
| Handler | Elige la estrategia, consulta la cuenta si hay `tokenId` y delega la llamada | [SuggestionKeyHandler.java · 29-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/SuggestionKeyHandler.java#L29-L48) |
| Selector de estrategia | Relaciona cada código de banco con su estrategia | [BankSuggestionStrategyResolver.java · 14-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/BankSuggestionStrategyResolver.java#L14-L22) |
| Estrategias por banco | Agregan cabeceras, arman el body, piden el token y dan la URL de cada banco | [BbogStrategy.java · 18-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/BbogStrategy.java#L18-L86), [BpopStrategy.java · 18-104](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/BpopStrategy.java#L18-L104), [BoccStrategy.java · 19-118](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/BoccStrategy.java#L19-L118), [BavvStrategy.java · 18-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/BavvStrategy.java#L18-L88), [DaleStrategy.java · 18-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/DaleStrategy.java#L18-L74) |
| Armado de cabeceras | Construye las cabeceras comunes y llama a la estrategia | [SuggestionRequestHeadersFactory.java · 19-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/SuggestionRequestHeadersFactory.java#L19-L37) |
| Servicio de cuenta de pago | Consulta y decodifica la cuenta | [PaymentAccountService.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/PaymentAccountService.java#L27-L42) |
| Cliente de autorización | Pide el token de acceso al banco | [AuthTokenConsumerHttp.java · 38-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/AuthTokenConsumerHttp.java#L38-L81) |
| Servicio de dominio | Llama al cliente por su puerto y convierte la respuesta en `tag` o `errorCode` | [SuggestionKeyService.java · 23-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/SuggestionKeyService.java#L23-L64) |
| Cliente externo | Hace el `POST` con Apache HttpClient y convierte los fallos en `StatusCode` `ERROR` | [SuggestionKeyConsumerHttp.java · 44-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/SuggestionKeyConsumerHttp.java#L44-L114) |
| Cliente Apache | Carga el certificado y fija TLS, tiempos y pool | [HttpClientKeyConfiguration.java · 106-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/HttpClientKeyConfiguration.java#L106-L164) |
| Servicio de sugerencias del banco | Servicio externo de cada banco. Su URL sale de `key.suggestion.<banco>.url` | [KeyParameters.java · 46-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L46-L59) |
