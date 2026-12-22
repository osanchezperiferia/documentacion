---
title: Consultar persona jurídica
summary: Busca a una persona jurídica por banco y documento en GOU, completa la ciudad y el departamento de su dirección y devuelve sus datos.
---
# Consultar persona jurídica

Busca a una empresa por su banco y su documento en el servicio de GOU. Devuelve su razón social, contacto, representante legal y actividad económica. Además, completa la primera dirección con el nombre de la ciudad y del departamento, que pide a otro servicio.

`GET /user/legal-person`

## Entrada

No recibe body.

### Cabeceras

Las tres cabeceras son obligatorias: si falta alguna, Micronaut responde HTTP 400 sin llegar al controlador. [UserInformationController.java · 32-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/UserInformationController.java#L32-L37)

| Nombre | Dónde | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|---|
| `companyId` | Cabecera | Texto | Sí | Código del banco. Se envía a GOU como `X-CompanyId` | `0001` |
| `documentType` | Cabecera | Texto | Sí | Tipo de documento de la empresa | `NI` |
| `documentNumber` | Cabecera | Texto | Sí | Número de documento de la empresa | `900000001` |

**Entrada · lo que recibe**

```
GET /user/legal-person
companyId: 0001
documentType: NI
documentNumber: 900000001
```

## Salida

Responde HTTP 200 aunque la consulta falle: hay que mirar `successful`. Solo un error antes de llamar a GOU sale como HTTP 500. Ver [Cómo responde la API](../index.md#cómo-responde-la-api). [LegalPersonConsumerHttp.java · 43-86](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/legalPerson/LegalPersonConsumerHttp.java#L43-L86)

### Respuestas

| HTTP | Qué trae | Cuándo ocurre |
|---|---|---|
| 200 | `successful` en `true`, `PersonalInfo` y `FinancialData` | GOU devolvió los datos |
| 200 | `successful` en `false` y `MsgRsHdr` | GOU respondió con un estado. Se devuelve tal como llega |
| 200 | `successful` en `false`, `httpCode` y `httpMessage` | Falló la llamada a GOU. Ver [Llamada a GOU](#llamada-a-gou) |
| 400 | JSON de Micronaut | Falta una de las tres cabeceras |
| 500 | JSON de Micronaut | No se obtuvo el token de GOU, o falló otro paso antes de la llamada |

[LegalPersonResponse.java · 17-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/response/legalPerson/LegalPersonResponse.java#L17-L33), [LegalPersonHandler.java · 19-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/LegalPersonHandler.java#L19-L25), [AthTokenManager.java · 28-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/lib/token/AthTokenManager.java#L28-L35)

`successful` no es un campo del modelo: Micronaut lo publica por el método `isSuccessful()`. [LegalPersonResponse.java · 32-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/response/legalPerson/LegalPersonResponse.java#L32-L33)

| Campo | Tipo | Qué es |
|---|---|---|
| `successful` | Booleano | `true` si no hay `MsgRsHdr` ni `httpMessage` |
| `PersonalInfo.PersonName.LegalName` | Texto | Razón social |
| `PersonalInfo.ContactInfo.PhoneNum[]` | Lista | Teléfonos: `Phone` y `PhoneType` |
| `PersonalInfo.ContactInfo.EmailAddr` | Texto | Correo, sin cifrar |
| `PersonalInfo.ContactInfo.PostAddr.PostAddrs[]` | Lista | Direcciones: `Addr1`, `City`, `StateProv`, `CityName` y `StateName`. Las dos últimas, solo en la primera |
| `PersonalInfo.LegalRepresentative.LastName`, `PersonalInfo.LegalRepresentative.FirstName` | Texto | Nombre del representante legal |
| `PersonalInfo.LegalRepresentative.GovIssueIdent` | Objeto | Documento del representante: `GovIssueIdentType` e `IdentSerialNum`, sin cifrar |
| `PersonalInfo.LegalRepresentative.ContactInfo` | Objeto | Contacto del representante, con la misma forma que el de la empresa |
| `FinancialData.EconomicActivity` | Texto | Actividad económica |
| `MsgRsHdr.Status` | Objeto | Estado de GOU: `StatusCode`, `Severity`, `StatusDesc`, `EndDt` y `AdditionalStatus` |
| `httpCode` | Texto | Solo si falló la llamada: el código HTTP de GOU o un número sin significado |
| `httpMessage` | Texto | Solo si falló la llamada: el motivo |

[PersonalInfo.java · 13-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/response/legalPerson/success/PersonalInfo.java#L13-L21), [ContactInfo.java · 15-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/response/legalPerson/success/ContactInfo.java#L15-L23), [PostAddrs.java · 13-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/response/legalPerson/success/PostAddrs.java#L13-L27), [LegalRepresentative.java · 13-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/response/legalPerson/success/LegalRepresentative.java#L13-L25), [FinancialData.java · 13-16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/response/legalPerson/success/FinancialData.java#L13-L16), [Status.java · 13-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/response/legalPerson/error/Status.java#L13-L23)

El modelo tiene además `moreInformation`, que el código nunca llena: solo saldría si GOU lo envía. [LegalPersonResponse.java · 30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/response/legalPerson/LegalPersonResponse.java#L30)

### Ejemplos

**Salida · lo que responde** cuando encuentra a la empresa. Los valores son de ejemplo:

```json
{
  "successful": true,
  "PersonalInfo": {
    "PersonName": {
      "LegalName": "Comercio Prueba SAS"
    },
    "ContactInfo": {
      "PhoneNum": [
        {
          "Phone": "3000000001",
          "PhoneType": "<tipo de teléfono>"
        }
      ],
      "EmailAddr": "comercio@example.com",
      "PostAddr": {
        "PostAddrs": [
          {
            "Addr1": "Calle 1 # 2-3",
            "City": "11001",
            "StateProv": "11",
            "CityName": "Bogotá",
            "StateName": "Bogotá D.C."
          }
        ]
      }
    },
    "LegalRepresentative": {
      "LastName": "PEREZ",
      "FirstName": "ANA",
      "GovIssueIdent": {
        "GovIssueIdentType": "CC",
        "IdentSerialNum": "1000000001"
      }
    }
  },
  "FinancialData": {
    "EconomicActivity": "5611"
  }
}
```

**Salida · lo que responde** cuando GOU contesta con un error HTTP 404:

```json
{
  "httpCode": "404",
  "httpMessage": "Service returned error: 404",
  "successful": false
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de una persona jurídica en GOU
  autonumber
  participant C as Cliente
  participant S as User Management
  participant G as Servicio de GOU
  participant U as Servicio de ubicación
  C->>S: GET con las tres cabeceras
  S->>G: GET con el banco, el documento y el token de GOU
  G-->>S: Datos de la empresa, un estado o un error
  opt Hay datos y la primera dirección tiene ciudad
    S->>U: GET con el código de la ciudad
    U-->>S: Nombre de la ciudad y del departamento
  end
  S-->>C: HTTP 200 con el resultado
```

**Paso a paso del diagrama**

1. El cliente envía el `GET` y el controlador llama al handler. [UserInformationController.java · 32-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/UserInformationController.java#L32-L37)
2. Arma las cabeceras, con un token que pide la librería interna, y hace el `GET` a GOU con el certificado `gou.jks`. [LegalPersonHandler.java · 23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/LegalPersonHandler.java#L23), [LegalPersonHeadersFactory.java · 22-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/LegalPersonHeadersFactory.java#L22-L38), [LegalPersonConsumerHttp.java · 47-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/legalPerson/LegalPersonConsumerHttp.java#L47-L49)
3. Lee la respuesta. Un error se convierte en `httpCode` y `httpMessage`. [LegalPersonConsumerHttp.java · 51-86](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/legalPerson/LegalPersonConsumerHttp.java#L51-L86)
4. Si no hay estado ni error, toma la ciudad de la primera dirección y pide su nombre. [LegalPersonService.java · 30-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/LegalPersonService.java#L30-L50)
5. Agrega `CityName` y `StateName` a esa dirección. Si esta llamada falla, solo lo escribe en el log y sigue. [LegalPersonService.java · 52-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/LegalPersonService.java#L52-L57)
6. Responde lo que quedó. [LegalPersonService.java · 34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/LegalPersonService.java#L34)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar una persona jurídica
  A["Llega la petición"] --> B{"¿Trae las tres cabeceras?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se obtuvo el token?"}
  C -->|No| R500["HTTP 500 de Micronaut"]
  C -->|Sí| D{"¿Qué respondió GOU?"}
  D -->|"Error, sin respuesta o JSON inválido"| E1["HTTP 200 con httpCode y httpMessage"]
  D -->|"Un estado"| E2["HTTP 200 con MsgRsHdr"]
  D -->|"Datos"| F{"¿La primera dirección tiene ciudad?"}
  F -->|No| R200["HTTP 200 con los datos"]
  F -->|Sí| G{"¿Respondió el servicio de ubicación?"}
  G -->|No| R200
  G -->|Sí| H["Agrega ciudad y departamento"]
  H --> R200
```

### Llamada a GOU

Es un `GET` sin body a la URL de la propiedad `user.legal.person.api`; el código no agrega ruta ni parámetros. Presenta el certificado `gou.jks` y acepta cualquier certificado del servidor. [LegalPersonConsumerHttp.java · 89-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/legalPerson/LegalPersonConsumerHttp.java#L89-L93), [Parameters.java · 35-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/parameter/Parameters.java#L35-L36), [HttpClientUserLegalConfiguration.java · 28-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/configuration/httpclient/HttpClientUserLegalConfiguration.java#L28-L45)

| Cabecera | Origen |
|---|---|
| `X-RqUID` | Generado: fecha actual en milisegundos |
| `X-Channel` | Fijo: `MB` |
| `X-CompanyId` | Cabecera: `companyId` |
| `X-GovIssueIdentType` | Cabecera: `documentType` |
| `X-IdentSerialNum` | Cabecera: `documentNumber` |
| `X-NextDt` | Generado: fecha actual del servidor, `yyyy-MM-dd'T'HH:mm:ss.SSS`, y una `Z` al final |
| `Authorization` | Generado: el tipo y el token que da la librería interna con la propiedad `user.runway` |
| `X-IBM-Client-Id` | Configuración: `user.client.id-gou` |

[LegalPersonHeadersFactory.java · 22-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/LegalPersonHeadersFactory.java#L22-L38), [CommonConstant.java · 12-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/CommonConstant.java#L12-L26), [AthTokenManager.java · 28-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/lib/token/AthTokenManager.java#L28-L32)

De la respuesta lee los campos de la tabla de [Respuestas](#respuestas) y descarta los demás. [LegalPersonResponse.java · 17-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/response/legalPerson/LegalPersonResponse.java#L17-L30)

Si la llamada falla, responde uno de estos mensajes:

| `httpMessage` | `httpCode` | Cuándo ocurre |
|---|---|---|
| `Service returned error: <código>` | El código HTTP de GOU | GOU respondió con un código de error (400 o mayor) |
| `Connection Timeout` | Un número sin significado | Se agotó el tiempo de lectura |
| `Error parsing response` | Un número sin significado | La respuesta no se pudo leer como JSON |
| `Internal Consumer Error` | Un número sin significado | Otro fallo, como agotar el tiempo de conexión |

[LegalPersonConsumerHttp.java · 57-86](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/legalPerson/LegalPersonConsumerHttp.java#L57-L86)

En los tres últimos casos, `httpCode` lleva el `hashCode` de la excepción de Java, no un código HTTP. [LegalPersonConsumerHttp.java · 65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/legalPerson/LegalPersonConsumerHttp.java#L65), [LegalPersonConsumerHttp.java · 69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/legalPerson/LegalPersonConsumerHttp.java#L69), [LegalPersonConsumerHttp.java · 78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/legalPerson/LegalPersonConsumerHttp.java#L78)

### Llamada al servicio de ubicación

Es un `GET` sin body a la URL de la propiedad `user.location.person.api`; el código no agrega ruta ni parámetros. [QueryLocationApi.java · 8-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/QueryLocationApi.java#L8-L12)

| Cabecera | Origen |
|---|---|
| `city-id` | Respuesta de GOU: `City` de la primera dirección |

El código declara el parámetro como `cityId`, y Micronaut envía la cabecera como `city-id`. Se comprobó con una llamada a un servidor de prueba. [QueryLocationApi.java · 12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/QueryLocationApi.java#L12)

De la respuesta lee `cityName`, que pasa a `CityName`, y `departmentName`, que pasa a `StateName`. [LegalPersonService.java · 52-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/LegalPersonService.java#L52-L54), [DepartmentResponseDto.java · 12-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/DepartmentResponseDto.java#L12-L15)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET` y llama al handler | [UserInformationController.java · 32-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/UserInformationController.java#L32-L37) |
| Handler | Pide las cabeceras y llama al servicio | [LegalPersonHandler.java · 13-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/LegalPersonHandler.java#L13-L25) |
| Factory de cabeceras | Arma las cabeceras para GOU | [LegalPersonHeadersFactory.java · 17-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/LegalPersonHeadersFactory.java#L17-L38) |
| Token | Lo pide a la librería interna `dale-pasarela-commons` | [AthTokenManager.java · 27-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/lib/token/AthTokenManager.java#L27-L35) |
| Servicio de dominio | Pide los datos y completa la ubicación | [LegalPersonService.java · 21-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/LegalPersonService.java#L21-L57) |
| Clientes externos | Llamadas a GOU y al servicio de ubicación | [LegalPersonConsumerHttp.java · 25-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/legalPerson/LegalPersonConsumerHttp.java#L25-L93), [QueryLocationApi.java · 8-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/QueryLocationApi.java#L8-L12) |
| Respuesta | Los datos de la empresa, el estado de GOU o el error | [LegalPersonResponse.java · 17-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/response/legalPerson/LegalPersonResponse.java#L17-L33) |
