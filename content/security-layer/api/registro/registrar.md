---
title: Registrar usuario
summary: Crea un usuario en Cognito con su documento, nombre, correo y celular, después de validar el OTP y la contraseña.
---
# Registrar usuario

Crea un usuario nuevo del portal en Cognito. Recibe el correo, el celular y la contraseña cifrados con RSA, y el documento y el nombre en claro. Valida el OTP de registro, los datos y la contraseña; crea el usuario, lo asigna al grupo `administrator` y le crea su fila en la tabla de acceso. Al final deja un mensaje en la cola de correo del administrador y responde con el `sub` que asignó Cognito.

`POST /v1/security-layer/signup`

## Entrada

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `email` | Texto | Sí | Correo del usuario, cifrado con RSA |
| `numberPhone` | Texto | Sí | Celular de 10 dígitos sin indicativo, cifrado con RSA |
| `password` | Texto | Sí | Contraseña cifrada con RSA, o el texto `CM` en la carga masiva |
| `typeDocument` | Texto | Sí | Tipo de documento, por ejemplo `CC` |
| `numberDocument` | Texto | Sí | Número de documento, solo dígitos, de 6 a 20 |
| `firstName` | Texto | Sí | Nombre, solo letras y espacios, hasta 40 |
| `lastName` | Texto | Sí | Apellido, solo letras y espacios, hasta 40 |
| `ipAddress` | Texto | Sí | Dirección IP de quien se registra |
| `userAgent` | Texto | Sí | Navegador o cliente de quien se registra. Con `CM` no se revisa la contraseña contra el diccionario |
| `otp` | Texto | Según el caso | Código OTP de registro. No se revisa en la carga masiva ni con `otpType` `register-aval` |
| `otpType` | Texto | Según el caso | Tipo de OTP. Debe ser `register` para que el OTP pase |
| `bulkLoad` | Booleano | No | Se ignora: el handler lo calcula con `password` |

