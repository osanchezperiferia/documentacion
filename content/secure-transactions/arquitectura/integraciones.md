---
title: Integraciones
summary: Los servicios HTTP a los que llama Secure Transactions, con su método, su URL y dónde está el detalle.
---
# Integraciones

Esta página lista lo que Secure Transactions envía fuera: cada servicio HTTP al que llama. El servicio no lee ni escribe colas. Las cabeceras, el cuerpo y lo que lee de cada respuesta están en la sección enlazada en *Detalle*.

## Servicios HTTP

El valor base de cada URL no está en el repositorio: sale de Parameter Store (ver [Piezas del servicio](contenedores.md)). La columna *URL* dice qué propiedad da ese valor y qué le agrega el código. El tiempo de espera de las llamadas a ATH está en [Propiedades](../configuracion/propiedades.md#clientes-http).

| Sistema | Para qué | Método | URL | Detalle |
|---|---|---|---|---|
| ATH, generar código | Pedir que genere un código y lo envíe por SMS | `POST` | valor de `consumers.risk.api` + nada: el código no agrega ruta ni parámetros · [Parameters.java · 14-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/parameter/Parameters.java#L14-L15), [AthRiskConsumerHttp.java · 91-95](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L91-L95) | [Generar OTP](../api/otp-con-sesion/generar-otp.md#llamada-a-ath-para-generar-el-código), [Generar OTP con datos del cliente](../api/otp-sin-sesion/generar-otp.md#llamada-a-ath-para-generar-el-código) |
| ATH, validar código | Saber si el código que escribió la persona es correcto | `PUT` | valor de `consumers.authorize.api` + nada: el código no agrega ruta ni parámetros · [Parameters.java · 17-18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/parameter/Parameters.java#L17-L18), [AthAuthorizeOtpConsumerHttp.java · 96-100](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L96-L100) | [Autorizar OTP](../api/otp-con-sesion/autorizar-otp.md#llamada-a-ath-para-autorizar-el-código), [Validar OTP con datos del cliente](../api/otp-sin-sesion/validar-otp.md#llamada-a-ath-para-validar-el-código) |
| ATH, generar reto | Pedir un reto para una transacción que ya tiene código | `POST` | valor de `consumers.challenge.api` + nada: el código no agrega ruta ni parámetros · [ChallengeRiskHttp.java · 51-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L51-L52), [ChallengeRiskHttp.java · 115-126](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L115-L126) | [Generar reto](../api/otp-con-sesion/generar-reto.md#llamada-a-ath-para-generar-el-reto) |
| Servicio de token | Obtener el token de acceso a ATH, si no hay uno guardado | `POST` | parámetro `/<ruta>/lib/sds-ath/auth-url`, que la librería lee directo de Parameter Store · `SDSAthTokenService.class` en `dale-pasarela-commons-1.1.0-6.jar` | [Generar OTP](../api/otp-con-sesion/generar-otp.md#llamada-al-servicio-de-token) |

`<ruta>` es el valor de `dale.path-parameter-store`. [Parameters.java · 11-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/parameter/Parameters.java#L11-L12)

Las cinco operaciones que llaman a ATH usan el mismo token: lo comparten por la [tabla de datos volátiles](datos.md#tabla-de-datos-volátiles).

## Otros

| Sistema | Para qué | Medio | Configuración (propiedad) | Detalle |
|---|---|---|---|---|
| Parameter Store | Dar las propiedades que no están en el repositorio | AWS Systems Manager, al arrancar. `dale-pasarela-commons` lee además parámetros sueltos al pedir el token | La ruta depende del ambiente · [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/resources/bootstrap.yml#L6-L13) | [Cómo se carga](../configuracion/index.md) |
| Librería de cifrado | Descifrar `idtoken` en el filtro de sesión y calcular el SHA-256 del cliente | Librería interna | `cipher.*`, ver [Propiedades](../configuracion/propiedades.md#seguridad-y-cifrado) | [Filtro de sesión](../api/index.md#filtro-de-sesión) |
| Librería de Redis | Leer el usuario en Redis | Librería interna | `aws.redis.*` · [Propiedades](../configuracion/propiedades.md#aws) | [Caché del usuario](datos.md#caché-del-usuario) |
| `dale-pasarela-commons` | Leer y guardar los intentos y los datos de la transacción, pedir el token y armar el cliente del reto | Librería interna, con DynamoDB en `us-east-2` | `dale.attempt.*` y `dale.path-parameter-store` · [Otras](../configuracion/propiedades.md#otras) | [Tabla de intentos](datos.md#tabla-de-intentos), [Tabla de datos volátiles](datos.md#tabla-de-datos-volátiles) |
| S3 | Bajar los certificados de los clientes HTTP | AWS SDK v2 en el código propio | `aws.s3.*` · [SslConfig.java · 32-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/SslConfig.java#L32-L36) | [Certificados](datos.md#certificados) |

Las tablas y la caché están en [Datos](datos.md).
