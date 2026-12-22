---
title: Registrar usuario
summary: Registra a un usuario de un comercio ya existente, con el rol que le da su creador, y pide el correo con el alias y la contraseña inicial.
---
# Registrar usuario

Registra a un usuario en el comercio de quien lo crea. Genera una contraseña inicial, crea a la persona en SDS y en Cognito y guarda su perfil con el rol, la ciudad y la sucursal que le tocan. Después pide el correo de bienvenida. El comercio sale del perfil del creador, no de la petición.

`POST /signup/users`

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
| `aliasCreator` | Texto | Sí. Si no existe, HTTP 500 después de crear a la persona en SDS y Cognito | Alias de quien crea al usuario |
| `roleCode` | Texto | Sí. Sin él o con otro valor, HTTP 500 después de crear a la persona en SDS y Cognito | `SUPERUSER`, `ADMIN_GLOBAL`, `ADMIN_BRANCH` o `SELLER` |
| `municipalityCode` | Texto | No. Si falta, la ciudad se guarda como `CITY#null` | Código del municipio. No se usa con `SUPERUSER` |
| `branchId` | Texto | No. Si falta, la sucursal se guarda como `BRANCH#null` | Sucursal. Se usa con `ADMIN_BRANCH` y `SELLER` |
| `branchName` | Texto | No | Nombre de la sucursal. Hoy no se guarda |
| `information` | Texto | No | Dato que se pasa al servicio de Cognito |
| `ipAddress` | Texto | No | Dirección IP |
| `userAgent` | Texto | No | Navegador |

