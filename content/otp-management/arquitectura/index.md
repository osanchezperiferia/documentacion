---
title: Visión general
summary: Qué hace OTP Management, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace OTP Management para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle y para saber dónde el código se aparta de su propio orden, porque esos puntos son los que más cuesta cambiar o probar.

## Qué hace el servicio

OTP Management comprueba la identidad de una persona con un código de un solo uso. Recibe su documento y su contacto, cifrados, y pide a ATH que genere y envíe el código. Después recibe el código que escribió la persona y pregunta a ATH si es correcto.

Lleva dos conteos por persona. Uno cuenta los códigos pedidos; el otro, los códigos equivocados. Cada uno tiene su límite y su tiempo de bloqueo, que salen de la configuración. Un código correcto reinicia los dos.

Hay también una lista de exclusión: a las personas de esa lista el servicio no les genera códigos. Todo ocurre en una sola petición; ningún flujo lee ni escribe colas. El detalle está en [API](../api/index.md).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 178-181](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L178-L181), [gradle.properties · 9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/gradle.properties#L9) |
| Framework y versión | Micronaut 3.6.0, con el plugin `io.micronaut.application` 1.5.3 | [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/gradle.properties#L11), [build.gradle · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L8) |
| Construcción | Gradle 6.8.3 (wrapper). Usa el plugin Shadow 6.1.0 y teje los aspectos de la librería interna de log con AspectJ | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2-3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L2-L3), [build.gradle · 38-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L38-L41) |
| Servidor | Netty, el servidor HTTP de Micronaut | [build.gradle · 26-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L26-L33) |
| Clientes HTTP | El de Micronaut, con certificado, pool e hilos propios, para generar y validar códigos. Para el token, un cliente Apache que arma `dale-pasarela-commons` | [HttpClientOtpConfiguration.java · 22-111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/httpclient/HttpClientOtpConfiguration.java#L22-L111), [AthTokenManager.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L19-L31), [build.gradle · 42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L42) |
| Base de datos | DynamoDB: tres tablas propias con el cliente mejorado del AWS SDK v2 y la tabla de datos volátiles, por la librería. Ver [Datos](datos.md) | [build.gradle · 50-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L50-L52), [AwsConfiguration.java · 29-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/AwsConfiguration.java#L29-L40) |
| Archivos | S3, de donde baja los certificados de los clientes HTTP | [build.gradle · 60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L60), [SslConfig.java · 20-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/httpclient/SslConfig.java#L20-L24) |
| Configuración | AWS Systems Manager Parameter Store, leído al arrancar bajo una ruta que depende del ambiente | [build.gradle · 56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L56), [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/resources/bootstrap.yml#L6-L13) |
| Pruebas | JUnit 5 con Mockito; 43 archivos de prueba en `src/test` | [build.gradle · 104-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L104-L110) |
| Calidad | JaCoCo, PMD 6.21.0 y Checkstyle, con cobertura mínima en 0.0 | [build.gradle · 4-6](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L4-L6), [build.gradle · 191-200](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L191-L200), [build.gradle · 215-229](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L215-L229) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de HTTP ni de DynamoDB. El centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**). Así se puede cambiar un servicio externo sin tocar el negocio, y probar el negocio sin levantar nada de eso.

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port` e `infraestructure/` con `adapter/`, `configuration/` y `entry/points/`. Por ejemplo, [OtpAthCreateConsumerHttp.java · 32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L32) implementa `OtpAthCreateConsumer` y [OtpCreateDynamodbRepository.java · 34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpCreateDynamodbRepository.java#L34) implementa `OtpCreateRepository`.

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `infraestructure/entry/points/controller` | Los dos controladores de la API. Reciben la petición y se la pasan al handler |
| Aplicación | `application/handler`, `application/factory`, `application/data`, `application/util`, `application/handler/exception` | Un handler para generar y otro para validar, las factories que arman las llamadas a ATH, las clases de petición y los manejadores de excepciones |
| Dominio | `domain/service`, `domain/model`, `domain/port`, `domain/exception`, `domain/validation` | Los servicios que revisan los bloqueos, cuentan los intentos y deciden el resultado, los modelos, los puertos y las excepciones |
| Infraestructura | `infraestructure/adapter`, `infraestructure/configuration` | Los adaptadores de los puertos, las tablas de DynamoDB, los clientes HTTP de ATH, las propiedades y la configuración de los clientes |

**Regla de dependencias**: es la regla del estilo hexagonal: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Aplicación ni de Infraestructura, ni librerías de HTTP o de AWS. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

El dominio no cumple esa regla. Diez de sus clases importan clases de infraestructura: las tablas de DynamoDB, los cuerpos de ATH, las respuestas de la API y las propiedades.

Tiene 8 desviaciones comprobadas: 3 de impacto alto, 3 de impacto medio y 2 de impacto bajo.

El detalle de cada una, con su evidencia, está en [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Por dónde recibe trabajo el servicio y a qué servicios llama |
| [Piezas del servicio](contenedores.md) | Qué corre, dónde lee y guarda sus datos y de dónde saca la configuración |
| [Organización del código](componentes.md) | Cómo se reparten los paquetes en los anillos hexagonales y por dónde pasa una petición |
| [Desviaciones del estilo](desviaciones.md) | En qué puntos el código no sigue la regla de dependencias del estilo hexagonal, cuánto importa cada uno y dónde está |
| [Datos](datos.md) | Qué lee y escribe en DynamoDB y qué baja de S3 |
| [Integraciones](integraciones.md) | Cada servicio HTTP al que llama: para qué, método, URL y dónde está el detalle |
