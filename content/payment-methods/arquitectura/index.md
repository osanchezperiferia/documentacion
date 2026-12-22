---
title: Visión general
summary: Qué hace Payment Methods, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace Payment Methods para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle y para saber dónde el código se aparta de su propio orden, porque esos puntos son los que más cuesta cambiar o probar.

## Qué hace el servicio

Payment Methods responde una pregunta: con qué medios de pago se puede pagar. La lista no está en el código: es un texto guardado en Parameter Store, con el identificador y el nombre de cada medio. Así se puede cambiar la lista sin cambiar el programa. En cada consulta el servicio lee ese texto, lo convierte en una lista, guarda una copia en DynamoDB y la responde. El detalle está en [API](../api/index.md).

El código trae además otra forma de obtener la lista, pidiéndola al servicio externo CSC, pero hoy ninguna consulta la usa. Ver [En el código, sin uso](integraciones.md#en-el-código-sin-uso).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 133-136](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L133-L136), [gradle.properties · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/gradle.properties#L11) |
| Framework y versión | Micronaut 3.6.0, con el plugin `io.micronaut.library` 1.3.2 y el plugin `application` | [gradle.properties · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/gradle.properties#L2), [build.gradle · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L3), [build.gradle · 5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L5) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias (plugin Shadow 6.1.0) | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L2), [build.gradle · 23-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L23-L25) |
| Servidor | Netty, el servidor HTTP de Micronaut, con HTTP y HTTPS a la vez | [build.gradle · 28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L28), [build.gradle · 42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L42), [application.yml · 4-8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/application.yml#L4-L8) |
| Base de datos | DynamoDB, a través de la librería interna `dale-pasarela-commons`, que usa `DynamoDBMapper` del AWS SDK v1. Ver [Datos](datos.md) | [build.gradle · 51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L51), [build.gradle · 55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L55), [CommonUtil.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L43-L46) |
| Configuración | AWS Systems Manager Parameter Store: la configuración, al arrancar, y la lista de medios de pago, en cada consulta | [build.gradle · 49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L49), [build.gradle · 60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L60), [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/bootstrap.yml#L6-L13) |
| Pruebas | JUnit 5 con Mockito; 21 clases de prueba en `src/test` | [build.gradle · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L29), [build.gradle · 64-65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L64-L65), [build.gradle · 109-112](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L109-L112) |
| Calidad | JaCoCo, con cobertura mínima por clase en 0.0 | [build.gradle · 4](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L4), [build.gradle · 93-107](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L93-L107) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de HTTP, de Parameter Store ni de DynamoDB. El centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**). Así se puede cambiar de dónde sale la lista sin tocar el negocio, y probar el negocio sin levantar nada de eso.

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port/api` (el puerto de entrada) y `domain/port/spi` (3 puertos de salida), e `infrastructure/` con `adapter/` y `provider/`. Los 3 adaptadores de `infrastructure/adapter` implementan un puerto del dominio, por ejemplo [PSPaymentMethodsAdapter.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L26) y [UserCacheAdapter.java · 18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/UserCacheAdapter.java#L18).

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `application/controller` | El controlador de la API. Recibe la petición y se la pasa al handler |
| Aplicación | `application/handler`, `application/data` | El handler del caso de uso y las clases de la respuesta |
| Dominio | `domain/service`, `domain/model`, `domain/port`, `domain/exception`, `domain/constant`, `domain/util` | El servicio que arma la lista, los modelos, los puertos, las excepciones con sus manejadores y las utilidades, entre ellas la que guarda la copia |
| Infraestructura | `infrastructure/adapter`, `infrastructure/provider`, `infrastructure/configuration` | Los adaptadores que implementan los puertos, el acceso a Parameter Store, los clientes HTTP que hoy no se usan y la configuración de AWS y de los clientes |

**Regla de dependencias**: es la regla del estilo hexagonal: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Aplicación ni de Infraestructura, ni librerías de HTTP o de AWS. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

El código la cumple en parte: ninguna clase de `domain/` ni de `application/` importa clases de `infrastructure/`. Pero el dominio importa clases de `application/` y guarda en DynamoDB sin pasar por un puerto. Las excepciones están en [Desviaciones del estilo](desviaciones.md).

En su estructura, el servicio sigue el estilo hexagonal: los cuatro anillos se reconocen en los paquetes y la lectura de la lista pasa por un puerto del dominio.

Tiene 6 desviaciones comprobadas: 2 de impacto alto, 2 de impacto medio y 2 de impacto bajo.

El detalle de cada una, con su evidencia, está en [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Por dónde recibe trabajo el servicio y con qué sistemas habla |
| [Piezas del servicio](contenedores.md) | Qué corre, de dónde lee la lista, dónde guarda la copia y de dónde saca la configuración |
| [Organización del código](componentes.md) | Cómo se reparten los paquetes en los anillos hexagonales y por dónde pasa una petición |
| [Desviaciones del estilo](desviaciones.md) | En qué puntos el código no sigue la regla de dependencias del estilo hexagonal, cuánto importa cada uno y dónde está |
| [Datos](datos.md) | Qué guarda en DynamoDB y qué lee de Parameter Store, atributo por atributo |
| [Integraciones](integraciones.md) | Los servicios de AWS que usa y las llamadas HTTP que están en el código pero no se usan |
