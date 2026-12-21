---
title: Registrar persona jurídica
summary: Crea en Cognito el usuario de una persona jurídica, sin OTP, sin mensaje a la cola y sin evento de registro exitoso.
---
# Registrar persona jurídica

Crea en Cognito el usuario de una persona jurídica. Solo la contraseña llega cifrada; el documento, el correo y el celular llegan en claro. Valida los datos y la contraseña, crea el usuario, lo asigna al grupo `administrator` y le crea su fila en la tabla de acceso. A diferencia de [Registrar usuario](../registro/registrar.md), no revisa OTP, no deja mensaje en la cola ni publica el evento de registro exitoso. Responde con el `sub` de Cognito.

`POST /v1/security-layer/signupv2/legal`

## Entrada

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `documentType` | Texto | Sí | Tipo de documento, por ejemplo `NIT` |
| `documentNumber` | Texto | Sí | Número de documento, solo dígitos, de 6 a 20 |
| `firstName` | Texto | Sí | Nombre o razón social, solo letras y espacios, hasta 40 |
| `lastName` | Texto | Sí | Apellido, solo letras y espacios, hasta 40 |
| `email` | Texto | Sí | Correo, en claro |
| `phoneNumber` | Texto | Sí | Celular de 10 dígitos sin indicativo, en claro |
| `password` | Texto | Sí | Contraseña cifrada con RSA |
| `ipAddress` | Texto | Sí | Dirección IP de quien registra |
| `userAgent` | Texto | Sí | Navegador o cliente. Con `CM` no se revisa la contraseña contra el diccionario |
| `information` | Texto | No | No se usa en esta ruta |

