---
title: Integraciones
summary: Los servicios HTTP a los que llama Deposit Management y la cola a la que escribe, con su método, su URL y dónde está el detalle.
---
# Integraciones

Esta página lista lo que Deposit Management envía fuera: cada servicio HTTP al que llama y la cola a la que escribe. El servicio no lee colas. Las cabeceras, el cuerpo y lo que lee de cada respuesta están en la sección enlazada en *Detalle*.

## Servicios HTTP

El valor base de la URL de DALE no está en el repositorio: sale de Parameter Store al arrancar (ver [Piezas del servicio](contenedores.md)). La columna *URL* dice qué propiedad da ese valor y qué le agrega el código. Todas las llamadas a DALE usan el mismo cliente HTTP de Micronaut, con su certificado, su pool y el tiempo de espera de [Propiedades](../configuracion/propiedades.md#cliente-http).

| Sistema | Para qué | Método | URL | Detalle |
|---|---|---|---|---|
| DALE | Empezar la inscripción de la persona: paso 1 de DALE | `POST` | valor de `dale.config.url` + `/initiate-enrollment` · [DaleLowLevelClient.java · 40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L40), [DaleLowLevelClient.java · 47-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L47-L56) | [Inscribir persona natural](../api/inscripcion/inscribir-persona-natural.md#llamadas-a-dale) |
| DALE | Seguir la inscripción: pasos 2 a 7 de DALE y reenvío de códigos | `POST` | valor de `dale.config.url` + `/enrollment-wizard/` + identificador · [DaleLowLevelClient.java · 58-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L58-L69) | [Inscribir persona natural](../api/inscripcion/inscribir-persona-natural.md#llamadas-a-dale) |
| DALE | Obtener la lista de ciudades y buscar la del comercio | `GET` | valor de `dale.config.url` + `/cities` · [DaleLowLevelClient.java · 99-108](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L99-L108) | [Inscribir persona natural](../api/inscripcion/inscribir-persona-natural.md#búsqueda-de-la-ciudad) |
| DALE | Obtener los datos de un usuario por su celular | `POST` | valor de `dale.config.url` + `/user-info` · [DaleLowLevelClient.java · 84-97](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L84-L97) | [Consultar usuario](../api/cliente/consultar-usuario.md#llamada-a-dale) |
| DALE | Saber si el usuario del portal ya tiene producto | `POST` | valor de `dale.config.url` + `/client-validate-existence` · [DaleLowLevelClient.java · 71-82](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L71-L82) | [Validar existencia](../api/cliente/validar-existencia.md#llamada-a-dale) |
| Servicio de token de DALE | Obtener el token de acceso de las llamadas a DALE, salvo la de usuario, si no hay uno guardado | `POST` | parámetro `/<ruta>/lib/dale/auth-url`, que la librería lee directo de Parameter Store · `DaleTokenService.class` en `dale-pasarela-commons-1.1.0-6.jar` | [Inscribir persona natural](../api/inscripcion/inscribir-persona-natural.md#llamada-al-servicio-de-token-de-dale) |
| Servicio de token de la consulta de usuario | Obtener el token de acceso de la llamada `/user-info` | No se puede saber | No se puede saber: lo arma `Util.daleFinalVersionTokenResponse`, que no está en las librerías disponibles · [TokenUtil.java · 40-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L40-L50) | [Consultar usuario](../api/cliente/consultar-usuario.md#llamada-a-dale) |

`<ruta>` es el valor de `dale.path-parameter-store`. [TokenUtil.java · 25-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L25-L26)

El método, la URL, las cabeceras y el cuerpo de la petición del token de `/user-info` no se pueden leer. Los arma `Util.daleFinalVersionTokenResponse(<ruta>, <cabeceras>)`, que no está en `dale-pasarela-commons` 1.1.0-5, 1.1.0-6 ni 1.2.0. Ver [Inconsistencias](../configuracion/inconsistencias.md).

Un filtro del cliente HTTP agrega `User-Agent: Micronaut HTTP Client Dale` a todas las llamadas a DALE. [DaleClientFilter.java · 21-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/filter/DaleClientFilter.java#L21-L31), [Constant.java · 15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L15)

## Colas

| Cola | Para qué | Medio | Nombre (propiedad y valor) | Detalle |
|---|---|---|---|---|
| Cola de analítica | Enviar un evento cuando un paso de la inscripción sale bien o falla | SQS, con Micronaut JMS y la librería `dale-portal-lib-analytics-queuer` | `aws.sqs.analytic-queue`. Si no está configurada, la librería usa `dale-portal-sqs-analytics-kinesis-sender` · `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar` | [Inscribir persona natural](../api/inscripcion/inscribir-persona-natural.md#publicación-de-los-eventos-de-analítica) |

La librería envía el mensaje con un productor JMS sobre la conexión `sqsJmsConnectionFactory`, que Micronaut JMS crea con el cliente de SQS de `AwsConfiguration`. Ese cliente usa la región de `aws.params.defaultRegion`. [AwsConfiguration.java · 26-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/aws/AwsConfiguration.java#L26-L27), [AwsConfiguration.java · 36-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/aws/AwsConfiguration.java#L36-L40), [application.yml · 18-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/application.yml#L18-L20)

## Otros

| Sistema | Para qué | Medio | Configuración (propiedad) | Detalle |
|---|---|---|---|---|
| Parameter Store | Dar las propiedades que no están en el repositorio | AWS Systems Manager, al arrancar. `dale-pasarela-commons` lee además parámetros sueltos al pedir el token | La ruta depende del ambiente · [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/bootstrap.yml#L6-L13) | [Cómo se carga](../configuracion/index.md) |
| Librería de cifrado | Descifrar `idtoken` y dar el comercio del token | Librería interna | `cipher.*`, ver [Propiedades](../configuracion/propiedades.md#seguridad-y-cifrado) | [Filtro de sesión](../api/index.md#filtro-de-sesión) |
| Librería de Redis | Leer el usuario y el comercio en Redis, y el comercio en DynamoDB si falta | Librería interna | `aws.redis.*` y `aws.dynamodb.region` · [Propiedades](../configuracion/propiedades.md#aws) | [Caché del usuario](datos.md#caché-del-usuario), [Caché del comercio](datos.md#caché-del-comercio) |
| `dale-pasarela-commons` | Leer y guardar los intentos, guardar la ciudad y el token de DALE y cifrar el documento | Librería interna, con DynamoDB en `us-east-2` | `dale.attempt-OTP.*`, `dale.timer-data-volatile.cities-timer` y `dale.encrypt.modulus` · [Propiedades](../configuracion/propiedades.md#inscripción) | [Tabla de intentos](datos.md#tabla-de-intentos), [Tabla de datos volátiles](datos.md#tabla-de-datos-volátiles) |
| S3 | Bajar el certificado del cliente de DALE | AWS SDK v2 | `aws.s3.*` · [SslConfig.java · 25-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/ssl/SslConfig.java#L25-L29) | [Certificado](datos.md#certificado) |

Las tablas, las cachés y el certificado están en [Datos](datos.md).
