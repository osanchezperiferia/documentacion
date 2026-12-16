---
title: Datos
summary: Todo lo que Product Transactions lee en Redis y en DynamoDB, lo que la librería guarda en la caché de comercios y qué parte del servicio lo usa.
---
# Datos

Esta página reúne la información que Product Transactions consulta para responder: los datos del usuario que hace la consulta, los del comercio y la llave con la que cifra los datos del pagador. El servicio no tiene tablas propias ni guarda las transacciones: las pide a ATH en cada consulta. Sirve para saber de dónde sale cada dato y qué parte del servicio lo usa.

Todo lo lee el único endpoint, [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md), a través de las librerías internas. El código propio no abre conexiones a Redis ni a DynamoDB. Las claves y los atributos están en el [Diccionario de datos](#diccionario-de-datos).

| Almacén | Tipo | Qué guarda | Escriben | Leen | Detalle |
|---|---|---|---|---|---|
| Caché del usuario | Redis | El perfil del usuario, que la librería busca con el usuario y el comercio del token `idtoken` | Ninguno: el servicio no la escribe | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md) | [Caché del usuario](#caché-del-usuario) |
| Caché de comercios | Redis | El perfil del comercio, que la librería busca por el id del comercio | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md), por la librería, solo cuando el comercio no estaba en la caché | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md) | [Caché de comercios](#caché-de-comercios) |
| Tabla de comercios | DynamoDB | El perfil de cada comercio | Ninguno: el servicio no la escribe | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md), por la librería, solo cuando el comercio no estaba en la caché | [Tabla de comercios](#tabla-de-comercios) |
| Llave pública del usuario | Redis | El campo `kpub` del perfil del usuario, con el que se cifran el teléfono y el correo del pagador | Ninguno: el servicio no la escribe | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md), una vez por cada dato que cifra | [Llave pública del usuario](#llave-pública-del-usuario) |

Las tres lecturas de Redis usan Jedis con las propiedades `aws.redis.primary-endpoint` y `aws.redis.port`, y abren una conexión en cada lectura. Sin conexión, la librería lanza el error `DISABLED CACHE`. Comprobado en `UserCacheJedis.class` y `CommerceCacheJedis.class` de `dale-portal-lib-redis-utilities-3.6.0-0.18.jar`, y en `UserInfoRedisService.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`.

El código también tiene una clase que lee un archivo de un bucket de S3, pero ninguna pieza que corre la usa. Ver [Inconsistencias](../configuracion/inconsistencias.md). [SslConfig.java · 35-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SslConfig.java#L35-L39)

## Diccionario de datos

Una ficha por almacén: de dónde sale su nombre, su clave y cada atributo con quién lo escribe, con qué valor y quién lo lee. En las cachés y en la tabla, que llenan otros servicios, la tabla de atributos lista los campos de la clase del código de este servicio.

### Caché del usuario

| Dato | Valor | Evidencia |
|---|---|---|
| Nombre real | No hay nombre fijo: cada usuario es una llave. Primero busca `<cognito:username>-<custom:commerce>`, con los dos datos del token `idtoken` descifrado; si no existe, busca `<cognito:username>-` | `UserDataService.class` y `UserCacheJedis.class` en `dale-portal-lib-redis-utilities-3.6.0-0.18.jar`, [UserCacheImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L27-L31) |
| Tipo de dato | Texto con un JSON, que la librería lee con `GET` y convierte con Jackson en `UserModel` | `UserCacheJedis.class` en `dale-portal-lib-redis-utilities-3.6.0-0.18.jar` |
| Tiempo de vida | No lo define este servicio: solo lee la llave, no la escribe | [UserCacheImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L27-L31) |
| Clase en la que se convierte | `UserModel` de la librería, que el servicio copia en `UserCache` | [UserCacheMapper.java · 18-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/UserCacheMapper.java#L18-L37), [UserCache.java · 24-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/model/UserCache.java#L24-L41) |
| Cómo responde si falla | Cualquier error, como no encontrar la llave o no tener conexión, se convierte en `UserCacheException` y la consulta responde el `stateCode` `4109` | [UserCacheAdapter.java · 30-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/UserCacheAdapter.java#L30-L38), [ProductTransactionService.java · 124-128](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L124-L128) |

Con la primera llave, la librería pone en `commerceId` el `custom:commerce` del token; con la segunda, deja el `commerceId` que traiga el JSON. Comprobado en `UserCacheJedis.class`.

#### Campos que usa este servicio

Otros servicios pueden guardar más campos; aquí están solo los que usa este servicio.

| Atributo | Tipo | Qué significa | Valores posibles | Escriben (operación → valor y motivo) | Leen (operación → para qué) | Evidencia |
|---|---|---|---|---|---|---|
| `commerceId` | Texto | Comercio del usuario | El `custom:commerce` del token, o el del JSON | Ninguna operación de este servicio | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md) → busca el comercio, va en el detalle `commerceId` de la analítica y arma la llave de la [llave pública](#llave-pública-del-usuario) | [ProductTransactionService.java · 97-98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L97-L98), [AnalyticsService.java · 94-98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L94-L98), [ResponseMapper.java · 148-149](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/mapper/ResponseMapper.java#L148-L149) |
| `userId` | Texto | Usuario | Lo que guarde quien escribe la caché | Ninguna operación de este servicio | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md) → va en el detalle `user` de la analítica y arma la llave de la [llave pública](#llave-pública-del-usuario) | [AnalyticsService.java · 99-103](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L99-L103), [ResponseMapper.java · 148](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/mapper/ResponseMapper.java#L148) |
| `ipAddress` | Texto | Dirección IP del usuario | Lo que guarde quien escribe la caché | Ninguna operación de este servicio | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md) → cabecera `X-IPAddr` de ATH y `ipAddress` de la analítica | [ProductTransactionService.java · 199](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L199), [AnalyticsService.java · 61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L61) |
| `document` | Texto | Tipo y número de documento del usuario, juntos | Por ejemplo `CC1000000001` | Ninguna operación de este servicio | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md) → se parte entre letras y números: el tipo va en `clientIdType` y el número en `clientId` de la analítica | [AnalyticsService.java · 48-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L48-L59), [CommonUtil.java · 23-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L23-L41) |
| `sessionId` | Texto | Sesión del usuario | Lo que guarde quien escribe la caché | Ninguna operación de este servicio | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md) → `sessionId` de la analítica | [AnalyticsService.java · 57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L57) |
| `userAgent` | Texto | Navegador o cliente del usuario | Lo que guarde quien escribe la caché | Ninguna operación de este servicio | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md) → `source.userAgent` de la analítica | [AnalyticsService.java · 63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L63) |

