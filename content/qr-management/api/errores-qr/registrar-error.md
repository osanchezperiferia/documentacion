---
title: Registrar error de QR
summary: Guarda en la tabla de soporte un error de QR que reporta quien llama, con el comercio que sale del token.
---
# Registrar error de QR

Guarda un error de QR en la tabla de soporte. El código y la descripción del error llegan en el body; el comercio sale del token `idtoken`.

`POST /v1/qr/error`

## Entrada

### Cabeceras

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `idtoken` | Cabecera | JWT del usuario, cifrado con AES. De él sale el comercio (`custom:commerce`). Obligatoria: si falta, Micronaut responde HTTP 400 | `<jwt cifrado>` |

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `activityType` | Texto | No | Qué estaba haciendo el usuario cuando ocurrió el error |
| `errorCode` | Texto | No | Código del error |
| `errorDescription` | Texto | No | Descripción del error |
| `mailContact` | Texto | No | Correo de contacto. Se guarda tal cual, sin cifrar |
| `phoneContact` | Texto | No | Teléfono de contacto. Se guarda tal cual, sin cifrar |
| `username` | Texto | No | Usuario que reporta |

El código no valida ningún campo: los copia tal cual a la fila. [QRErrorData.java · 15-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/data/QRErrorData.java#L15-L26), [QRErrorFactory.java · 20-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRErrorFactory.java#L20-L31)

> **Por validar.** Qué valores usa el portal en `activityType` y `errorCode`. El código no los restringe. Se resolvería con el equipo del portal.

**Entrada · lo que recibe**

```
POST /v1/qr/error
Content-Type: application/json
idtoken: <jwt cifrado>

{
  "activityType": "ACTIVACION",
  "errorCode": "E-001",
  "errorDescription": "No se pudo generar el QR",
  "mailContact": "comercio@ejemplo.com",
  "phoneContact": "3000000000",
  "username": "usuario01"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Cuando guarda el error responde HTTP 200 **sin cuerpo**.

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Guardó la fila |
| 400 | `"INVALID TOKEN"` | `idtoken` se descifró, pero no es un JWT. `message`: `INVALID TOKEN`. Si tiene partes separadas por punto y su carga no es JSON, responde antes el filtro de sesión con HTTP 500 |
| 500 | — | `idtoken` no se pudo descifrar, o su carga no es JSON. Responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del endpoint, con `{"code":500,"message":...}` |
| 500 | — | El token no trae `custom:commerce`, así que la fila queda sin clave y DynamoDB la rechaza. También si falla la escritura |

El 400 no trae `"02"`, el código de `INVALID TOKEN`: el servicio crea la excepción con los dos valores cruzados, y en `statusCode` sale el mensaje. [DecodeTokenService.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/DecodeTokenService.java#L24-L27), [TokenInvalidException.java · 19-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/exception/TokenInvalidException.java#L19-L23), [TokenInvalidExceptionHandler.java · 28-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/TokenInvalidExceptionHandler.java#L28-L38), [CommonState.java · 18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/exception/CommonState.java#L18)

### Ejemplos

**Salida · lo que responde** cuando `idtoken` no es un JWT: HTTP 400.

```json
{
  "statusCode": "INVALID TOKEN",
  "message": "INVALID TOKEN"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Registro de un error de QR en la tabla de soporte
  autonumber
  participant C as Cliente
  participant S as QR Management
  participant D as Tabla de soporte
  C->>S: POST con el body y la cabecera idtoken
  S->>S: Descifra idtoken
  S->>S: Lee custom:commerce del JWT
  S->>S: Arma la fila con el comercio, la fecha y un errorId
  S->>D: Guarda la fila
  D-->>S: Guardada, o falla
  S-->>C: HTTP 200 sin cuerpo
```

**Paso a paso del diagrama**

1. El cliente envía el body e `idtoken`. El controlador lleva `@InboundTrace` y llama al handler. [QrErrorController.java · 53-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/QrErrorController.java#L53-L58)
2. Descifra `idtoken` con AES. Si no se pudiera, la petición no llega aquí: el [filtro de sesión](../index.md#filtro-de-sesión) ya respondió HTTP 500. [QrErrorHandler.java · 58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/QrErrorHandler.java#L58), [AESDecryptionLibrary.java · 30-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L30-L40)
3. Lee el token como JWT **sin verificar su firma** y toma `custom:commerce`. Si no es un JWT, responde HTTP 400; si no trae el valor, usa un texto vacío. [QrErrorHandler.java · 59-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/QrErrorHandler.java#L59-L61), [DecodeTokenService.java · 22-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/DecodeTokenService.java#L22-L47)
4. Arma la fila: el comercio, la fecha actual en milisegundos, un `errorId` nuevo y los campos del body. [QRErrorFactory.java · 20-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRErrorFactory.java#L20-L31)
5. Guarda la fila con `putItem`, que reemplaza cualquier fila con la misma clave. [QrErrorService.java · 28-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrErrorService.java#L28-L30), [QrErrorRepositoryDynamodb.java · 31-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/QrErrorRepositoryDynamodb.java#L31-L50)
6. DynamoDB la guarda, o la rechaza: si el comercio quedó vacío, la clave no es válida y la petición termina en HTTP 500. Lo mismo si falla la escritura.
7. Responde HTTP 200 sin cuerpo: el método del controlador no devuelve nada. [QrErrorController.java · 55-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/QrErrorController.java#L55-L58)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al registrar un error de QR
  A["Llega la petición"] --> B{"¿Trae body e idtoken?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se pudo descifrar idtoken?"}
  C -->|No| R500F["HTTP 500 del filtro de sesión"]
  C -->|Sí| D{"¿Es un JWT?"}
  D -->|No| R400T["HTTP 400, statusCode INVALID TOKEN"]
  D -->|Sí| E{"¿Trae custom:commerce?"}
  E -->|No| R500["HTTP 500: DynamoDB rechaza la clave vacía"]
  E -->|Sí| F["Guarda la fila"]
  F --> G{"¿Se guardó?"}
  G -->|No| R500
  G -->|Sí| R200["HTTP 200 sin cuerpo"]
```

Lo que guarda en la tabla de soporte:

| Atributo | Origen |
|---|---|
| `idCommerce` | Token `idtoken`: `custom:commerce` |
| `errorDate` | Generado: fecha actual en milisegundos |
| `errorId` | Generado: UUID sin guiones |
| `activityType`, `errorCode`, `errorDescription`, `mailContact`, `phoneContact`, `username` | Body, tal cual |

[QrErrorRepositoryDynamodb.java · 38-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/QrErrorRepositoryDynamodb.java#L38-L50)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Filtro de sesión | Descifra `idtoken` antes del controlador; si no puede, responde HTTP 500. Ver [filtro de sesión](../index.md#filtro-de-sesión) | `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar` |
| Controlador | Recibe el `POST` con `idtoken` y lleva `@InboundTrace` con la etiqueta `/qr/error` | [QrErrorController.java · 39-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/QrErrorController.java#L39-L58) |
| Handler | Descifra el token, saca el comercio y pide guardar la fila | [QrErrorHandler.java · 56-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/QrErrorHandler.java#L56-L64) |
| Descifrado | Descifra `idtoken` con la librería interna de cifrado y convierte su error en HTTP 412, aunque con un `idtoken` no vacío ese error no llega: antes responde el filtro de sesión con HTTP 500 | [AESDecryptionLibrary.java · 30-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L30-L40), [CipherExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/CipherExceptionHandler.java#L29-L39) |
| Lector del token | Lee el JWT sin verificarlo y devuelve el valor pedido, o vacío | [DecodeTokenService.java · 22-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/DecodeTokenService.java#L22-L47) |
| Factory | Arma la fila con la fecha y el `errorId` | [QRErrorFactory.java · 20-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRErrorFactory.java#L20-L31) |
| Servicio de dominio | Pasa la fila al repositorio | [QrErrorService.java · 28-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrErrorService.java#L28-L30) |
| Repositorio | Escribe la fila en la tabla de soporte | [QrErrorRepositoryDynamodb.java · 31-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/QrErrorRepositoryDynamodb.java#L31-L50) |
| Tabla de soporte | Ver [Dónde se guarda](index.md#dónde-se-guarda) | [QrErrorDynamodbTable.java · 19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrErrorDynamodbTable.java#L19) |
