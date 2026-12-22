---
title: Integraciones
summary: Los servicios HTTP a los que llama Account Validation, con su método, su URL y dónde está el detalle.
---
# Integraciones

Esta página lista lo que Account Validation envía fuera: cada servicio HTTP al que llama. El servicio no lee ni escribe colas. Las cabeceras, el cuerpo y lo que lee de cada respuesta están en la sección enlazada en *Detalle*.

## Servicios HTTP

El valor base de cada URL no está en el repositorio: sale de Parameter Store al arrancar (ver [Piezas del servicio](contenedores.md)). La columna *URL* dice qué propiedad da ese valor y qué le agrega el código. Los clientes de CSC y de DALE son clientes HTTP de Micronaut, cada uno con su certificado, su pool y el tiempo de espera de [Propiedades](../configuracion/propiedades.md#clientes-http).

| Sistema | Para qué | Método | URL | Detalle |
|---|---|---|---|---|
| CSC | Obtener las cuentas del cliente en el banco pedido y buscar entre ellas la cuenta | `GET` | valor de `csc.config.url` + valor de `csc.config.query-param`, pegados sin separador · [ConsumesModelFactory.java · 45-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/factory/ConsumesModelFactory.java#L45-L48), [CscLowLevelClient.java · 106-116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/restclient/CscLowLevelClient.java#L106-L116) | [Validar cuenta](../api/validacion-cuenta/validar-cuenta.md#llamada-a-csc) |
| Servicio de token de CSC | Obtener el token de acceso de la llamada a CSC, si no hay uno guardado | `POST` | parámetro `/<ruta>/lib/csc/auth-url`, que la librería lee directo de Parameter Store · `CscTokenService.class` en `dale-pasarela-commons-1.1.0-6.jar` | [Validar cuenta](../api/validacion-cuenta/validar-cuenta.md#llamada-al-servicio-de-token-de-csc) |
| DALE | Saber si existe un usuario con el número de la cuenta | `POST` | valor de `dale.url-userinfo`, sin cambios · [ValidateAccountService.java · 100-105](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L100-L105), [DepositDaleConsumer.java · 108-121](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/DepositDaleConsumer.java#L108-L121) | [Validar cuenta](../api/validacion-cuenta/validar-cuenta.md#llamada-a-dale) |
| Servicio de token de DALE | Obtener el token de acceso de la llamada a DALE | No se puede saber | No se puede saber: lo arma `Util.daleFinalVersionTokenResponse`, que no está en las librerías disponibles · [TokenUtil.java · 47-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/util/TokenUtil.java#L47-L57) | [Validar cuenta](../api/validacion-cuenta/validar-cuenta.md#llamada-a-dale) |

`<ruta>` es el valor de `csc.config.path-parameter-store`. [TokenUtil.java · 26-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/util/TokenUtil.java#L26-L27)

El método, la URL, las cabeceras y el cuerpo de la petición del token de DALE no se pueden leer. Los arma `Util.daleFinalVersionTokenResponse(<ruta>, {})`, que no está en `dale-pasarela-commons` 1.1.0-5, 1.1.0-6 ni 1.2.0. Ver [Inconsistencias](../configuracion/inconsistencias.md).

## Otros

| Sistema | Para qué | Medio | Configuración (propiedad) | Detalle |
|---|---|---|---|---|
| Parameter Store | Dar las propiedades que no están en el repositorio | AWS Systems Manager, al arrancar. `dale-pasarela-commons` lee además parámetros sueltos al pedir el token | La ruta depende del ambiente · [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/resources/bootstrap.yml#L6-L13) | [Cómo se carga](../configuracion/index.md) |
| Librería de cifrado | Descifrar `idtoken`, dar el comercio del token y calcular el SHA-256 del id del comercio | Librería interna | `cipher.*`, ver [Propiedades](../configuracion/propiedades.md#seguridad-y-cifrado) | [Filtro de sesión](../api/index.md#filtro-de-sesión) |
| Librería de Redis | Leer el usuario en Redis | Librería interna | `aws.redis.*` · [Propiedades](../configuracion/propiedades.md#aws) | [Caché del usuario](datos.md#caché-del-usuario) |
| `dale-pasarela-commons` | Leer y guardar los intentos, guardar el token de CSC y firmar el token de la respuesta | Librería interna, con DynamoDB en `us-east-2` | `dale.attempt.*` y `jwt-hash` · [Propiedades](../configuracion/propiedades.md#seguridad-y-cifrado) y [Otras](../configuracion/propiedades.md#otras) | [Tabla de intentos](datos.md#tabla-de-intentos), [Tabla de datos volátiles](datos.md#tabla-de-datos-volátiles) |
| S3 | Bajar los certificados de los clientes de CSC y de DALE | AWS SDK v2 | `aws.s3.*` · [SslConfig.java · 24-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SslConfig.java#L24-L31) | [Certificados](#certificados) |

Las tablas y la caché están en [Datos](datos.md).

### Certificados

Son los almacenes de llaves con que los clientes de CSC y de DALE se identifican. El servicio no los escribe en S3: las dos validaciones los bajan la primera vez que se crea cada cliente HTTP.

| Dato | Valor | Evidencia |
|---|---|---|
| Nombre real | El bucket de `aws.s3.bucket`. El certificado de CSC es el archivo de `aws.s3.key` y el de DALE, el de `aws.s3.key-dale` | [SslConfig.java · 24-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SslConfig.java#L24-L31) |
| Tipo de dato | Almacén de llaves JKS, con la clave de `csc.certificate-password` o de `dale.certificate-password` | [HttpClientCscConfiguration.java · 36-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/csc/HttpClientCscConfiguration.java#L36-L37), [HttpClientCscConfiguration.java · 88-95](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/csc/HttpClientCscConfiguration.java#L88-L95), [UtilConstant.java · 17-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/constant/UtilConstant.java#L17-L22) |
| Copia local | `csc.jks` y `dale.jks`, en el directorio de trabajo. Si el archivo existe, no lo vuelve a bajar | [HttpClientCscConfiguration.java · 76-87](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/csc/HttpClientCscConfiguration.java#L76-L87) |
| Cómo responde si falla | Un error al copiar solo va al log, y el cliente se arma con un archivo que puede no existir | [HttpClientCscConfiguration.java · 85-87](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/csc/HttpClientCscConfiguration.java#L85-L87) |

La librería `dale-pasarela-commons` baja además su propio certificado para pedir el token de CSC: bucket del parámetro `/<ruta>/lib/s3/bucket` y archivo de `/<ruta>/lib/csc/s3/key`. Comprobado en `CscTokenService.class` y `AwsConfiguration.class` de `dale-pasarela-commons-1.1.0-6.jar`.
