---
title: Cómo se carga
summary: Qué lee Scheduler al arrancar, en qué orden y qué valor gana si una propiedad está en más de un lugar.
---
# Cómo se carga

La configuración es lo que el servicio necesita saber para trabajar: a qué hora corre cada tarea, cuántos días espera antes de marcar a un usuario y en qué colas escribe. Una parte está escrita en el repositorio y el resto llega de fuera según el ambiente. Si faltan los horarios, el servicio no se mantiene encendido; si faltan los días, las tareas fallan.

Esta página explica de dónde saca el servicio su configuración al arrancar y en qué orden. Las demás páginas de la sección nombran cada archivo, variable y propiedad.

El servicio es una aplicación Micronaut 3.0.0. Al arrancar lee primero `bootstrap.yml`, que activa la carga desde AWS Systems Manager Parameter Store y fija la ruta raíz de los parámetros. Esa ruta se arma con la variable de entorno `DALE_ENVIRONMENT`. Después lee `application.yml`. [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/resources/bootstrap.yml#L1-L13), [build.gradle · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L44), [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/gradle.properties#L11)

Parameter Store solo se consulta con el entorno `ec2` de Micronaut activo. El repositorio no lo activa: Micronaut lo hace cuando detecta que corre en una máquina de AWS. En un equipo de desarrollo se activa a mano, como explica [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima).

Trae dos grupos de parámetros: los de la ruta común (`<raíz>/application`) y los de la ruta propia del servicio (`<raíz>/<nombre de la aplicación>`). No busca rutas por entorno, porque `searchActiveEnvironments` está en `false`. [bootstrap.yml · 12-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/resources/bootstrap.yml#L12-L13)

El requisito del entorno `ec2` y las dos rutas salen de `AWSParameterStoreConfigClient` y `DefaultParameterQueryProvider`, en micronaut-aws-parameter-store 3.0.0. Las versiones se comprobaron con `./gradlew dependencies --configuration runtimeClasspath`.

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Arranque de la configuración de Scheduler
  autonumber
  participant S as Scheduler
  participant R as Archivos del repositorio
  participant V as Variables de entorno
  participant P as Parameter Store
  S->>R: Lee bootstrap.yml y application.yml
  R-->>S: Propiedades de los archivos y cómo llegar a Parameter Store
  S->>V: Lee las variables de entorno
  V-->>S: DALE_ENVIRONMENT completa la ruta raíz de Parameter Store
  opt Entorno ec2 activo
    S->>P: Pide los parámetros de la ruta común y de la del servicio
    P-->>S: Devuelve los parámetros, también los cifrados ya descifrados
  end
  S->>S: Junta todas las fuentes según su precedencia
  S->>S: Programa las tres tareas con sus horarios
  S->>S: Queda listo y espera la hora de cada tarea
```

**Paso a paso del diagrama**

1. Lee los archivos de configuración de `src/main/resources`. [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/resources/bootstrap.yml#L1-L13), [application.yml · 1-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/resources/application.yml#L1-L39)
2. `bootstrap.yml` activa la configuración distribuida y Parameter Store, con parámetros seguros y sin búsqueda por entorno. [bootstrap.yml · 4-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/resources/bootstrap.yml#L4-L12)
3. Lee las variables de entorno. Ver [Variables de entorno](archivos-y-variables.md#variables-de-entorno).
4. `DALE_ENVIRONMENT` completa la ruta raíz. Si no existe, se usa el valor por defecto escrito en `bootstrap.yml`, que apunta a un ambiente. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/resources/bootstrap.yml#L13)
5. Pide a Parameter Store los parámetros de las dos rutas. El nombre de la aplicación sale de `micronaut.application.name`. [bootstrap.yml · 2-3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/resources/bootstrap.yml#L2-L3)
6. Con `useSecureParameters` en `true` también recibe los parámetros cifrados, ya descifrados. [bootstrap.yml · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/resources/bootstrap.yml#L11)
7. Si una propiedad está en más de una fuente, gana la de mayor precedencia. Ver [Flujo](#flujo).
8. Lee los tres horarios. Si falta alguno, el servicio se apaga. [DisableAccountScheduled.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/DisableAccountScheduled.java#L26), [LockAccountScheduled.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/LockAccountScheduled.java#L27), [ExpirePassScheduled.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/ExpirePassScheduled.java#L27)
9. Las demás piezas se crean la primera vez que corre una tarea. Si a una le falta una propiedad, el error sale en ese momento y no al arrancar. [BlockAccountParameter.java · 18-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/configuration/parameter/BlockAccountParameter.java#L18-L28), [ConfigProperties.java · 16-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/configuration/ConfigProperties.java#L16-L25)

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
  app -- No --> def{¿Una librería trae un valor por defecto?}
  def -- Sí --> usaDef[Usa el valor por defecto]
  def -- No --> sin[Sin valor: falla la pieza que la usa]
```

Las posiciones salen de `CommandLinePropertySource`, `SystemPropertiesPropertySource`, `EnvironmentPropertySource` y `AbstractPropertySourceLoader`, en micronaut-inject 3.0.0, y de `DefaultParameterQueryProvider`, en micronaut-aws-parameter-store 3.0.0. El código del servicio no pone valores por defecto. El único es el de la cola de analítica, que está en la librería.

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Archivos y variables](archivos-y-variables.md) | Qué archivos de configuración tiene el proyecto, qué configura cada uno y qué variables de entorno hacen falta |
| [Propiedades](propiedades.md) | Cada propiedad que lee el servicio, para qué sirve y de dónde sale, y las clases que la leen |
| [Inconsistencias](inconsistencias.md) | Configuraciones que existen pero no hacen lo que parece |
