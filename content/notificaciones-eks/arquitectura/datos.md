---
title: Datos
summary: Las tablas que usa Notificaciones EKS, qué significa cada atributo y qué certificados baja.
---
# Datos

Esta página dice qué datos lee y qué datos guarda Notificaciones EKS. El servicio no guarda las notificaciones que envía ni su resultado: solo quedan en el log. Lee los textos de una tabla de plantillas y guarda el token de acceso a ATH para no pedirlo cada vez.

| Almacén | Tipo | Qué guarda | Escriben | Leen | Detalle |
|---|---|---|---|---|---|
| Tabla de plantillas | DynamoDB | Una fila por plantilla: texto, asunto, canal y código externo | Ninguna operación | [Enviar notificación](../procesos/enviar-notificacion.md) | [Plantilla](../procesos/enviar-notificacion.md#plantilla) |
| Tabla de datos volátiles | DynamoDB, dentro de una librería | El token de ATH mientras está vigente | [Enviar notificación](../procesos/enviar-notificacion.md), con la librería | [Enviar notificación](../procesos/enviar-notificacion.md), con la librería | [Llamada al servicio de token](../procesos/enviar-notificacion.md#llamada-al-servicio-de-token) |
| Certificados | S3 | Las llaves con que el servicio se identifica ante el gateway y ante el servicio de token | Ninguna operación | El arranque y [Enviar notificación](../procesos/enviar-notificacion.md) | [Certificados](#certificados) |

## Diccionario de datos

Cada ficha describe un almacén: su nombre, su clave y sus atributos. De la tabla de plantillas están solo los campos que usa este servicio. Todo sale del código, sin consultar AWS.

### Tabla de plantillas

| Dato | Valor | Evidencia |
|---|---|---|
| Nombre real | Propiedad `aws.dynamodb.notification-template-table`, que `application.yml` fija en `dale-notification_template` | [application.yml · 28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/application.yml#L28), [DynamoDbConfiguration.java · 35-36](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/DynamoDbConfiguration.java#L35-L36), [TemplateDynamoMapperBuilder.java · 31-36](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/TemplateDynamoMapperBuilder.java#L31-L36) |
| Clase que la mapea | `NotificationTemplateDynamoEntity`. La lee `TemplateDynamoRepository` | [NotificationTemplateDynamoEntity.java · 22-44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/model/NotificationTemplateDynamoEntity.java#L22-L44), [TemplateDynamoRepository.java · 37-39](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/TemplateDynamoRepository.java#L37-L39) |
| Clave de partición | `template_name` | [NotificationTemplateDynamoEntity.java · 29-30](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/model/NotificationTemplateDynamoEntity.java#L29-L30) |
| Clave de ordenamiento | No tiene | [NotificationTemplateDynamoEntity.java · 27-44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/model/NotificationTemplateDynamoEntity.java#L27-L44) |
| Índices | No tiene: la clase no declara índices | [NotificationTemplateDynamoEntity.java · 27-44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/model/NotificationTemplateDynamoEntity.java#L27-L44) |
| Cómo responde si falla | El intento termina en `FAILED_RETRY` y el mensaje vuelve a la cola | [NotificationDataHandler.java · 65-70](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L65-L70) |

#### Campos que usa este servicio

Otros servicios pueden guardar más campos; aquí están solo los que usa este servicio. Son los cinco que declara la clase.

| Atributo | Tipo | Qué significa | Valores posibles | Escriben (operación → valor y motivo) | Leen (operación → para qué) | Evidencia |
|---|---|---|---|---|---|---|
| `template_name` | Texto | Nombre de la plantilla | El que llega en `template` del mensaje | Ninguna operación | [Enviar notificación](../procesos/enviar-notificacion.md) → busca la fila por este nombre | [NotificationTemplateDynamoEntity.java · 29-30](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/model/NotificationTemplateDynamoEntity.java#L29-L30) |
| `subject` | Texto | Asunto | Texto libre o vacío | Ninguna operación | [Enviar notificación](../procesos/enviar-notificacion.md) → reemplaza el `subject` del mensaje, si no está vacío | [NotificationTemplateDynamoEntity.java · 32-33](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/model/NotificationTemplateDynamoEntity.java#L32-L33), [Notification.java · 104-106](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L104-L106) |
| `body` | Texto | Texto del aviso, con marcas que se reemplazan por los parámetros | Texto libre | Ninguna operación | [Enviar notificación](../procesos/enviar-notificacion.md) → es el texto que valida | [NotificationTemplateDynamoEntity.java · 35-36](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/model/NotificationTemplateDynamoEntity.java#L35-L36), [Notification.java · 102](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L102) |
| `notification_type` | Texto | Canal | `EMAIL` o `SMS`. Vacío se lee como nulo; otro valor hace fallar el intento | Ninguna operación | [Enviar notificación](../procesos/enviar-notificacion.md) → reemplaza el `notificationType` del mensaje | [NotificationTemplateDynamoEntity.java · 38-40](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/model/NotificationTemplateDynamoEntity.java#L38-L40), [NotificationTypeEnumConverter.java · 33-39](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/converter/NotificationTypeEnumConverter.java#L33-L39), [NotificationTypeEnum.java · 13-15](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/enums/NotificationTypeEnum.java#L13-L15) |
| `external_template_code` | Texto | Código de una plantilla que está fuera del servicio | Texto o vacío | Ninguna operación | [Enviar notificación](../procesos/enviar-notificacion.md) → si tiene valor, no usa `body`, `subject` ni `notification_type` | [NotificationTemplateDynamoEntity.java · 42-43](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/model/NotificationTemplateDynamoEntity.java#L42-L43), [Notification.java · 98-108](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L98-L108) |

### Tabla de datos volátiles

La maneja `dale-pasarela-commons`, no el código propio.

| Dato | Valor | Evidencia |
|---|---|---|
| Nombre real | `dale-volatile_data`, fijo en la librería | `VolatileDynamoModel.class` en `dale-pasarela-commons-1.1.0-6.jar` |
| Clase que la mapea | `VolatileDynamoModel`, de la librería. La leen y escriben `VolatileData.getVolatileData` y `VolatileData.saveVolatileData` | `VolatileData.class` en el mismo `.jar`, [AthTokenManager.java · 22](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L22) |
| Clave de partición | `id` | `VolatileDynamoModel.class` en el mismo `.jar` |
| Clave de ordenamiento | No tiene | `VolatileDynamoModel.class` en el mismo `.jar` |
| Índices | No tiene: la librería no declara índices | `VolatileDynamoModel.class` en el mismo `.jar` |
| Región | `us-east-2`, fija en la librería | `AwsConfiguration.class` en el mismo `.jar` |
| Cómo responde si falla | El intento termina en `FAILED_RETRY` y el mensaje vuelve a la cola | [AthTokenManager.java · 25-27](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L25-L27), [NotificationDataHandler.java · 65-70](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L65-L70) |

La librería solo devuelve una fila si `expiration` es mayor que la hora actual en segundos; si no, la trata como si no existiera. Comprobado en `VolatileData.class`.

Lo que se dice de `dale-pasarela-commons` se comprobó en la versión 1.1.0-6, la que se usa en local. `build.gradle` pide la 1.0.0-1, que no está en ninguna carpeta `librerias/`, como explica [Correr en local](../primeros-pasos/correr-en-local.md#librerías-internas). [build.gradle · 53](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L53)

#### Atributos

| Atributo | Tipo | Qué significa | Valores posibles | Escriben (operación → valor y motivo) | Leen (operación → para qué) | Evidencia |
|---|---|---|---|---|---|---|
| `id` | Texto | Clave del token | `ATHTK_` seguido de los últimos diez caracteres del parámetro `/<ruta>/lib/ath/client-id` | [Enviar notificación](../procesos/enviar-notificacion.md) → la librería, al guardar un token nuevo | [Enviar notificación](../procesos/enviar-notificacion.md) → la librería busca un token vigente antes de pedir otro | `Util.class` en `dale-pasarela-commons-1.1.0-6.jar` |
| `data` | Texto | El token, en JSON | La clase `Token` de la librería: `access_token`, `expires_in`, `token_type`, `scope` y `consented_on` | [Enviar notificación](../procesos/enviar-notificacion.md) → el token recién pedido, para reusarlo | [Enviar notificación](../procesos/enviar-notificacion.md) → de aquí salen el tipo y el token de `Authorization` | `Token.class` en el mismo `.jar`, [AthTokenManager.java · 23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L23) |
| `expiration` | Número | Momento, en segundos desde 1970, en que la fila deja de valer | Ahora más el `expires_in` del token | [Enviar notificación](../procesos/enviar-notificacion.md) → la librería, al guardar la fila | [Enviar notificación](../procesos/enviar-notificacion.md) → si ya pasó, la librería no devuelve la fila | `VolatileData.class` en el mismo `.jar` |

`<ruta>` es el valor de `dale.notification.dale-runway`. [NotificationConfiguration.java · 46-47](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/NotificationConfiguration.java#L46-L47), [RequestHeadersFactory.java · 44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestHeadersFactory.java#L44)

### Certificados

Son los almacenes de llaves con que los clientes HTTP se identifican. El servicio no los escribe en S3: solo los baja.

| Certificado | De dónde sale | Para qué | Evidencia |
|---|---|---|---|
| Gateway de notificaciones | Bucket `aws.s3.bucket`, archivo `aws.s3.key`. Contraseña `certificate.password` | Llamar al gateway desde el cliente de Micronaut | [SslConfig.java · 31-44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/SslConfig.java#L31-L44), [HttpClientNotificationConfiguration.java · 41-61](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/HttpClientNotificationConfiguration.java#L41-L61) |
| Servicio de token | Bucket `/<ruta>/lib/s3/bucket`, archivo `/<ruta>/lib/ath/s3/key`. Contraseña `/<ruta>/lib/ath/certificate-password` | Pedir el token de acceso a ATH | [AthTokenManager.java · 22](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L22), `AthTokenService.class` y `AwsConfiguration.class` en `dale-pasarela-commons-1.1.0-6.jar` |

El primero se guarda como `notification.jks` en el directorio de trabajo cuando se crea el cliente, y es de tipo JKS. Si el archivo ya existe, no lo vuelve a bajar. [HttpClientNotificationConfiguration.java · 44-58](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/HttpClientNotificationConfiguration.java#L44-L58), [HttpClientConfigEnum.java · 19-21](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/HttpClientConfigEnum.java#L19-L21)

Si no se puede escribir ese archivo, el error queda en el log y el método devuelve nulo. Micronaut no acepta ese valor y lanza un `NullPointerException` al crear el cliente. Un error de S3 ni siquiera se atrapa. En los dos casos, con la cola encendida, el listener no se crea y el servicio no arranca. Comprobado en `NettyClientSslBuilder` de micronaut-http-client 3.6.0. [HttpClientNotificationConfiguration.java · 63-67](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/HttpClientNotificationConfiguration.java#L63-L67)
