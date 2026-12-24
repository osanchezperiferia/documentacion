---
title: Visión general
summary: Qué hace Notificaciones EKS, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace Notificaciones EKS para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle y para saber dónde el código se aparta de su propio orden.

## Qué hace el servicio

Notificaciones EKS entrega los avisos del portal de comercios a un gateway externo de notificaciones. Conoce siete avisos: dos de bienvenida, cambio de contraseña, resultado de una devolución, QR activo, QR listo y reporte de un error. Cada pedido llega como un mensaje en una cola. El servicio completa los datos del aviso, pide un token de acceso y lo envía. Si algo falla, deja el mensaje otra vez en la cola, hasta un número máximo de intentos. El detalle está en [Enviar notificación](../procesos/enviar-notificacion.md).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 109-112](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L109-L112), [gradle.properties · 2](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/gradle.properties#L2) |
| Framework y versión | Micronaut 3.6.0, con el plugin `io.micronaut.application` 2.0.3 | [gradle.properties · 1](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/gradle.properties#L1), [build.gradle · 3](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L3) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias (plugin Shadow 6.1.0) | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L2), [build.gradle · 92-94](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L92-L94) |
| Servidor | Netty, el servidor HTTP de Micronaut. Solo publica `GET /health` | [build.gradle · 23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L23), [build.gradle · 59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L59) |
| Base de datos | DynamoDB, con el AWS SDK v1 (`aws-java-sdk-dynamodb`). Ver [Datos](datos.md) | [build.gradle · 62](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L62) |
| Mensajería | SQS, para leer y escribir la misma cola, con Micronaut JMS (`micronaut-jms-sqs`). Ver [Integraciones](integraciones.md#colas) | [build.gradle · 63](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L63), [application.yml · 11-13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/application.yml#L11-L13) |
| Cliente HTTP | El de Micronaut (`micronaut-reactor-http-client`), con un certificado propio | [build.gradle · 68](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L68), [HttpClientNotificationConfiguration.java · 23-68](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/HttpClientNotificationConfiguration.java#L23-L68) |
| Configuración | AWS Systems Manager Parameter Store, leído al arrancar bajo una ruta que depende del ambiente | [build.gradle · 58](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L58), [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/bootstrap.yml#L4-L13) |
| Pruebas | JUnit 5, Mockito y WireMock; 29 clases de prueba en `src/test` | [build.gradle · 24](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L24), [build.gradle · 79-81](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L79-L81), [build.gradle · 130-133](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L130-L133) |
| Calidad | JaCoCo, con cobertura mínima por clase en 0.0 | [build.gradle · 4](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L4), [build.gradle · 114-128](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L114-L128) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. La idea es que las reglas del negocio queden en el centro y no sepan nada de DynamoDB, de SQS ni de HTTP. El centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**). Así se puede cambiar una base de datos sin tocar el negocio, y probar el negocio sin levantarla.

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port/` e `infraestructure/` con `adapter/`. Tres clases de `infraestructure/` implementan un puerto del dominio: [TemplateDynamoAdapter.java · 27](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/TemplateDynamoAdapter.java#L27), [NotificationProducerAdapter.java · 25](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationProducerAdapter.java#L25) y [AthTokenManager.java · 16](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L16).

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `infraestructure/adapter/jms` (`NotificationListener`) | El listener de la cola. Convierte el mensaje y llama al handler |
| Aplicación | `application/handler`, `application/factory`, `application/strategy`, `application/data` | El handler del proceso, las fábricas de cabeceras y body, un catálogo de datos por tipo de aviso y el mensaje de la cola |
| Dominio | `domain/service`, `domain/port`, `domain/model`, `domain/enums`, `domain/exception` | La notificación con sus validaciones, los tipos de aviso, el servicio que interpreta la respuesta, los puertos y las constantes |
| Infraestructura | `infraestructure/adapter`, `infraestructure/configuration` | Los adaptadores de la cola, la tabla de plantillas y el token, el cliente HTTP del gateway y la configuración |

**Regla de dependencias**: las dependencias deben apuntar hacia el centro. Entrada usa Aplicación; Aplicación usa Dominio; Infraestructura implementa los puertos del Dominio. El Dominio no debe importar nada de Infraestructura. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

En su estructura, el servicio sigue el estilo hexagonal: los paquetes están separados, y la cola, la tabla y el token se usan por puertos.

Tiene 6 desviaciones comprobadas: 1 de impacto alto, 3 de impacto medio y 2 de impacto bajo.

El detalle de cada una, con su evidencia, está en [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Qué pone a trabajar al servicio y con qué sistemas habla |
| [Piezas del servicio](contenedores.md) | Qué corre, dónde lee sus datos, qué cola usa y de dónde saca la configuración |
| [Organización del código](componentes.md) | Cómo se reparten los paquetes en los anillos hexagonales y por dónde pasa un mensaje |
| [Desviaciones del estilo](desviaciones.md) | En qué puntos el código no sigue la regla de dependencias, cuánto importa cada uno y dónde está |
| [Datos](datos.md) | Qué lee y qué guarda, y qué significa cada atributo |
| [Integraciones](integraciones.md) | Cada sistema externo y la cola: para qué, dirección o nombre y dónde está el detalle |
