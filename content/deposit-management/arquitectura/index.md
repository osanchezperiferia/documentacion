---
title: Visión general
summary: Qué hace Deposit Management, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace Deposit Management para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle y para saber dónde el código se aparta de su propio orden, porque esos puntos son los que más cuesta cambiar o probar.

## Qué hace el servicio

Deposit Management inscribe en DALE al usuario del portal como persona natural. La inscripción va en tres pasos que pide el cliente de la API. Primero el usuario acepta los términos y DALE le envía un código al correo. Después valida ese código y DALE le envía otro al celular. Al final valida el segundo código y la inscripción termina.

Los datos de la persona no llegan en la petición: el servicio los toma de la caché del usuario y del comercio. Cada código equivocado o reenviado suma un intento; al llegar al límite, la inscripción del comercio queda bloqueada. Algunos pasos envían un evento de analítica a una cola.

Además consulta en DALE un usuario por su celular y pregunta a DALE si el usuario del portal ya tiene producto. Todo ocurre dentro de la petición; el servicio no lee colas. El detalle está en [API](../api/index.md).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 149-152](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L149-L152), [gradle.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/gradle.properties#L3) |
| Framework y versión | Micronaut 3.6.0, con el plugin `io.micronaut.library` 1.3.2 y el plugin `application` | [gradle.properties · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/gradle.properties#L2), [build.gradle · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L3), [build.gradle · 5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L5) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias (plugin Shadow 6.1.0) | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L2), [build.gradle · 23-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L23-L25) |
| Servidor | Netty, el servidor HTTP de Micronaut | [build.gradle · 28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L28) |
| Cliente HTTP | El cliente HTTP de Micronaut, con certificado de cliente, pool y grupo de hilos propios para DALE | [HttpClientDaleConfiguration.java · 19-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/dale/HttpClientDaleConfiguration.java#L19-L89), [build.gradle · 41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L41) |
| Base de datos | DynamoDB, solo a través de librerías internas: la tabla de intentos, la de datos volátiles y la de comercios. Ver [Datos](datos.md) | [build.gradle · 55-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L55-L57), [Application.java · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L22) |
| Caché | Redis, solo a través de la librería de Redis, que usa Jedis 3.7.0. Ver [Datos](datos.md) | [build.gradle · 53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L53), [build.gradle · 68-70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L68-L70) |
| Mensajería | SQS, con Micronaut JMS y la librería de analítica: solo escribe eventos | [build.gradle · 67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L67), [build.gradle · 71-73](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L71-L73), [application.yml · 18-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/application.yml#L18-L20) |
| Archivos | S3, de donde baja el certificado del cliente HTTP | [build.gradle · 49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L49), [SslConfig.java · 35-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/ssl/SslConfig.java#L35-L39) |
| Configuración | AWS Systems Manager Parameter Store, leído al arrancar bajo una ruta que depende del ambiente | [build.gradle · 48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L48), [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/bootstrap.yml#L6-L13) |
| Pruebas | JUnit 5 con Mockito (`mockito-inline` 4.3.1); 57 archivos Java en `src/test` | [build.gradle · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L29), [build.gradle · 79-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L79-L80), [gradle.properties · 20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/gradle.properties#L20) |
| Calidad | JaCoCo, con cobertura mínima por clase en 0.0 | [build.gradle · 4](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L4), [build.gradle · 89-103](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L89-L103) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de HTTP, de Redis ni de DynamoDB. El centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**). Así se puede cambiar un servicio externo sin tocar el negocio, y probar el negocio sin levantar nada de eso.

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port/api` (3 puertos de entrada) y `domain/port/spi` (7 puertos de salida), e `infrastructure/` con `adapter/` y `provider/`. Por ejemplo, [UserCacheAdapter.java · 18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/portal/UserCacheAdapter.java#L18) implementa `UserCacheIntegrationPort` y [EnrollmentIntegrationHttpAdapter.java · 24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dale/EnrollmentIntegrationHttpAdapter.java#L24) implementa `EnrollmentIntegrationPort`.

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `application/controller` | Los dos controladores de la API. Reciben la petición y se la pasan al handler |
| Aplicación | `application/handler`, `application/validate`, `application/mapper`, `application/data` | Los handlers de cada caso de uso, la validación del body de la inscripción y las clases de la petición y la respuesta |
| Dominio | `domain/service`, `domain/model`, `domain/port`, `domain/exception`, `domain/mapper`, `domain/validator`, `domain/constant`, `domain/util` | Los servicios de inscripción, de usuario, de existencia, de ciudades y de analítica, los modelos, los puertos, las validaciones y los manejadores de excepciones |
| Infraestructura | `infrastructure/adapter`, `infrastructure/provider`, `infrastructure/data`, `infrastructure/mapper`, `infrastructure/configuration` | Los adaptadores de los puertos, el cliente HTTP de DALE, el acceso a Redis y a la cola por las librerías, el cuerpo de las llamadas a DALE y la configuración |

**Regla de dependencias**: es la regla del estilo hexagonal: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Aplicación ni de Infraestructura, ni librerías de HTTP, de AWS o de Redis. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

El código no la cumple en varios puntos: el dominio importa clases de `application/` y de `infrastructure/`, y usa librerías internas que hablan con DynamoDB sin un puerto en medio. Las excepciones están en [Desviaciones del estilo](desviaciones.md).

En su estructura, el servicio sigue el estilo hexagonal: los anillos están separados en paquetes. Pero la inscripción arma en el dominio el cuerpo de DALE, la búsqueda de ciudades usa el adaptador sin su puerto y los intentos van directo a la librería.

Tiene 9 desviaciones comprobadas: 3 de impacto alto, 3 de impacto medio y 3 de impacto bajo.

El detalle de cada una, con su evidencia, está en [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Por dónde recibe trabajo el servicio y a qué servicios llama |
| [Piezas del servicio](contenedores.md) | Qué corre, dónde lee y guarda sus datos, a qué cola escribe y de dónde saca la configuración |
| [Organización del código](componentes.md) | Cómo se reparten los paquetes en los anillos hexagonales y por dónde pasa una petición |
| [Desviaciones del estilo](desviaciones.md) | En qué puntos el código no sigue la regla de dependencias del estilo hexagonal, cuánto importa cada uno y dónde está |
| [Datos](datos.md) | Qué lee de Redis y qué lee y escribe en DynamoDB |
| [Integraciones](integraciones.md) | Cada servicio HTTP al que llama, la cola a la que escribe y el certificado que baja de S3: para qué, cómo y dónde está el detalle |
