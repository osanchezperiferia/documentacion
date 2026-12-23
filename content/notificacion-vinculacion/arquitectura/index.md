---
title: Visión general
summary: Qué hace Notificación Vinculación EKS, con qué está construido, cómo está organizado su código y dónde no sigue sus propias reglas.
---
# Visión general

Esta página cuenta, en pocas líneas, qué hace Notificación Vinculación EKS para el negocio, con qué herramientas está construido y cómo está ordenado por dentro. Sirve para entender el servicio antes de entrar al detalle y para saber dónde el código se aparta de su propio orden.

## Qué hace el servicio

Notificación Vinculación EKS se encarga de un solo paso: avisar que un comercio quedó vinculado. Recibe el documento del dueño del comercio y los datos de la vinculación: productos, entidad, convenio y medios de pago. Con el documento busca el comercio. Si lo encuentra, publica un mensaje que une los datos del comercio con los de la vinculación. Si no lo encuentra, lo dice en la respuesta y no publica nada.

El servicio no guarda datos: no tiene base de datos ni caché. Tampoco lee colas: todo su trabajo llega por la API. El detalle está en [Notificar vinculación](../api/vinculacion/notificar-vinculacion.md).

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 94-97](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L94-L97) |
| Framework y versión | Micronaut 3.6.0, con el plugin `io.micronaut.application` 2.0.3 | [gradle.properties · 1](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/gradle.properties#L1), [build.gradle · 3](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L3) |
| Construcción | Gradle 6.8.3 (wrapper). Empaqueta un jar con todas sus dependencias, con el plugin Shadow 6.1.0 | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L2), [build.gradle · 77-79](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L77-L79) |
| Servidor | Netty, el servidor HTTP de Micronaut | [build.gradle · 23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L23) |
| Programación reactiva | Reactor, con `micronaut-reactor` | [build.gradle · 51](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L51) |
| Mensajería | Amazon SNS, con el AWS SDK v2. Ver [Integraciones](integraciones.md#temas-sns) | [build.gradle · 47](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L47), [SnsFactory.java · 24-28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/aws/SnsFactory.java#L24-L28) |
| Conversión de datos | MapStruct 1.4.2.Final pasa la petición al modelo del dominio | [build.gradle · 34](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L34), [BondingRequestMapper.java · 16-29](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/data/BondingRequestMapper.java#L16-L29) |
| Configuración | Archivos del repositorio y AWS Systems Manager Parameter Store | [build.gradle · 46](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L46), [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/bootstrap.yml#L4-L13) |
| Pruebas | JUnit 5 y Mockito; 12 clases de prueba en `src/test` | [build.gradle · 24](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L24), [build.gradle · 63-68](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L63-L68), [build.gradle · 115-118](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L115-L118) |
| Cobertura | JaCoCo, con cobertura mínima por clase en 0.0 | [build.gradle · 4](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L4), [build.gradle · 99-113](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L99-L113) |

## Estilo de arquitectura

El código sigue la **arquitectura hexagonal**, también llamada de **puertos y adaptadores**. Las reglas del negocio quedan en el centro y no saben nada de HTTP ni de SNS. El centro define interfaces (los **puertos**) y la infraestructura las implementa (los **adaptadores**). Así se puede cambiar un servicio externo sin tocar el negocio.

Se reconoce por la estructura de paquetes: `application/`, `domain/` con `domain/port/` e `infraestructure/` con `adapter/`. Hay tres puertos: uno de entrada, que implementa el servicio de dominio, y dos de salida, que implementan los adaptadores. [NotifyBondingPort.java · 14-17](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/port/api/NotifyBondingPort.java#L14-L17), [QueryCommercePort.java · 16-19](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/port/spi/QueryCommercePort.java#L16-L19), [ProducerNotifyPort.java · 13-16](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/port/spi/ProducerNotifyPort.java#L13-L16)

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `application/controller` | El único controlador de la API |
| Aplicación | `application/data` | Las clases de la petición, sus validaciones y el mapper que las pasa al dominio |
| Dominio | `domain/service`, `domain/model`, `domain/port` | El servicio con la lógica del negocio, los modelos, los enums y los tres puertos |
| Infraestructura | `infraestructure/adapter`, `infraestructure/configuration` | Los adaptadores de Commerce Management y de SNS, la configuración, las excepciones y sus manejadores |

**Regla de dependencias**: las dependencias deben apuntar hacia el centro. Entrada y Aplicación usan el Dominio, e Infraestructura implementa sus puertos. El Dominio no debe importar nada de Aplicación ni de Infraestructura. El dibujo está en [Estructura hexagonal](componentes.md#estructura-hexagonal).

El código la cumple casi siempre: ninguna clase de `domain/` importa HTTP ni el SDK de AWS, y el controlador habla con el negocio por un puerto. [BondingNotificationController.java · 35](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L35)

Tiene 3 desviaciones comprobadas: 1 de impacto alto y 2 de impacto bajo. El detalle, con su evidencia, está en [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Por dónde recibe trabajo el servicio, a qué servicio llama y dónde publica |
| [Piezas del servicio](contenedores.md) | Qué corre, con qué se conecta y de dónde saca la configuración |
| [Organización del código](componentes.md) | Cómo se reparten los paquetes en los anillos hexagonales y por dónde pasa una petición |
| [Desviaciones del estilo](desviaciones.md) | En qué puntos el código no sigue la regla de dependencias, cuánto importa cada uno y dónde está |
| [Integraciones](integraciones.md) | El servicio HTTP al que llama, el tema SNS en el que escribe y Parameter Store |
