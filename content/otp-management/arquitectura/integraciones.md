---
title: Integraciones
summary: Los servicios HTTP a los que llama OTP Management, con su método, su URL y dónde está el detalle.
---
# Integraciones

Esta página lista lo que OTP Management envía fuera: cada servicio HTTP al que llama. Ningún flujo lee ni escribe colas. Las cabeceras, el cuerpo y lo que lee de cada respuesta están en la sección enlazada en *Detalle*.

## Servicios HTTP

El valor base de cada URL no está en el repositorio: sale de Parameter Store (ver [Piezas del servicio](contenedores.md)). La columna *URL* dice qué propiedad da ese valor y qué le agrega el código. El tiempo de espera de las llamadas a ATH está en [Propiedades](../configuracion/propiedades.md#clientes-http).

| Sistema | Para qué | Método | URL | Detalle |
|---|---|---|---|---|
| ATH, generar código | Pedir que genere un código y lo envíe | `POST` | valor de `otp.generate.ath.api` + nada: el código no agrega ruta ni parámetros · [OtpParameterStore.java · 57-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/parameter/OtpParameterStore.java#L57-L58), [OtpAthCreateConsumerHttp.java · 95-96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L95-L96) | [Generar OTP](../api/otp-privado/generar-otp.md#llamada-a-ath-para-generar-el-código), [Generar OTP público](../api/otp-publico/generar-otp.md#llamada-a-ath-para-generar-el-código) |
| ATH, validar código | Saber si el código que escribió la persona es correcto | `PUT` | valor de `otp.validate.ath.api` + nada: el código no agrega ruta ni parámetros · [OtpParameterStore.java · 60-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/parameter/OtpParameterStore.java#L60-L61), [OtpAthValidateConsumerHttp.java · 94-96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthValidateConsumerHttp.java#L94-L96) | [Validar OTP](../api/otp-privado/validar-otp.md#llamada-a-ath-para-validar-el-código), [Validar OTP público](../api/otp-publico/validar-otp.md#llamada-a-ath-para-validar-el-código) |
| Servicio de token | Obtener el token de acceso a ATH, si no hay uno guardado | `POST` | parámetro `/<ruta>/lib/ath/auth-url`, que la librería lee directo de Parameter Store · `AthTokenService.class` en `dale-pasarela-commons-1.1.0-6.jar` | [Generar OTP](../api/otp-privado/generar-otp.md#llamada-al-servicio-de-token) |

`<ruta>` es el valor de `otp.params.dale-runway`. [OtpParameterStore.java · 30-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/parameter/OtpParameterStore.java#L30-L31)

Los cuatro endpoints usan el mismo token: lo comparten por la [tabla de datos volátiles](datos.md#tabla-de-datos-volátiles).

## Otros

| Sistema | Para qué | Medio | Configuración (propiedad) | Detalle |
|---|---|---|---|---|
| Parameter Store | Dar las propiedades que no están en el repositorio | AWS Systems Manager, al arrancar. `dale-pasarela-commons` lee además parámetros sueltos al pedir el token | La ruta depende del ambiente · [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/resources/bootstrap.yml#L6-L13) | [Cómo se carga](../configuracion/index.md) |
| DynamoDB | Guardar los conteos, los bloqueos y el registro de códigos | AWS SDK v2 en el código propio | `aws.params.*` · [AwsConfiguration.java · 29-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/AwsConfiguration.java#L29-L40) | [Datos](datos.md) |
| Librería de cifrado | Descifrar los datos de entrada con RSA, calcular el SHA-256 de la persona y descifrar `idtoken` en el filtro de sesión | Librería interna | `cipher.*`, ver [Propiedades](../configuracion/propiedades.md#seguridad-y-cifrado) | [Datos cifrados](../api/index.md#datos-cifrados), [Filtro de sesión](../api/index.md#filtro-de-sesión) |
| `dale-pasarela-commons` | Pedir, guardar y reusar el token de ATH | Librería interna, con DynamoDB en `us-east-2` | `otp.params.dale-runway` · [Parámetros que lee la librería](../configuracion/propiedades.md#parámetros-que-lee-la-librería) | [Tabla de datos volátiles](datos.md#tabla-de-datos-volátiles) |
| S3 | Bajar los certificados de los clientes HTTP | AWS SDK v2 en el código propio | `aws.s3.*` · [SslConfig.java · 20-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/httpclient/SslConfig.java#L20-L24) | [Certificados](datos.md#certificados) |

El código declara una cola de avisos, la de `aws.sqs.notification-queue`, pero ningún flujo le envía mensajes. Ver [Inconsistencias](../configuracion/inconsistencias.md#código). [NotificationProducerPort.java · 19-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/port/queue/NotificationProducerPort.java#L19-L25)

Las tablas están en [Datos](datos.md).
