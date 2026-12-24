---
title: Datos
summary: Lo que SDS Management lee y guarda, aunque no tiene tablas propias: el certificado del cliente de SDS y el token que guarda una librería interna.
---
# Datos

Esta página reúne la información que SDS Management lee o guarda. El servicio no tiene una base de datos propia: los usuarios y sus contraseñas se envían a SDS, el servicio externo. Lo único que lee y guarda es lo que necesita para hablar con SDS: el certificado con el que se identifica y el token que va en cada llamada.

| Almacén | Tipo | Qué guarda | Escriben | Leen | Detalle |
|---|---|---|---|---|---|
| Certificado del cliente de SDS | S3 y un archivo local | El almacén de llaves JKS con el que el cliente HTTP se identifica ante SDS | El servicio, una sola vez, al copiar el objeto de S3 al archivo `sds.jks` | El cliente HTTP de SDS, que usan los tres endpoints y los dos procesos | [Certificado del cliente de SDS](#certificado-del-cliente-de-sds) |
| Tabla de datos volátiles | DynamoDB, a través de la librería `dale-pasarela-commons` | El token de SDS, mientras no vence | La librería, cuando no hay token guardado o ya venció | La librería, antes de cada llamada a SDS de los tres endpoints y los dos procesos | [Tabla de datos volátiles](#tabla-de-datos-volátiles) |

El código del servicio no declara ninguna tabla ni usa Redis. Las dependencias de DynamoDB y de Jedis están en `build.gradle`, pero ninguna clase del servicio las importa. [build.gradle · 55-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/build.gradle#L55-L56), [build.gradle · 78-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/build.gradle#L78-L80)

## Diccionario de datos

Una ficha por almacén: de dónde sale su nombre, su clave y cada atributo, con quién lo escribe, con qué valor y quién lo lee. La tabla de datos volátiles la maneja una librería interna, así que su ficha sale de las clases del `.jar`.

### Certificado del cliente de SDS

| Dato | Valor | Evidencia |
|---|---|---|
| Nombre real | No está en el repositorio: el bucket sale de `aws.s3.bucket` y la llave del objeto, de `aws.s3.key` | [SslConfig.java · 26-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/SslConfig.java#L26-L30) |
| Clase que lo lee | `SslConfig`, con el cliente de S3 `clientS3` | [SslConfig.java · 32-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/SslConfig.java#L32-L40), [S3Configuration.java · 19-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/aws/queue/S3Configuration.java#L19-L24) |
| Copia local | El archivo `sds.jks`, en la carpeta desde la que corre el servicio. Se crea solo si no existe; después nunca se vuelve a bajar | [SslConstant.java · 14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/SslConstant.java#L14), [HttpClientSdsConfiguration.java · 81-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/provider/sds/HttpClientSdsConfiguration.java#L81-L86) |
| Cómo se usa | Como almacén de llaves (`file:sds.jks`, tipo JKS) del cliente HTTP, con la clave de `sds.certificate-password`. No hay almacén de confianza propio | [HttpClientSdsConfiguration.java · 90-97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/provider/sds/HttpClientSdsConfiguration.java#L90-L97), [SslConstant.java · 15-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/SslConstant.java#L15-L16) |

El almacén no tiene clase: es un objeto de S3.

| Objeto | Qué guarda | Escriben (operación → valor y motivo) | Leen (operación → para qué) | Evidencia |
|---|---|---|---|---|
| Objeto de `aws.s3.bucket` / `aws.s3.key` y su copia `sds.jks` | El certificado del cliente de SDS en formato JKS | Ninguna operación escribe en S3. El servicio escribe `sds.jks` al crear el cliente HTTP, si no existe: copia el objeto de S3, para tenerlo en disco | Todas las llamadas a SDS de [Autenticar usuario](../api/autenticacion/autenticar.md), [Cambiar contraseña](../api/contrasena/cambiar.md), [Registrar usuario](../api/registro/registrar.md), [Registro de usuario por cola](../procesos/registro-usuario.md) y [Cambio de contraseña por cola](../procesos/cambio-contrasena.md) → identificarse ante SDS | [HttpClientSdsConfiguration.java · 78-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/provider/sds/HttpClientSdsConfiguration.java#L78-L98) |

Si la copia falla, el servicio escribe en el log `Ocurrió un error al configurar el SSL` y sigue: arma el cliente igual, con un archivo que puede no existir. Para bajar el objeto llama dos veces a S3: una para copiarlo y otra que solo abre y cierra el objeto. [HttpClientSdsConfiguration.java · 83-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/provider/sds/HttpClientSdsConfiguration.java#L83-L89), [CommonConstant.java · 70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L70)

### Tabla de datos volátiles

| Dato | Valor | Evidencia |
|---|---|---|
| Nombre real | `dale-volatile_data`, fijo en la anotación `@DynamoDBTable` de la librería | `VolatileDynamoModel.class` en `dale-pasarela-commons-1.2.0.jar` |
| Clase que la mapea | `VolatileDynamoModel`. La escribe y la lee `VolatileData`, que llama `CommonsUtil.sdsTokenResponse`. El servicio llega ahí desde `TokenManagerUtil` | `VolatileData.class` y `CommonsUtil.class` en `dale-pasarela-commons-1.2.0.jar`, [TokenManagerUtil.java · 30-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L30-L33) |
| Clave de partición | `id`: `SDSATHTK_` seguido de los últimos diez caracteres del parámetro `/<ruta>/lib/sds-ath/client-id`, que lee la librería. La ruta es el valor de `sds.params.dale-runway` | `CommonsUtil.class` en `dale-pasarela-commons-1.2.0.jar`, [RequestHeadersFactory.java · 56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L56) |
| Clave de ordenamiento | No tiene | `VolatileDynamoModel.class` en `dale-pasarela-commons-1.2.0.jar` |
| Cómo se conecta | Un cliente de DynamoDB del AWS SDK v1 que arma la librería, con una región fija en su código | `AwsConfiguration.class` en `dale-pasarela-commons-1.2.0.jar` |

La librería busca la fila por su `id`. Si existe y no venció, usa ese token. Si no, pide uno nuevo al servicio de token y guarda la fila con `save`, que la reemplaza entera. [TokenManagerUtil.java · 30-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L30-L33)

#### Atributos

| Atributo | Tipo | Qué significa | Valores posibles | Escriben (operación → valor y motivo) | Leen (operación → para qué) | Evidencia |
|---|---|---|---|---|---|---|
| `id` | Texto | Clave de la fila del token de SDS | `SDSATHTK_` más los últimos diez caracteres del client id | Cualquier llamada a SDS sin token vigente ([endpoints](../api/index.md) y [procesos](../procesos/index.md)) → la clave del token, para encontrarlo después | Cualquier llamada a SDS → busca la fila por ella | `VolatileDynamoModel.class`, `CommonsUtil.class` |
| `data` | Texto | El token completo, como JSON: `accessToken`, `expiresIn`, `tokenType`, `scope` y `consentedOn` | JSON del modelo `Token` de la librería | Cualquier llamada a SDS sin token vigente → la respuesta del servicio de token, para reusarla | Cualquier llamada a SDS → arma la cabecera `Authorization` con `tokenType` y `accessToken` | `VolatileData.class`, `Token.class`, [TokenManagerUtil.java · 32-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L32-L33) |
| `expiration` | Número | Momento en que vence el token, en segundos desde 1970 | El momento del guardado más `expiresIn` | Cualquier llamada a SDS sin token vigente → la hora actual en segundos más `expiresIn`, para saber cuándo pedir otro | Cualquier llamada a SDS → si ya pasó, la fila no sirve y se pide un token nuevo | `VolatileData.class` |

Las tres filas corresponden a los tres campos que declara `VolatileDynamoModel`: `id`, `data` y `expiration`.
