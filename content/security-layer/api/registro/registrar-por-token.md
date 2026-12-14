---
title: Registrar usuario por token
summary: Segunda ruta de registro. Ejecuta el mismo handler que Registrar usuario y responde igual.
---
# Registrar usuario por token

Es una segunda ruta para registrar un usuario. El método `saveCM` del controlador recibe lo mismo que `POST /signup` y llama al mismo `SignupHandler.execute`, así que valida, crea y responde igual. Lo único que cambia es la ruta. [SignupController.java · 102-137](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignupController.java#L102-L137)

El nombre del método sugiere la carga masiva, pero el código no lo distingue por la ruta. La carga masiva se marca cuando `password` es `CM`, en las dos rutas. [SignupHandler.java · 149-161](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L149-L161)

`POST /v1/security-layer/token/signup`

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
| `ipAddress` | Texto | Sí | Dirección IP de quien registra |
| `userAgent` | Texto | Sí | Navegador o cliente. Con `CM` no se revisa la contraseña contra el diccionario |
| `otp` | Texto | Según el caso | Código OTP de registro. No se revisa en la carga masiva ni con `otpType` `register-aval` |
| `otpType` | Texto | Según el caso | Tipo de OTP. Debe ser `register` para que el OTP pase |
| `bulkLoad` | Booleano | No | Se ignora: el handler lo calcula con `password` |

Es el mismo `SignupData` de Registrar usuario, sin `@Valid`. Las reglas las aplica el modelo del registro. [SignupController.java · 115](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignupController.java#L115), [SignupModel.java · 75-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/SignupModel.java#L75-L123)

**Entrada · lo que recibe** en una carga masiva:

```json
{
  "email": "<ana.prueba@example.test cifrado con RSA>",
  "numberPhone": "<3000000000 cifrado con RSA>",
  "password": "CM",
  "typeDocument": "CC",
  "numberDocument": "1000000001",
  "firstName": "Ana",
  "lastName": "Prueba",
  "ipAddress": "1.1.1.1",
  "userAgent": "CM"
}
```

Con `password` en `CM`, la contraseña del usuario queda como `cc1000000001.CM`, no se revisa el OTP y, con `userAgent` en `CM`, tampoco el diccionario. [SignupHandler.java · 149-156](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L149-L156), [SignupService.java · 100-103](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupService.java#L100-L103)

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | El usuario se creó. El cuerpo es el `sub` que asignó Cognito |
| 400 | — | Falta el body. Responde Micronaut |
| 400 | `"01"` | `email`, `numberPhone` o `password` no se descifran con RSA |
| 400 | `"12"` | No hay un OTP de registro guardado. `message`: `wrong otp` |
| 400 | `"03"` | Falta un campo obligatorio |
| 400 | `"02"` | Documento o celular con algo distinto de dígitos, o nombre o apellido con algo distinto de letras y espacios |
| 400 | `"04"` | Documento, celular, nombre o apellido con una longitud no válida |
| 412 | `"01"` | Ya hay un usuario con ese correo. `message`: `EMAIL ALREADY EXISTS` |
| 412 | `"02"` | La contraseña está en el diccionario o Cognito la rechaza. `message`: `INVALID PASSWORD` |
| 412 | `"11"` | La contraseña contiene datos personales. `message`: `Contain Personal Info` |
| 412 | `"04"` | Ya hay un usuario con ese documento. `message`: `USER ALREADY EXISTS` |
| 500 | — | Otro error de Cognito, de DynamoDB o de la cola. Texto plano |

Cada caso está explicado en [Registrar usuario](registrar.md#respuestas).

### Ejemplos

**Salida · lo que responde** cuando el usuario se crea, el `sub` de Cognito:

```text
00000000-0000-0000-0000-000000000001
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

El recorrido completo, con cada paso, está en [Registrar usuario](registrar.md#secuencia). Aquí va resumido.

```mermaid
sequenceDiagram
  accTitle: Registro de un usuario por la ruta token/signup
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant D as DynamoDB
  participant G as Cognito
  participant Q as Cola de correo del administrador
  participant A as Analítica
  C->>S: POST /token/signup con el body
  S->>S: Descifra los campos y revisa si es carga masiva
  S->>D: Valida el OTP, si aplica
  S->>G: Revisa el correo y crea el usuario
  G-->>S: sub del usuario
  S->>G: Agrega el usuario al grupo administrator
  S->>D: Crea la fila en la tabla de acceso
  S->>Q: Envía usuario, correo y celular
  S->>A: Publica el evento de registro
  S-->>C: HTTP 200 con el sub
```

**Paso a paso del diagrama**

1. El método `saveCM` recibe el body y llama a `SignupHandler.execute`. [SignupController.java · 115-136](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignupController.java#L115-L136)
2. El handler descifra correo, celular y contraseña, o arma la contraseña de la carga masiva. [SignupHandler.java · 86-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L86-L89), [SignupHandler.java · 149-161](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L149-L161)
3. Si no es carga masiva ni `register-aval`, valida el OTP en la tabla `dale-portal_otp_validation`. [SignupHandler.java · 101-103](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L101-L103)
4. Arma el modelo, revisa el correo en Cognito y, si aplica, la contraseña; después llama a `signUp`. [SignupHandler.java · 104-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L104-L114)
5. Cognito devuelve el `sub`. [SignupRepositoryCognito.java · 53-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/SignupRepositoryCognito.java#L53-L54)
6. Agrega el usuario al grupo `administrator`. [SignupHandler.java · 118](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L118)
7. Crea la fila del usuario en `dale-portal_logins`. [SignupHandler.java · 120](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L120)
8. Envía el mensaje a la cola de correo del administrador. [SignupHandler.java · 122-125](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L122-L125)
9. Publica el evento de registro. [SignupHandler.java · 126](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L126)
10. Responde 200 con el `sub`. [SignupController.java · 133-136](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignupController.java#L133-L136)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al registrar un usuario por token
  A["Llega la petición"] --> B{"¿password es CM?"}
  B -->|Sí| C["Arma la contraseña de carga masiva"]
  B -->|No| D{"¿Se descifra?"}
  D -->|No| R01["HTTP 400, 01"]
  D -->|Sí| E{"¿OTP de registro válido o register-aval?"}
  E -->|No| R12["HTTP 400, 12"]
  E -->|Sí| F
  C --> F{"¿Datos válidos?"}
  F -->|No| R400["HTTP 400, 02, 03 o 04"]
  F -->|Sí| G{"¿Correo libre y contraseña aceptada?"}
  G -->|No| R412["HTTP 412, 01, 02, 04 u 11"]
  G -->|Sí| R200["HTTP 200 con el sub"]
```

Cada decisión está detallada en el [flujo de Registrar usuario](registrar.md#flujo).

### Llamada a Cognito

Las mismas tres operaciones: `listUsers` por correo, `signUp` y `adminAddUserToGroup`. Sus parámetros están en [Registrar usuario](registrar.md#llamada-a-cognito). [SignupRepositoryCognito.java · 53-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/SignupRepositoryCognito.java#L53-L89)

### Mensaje a la cola de correo del administrador

El mismo mensaje, con `username`, `adminEmail` y `adminPhoneNumber`, a la cola de `aws.sqs.adminemail-commerce-queue`. Ver [Registrar usuario](registrar.md#mensaje-a-la-cola-de-correo-del-administrador). [AdminEmailPort.java · 18-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/AdminEmailPort.java#L18-L24)

### Publicación de evento de analítica

El mismo evento `SIGNUP` (código `300001`). Ver [Registrar usuario](registrar.md#publicación-de-evento-de-analítica). [SignupHandler.java · 163-180](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L163-L180)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `SignupController.saveCM` | Recibe `POST /token/signup` y devuelve el `sub` | [SignupController.java · 102-137](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignupController.java#L102-L137) |
| `SignupHandler` | Orquesta el registro, el mismo de `POST /signup` | [SignupHandler.java · 86-204](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L86-L204) |
| Demás elementos | Modelo, servicios, repositorios, tabla y cola compartidos. Ver [Registrar usuario](registrar.md#elementos) | [SignupHandler.java · 97-127](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L97-L127) |
