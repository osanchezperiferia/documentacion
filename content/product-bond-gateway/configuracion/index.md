---
title: Cómo se carga
summary: Qué lee Product Bond Gateway al arrancar, en qué orden y qué valor gana si una propiedad está en más de un lugar.
---
# Cómo se carga

La configuración es lo que el servicio necesita saber para conectarse con sus tablas, sus colas, su caché y el servicio de productos: direcciones, nombres, claves y tiempos de espera. Una parte está escrita en el repositorio y el resto llega de fuera según el ambiente. Si falta un dato o tiene un valor equivocado, el servicio no arranca o falla al atender.

Esta página explica de dónde saca el servicio su configuración al arrancar y en qué orden. Las demás páginas de la sección nombran cada archivo, variable y propiedad, sin sus valores.

El servicio es una aplicación Micronaut 3.6.0. Al arrancar lee primero `bootstrap.yml`, que activa la carga de configuración desde AWS Systems Manager Parameter Store y fija la ruta raíz de los parámetros. Esa ruta se arma con la variable de entorno `DALE_ENVIRONMENT`. Después lee `application.yml`. Parameter Store solo se consulta con el entorno `ec2` activo. [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L1-L13), [application.yml · 1-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L1-L48)

Los entornos los detecta `DefaultEnvironment`, en micronaut-inject 3.6.0. Que Parameter Store necesite el entorno `ec2` sale de `AWSParameterStoreConfigClient`, en micronaut-aws-parameter-store 3.7.0, la versión de la caché de Gradle. El repositorio no fija esa versión: la toma de la plataforma de Micronaut. [build.gradle · 53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L53)

Además de esa carga, el servicio lee Parameter Store directamente mientras trabaja, fuera de la configuración de Micronaut. Lo hace en cada correo, para los datos del banco y para la cola de notificaciones. Ver [Datos del banco](../arquitectura/datos.md#datos-del-banco). [CommonUtil.java · 31-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L31-L34), [AwsConfiguration.java · 95-101](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L95-L101)

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Arranque de la configuración de Product Bond Gateway
  autonumber
  participant S as Product Bond Gateway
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
  S->>S: Queda listo para recibir peticiones HTTP
```

**Paso a paso del diagrama**

1. Lee los archivos de configuración de `src/main/resources`. [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L1-L13), [application.yml · 1-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L1-L48)
2. `bootstrap.yml` activa la configuración distribuida y Parameter Store, con parámetros seguros y sin búsqueda por entorno. [bootstrap.yml · 4-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L4-L12)
3. Lee las variables de entorno. Las del repositorio están en [Variables de entorno](archivos-y-variables.md#variables-de-entorno).
4. `DALE_ENVIRONMENT` completa la ruta raíz. Si no existe, se usa el valor por defecto escrito en `bootstrap.yml`, que apunta a un ambiente. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L13)
5. Pide a Parameter Store los parámetros de `<raíz>/application` y de `<raíz>/<nombre de la aplicación>`. El nombre sale de `micronaut.application.name`. [bootstrap.yml · 2-3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L2-L3)
6. Con `useSecureParameters` en `true` también recibe los parámetros cifrados, ya descifrados. [bootstrap.yml · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L11)
7. Si una propiedad está en más de una fuente, gana la de mayor precedencia. Ver [Flujo](#flujo).
8. `IntegrationTimeoutProperties` se crea al arrancar (`@Context`). Si `product.bond.gateway.integration.timeout.default-seconds` no es mayor que cero, el servicio no arranca. [IntegrationTimeoutProperties.java · 22-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/IntegrationTimeoutProperties.java#L22-L41)
9. Micronaut atiende HTTP en su puerto por defecto, 8080, porque ningún archivo de `src/main` lo cambia. El servicio no tiene listeners de colas.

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

Las posiciones salen de `CommandLinePropertySource`, `SystemPropertiesPropertySource`, `EnvironmentPropertySource` y `AbstractPropertySourceLoader`, en micronaut-inject 3.6.0, y de `DefaultParameterQueryProvider`, en micronaut-aws-parameter-store. Micronaut ordena las fuentes de menor a mayor posición y cada una pisa a la anterior.

Si falta una propiedad sin valor por defecto, el error sale cuando Micronaut crea la pieza que la lee. Al arrancar crea `IntegrationTimeoutProperties`, que tiene `@Context`. Los adaptadores, los servicios y los clientes se crean con la primera petición que los usa, así que una propiedad faltante puede no notarse hasta entonces. [IntegrationTimeoutProperties.java · 24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/IntegrationTimeoutProperties.java#L24)

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Archivos y variables](archivos-y-variables.md) | Qué archivos de configuración tiene el proyecto, qué configura cada uno y qué variables de entorno hacen falta |
| [Propiedades](propiedades.md) | Cada propiedad que lee el servicio, para qué sirve y de dónde sale, y las clases que la leen |
| [Inconsistencias](inconsistencias.md) | Configuraciones que existen pero no hacen lo que parece |
