---
title: Visión general
summary: Qué hace QR Management MSC, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace QR Management MSC para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle y para saber dónde el código se aparta de su propio orden, porque esos puntos son los que más cuesta cambiar o probar.

## Qué hace el servicio

QR Management MSC es la pieza del portal de comercios que genera el código QR con el que un comercio cobra. Cuando recibe un mensaje en su cola de generación, pide el QR al servicio de generación, informa cada paso y deja el QR listo para que se guarde en el comercio. Por HTTP responde en qué paso va esa generación y puede pedir un QR al momento. Además entrega URL temporales para cargar y descargar dos documentos PDF del comercio: la tarjeta de exhibición y el comprobante de reversión. El detalle está en [API](../api/index.md) y [Procesos asíncronos](../procesos/index.md).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 169-172](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L169-L172), [gradle.properties · 9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/gradle.properties#L9) |
| Framework y versión | Micronaut 3.6.0, con el plugin `io.micronaut.application` 1.5.3 | [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/gradle.properties#L11), [build.gradle · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L8) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias (plugin Shadow 6.1.0) y teje los aspectos de la librería interna de log con AspectJ | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L2), [build.gradle · 7](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L7), [build.gradle · 37-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L37-L40) |
| Servidor | Netty, el servidor HTTP de Micronaut | [build.gradle · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L26) |
| Base de datos | DynamoDB, con el cliente mejorado del AWS SDK v2 (`dynamodb-enhanced` 2.17.24). Ver [Datos](datos.md) | [build.gradle · 52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L52) |
| Caché | Redis, con Jedis 3.7.0. Ver [Datos](datos.md) | [build.gradle · 85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L85) |
| Archivos | S3, con el AWS SDK v1 (`aws-java-sdk-s3` 1.12.57), solo para firmar URL | [build.gradle · 54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L54) |
| Mensajería | SQS, leída y escrita con Micronaut JMS (`micronaut-jms-sqs`). Ver [Integraciones](integraciones.md#colas) | [build.gradle · 55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L55), [application.yml · 10-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L10-L12) |
| Configuración | AWS Systems Manager Parameter Store, leído al arrancar bajo una ruta que depende del ambiente | [build.gradle · 47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L47), [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L4-L13) |
| Pruebas | JUnit 5 con `micronaut-test-junit5` 2.3.7 y Mockito 3.12.4; 72 archivos de prueba en `src/test` | [build.gradle · 103-111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L103-L111) |
| Calidad | JaCoCo (cobertura mínima por clase en 0.0), PMD 6.21.0 (reglas `errorprone` y `bestpractices`) y Checkstyle | [build.gradle · 3-5](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L3-L5), [build.gradle · 174-179](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L174-L179), [build.gradle · 181-183](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L181-L183), [build.gradle · 185-199](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L185-L199) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de HTTP, de DynamoDB ni de SQS: el centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**). Así se puede cambiar una base de datos o un servicio externo sin tocar el negocio, y probar el negocio sin levantar nada de eso.

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port/` (15 interfaces) e `infraestructure/` con `adapter/` y `entry/points/`. 13 clases de `infraestructure/` implementan un puerto del dominio, por ejemplo [AthQrGenerationConsumer.java · 40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L40) y [QrTraceGenerationRepositoryDynamodb.java · 18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/repository/dynamodb/QrTraceGenerationRepositoryDynamodb.java#L18).

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `infraestructure/entry/points/controller`, `infraestructure/adapter/queue`, `infraestructure/configuration/events` | Los 3 controladores de la API, el listener de la cola de generación y el filtro del `traceId`. Reciben la petición o el mensaje y se lo pasan a un handler |
| Aplicación | `application/handler`, `application/factory`, `application/data`, `application/handler/exception` | Los 7 handlers, uno por caso de uso; las 8 factories, que arman cabeceras, bodies y modelos; y los 12 archivos de manejo de excepciones |
| Dominio | `domain/service`, `domain/model`, `domain/port`, `domain/exception`, `domain/validation`, `domain/util` | Los 16 servicios con la lógica de negocio, los modelos y los puertos: las interfaces con las que el negocio pide algo al exterior |
| Infraestructura | `infraestructure/adapter` (salvo `queue`), `infraestructure/configuration` | Los adaptadores que implementan los puertos (clientes HTTP, DynamoDB, Redis, S3, cifrado y librerías internas) y la configuración de AWS y de los clientes |

**Regla de dependencias**: es la regla del estilo hexagonal: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Aplicación ni de Infraestructura, ni librerías de HTTP, de AWS o de Redis, y Aplicación no debe depender de detalles de Infraestructura. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

El código la cumple en parte: ningún handler de `application/handler` importa clases de `infraestructure/`, y la mayoría de las llamadas al exterior pasan por puertos. Las excepciones están en [Desviaciones del estilo](desviaciones.md).

Tiene 11 desviaciones comprobadas: 4 de impacto alto, 5 de impacto medio y 2 de impacto bajo.

El detalle de cada una, con su evidencia, está en [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Por dónde recibe trabajo el servicio, a qué servicios llama y en qué cola escribe |
| [Piezas del servicio](contenedores.md) | Qué corre, dónde guarda sus datos, qué colas lee y escribe y de dónde saca la configuración |
| [Organización del código](componentes.md) | Cómo se reparten los paquetes en los anillos hexagonales y por dónde pasa una petición |
| [Desviaciones del estilo](desviaciones.md) | En qué puntos el código no sigue la regla de dependencias del estilo hexagonal, cuánto importa cada uno y dónde está |
| [Datos](datos.md) | Qué guarda y qué lee, y qué endpoints y procesos lo hacen |
| [Integraciones](integraciones.md) | Cada servicio HTTP al que llama y cada cola que lee o escribe: para qué, método, URL o nombre, y dónde está el detalle |
