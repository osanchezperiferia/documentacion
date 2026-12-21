---
title: Visión general
summary: Qué hace Account Selection, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace Account Selection para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle y para saber dónde el código se aparta de su propio orden, porque esos puntos son los que más cuesta cambiar o probar.

## Qué hace el servicio

Account Selection guarda la cuenta bancaria que un comercio eligió para recibir el dinero de un producto, como el QR, el link de pagos o la pasarela. La cuenta llega dentro de un token firmado o, si es de DALE, solo con su número. El servicio la guarda en estado `Pendiente`.

Después, otro llamado la pasa a `Asociada`. Cuando se pide la cuenta de un producto, el servicio la entrega dentro de un token firmado. Para el QR también la entrega en claro. Todo ocurre en una sola petición; el servicio no lee ni escribe colas. El detalle está en [API](../api/index.md).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 148-151](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L148-L151), [gradle.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/gradle.properties#L3) |
| Framework y versión | Micronaut 3.6.0, con el plugin `io.micronaut.library` 1.3.2 y el plugin `application` | [gradle.properties · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/gradle.properties#L2), [build.gradle · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L3), [build.gradle · 5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L5) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias (plugin Shadow 6.1.0) y teje los aspectos de la librería interna de log con AspectJ | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L2), [build.gradle · 7](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L7), [build.gradle · 39-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L39-L42) |
| Servidor | Netty, el servidor HTTP de Micronaut | [build.gradle · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L29) |
| Base de datos | DynamoDB, con `DynamoDBMapper` del AWS SDK v1: una tabla de cuentas. Ver [Datos](datos.md) | [build.gradle · 54-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L54-L56), [AwsConfiguration.java · 64-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L64-L81) |
| Cifrado de datos | DynamoDB Encryption Client 2.0.3 con una llave de KMS: cifra el número de cuenta antes de guardarlo | [build.gradle · 55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L55), [AwsConfiguration.java · 72-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L72-L80) |
| Caché | No usa. `jedis` está declarado, pero ninguna clase lo usa | [build.gradle · 58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L58) |
| Mensajería | No usa colas | [AccountController.java · 45-219](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L45-L219) |
| Tokens | JWT firmado con HS512 por `JwtManger`, de la librería `dale-pasarela-commons`, con jjwt 0.11.2 | [build.gradle · 59-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L59-L61), [AccountService.java · 97-104](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L97-L104) |
| Configuración | AWS Systems Manager Parameter Store, leído al arrancar bajo una ruta que depende del ambiente | [build.gradle · 53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L53), [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/resources/bootstrap.yml#L6-L13) |
| Pruebas | JUnit 5 con Mockito (`mockito-inline` 3.12.4); 17 archivos en `src/test`, con 37 pruebas | [build.gradle · 30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L30), [build.gradle · 78-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L78-L80) |
| Calidad | JaCoCo, con cobertura mínima por clase en 0.0 | [build.gradle · 4](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L4), [build.gradle · 91-105](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L91-L105) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de HTTP ni de DynamoDB. El centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**). Así se puede cambiar la base de datos sin tocar el negocio, y probar el negocio sin levantarla.

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port/api` (1 puerto de entrada) y `domain/port/spi` (2 puertos de salida), e `infrastructure/` con `adapter/` y `provider/`. Por ejemplo, [AccountIntegrationAdapter.java · 20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AccountIntegrationAdapter.java#L20) implementa `AccountIntegrationPort` y [ParameterStoreAdapter.java · 16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ParameterStoreAdapter.java#L16) implementa `ParameterStoreIntegrationPort`.

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `application/controller` | El controlador de la API. Recibe la petición y se la pasa al handler |
| Aplicación | `application/handler`, `application/mapper`, `application/validator`, `application/data`, `application/exception`, `application/constant` | Los dos handlers, el mapper que lee el token de la cuenta, la validación de la cabecera `Application`, las clases de la petición y la respuesta y el manejador del error del token |
| Dominio | `domain/service`, `domain/model`, `domain/port`, `domain/validator`, `domain/exception`, `domain/enums`, `domain/constant` | El servicio de la cuenta, los modelos con sus validaciones, los puertos, los productos válidos y dos manejadores de excepciones |
| Infraestructura | `infrastructure/adapter`, `infrastructure/provider`, `infrastructure/configuration` | Los adaptadores de los puertos, el acceso a DynamoDB, las propiedades de Parameter Store, los clientes de AWS y el evento de log |

**Regla de dependencias**: es la regla del estilo hexagonal: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Aplicación ni de Infraestructura, ni librerías de HTTP o de AWS. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

El código no la cumple en varios puntos: el dominio usa las clases de la petición y la respuesta HTTP, y un handler se salta el dominio para ir directo a la infraestructura. Las excepciones están en [Desviaciones del estilo](desviaciones.md).

En su estructura, el servicio sigue el estilo hexagonal: los anillos están separados en paquetes. Pero los dos endpoints de cuentas del QR por comercio no pasan por el dominio.

Tiene 7 desviaciones comprobadas: 2 de impacto alto, 4 de impacto medio y 1 de impacto bajo.

El detalle de cada una, con su evidencia, está en [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Por dónde recibe trabajo el servicio y con qué sistemas habla |
| [Piezas del servicio](contenedores.md) | Qué corre, dónde guarda sus datos y de dónde saca la configuración |
| [Organización del código](componentes.md) | Cómo se reparten los paquetes en los anillos hexagonales y por dónde pasa una petición |
| [Desviaciones del estilo](desviaciones.md) | En qué puntos el código no sigue la regla de dependencias del estilo hexagonal, cuánto importa cada uno y dónde está |
| [Datos](datos.md) | Qué guarda y lee en la tabla de cuentas de DynamoDB y qué parte del servicio usa cada dato |
| [Integraciones](integraciones.md) | Los sistemas fuera del servicio con los que habla: DynamoDB, KMS, Parameter Store y las librerías internas |
