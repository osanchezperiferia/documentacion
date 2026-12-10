---
title: Visión general
summary: Qué hace QR Management, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace QR Management para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle y para saber dónde el código se aparta de su propio orden, porque esos puntos son los que más cuesta cambiar o probar.

## Qué hace el servicio

QR Management es la pieza del portal de comercios que se encarga del QR con el que un comercio cobra. Inscribe al comercio para que tenga su QR de cobro: valida que el comercio exista y esté habilitado, registra sus llaves y su cuenta, y deja pedida la generación del QR. Registra y actualiza las sucursales del comercio. Atiende las devoluciones del QR y avisa por correo. Recibe los errores de QR que reporta el comercio y los guarda para soporte. Algunas de estas tareas llegan como una petición y se responden al momento; la inscripción y la devolución llegan como mensajes en una cola y el servicio va informando su avance. El detalle está en [API](../api/index.md) y [Procesos asíncronos](../procesos/index.md).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 177-180](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L177-L180), [gradle.properties · 9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/gradle.properties#L9) |
| Framework y versión | Micronaut 3.6.0, con el plugin `io.micronaut.application` 1.5.3 | [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/gradle.properties#L11), [build.gradle · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L8) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias (plugin Shadow 6.1.0) y teje los aspectos de la librería interna de log con AspectJ | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2-3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L2-L3), [build.gradle · 38-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L38-L41), [build.gradle · 128-130](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L128-L130) |
| Servidor | Netty, el servidor HTTP de Micronaut | [build.gradle · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L27) |
| Base de datos | DynamoDB, con el cliente mejorado del AWS SDK v2 (`dynamodb-enhanced` 2.17.24). Ver [Datos](datos.md) | [build.gradle · 52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L52) |
| Caché | Redis, con Jedis 3.7.0. Ver [Datos](datos.md) | [build.gradle · 55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L55) |
| Mensajería | SQS, leída y escrita con Micronaut JMS (`micronaut-jms-sqs`). Ver [Integraciones](integraciones.md#colas) | [build.gradle · 58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L58), [application.yml · 10-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L10-L12) |
| Configuración | AWS Systems Manager Parameter Store, leído al arrancar bajo una ruta que depende del ambiente | [build.gradle · 54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L54), [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/bootstrap.yml#L6-L13) |
| Pruebas | JUnit 5 con `micronaut-test-junit5` 2.3.7 y Mockito 5.7.0; 154 archivos de prueba en `src/test` | [build.gradle · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L28), [build.gradle · 114-119](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L114-L119), [build.gradle · 139-141](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L139-L141) |
| Calidad | JaCoCo (cobertura mínima por clase en 0.0), PMD 6.21.0 (reglas `errorprone` y `bestpractices`) y Checkstyle | [build.gradle · 4-6](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L4-L6), [build.gradle · 182-191](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L182-L191), [build.gradle · 193-207](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L193-L207) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de HTTP, de DynamoDB ni de SQS: el centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**). Así se puede cambiar una base de datos o un servicio externo sin tocar el negocio, y probar el negocio sin levantar nada de eso.

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port/` (35 interfaces) e `infraestructure/` con `adapter/` y `entry/points/`. 31 clases de `infraestructure/` implementan un puerto del dominio, por ejemplo [BranchProfileDynamoRepository.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L21) y [RegisterBranchConsumerHttp.java · 33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L33).

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `infraestructure/entry/points/controller`, `infraestructure/adapter/queue`, `infraestructure/configuration/events` | Los 9 controladores de la API, los 3 listeners de colas (uno inactivo) y el filtro del `traceId`. Reciben la petición o el mensaje y se lo pasan a un handler |
| Aplicación | `application/handler`, `application/factory`, `application/data`, `application/utils`, `application/handler/exception` | Los 20 handlers, uno por caso de uso; las 35 factories, que arman cabeceras, bodies, filas y respuestas; y los manejadores de excepciones |
| Dominio | `domain/service`, `domain/model`, `domain/port`, `domain/exception`, `domain/validation`, `domain/constant`, `domain/util` | Los 31 servicios con la lógica de negocio, los modelos y los puertos: las interfaces con las que el negocio pide algo al exterior |
| Infraestructura | `infraestructure/adapter` (salvo `queue`), `infraestructure/configuration` | Los adaptadores que implementan los puertos (clientes HTTP, tablas de DynamoDB, Redis, cifrado, colas, librerías internas) y la configuración de AWS y de los clientes |

**Regla de dependencias**: es la regla del estilo hexagonal: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Aplicación ni de Infraestructura, ni librerías de HTTP, de AWS o de Redis, y Aplicación no debe depender de detalles de Infraestructura. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

El código la cumple en parte: ninguna clase de `domain/` importa `io.micronaut.http` ni clientes del AWS SDK, y ningún handler de `application/handler` importa clases de `infraestructure/`. Las excepciones están en [Desviaciones del estilo](desviaciones.md).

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
