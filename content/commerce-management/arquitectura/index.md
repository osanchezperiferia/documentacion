---
title: Visión general
summary: Qué hace Commerce Management, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace Commerce Management para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle y para saber dónde el código se aparta de su propio orden, porque esos puntos son los que más cuesta cambiar o probar.

## Qué hace el servicio

Commerce Management es la pieza del portal de comercios que guarda la ficha de cada comercio. Registra el comercio y lo actualiza, guarda sus datos de contacto cifrados y maneja su imagen y la imagen de su QR. Valida que el nombre del comercio no tenga palabras bloqueadas y entrega los departamentos, los municipios y los bancos que usan los formularios del portal. Algunas tareas llegan como una petición y se responden al momento; otras llegan como mensajes en una cola: actualizar el perfil, guardar los datos del administrador, activar el QR y guardar el código de comercio.

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 161-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L161-L164), [gradle.properties · 9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/gradle.properties#L9) |
| Framework y versión | Micronaut 3.6.0, con el plugin `io.micronaut.application` 2.0.3. `build.gradle` pide varios módulos en 2.5.11, pero Gradle resuelve 3.6.0, la versión de `micronautVersion` | [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/gradle.properties#L11), [build.gradle · 4](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L4), [build.gradle · 50-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L50-L52) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias (plugin Shadow 6.1.0) y teje los aspectos de la librería interna de log con AspectJ | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2-3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L2-L3), [build.gradle · 41-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L41-L44) |
| Servidor | Netty, el servidor HTTP de Micronaut | [build.gradle · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L29) |
| Base de datos | DynamoDB, con el cliente mejorado del AWS SDK v2 (`dynamodb-enhanced` 2.17.24). Ver [Datos](datos.md) | [build.gradle · 63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L63) |
| Caché | Redis, con Jedis 3.7.0. Ver [Datos](datos.md) | [build.gradle · 68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L68) |
| Almacenamiento de archivos | S3, con el AWS SDK v1 (`aws-java-sdk-s3` 1.12.57), para URL prefirmadas de imágenes | [build.gradle · 59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L59) |
| Mensajería | SQS, leída y escrita con Micronaut JMS (`micronaut-jms-sqs`). Ver [Integraciones](integraciones.md#colas) | [build.gradle · 53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L53), [application.yml · 11-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L11-L13) |
| Configuración | AWS Systems Manager Parameter Store, leído al arrancar bajo una ruta que depende del ambiente | [build.gradle · 66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L66), [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/bootstrap.yml#L6-L13) |
| Pruebas | JUnit 5 con `micronaut-test-junit5` 2.3.7 y Mockito 3.12.4; 112 archivos de prueba en `src/test` | [build.gradle · 108-113](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L108-L113) |
| Calidad | JaCoCo (cobertura mínima por clase en 0.0), PMD 6.21.0 (reglas `errorprone` y `bestpractices`) y Checkstyle | [build.gradle · 5](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L5), [build.gradle · 8-9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L8-L9), [build.gradle · 174-179](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L174-L179), [build.gradle · 188-196](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L188-L196) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de HTTP, de DynamoDB ni de SQS: el centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**). Así se puede cambiar una base de datos o un servicio externo sin tocar el negocio, y probar el negocio sin levantar nada de eso.

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port/` (30 interfaces) e `infraestructure/` con `adapter/` y `entry/points/`. 26 clases de `infraestructure/` implementan un puerto del dominio, por ejemplo [CommerceProfileRepositoryDynamodb.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L29) y [UpdateProductConsumerHttp.java · 46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/product/UpdateProductConsumerHttp.java#L46).

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `infraestructure/entry/points/controller`, `infraestructure/adapter/queue` | Los 6 controladores de la API y los 4 listeners de colas. Reciben la petición o el mensaje y se lo pasan a un handler |
| Aplicación | `application/handler`, `application/factory`, `application/data`, `application/utils`, `application/handler/exception` | Los 23 handlers, uno por caso de uso; las 14 factories, que arman modelos, eventos y mensajes; y los 19 manejadores de excepciones |
| Dominio | `domain/service`, `domain/model`, `domain/port`, `domain/exception`, `domain/util` | Los 34 servicios con la lógica de negocio, los modelos con sus validaciones y los puertos: las interfaces con las que el negocio pide algo al exterior |
| Infraestructura | `infraestructure/adapter` (salvo `queue`), `infraestructure/configuration` | Los adaptadores que implementan los puertos (tablas de DynamoDB, Redis, S3, colas, clientes HTTP, cifrado y librerías internas) y la configuración de AWS y de los clientes |

**Regla de dependencias**: es la regla del estilo hexagonal: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Aplicación ni de Infraestructura, ni librerías de HTTP, de AWS o de Redis. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

El código la cumple en parte: los controladores y los listeners solo llaman a handlers, y los adaptadores de DynamoDB, Redis y S3 están detrás de puertos. Las excepciones están en [Desviaciones del estilo](desviaciones.md).

En su estructura, el servicio sigue el estilo hexagonal: los cuatro anillos están separados en paquetes y la mayoría de las conexiones con el exterior pasan por puertos del dominio.

Tiene 11 desviaciones comprobadas: 5 de impacto alto, 3 de impacto medio y 3 de impacto bajo.

El detalle de cada una, con su evidencia, está en [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Por dónde recibe trabajo el servicio, a qué servicios llama y en qué colas escribe |
| [Piezas del servicio](contenedores.md) | Qué corre, dónde guarda sus datos, qué colas lee y escribe y de dónde saca la configuración |
| [Organización del código](componentes.md) | Cómo se reparten los paquetes en los anillos hexagonales y por dónde pasa una petición |
| [Desviaciones del estilo](desviaciones.md) | En qué puntos el código no sigue la regla de dependencias del estilo hexagonal, cuánto importa cada uno y dónde está |
| [Datos](datos.md) | Qué guarda y qué lee, y qué endpoints y procesos lo hacen |
| [Integraciones](integraciones.md) | Cada servicio HTTP al que llama y cada cola que lee o escribe: para qué, método, URL o nombre, y dónde está el detalle |
