---
title: Cómo se carga
summary: Qué lee Product Management al arrancar, en qué orden y qué valor gana si una propiedad está en más de un lugar.
---
# Cómo se carga

La configuración es lo que el servicio necesita saber al arrancar para conectarse con su tabla, sus colas y su caché: direcciones, nombres, claves y listas de valores permitidos. Una parte está escrita en el repositorio y el resto llega de fuera según el ambiente. Si falta un dato o tiene un valor equivocado, el servicio no arranca o falla al atender una petición.

Esta página explica de dónde saca el servicio su configuración al arrancar y en qué orden. Las demás páginas de la sección nombran cada archivo, variable y propiedad, sin sus valores.

El servicio es una aplicación Micronaut 3.6.1. Al arrancar lee primero `bootstrap.yml`, que activa la carga de configuración desde AWS Systems Manager Parameter Store y fija la ruta raíz de los parámetros. Esa ruta se arma con la variable de entorno `DALE_ENVIRONMENT`. Después lee `application.yml`. [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/bootstrap.yml#L1-L13), [gradle.properties · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/gradle.properties#L2)

Parameter Store solo se consulta con el entorno `ec2` de Micronaut activo. El repositorio no lo activa: Micronaut lo activa cuando detecta que corre en una máquina de AWS. En un equipo de desarrollo hay que activarlo a mano, como explica [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima). Trae dos grupos de parámetros: los de la ruta común (`<raíz>/application`) y los de la ruta propia del servicio (`<raíz>/product-management`). No busca rutas por entorno, porque `searchActiveEnvironments` está en `false`. [bootstrap.yml · 2-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/bootstrap.yml#L2-L13), [build.gradle · 54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/build.gradle#L54)

Los entornos los detecta `DefaultEnvironment`, en micronaut-inject. Que Parameter Store necesite el entorno `ec2` y lea esas dos rutas sale de `AWSParameterStoreConfigClient` y `DefaultParameterQueryProvider`, en micronaut-aws-parameter-store 3.7.0. `./gradlew dependencies` confirma esa versión, que el repositorio no fija y toma de la plataforma de Micronaut. [build.gradle · 54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/build.gradle#L54)

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Arranque de la configuración de Product Management
  autonumber
  participant S as Product Management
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
  S->>S: Crea el listener de la cola con todo lo que necesita
  S->>S: Queda listo para recibir peticiones HTTP y mensajes de la cola
```

**Paso a paso del diagrama**

1. Lee los archivos de configuración de `src/main/resources`. [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/bootstrap.yml#L1-L13), [application.yml · 1-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/application.yml#L1-L50)
2. `bootstrap.yml` activa la configuración distribuida y Parameter Store, con parámetros seguros y sin búsqueda por entorno. [bootstrap.yml · 4-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/bootstrap.yml#L4-L12)
3. Lee las variables de entorno. Las del repositorio están en [Variables de entorno](archivos-y-variables.md#variables-de-entorno).
4. `DALE_ENVIRONMENT` completa la ruta raíz. Si no existe, se usa el valor por defecto escrito en `bootstrap.yml`: `/dale-pasarela-dev/`, la ruta del ambiente de desarrollo. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/bootstrap.yml#L13)
5. Pide a Parameter Store los parámetros de `<raíz>/application` y de `<raíz>/product-management`. El nombre sale de `micronaut.application.name`. [bootstrap.yml · 1-3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/bootstrap.yml#L1-L3)
6. Con `useSecureParameters` en `true` también recibe los parámetros cifrados, ya descifrados. [bootstrap.yml · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/bootstrap.yml#L11)
7. Si una propiedad está en más de una fuente, gana la de mayor precedencia. Ver [Flujo](#flujo).
8. Con `micronaut.jms.sqs.enabled` en `true`, crea el cliente de SQS y el listener de la cola. Micronaut JMS pide el listener al registrarlo, y con él se crean el servicio de dominio y todo lo que usa. [application.yml · 21-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/application.yml#L21-L23), [SqsClientFactory.java · 21-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SqsClientFactory.java#L21-L39), [ProductManagementListener.java · 23-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L23-L35)
9. Micronaut atiende HTTP en su puerto por defecto, 8080, porque ningún archivo de `src/` lo cambia.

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
  app -- No --> def{¿Hay un valor por defecto en el código o la librería?}
  def -- Sí --> usaDef[Usa ese valor]
  def -- No --> sin[Sin valor: la pieza que la usa no se puede crear]
```

Las posiciones salen de `CommandLinePropertySource`, `SystemPropertiesPropertySource`, `EnvironmentPropertySource` y `AbstractPropertySourceLoader`, en micronaut-inject, y de `DefaultParameterQueryProvider`, en micronaut-aws-parameter-store. Micronaut ordena las fuentes de menor a mayor posición y cada una pisa a la anterior. Ninguna propiedad del código del servicio trae valor por defecto; dos de las librerías sí: `aws.sqs.analytic-queue` y `cipher.id-token.session-attributes`.

Si falta una propiedad sin valor por defecto, el error sale cuando Micronaut crea la pieza que la lee. Con SQS activo, al arrancar se crean el listener, el servicio de dominio, sus adaptadores, sus proveedores y el cliente de DynamoDB. Por eso casi todas las propiedades tienen que existir al arrancar: si falta una, el servicio no arranca. Con SQS apagado, esas piezas se crean con la primera petición, y la que falte hace fallar esa petición. Comprobado en `AbstractJMSListenerMethodProcessor` (micronaut-jms-core 2.0.0-M1); no se probó arrancando. [ProductManagementService.java · 48-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L48-L57), [AwsConfiguration.java · 30-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L30-L45)

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Archivos y variables](archivos-y-variables.md) | Qué archivos de configuración tiene el proyecto, qué configura cada uno y qué variables de entorno hacen falta |
| [Propiedades](propiedades.md) | Cada propiedad que lee el servicio, para qué sirve y de dónde sale, y las clases que la leen |
| [Inconsistencias](inconsistencias.md) | Configuraciones y códigos que existen pero no hacen lo que parece |