`SignupData` no tiene validaciones y el body no lleva `@Valid`. Las reglas de la tabla las aplica el modelo del registro, con 400 y los estados `"02"`, `"03"` o `"04"`. [SignupData.java · 23-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/SignupData.java#L23-L36), [SignupModel.java · 75-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/SignupModel.java#L75-L123)

**Entrada · lo que recibe**

```json
{
  "email": "<ana.prueba@example.test cifrado con RSA>",
  "numberPhone": "<3000000000 cifrado con RSA>",
  "password": "<contraseña cifrada con RSA>",
  "typeDocument": "CC",
  "numberDocument": "1000000001",
  "firstName": "Ana",
  "lastName": "Prueba",
  "ipAddress": "10.0.0.1",
  "userAgent": "Mozilla/5.0",
  "otp": "123456",
  "otpType": "register"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | El usuario se creó. El cuerpo es el `sub` que asignó Cognito |
| 400 | — | Falta el body. Responde Micronaut |
| 400 | `"01"` | `email`, `numberPhone` o `password` no se descifran con RSA |
| 400 | `"12"` | No hay un OTP de registro guardado para ese documento, celular y código. `message`: `wrong otp` |
| 400 | `"03"` | Falta un campo obligatorio. `message`: por ejemplo `The email must be entered` |
| 400 | `"02"` | El documento o el celular tienen algo distinto de dígitos, o el nombre o el apellido algo distinto de letras y espacios |
| 400 | `"04"` | El documento no tiene de 6 a 20 dígitos, el celular no tiene 10, o el nombre o el apellido pasan de 40 |
| 412 | `"01"` | Ya hay un usuario de Cognito con ese correo. `message`: `EMAIL ALREADY EXISTS` |
| 412 | `"02"` | La contraseña está en el diccionario o Cognito la rechaza. `message`: `INVALID PASSWORD` |
| 412 | `"11"` | La contraseña contiene datos personales. `message`: `Contain Personal Info` |
| 412 | `"04"` | Ya hay un usuario de Cognito con ese tipo y número de documento. `message`: `USER ALREADY EXISTS` |
| 500 | — | Otro error de Cognito, de DynamoDB o de la cola. Texto plano |

[SignupHandler.java · 86-127](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L86-L127), [SignupService.java · 93-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupService.java#L93-L114)

### Ejemplos

**Salida · lo que responde** cuando el usuario se crea, el `sub` de Cognito:

```text
00000000-0000-0000-0000-000000000001
```

**Salida · lo que responde** cuando el correo ya existe:

```json
{
  "statusCode": "01",
  "message": "EMAIL ALREADY EXISTS"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Registro de un usuario
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant O as Tabla de registro de OTP
  participant G as Cognito
  participant P as Tabla de contraseñas prohibidas
  participant L as Tabla de acceso
  participant Q as Cola de correo del administrador
  participant A as Analítica
  C->>S: POST /signup con el body
  S->>S: Descifra correo, celular y contraseña con RSA
  S->>O: Busca el OTP de registro
  O-->>S: Fila del OTP, o vacío
  S->>S: Valida los datos del usuario
  S->>G: listUsers filtrando por correo
  G-->>S: Lista de usuarios
  S->>P: Busca la contraseña en el diccionario
  S->>G: signUp con usuario, contraseña y atributos
  G-->>S: sub del usuario
  S->>G: adminAddUserToGroup con el grupo administrator
  S->>L: Crea la fila del usuario
  S->>Q: Envía usuario, correo y celular
  S->>A: Publica el evento de registro
  S-->>C: HTTP 200 con el sub
```

**Paso a paso del diagrama**

1. El controlador recibe el body y llama al handler. [SignupController.java · 78-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignupController.java#L78-L99)
2. El handler descifra `email` y `numberPhone` con RSA. Si `password` es `CM`, la arma como tipo de documento en minúsculas + número + `.CM` y marca la carga masiva; si no, la descifra. [SignupHandler.java · 86-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L86-L89), [SignupHandler.java · 149-161](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L149-L161)
3. Si no es carga masiva ni `otpType` es `register-aval`, calcula el hash SHA-256 de tipo de documento + número + celular + OTP con `otp.hash` y lo busca con `otpType`. Ver [Validación del OTP](#validación-del-otp). [SignupHandler.java · 101-103](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L101-L103), [SignupHandler.java · 192-204](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L192-L204), [CipherMd5Util.java · 17-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/utils/CipherMd5Util.java#L17-L32)
4. La tabla devuelve la fila del OTP; si no hay o su tipo no es `register`, responde 400 `"12"`. [OtpValidationTempDynamodbRepository.java · 37-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/OtpValidationTempDynamodbRepository.java#L37-L71), [OtpTempFactory.java · 26-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/OtpTempFactory.java#L26-L33)
5. Arma el modelo del registro con el grupo `administrator`, que valida campos, dígitos y longitudes. [SignupHandler.java · 104-105](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L104-L105), [SignupModel.java · 75-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/SignupModel.java#L75-L123)
6. Busca en Cognito un usuario con ese correo. [SignupService.java · 133-134](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupService.java#L133-L134), [SignupDaoCognito.java · 41-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/SignupDaoCognito.java#L41-L44)
7. Si la lista trae alguno, publica el evento de fallo y responde 412 `"01"`. [SignupService.java · 134-156](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupService.java#L134-L156)
8. Si `userAgent` no es `CM`, revisa la contraseña contra el diccionario y los datos personales. [SignupService.java · 100-103](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupService.java#L100-L103)
9. Crea el usuario en Cognito con `signUp`. Ver [Llamada a Cognito](#llamada-a-cognito). [SignupService.java · 106-113](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupService.java#L106-L113)
10. Cognito devuelve el `sub` del usuario nuevo. [SignupRepositoryCognito.java · 53-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/SignupRepositoryCognito.java#L53-L54)
11. Agrega el usuario al grupo `administrator`. Si falla, solo lo deja en el log. [AssignUserToGroupService.java · 34-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/AssignUserToGroupService.java#L34-L43)
12. Crea la fila del usuario en la tabla de acceso. Ver [Fila creada en la tabla de acceso](#fila-creada-en-la-tabla-de-acceso). [SignupStoreService.java · 52-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupStoreService.java#L52-L68)
13. Envía a la cola de correo del administrador el usuario, el correo y el celular. Ver [Mensaje a la cola de correo del administrador](#mensaje-a-la-cola-de-correo-del-administrador). [SignupHandler.java · 122-125](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L122-L125)
14. Publica el evento de registro exitoso. [SignupHandler.java · 163-180](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L163-L180)
15. Responde 200 con el `sub`. [SignupController.java · 96-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignupController.java#L96-L99)

El handler arma el mensaje para el servicio SDS de registro, pero la llamada está comentada. [SignupHandler.java · 108-111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L108-L111)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al registrar un usuario
  A["Llega la petición"] --> B{"¿Se descifran los campos?"}
  B -->|No| R01["HTTP 400, 01"]
  B -->|Sí| C{"¿password es CM u otpType register-aval?"}
  C -->|No| D{"¿El OTP está guardado como register?"}
  D -->|No| R12["HTTP 400, 12"]
  D -->|Sí| E
  C -->|Sí| E{"¿Los datos cumplen las reglas?"}
  E -->|"Falta un campo"| R03["HTTP 400, 03"]
  E -->|"Caracteres no válidos"| R02["HTTP 400, 02"]
  E -->|"Longitud no válida"| R04["HTTP 400, 04"]
  E -->|Sí| F{"¿El correo ya está en Cognito?"}
  F -->|Sí| R412A["HTTP 412, 01"]
  F -->|No| G{"¿La contraseña pasa diccionario y datos personales?"}
  G -->|No| R412B["HTTP 412, 02 u 11"]
  G -->|Sí| H{"¿Cómo responde signUp?"}
  H -->|"Contraseña no válida"| R412C["HTTP 412, 02"]
  H -->|"Usuario existe"| R412D["HTTP 412, 04"]
  H -->|"Otro error"| R500["HTTP 500, texto plano"]
  H -->|Crea el usuario| I["Grupo, fila de acceso, cola y analítica"]
  I --> R200["HTTP 200 con el sub"]
```

Si un paso falla después de `signUp`, el usuario ya existe en Cognito y no se borra. Un fallo al agregarlo al grupo no detiene el registro. [AssignUserToGroupService.java · 34-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/AssignUserToGroupService.java#L34-L43)

### Validación del OTP

Ficha en el diccionario de datos: [Tabla de registro de OTP](../../arquitectura/datos.md#tabla-de-registro-de-otp).

La tabla `dale-portal_otp_validation` tiene como clave el hash del OTP y el tipo de OTP. El servicio calcula el hash con `CipherMd5Util`, que usa SHA-256 a pesar de su nombre, y la propiedad `otp.hash`. Después busca la fila con ese hash y el `otpType` del body. Si no hay fila, o el tipo de la fila no es `register`, responde 400 `"12"`. No revisa la expiración de la fila. [SignupHandler.java · 192-204](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L192-L204), [OtpValidationTempDynamodbRepository.java · 37-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/OtpValidationTempDynamodbRepository.java#L37-L71), [OtpTempFactory.java · 26-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/OtpTempFactory.java#L26-L33), [CipherMd5Util.java · 17-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/utils/CipherMd5Util.java#L17-L32)

### Llamada a Cognito

Usa el SDK de AWS (`CognitoIdentityProviderClient`), no una URL. [CognitoConfiguration.java · 20-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/cognito/CognitoConfiguration.java#L20-L26)

| Operación | Parámetros | Qué lee | Si Cognito la rechaza |
|---|---|---|---|
| `listUsers` | `userPoolId` y `filter` `email = "<correo>"` | Si la lista trae algún usuario | 500 |
| `signUp` | `clientId`, `username` (tipo + número), `password`, `secretHash` y atributos | `userSub` | `InvalidPasswordException` → 412 `"02"`; `UsernameExistsException` → 412 `"04"`; otro → 500 |
| `adminAddUserToGroup` | `userPoolId`, `username` y `groupName` `administrator` | Nada | Solo queda en el log |

Los atributos de `signUp` son `email`, `custom:last_name`, `custom:first_name`, `custom:type_document`, `nickname` con el número de documento y `phone_number` con `+57` delante del celular. [SignupDaoCognito.java · 62-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/SignupDaoCognito.java#L62-L66), [SignupRepositoryCognito.java · 53-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/SignupRepositoryCognito.java#L53-L89), [UserToGroupRepositoryCognito.java · 40-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/UserToGroupRepositoryCognito.java#L40-L47)

### Fila creada en la tabla de acceso

Ficha en el diccionario de datos: [Tabla de acceso](../../arquitectura/datos.md#tabla-de-acceso).

Crea una fila nueva en `dale-portal_logins` con: [SignupStoreService.java · 52-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupStoreService.java#L52-L68)

| Campo | Valor |
|---|---|
| `id` | Un UUID nuevo |
| `username` | El usuario en minúsculas, en SHA-256 |
| `loginDate`, `pwUpdateDate` | La hora actual |
| `expirationDate` | `0` |
| `inactive`, `lock`, `pwExpired` | `N` |
| `encryptedUser` | El usuario en minúsculas, cifrado con RSA |
| `regStage` | Vacío |

### Mensaje a la cola de correo del administrador

La cola es el valor de `aws.sqs.adminemail-commerce-queue`. Si la propiedad no está, el código usa `dale-portal-sqs-security-layer-adminemail-2-commerce`. [AdminEmailPort.java · 18-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/AdminEmailPort.java#L18-L24)

**Estructura · lo que envía**

```json
{
  "username": "cc1000000001",
  "adminEmail": "ana.prueba@example.test",
  "adminPhoneNumber": "3000000000"
}
```

| Campo | Origen |
|---|---|
| `username` | Tipo + número de documento, en minúsculas |
| `adminEmail` | Correo descifrado |
| `adminPhoneNumber` | Celular descifrado, sin `+57` |

[SignupHandler.java · 122-125](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L122-L125), [AdminEmailModel.java · 15-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/AdminEmailModel.java#L15-L20)

### Publicación de evento de analítica

Usa la librería interna `dale-portal-lib-analytics-queuer`, como [Iniciar sesión](../login/login.md#publicación-de-evento-de-analítica). El evento es `SIGNUP` (código `300001`), con `result` en `true` al terminar y en `false` si el correo existe o la contraseña no pasa. Los `details` llevan nombre, apellido, celular y correo. [SignupHandler.java · 163-180](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L163-L180), [SignupAnalyticEventFactory.java · 20-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/SignupAnalyticEventFactory.java#L20-L38), [application.yml · 61-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L61-L63)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `SignupController.save` | Recibe `POST /signup` y devuelve el `sub` | [SignupController.java · 64-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignupController.java#L64-L100) |
| `SignupData` | Body de la petición | [SignupData.java · 23-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/SignupData.java#L23-L36) |
| `SignupHandler` | Orquesta el registro | [SignupHandler.java · 86-204](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L86-L204) |
| `SignupModel` | Valida los datos y arma el usuario (tipo + número) | [SignupModel.java · 75-140](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/SignupModel.java#L75-L140) |
| `OtpTempFactory` y `OtpValidationTempDynamodbRepository` | Validan el OTP de registro | [OtpTempFactory.java · 26-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/OtpTempFactory.java#L26-L33), [OtpValidationTempDynamodbRepository.java · 37-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/OtpValidationTempDynamodbRepository.java#L37-L71) |
| `SignupService` | Revisa el correo y la contraseña y llama a `signUp` | [SignupService.java · 93-214](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupService.java#L93-L214) |
| `SignupRepositoryCognito` | Llama a `signUp` | [SignupRepositoryCognito.java · 53-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/SignupRepositoryCognito.java#L53-L89) |
| `UserToGroupRepositoryCognito` | Agrega el usuario al grupo | [UserToGroupRepositoryCognito.java · 40-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/UserToGroupRepositoryCognito.java#L40-L47) |
| `SignupStoreService` | Crea la fila en la tabla de acceso | [SignupStoreService.java · 52-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupStoreService.java#L52-L68) |
| `AdminEmailPort` | Productor de la cola de correo del administrador | [AdminEmailPort.java · 18-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/AdminEmailPort.java#L18-L24) |
| Manejadores | 400 para OTP y datos; 412 para correo, usuario y contraseña | [OtpValidateExceptionHandler.java · 26-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/OtpValidateExceptionHandler.java#L26-L34), [EmailExistsExceptionHandler.java · 30-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/signup/EmailExistsExceptionHandler.java#L30-L33), [InvalidSignupExceptionHandler.java · 30-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/signup/InvalidSignupExceptionHandler.java#L30-L33), [ValueLengthExceptionHandler.java · 30-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/signup/ValueLengthExceptionHandler.java#L30-L33) |
