---
title: Consultar usuario Aval
summary: Busca a una persona por banco y documento en el servicio de ATH y devuelve sus datos, con el correo y el teléfono cifrados, o el motivo por el que no.
---
# Consultar usuario Aval

Busca a una persona por su banco y su documento en el servicio de ATH. Si ATH devuelve los datos completos, responde con el nombre, las fechas, el género, el correo y el teléfono; estos dos, cifrados con la llave pública que llega en `kPub`. Si no, responde el motivo y cuenta un intento fallido para ese documento.

`GET /v1/qr/useraval`

## Entrada

No recibe body.

### Cabeceras

Las cuatro cabeceras son obligatorias: si falta alguna, Micronaut responde HTTP 400 sin llegar al controlador. [UserAvalController.java · 36-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/UserAvalController.java#L36-L42)

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `companyId` | Cabecera | Código del banco. Se envía a ATH como `X-CompanyId` | `0001` |
| `identificationNumber` | Cabecera | Número de documento | `1000000001` |
| `identificationType` | Cabecera | Tipo de documento | `CC` |
| `kPub` | Cabecera | Llave pública con la que se cifran el correo y el teléfono de la respuesta, cifrada a su vez con AES | `<llave cifrada>` |

**Entrada · lo que recibe**

```
GET /v1/qr/useraval
companyId: 0001
identificationNumber: 1000000001
identificationType: CC
kPub: <llave cifrada>
```

## Salida

Este endpoint no usa los manejadores de error del servicio: el controlador atrapa todos los errores y responde con su propio formato, un objeto `status` con `code` y `message`. Así, un error interno sale como JSON, no como el texto de [Cómo responde la API](../index.md#cómo-responde-la-api). [UserAvalController.java · 43-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/UserAvalController.java#L43-L75)

### Respuestas

| HTTP | `status.code` | Cuándo ocurre |
|---|---|---|
| 200 | — | ATH devolvió los datos completos. La respuesta no trae `status` |
| 412 | `"02"` | El documento está bloqueado, o esta consulta fallida es la tercera en una hora. `message`: `Usuario bloquedo por superar el numero de intentos` |
| 412 | `"04"` | ATH respondió 200, pero faltan datos. `message`: `Actualice sus datos en el banco` |
| 412 | `"500"` | ATH respondió 500. `message`: `Ha ocurrido un inconveniente técnico, por favor intenta más tarde.` |
| 412 | El de ATH | ATH respondió otro código, como 206. `code` y `message`: el `StatusCode` y el `StatusDesc` de su respuesta |
| 500 | `"500"` | Cualquier error: sin conexión con Redis, sin token o certificado de ATH, falla la llamada, la respuesta de error de ATH no trae estado, `kPub` no se descifra. `message`: el del error, que puede faltar |

[UserAvalController.java · 43-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/UserAvalController.java#L43-L75), [AthClientExceptionEnum.java · 17-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/exception/AthClientExceptionEnum.java#L17-L23), [AthClientAvalQrConsumerHttp.java · 87-134](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthClientAvalQrConsumerHttp.java#L87-L134)

Sin conexión con Redis responde HTTP 500, no el 412 con `"01"` de los demás endpoints que usan la caché: aquí el error no llega al manejador de Redis.

| Campo | Tipo | Qué es |
|---|---|---|
| `firstName` | Texto | Primer nombre |
| `midleName` | Texto | Segundo nombre. El campo se escribe con una sola `d`. No aparece si la persona no tiene |
| `lastName` | Texto | Primer apellido |
| `secondlastName` | Texto | Segundo apellido. No aparece si la persona no tiene |
| `emailAddr` | Texto | Correo, cifrado con la llave de `kPub` |
| `phoneNum` | Texto | Teléfono, cifrado con la llave de `kPub` |
| `birthDt` | Texto | Fecha de nacimiento, como la da ATH |
| `issDt` | Texto | Fecha de expedición del documento, como la da ATH |
| `gender` | Texto | Género, como lo da ATH |
| `status` | Objeto | Solo cuando no hay datos: `code` y `message` |

[UserAvalDto.java · 16-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/UserAvalDto.java#L16-L32), [UserAvalHandler.java · 163-188](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L163-L188)

`midleName` y `secondlastName` se llenan con un texto vacío cuando la persona no los tiene, y la API omite los textos vacíos.

### Ejemplos

**Salida · lo que responde** cuando encuentra los datos. Los valores son de ejemplo:

```json
{
  "firstName": "ANA",
  "lastName": "PEREZ",
  "emailAddr": "<correo cifrado con kPub>",
  "birthDt": "1990-01-01",
  "issDt": "2008-01-01",
  "phoneNum": "<teléfono cifrado con kPub>",
  "gender": "F"
}
```

**Salida · lo que responde** cuando el documento está bloqueado: HTTP 412.

```json
{
  "status": {
    "code": "02",
    "message": "Usuario bloquedo por superar el numero de intentos"
  }
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de un usuario Aval en ATH
  autonumber
  participant C as Cliente
  participant S as QR Management
  participant R as Redis
  participant A as Servicio de ATH
  C->>S: GET con las cuatro cabeceras
  S->>R: ¿El documento está BLOQUEADO?
  R-->>S: Sí o no
  S->>A: GET con el banco, el documento y el token de ATH
  A-->>S: Datos de la persona, o un estado
  alt La respuesta trae un estado
    S->>R: Suma un intento al documento
    R-->>S: Sigue o queda bloqueado
    S-->>C: HTTP 412 con el estado, o con el código 02
  else Trae los datos completos
    S->>S: Descifra kPub y cifra el correo y el teléfono
    S-->>C: HTTP 200 con los datos
  end
```

**Paso a paso del diagrama**

1. El cliente envía el `GET` con las cuatro cabeceras y el controlador llama al handler. No lleva `@InboundTrace`, así que la petición no deja líneas `INBOUND` en el log. [UserAvalController.java · 36-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/UserAvalController.java#L36-L46)
2. Pregunta a Redis si la llave de bloqueo del documento vale `BLOQUEADO`. [UserAvalHandler.java · 87-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L87-L89), [UserRedis.java · 29-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L29-L42) Ficha en el diccionario de datos: [Bloqueo por intentos](../../arquitectura/datos.md#bloqueo-por-intentos).
3. Redis responde. Si está `BLOQUEADO`, el servicio responde HTTP 412 con el código `02` y no llama a ATH; sin conexión, responde HTTP 500. [UserAvalHandler.java · 121-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L121-L123), [UserAvalController.java · 55-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/UserAvalController.java#L55-L64)
4. Arma las cabeceras, con un token que pide la librería interna de ATH, y hace un `GET` al servicio de ATH con el certificado de cliente que da la misma librería. [UserAvalHandler.java · 90-97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L90-L97), [UserAvalRequestHeadersFactory.java · 47-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/UserAvalRequestHeadersFactory.java#L47-L71), [AthTokenManager.java · 28-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/lib/token/AthTokenManager.java#L28-L52), [AthClientAvalQrConsumerHttp.java · 67-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthClientAvalQrConsumerHttp.java#L67-L77)
5. Lee la respuesta. Si ATH respondió 500, la cambia por el estado `500`; si respondió otro código, se queda solo con su estado; si respondió 200 pero faltan datos, la cambia por el estado `04`. [AthClientAvalQrConsumerHttp.java · 78-134](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthClientAvalQrConsumerHttp.java#L78-L134), [AthClientAvalQrConsumerHttp.java · 147-195](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthClientAvalQrConsumerHttp.java#L147-L195)
6. Si la respuesta trae un estado, suma un intento al documento. [UserAvalHandler.java · 98-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L98-L102), [UserRedis.java · 44-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L44-L72)
7. Redis devuelve cuántos intentos lleva. Con el tercero, marca el documento como bloqueado por una hora. [UserRedis.java · 44-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L44-L72) Ficha en el diccionario de datos: [Bloqueo por intentos](../../arquitectura/datos.md#bloqueo-por-intentos).
8. Responde HTTP 412: con el código `02` si el documento quedó bloqueado y, si no, con el estado. El controlador da 412 porque el código no es `00`. [UserAvalHandler.java · 103-118](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L103-L118), [UserAvalController.java · 47-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/UserAvalController.java#L47-L53)
9. Si trae los datos completos, descifra `kPub` con AES y cifra con esa llave el correo y el teléfono. [UserAvalHandler.java · 126-161](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L126-L161)
10. Arma la respuesta con los datos y responde HTTP 200. [UserAvalHandler.java · 163-188](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L163-L188), [UserAvalController.java · 54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/UserAvalController.java#L54)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar un usuario Aval
  A["Llega la petición"] --> B{"¿Trae las cuatro cabeceras?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Hay conexión con Redis?"}
  C -->|No| R500["HTTP 500, status.code 500"]
  C -->|Sí| D{"¿El documento está BLOQUEADO?"}
  D -->|Sí| R02["HTTP 412, code 02"]
  D -->|No| E{"¿Se obtuvo el token y respondió ATH?"}
  E -->|No| R500
  E -->|Sí| F{"¿Qué código HTTP dio ATH?"}
  F -->|500| S500["Estado 500"]
  F -->|"Otro, no 200"| SATH["Estado de ATH"]
  F -->|200| G{"¿Están todos los datos?"}
  G -->|No| S04["Estado 04"]
  G -->|Sí| H{"¿La respuesta trae un estado?"}
  H -->|Sí| SATH
  H -->|No| I{"¿Se pudo descifrar kPub?"}
  I -->|No| R500
  I -->|Sí| R200["HTTP 200 con los datos"]
  S500 --> J["Suma un intento"]
  SATH --> J
  S04 --> J
  J --> K{"¿Es el tercero?"}
  K -->|Sí| R02
  K -->|No| R412["HTTP 412 con el estado"]
```

### Llamada a ATH

Para dar los datos por completos, la respuesta de ATH debe traer el tipo, el número y la fecha de expedición del documento. Además debe traer el primer nombre y el primer apellido, el teléfono, el correo y al menos una dirección, todas con ciudad. Si falta el bloque del teléfono o el de las direcciones, la validación falla con un error y la respuesta es HTTP 500 en lugar del estado `04`. [AthClientAvalQrConsumerHttp.java · 147-195](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthClientAvalQrConsumerHttp.java#L147-L195)

Si una respuesta de ATH trae `MsgRsHdr.Status` con `StatusCode`, el servicio la trata como un estado: no devuelve los datos y cuenta un intento. [UserAvalHandler.java · 98-120](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L98-L120)

Lo que recibe el servicio de ATH:

| Cabecera | Origen |
|---|---|
| `X-RqUID` | Generado: fecha actual con el formato `yyyyMMddHHss`, sin minutos |
| `X-Channel` | Fijo: `GOU` |
| `X-CompanyId` | Cabecera: `companyId` |
| `X-GovIssueIdentType` | Cabecera: `identificationType` |
| `X-IdentSerialNum` | Cabecera: `identificationNumber` |
| `Authorization` | Generado: el tipo y el token que da la librería interna de ATH con la propiedad `qr.dale-runway` |
| `X-IBM-Client-Id` | Configuración: `qr.registration.client-id-physical` |
| `X-NextDt` | Generado: fecha actual, `yyyy-MM-dd'T'HH:mm:ss.SSSSSS`. Los seis dígitos finales son los milisegundos con ceros a la izquierda |

[UserAvalRequestHeadersFactory.java · 47-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/UserAvalRequestHeadersFactory.java#L47-L71), [CommonConstant.java · 118-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L118-L124), [CommonConstant.java · 138](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L138), [CommonConstant.java · 77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L77), [CommonConstant.java · 85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L85)

La librería guarda el token en DynamoDB y lo reutiliza mientras no vence. Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).

El `X-RqUID` es el identificador de la petición y no lleva minutos: una consulta a las 10:05:30 y otra a las 10:40:30 del mismo día llevan el mismo valor. [UserAvalRequestHeadersFactory.java · 57-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/UserAvalRequestHeadersFactory.java#L57-L59)

La petición es un `GET` sin body a la URL de la propiedad `qr.get.client.ath.api`. [AthClientAvalQrConsumerHttp.java · 136-145](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthClientAvalQrConsumerHttp.java#L136-L145)

### Bloqueo por intentos

Cada documento tiene un contador de consultas fallidas en Redis. Cuenta las consultas en las que ATH no devolvió los datos completos; las exitosas no suman ni lo reinician. A la tercera en una hora, el documento queda bloqueado una hora, y mientras tanto el servicio responde que está bloqueado sin consultar ATH. [UserRedis.java · 29-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L29-L72), [UserAvalHandler.java · 87-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L87-L123)

```mermaid
flowchart TD
  accTitle: Cómo cuenta los intentos fallidos de un documento
  A["Consulta fallida de un documento"] --> B["Suma 1 al contador del documento"]
  B --> C{"¿Cuántas lleva?"}
  C -->|1| D["Empieza la hora del contador y responde el motivo"]
  C -->|2| E["Responde el motivo"]
  C -->|3| F["Marca BLOQUEADO por una hora y responde el código 02"]
  C -->|Más de 3| G["HTTP 500"]
```

**Paso a paso del diagrama**

1. El servicio cuenta un intento cuando la respuesta de ATH trae un estado: datos incompletos, error 500 de ATH u otro código. [UserAvalHandler.java · 98-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L98-L102)
2. Con el primer intento, el contador empieza a vencer en una hora. Con el primero y el segundo, la respuesta lleva el motivo que dio ATH. [UserRedis.java · 51-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L51-L57)
3. Con el tercero, marca el documento como `BLOQUEADO` por una hora y responde el código `02`. [UserRedis.java · 58-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L58-L64), [UserAvalHandler.java · 103-109](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L103-L109)
4. Un cuarto intento solo pasaría si el bloqueo vence antes que el contador, y entonces el servicio lanza un error y responde HTTP 500. [UserRedis.java · 65-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L65-L66)

| Elemento | Qué es | Evidencia |
|---|---|---|
| Contador | Llave `<identificationType><identificationNumber>:count`, un hash con el campo `count`. Vence una hora después del primer intento | [UserRedis.java · 48-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L48-L55) |
| Bloqueo | Llave `<identificationType><identificationNumber>:status` con el valor `BLOQUEADO`. Vence en una hora | [UserRedis.java · 58-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L58-L62) |
| Conexión | Redis de la propiedad `aws.redis.primary-endpoint`, en el puerto de `aws.redis.port`. Es el mismo Redis de las cachés de usuarios y comercios | [UserRedis.java · 21-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L21-L25) |

Las llaves no tienen separador entre el tipo y el número: `CC` y `1000000001` dan `CC1000000001:count`.

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET`, decide entre 200 y 412 según `status` y convierte cualquier error en su propio 412 o 500. No lleva `@InboundTrace` | [UserAvalController.java · 26-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/UserAvalController.java#L26-L77) |
| Handler | Revisa el bloqueo, consulta ATH, cuenta los intentos y cifra el correo y el teléfono | [UserAvalHandler.java · 80-188](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L80-L188) |
| Factory de cabeceras | Arma las cabeceras para ATH | [UserAvalRequestHeadersFactory.java · 47-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/UserAvalRequestHeadersFactory.java#L47-L71) |
| Token y certificado | Piden a la librería interna de ATH el token y el cliente HTTP con certificado | [AthTokenManager.java · 28-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/lib/token/AthTokenManager.java#L28-L52) |
| Servicio de dominio | Pasa la llamada al cliente HTTP | [UserAvalService.java · 33-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/UserAvalService.java#L33-L36) |
| Cliente externo | Hace el `GET` a ATH, valida los datos y convierte cada error en un estado | [AthClientAvalQrConsumerHttp.java · 67-195](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthClientAvalQrConsumerHttp.java#L67-L195) |
| Bloqueo por intentos | Lee el bloqueo y cuenta los intentos en Redis. Ver [Bloqueo por intentos](#bloqueo-por-intentos) | [UserFromCacheService.java · 47-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/UserFromCacheService.java#L47-L55), [UserRedis.java · 29-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L29-L72) |
| Respuesta | Los datos de la persona, o `status` | [UserAvalDto.java · 16-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/UserAvalDto.java#L16-L32), [ClientAthStatusDTO.java · 15-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/customer/ath/ClientAthStatusDTO.java#L15-L24) |
