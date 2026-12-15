---
title: Introducción
summary: Grupos de endpoints de Security Layer, reglas de sus respuestas, tokens y trazabilidad.
---
# Introducción

La API de Security Layer es REST y trabaja con JSON. Sirve para iniciar y cerrar sesión, registrar usuarios, cambiar y recuperar contraseñas, y consultar o actualizar los datos de un usuario. Esta página reúne sus grupos de endpoints y lo común a todos; lo propio de cada uno está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Inicio de sesión | Iniciar sesión con usuario y contraseña, por dos rutas | 2 | [Inicio de sesión](login/index.md) |
| Cierre de sesión | Cerrar la sesión con el token de acceso o con el nombre de usuario | 2 | [Cierre de sesión](logout/index.md) |
| Contraseñas | Cambiar la contraseña, pedir el código de recuperación y confirmar la contraseña nueva | 3 | [Contraseñas](contrasenas/index.md) |
| Registro | Registrar un usuario, por dos rutas, y consultar o actualizar su etapa de inscripción | 4 | [Registro](registro/index.md) |
| Registro v2 | Registrar un usuario con sus datos en un solo campo cifrado, y registrar una persona jurídica | 2 | [Registro v2](registro-v2/index.md) |
| Renovación de token | Pedir tokens nuevos con el token de refresco | 1 | [Renovación de token](refresh-token/index.md) |
| Verificación de token | Pedir tokens nuevos y exigir que el token de identidad traiga el comercio | 1 | [Verificación de token](check-id-token/index.md) |
| Usuarios | Consultar el usuario, comprobar si existe, leer su información de la caché y cambiar su correo o celular | 4 | [Usuarios](usuarios/index.md) |
| Usuarios públicos | Comprobar si existe un usuario, con el identificador del cliente | 1 | [Usuarios públicos](usuarios-publicos/index.md) |
| Validación de correo | Comprobar que el usuario y el correo pertenecen a la misma persona | 1 | [Validación de correo](usuario-email/index.md) |
| Perfil | Guardar el género y las fechas de nacimiento y de expedición del documento | 1 | [Perfil](perfil/index.md) |
| Deshabilitar usuario | Deshabilitar la cuenta de un usuario | 1 | [Deshabilitar usuario](deshabilitar/index.md) |
| Habilitar usuario | Habilitar la cuenta de un usuario | 1 | [Habilitar usuario](habilitar/index.md) |
| Descifrar | Descifrar un texto cifrado con AES | 1 | [Descifrar](descifrar/index.md) |

Con estos grupos quedan documentadas las 25 rutas de los 14 controladores. Micronaut publica además `GET /health`, que el repositorio activa en su configuración. [application.yml · 9-11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L9-L11)

Lo que hace el servicio al leer colas de SQS no pasa por la API: está en [Procesos asíncronos](../procesos/index.md).

## Cómo responde la API

Estas reglas valen para todos los endpoints, y sus páginas no las repiten. La Salida de cada endpoint dice qué casos le aplican.

