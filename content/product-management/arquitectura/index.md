---
title: Visión general
summary: Qué hace Product Management, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace Product Management para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle. También dice dónde el código se aparta de su propio orden, porque esos puntos son los que más cuesta cambiar o probar.

## Qué hace el servicio

Product Management es la pieza del portal de comercios que sabe qué productos de cobro tiene cada comercio. Un comercio puede tener QR, link de pagos, pasarela de pagos y micrositios. De cada producto guarda el modelo con que opera (agregador o gateway), el estado (solicitado, vinculado o activo) y los medios de pago que acepta. Registra un producto nuevo, entrega la lista de productos del comercio y cambia un producto que ya existe. Esas tres tareas llegan como peticiones y se responden al momento. Además, recibe por una cola cambios de varios productos a la vez. Cuando un producto queda en un estado configurado, pide un correo de aviso al comercio. Cada registro o cambio deja un evento de analítica. El detalle está en [API](../api/index.md) y [Procesos asíncronos](../procesos/index.md).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [gradle.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/gradle.properties#L3), [build.gradle · 159-162](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L159-L162) |
| Framework y versión | Micronaut 3.6.1, con el plugin `io.micronaut.library` 1.3.2 y el plugin `application` de Gradle | [gradle.properties · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/gradle.properties#L2), [build.gradle · 3-5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L3-L5) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias (plugin Shadow 6.1.0) y teje los aspectos de la librería interna de log con AspectJ | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L2), [build.gradle · 7](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L7), [build.gradle · 40-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L40-L43) |
| Servidor | Netty, el servidor HTTP de Micronaut | [build.gradle · 30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L30), [build.gradle · 49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L49) |
| Base de datos | DynamoDB, con `DynamoDBMapper` del AWS SDK v1 (`aws-java-sdk-dynamodb` 1.12.125). Ver [Datos](datos.md) | [build.gradle · 55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L55), [AwsConfiguration.java · 30-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L30-L45) |
| Caché | Redis, a través de la librería interna `dale-portal-lib-redis-utilities`. Ver [Datos](datos.md) | [build.gradle · 85](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L85), [UserCacheImpl.java · 26-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L26-L40) |
| Mensajería | SQS: lee una cola con Micronaut JMS (`micronaut-jms-sqs`) y escribe en dos más a través de librerías internas. Ver [Integraciones](integraciones.md#colas) | [build.gradle · 56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L56), [application.yml · 21-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/resources/application.yml#L21-L23) |
| Configuración | AWS Systems Manager Parameter Store, leído al arrancar bajo una ruta que depende del ambiente | [build.gradle · 54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L54), [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/resources/bootstrap.yml#L4-L13) |
| Pruebas | JUnit 5 (`testRuntime("junit5")`) y Mockito; 24 clases de prueba con 84 pruebas en `src/test` | [build.gradle · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L31), [build.gradle · 91-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L91-L92), [build.gradle · 140-143](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L140-L143) |
| Calidad | JaCoCo, con cobertura mínima por clase en 0.0 | [build.gradle · 4](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L4), [build.gradle · 124-138](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L124-L138) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de HTTP, de DynamoDB ni de SQS. El centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**). Así se puede cambiar una base de datos o un servicio externo sin tocar el negocio, y probar el negocio sin levantar nada de eso.

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port/api` y `domain/port/spi` (8 interfaces) e `infrastructure/` con `adapter/` y `provider/`. Las 6 clases de `infrastructure/adapter` implementan un puerto del dominio, por ejemplo [ProductManagementIntegrationAdapter.java · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductManagementIntegrationAdapter.java#L21) y [UserCacheAdapter.java · 18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/UserCacheAdapter.java#L18).

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `application/controller`, `application/jms` | El controlador de la API y el listener de la cola. Reciben la petición o el mensaje y se lo pasan al handler o al servicio |
| Aplicación | `application/handler`, `application/mapper`, `application/data` | El handler, que arma las cabeceras y el producto y llama al dominio; los mappers, y las clases de la petición y la respuesta |
| Dominio | `domain/service`, `domain/model`, `domain/port`, `domain/validator`, `domain/constant`, `domain/exception`, `domain/util` | Los servicios con la lógica de negocio, los modelos con sus validaciones y los puertos: las interfaces con las que el negocio pide algo al exterior |
| Infraestructura | `infrastructure/adapter`, `infrastructure/provider`, `infrastructure/configuration` | Los adaptadores que implementan los puertos, los proveedores que hablan con DynamoDB, Redis, Parameter Store y la cola de notificaciones, y la configuración de AWS |

**Regla de dependencias**: es la regla del estilo hexagonal: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Aplicación ni de Infraestructura, ni librerías de HTTP o de AWS. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

El código la cumple en parte: ninguna clase de `domain/` importa clases de `infrastructure/` ni clientes del AWS SDK. Pero el dominio sí usa la respuesta HTTP de Micronaut y clases de `application/`. Las excepciones están en [Desviaciones del estilo](desviaciones.md).

En su estructura, el servicio sigue el estilo hexagonal: los cuatro anillos están separados en paquetes y todas las conexiones con el exterior pasan por puertos del dominio.

Tiene 9 desviaciones comprobadas: 3 de impacto alto, 2 de impacto medio y 4 de impacto bajo.

El detalle de cada una, con su evidencia, está en [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Por dónde recibe trabajo el servicio y con qué sistemas habla |
| [Piezas del servicio](contenedores.md) | Qué corre, dónde guarda sus datos, qué colas lee y escribe y de dónde saca la configuración |
| [Organización del código](componentes.md) | Cómo se reparten los paquetes en los anillos hexagonales y por dónde pasa una petición |
| [Desviaciones del estilo](desviaciones.md) | En qué puntos el código no sigue la regla de dependencias del estilo hexagonal, cuánto importa cada uno y dónde está |
| [Datos](datos.md) | Qué guarda y qué lee, y qué endpoints y procesos lo hacen |
| [Integraciones](integraciones.md) | Cada cola que lee o escribe y cada sistema que usa: para qué, nombre y dónde está el detalle |
