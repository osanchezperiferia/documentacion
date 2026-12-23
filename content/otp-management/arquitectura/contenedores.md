---
title: Piezas del servicio
summary: Las piezas que forman OTP Management, dónde lee y guarda sus datos y de dónde saca la configuración.
---
# Piezas del servicio

Esta página abre la caja de OTP Management y muestra sus piezas: lo que atiende las peticiones, dónde lee y guarda sus datos, de dónde saca los certificados y de dónde saca su configuración. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada dato.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de OTP Management
  accDescr: La API HTTP, el filtro de sesión, las cuatro tablas de DynamoDB, los certificados de S3 y la configuración
  CLI["Cliente de la API"]
  subgraph APP["OTP Management · una aplicación Micronaut"]
    FIL["Filtro de sesión"]
    API["API HTTP"]
  end
  TGEN[("Tabla de generaciones<br/>(DynamoDB)")]
  TFAL[("Tabla de fallos<br/>(DynamoDB)")]
  TREG[("Tabla de registro de OTP<br/>(DynamoDB)")]
  TVOL[("Tabla de datos volátiles<br/>(DynamoDB)")]
  S3[("Certificados<br/>(S3)")]
  PST["Parameter Store"]
  EXT["Servicios externos<br/>(ver Con quién se comunica)"]
  CLI -->|"1. HTTP/JSON"| FIL
  FIL -->|"2. Deja pasar"| API
  API -->|"3. Lee y escribe"| TGEN
  API -->|"4. Lee y escribe"| TFAL
  API -->|"5. Escribe"| TREG
  API -->|"6. Lee y escribe"| TVOL
  API -->|"7. Baja"| S3
  API -->|"8. HTTP"| EXT
  APP -->|"9. Lee al arrancar"| PST
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Toda petición pasa primero por el filtro de sesión de la librería interna de cifrado. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión). `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`
2. Si la petición trae `idtoken`, el filtro lo descifra; si no puede, responde un error. Después la petición llega al controlador. `SessionFilter.class` en el mismo `.jar`
3. Al generar, revisa cuántos códigos lleva pedidos la persona y suma uno. Al validar bien un código, reinicia el conteo. [OtpCreateDynamodbRepository.java · 53-133](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpCreateDynamodbRepository.java#L53-L133)
4. Al generar, revisa si la persona está bloqueada por códigos equivocados. Al validar, suma los fallos, pone los bloqueos o los reinicia. [OtpDaleValidateGenerationService.java · 31-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateGenerationService.java#L31-L44), [OtpDaleValidateService.java · 57-93](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L57-L93)
5. Al generar, deja una fila con la huella de la persona, el proceso y un vencimiento. [OtpValidationTempDynamodbRepository.java · 33-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpValidationTempDynamodbRepository.java#L33-L54)
6. La librería guarda aquí el token de acceso a ATH y lo reusa mientras no venza. [AthTokenManager.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L19-L31), `Util.class` en `dale-pasarela-commons-1.1.0-6.jar`
7. El cliente HTTP de ATH baja su certificado de S3 a un archivo local, si aún no existe. La librería baja otro para pedir el token. Ver [Certificados](datos.md#certificados). [HttpClientOtpConfiguration.java · 50-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/httpclient/HttpClientOtpConfiguration.java#L50-L71), [SslConfig.java · 20-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/httpclient/SslConfig.java#L20-L24)
8. La API llama a ATH por HTTP, y la librería al servicio de token. Ver [Integraciones](integraciones.md). [OtpAthCreateConsumerHttp.java · 92-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L92-L100), [OtpAthValidateConsumerHttp.java · 91-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthValidateConsumerHttp.java#L91-L100)
9. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/resources/bootstrap.yml#L6-L13)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| OTP Management | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta la API | [Application.java · 24-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L24-L28), [build.gradle · 15-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L15-L17) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Dos controladores con cuatro endpoints. Ver [API](../api/index.md) | [OtpDaleController.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDaleController.java#L29), [OtpDalePublicController.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L28) |
| Filtro de sesión | Librería `dale-portal-lib-encryption-utilities` | Filtro HTTP que Micronaut aplica a todas las rutas y que descifra `idtoken` | `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`, [build.gradle · 82-84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L82-L84) |
| Tabla de generaciones | DynamoDB | `dale-portal_gen_otp_validation_attempts`: códigos pedidos y bloqueo por persona. Ver [Datos](datos.md#tabla-de-generaciones) | [OtpCreateAttemptDynamodbTable.java · 16-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/table/OtpCreateAttemptDynamodbTable.java#L16-L27) |
| Tabla de fallos | DynamoDB | `dale-portal_otp_validation_attempts`: códigos equivocados y los dos bloqueos por persona. Ver [Datos](datos.md#tabla-de-fallos) | [OtpValidateFailAttemptDynamodbTable.java · 19-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/table/OtpValidateFailAttemptDynamodbTable.java#L19-L34) |
| Tabla de registro de OTP | DynamoDB | `dale-portal_otp_validation`: huella de la persona y el proceso de cada código pedido. Ver [Datos](datos.md#tabla-de-registro-de-otp) | [OtpValidationTempDynamodbTable.java · 16-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/table/OtpValidationTempDynamodbTable.java#L16-L24) |
| Tabla de datos volátiles | DynamoDB, dentro de `dale-pasarela-commons` | `dale-volatile_data`: el token de acceso a ATH. Ver [Datos](datos.md#tabla-de-datos-volátiles) | `VolatileDynamoModel.class` en `dale-pasarela-commons-1.1.0-6.jar` |
| Certificados | S3 | Los almacenes de llaves con que el servicio se identifica ante ATH y ante el servicio de token | [SslConfig.java · 12-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/httpclient/SslConfig.java#L12-L25), [AthTokenManager.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L19-L31) |
| Parameter Store | AWS Systems Manager | De donde salen las propiedades que no están en el repositorio, como las URLs de ATH | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/resources/bootstrap.yml#L6-L13), [build.gradle · 56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L56) |

Las propiedades que no están en los archivos de `src/main/resources` salen de Parameter Store, que el servicio activa en `bootstrap.yml`. Además, `dale-pasarela-commons` lee por su cuenta parámetros de una ruta propia, la de `otp.params.dale-runway`. Ver [Propiedades](../configuracion/propiedades.md#parámetros-que-lee-la-librería). [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/resources/bootstrap.yml#L6-L13), [OtpParameterStore.java · 30-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/parameter/OtpParameterStore.java#L30-L31)

El código trae también piezas para enviar avisos a una cola de SQS y para leer al usuario de Redis. Ningún flujo las usa. Ver [Inconsistencias](../configuracion/inconsistencias.md#código). [NotificationProducerPort.java · 19-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/port/queue/NotificationProducerPort.java#L19-L25), [EnqueueNotificationService.java · 49-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/notification/EnqueueNotificationService.java#L49-L52), [UserCacheService.java · 14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/port/service/usercache/UserCacheService.java#L14)
