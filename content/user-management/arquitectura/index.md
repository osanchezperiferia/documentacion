---
title: Visión general
summary: Qué hace User Management, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace User Management para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle y para saber dónde el código se aparta de su propio orden.

## Qué hace el servicio

User Management es la pieza del portal de comercios que maneja los perfiles de sus usuarios. Cada perfil dice quién es la persona, a qué comercio pertenece, qué rol tiene y si ya ingresó por primera vez.

Al registrar un usuario, genera una contraseña inicial y un alias, crea al usuario en dos servicios externos y guarda el perfil. Después pide un correo con esos datos. Si es el administrador de un comercio, también registra el comercio. Aparte, busca los datos de una persona natural o jurídica en servicios externos.

Todo llega como una petición HTTP y se responde al momento; el servicio no lee colas. El detalle está en [API](../api/index.md).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 150-153](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L150-L153), [gradle.properties · 9](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/gradle.properties#L9) |
| Framework y versión | Micronaut 3.6.0, con el plugin `io.micronaut.application` 1.5.3 | [gradle.properties · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/gradle.properties#L11), [build.gradle · 8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L8) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias (plugin Shadow 6.1.0) y teje los aspectos de la librería interna de log con AspectJ | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L2), [build.gradle · 7](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L7), [build.gradle · 34-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L34-L37), [build.gradle · 111-113](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L111-L113) |
| Servidor | Netty, el servidor HTTP de Micronaut | [build.gradle · 23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L23) |
| Base de datos | DynamoDB, con el cliente mejorado del AWS SDK v2 (`dynamodb-enhanced` 2.17.24). Ver [Datos](datos.md) | [build.gradle · 65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L65) |
| Redis | Jedis 3.7.0, para el bloqueo por intentos. Ver [Datos](datos.md#bloqueo-por-intentos) | [build.gradle · 47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L47) |
| Mensajería | Micronaut JMS sobre SQS, con `aws-java-sdk-sqs` 1.12.500. Solo escribe | [build.gradle · 54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L54), [build.gradle · 67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L67) |
| Configuración | AWS Systems Manager Parameter Store, leído al arrancar bajo una ruta que depende del ambiente. Los certificados salen de S3 | [build.gradle · 60-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L60-L62), [bootstrap.yml · 7-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/bootstrap.yml#L7-L14) |
| Pruebas | JUnit 5 con `micronaut-test-junit5` 2.3.7 y Mockito 3.12.4; 48 archivos Java en `src/test` | [build.gradle · 94-101](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L94-L101) |
| Calidad | JaCoCo (cobertura mínima por clase en 0.0), PMD 6.21.0 (reglas `errorprone` y `bestpractices`) y Checkstyle | [build.gradle · 3-5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L3-L5), [build.gradle · 155-164](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L155-L164), [build.gradle · 167-175](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L167-L175) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de HTTP, de DynamoDB ni de colas. El centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**).

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port/` (15 puertos y `StateEntity`, la interfaz de los códigos de error) e `infraestructure/` con `adapter/` y `entry/`. Nueve clases de `infraestructure/adapter` implementan un puerto del dominio, por ejemplo [UserProfileDynamoRepository.java · 18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L18) y [NaturalPersonConsumerHttp.java · 27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/naturalPerson/NaturalPersonConsumerHttp.java#L27). Los otros seis puertos los implementa Micronaut a partir de sus anotaciones, por ejemplo [SDSSignUpApi.java · 9-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/SDSSignUpApi.java#L9-L13).

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `infraestructure/entry`, `infraestructure/configuration/events` | Los 3 controladores de la API y el filtro del `traceId`. Reciben la petición y se la pasan a un handler |
| Aplicación | `application/handler`, `application/factory`, `application/strategy` | Los 13 handlers y el orquestador del registro; las 10 factories, que arman cabeceras, cuerpos y perfiles; y la interfaz con la que cambia el registro según el tipo de usuario |
| Dominio | `domain/service`, `domain/model`, `domain/port`, `domain/constant`, `domain/exception` | Los 6 servicios, los modelos, los puertos, las constantes y las excepciones |
| Infraestructura | `infraestructure/adapter`, `infraestructure/configuration` (salvo `events`) | Los adaptadores que implementan los puertos y la configuración de SQS, de S3 y de los clientes HTTP |

**Regla de dependencias**: es la regla del estilo hexagonal: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Aplicación ni de Infraestructura, ni librerías de HTTP o de AWS. Aplicación no debe depender de detalles de Infraestructura. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

El código la cumple en parte: ninguna clase del dominio importa clases de `infraestructure/`, y los controladores solo llaman a handlers. Las excepciones están en [Desviaciones del estilo](desviaciones.md).

En su estructura, el servicio sigue el estilo hexagonal: los cuatro anillos están separados en paquetes y casi todas las conexiones con el exterior pasan por puertos del dominio.

Tiene 7 desviaciones comprobadas: 1 de impacto alto, 4 de impacto medio y 2 de impacto bajo.

El detalle de cada una, con su evidencia, está en [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Por dónde recibe trabajo el servicio, a qué servicios llama y en qué colas escribe |
| [Piezas del servicio](contenedores.md) | Qué corre, dónde guarda sus datos y de dónde saca la configuración y los certificados |
| [Organización del código](componentes.md) | Cómo se reparten los paquetes en los anillos hexagonales y por dónde pasa una petición |
| [Desviaciones del estilo](desviaciones.md) | En qué puntos el código no sigue la regla de dependencias, cuánto importa cada uno y dónde está |
| [Datos](datos.md) | Qué guarda y qué lee, y qué endpoints lo hacen |
| [Integraciones](integraciones.md) | Cada servicio HTTP al que llama y cada cola en la que escribe: para qué, dirección y dónde está el detalle |