- **Errores con `ErrorCode`:** casi todos los errores responden un JSON con `statusCode`, `message` y, solo en los bloqueos, `timeRemaining`. [ErrorCode.java · 19-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/ErrorCode.java#L19-L26)
- **Error interno:** HTTP 500 con el mensaje de la excepción como texto plano, no como JSON. [GeneralExceptionHandler.java · 22-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/GeneralExceptionHandler.java#L22-L27)
- **Campos nulos:** no aparecen en las respuestas. Es lo que hace Micronaut 3 por defecto, y el repositorio no lo cambia.
- **Sin cuerpo:** los endpoints que el controlador declara `void` responden HTTP 200 sin cuerpo.

Estos errores los producen Micronaut o los manejadores globales de excepciones. Cada manejador responde igual en cualquier endpoint:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Cabecera obligatoria ausente | 400 | JSON de Micronaut. La petición no llega al controlador |
| Petición sin body, o body sin un campo que el controlador recibe suelto | 400 | JSON de Micronaut que nombra el parámetro que falta |
| Campo con `@NotBlank` o `@NotNull` vacío, en los bodies con `@Valid` | 400 | JSON de Micronaut con el campo que falló |
| Texto que no se descifra con RSA o AES (`EncryptionException`) | 400 | `statusCode` `"01"` y el mensaje de la librería. [EncryptionExceptionHandler.java · 25-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/cipher/EncryptionExceptionHandler.java#L25-L36) |
| Token que no es válido (`TokenInvalidException`) | 400 | `statusCode` `"06"` y `INVALID TOKEN`. [TokenExceptionHandler.java · 24-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/TokenExceptionHandler.java#L24-L36) |
| Valor obligatorio ausente al armar un modelo (`RequiredValueException`) | 400 | `statusCode` `"03"` y el mensaje del campo. [RequiredValueExceptionHandler.java · 24-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/RequiredValueExceptionHandler.java#L24-L35) |
| Valor con formato o largo no válido (`InvalidValueException`, `ValueLengthException`) | 400 | `statusCode` y mensaje de la validación. [InvalidSignupExceptionHandler.java · 25-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/signup/InvalidSignupExceptionHandler.java#L25-L36), [ValueLengthExceptionHandler.java · 25-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/signup/ValueLengthExceptionHandler.java#L25-L36) |
| Fecha con formato no válido (`DateFormatException`) | 400 | `statusCode` y mensaje de la validación. [DateFormatExceptionHandler.java · 24-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/DateFormatExceptionHandler.java#L24-L35) |
| Código de verificación (OTP) que no coincide (`OtpValidateException`) | 400 | `statusCode` `"11"` o `"12"`. [OtpValidateExceptionHandler.java · 24-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/OtpValidateExceptionHandler.java#L24-L35) |
| `clientid` que no coincide con el configurado (`ClientIdException`) | 400 | `statusCode` `"14"` y `INVALID CLIENT ID`. [ClientIdExceptionHandler.java · 24-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/ClientIdExceptionHandler.java#L24-L35) |
| Token de refresco vencido (`RefreshTokenException` con `"09"`) | 401 | `statusCode` `"09"`. Con otro código, HTTP 400. [RefreshTokenExceptionHandler.java · 26-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/RefreshTokenExceptionHandler.java#L26-L43) |
| Regla de negocio (`BusinessValidationException`) | 412 | `statusCode` y mensaje del estado. [BusinessValidationExceptionHandler.java · 24-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/BusinessValidationExceptionHandler.java#L24-L36) |
| Sesión activa (`ConcurrencyException`) | 412 | `statusCode` `"01"` y `YOU ALREADY HAVE AN ACTIVE SESSION.`. [ConcurrencyHandler.java · 24-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/ConcurrencyHandler.java#L24-L35) |
| Estado del usuario (`UserStateException`) | 412 | `statusCode` del estado; por ejemplo `"10"` y `USER NOT FOUND`. [UserStateExceptionHandler.java · 24-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/UserStateExceptionHandler.java#L24-L36) |
| Correo o usuario que no existen (`UserEmailException`) | 412 | `statusCode` `"09"`. [UserEmailExceptionHandler.java · 24-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/UserEmailExceptionHandler.java#L24-L35) |
| Contraseña rechazada por Cognito o por las reglas (`PassException`) | 412 | `statusCode` del estado de contraseña. [PassExceptionHandler.java · 25-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/password/PassExceptionHandler.java#L25-L36) |
| Contraseña en el historial (`DuplicityException`) | 412 | `statusCode` `"04"`. [DuplicityExceptionHandler.java · 25-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/password/DuplicityExceptionHandler.java#L25-L37) |
| Contraseña incorrecta al cambiarla (`ChangePassWrongCredentialsException`) | 412 | `statusCode` `"14"` y `INCORRECT PASSWORD`. [ChangePassWrongCredentialsHandler.java · 25-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/password/ChangePassWrongCredentialsHandler.java#L25-L36) |
| Correo ya registrado, contraseña no válida o historial no guardado en el registro | 412 | `statusCode` y mensaje del registro. [EmailExistsExceptionHandler.java · 25-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/signup/EmailExistsExceptionHandler.java#L25-L36), [InvalidPasswordExceptionHandler.java · 25-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/signup/InvalidPasswordExceptionHandler.java#L25-L36), [SavePasswordHistoryExceptionHandler.java · 25-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/signup/SavePasswordHistoryExceptionHandler.java#L25-L36) |
| Usuario o contraseña incorrectos al iniciar sesión (`UserLoginException`) | 412 o 423 | 412 con el estado; 423 si el intento deja la cuenta bloqueada. Ver [Iniciar sesión](login/login.md#bloqueo-por-intentos-fallidos). [UserLoginExceptionHandler.java · 37-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/UserLoginExceptionHandler.java#L37-L87) |
| Cuenta bloqueada por intentos (`UserLoginFailedAttemptsException`, `UserLoginBlockadeException`) | 423 | `statusCode` del estado y `timeRemaining` en el primero. [UserLoginFailedAttemptsHandler.java · 24-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/UserLoginFailedAttemptsHandler.java#L24-L37), [UserLoginBlockadeHandler.java · 24-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/UserLoginBlockadeHandler.java#L24-L35) |
| Bloqueo al cambiar la contraseña (`ChangePassFailedAttemptsException`, `ChangePassLockForgotPassException`) | 423 | `statusCode` `"15"` con `timeRemaining`, o `"16"`. [ChangePassFailedAttemptsHandler.java · 25-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/password/ChangePassFailedAttemptsHandler.java#L25-L38), [ChangePassLockForgotPassExceptionHandler.java · 24-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/ChangePassLockForgotPassExceptionHandler.java#L24-L35) |
| Sin conexión con la caché de Redis (`RedisException`) | 500 | `statusCode` `"12"` y `DISABLED CACHE`. [RedisExceptionHandler.java · 24-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/RedisExceptionHandler.java#L24-L35) |
| Cierre de sesión que no se pudo hacer (`UserLogoutException`) | 500 | `statusCode` `"13"` o `"14"`. [UserLogoutExceptionHandler.java · 24-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/UserLogoutExceptionHandler.java#L24-L35) |
| Cualquier otra excepción | 500 | Texto plano con el mensaje de la excepción. [GeneralExceptionHandler.java · 22-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/GeneralExceptionHandler.java#L22-L27) |

Por ejemplo, un `username` que no se descifra con RSA:

**Salida · lo que responde**

```json
{
  "statusCode": "01",
  "message": "<mensaje de la librería de cifrado>"
}
```

## Autenticación y autorización

Los endpoints no autentican ni autorizan con un módulo de seguridad: el servicio no lo usa. Los que necesitan saber quién llama reciben un token en una cabecera y lo procesan en su handler. CORS está activado sin lista de orígenes. [application.yml · 7-8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L7-L8)

Hay tres tokens, siempre cifrados con AES:

- **`Authorization`**: texto con dos partes separadas por un espacio, como `Bearer <token>`. La segunda parte es el token de acceso o, en la renovación, el de refresco. Si no trae segunda parte, la respuesta depende del endpoint: [Cerrar sesión](logout/logout.md) responde HTTP 400 `"06"` y los demás, el error interno. [LogoutTokenHandler.java · 45-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LogoutTokenHandler.java#L45-L57)
- **`idtoken`**: el token de identidad. Se descifra y se lee como JWT, sin verificar la firma.
- **`clientid`**: el identificador del cliente, cifrado con RSA. Se compara con la propiedad `aws.cognito.client-id`.

Las cabeceras que un endpoint declara son obligatorias: si faltan, Micronaut responde HTTP 400 antes de llegar al controlador.

La librería interna de cifrado trae, en la versión 3.6.0-0.28, un filtro HTTP que Micronaut aplica a todas las rutas. Si la petición trae `idtoken` y no se descifra, responde HTTP 500 antes del controlador. Está comprobado en el `.jar` 3.6.0-0.28 en [QR Management](/qr-management/api#filtro-de-sesión).

> **Por validar.** Si la versión 3.6.0-0.26 que pide `build.gradle` trae el mismo filtro de sesión que la 3.6.0-0.28.

## Trazabilidad

Tres anotaciones de la librería interna `dale-pasarela-application-log`, que AspectJ teje al compilar, escriben en el log la entrada de la petición (`@InboundTrace`), su paso por handlers y servicios (`@TraceLogging`) y sus llamadas a Cognito, Redis y servicios externos (`@OutboundTrace`). [LoginController.java · 85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L85), [build.gradle · 38-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/build.gradle#L38-L41)

Además, `@EventLog` registra el inicio y el cierre de sesión, y el log transaccional marca cada intento de inicio de sesión como exitoso o fallido. [LoginController.java · 81-84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L81-L84), [TransactionalLogSlf4j.java · 18-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/logger/TransactionalLogSlf4j.java#L18-L55)