`SingUpRequestDto` no tiene validaciones; las reglas son las del modelo del registro. [SingUpRequestDto.java · 7-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/dto/SingUpRequestDto.java#L7-L20), [LegalSignUpFactory.java · 11-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/LegalSignUpFactory.java#L11-L23), [SignupModel.java · 75-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/SignupModel.java#L75-L123)

**Entrada · lo que recibe**

```json
{
  "documentType": "NIT",
  "documentNumber": "900000001",
  "firstName": "Comercio",
  "lastName": "Prueba",
  "email": "comercio.prueba@example.test",
  "phoneNumber": "3000000000",
  "password": "<contraseña cifrada con RSA>",
  "ipAddress": "10.0.0.1",
  "userAgent": "Mozilla/5.0"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | El usuario se creó. El cuerpo es el `sub` que asignó Cognito |
| 400 | — | Falta el body. Responde Micronaut |
| 400 | `"01"` | `password` no se descifra con RSA |
| 400 | `"03"` | Falta un campo obligatorio |
| 400 | `"02"` | Documento o celular con algo distinto de dígitos, o nombre o apellido con algo distinto de letras y espacios |
| 400 | `"04"` | Documento, celular, nombre o apellido con una longitud no válida |
| 412 | `"01"` | Ya hay un usuario con ese correo. `message`: `EMAIL ALREADY EXISTS` |
| 412 | `"02"` | La contraseña está en el diccionario o Cognito la rechaza. `message`: `INVALID PASSWORD` |
| 412 | `"11"` | La contraseña contiene datos personales. `message`: `Contain Personal Info` |
| 412 | `"04"` | Ya hay un usuario con ese documento. `message`: `USER ALREADY EXISTS` |
| 500 | — | Otro error de Cognito o de DynamoDB. Texto plano |

[SignUpLegalPersonHandler.java · 30-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignUpLegalPersonHandler.java#L30-L45), [SignupService.java · 93-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupService.java#L93-L114)

### Ejemplos

**Salida · lo que responde** cuando el usuario se crea, el `sub` de Cognito:

```text
00000000-0000-0000-0000-000000000002
```

**Salida · lo que responde** cuando el documento ya está registrado:

```json
{
  "statusCode": "04",
  "message": "USER ALREADY EXISTS"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Registro de una persona jurídica
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  participant P as Tabla de contraseñas prohibidas
  participant L as Tabla de acceso
  C->>S: POST /signupv2/legal con el body
  S->>S: Descifra la contraseña con RSA y valida los datos
  S->>G: listUsers filtrando por correo
  G-->>S: Lista de usuarios
  S->>P: Busca la contraseña en el diccionario
  S->>G: signUp con usuario, contraseña y atributos
  G-->>S: sub del usuario
  S->>G: adminAddUserToGroup con el grupo administrator
  S->>L: Crea la fila del usuario
  S-->>C: HTTP 200 con el sub
```

**Paso a paso del diagrama**

1. El controlador recibe el body y llama al handler. [SignUpv2Controller.java · 53-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignUpv2Controller.java#L53-L56)
2. El handler descifra `password` con RSA y arma el modelo con el grupo `administrator` y `bulkLoad` en `false`. [SignUpLegalPersonHandler.java · 31-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignUpLegalPersonHandler.java#L31-L37)
3. Busca en Cognito un usuario con ese correo. [SignupService.java · 133-134](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupService.java#L133-L134)
4. Si la lista trae alguno, responde 412 `"01"`. [SignupService.java · 134-156](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupService.java#L134-L156)
5. Si `userAgent` no es `CM`, revisa la contraseña contra el diccionario y los datos personales. [SignupService.java · 100-103](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupService.java#L100-L103)
6. Crea el usuario en Cognito con `signUp`. [SignUpLegalPersonHandler.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignUpLegalPersonHandler.java#L39), [SignupRepositoryCognito.java · 53-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/SignupRepositoryCognito.java#L53-L89)
7. Cognito devuelve el `sub`. [SignupRepositoryCognito.java · 53-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/SignupRepositoryCognito.java#L53-L54)
8. Agrega el usuario al grupo `administrator`; si falla, solo queda en el log. [SignUpLegalPersonHandler.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignUpLegalPersonHandler.java#L41)
9. Crea la fila del usuario en `dale-portal_logins`, igual que [Registrar usuario](../registro/registrar.md#fila-creada-en-la-tabla-de-acceso). [SignUpLegalPersonHandler.java · 42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignUpLegalPersonHandler.java#L42)
10. Responde 200 con el `sub`. [SignUpLegalPersonHandler.java · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignUpLegalPersonHandler.java#L44)

El handler escribe en el log, con nivel info, el modelo completo en JSON, contraseña descifrada incluida. [SignUpLegalPersonHandler.java · 37-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignUpLegalPersonHandler.java#L37-L38)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al registrar una persona jurídica
  A["Llega la petición"] --> B{"¿password se descifra?"}
  B -->|No| R01["HTTP 400, 01"]
  B -->|Sí| C{"¿Datos válidos?"}
  C -->|"Falta un campo"| R03["HTTP 400, 03"]
  C -->|"Caracteres no válidos"| R02["HTTP 400, 02"]
  C -->|"Longitud no válida"| R04["HTTP 400, 04"]
  C -->|Sí| D{"¿El correo ya está en Cognito?"}
  D -->|Sí| R412A["HTTP 412, 01"]
  D -->|No| E{"¿La contraseña pasa diccionario y datos personales?"}
  E -->|No| R412B["HTTP 412, 02 u 11"]
  E -->|Sí| F{"¿Cómo responde signUp?"}
  F -->|"Contraseña no válida"| R412C["HTTP 412, 02"]
  F -->|"Usuario existe"| R412D["HTTP 412, 04"]
  F -->|"Otro error"| R500["HTTP 500, texto plano"]
  F -->|Crea el usuario| R200["HTTP 200 con el sub"]
```

### Llamada a Cognito

Las mismas tres operaciones de [Registrar usuario](../registro/registrar.md#llamada-a-cognito): `listUsers` por correo, `signUp` con el usuario tipo + número y sus atributos, y `adminAddUserToGroup`. El celular va a Cognito con `+57` delante. [SignupRepositoryCognito.java · 53-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/SignupRepositoryCognito.java#L53-L89), [UserToGroupRepositoryCognito.java · 40-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/UserToGroupRepositoryCognito.java#L40-L47)

### Publicación de evento de analítica

Solo se publican los eventos de fallo de `SignupService`: correo existente, contraseña en el diccionario o con datos personales, y rechazo de Cognito. El evento de registro exitoso no se publica en esta ruta. [SignupService.java · 133-214](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupService.java#L133-L214), [SignUpLegalPersonHandler.java · 30-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignUpLegalPersonHandler.java#L30-L45)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `SignUpv2Controller.saveLegal` | Recibe `POST /signupv2/legal` | [SignUpv2Controller.java · 53-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignUpv2Controller.java#L53-L57) |
| `SingUpRequestDto` | Body de la petición | [SingUpRequestDto.java · 7-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/dto/SingUpRequestDto.java#L7-L20) |
| `SignUpLegalPersonHandler` | Orquesta el registro de la persona jurídica | [SignUpLegalPersonHandler.java · 30-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignUpLegalPersonHandler.java#L30-L45) |
| `LegalSignUpFactory` | Arma el modelo del registro | [LegalSignUpFactory.java · 11-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/LegalSignUpFactory.java#L11-L23) |
| `SignupService` | Revisa el correo y la contraseña y llama a `signUp` | [SignupService.java · 93-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupService.java#L93-L114) |
| `SignupStoreService` | Crea la fila en la tabla de acceso | [SignupStoreService.java · 52-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupStoreService.java#L52-L68) |
