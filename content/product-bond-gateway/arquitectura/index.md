---
title: Visión general
summary: Qué hace Product Bond Gateway, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace Product Bond Gateway para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle y para saber dónde el código se aparta de su propio orden.

## Qué hace el servicio

Product Bond Gateway recibe el formulario con el que un comercio pide vincularse a un producto del modelo Gateway de la pasarela de pagos. Valida los datos de la empresa, el producto, el banco, los medios de pago y el contacto adicional. Guarda la solicitud una sola vez por comercio. Después, en segundo plano, pide el producto en estado `Solicitado`, avisa por correo al banco y al comercio y deja un evento de analítica. Tiene un solo endpoint y no lee colas. El detalle está en [API](../api/index.md).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 137-140](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L137-L140), [gradle.properties · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/gradle.properties#L11) |
| Framework y versión | Micronaut 3.6.0, con el plugin `io.micronaut.library` 1.3.2 y el plugin `application` de Gradle | [gradle.properties · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/gradle.properties#L2), [build.gradle · 3-5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L3-L5), [build.gradle · 28-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L28-L36) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias (plugin Shadow 6.1.0) y teje los aspectos de la librería interna de log con AspectJ | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L2), [build.gradle · 7](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L7), [build.gradle · 39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L39) |
| Servidor | Netty, el servidor HTTP de Micronaut | [build.gradle · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L29), [build.gradle · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L45) |
| Base de datos | DynamoDB, con el `DynamoDBMapper` del AWS SDK v1 (`aws-java-sdk-dynamodb` 1.12.110) y el cifrado de atributos de `aws-dynamodb-encryption-java` 2.0.3 con una llave de KMS. Ver [Datos](datos.md) | [build.gradle · 55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L55), [build.gradle · 69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L69), [gradle.properties · 17-19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/gradle.properties#L17-L19), [AwsConfiguration.java · 49-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L49-L77) |
| Caché | Redis, a través de la librería interna `dale-portal-lib-redis-utilities`. Ver [Datos](datos.md) | [build.gradle · 63-65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L63-L65) |
| Mensajería | SQS, solo para escribir: los eventos de analítica con Micronaut JMS y los correos con el cliente SQS del AWS SDK v2, ambos desde librerías internas. Ver [Integraciones](integraciones.md#colas) | [build.gradle · 54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L54), [application.yml · 21-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L21-L23) |
| Cliente HTTP | Cliente HTTP de Micronaut con Reactor, para llamar al servicio de productos | [build.gradle · 44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L44), [build.gradle · 51-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L51-L52), [ProductManagementLowLevelClient.java · 41-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/pasarela/restclient/ProductManagementLowLevelClient.java#L41-L46) |
| Configuración | AWS Systems Manager Parameter Store, leído al arrancar bajo una ruta que depende del ambiente, y leído de nuevo en cada correo para los datos del banco | [build.gradle · 53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L53), [build.gradle · 70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L70), [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L6-L13), [CommonUtil.java · 31-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L31-L34) |
| Pruebas | JUnit 5 con Mockito; 33 archivos Java en `src/test`, que corren 75 pruebas | [build.gradle · 30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L30), [build.gradle · 76-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L76-L78) |
| Calidad | JaCoCo para la cobertura | [build.gradle · 4](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L4), [build.gradle · 90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L90) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de HTTP, de DynamoDB ni de SQS: el centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**). Así se puede cambiar una base de datos o un servicio externo sin tocar el negocio.

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port/api`, `domain/port/spi` y `domain/port/cipher`, e `infrastructure/` con `adapter/` y `provider/`. Los siete puertos de `domain/port/spi` y el de `domain/port/cipher` los implementan clases de `infrastructure/adapter`, por ejemplo [ProductBondIntegrationAdapter.java · 20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductBondIntegrationAdapter.java#L20) y [RSADecryptionLibrary.java · 19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/cipher/RSADecryptionLibrary.java#L19).

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `application/controller` | El controlador del único endpoint |
| Aplicación | `application/handler`, `application/mapper`, `application/data` | El handler, los dos mappers que convierten el body y las cabeceras en modelos del dominio y las clases del body y de la respuesta |
| Dominio | `domain/service`, `domain/model`, `domain/port`, `domain/validator`, `domain/exception`, `domain/util` | Los cuatro servicios con la lógica, los modelos que validan al construirse, los puertos y los manejadores de excepciones |
| Infraestructura | `infrastructure/adapter`, `infrastructure/provider`, `infrastructure/mapper`, `infrastructure/configuration` | Los adaptadores de los puertos, el acceso a DynamoDB, el cliente HTTP, la lectura de propiedades y la configuración de AWS y de los clientes |

**Regla de dependencias**: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Aplicación ni de Infraestructura, ni librerías de HTTP o de AWS. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

El código la cumple en parte: los servicios del dominio llegan a DynamoDB, al servicio de productos, a las cachés y a las colas solo por puertos. Las excepciones están en [Desviaciones del estilo](desviaciones.md).

En su estructura, el servicio sigue el estilo hexagonal: los cuatro anillos están separados en paquetes y todas las conexiones con sistemas externos pasan por puertos, salvo la lectura de los datos del banco en Parameter Store.

Tiene 7 desviaciones comprobadas: 3 de impacto alto, 2 de impacto medio y 2 de impacto bajo.

El detalle de cada una, con su evidencia, está en [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Por dónde recibe trabajo el servicio, a qué servicio llama y en qué colas escribe |
| [Piezas del servicio](contenedores.md) | Qué corre, dónde guarda sus datos, qué colas escribe y de dónde saca la configuración |
| [Organización del código](componentes.md) | Cómo se reparten los paquetes en los anillos hexagonales y por dónde pasa una petición |
| [Desviaciones del estilo](desviaciones.md) | En qué puntos el código no sigue la regla de dependencias del estilo hexagonal, cuánto importa cada uno y dónde está |
| [Datos](datos.md) | Qué guarda y qué lee, y qué operación lo hace |
| [Integraciones](integraciones.md) | El servicio HTTP al que llama y las colas en las que escribe: para qué, método, URL o nombre, y dónde está el detalle |
