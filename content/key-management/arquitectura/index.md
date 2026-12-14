---
title: Visión general
summary: Qué hace Key Management, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace Key Management para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle y para saber dónde el código se aparta de su propio orden.

## Qué hace el servicio

Key Management es la pieza del portal de comercios que maneja las llaves con las que un comercio recibe pagos. Inscribe, consulta, actualiza, elimina, bloquea y suspende la llave del comercio en el servicio de llaves. Pide al banco del comercio sugerencias de llave y le avisa la llave elegida. Guarda si una persona aceptó los términos de la llave y un registro de trazabilidad. Todo llega como una petición HTTP y se responde al momento; el servicio no lee colas. El detalle está en [API](../api/index.md).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 142-145](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L142-L145), [gradle.properties · 9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/gradle.properties#L9) |
| Framework y versión | Micronaut 3.6.0, con el plugin `io.micronaut.application` 1.5.3 | [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/gradle.properties#L11), [build.gradle · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L8) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias (plugin Shadow 6.1.0) y teje los aspectos de la librería interna de log con AspectJ | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L2), [build.gradle · 7](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L7), [build.gradle · 34-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L34-L37), [build.gradle · 104-106](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L104-L106) |
| Servidor | Netty, el servidor HTTP de Micronaut | [build.gradle · 23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L23) |
| Base de datos | DynamoDB, con el cliente mejorado del AWS SDK v2 (`dynamodb-enhanced` 2.17.24). Ver [Datos](datos.md) | [build.gradle · 61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L61) |
| Configuración | AWS Systems Manager Parameter Store, leído al arrancar bajo una ruta que depende del ambiente. El certificado de los bancos sale de S3 | [build.gradle · 56-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L56-L58), [bootstrap.yml · 7-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/bootstrap.yml#L7-L14) |
| Pruebas | JUnit 5 con `micronaut-test-junit5` 2.3.7 y Mockito 3.12.4; 54 archivos Java en `src/test` | [build.gradle · 88-94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L88-L94) |
| Calidad | JaCoCo (cobertura mínima por clase en 0.0), PMD 6.21.0 (reglas `errorprone` y `bestpractices`) y Checkstyle | [build.gradle · 3-5](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L3-L5), [build.gradle · 147-156](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L147-L156), [build.gradle · 159-173](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L159-L173) |

No usa caché ni colas: `build.gradle` no trae clientes de Redis ni de mensajería.

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de HTTP ni de DynamoDB. El centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**).

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port/` (15 interfaces) e `infraestructure/` con `adapter/` y `entry/points/`. 14 clases de `infraestructure/` implementan un puerto del dominio, por ejemplo [EnrollmentConsumerHttp.java · 16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/EnrollmentConsumerHttp.java#L16) y [SaveTermsDynamoRepository.java · 17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L17).

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `infraestructure/entry/points/controller`, `infraestructure/configuration/events` | Los 4 controladores de la API y el filtro del `traceId`. Reciben la petición y se la pasan a un handler |
| Aplicación | `application/handler`, `application/factory`, `application/strategy` | Los 13 handlers, uno por endpoint; las 7 factories, que arman cabeceras y bodies; y las 5 estrategias por banco con su selector |
| Dominio | `domain/service`, `domain/model`, `domain/port`, `domain/utils`, `domain/validation`, `domain/exception` | Los 9 servicios, los modelos, los puertos y el soporte de las llamadas a los servicios de llaves |
| Infraestructura | `infraestructure/adapter`, `infraestructure/configuration` (salvo `events`) | Los adaptadores que implementan los puertos (clientes HTTP, tablas de DynamoDB y hash) y la configuración de AWS y de los clientes |

**Regla de dependencias**: es la regla del estilo hexagonal: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Aplicación ni de Infraestructura, ni librerías de HTTP o de AWS, y Aplicación no debe depender de detalles de Infraestructura. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

El código la cumple en parte: ningún puerto de `domain/port` usa clases de infraestructura, y ningún handler importa clases de `infraestructure/`. Las excepciones están en [Desviaciones del estilo](desviaciones.md).

En su estructura, el servicio sigue el estilo hexagonal: los cuatro anillos están separados en paquetes y la mayoría de las conexiones con el exterior pasan por puertos del dominio.

Tiene 6 desviaciones comprobadas: 2 de impacto alto, 2 de impacto medio y 2 de impacto bajo.

El detalle de cada una, con su evidencia, está en [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Por dónde recibe trabajo el servicio y a qué servicios llama |
| [Piezas del servicio](contenedores.md) | Qué corre, dónde guarda sus datos y de dónde saca la configuración y el certificado |
| [Organización del código](componentes.md) | Cómo se reparten los paquetes en los anillos hexagonales y por dónde pasa una petición |
| [Desviaciones del estilo](desviaciones.md) | En qué puntos el código no sigue la regla de dependencias, cuánto importa cada uno y dónde está |
| [Datos](datos.md) | Qué guarda y qué lee, y qué endpoints lo hacen |
| [Integraciones](integraciones.md) | Cada servicio HTTP al que llama: para qué, método, URL y dónde está el detalle |
