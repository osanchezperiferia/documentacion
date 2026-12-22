---
title: Visión general
summary: Qué hace Terms Conditions Data Treatment, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace Terms Conditions Data Treatment para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle y para saber dónde el código se aparta de su propio orden, porque esos puntos son los que más cuesta cambiar o probar.

## Qué hace el servicio

Un comercio debe aceptar los textos legales, como los términos y condiciones o el tratamiento de datos. El servicio responde cuál es la versión vigente de cada texto y guarda la aceptación, con una huella firmada de quién aceptó, cuándo y desde dónde. Solo admite la versión vigente. El detalle está en [API](../api/index.md).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 155-158](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L155-L158), [gradle.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/gradle.properties#L3) |
| Framework y versión | Micronaut 3.6.1, con el plugin `io.micronaut.library` 1.3.2 y el plugin `application` | [gradle.properties · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/gradle.properties#L2), [build.gradle · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L3), [build.gradle · 5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L5) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias (plugin Shadow 6.1.0) | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L2), [build.gradle · 23-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L23-L25) |
| Servidor | Netty, el servidor HTTP de Micronaut | [build.gradle · 28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L28), [build.gradle · 42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L42) |
| Base de datos | DynamoDB, con `DynamoDBMapper` del AWS SDK v1. Ver [Datos](datos.md) | [build.gradle · 58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L58), [TermsConditionsPersistenceImpl.java · 33-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L33-L37) |
| Caché | Redis, a través de la librería interna `dale-portal-lib-redis-utilities`. Solo lee | [build.gradle · 85-87](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L85-L87), [UserCacheImpl.java · 24-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/redis/impl/UserCacheImpl.java#L24-L37) |
| Mensajería | SQS con Micronaut JMS, a través de la librería interna de analítica. Solo escribe | [build.gradle · 64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L64), [build.gradle · 82-84](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L82-L84), [SqsClientFactory.java · 28-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/queue/SqsClientFactory.java#L28-L38) |
| Configuración | AWS Systems Manager Parameter Store, al arrancar | [build.gradle · 57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L57), [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/bootstrap.yml#L6-L13) |
| Pruebas | JUnit 5 con Mockito; 18 clases de prueba en `src/test` | [build.gradle · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L29), [build.gradle · 61-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L61-L63), [build.gradle · 115-117](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L115-L117) |
| Calidad | JaCoCo, con cobertura mínima por clase en 0.0 | [build.gradle · 4](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L4), [build.gradle · 119-133](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L119-L133) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de HTTP, de Redis ni de DynamoDB. El centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**). Así se puede cambiar dónde se guarda la aceptación sin tocar el negocio, y probar el negocio sin levantar nada de eso.

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port/api` (3 puertos de entrada) y `domain/port/spi` (5 puertos de salida), e `infrastructure/` con `adapter/` y `provider/`. Cada uno de los 5 adaptadores implementa un puerto de salida, por ejemplo [TermsVersionAdapter.java · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/TermsVersionAdapter.java#L21) y [UserCacheAdapter.java · 19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/usercache/UserCacheAdapter.java#L19).

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `application/controller` | Los dos controladores de la API. Reciben la petición y se la pasan al handler |
| Aplicación | `application/handler`, `application/mapper`, `application/data` | Un handler por caso de uso, los mappers que validan la entrada y las clases de petición y respuesta |
| Dominio | `domain/service`, `domain/model`, `domain/port`, `domain/validator`, `domain/exception`, `domain/constant` | Los servicios con las reglas, los modelos, los puertos, el validador y las excepciones con sus manejadores |
| Infraestructura | `infrastructure/adapter`, `infrastructure/provider`, `infrastructure/configuration` | Los adaptadores que implementan los puertos, el acceso a DynamoDB y a Redis, la lectura de propiedades y los clientes de AWS |

**Regla de dependencias**: es la regla del estilo hexagonal: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Aplicación ni de Infraestructura, ni librerías de HTTP o de AWS. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

El código la cumple en parte: ninguna clase de `domain/` ni de `application/` importa clases de `infrastructure/`, y todo acceso externo pasa por un puerto. Pero el dominio importa clases de `application/` y tipos HTTP de Micronaut.

En su estructura, el servicio sigue el estilo hexagonal: los cuatro anillos se reconocen en los paquetes.

Tiene 8 desviaciones comprobadas: 2 de impacto alto, 4 de impacto medio y 2 de impacto bajo.

El detalle de cada una, con su evidencia, está en [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Por dónde recibe trabajo el servicio y con qué sistemas habla |
| [Piezas del servicio](contenedores.md) | Qué corre, dónde guarda, qué caché lee, en qué cola escribe y de dónde saca la configuración |
| [Organización del código](componentes.md) | Cómo se reparten los paquetes en los anillos hexagonales y por dónde pasa una petición |
| [Desviaciones del estilo](desviaciones.md) | En qué puntos el código no sigue la regla de dependencias, cuánto importa cada uno y dónde está |
| [Datos](datos.md) | Qué guarda en DynamoDB y qué lee de Redis, atributo por atributo |
| [Integraciones](integraciones.md) | La cola en la que escribe y los demás sistemas que usa |
