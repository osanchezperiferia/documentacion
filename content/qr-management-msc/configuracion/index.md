---
title: Cómo se carga
summary: Qué lee QR Management MSC al arrancar, en qué orden y qué valor gana si una propiedad está en más de un lugar.
---
# Cómo se carga

La configuración es lo que el servicio necesita saber al arrancar para conectarse con su tabla, sus colas, su caché, sus buckets y los servicios externos: direcciones, nombres, claves y tiempos de espera. Una parte está escrita en el repositorio y el resto llega de fuera según el ambiente. Si falta un dato o tiene un valor equivocado, el servicio no arranca o falla al llamar a otro sistema.

Esta página explica de dónde saca el servicio su configuración al arrancar y en qué orden. Las demás páginas de la sección nombran cada archivo, variable y propiedad, sin sus valores.

El servicio es una aplicación Micronaut 3.6.0. Al arrancar lee primero `bootstrap.yml`, que activa la carga de configuración desde AWS Systems Manager Parameter Store y fija la ruta raíz de los parámetros. Esa ruta se arma con la variable de entorno `DALE_ENVIRONMENT`. Después lee `application.yml`. [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L1-L13), [build.gradle · 47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L47), [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/gradle.properties#L11)

Parameter Store solo se consulta con el entorno `ec2` de Micronaut activo. El repositorio no lo activa: Micronaut lo activa cuando detecta que corre en una máquina de AWS, y en un equipo de desarrollo hay que activarlo a mano, como explica [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima). Trae dos grupos de parámetros: los de la ruta común (`<raíz>/application`) y los de la ruta propia del servicio (`<raíz>/<nombre de la aplicación>`). No busca rutas por entorno, porque `searchActiveEnvironments` está en `false`. [bootstrap.yml · 12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L12)

Los entornos los detecta `DefaultEnvironment`, en micronaut-inject 3.6.0. Que Parameter Store necesite el entorno `ec2` y lea esas dos rutas sale de `AWSParameterStoreConfigClient` y `DefaultParameterQueryProvider`, en micronaut-aws-parameter-store 3.7.0. El repositorio no fija esa versión: la toma de la plataforma de Micronaut 3.6.0, y es la que está en la caché de Gradle.

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Arranque de la configuración de QR Management MSC
  autonumber
  participant S as QR Management MSC
  participant R as Archivos del repositorio
  participant V as Variables de entorno
  participant P as Parameter Store
  S->>R: Lee bootstrap.yml y application.yml
  R-->>S: Propiedades de los archivos y cómo llegar a Parameter Store
  S->>V: Lee las variables de entorno
  V-->>S: DALE_ENVIRONMENT completa la ruta raíz de Parameter Store
  S->>P: Pide los parámetros de la ruta común y de la del servicio
  P-->>S: Devuelve los parámetros, también los cifrados ya descifrados
  S->>S: Junta todas las fuentes según su precedencia
  S->>S: Calcula el tiempo de espera de las integraciones
  S->>S: Queda listo para recibir peticiones HTTP y mensajes de la cola
```

**Paso a paso del diagrama**

1. Lee los archivos de configuración de `src/main/resources`. [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L1-L13), [application.yml · 1-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L1-L45)
2. `bootstrap.yml` activa la configuración distribuida y Parameter Store, con parámetros seguros y sin búsqueda por entorno. [bootstrap.yml · 4-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L4-L12)
3. Lee las variables de entorno. Las del repositorio están en [Variables de entorno](archivos-y-variables.md#variables-de-entorno).
4. `DALE_ENVIRONMENT` completa la ruta raíz. Si no existe, se usa el valor por defecto escrito en `bootstrap.yml`, que apunta a un ambiente. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L13)
5. Pide a Parameter Store los parámetros de `<raíz>/application` y de `<raíz>/<nombre de la aplicación>`. El nombre sale de `micronaut.application.name`. [bootstrap.yml · 2-3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L2-L3)
6. Con `useSecureParameters` en `true` también recibe los parámetros cifrados, ya descifrados. [bootstrap.yml · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L11)
7. Si una propiedad está en más de una fuente, gana la de mayor precedencia. Ver [Flujo](#flujo).
8. `IntegrationTimeoutProperties` se crea al arrancar (`@Context`). Si `qr.integration.timeout.default-seconds` no es mayor que cero, el servicio no arranca. [IntegrationTimeoutProperties.java · 11-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/http/IntegrationTimeoutProperties.java#L11-L28)
9. Con `micronaut.jms.sqs.enabled` en `true`, el listener de la cola de generación queda activo. Micronaut atiende HTTP en su puerto por defecto, 8080, porque ningún archivo de `src/` lo cambia. [application.yml · 10-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L10-L12), [QrGenerationListener.java · 37-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L37-L45)

### Flujo

Qué valor usa el servicio cuando una propiedad está en más de un lugar. Gana la fuente con mayor posición en Micronaut: argumentos de arranque (0), Parameter Store en la ruta del servicio (-98) y en la común (-99), propiedades de sistema de Java (-100), variables de entorno (-200) y `application.yml` (-300).

```mermaid
flowchart TD
  accTitle: Qué valor gana cuando una propiedad está en más de un lugar
  inicio([El servicio necesita una propiedad]) --> arg{¿Llega como argumento al arrancar?}
  arg -- Sí --> usaArg[Usa el argumento]
  arg -- No --> psApp{¿Parameter Store está activo y la tiene en la ruta del servicio?}
  psApp -- Sí --> usaPsApp[Usa Parameter Store, ruta del servicio]
  psApp -- No --> psCom{¿La tiene Parameter Store en la ruta común?}
  psCom -- Sí --> usaPsCom[Usa Parameter Store, ruta común]
  psCom -- No --> sys{¿Es una propiedad de sistema de Java?}
  sys -- Sí --> usaSys[Usa la propiedad de sistema]
  sys -- No --> env{¿Hay una variable de entorno con ese nombre?}
  env -- Sí --> usaEnv[Usa la variable de entorno]
  env -- No --> app{¿La tiene application.yml?}
  app -- Sí --> usaApp[Usa application.yml]
  app -- No --> def{¿El código trae un valor por defecto?}
  def -- Sí --> usaDef[Usa el valor del código]
  def -- No --> sin[Sin valor: la pieza que la usa no se puede crear]
```

Las posiciones salen de `CommandLinePropertySource`, `SystemPropertiesPropertySource`, `EnvironmentPropertySource` y `AbstractPropertySourceLoader`, en micronaut-inject 3.6.0, y de `DefaultParameterQueryProvider`, en micronaut-aws-parameter-store. Micronaut ordena las fuentes de menor a mayor posición y cada una pisa a la anterior. Solo una propiedad del código trae valor por defecto: `qr.management.msc.integration.timeout.seconds`, vacío. [IntegrationTimeoutProperties.java · 20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/http/IntegrationTimeoutProperties.java#L20)

Si falta una propiedad sin valor por defecto, el error sale cuando Micronaut crea la pieza que la lee. Al arrancar crea `IntegrationTimeoutProperties`, que tiene `@Context`. También crea la fábrica de conexiones de SQS y el listener de la cola con todo lo que necesita, porque micronaut-jms los pide al registrarlos. Ese listener arrastra el handler de la generación y sus piezas, así que sus propiedades tienen que existir al arrancar. [IntegrationTimeoutProperties.java · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/http/IntegrationTimeoutProperties.java#L11), [QrGenerationListener.java · 43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L43), [QrGenerationHandler.java · 54-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L54-L71)

Las demás piezas son `@Singleton` y se crean la primera vez que se usan: el servicio arranca y falla la petición que las necesita. Comprobado en `AbstractJMSListenerMethodProcessor` y `JMSConnectionFactoryBeanProcessor`, de micronaut-jms-core 2.0.0-M1; no se probó arrancando.

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Archivos y variables](archivos-y-variables.md) | Qué archivos de configuración tiene el proyecto, qué configura cada uno y qué variables de entorno hacen falta |
| [Propiedades](propiedades.md) | Cada propiedad que lee el servicio, para qué sirve y de dónde sale, y las clases que la leen |
| [Inconsistencias](inconsistencias.md) | Configuraciones y comportamientos del código que no hacen lo que parece |
