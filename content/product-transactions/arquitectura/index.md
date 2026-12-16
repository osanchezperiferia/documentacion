---
title: Visión general
summary: Qué hace Product Transactions, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace Product Transactions para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle y para saber dónde el código se aparta de su propio orden, porque esos puntos son los que más cuesta cambiar o probar.

## Qué hace el servicio

Product Transactions muestra al comercio las transacciones de uno de sus productos: la pasarela de pagos, el link de pagos o el QR. Quien llama pide un rango de fechas y una página. El servicio identifica al usuario y al comercio, averigua el banco de la cuenta del comercio y pide las transacciones a ATH. Responde con un resumen de la paginación y el detalle de cada transacción, con el teléfono y el correo del pagador cifrados. Cada consulta deja un evento de analítica en una cola. Todo ocurre en una sola petición; el servicio no lee colas. El detalle está en [API](../api/index.md).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 161-164](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L161-L164), [gradle.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/gradle.properties#L3) |
| Framework y versión | Micronaut 3.6.1, con el plugin `io.micronaut.library` 1.3.2 y el plugin `application` | [gradle.properties · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/gradle.properties#L2), [build.gradle · 4](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L4), [build.gradle · 6](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L6) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias (plugin Shadow 6.1.0) y teje los aspectos de la librería interna de log con AspectJ | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2-3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L2-L3), [build.gradle · 40-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L40-L43) |
| Servidor | Netty, el servidor HTTP de Micronaut | [build.gradle · 30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L30) |
| Clientes HTTP | Apache HttpClient, con un pool propio y el tiempo de espera de las integraciones | [HttpClientProductTransactionsConfiguration.java · 73-104](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/HttpClientProductTransactionsConfiguration.java#L73-L104) |
| Caché | Redis, a través de las librerías internas, que usan Jedis 3.7.0. Ver [Datos](datos.md) | [build.gradle · 64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L64), [UserCacheImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L27-L31) |
| Base de datos | DynamoDB, solo a través de la librería de Redis, cuando el comercio no está en la caché. Ver [Datos](datos.md) | [build.gradle · 66-68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L66-L68), [CommerceProfileImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L27-L31) |
| Mensajería | SQS, escrita con Micronaut JMS (`micronaut-jms-sqs`) desde la librería de analítica. Ver [Integraciones](integraciones.md#colas) | [build.gradle · 60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L60), [application.yml · 21-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/resources/application.yml#L21-L26) |
| Configuración | AWS Systems Manager Parameter Store, leído al arrancar bajo una ruta que depende del ambiente | [build.gradle · 55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L55), [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/resources/bootstrap.yml#L6-L13) |
| Pruebas | JUnit 5 con Mockito (`mockito-inline` 5.2.0); 38 archivos de prueba en `src/test` | [build.gradle · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L31), [build.gradle · 90-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L90-L92) |
| Calidad | JaCoCo, con cobertura mínima por clase en 0.0 | [build.gradle · 5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L5), [build.gradle · 104-118](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L104-L118) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de HTTP, de Redis ni de SQS. El centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**). Así se puede cambiar un servicio externo sin tocar el negocio, y probar el negocio sin levantar nada de eso.

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port/api` (el puerto de entrada) y `domain/port/spi` (6 puertos de salida), e `infrastructure/` con `adapter/` y `provider/`. Los 5 adaptadores de `infrastructure/adapter` implementan un puerto del dominio, por ejemplo [ProductTransactionAdapter.java · 18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductTransactionAdapter.java#L18) y [UserCacheAdapter.java · 20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/UserCacheAdapter.java#L20).

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `application/controller` | El controlador de la API. Recibe la petición y se la pasa al handler |
| Aplicación | `application/handler`, `application/validator`, `application/mapper`, `application/data`, `application/exception` | El handler del caso de uso, los validadores de cabeceras y del banco, los mappers del modelo de entrada, las clases de la respuesta y el manejador de la excepción de valor requerido |
| Dominio | `domain/service`, `domain/mapper`, `domain/model`, `domain/port`, `domain/exception`, `domain/constant`, `domain/enums`, `domain/util` | El servicio de la consulta y el de analítica, el armado de la respuesta, los modelos, los puertos y la mayoría de los manejadores de excepciones |
| Infraestructura | `infrastructure/adapter`, `infrastructure/provider`, `infrastructure/mapper`, `infrastructure/parameterstore`, `infrastructure/configuration` | Los adaptadores que implementan los puertos, los clientes HTTP de ATH y de selección de cuenta, el acceso a las cachés por las librerías, las propiedades de Parameter Store y la configuración de SQS y de los clientes |

**Regla de dependencias**: es la regla del estilo hexagonal: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Aplicación ni de Infraestructura, ni librerías de HTTP, de AWS o de Redis. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

El código la cumple en parte: ninguna clase de `domain/` importa clases de `infrastructure/` ni clientes del AWS SDK o de Redis. Pero el dominio importa clases de `application/` y librerías internas. Las excepciones están en [Desviaciones del estilo](desviaciones.md).

En su estructura, el servicio sigue el estilo hexagonal: los cuatro anillos están separados en paquetes y todas las conexiones con el exterior pasan por puertos del dominio.

Tiene 7 desviaciones comprobadas: 2 de impacto alto, 3 de impacto medio y 2 de impacto bajo.

El detalle de cada una, con su evidencia, está en [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Por dónde recibe trabajo el servicio, a qué servicios llama y en qué colas escribe |
| [Piezas del servicio](contenedores.md) | Qué corre, dónde lee sus datos, en qué cola escribe y de dónde saca la configuración |
| [Organización del código](componentes.md) | Cómo se reparten los paquetes en los anillos hexagonales y por dónde pasa una petición |
| [Desviaciones del estilo](desviaciones.md) | En qué puntos el código no sigue la regla de dependencias del estilo hexagonal, cuánto importa cada uno y dónde está |
| [Datos](datos.md) | Qué lee de Redis y de DynamoDB, y qué guarda la librería en la caché |
| [Integraciones](integraciones.md) | Cada servicio HTTP al que llama y la cola que escribe: para qué, método, URL o nombre, y dónde está el detalle |