`UserCache` declara diez campos más que ninguna operación lee: `email`, `phoneNumber`, `creationDate`, `updateDate`, `kpub`, `firstName`, `lastName`, `gender`, `dateExpeditionIdentity` y `dateBirth`. El mapper los copia, pero no se usan; `kpub` lo vuelve a leer la librería de cifrado, como dice [Llave pública del usuario](#llave-pública-del-usuario). [UserCacheMapper.java · 18-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/UserCacheMapper.java#L18-L37), [UserCache.java · 24-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/model/UserCache.java#L24-L41)

### Caché de comercios

| Dato | Valor | Evidencia |
|---|---|---|
| Nombre real | No hay nombre fijo: cada comercio es una llave, y la llave es el id del comercio, sin prefijo | `CommerceCacheJedis.class` en `dale-portal-lib-redis-utilities-3.6.0-0.18.jar` |
| Patrón de la clave | El `commerceId` de la caché del usuario | [ProductTransactionService.java · 97-98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L97-L98) |
| Tipo de dato | Texto con un JSON de `CommerceModel`. La librería lo lee con `GET` y lo escribe con `SETEX` | `CommerceCacheJedis.class` en `dale-portal-lib-redis-utilities-3.6.0-0.18.jar` |
| Tiempo de vida | Los segundos de `aws.redis.ttl.commerceCacheTime`, cuando lo escribe la librería | `CommerceCacheJedis.class` en `dale-portal-lib-redis-utilities-3.6.0-0.18.jar` |
| Clase en la que se convierte | `CommerceModel` de la librería, que el servicio copia en `CommerceProfile` | [CommerceProfileMapper.java · 18-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/CommerceProfileMapper.java#L18-L38), [CommerceProfile.java · 20-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/model/CommerceProfile.java#L20-L46) |
| Cómo responde si falla | Cualquier error se convierte en `CommerceProfileException` y la consulta responde el `stateCode` `4110` | [CommerceProfileAdapter.java · 34-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/CommerceProfileAdapter.java#L34-L42), [ProductTransactionService.java · 130-141](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L130-L141) |

Si el comercio no está en la caché, la librería lo lee en la [tabla de comercios](#tabla-de-comercios). Descifra con RSA `username`, `adminEmail`, `adminPhoneNumber`, `agreementId`, `athConnectionKey` y `bondingEntity`, y guarda el comercio en la caché, ya descifrado. Comprobado en `CommerceDataService.class` de `dale-portal-lib-redis-utilities-3.6.0-0.18.jar`.

#### Campos que usa este servicio

Otros servicios pueden guardar más campos; aquí están solo los que usa este servicio.

`CommerceProfile` tiene 25 campos y el mapper llena 17. Este servicio solo lee tres, pero escribe el perfil completo en el log. [ProductTransactionService.java · 178](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L178)

| Atributo | Tipo | Qué significa | Valores posibles | Escriben (operación → valor y motivo) | Leen (operación → para qué) | Evidencia |
|---|---|---|---|---|---|---|
| `typeDocument` | Texto | Tipo de documento del comercio | El código solo compara con `NI`, sin distinguir mayúsculas | La librería, desde la tabla, cuando el comercio faltaba | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md) → cabecera `X-CustIdentType` de ATH: `NI` va como `NIT`; los demás, en mayúsculas | [CommerceProfileMapper.java · 35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/CommerceProfileMapper.java#L35), [ProductTransactionService.java · 189-190](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L189-L190) |
| `numberDocument` | Texto | Número de documento del comercio | Lo que guarde la caché | La librería, desde la tabla, cuando el comercio faltaba | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md) → cabecera `X-CustIdentNum` de ATH | [CommerceProfileMapper.java · 36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/CommerceProfileMapper.java#L36), [ProductTransactionService.java · 191](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L191) |
| `businessName` | Texto | Razón social | Lo que guarde la caché | La librería, desde la tabla, cuando el comercio faltaba | Ninguna operación: se copia al modelo de ATH, pero no se envía | [CommerceProfileMapper.java · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/CommerceProfileMapper.java#L22), [ProductTransactionService.java · 194](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L194) |

`CommerceProfile` declara 22 campos más que ninguna operación lee. El mapper llena catorce, que solo van al log con el perfil completo: `id`, `agreementId`, `username`, `municipality`, `department`, `bondingEntity`, `address`, `athConnectionKey`, `postalCode`, `adminEmail`, `adminPhoneNumber`, `municipalityCode`, `qrData` y `shippingAddress`. Los otros ocho no los llena: `loadType`, `legalName`, `verificationCode`, `bussinessAdvisor`, `bank`, `shippingDpto`, `shippingMpio` y `shippingCodMpio`. [CommerceProfileMapper.java · 18-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/CommerceProfileMapper.java#L18-L38), [CommerceProfile.java · 20-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/model/CommerceProfile.java#L20-L46)

### Tabla de comercios

| Dato | Valor | Evidencia |
|---|---|---|
| Nombre real | `dale-portal_businesses`, fijo en la librería | `CommerceTableDynamodb.class` en `dale-portal-lib-redis-utilities-3.6.0-0.18.jar` |
| Clase que la mapea | `CommerceTableDynamodb`, de la librería. La lee `CommerceDatabaseDynamodb` con `getItem` | `CommerceDatabaseDynamodb.class` en el mismo `.jar` |
| Clave de partición | `id`, el id del comercio | `CommerceTableDynamodb.class` en el mismo `.jar` |
| Clave de ordenamiento | No tiene | `CommerceTableDynamodb.class` en el mismo `.jar` |
| Región | La de `aws.dynamodb.region` | `ConnectionDynamodb.class` en el mismo `.jar` |

| Índice | Clave de partición | Clave de ordenamiento | Qué proyecta | Lo usa | Evidencia |
|---|---|---|---|---|---|
| `username-index` | `username` | — | La librería no lo define | Ninguna operación de este servicio | `CommerceTableDynamodb.class` en `dale-portal-lib-redis-utilities-3.6.0-0.18.jar` |
| `username_hash-index` | `username_hash` | — | La librería no lo define | Ninguna operación de este servicio | `CommerceTableDynamodb.class` en el mismo `.jar` |

La lectura solo ocurre cuando el comercio no está en la [caché de comercios](#caché-de-comercios), y busca por `id`. Los atributos que usa el servicio son los mismos de la caché, con sus nombres en la tabla: `type_document` y `number_document` (a `typeDocument` y `numberDocument`). La tabla tiene 26 atributos; los demás no los usa este servicio. Comprobado en `CommerceTableDynamodb.class` y `CommerceDataService.class`.

#### Campos que usa este servicio

Otros servicios pueden guardar más campos; aquí están solo los que usa este servicio.

| Atributo | Tipo | Qué significa | Valores posibles | Escriben (operación → valor y motivo) | Leen (operación → para qué) | Evidencia |
|---|---|---|---|---|---|---|
| `type_document` | Texto | Tipo de documento del comercio | El código solo compara con `NI`, sin distinguir mayúsculas | Ninguna operación de este servicio | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md) → la librería lo pasa a `typeDocument` de la caché, que va a la cabecera `X-CustIdentType` de ATH | `CommerceTableDynamodb.class` en `dale-portal-lib-redis-utilities-3.6.0-0.18.jar`, [ProductTransactionService.java · 189-190](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L189-L190) |
| `number_document` | Texto | Número de documento del comercio | Lo que guarde la tabla | Ninguna operación de este servicio | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md) → la librería lo pasa a `numberDocument` de la caché, que va a la cabecera `X-CustIdentNum` de ATH | `CommerceTableDynamodb.class` en `dale-portal-lib-redis-utilities-3.6.0-0.18.jar`, [ProductTransactionService.java · 191](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L191) |

`CommerceTableDynamodb` declara 24 atributos más que este servicio no usa. Comprobado en `CommerceTableDynamodb.class`.

### Llave pública del usuario

| Dato | Valor | Evidencia |
|---|---|---|
| Nombre real | La misma llave de la caché del usuario, armada con los datos ya leídos: `<userId>-<commerceId>`; si no existe, `<userId>-` | [ResponseMapper.java · 144-154](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/mapper/ResponseMapper.java#L144-L154), `UserInfoRedisService.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar` |
| Tipo de dato | Texto con un JSON, del que la librería de cifrado lee el campo `kpub` | `UserInfoRedisService.class` en el mismo `.jar` |
| Tiempo de vida | No lo define este servicio: solo lee la llave | [ResponseMapper.java · 175-178](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/mapper/ResponseMapper.java#L175-L178) |
| Uso | Descifra `kpub` con AES (`cipher.aes.double-way.secret-key` y `cipher.aes.transformation.frontend`) y cifra el valor con RSA (`cipher.rsa.transformation`), en Base64 | `RSAEncryptionTransitService.class` y `UserInfoRedisService.class` en el mismo `.jar` |
| Cómo responde si falla | Si no encuentra ninguna de las dos llaves, la librería lanza `CipherException` con `USER DOES NOT EXIST IN CACHE` y la consulta responde el `stateCode` `4117` | [ProductTransactionService.java · 260-264](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L260-L264) |

#### Atributos

| Atributo | Tipo | Qué significa | Valores posibles | Escriben (operación → valor y motivo) | Leen (operación → para qué) | Evidencia |
|---|---|---|---|---|---|---|
| `kpub` | Texto | Llave pública del usuario, cifrada con AES | Lo que guarde quien escribe la caché | Ninguna operación de este servicio | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md) → cifra con ella el `phone` y el `email` de cada pagador | [ResponseMapper.java · 144-154](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/mapper/ResponseMapper.java#L144-L154) |

La lectura se repite dos veces por cada transacción de la página: una para el teléfono y otra para el correo. [ResponseMapper.java · 83-157](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/mapper/ResponseMapper.java#L83-L157)