El mismo modelo acepta los datos del comercio, `aliasRequest` y `status`, que este endpoint no usa. Aun así, si llegan `commerceDocumentNumber` o `accountNumber`, los descifra, y si no puede responde HTTP 500. [SignUpRequestDto.java · 12-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/request/SignUpRequestDto.java#L12-L43), [DecipherSignUpBodyFactory.java · 20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/DecipherSignUpBodyFactory.java#L20), [DecipherSignUpBodyFactory.java · 41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/DecipherSignUpBodyFactory.java#L41)

**Entrada · lo que recibe**

```json
{
  "email": "<correo cifrado con RSA>",
  "documentType": "CC",
  "documentNumber": "<documento cifrado con RSA>",
  "firstName": "Ana",
  "lastName": "Perez Gomez",
  "phoneNumber": "<teléfono cifrado con RSA>",
  "aliasCreator": "jlopez0002",
  "roleCode": "SELLER",
  "municipalityCode": "11001",
  "branchId": "B1",
  "branchName": "Sucursal Prueba",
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
  accTitle: Registro de un usuario de un comercio
  autonumber
  participant C as Cliente
  participant S as User Management
  participant D as Registro en SDS
  participant G as Registro en Cognito
  participant T as Tabla de usuarios
  participant Q as Cola de notificaciones
  C->>S: POST con los datos de la persona, el rol y el creador
  S->>S: Descifra los datos y genera la contraseña inicial
  S->>D: POST con los datos de la persona
  D-->>S: success y message
  alt SDS no lo creó
    S-->>C: HTTP 200 con SDS_ERROR
  else SDS lo creó
    S->>G: POST con los datos de la persona
    G-->>S: Respuesta en texto
    S->>S: Genera el alias
    S->>T: Busca al creador por su alias
    T-->>S: Comercio y userId del creador
    S->>T: Guarda el perfil según el rol
    S->>Q: Mensaje con el alias y la contraseña cifrada
    S-->>C: HTTP 200 con SignUp Success
  end
```

**Paso a paso del diagrama**

1. El cliente envía el `POST` y el controlador pasa el body a `SignUpHandler`, que llama al orquestador. [SignUpController.java · 37-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L37-L40), [SignUpHandler.java · 21-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpHandler.java#L21-L24)
2. Descifra los campos cifrados que traen valor, genera la contraseña y la cifra. [UnifiedSignUpOrchestrator.java · 37-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L37-L39), [DecipherSignUpBodyFactory.java · 14-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/DecipherSignUpBodyFactory.java#L14-L53)
3. Llama a SDS. [SignUpService.java · 23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L23)
4. Lee `success`. [SignUpService.java · 24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L24)
5. Si es `false`, responde `SDS_ERROR` y termina. [SignUpService.java · 25-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L25-L28), [UnifiedSignUpOrchestrator.java · 43-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L43-L44)
6. Llama al servicio de Cognito. [SignUpService.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L31)
7. Si no llega nada, responde `SDS_ERROR`; con cualquier cuerpo, sigue. [SignUpService.java · 32-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L32-L41)
8. Arma el alias. [UnifiedSignUpOrchestrator.java · 50-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L50-L52)
9. Busca al creador por `aliasCreator` en `alias-index`. [SignUpHandler.java · 26-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpHandler.java#L26-L27), [QueryProfileDynamoRepository.java · 90-99](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L90-L99) Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).
10. Toma su comercio y su `userId`. Si no existe, responde HTTP 500 con `Alias creator not found`. [SignUpHandler.java · 26-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpHandler.java#L26-L27)
11. Guarda el perfil. Ver [Alcance según el rol](#alcance-según-el-rol). [ProfileBodyFactory.java · 43-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/ProfileBodyFactory.java#L43-L80), [UserProfileDynamoRepository.java · 34-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L34-L66) Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).
12. Deja el mensaje del correo. [UnifiedSignUpOrchestrator.java · 60-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L60-L61)
13. Responde con la contraseña inicial cifrada. [UnifiedSignUpOrchestrator.java · 63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L63)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al registrar un usuario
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
  F -->|Sí| G{"¿Existe el creador?"}
  G -->|No| R500
  G -->|Sí| H{"¿Qué rol llega?"}
  H -->|"Ninguno u otro"| R500
  H -->|SUPERUSER| I1["Alcance GLOBAL"]
  H -->|ADMIN_GLOBAL| I2["Alcance CITY"]
  H -->|ADMIN_BRANCH| I3["Alcance BRANCH"]
  H -->|SELLER| I4["Alcance SELF"]
  I1 --> K{"¿Se guardó el perfil?"}
  I2 --> K
  I3 --> K
  I4 --> K
  K -->|No| R500
  K -->|Sí| N{"¿Hay correo y teléfono, y salió la notificación?"}
  N -->|No| R500
  N -->|Sí| R200["HTTP 200, SignUp Success"]
```

### Alcance según el rol

El rol decide qué ciudad y qué sucursal quedan en el perfil. [ProfileBodyFactory.java · 50-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/ProfileBodyFactory.java#L50-L77)

| `roleCode` | `scopeType` | `cityId` | `scopeId` |
|---|---|---|---|
| `SUPERUSER` | `GLOBAL` | No se guarda | No se guarda |
| `ADMIN_GLOBAL` | `CITY` | `CITY#<municipalityCode>` | `CITY#<municipalityCode>` |
| `ADMIN_BRANCH` | `BRANCH` | `CITY#<municipalityCode>` | `BRANCH#<branchId>` |
| `SELLER` | `SELF` | `CITY#<municipalityCode>` | `BRANCH#<branchId>` |

El código no comprueba si el creador puede dar ese rol. [SignUpHandler.java · 24-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpHandler.java#L24-L29)

### Errores a mitad del registro

El registro no deshace lo que ya hizo. Un error en un paso deja hechos los anteriores, y repetir la petición vuelve a empezar desde SDS. [UnifiedSignUpOrchestrator.java · 35-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L35-L63)

| Dónde falla | Qué responde | Qué queda hecho |
|---|---|---|
| Descifrado de un campo, `documentType` ausente o llamada a SDS | HTTP 500 | Nada, salvo que SDS haya creado al usuario y la respuesta se haya perdido |
| Cognito responde un error distinto de 404, no trae cuerpo o no responde | HTTP 500 | El usuario en SDS |
| Cognito responde HTTP 404 | HTTP 200 con `SDS_ERROR` | El usuario en SDS |
| Falta `firstName` o `lastName` | HTTP 500 | El usuario en SDS y en Cognito |
| El creador no existe. Mensaje: `Alias creator not found` | HTTP 500 | El usuario en SDS y en Cognito |
| Falla la búsqueda del creador. Mensaje: `Error querying user by alias in database` | HTTP 500 | El usuario en SDS y en Cognito |
| El rol no es uno de los cuatro. Mensaje: `Rol no soportado para la creación de perfil estándar: <rol>` | HTTP 500 | El usuario en SDS y en Cognito |
| Tabla de usuarios. Mensaje: `Error persisting user profile in database` | HTTP 500 | El usuario en SDS y en Cognito |
| Falta `email` o `phoneNumber`, o falla la cola de notificaciones | HTTP 500 | Todo menos el correo |

[SignUpService.java · 23-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L23-L41), [AliasContextService.java · 26-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/AliasContextService.java#L26-L28), [SignUpHandler.java · 26-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpHandler.java#L26-L27), [QueryProfileDynamoRepository.java · 101-103](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L101-L103), [ProfileBodyFactory.java · 76-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/ProfileBodyFactory.java#L76-L77), [UserProfileDynamoRepository.java · 69-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L69-L71), [NotificationFactory.java · 30-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/NotificationFactory.java#L30-L38)

Un HTTP 404 no lanza error en el cliente de Micronaut: la respuesta llega nula. Con SDS eso termina en HTTP 500; con Cognito, en lo que dice la tabla. [SignUpService.java · 24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L24), [SignUpService.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L32)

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
| Controlador | Recibe el `POST` y llama al handler | [SignUpController.java · 37-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L37-L40) |
| Handler | Busca al creador y arma el perfil según el rol | [SignUpHandler.java · 15-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpHandler.java#L15-L29) |
| Orquestador | Lleva los pasos comunes a los dos registros | [UnifiedSignUpOrchestrator.java · 24-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L24-L71) |
| Descifrado | Descifra con RSA los campos que traen valor | [DecipherSignUpBodyFactory.java · 14-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/DecipherSignUpBodyFactory.java#L14-L53), [RSADecryptionLibrary.java · 15-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L15-L20) |
| Contraseña y alias | Generan la contraseña inicial y el alias | [PassContextService.java · 27-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/PassContextService.java#L27-L39), [AliasContextService.java · 15-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/AliasContextService.java#L15-L23) |
| Servicio de dominio | Llama a SDS y a Cognito | [SignUpService.java · 21-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L21-L41) |
| Clientes externos | Llamadas a SDS y a Cognito | [SDSSignUpApi.java · 9-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/SDSSignUpApi.java#L9-L13), [CognitoSignUpApi.java · 8-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/CognitoSignUpApi.java#L8-L12) |
| Perfil | Asigna el alcance según el rol | [ProfileBodyFactory.java · 43-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/ProfileBodyFactory.java#L43-L80) |
| Repositorios | Buscan al creador y guardan el perfil. Ver [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios) | [QueryProfileDynamoRepository.java · 88-103](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L88-L103), [UserProfileDynamoRepository.java · 32-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L32-L71) |
| Cola | Envía el mensaje de notificación | [NotificationProducerPort.java · 18-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/queue/NotificationProducerPort.java#L18-L22) |
| Respuesta | `code`, `message` e `initialPass` | [SignUpResponseDto.java · 8-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/SignUpResponseDto.java#L8-L11) |
