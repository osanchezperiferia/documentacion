---
title: Visión general
summary: Qué hace Legal Matter, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace Legal Matter para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle. También dice dónde el código se aparta de su propio orden, porque esos puntos son los que más cuesta cambiar o probar.

## Qué hace el servicio

Legal Matter es la pieza del portal que deja constancia de que una persona aceptó un texto legal. Recibe la aceptación de los términos del portal o de los del QR, comprueba la fecha y, en los del portal, la versión. Después cifra el número de documento y guarda la aceptación con la fecha, la versión y la ruta del texto. De los términos del portal también deja un evento de analítica. Nunca consulta, cambia ni borra una aceptación guardada. El detalle está en [API](../api/index.md).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 149-152](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L149-L152), [gradle.properties · 9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/gradle.properties#L9) |
| Framework y versión | Micronaut 3.6.0, con el plugin `io.micronaut.application` 1.5.3 | [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/gradle.properties#L11), [build.gradle · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L8) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias (plugin Shadow 6.1.0) y teje los aspectos de la librería interna de log con AspectJ | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L2), [build.gradle · 7](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L7), [build.gradle · 37-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L37-L40), [build.gradle · 107-109](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L107-L109) |
| Servidor | Netty, el servidor HTTP de Micronaut | [build.gradle · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L26) |
| Base de datos | DynamoDB, con el cliente mejorado del AWS SDK v2 (`dynamodb-enhanced`). `build.gradle` pide 2.17.24 y Gradle resuelve 2.17.244, por la plataforma de Micronaut. Ver [Datos](datos.md) | [build.gradle · 52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L52) |
| Caché | No usa. `build.gradle` declara Jedis 3.2.0, pero ningún código lo importa | [build.gradle · 57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L57) |
| Mensajería | SQS, solo para escribir, con Micronaut JMS (`micronaut-jms-sqs`) y la librería interna de analítica. Ver [Integraciones](integraciones.md#colas) | [build.gradle · 58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L58), [build.gradle · 63-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L63-L65), [application.yml · 11-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/application.yml#L11-L13) |
| Trazas | SDK de AWS X-Ray 2.11.0. El código prepara una traza, pero no llega a enviarla. Ver [Integraciones](integraciones.md#otros) | [build.gradle · 70-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L70-L73) |
| Configuración | AWS Systems Manager Parameter Store, leído al arrancar bajo una ruta que depende del ambiente | [build.gradle · 47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L47), [bootstrap.yml · 7-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/bootstrap.yml#L7-L14) |
| Pruebas | JUnit 5 con `micronaut-test-junit5` 2.3.7 y Mockito 3.12.4; 10 archivos de prueba en `src/test` | [build.gradle · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L27), [build.gradle · 93-97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L93-L97), [build.gradle · 118-120](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L118-L120) |
| Calidad | JaCoCo (cobertura mínima por clase en 0.0), PMD 6.21.0 (reglas `errorprone` y `bestpractices`) y Checkstyle | [build.gradle · 3-5](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L3-L5), [build.gradle · 158-167](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L158-L167), [build.gradle · 170-184](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L170-L184) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de HTTP, de DynamoDB ni de SQS. El centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**). Así se puede cambiar la base de datos sin tocar el negocio, y probar el negocio sin levantarla.

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port/` e `infraestructure/` con `adapter/` y `entry/points/`. Cinco clases de `infraestructure/` implementan un puerto del dominio, por ejemplo [PortalTermsDynamoRepository.java · 33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/PortalTermsDynamoRepository.java#L33) y [RSAEncryptionLibrary.java · 19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/cipher/RSAEncryptionLibrary.java#L19).

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `infraestructure/entry/points/controller` | Los 2 controladores de la API. Reciben la petición y se la pasan a un handler |
| Aplicación | `application/handler`, `application/mapper`, `application/data`, `application/exception`, `application/utils`, `application/constant` | Los 2 handlers, uno por tipo de términos; los 2 mappers, que convierten el body en un modelo; y los 4 manejadores de excepciones |
| Dominio | `domain/service`, `domain/model`, `domain/port`, `domain/validator`, `domain/exception` | El servicio que cifra y guarda, los modelos, la validación de versión y fecha, y los puertos: las interfaces con las que el negocio pide algo al exterior |
| Infraestructura | `infraestructure/adapter`, `infraestructure/configuration` | Los adaptadores de DynamoDB, cifrado y analítica, las filas de las tablas y la configuración de AWS |

**Regla de dependencias**: es la regla del estilo hexagonal: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Aplicación ni de Infraestructura, y Aplicación no debe depender de detalles de Infraestructura. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

En su estructura, el servicio sigue el estilo hexagonal: los cuatro anillos están separados en paquetes, y las tablas, el cifrado y la analítica pasan por puertos del dominio.

Tiene 7 desviaciones comprobadas: ninguna de impacto alto, 5 de impacto medio y 2 de impacto bajo.

El detalle de cada una, con su evidencia, está en [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Por dónde recibe trabajo el servicio y a qué sistemas envía datos |
| [Piezas del servicio](contenedores.md) | Qué corre, dónde guarda sus datos, en qué cola escribe y de dónde saca la configuración |
| [Organización del código](componentes.md) | Cómo se reparten los paquetes en los anillos hexagonales y por dónde pasa una petición |
| [Desviaciones del estilo](desviaciones.md) | En qué puntos el código no sigue la regla de dependencias del estilo hexagonal, cuánto importa cada uno y dónde está |
| [Datos](datos.md) | Qué guarda, qué endpoint lo escribe y qué significa cada atributo |
| [Integraciones](integraciones.md) | La cola en la que escribe y los demás sistemas que usa: para qué, con qué nombre y dónde está el detalle |
