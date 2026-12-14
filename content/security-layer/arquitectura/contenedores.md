---
title: Piezas del servicio
summary: Las piezas que forman el Security Layer y dónde guarda y lee sus datos.
---
# Piezas del servicio

Esta página abre la caja del Security Layer y muestra sus piezas: lo que atiende las peticiones y los mensajes, dónde guarda sus datos, qué colas lee y escribe y de dónde saca su configuración. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada dato.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas del Security Layer
  accDescr: La API HTTP y los listeners de colas, sus tablas, su caché, sus colas y su configuración
  CLI["Cliente de la API"]
  QCP["Cola de perfil de cliente<br/>(SQS)"]
  QDU["Cola de deshabilitar usuario<br/>(SQS)"]
  subgraph APP["Security Layer · una aplicación Micronaut"]
    API["API HTTP"]
    LIS["Listeners de colas"]
  end
  subgraph COG["Cognito"]
    TCOG[("Almacén de identidad")]
  end
  subgraph DDB["DynamoDB"]
    TSES[("Sesiones")]
    TLOG[("Datos de login")]
    TCAM[("Intentos de cambio de clave")]
    TOTP[("OTP y contraseñas")]
    TNEG[("Comercios")]
  TMEN[("Menú por grupo")]
  TFAIL[("Intentos de login")]
  TTIEM[("Tiempo de OTP")]
  end
  RED[("Redis")]
  QNOT["Cola de notificación<br/>(SQS)"]
  QADM["Cola de correo a admin<br/>(SQS)"]
  QSDS["Colas SDS<br/>(SQS)"]
  PST["Parameter Store"]
  EXT["Servicios externos<br/>(ver Con quién se comunica)"]
  CLI -->|"1. HTTP/JSON"| API
  QCP -->|"2. SQS"| LIS
  QDU -->|"3. SQS"| LIS
  API -->|"4. SDK"| TCOG
  LIS -->|"5. SDK"| TCOG
  API -->|"6. Lee y escribe"| TSES
  API -->|"7. Lee y escribe"| TLOG
  API -->|"8. Lee y escribe"| TCAM
  API -->|"9. Consulta y guarda según la tabla"| TOTP
  API -->|"10. Lee y escribe"| TNEG
  API -->|"18. Lee"| TMEN
  API -->|"19. Lee y escribe"| TFAIL
  API -->|"20. Lee y escribe"| TTIEM
  API -->|"11. Lee y escribe"| RED
  LIS -->|"12. Lee y escribe"| RED
  API -->|"13. SQS"| QNOT
  API -->|"14. SQS"| QADM
  API -->|"15. SQS"| QSDS
  API -->|"16. HTTP"| EXT
  APP -->|"17. Lee al arrancar"| PST
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Ver [API](../api/index.md). [LoginController.java · 1-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L1-L30)
2. El listener de perfil de cliente lee la cola de `aws.sqs.customer-profile-queue`. [CustomerProfileListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L38)
3. El listener de deshabilitar usuario lee la cola de `aws.sqs.lock-account-queue`. [DisableUserListener.java · 34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/DisableUserListener.java#L34)
4. La API autentica y administra usuarios en Cognito. [CognitoRepository.java · 167-174](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L167-L174)
5. Los listeners también escriben en Cognito: actualizan atributos y deshabilitan la cuenta. [CustomerProfileRepositoryCognito.java · 49-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CustomerProfileRepositoryCognito.java#L49-L57), [DisableUserCognitoRepository.java · 46-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/DisableUserCognitoRepository.java#L46-L52)
6. Las sesiones se guardan y se leen en la tabla de sesiones. [SaveLoginSessionRepositoryDynamodb.java · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/SaveLoginSessionRepositoryDynamodb.java#L44), [FindLastSessionDaoDynamodb.java · 43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/dynamodb/FindLastSessionDaoDynamodb.java#L43)
7. Los datos de login se guardan y se leen en su tabla. [LoginStoreRepositoryDynamodb.java · 42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/LoginStoreRepositoryDynamodb.java#L42), [LoginStoreDaoDynamodb.java · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/dynamodb/LoginStoreDaoDynamodb.java#L44)
8. Los intentos de cambio de clave se guardan, se leen y se borran en su tabla. [ChangePassRepositoryDynamodb.java · 48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/ChangePassRepositoryDynamodb.java#L48), [ChangePassRepositoryDynamodb.java · 82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/ChangePassRepositoryDynamodb.java#L82)
9. El OTP temporal, el diccionario de contraseñas y el historial de contraseñas tienen sus tablas. [OtpValidationTempDynamodbRepository.java · 47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/OtpValidationTempDynamodbRepository.java#L47), [PasswordDynamodbDao.java · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/dynamodb/PasswordDynamodbDao.java#L44), [SavePasswordHistoryRepositoryDynamodb.java · 46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/SavePasswordHistoryRepositoryDynamodb.java#L46)
10. La tabla de comercios guarda la fecha del último envío a QR Management. [BusinessesRepositoryDynamodb.java · 34-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/BusinessesRepositoryDynamodb.java#L34-L35), [BusinessesRepositoryDynamodb.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/BusinessesRepositoryDynamodb.java#L73)
11. La API lee la caché del usuario y la escribe al iniciar sesión. [LoginHandler.java · 312-334](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L312-L334)
12. El listener de perfil de cliente lee la caché y la reescribe con los datos nuevos. [CustomerProfileHandler.java · 71-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L71-L90)
13. Varios endpoints dejan notificaciones en la cola de `aws.sqs.notification-queue`. [NotificationProducerPort.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/NotificationProducerPort.java#L22-L23)
14. El registro y la actualización de correo y teléfono dejan un correo al administrador. [AdminEmailPort.java · 22-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/AdminEmailPort.java#L22-L24), [SignupHandler.java · 189](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/SignupHandler.java#L189)
15. El cambio de contraseña deja los datos SDS en sus colas. [ChangePasswordSDSRepository.java · 29-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/repository/ChangePasswordSDSRepository.java#L29-L30)
16. La API llama a los servicios SDS y a QR Management por HTTP. Ver [Integraciones](integraciones.md).
17. Al arrancar, la aplicación lee su configuración de Parameter Store. [bootstrap.yml · 5-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/bootstrap.yml#L5-L13)
18. El login consulta el menú por grupo. [FindMenuByGroupDynamodbDao.java · 25-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/dynamodb/FindMenuByGroupDynamodbDao.java#L25-L60)
19. El login consulta y modifica los intentos fallidos. [LoginFailDynamoRepository.java · 37-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/LoginFailDynamoRepository.java#L37-L61)
20. La recuperación consulta y modifica el tiempo de OTP. [ChangePassOtpTimeRepositoryDynamodb.java · 34-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/ChangePassOtpTimeRepositoryDynamodb.java#L34-L54)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| Security Layer | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta la API y los listeners | [Application.java · 30-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L30-L32), [build.gradle · 7](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/build.gradle#L7) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Catorce controladores con los endpoints. Ver [API](../api/index.md) | [LoginController.java · 1-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L1-L30), [build.gradle · 33-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/build.gradle#L33-L34) |
| Listeners de colas | Micronaut JMS sobre SQS | Dos listeners activos, uno por proceso. Ver [Procesos asíncronos](../procesos/index.md) | [CustomerProfileListener.java · 30-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L30-L42), [DisableUserListener.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/DisableUserListener.java#L30-L38), [build.gradle · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/build.gradle#L44) |
| Almacén de identidad | Amazon Cognito | Usuarios, atributos y autenticación. Ver [Datos](datos.md) | [CognitoRepository.java · 45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L45) |
| Cliente de Cognito | AWS SDK v2 | Lo crea la aplicación con la región de `aws.params.defaultRegion` | [CognitoConfiguration.java · 24-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/cognito/CognitoConfiguration.java#L24-L25) |
| Tabla de sesiones | DynamoDB | Una fila por sesión de usuario. Ver [Datos](datos.md) | [SessionDynamodbTable.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/SessionDynamodbTable.java#L25) |
| Tabla de datos de login | DynamoDB | Una fila por usuario con sus datos de login y de etapa. Ver [Datos](datos.md) | [LoginStoreDynamodbTable.java · 24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/LoginStoreDynamodbTable.java#L24) |
| Tabla de intentos de cambio de clave | DynamoDB | Una fila por usuario con su conteo de intentos. Ver [Datos](datos.md) | [ChangePassAttemptsDynamodbTable.java · 19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/ChangePassAttemptsDynamodbTable.java#L19) |
| Tabla de OTP y contraseñas | DynamoDB | Tablas de OTP temporal, diccionario de contraseñas e historial de contraseñas. Ver [Datos](datos.md) | [OtpValidationTempDynamodbTable.java · 19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/OtpValidationTempDynamodbTable.java#L19), [DictionaryPasswordDynamodbTable.java · 17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/DictionaryPasswordDynamodbTable.java#L17), [PasswordHistoryDynamodbTable.java · 19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/PasswordHistoryDynamodbTable.java#L19) |
| Tabla de comercios | DynamoDB | Una fila por comercio con la fecha del último envío. Ver [Datos](datos.md) | [BusinessesTableDynamodb.java · 19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/BusinessesTableDynamodb.java#L19) |
| Cliente de DynamoDB | AWS SDK v2, cliente mejorado y de bajo nivel | Lo crea la aplicación con la región de `aws.params.defaultRegion` | [DynamodbConfiguration.java · 1-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/dynamodb/DynamodbConfiguration.java#L1-L40), [build.gradle · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/build.gradle#L38) |
| Redis | Jedis y la librería interna `dale-portal-lib-redis-utilities` | La caché del usuario. Se conecta con `aws.redis.primary-endpoint`, `aws.redis.port` y los TTL de `aws.redis.ttl`. Ver [Datos](datos.md) | [RedisParameter.java · 21-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/parameter/RedisParameter.java#L21-L31), [UserInfoRedisRepository.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/redis/UserInfoRedisRepository.java#L26), [build.gradle · 43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/build.gradle#L43) |
| Cola de perfil de cliente | SQS | La lee el listener de perfil de cliente. Propiedad `aws.sqs.customer-profile-queue` | [CustomerProfileListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L38) |
| Cola de deshabilitar usuario | SQS | La lee el listener de deshabilitar usuario. Propiedad `aws.sqs.lock-account-queue` | [DisableUserListener.java · 34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/DisableUserListener.java#L34) |
| Cola de notificación | SQS | Donde se dejan los correos. Propiedad `aws.sqs.notification-queue` | [NotificationProducerPort.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/NotificationProducerPort.java#L22-L23) |
| Cola de correo a admin | SQS | Donde se deja el correo al administrador. Propiedad `aws.sqs.adminemail-commerce-queue`, con un valor por defecto en el código | [AdminEmailPort.java · 22-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/AdminEmailPort.java#L22-L24) |
| Cola SDS de cambio de contraseña | SQS | Donde el cambio de contraseña deja sus datos. Propiedad `aws.sqs.change-pass-sds-queue`, con un valor por defecto en el código | [ChangePasswordSDSRepository.java · 29-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/repository/ChangePasswordSDSRepository.java#L29-L30) |
| Cola SDS de recuperación de contraseña | SQS | Donde la recuperación de contraseña deja sus datos. Propiedad `aws.sqs.forgot-pass-sds-queue`, con un valor por defecto en el código | [ForgotPasswordSDSRepository.java · 29-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/repository/ForgotPasswordSDSRepository.java#L29-L30) |
| Cola SDS de usuarios | SQS | Donde se guardan los datos SDS del usuario. Propiedad `aws.sqs.user-sds-queue`, con un valor por defecto en el código | [UserSDSRepository.java · 29-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/repository/UserSDSRepository.java#L29-L30) |
| Cliente de SQS | AWS SDK v1 | Lo crea la aplicación con la región de `aws.params.defaultRegion` | [SqsConfiguration.java · 28-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/queue/SqsConfiguration.java#L28-L34) |
| Parameter Store | AWS Systems Manager | De donde salen las propiedades que no están en el repositorio, como las URLs de los servicios externos y el id del grupo de Cognito | [bootstrap.yml · 5-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/bootstrap.yml#L5-L13), [build.gradle · 37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/build.gradle#L37) |

Las propiedades que no están en los archivos de `src/main/resources` salen de Parameter Store, que el servicio activa en `bootstrap.yml`. [bootstrap.yml · 5-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/bootstrap.yml#L5-L13)

Cognito no es una tabla del servicio: es el almacén de identidad del portal, y tanto la API como los listeners escriben en él. Los demás servicios HTTP están en [Con quién se comunica](contexto.md).
