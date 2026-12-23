---
title: Visión general
summary: Qué hace Secure Transactions, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace Secure Transactions para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle y para saber dónde el código se aparta de su propio orden, porque esos puntos son los que más cuesta cambiar o probar.

## Qué hace el servicio

Secure Transactions confirma que quien hace una transacción es quien dice ser. Pide a ATH que envíe un código de un solo uso por SMS y después le pregunta si el código escrito es correcto. También puede pedir a ATH un reto para la misma transacción.

Cada validación fallida suma un intento, por comercio si hay un usuario en sesión o por documento si no lo hay. Al llegar al límite configurado, el servicio deja de generar códigos nuevos. Otros dos endpoints dicen cuántos intentos hay y si están bloqueados. Todo ocurre en una sola petición; el servicio no lee ni escribe colas. El detalle está en [API](../api/index.md).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 157-160](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L157-L160), [gradle.properties · 10](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/gradle.properties#L10) |
| Framework y versión | Micronaut 3.6.0, con el plugin `io.micronaut.application` 2.0.3 | [gradle.properties · 12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/gradle.properties#L12), [build.gradle · 9](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L9) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias (plugin Shadow 6.1.0) y teje los aspectos de la librería interna de log con AspectJ | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2-3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L2-L3), [build.gradle · 38-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L38-L41) |
| Servidor | Netty, el servidor HTTP de Micronaut | [build.gradle · 27-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L27-L29), [build.gradle · 49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L49) |
| Clientes HTTP | El de Micronaut, con certificado, pool e hilos propios, para generar y autorizar códigos. Para el reto, un cliente Apache que arma `dale-pasarela-commons` | [HttpOtpConfiguration.java · 22-111](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/HttpOtpConfiguration.java#L22-L111), [ChallengeRiskHttp.java · 62-74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L62-L74), [build.gradle · 48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L48) |
| Base de datos | DynamoDB, solo a través de la librería `dale-pasarela-commons`: la tabla de intentos y la tabla de datos volátiles. Ver [Datos](datos.md) | [build.gradle · 65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L65), [RetriesManager.java · 30-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/retries/RetriesManager.java#L30-L42), [VolatileDataDynamodbDaoAdapter.java · 25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dao/VolatileDataDynamodbDaoAdapter.java#L25) |
| Caché | Redis, solo a través de la librería de Redis, que usa Jedis 3.7.0. Ver [Datos](datos.md) | [build.gradle · 61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L61), [build.gradle · 78-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L78-L80), [UserCacheImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L27-L31) |
| Archivos | S3, de donde baja los certificados de los clientes HTTP | [build.gradle · 74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L74), [SslConfig.java · 32-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/SslConfig.java#L32-L36) |
| Configuración | AWS Systems Manager Parameter Store, leído al arrancar bajo una ruta que depende del ambiente | [build.gradle · 60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L60), [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/resources/bootstrap.yml#L6-L13) |
| Pruebas | JUnit 5 con Mockito; 45 archivos de prueba en `src/test` | [build.gradle · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L29), [build.gradle · 102-108](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L102-L108) |
| Calidad | JaCoCo, PMD 6.21.0 y Checkstyle, con cobertura mínima en 0.0 | [build.gradle · 4-6](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L4-L6), [build.gradle · 162-164](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L162-L164), [build.gradle · 173-180](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L173-L180) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de HTTP, de Redis ni de DynamoDB. El centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**). Así se puede cambiar un servicio externo sin tocar el negocio, y probar el negocio sin levantar nada de eso.

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port` e `infrastructure/` con `adapter/`, `provider/` y `entry/points/`. El dominio tiene 2 puertos de entrada, en `domain/port/api`, y 11 de salida, en el resto de `domain/port`. Por ejemplo, [AthRiskConsumerHttp.java · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L29) implementa `OtpGenerationRiskConsumer` y [UserCacheAdapter.java · 19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/UserCacheAdapter.java#L19) implementa `UserCacheIntegrationPort`.

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `infrastructure/entry/points/controller` | Los dos controladores de la API. Reciben la petición y se la pasan al handler |
| Aplicación | `application/handler`, `application/factory`, `application/validator`, `application/data`, `application/exception` | Un handler por endpoint, las factories que arman las llamadas a ATH, la validación de la cabecera `Application`, las clases de petición y respuesta y los manejadores de excepciones |
| Dominio | `domain/service`, `domain/model`, `domain/port`, `domain/exception`, `domain/util` | Los servicios que revisan el bloqueo y deciden el resultado, los modelos, los puertos y las excepciones |
| Infraestructura | `infrastructure/adapter`, `infrastructure/provider`, `infrastructure/mapper`, `infrastructure/dto`, `infrastructure/configuration`, `infrastructure/parameterstore` | Los adaptadores de los puertos, los clientes HTTP de ATH, el acceso a Redis y a DynamoDB por las librerías y la configuración de los clientes |

**Regla de dependencias**: es la regla del estilo hexagonal: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Aplicación ni de Infraestructura, ni librerías de HTTP, de AWS o de Redis. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

El dominio cumple la parte principal: no importa ninguna clase de `application/` ni de `infrastructure/`. Se aparta en otros puntos: usa una librería interna que escribe en DynamoDB sin un puerto en medio, y uno de sus puertos devuelve un cliente HTTP.

Tiene 7 desviaciones comprobadas: 2 de impacto alto, 3 de impacto medio y 2 de impacto bajo.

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
