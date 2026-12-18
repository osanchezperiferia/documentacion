---
title: Visión general
summary: Qué hace Account Validation, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace Account Validation para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle y para saber dónde el código se aparta de su propio orden, porque esos puntos son los que más cuesta cambiar o probar.

## Qué hace el servicio

Account Validation confirma que una cuenta bancaria existe antes de que el comercio la use para un producto, como el QR o el link de pagos. Para los bancos del grupo pregunta a CSC qué cuentas tiene el cliente y busca la pedida. Para DALE pregunta qué usuario tiene ese número. Si la encuentra, devuelve un token firmado con el número, el banco y el tipo de la cuenta.

Cada validación fallida suma un intento para el comercio y el producto. Al llegar al límite configurado, el comercio queda bloqueado para ese producto. Otro endpoint dice cuántos intentos lleva y si está bloqueado. Todo ocurre en una sola petición; el servicio no lee ni escribe colas. El detalle está en [API](../api/index.md).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 151-154](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L151-L154), [gradle.properties · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/gradle.properties#L11) |
| Framework y versión | Micronaut 3.6.1, con el plugin `io.micronaut.library` 1.3.2 y el plugin `application` | [gradle.properties · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/gradle.properties#L2), [build.gradle · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L3), [build.gradle · 5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L5) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias (plugin Shadow 6.1.0) y teje los aspectos de la librería interna de log con AspectJ | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L2), [build.gradle · 7](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L7), [build.gradle · 39-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L39-L42) |
| Servidor | Netty, el servidor HTTP de Micronaut | [build.gradle · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L29) |
| Clientes HTTP | El cliente HTTP de Micronaut, con certificado de cliente, pool y grupo de hilos propios para CSC y para DALE | [HttpClientCscConfiguration.java · 29-97](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/csc/HttpClientCscConfiguration.java#L29-L97), [build.gradle · 46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L46) |
| Base de datos | DynamoDB, solo a través de la librería `dale-pasarela-commons`: la tabla de intentos y la tabla de datos volátiles. Ver [Datos](datos.md) | [build.gradle · 65-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L65-L67), [ValidationRulesService.java · 23-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L23-L37) |
| Caché | Redis, solo a través de la librería de Redis, que usa Jedis 3.7.0. Ver [Datos](datos.md) | [build.gradle · 63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L63), [UserCacheImpl.java · 31-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/portal/redis/usercache/impl/UserCacheImpl.java#L31-L39) |
| Archivos | S3, de donde baja los certificados de los clientes HTTP | [build.gradle · 59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L59), [SslConfig.java · 37-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SslConfig.java#L37-L47) |
| Configuración | AWS Systems Manager Parameter Store, leído al arrancar bajo una ruta que depende del ambiente | [build.gradle · 58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L58), [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/resources/bootstrap.yml#L6-L13) |
| Pruebas | JUnit 5 con Mockito (`mockito-inline` 4.3.1); 30 archivos de prueba en `src/test` | [build.gradle · 30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L30), [build.gradle · 87-88](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L87-L88) |
| Calidad | JaCoCo, con cobertura mínima por clase en 0.0 | [build.gradle · 4](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L4), [build.gradle · 117-131](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L117-L131) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de HTTP, de Redis ni de DynamoDB. El centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**). Así se puede cambiar un servicio externo sin tocar el negocio, y probar el negocio sin levantar nada de eso.

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port/api` (3 puertos de entrada), `domain/port/spi`, `domain/port/consumer` y `domain/port/cipher` (5 puertos de salida), e `infrastructure/` con `adapter/`, `provider/` y `entry/points/`. Por ejemplo, [UserCacheAdapter.java · 19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/redis/portal/usercache/UserCacheAdapter.java#L19) implementa `UserCachePort` y [DepositDaleConsumer.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/DepositDaleConsumer.java#L32) implementa `DepositDaleConsumerPort`.

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `infrastructure/entry/points/controller` | Los dos controladores de la API. Reciben la petición y se la pasan al handler |
| Aplicación | `application/handler`, `application/mapper`, `application/factory`, `application/data` | Los handlers de cada caso de uso, los mappers de la entrada, la factory que arma las llamadas a CSC y a DALE y las clases de la petición y la respuesta |
| Dominio | `domain/service`, `domain/model`, `domain/port`, `domain/exception`, `domain/constant`, `domain/enums`, `domain/util` | Los servicios de validación, de intentos y del token de respuesta, los modelos, los puertos, las validaciones y el manejador de la excepción de valor requerido |
| Infraestructura | `infrastructure/adapter`, `infrastructure/provider`, `infrastructure/configuration` | Los adaptadores de los puertos, los clientes HTTP de CSC y de DALE, el acceso a Redis por la librería, las propiedades de Parameter Store y la configuración de los clientes |

**Regla de dependencias**: es la regla del estilo hexagonal: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Aplicación ni de Infraestructura, ni librerías de HTTP, de AWS o de Redis. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

El código no la cumple en varios puntos: el dominio importa clases de `application/` y de `infrastructure/`, y usa librerías internas que hablan con DynamoDB sin un puerto en medio. Las excepciones están en [Desviaciones del estilo](desviaciones.md).

En su estructura, el servicio sigue el estilo hexagonal: los anillos están separados en paquetes. Pero la validación con CSC, la lectura de propiedades y los intentos se saltan los puertos.

Tiene 9 desviaciones comprobadas: 3 de impacto alto, 4 de impacto medio y 2 de impacto bajo.

El detalle de cada una, con su evidencia, está en [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Por dónde recibe trabajo el servicio y a qué servicios llama |
| [Piezas del servicio](contenedores.md) | Qué corre, dónde lee y guarda sus datos y de dónde saca la configuración |
| [Organización del código](componentes.md) | Cómo se reparten los paquetes en los anillos hexagonales y por dónde pasa una petición |
| [Desviaciones del estilo](desviaciones.md) | En qué puntos el código no sigue la regla de dependencias del estilo hexagonal, cuánto importa cada uno y dónde está |
| [Datos](datos.md) | Qué lee de Redis, qué lee y escribe en DynamoDB y qué baja de S3 |
| [Integraciones](integraciones.md) | Cada servicio HTTP al que llama: para qué, método, URL y dónde está el detalle |
