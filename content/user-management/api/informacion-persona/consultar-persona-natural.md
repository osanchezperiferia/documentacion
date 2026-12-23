---
title: Consultar persona natural
summary: Busca a una persona natural por banco y documento en ATH y devuelve sus datos, con el correo y el teléfono cifrados, o el motivo por el que no.
---
# Consultar persona natural

Busca a una persona por su banco y su documento en el servicio de ATH. Si ATH devuelve los datos completos, responde con el nombre, las fechas, el género, el correo y el teléfono; estos dos, cifrados con la llave pública que llega en `kPub`. Si no, responde el motivo y cuenta un intento fallido para ese documento.

`GET /user/natural-person`

## Entrada

No recibe body.

### Cabeceras

Las cuatro cabeceras son obligatorias: si falta alguna, Micronaut responde HTTP 400 sin llegar al controlador. [UserInformationController.java · 21-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/UserInformationController.java#L21-L29)

| Nombre | Dónde | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|---|
| `companyId` | Cabecera | Texto | Sí | Código del banco. Se envía a ATH como `X-CompanyId` | `0001` |
| `identificationNumber` | Cabecera | Texto | Sí | Número de documento | `1000000001` |
| `identificationType` | Cabecera | Texto | Sí | Tipo de documento | `CC` |
| `kPub` | Cabecera | Texto | Sí | Llave pública con la que se cifran el correo y el teléfono de la respuesta, cifrada a su vez con AES | `<llave cifrada>` |

**Entrada · lo que recibe**

```
GET /user/natural-person
companyId: 0001
identificationNumber: 1000000001
identificationType: CC
kPub: <llave cifrada>
```

## Salida

Este endpoint atrapa todos sus errores y responde con su propio formato: un objeto `status` con `code` y `message`. [ValidateResponseHandler.java · 22-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateResponseHandler.java#L22-L57)

### Respuestas

| HTTP | `status.code` | Cuándo ocurre |
|---|---|---|
| 200 | — | ATH devolvió los datos completos. La respuesta no trae `status` |
| 412 | `"02"` | El documento ya estaba bloqueado. No trae `message` |
| 412 | `"02"` | Esta consulta fallida es la tercera en una hora. `message`: `Usuario bloquedo por superar el numero de intentos` |
| 412 | `"04"` | ATH respondió, pero faltan datos. `message`: `Actualice sus datos en el banco` |
| 412 | `"500"` | Falló la llamada a ATH. `message`: uno de los de la tabla de [Llamada a ATH](#llamada-a-ath) |
| 412 | El de ATH | La respuesta de ATH trae un estado. `code` y `message`: su `StatusCode` y su `StatusDesc` |
| 500 | `"500"` | Falla Redis, el token de ATH o el descifrado de `kPub`, o es un cuarto intento. `message`: el del error, que puede faltar |
| 500 | `"500"` | ATH envía `MsgRsHdr` sin `Status`, o un estado sin `StatusCode` y sin datos. No cuenta un intento |
| 400 | — | Falta una de las cuatro cabeceras. JSON de Micronaut |

[ValidateResponseHandler.java · 26-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateResponseHandler.java#L26-L44), [NaturalPersonHandler.java · 44-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L44-L66), [ClientExceptionEnum.java · 10-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/exception/ClientExceptionEnum.java#L10-L15)

El código lee `MsgRsHdr.Status.StatusCode` sin comprobar que `Status` exista. Si solo falta `StatusCode`, sigue como si hubiera datos: falla si no llegaron. [NaturalPersonHandler.java · 51-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L51-L52), [NaturalPersonHandler.java · 76-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L76-L78)

Si el estado de ATH trae `StatusCode` `00`, la respuesta es HTTP 200 con ese `status` y sin datos, y también cuenta un intento. [ValidateResponseHandler.java · 29-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateResponseHandler.java#L29-L34), [NaturalPersonHandler.java · 51-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L51-L61)

| Campo | Tipo | Qué es |
|---|---|---|
| `firstName` | Texto | Primer nombre |
| `midleName` | Texto | Segundo nombre. El campo se escribe con una sola `d`. No aparece si la persona no tiene |
| `lastName` | Texto | Primer apellido |
| `secondlastName` | Texto | Segundo apellido. No aparece si la persona no tiene |
| `emailAddr` | Texto | Correo, cifrado con la llave de `kPub` |
| `birthDt` | Texto | Fecha de nacimiento, como la da ATH |
| `issDt` | Texto | Fecha de expedición del documento, como la da ATH |
| `phoneNum` | Texto | Teléfono, cifrado con la llave de `kPub` |
| `gender` | Texto | Género, como lo da ATH |
| `status` | Objeto | Solo cuando no hay datos: `code` y `message` |

[UserDto.java · 8-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/UserDto.java#L8-L21), [NaturalPersonDtoFactory.java · 9-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/NaturalPersonDtoFactory.java#L9-L33)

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

**Salida · lo que responde** con el tercer intento fallido: HTTP 412.

```json
{
  "status": {
    "code": "02",
    "message": "Usuario bloquedo por superar el numero de intentos"
  }
}
```

**Salida · lo que responde** cuando ATH no contesta a tiempo: HTTP 412.

```json
{
  "status": {
    "code": "500",
    "message": "Connection Timeout"
  }
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de una persona natural en ATH
  autonumber
  participant C as Cliente
  participant S as User Management
  participant R as Redis
  participant A as Servicio de ATH
  C->>S: GET con las cuatro cabeceras
  S->>R: ¿El documento está BLOQUEADO?
  R-->>S: Sí o no
  S->>A: GET con el banco, el documento y el token de ATH
  A-->>S: Datos de la persona, un estado o un error
  alt No hay datos completos
    S->>R: Suma un intento al documento
    R-->>S: Número de intentos
    S-->>C: HTTP 412 con el estado, o con el código 02
  else Trae los datos completos
    S->>S: Descifra kPub y cifra el correo y el teléfono
    S-->>C: HTTP 200 con los datos
  end
```

**Paso a paso del diagrama**

1. El cliente envía el `GET` y el controlador llama a `ValidateResponseHandler`, que llama a `NaturalPersonHandler`. [UserInformationController.java · 21-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/UserInformationController.java#L21-L29), [ValidateResponseHandler.java · 27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateResponseHandler.java#L27)
2. Pregunta a Redis si la llave de bloqueo del documento vale `BLOQUEADO`. [NaturalPersonHandler.java · 44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L44), [UserRedis.java · 22-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cache/UserRedis.java#L22-L28) Ficha en el diccionario de datos: [Bloqueo por intentos](../../arquitectura/datos.md#bloqueo-por-intentos).
3. Redis responde. Si está bloqueado, el servicio responde HTTP 412 con el código `02` y no llama a ATH. [NaturalPersonHandler.java · 65-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L65-L66), [ValidateResponseHandler.java · 36-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateResponseHandler.java#L36-L39)
4. Arma las cabeceras, con un token que pide la librería interna, y hace el `GET` a ATH con el certificado `avc.jks`. [NaturalPersonHandler.java · 46-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L46-L49), [NaturalPersonRequestHeadersFactory.java · 30-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/NaturalPersonRequestHeadersFactory.java#L30-L48), [NaturalPersonConsumerHttp.java · 49-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/naturalPerson/NaturalPersonConsumerHttp.java#L49-L51)
5. Lee la respuesta. Un error se convierte en el estado `500`, una respuesta 206 se queda solo con su estado y una con datos incompletos pasa al estado `04`. [NaturalPersonConsumerHttp.java · 53-87](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/naturalPerson/NaturalPersonConsumerHttp.java#L53-L87), [NaturalPersonService.java · 23-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/NaturalPersonService.java#L23-L34)
6. Si el resultado trae un estado, suma un intento al documento. [NaturalPersonHandler.java · 51-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L51-L54), [UserRedis.java · 37-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cache/UserRedis.java#L37-L42) Ficha en el diccionario de datos: [Bloqueo por intentos](../../arquitectura/datos.md#bloqueo-por-intentos).
7. Redis devuelve cuántos intentos lleva. Con el tercero, marca el documento como bloqueado por una hora. [UserRedis.java · 43-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cache/UserRedis.java#L43-L55)
8. Responde HTTP 412: con el código `02` si quedó bloqueado y, si no, con el estado. [NaturalPersonHandler.java · 54-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L54-L61), [ValidateResponseHandler.java · 29-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateResponseHandler.java#L29-L32)
9. Si trae los datos completos, descifra `kPub` con AES y cifra con esa llave el correo y el teléfono. [NaturalPersonHandler.java · 70-88](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L70-L88)
10. Arma la respuesta y responde HTTP 200. [NaturalPersonHandler.java · 64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L64), [ValidateResponseHandler.java · 34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateResponseHandler.java#L34)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar una persona natural
  A["Llega la petición"] --> B{"¿Trae las cuatro cabeceras?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Hay conexión con Redis?"}
  C -->|No| R500["HTTP 500, status.code 500"]
  C -->|Sí| D{"¿El documento está BLOQUEADO?"}
  D -->|Sí| R02A["HTTP 412, code 02 sin mensaje"]
  D -->|No| E{"¿Se obtuvo el token?"}
  E -->|No| R500
  E -->|Sí| F{"¿Qué respondió ATH?"}
  F -->|"Error, sin respuesta o JSON inválido"| S500["Estado 500"]
  F -->|"HTTP 206 con estado"| M{"¿Trae Status con StatusCode?"}
  F -->|"Otra respuesta correcta"| G{"¿Trae solo MsgRsHdr?"}
  G -->|Sí| M
  M -->|Sí| SATH["Estado de ATH"]
  M -->|No| R500
  G -->|No| H{"¿Están todos los datos?"}
  H -->|No| S04["Estado 04"]
  H -->|Sí| I{"¿Trae además MsgRsHdr?"}
  I -->|"Con StatusCode"| SATH
  I -->|"Sin Status"| R500
  I -->|"No, o sin StatusCode"| J{"¿Se pudo descifrar kPub y cifrar?"}
  J -->|No| R500
  J -->|Sí| R200["HTTP 200 con los datos"]
  S500 --> K["Suma un intento"]
  SATH --> K
  S04 --> K
  K --> L{"¿Cuántos lleva?"}
  L -->|"1 o 2"| R412["HTTP 412 con el estado"]
  L -->|3| R02B["HTTP 412, code 02"]
  L -->|"Más de 3"| R500
```

### Llamada a ATH

Es un `GET` sin body a la URL de la propiedad `user.natural.person.api`; el código no agrega ruta ni parámetros. Presenta el certificado `avc.jks`. [NaturalPersonConsumerHttp.java · 120-124](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/naturalPerson/NaturalPersonConsumerHttp.java#L120-L124), [Parameters.java · 32-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/parameter/Parameters.java#L32-L33), [HttpClientUserConfiguration.java · 28-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/configuration/httpclient/HttpClientUserConfiguration.java#L28-L45)

| Cabecera | Origen |
|---|---|
| `X-RqUID` | Generado: fecha actual en milisegundos |
| `X-Channel` | Fijo: `GOU` |
| `X-CompanyId` | Cabecera: `companyId` |
| `X-GovIssueIdentType` | Cabecera: `identificationType` |
| `X-IdentSerialNum` | Cabecera: `identificationNumber` |
| `Authorization` | Generado: el tipo y el token que da la librería interna con la propiedad `user.runway` |
| `X-IBM-Client-Id` | Configuración: `user.client.id` |
| `X-NextDt` | Generado: fecha actual, `yyyy-MM-dd'T'HH:mm:ss.SSS`, y una `Z` al final |

[NaturalPersonRequestHeadersFactory.java · 30-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/NaturalPersonRequestHeadersFactory.java#L30-L48), [CommonConstant.java · 12-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/CommonConstant.java#L12-L25), [AthTokenManager.java · 16-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/lib/token/AthTokenManager.java#L16-L20)

La librería guarda el token en DynamoDB y lo reutiliza mientras no vence. Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).

La fecha de `X-NextDt` es la hora del servidor: la `Z` se agrega como texto, sin convertirla a UTC. [NaturalPersonRequestHeadersFactory.java · 37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/NaturalPersonRequestHeadersFactory.java#L37), [NaturalPersonRequestHeadersFactory.java · 46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/NaturalPersonRequestHeadersFactory.java#L46)

De la respuesta lee los datos de la tabla. Para darlos por completos exige los marcados como obligatorios.

| Campo de ATH | Obligatorio | Para qué |
|---|---|---|
| `GovIssueIdent.GovIssueIdentType`, `GovIssueIdent.IdentSerialNum` | Sí | Solo comprueba que lleguen |
| `GovIssueIdent.IssDt` | Sí | `issDt` |
| `PersonalInfo.PersonName.FirstName`, `PersonalInfo.PersonName.LastName` | Sí | `firstName` y `lastName` |
| `PersonalInfo.PersonName.MiddleName`, `PersonalInfo.PersonName.SecondLastName` | No | `midleName` y `secondlastName` |
| `PersonalInfo.BirthDt`, `PersonalInfo.Gender` | No | `birthDt` y `gender` |
| `PersonalInfo.ContactInfo.PhoneNum.Phone` | Sí | `phoneNum`, cifrado |
| `PersonalInfo.ContactInfo.EmailAddr` | Sí | `emailAddr`, cifrado |
| `PersonalInfo.ContactInfo.PostAddr.PostAddrs` | Sí: al menos una, y todas con `City` | Solo comprueba que lleguen |
| `MsgRsHdr.Status.StatusCode`, `MsgRsHdr.Status.StatusDesc` | No | Si `StatusCode` llega, no devuelve datos y cuenta un intento |

[NaturalPersonService.java · 52-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/NaturalPersonService.java#L52-L90), [NaturalPersonDtoFactory.java · 9-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/NaturalPersonDtoFactory.java#L9-L33), [NaturalPersonHandler.java · 51-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L51-L61)

Si la llamada falla, el estado es `500` con uno de estos mensajes:

| `message` | Cuándo ocurre |
|---|---|
| `Service returned error: <mensaje>` | ATH respondió con un código HTTP de error (400 o mayor) |
| `Connection Timeout` | Se agotó el tiempo de lectura |
| `Error parsing response` | La respuesta no se pudo leer como JSON |
| `Internal Consumer Error` | Otro fallo, como agotar el tiempo de conexión |

[NaturalPersonConsumerHttp.java · 65-100](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/naturalPerson/NaturalPersonConsumerHttp.java#L65-L100)

### Bloqueo por intentos

Cada documento tiene un contador de consultas fallidas en Redis. Cuenta toda consulta sin datos completos, también las que fallan por un problema técnico de ATH. Las exitosas no suman ni lo reinician. A la tercera en una hora, el documento queda bloqueado una hora. [NaturalPersonHandler.java · 51-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L51-L57), [UserRedis.java · 42-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cache/UserRedis.java#L42-L55)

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

1. El servicio cuenta un intento cuando el resultado trae un estado: datos incompletos, error de la llamada o estado de ATH. [NaturalPersonHandler.java · 51-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L51-L54)
2. Con el primer intento, el contador empieza a vencer en una hora. Con el primero y el segundo, la respuesta lleva el motivo. [UserRedis.java · 44-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cache/UserRedis.java#L44-L48), [NaturalPersonHandler.java · 59-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L59-L61)
3. Con el tercero, marca el documento como `BLOQUEADO` por una hora y responde el código `02`. [UserRedis.java · 49-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cache/UserRedis.java#L49-L55), [NaturalPersonHandler.java · 54-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L54-L57)
4. Un cuarto intento solo pasaría si el bloqueo vence antes que el contador, o con peticiones simultáneas. Entonces lanza `Error al conectar con Redis` y responde HTTP 500, aunque Redis funcione. [UserRedis.java · 56-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cache/UserRedis.java#L56-L57)

| Elemento | Qué es | Evidencia |
|---|---|---|
| Contador | Llave `<identificationType><identificationNumber>:count`, un hash con el campo `count`. Vence en una hora | [UserRedis.java · 39-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cache/UserRedis.java#L39-L46) |
| Bloqueo | Llave `<identificationType><identificationNumber>:status` con el valor `BLOQUEADO`. Vence en una hora | [UserRedis.java · 49-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cache/UserRedis.java#L49-L53) |
| Conexión | Redis de la propiedad `aws.redis.primary-endpoint`, en el puerto de `aws.redis.port` | [UserRedis.java · 25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cache/UserRedis.java#L25), [Parameters.java · 44-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/parameter/Parameters.java#L44-L48) |

Las llaves no tienen separador entre el tipo y el número: `CC` y `1000000001` dan `CC1000000001:count`.

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET` y llama al handler | [UserInformationController.java · 21-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/UserInformationController.java#L21-L29) |
| Handler de respuesta | Decide entre 200, 412 y 500 y arma el objeto `status` | [ValidateResponseHandler.java · 17-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateResponseHandler.java#L17-L57) |
| Handler | Revisa el bloqueo, consulta ATH, cuenta los intentos y cifra el correo y el teléfono | [NaturalPersonHandler.java · 25-98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L25-L98) |
| Factory de cabeceras | Arma las cabeceras para ATH | [NaturalPersonRequestHeadersFactory.java · 25-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/NaturalPersonRequestHeadersFactory.java#L25-L48) |
| Token | Lo pide a la librería interna `dale-pasarela-commons` | [AthTokenManager.java · 15-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/lib/token/AthTokenManager.java#L15-L23) |
| Servicio de dominio | Comprueba que la respuesta traiga todos los datos | [NaturalPersonService.java · 18-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/NaturalPersonService.java#L18-L90) |
| Cliente externo | Hace el `GET` a ATH y convierte cada error en un estado | [NaturalPersonConsumerHttp.java · 27-124](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/naturalPerson/NaturalPersonConsumerHttp.java#L27-L124) |
| Bloqueo por intentos | Lee el bloqueo y cuenta los intentos en Redis. Ver [Bloqueo por intentos](#bloqueo-por-intentos) | [UserFromCacheService.java · 10-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/UserFromCacheService.java#L10-L23), [UserRedis.java · 17-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cache/UserRedis.java#L17-L61) |
| Respuesta | Los datos de la persona, o `status` | [UserDto.java · 8-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/UserDto.java#L8-L21), [ClientStatusDTO.java · 8-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/ClientStatusDTO.java#L8-L14) |
