---
title: Registrar usuario v2
summary: Registra un usuario con el documento, el correo y el celular juntos en un solo campo cifrado. Después sigue el mismo recorrido del registro.
---
# Registrar usuario v2

Registra un usuario nuevo del portal, igual que [Registrar usuario](../registro/registrar.md), pero recibe el número de documento, el correo y el celular juntos en un solo campo cifrado, `information`. El handler descifra ese campo, lo separa por `#` y arma los mismos datos del registro. Desde ahí valida el OTP, los datos y la contraseña, crea el usuario en Cognito y responde con su `sub`.

`POST /v1/security-layer/signupv2`

## Entrada

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `information` | Texto | Sí | `númeroDocumento#correo#celular`, cifrado con RSA |
| `typeDocument` | Texto | Sí | Tipo de documento, por ejemplo `CC` |
| `firstName` | Texto | Sí | Nombre, solo letras y espacios, hasta 40 |
| `lastName` | Texto | Sí | Apellido, solo letras y espacios, hasta 40 |
| `password` | Texto | Sí | Contraseña cifrada con RSA, o el texto `CM` en la carga masiva |
| `ipAddress` | Texto | Sí | Dirección IP de quien se registra |
| `userAgent` | Texto | Sí | Navegador o cliente. Con `CM` no se revisa la contraseña contra el diccionario |
| `otp` | Texto | Según el caso | Código OTP de registro. No se revisa en la carga masiva ni con `otpType` `register-aval` |
| `otpType` | Texto | Según el caso | Tipo de OTP. Debe ser `register` para que el OTP pase |
| `bulkLoad` | Booleano | No | Se ignora: el handler lo calcula con `password` |

