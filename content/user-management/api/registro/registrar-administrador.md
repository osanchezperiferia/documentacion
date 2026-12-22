---
title: Registrar administrador
summary: Registra al administrador de un comercio, guarda el comercio y su perfil, y pide el correo con el alias y la contraseña inicial.
---
# Registrar administrador

Registra al administrador de un comercio junto con el comercio. Genera una contraseña inicial, crea a la persona en SDS y en Cognito, guarda el comercio en el servicio de comercios y guarda el perfil. Después pide la creación del comercio por una cola y el correo de bienvenida por otra.

`POST /signup/admin`

## Entrada

### Body

Ningún campo tiene validación: uno que falta llega nulo y el servicio sigue hasta que lo necesita. La columna *Obligatorio* dice qué pasa en la práctica. Los campos marcados como cifrados llegan cifrados con RSA y el servicio los descifra. [SignUpRequestDto.java · 9-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/request/SignUpRequestDto.java#L9-L43), [DecipherSignUpBodyFactory.java · 14-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/DecipherSignUpBodyFactory.java#L14-L53)

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `email` | Texto cifrado | Sí. Sin él, HTTP 500 después de guardar el perfil | Correo de la persona. Ahí llega la contraseña inicial |
| `documentType` | Texto | Sí. Sin él, HTTP 500 antes de crear nada | Tipo de documento, como `CC` |
| `documentNumber` | Texto cifrado | No | Número de documento. Sin él, los dígitos del alias son al azar |
| `firstName` | Texto | Sí. Sin él, HTTP 500 después de crearlo en SDS y Cognito | Nombres |
| `lastName` | Texto | Sí. Sin él, HTTP 500 después de crearlo en SDS y Cognito | Apellidos |
| `phoneNumber` | Texto cifrado | Sí. Sin él, HTTP 500 después de guardar el perfil | Teléfono |
| `commerceDocumentType` | Texto | Sí. Sin él, HTTP 500 después de crear a la persona en SDS y Cognito | Tipo de documento del comercio, como `NIT` |
| `commerceDocumentNumber` | Texto cifrado | No | Número de documento del comercio |
| `roleCode` | Texto | No | Rol que se guarda en el perfil. Aquí no se valida |
| `businessName` | Texto | No | Nombre del comercio |
| `legalName` | Texto | No | Razón social |
| `economicActivity` | Texto | No | Actividad económica |
| `department` | Texto | No | Departamento |
| `municipality` | Texto | No | Municipio |
| `municipalityCode` | Texto | No | Código del municipio |
| `address` | Texto | No | Dirección |
| `addressReference` | Texto | No | Complemento de la dirección |
| `neighborhood` | Texto | No | Barrio |
| `bankId` | Texto | No | Código del banco |
| `accountNumber` | Texto cifrado | No | Número de cuenta |
| `accountType` | Texto | No | Tipo de cuenta |
| `dateExpeditionIdentity` | Texto | No | Fecha de expedición del documento |
| `information` | Texto | No | Dato que se pasa al servicio de Cognito |
| `ipAddress` | Texto | No | Dirección IP |
| `userAgent` | Texto | No | Navegador |

El mismo modelo acepta `commerceId`, `aliasCreator`, `branchId`, `branchName`, `aliasRequest` y `status`, que este endpoint no usa. [SignUpRequestDto.java · 12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/request/SignUpRequestDto.java#L12), [SignUpRequestDto.java · 25-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/request/SignUpRequestDto.java#L25-L32)

**Entrada · lo que recibe**

```json
{
  "email": "<correo cifrado con RSA>",
  "documentType": "CC",
  "documentNumber": "<documento cifrado con RSA>",
  "firstName": "Ana",
  "lastName": "Perez Gomez",
  "phoneNumber": "<teléfono cifrado con RSA>",
  "commerceDocumentType": "NIT",
  "commerceDocumentNumber": "<documento del comercio cifrado con RSA>",
  "roleCode": "<rol>",
  "businessName": "Comercio Prueba",
  "legalName": "Comercio Prueba SAS",
  "economicActivity": "5611",
  "department": "Bogotá D.C.",
  "municipality": "Bogotá",
  "municipalityCode": "11001",
  "address": "Calle 1 # 2-3",
  "addressReference": "Local 1",
  "neighborhood": "Centro",
  "bankId": "0001",
  "accountNumber": "<cuenta cifrada con RSA>",
  "accountType": "<tipo de cuenta>",
  "dateExpeditionIdentity": "2008-01-01",
  "information": "<información>",
  "ipAddress": "0.0.0.0",
  "userAgent": "Mozilla/5.0"
}
```

## Salida

Todas las respuestas del código son HTTP 200: el resultado va en `code`. Los errores que el código no atrapa salen como HTTP 500 con el JSON de Micronaut. Ver [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `code` | Cuándo ocurre |
|---|---|---|
| 200 | `"200"` | El registro terminó. `message`: `SignUp Success`. Trae `initialPass` |
| 200 | `"SDS_ERROR"` | SDS respondió `success` en `false`. `message`: el de SDS o, si no trae, `Error en la gestión del usuario en SDS` |
| 200 | `"SDS_ERROR"` | El servicio de Cognito respondió HTTP 404. `message`: `Error en la gestión del usuario en SDS`, aunque SDS sí creó al usuario |
| 400 | — | La petición no trae body o el JSON está mal formado. JSON de Micronaut |
| 500 | — | Una llamada, el descifrado, la tabla o una cola fallan, o falta un dato obligatorio. Ver [Errores a mitad del registro](#errores-a-mitad-del-registro) |

[UnifiedSignUpOrchestrator.java · 43-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L43-L47), [UnifiedSignUpOrchestrator.java · 63-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L63-L71), [SignUpResponseCode.java · 9-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/enums/SignUpResponseCode.java#L9-L11), [SignUpService.java · 24-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L24-L35)

El código define también `COGNITO_ERROR`, pero nunca lo responde. Cuando Cognito no devuelve nada, el servicio arma la respuesta sin marcar que SDS tuvo éxito, y la primera condición la convierte en `SDS_ERROR`. [SignUpService.java · 32-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L32-L35), [UnifiedSignUpOrchestrator.java · 43-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L43-L47)

| Campo | Tipo | Qué es |
|---|---|---|
| `code` | Texto | Resultado del registro |
| `message` | Texto | Descripción del resultado |
| `initialPass` | Texto | Contraseña inicial, cifrada con RSA. Solo si terminó bien |

[SignUpResponseDto.java · 8-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/SignUpResponseDto.java#L8-L11)

### Ejemplos

**Salida · lo que responde** cuando registra al usuario:

```json
{
  "code": "200",
  "message": "SignUp Success",
  "initialPass": "<contraseña cifrada con RSA>"
}
```

**Salida · lo que responde** cuando SDS no lo crea y no dice por qué:

```json
{
  "code": "SDS_ERROR",
  "message": "Error en la gestión del usuario en SDS"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Registro del administrador de un comercio
  autonumber
  participant C as Cliente
  participant S as User Management
  participant D as Registro en SDS
  participant G as Registro en Cognito
  participant M as Servicio de comercios
  participant T as Tabla de usuarios
  participant Q as Colas SQS
  C->>S: POST con los datos de la persona y del comercio
  S->>S: Descifra los datos y genera la contraseña inicial
  S->>D: POST con los datos de la persona
  D-->>S: success y message
  alt SDS no lo creó
    S-->>C: HTTP 200 con SDS_ERROR
  else SDS lo creó
    S->>G: POST con los datos de la persona
    G-->>S: Respuesta en texto
    S->>S: Genera el alias
    S->>M: POST con los datos del comercio
    M-->>S: Id del comercio
    S->>T: Guarda el perfil
    S->>Q: Mensaje a la cola de creación de comercio
    S->>Q: Mensaje a la cola de notificaciones
    S-->>C: HTTP 200 con SignUp Success
  end
```

**Paso a paso del diagrama**

1. El cliente envía el `POST` y el controlador pasa el body a `SignUpLegalHandler`, que llama al orquestador. [SignUpController.java · 31-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L31-L34), [SignUpLegalHandler.java · 25-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpLegalHandler.java#L25-L27)
2. Descifra los cinco campos cifrados que traen valor, genera la contraseña y la cifra. [UnifiedSignUpOrchestrator.java · 37-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L37-L39), [DecipherSignUpBodyFactory.java · 14-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/DecipherSignUpBodyFactory.java#L14-L53)
3. Llama a SDS. [SignUpService.java · 23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L23)
4. Lee `success`. [SignUpService.java · 24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L24)
5. Si es `false`, responde `SDS_ERROR` y termina. [SignUpService.java · 25-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L25-L28), [UnifiedSignUpOrchestrator.java · 43-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L43-L44)
6. Llama al servicio de Cognito. [SignUpService.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L31)
7. Si no llega nada, responde `SDS_ERROR`; con cualquier cuerpo, sigue. [SignUpService.java · 32-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L32-L41)
8. Arma el alias. [UnifiedSignUpOrchestrator.java · 50-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L50-L52)
9. Envía el comercio al servicio de comercios. [SignUpLegalHandler.java · 30-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpLegalHandler.java#L30-L31)
10. Usa el texto de la respuesta como id del comercio, tal como llega. [SignUpLegalHandler.java · 31-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpLegalHandler.java#L31-L32)
11. Guarda el perfil con `scopeType` en `ADMIN`, sin ciudad ni sucursal, y `createdBy` en `SYSTEM`. [ProfileBodyFactory.java · 33-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/ProfileBodyFactory.java#L33-L40), [UserProfileDynamoRepository.java · 34-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L34-L66) Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).
12. Deja el mensaje de creación del comercio. [UnifiedSignUpOrchestrator.java · 58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L58), [SignUpLegalHandler.java · 36-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpLegalHandler.java#L36-L38)
13. Deja el mensaje del correo. [UnifiedSignUpOrchestrator.java · 60-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L60-L61)
14. Responde con la contraseña inicial cifrada. [UnifiedSignUpOrchestrator.java · 63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L63)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al registrar un administrador
  A["Llega la petición"] --> B{"¿Trae un JSON válido?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se descifran los datos y llega documentType?"}
  C -->|No| R500["HTTP 500 de Micronaut"]
  C -->|Sí| D{"¿Qué pasó con SDS?"}
  D -->|"La llamada falló"| R500
  D -->|"success en false"| RSDS["HTTP 200, SDS_ERROR"]
  D -->|"success en true"| E{"¿Qué pasó con Cognito?"}
  E -->|"HTTP 404"| RSDS
  E -->|"Otro error o sin cuerpo"| R500
  E -->|"Trae cuerpo"| F{"¿Hay nombre y apellido?"}
  F -->|No| R500
  F -->|Sí| G{"¿Llega commerceDocumentType?"}
  G -->|No| R500
  G -->|Sí| H{"¿Qué respondió el servicio de comercios?"}
  H -->|"Error distinto de 404"| R500
  H -->|"HTTP 404"| I["Sigue sin id de comercio"]
  H -->|"Trae cuerpo"| J["Usa el cuerpo como id"]
  I --> K{"¿Se guardó el perfil?"}
  J --> K
  K -->|No| R500
  K -->|Sí| L{"¿Salió el mensaje de creación?"}
  L -->|No| R500
  L -->|Sí| N{"¿Hay correo y teléfono, y salió la notificación?"}
  N -->|No| R500
  N -->|Sí| R200["HTTP 200, SignUp Success"]
```

### Errores a mitad del registro

El registro no deshace lo que ya hizo. Un error en un paso deja hechos los anteriores, y repetir la petición vuelve a empezar desde SDS. [UnifiedSignUpOrchestrator.java · 35-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L35-L63)

| Dónde falla | Qué responde | Qué queda hecho |
|---|---|---|
| Descifrado de un campo, `documentType` ausente o llamada a SDS | HTTP 500 | Nada, salvo que SDS haya creado al usuario y la respuesta se haya perdido |
| Cognito responde un error distinto de 404, no trae cuerpo o no responde | HTTP 500 | El usuario en SDS |
| Cognito responde HTTP 404 | HTTP 200 con `SDS_ERROR` | El usuario en SDS |
| Falta `firstName`, `lastName` o `commerceDocumentType` | HTTP 500 | El usuario en SDS y en Cognito |
| El servicio de comercios responde un error distinto de 404 | HTTP 500 | El usuario en SDS y en Cognito |
| El servicio de comercios responde HTTP 404 | HTTP 200 con `SignUp Success` | Todo, pero el perfil y el mensaje de creación quedan sin `commerceId` |
| Tabla de usuarios. Mensaje: `Error persisting user profile in database` | HTTP 500 | El usuario en SDS y en Cognito, y el comercio |
| Cola de creación de comercio | HTTP 500 | El usuario en SDS y en Cognito, el comercio y el perfil. No salen ni el mensaje de creación ni el correo |
| Falta `email` o `phoneNumber`, o falla la cola de notificaciones | HTTP 500 | Todo menos el correo |

[SignUpService.java · 23-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L23-L41), [AliasContextService.java · 26-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/AliasContextService.java#L26-L28), [CommerceBodyFactory.java · 25-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/CommerceBodyFactory.java#L25-L26), [UserProfileDynamoRepository.java · 69-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L69-L71), [UnifiedSignUpOrchestrator.java · 56-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L56-L61), [SignUpLegalHandler.java · 36-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpLegalHandler.java#L36-L38), [NotificationFactory.java · 30-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/NotificationFactory.java#L30-L38)

Un HTTP 404 no lanza error en el cliente de Micronaut: la respuesta llega nula. Con SDS eso termina en HTTP 500; con los otros dos servicios, en lo que dice la tabla. [SignUpService.java · 24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L24), [SignUpService.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L32)

### Contraseña inicial y alias

La contraseña tiene 12 caracteres: al menos una mayúscula, una minúscula, un número y un símbolo, en orden al azar. Se cifra con RSA antes de enviarla o responderla. [PassContextService.java · 16-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/PassContextService.java#L16-L39), [UnifiedSignUpOrchestrator.java · 39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L39)

> **Advertencia.** El servicio escribe la contraseña sin cifrar en el log, en nivel `info`. [PassContextService.java · 58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/PassContextService.java#L58)

El alias une tres partes, sin tildes ni símbolos y en minúsculas: [AliasContextService.java · 15-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/AliasContextService.java#L15-L34)

1. La primera letra de `firstName`.
2. El primer apellido de `lastName`.
3. Cuatro dígitos seguidos del documento, desde una posición al azar. Si el documento tiene menos de cuatro, los completa con un mismo dígito al azar; si no llega, los cuatro son al azar. [AliasContextService.java · 37-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/AliasContextService.java#L37-L60)

Por ejemplo, Ana Perez Gomez con documento `1000000001` puede quedar como `aperez0000`. El código no comprueba si el alias ya existe. [UnifiedSignUpOrchestrator.java · 50-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L50-L56)

### Llamada al servicio de registro en SDS

Crea al usuario en SDS. Es un `POST` con JSON a la URL de la propiedad `api.sds.signup`; el código no agrega ruta, cabeceras propias ni token. [SDSSignUpApi.java · 9-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/SDSSignUpApi.java#L9-L13)

| Campo | Origen |
|---|---|
| `email` | Body: `email`, descifrado |
| `documentType` | Body: `documentType`; si es `NIT`, se cambia por `NI` |
| `documentNumber` | Body: `documentNumber`, descifrado |
| `firstName`, `lastName` | Body: los mismos campos |
| `numberPhone` | Body: `phoneNumber`, descifrado |
| `pass` | Generado: la contraseña inicial, cifrada con RSA |
| `ipAddress`, `userAgent` | Body: los mismos campos |
| `bulkLoad` | Fijo: `false` |

[SignUpBodyFactory.java · 11-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/SignUpBodyFactory.java#L11-L23), [SignUpRequestSDSDto.java · 8-18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/SignUpRequestSDSDto.java#L8-L18)

**Estructura · lo que envía a SDS.** Los campos sin valor no van. Los valores son de ejemplo:

```json
{
  "email": "ana@example.com",
  "documentType": "CC",
  "documentNumber": "1000000001",
  "firstName": "Ana",
  "lastName": "Perez Gomez",
  "numberPhone": "3000000001",
  "pass": "<contraseña cifrada con RSA>",
  "ipAddress": "0.0.0.0",
  "userAgent": "Mozilla/5.0",
  "bulkLoad": false
}
```

De la respuesta lee dos campos: `success`, que decide si sigue, y `message`, que devuelve si no hubo éxito. [SignUpService.java · 23-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L23-L28), [SdsProcessResult.java · 10-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/response/sdsapi/SdsProcessResult.java#L10-L14)

### Llamada al servicio de registro en Cognito

Crea al usuario en Cognito, solo si SDS respondió con éxito. Es un `POST` con JSON a la URL de la propiedad `api.security.signup`; el código no agrega ruta, cabeceras propias ni token. [CognitoSignUpApi.java · 8-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/CognitoSignUpApi.java#L8-L12), [SignUpService.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L31)

| Campo | Origen |
|---|---|
| `information` | Body: `information` |
| `documentType` | Body: `documentType`, tal como llega |
| `documentNumber` | Body: `documentNumber`, descifrado |
| `firstName`, `lastName` | Body: los mismos campos |
| `password` | Generado: la contraseña inicial, cifrada con RSA |
| `ipAddress`, `userAgent` | Body: los mismos campos |
| `email`, `phoneNumber` | Body: los mismos campos, descifrados |

[SignUpBodyFactory.java · 26-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/SignUpBodyFactory.java#L26-L38), [SingUpRequestCognitoDto.java · 9-19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/SingUpRequestCognitoDto.java#L9-L19)

**Estructura · lo que envía al servicio de Cognito.** Los campos sin valor no van. Los valores son de ejemplo:

```json
{
  "information": "<información>",
  "documentType": "CC",
  "documentNumber": "1000000001",
  "firstName": "Ana",
  "lastName": "Perez Gomez",
  "password": "<contraseña cifrada con RSA>",
  "ipAddress": "0.0.0.0",
  "userAgent": "Mozilla/5.0",
  "email": "ana@example.com",
  "phoneNumber": "3000000001"
}
```

De la respuesta solo mira si llegó algo: no lee su contenido. Un cuerpo que diga que hubo un error, con HTTP 200, cuenta como éxito. [SignUpService.java · 31-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L31-L41)

### Llamada al servicio de comercios

Guarda el comercio y obtiene su id. Es un `POST` con JSON a la URL de la propiedad `api.commerce.save`; el código no agrega ruta, cabeceras propias ni token. [CommerceRegisterApi.java · 8-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/CommerceRegisterApi.java#L8-L12)

| Campo | Origen |
|---|---|
| `department`, `municipality`, `municipalityCode`, `address`, `businessName`, `legalName`, `dateExpeditionIdentity` | Body: los mismos campos |
| `email` | Body: `email`, descifrado |
| `phone` | Body: `phoneNumber`, descifrado |
| `documentType` | Body: `commerceDocumentType`; si es `NIT`, se cambia por `NI` |
| `documentNumber` | Body: `commerceDocumentNumber`, descifrado |
| `username` | Generado: `documentType` y `documentNumber` de la persona, unidos sin separador y cifrados con RSA |
| `bank` | Body: `bankId` |

[CommerceBodyFactory.java · 15-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/CommerceBodyFactory.java#L15-L32)

El modelo tiene además `gender`, que nunca se llena. [CommerceProfileModel.java · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/CommerceProfileModel.java#L22)

**Estructura · lo que envía al servicio de comercios.** Los campos sin valor no van. Los valores son de ejemplo:

```json
{
  "department": "Bogotá D.C.",
  "municipality": "Bogotá",
  "municipalityCode": "11001",
  "address": "Calle 1 # 2-3",
  "businessName": "Comercio Prueba",
  "email": "ana@example.com",
  "phone": "3000000001",
  "documentType": "NI",
  "documentNumber": "900000001",
  "username": "<CC1000000001 cifrado con RSA>",
  "legalName": "Comercio Prueba SAS",
  "bank": "0001",
  "dateExpeditionIdentity": "2008-01-01"
}
```

La respuesta es el id del comercio en texto. El servicio la guarda completa, sin leerla como JSON. [SignUpLegalHandler.java · 31-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpLegalHandler.java#L31-L32)

### Mensaje a la cola de creación de comercio

- **Cola:** la de la propiedad `aws.sqs.qr-register-commerce`, que `application.yml` fija en `dale-portal-sqs-create-commerce`. [GenerateCommercePort.java · 13-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/queue/GenerateCommercePort.java#L13-L14), [application.yml · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/application.yml#L21)
- **Para qué:** entregar los datos del comercio y de su administrador, con el id que dio el servicio de comercios.

| Campo | Origen |
|---|---|
| `businessName`, `documentType`, `commerceDocumentType`, `economicActivity`, `firstName`, `lastName`, `address`, `municipality`, `department`, `municipalityCode`, `neighborhood`, `bankId`, `accountType`, `userAgent`, `ipAddress` | Body: los mismos campos |
| `documentNumber`, `commerceDocumentNumber`, `email`, `accountNumber` | Body: los mismos campos, descifrados |
| `phoneNumber` | Generado: `+57` y el teléfono descifrado |
| `addressComplement` | Body: `addressReference` |
| `commerceId` | El id que respondió el servicio de comercios |

[GenerateCommerceBodyFactory.java · 13-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/GenerateCommerceBodyFactory.java#L13-L37), [GenerateCommerceModel.java · 8-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/GenerateCommerceModel.java#L8-L30)

El número de cuenta, los documentos y el correo viajan sin cifrar en el mensaje. Si el teléfono ya trae `+57`, el prefijo queda repetido. [GenerateCommerceBodyFactory.java · 22-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/GenerateCommerceBodyFactory.java#L22-L23), [GenerateCommerceBodyFactory.java · 33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/GenerateCommerceBodyFactory.java#L33)

**Estructura · lo que envía a la cola.** Los campos sin valor no van. Los valores son de ejemplo:

```json
{
  "businessName": "Comercio Prueba",
  "documentType": "CC",
  "documentNumber": "1000000001",
  "commerceDocumentType": "NIT",
  "commerceDocumentNumber": "900000001",
  "economicActivity": "5611",
  "firstName": "Ana",
  "lastName": "Perez Gomez",
  "email": "ana@example.com",
  "phoneNumber": "+573000000001",
  "address": "Calle 1 # 2-3",
  "municipality": "Bogotá",
  "department": "Bogotá D.C.",
  "addressComplement": "Local 1",
  "municipalityCode": "11001",
  "neighborhood": "Centro",
  "commerceId": "COM-1",
  "bankId": "0001",
  "accountNumber": "0000000001",
  "accountType": "<tipo de cuenta>",
  "userAgent": "Mozilla/5.0",
  "ipAddress": "0.0.0.0"
}
```

### Mensaje a la cola de notificaciones

- **Cola:** la de la propiedad `aws.sqs.notification-queue`, que `application.yml` fija en `dale-link-sqs-notification`. [NotificationProducerPort.java · 21-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/queue/NotificationProducerPort.java#L21-L22), [application.yml · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/application.yml#L22)
- **Para qué:** pedir el envío de un correo a la persona registrada, con su alias y su contraseña inicial.

| Campo | Origen |
|---|---|
| `notificationType` | Fijo: `EMAIL` |
| `recipients` | Body: `email`, descifrado, como lista de un elemento |
| `parameters` | `#user` = el alias y `#psw` = la contraseña inicial, cifrada con RSA |
| `template` | Configuración: `email.repayment.template-name` |
| `externalTemplateCode` | Configuración: `email.repayment.template-code` |
| `subject` | Fijo: `SUBJECT` |
| `resend` | Fijo: `false` |
| `typeDocument` | Body: `documentType` |
| `numberDocument` | Body: `documentNumber`, descifrado |
| `numberPhone` | Body: `phoneNumber`, descifrado y sin el prefijo `+57` |
| `email` | Body: `email`, descifrado |
| `typeNotif` | Fijo: `refEnvioPJAvalpay` |

[NotificationFactory.java · 17-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/NotificationFactory.java#L17-L41), [EmailParameters.java · 21-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/configuration/aws/parameter/EmailParameters.java#L21-L25)

El modelo tiene seis campos más, que este servicio no llena: `userId`, `ipAddress`, `carbonCopyRecipients`, `body`, `sessionId` y `sub`. [NotificationModel.java · 24-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/NotificationModel.java#L24-L41)

**Estructura · lo que envía a la cola.** Los valores son de ejemplo:

```json
{
  "notificationType": "EMAIL",
  "recipients": [
    "ana@example.com"
  ],
  "parameters": {
    "#user": "aperez0000",
    "#psw": "<contraseña cifrada con RSA>"
  },
  "template": "<nombre de la plantilla>",
  "externalTemplateCode": "<código de la plantilla>",
  "subject": "SUBJECT",
  "resend": false,
  "typeDocument": "CC",
  "numberDocument": "1000000001",
  "numberPhone": "3000000001",
  "email": "ana@example.com",
  "typeNotif": "refEnvioPJAvalpay"
}
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST` y llama al handler | [SignUpController.java · 31-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L31-L34) |
| Handler | Registra el comercio, arma el perfil del administrador y envía el mensaje de creación | [SignUpLegalHandler.java · 16-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpLegalHandler.java#L16-L38) |
| Orquestador | Lleva los pasos comunes a los dos registros | [UnifiedSignUpOrchestrator.java · 24-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L24-L71) |
| Descifrado | Descifra con RSA los campos que traen valor | [DecipherSignUpBodyFactory.java · 14-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/DecipherSignUpBodyFactory.java#L14-L53), [RSADecryptionLibrary.java · 15-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L15-L20) |
| Contraseña y alias | Generan la contraseña inicial y el alias | [PassContextService.java · 27-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/PassContextService.java#L27-L39), [AliasContextService.java · 15-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/AliasContextService.java#L15-L23) |
| Servicio de dominio | Llama a SDS y a Cognito | [SignUpService.java · 21-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L21-L41) |
| Clientes externos | Llamadas a SDS, a Cognito y al servicio de comercios | [SDSSignUpApi.java · 9-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/SDSSignUpApi.java#L9-L13), [CognitoSignUpApi.java · 8-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/CognitoSignUpApi.java#L8-L12), [CommerceRegisterApi.java · 8-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/CommerceRegisterApi.java#L8-L12) |
| Repositorio | Guarda el perfil. Ver [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios) | [UserProfileDynamoRepository.java · 32-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L32-L71) |
| Colas | Envían los mensajes de creación y de notificación | [GenerateCommercePort.java · 10-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/queue/GenerateCommercePort.java#L10-L14), [NotificationProducerPort.java · 18-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/queue/NotificationProducerPort.java#L18-L22) |
| Respuesta | `code`, `message` e `initialPass` | [SignUpResponseDto.java · 8-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/SignUpResponseDto.java#L8-L11) |