`SignupV2Data` no tiene validaciones y el body no lleva `@Valid`. Las reglas de longitud y caracteres son las del modelo del registro. [SignupV2Data.java · 23-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/SignupV2Data.java#L23-L34), [SignupModel.java · 75-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/SignupModel.java#L75-L123)

**Entrada · lo que recibe**

```json
{
  "information": "<1000000001#ana.prueba@example.test#3000000000 cifrado con RSA>",
  "typeDocument": "CC",
  "firstName": "Ana",
  "lastName": "Prueba",
  "password": "<contraseña cifrada con RSA>",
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
| 400 | `"01"` | `information` o `password` no se descifran con RSA |
| 400 | `"12"` | No hay un OTP de registro guardado. `message`: `wrong otp` |
| 400 | `"03"` | Falta un campo obligatorio |
| 400 | `"02"` | Documento o celular con algo distinto de dígitos, o nombre o apellido con algo distinto de letras y espacios |
| 400 | `"04"` | Documento, celular, nombre o apellido con una longitud no válida |
| 412 | `"01"` | Ya hay un usuario con ese correo. `message`: `EMAIL ALREADY EXISTS` |
| 412 | `"02"` | La contraseña está en el diccionario o Cognito la rechaza. `message`: `INVALID PASSWORD` |
| 412 | `"11"` | La contraseña contiene datos personales. `message`: `Contain Personal Info` |
| 412 | `"04"` | Ya hay un usuario con ese documento. `message`: `USER ALREADY EXISTS` |
| 500 | — | `information` descifrado no tiene tres partes separadas por `#`, u otro error de Cognito, DynamoDB o la cola. Texto plano |

[SignupHandler.java · 92-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L92-L95), [SignupHandler.java · 130-147](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L130-L147)

### Ejemplos

**Salida · lo que responde** cuando el usuario se crea, el `sub` de Cognito:

```text
00000000-0000-0000-0000-000000000001
```

**Salida · lo que responde** cuando el OTP no es válido:

```json
{
  "statusCode": "12",
  "message": "wrong otp"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Registro de un usuario con la versión 2
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant O as Tabla de registro de OTP
  participant G as Cognito
  participant L as Tabla de acceso
  participant Q as Cola de correo del administrador
  participant A as Analítica
  C->>S: POST /signupv2 con el body
  S->>S: Descifra information y lo separa por #
  S->>S: Descifra la contraseña o arma la de carga masiva
  S->>O: Busca el OTP de registro
  O-->>S: Fila del OTP, o vacío
  S->>G: Revisa el correo y crea el usuario con signUp
  G-->>S: sub del usuario
  S->>G: adminAddUserToGroup con el grupo administrator
  S->>L: Crea la fila del usuario
  S->>Q: Envía usuario, correo y celular
  S->>A: Publica el evento de registro
  S-->>C: HTTP 200 con el sub
```

**Paso a paso del diagrama**

1. El controlador recibe el body y llama a la versión de `SignupHandler.execute` para `SignupV2Data`. [SignUpv2Controller.java · 49-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignUpv2Controller.java#L49-L51)
2. El handler descifra `information` con RSA y lo separa por `#`: documento, correo y celular, en ese orden. [SignupHandler.java · 130-147](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L130-L147)
3. Si `password` es `CM`, arma la contraseña de carga masiva; si no, la descifra. [SignupHandler.java · 149-161](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L149-L161)
4. Si no es carga masiva ni `register-aval`, busca el OTP en `dale-portal_otp_validation`. Ver [Registrar usuario](../registro/registrar.md#validación-del-otp). [SignupHandler.java · 101-103](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L101-L103)
5. La tabla devuelve la fila del OTP; si no es de tipo `register`, responde 400 `"12"`. [OtpTempFactory.java · 26-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/OtpTempFactory.java#L26-L33)
6. Valida los datos, revisa el correo y la contraseña, y crea el usuario en Cognito. [SignupHandler.java · 104-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L104-L114)
7. Cognito devuelve el `sub`. [SignupRepositoryCognito.java · 53-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/SignupRepositoryCognito.java#L53-L54)
8. Agrega el usuario al grupo `administrator`. [SignupHandler.java · 118](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L118)
9. Crea la fila del usuario en `dale-portal_logins`. [SignupHandler.java · 120](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L120)
10. Envía el mensaje a la cola de correo del administrador. [SignupHandler.java · 122-125](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L122-L125)
11. Publica el evento de registro. [SignupHandler.java · 126](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L126)
12. Responde 200 con el `sub`. [SignUpv2Controller.java · 49-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignUpv2Controller.java#L49-L51)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al registrar con la versión 2
  A["Llega la petición"] --> B{"¿information se descifra?"}
  B -->|No| R01["HTTP 400, 01"]
  B -->|Sí| C{"¿Tiene tres partes separadas por #?"}
  C -->|No| R500["HTTP 500, texto plano"]
  C -->|Sí| D{"¿password es CM o se descifra?"}
  D -->|No| R01B["HTTP 400, 01"]
  D -->|Sí| E{"¿OTP válido, carga masiva o register-aval?"}
  E -->|No| R12["HTTP 400, 12"]
  E -->|Sí| F{"¿Datos válidos?"}
  F -->|No| R400["HTTP 400, 02, 03 o 04"]
  F -->|Sí| G{"¿Correo libre y contraseña aceptada?"}
  G -->|No| R412["HTTP 412, 01, 02, 04 u 11"]
  G -->|Sí| R200["HTTP 200 con el sub"]
```

Desde el paso 4, cada decisión es la misma de [Registrar usuario](../registro/registrar.md#flujo).

### Llamada a Cognito

Las mismas tres operaciones: `listUsers` por correo, `signUp` y `adminAddUserToGroup`. Sus parámetros están en [Registrar usuario](../registro/registrar.md#llamada-a-cognito). [SignupRepositoryCognito.java · 53-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/SignupRepositoryCognito.java#L53-L89)

### Mensaje a la cola de correo del administrador

El mismo mensaje, con `username`, `adminEmail` y `adminPhoneNumber`, a la cola de `aws.sqs.adminemail-commerce-queue`, que por defecto es `dale-portal-sqs-security-layer-adminemail-2-commerce`. [AdminEmailPort.java · 18-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/AdminEmailPort.java#L18-L24)

**Estructura · lo que envía**

```json
{
  "username": "cc1000000001",
  "adminEmail": "ana.prueba@example.test",
  "adminPhoneNumber": "3000000000"
}
```

### Publicación de evento de analítica

El mismo evento `SIGNUP` (código `300001`). Ver [Registrar usuario](../registro/registrar.md#publicación-de-evento-de-analítica). [SignupHandler.java · 163-180](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L163-L180)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `SignUpv2Controller.save` | Recibe `POST /signupv2` | [SignUpv2Controller.java · 33-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignUpv2Controller.java#L33-L51) |
| `SignupV2Data` | Body de la petición | [SignupV2Data.java · 23-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/SignupV2Data.java#L23-L34) |
| `SignupHandler` | Descifra `information` y sigue el registro | [SignupHandler.java · 92-147](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L92-L147) |
| Demás elementos | Modelo, servicios, repositorios, tablas y cola compartidos. Ver [Registrar usuario](../registro/registrar.md#elementos) | [SignupHandler.java · 97-127](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L97-L127) |
