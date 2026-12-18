---
title: Cómo se carga
summary: Qué lee Deposit Management al arrancar, en qué orden y qué valor gana si una propiedad está en más de un lugar.
---
# Cómo se carga

La configuración es lo que el servicio necesita saber para conectarse con la caché, la base de datos, la cola y DALE: direcciones, claves, límites de intentos y tiempos de espera. Una parte está escrita en el repositorio y el resto llega de fuera según el ambiente. Si falta un dato o tiene un valor equivocado, el servicio no arranca o falla al atender la petición.

Esta página explica de dónde saca el servicio su configuración al arrancar y en qué orden. Las demás páginas de la sección nombran cada archivo, variable y propiedad, sin sus valores.

El servicio es una aplicación Micronaut 3.6.0. Al arrancar lee primero `bootstrap.yml`, que activa la carga de configuración desde AWS Systems Manager Parameter Store y fija la ruta raíz de los parámetros. Esa ruta se arma con la variable de entorno `DALE_ENVIRONMENT`. Después lee `application.yml`. [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/bootstrap.yml#L1-L13), [gradle.properties · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/gradle.properties#L2)

Parameter Store solo se consulta con el entorno `ec2` de Micronaut activo. El repositorio no lo activa: Micronaut lo activa cuando detecta que corre en una máquina de AWS. En un equipo de desarrollo hay que activarlo a mano, como explica [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima). [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/bootstrap.yml#L6-L13)

Trae los parámetros de la ruta común (`<raíz>/application`) y los de la ruta del servicio (`<raíz>/deposit-management`). No busca rutas por entorno, porque `searchActiveEnvironments` está en `false`. El nombre de la aplicación es el mismo en `bootstrap.yml` y en `application.yml`. [bootstrap.yml · 2-3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/bootstrap.yml#L2-L3), [bootstrap.yml · 12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/bootstrap.yml#L12), [application.yml · 2-3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/application.yml#L2-L3)

Los entornos los detecta `DefaultEnvironment`, en micronaut-inject. Que la carga de Parameter Store solo lea los archivos `bootstrap` sale de `DefaultApplicationContext$BootstrapEnvironment`, en micronaut-inject. Que necesite el entorno `ec2` y lea esas dos rutas sale de `AWSParameterStoreConfigClient` y `DefaultParameterQueryProvider`, en micronaut-aws-parameter-store. [build.gradle · 48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L48)

Además de Micronaut, la librería `dale-pasarela-commons` lee sus propios parámetros de Parameter Store cuando pide el token de DALE, en la región `us-east-2`, fija en la librería. Su ruta es `/<dale.path-parameter-store>/lib/...`. Ver [Llamada al servicio de token de DALE](../api/inscripcion/inscribir-persona-natural.md#llamada-al-servicio-de-token-de-dale). [TokenUtil.java · 25-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L25-L26)

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Arranque de la configuración de Deposit Management
  autonumber
  participant S as Deposit Management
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

1. Lee los archivos de configuración de `src/main/resources`. [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/bootstrap.yml#L1-L13), [application.yml · 1-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/application.yml#L1-L42)
2. `bootstrap.yml` activa la configuración distribuida y Parameter Store, con parámetros seguros y sin búsqueda por entorno. [bootstrap.yml · 4-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/bootstrap.yml#L4-L12)
3. Lee las variables de entorno. Las del repositorio están en [Variables de entorno](archivos-y-variables.md#variables-de-entorno).
4. `DALE_ENVIRONMENT` completa la ruta raíz. Si no existe, se usa el valor por defecto escrito en `bootstrap.yml`, que apunta a un ambiente. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/bootstrap.yml#L13)
5. Pide a Parameter Store los parámetros de `<raíz>/application` y de `<raíz>/deposit-management`. [bootstrap.yml · 2-3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/bootstrap.yml#L2-L3)
6. Con `useSecureParameters` en `true` también recibe los parámetros cifrados, ya descifrados. [bootstrap.yml · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/bootstrap.yml#L11)
7. Si una propiedad está en más de una fuente, gana la de mayor precedencia. Ver [Flujo](#flujo).
8. `IntegrationTimeoutProperties` se crea al arrancar (`@Context`). Si `dale.integration.timeout.default-seconds` no es mayor que cero, el servicio no arranca. [IntegrationTimeoutProperties.java · 11-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/dale/IntegrationTimeoutProperties.java#L11-L28)
9. Micronaut atiende HTTP en su puerto por defecto, 8080, porque ningún archivo de `src/main` lo cambia.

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

Las posiciones salen de `CommandLinePropertySource`, `SystemPropertiesPropertySource`, `EnvironmentPropertySource` y `AbstractPropertySourceLoader`, en micronaut-inject, y de `DefaultParameterQueryProvider`, en micronaut-aws-parameter-store. Micronaut ordena las fuentes de menor a mayor posición y cada una pisa a la anterior.

Traen valor por defecto en el código `integration.timeout.seconds` (vacío) y, en las librerías, `aws.sqs.analytic-queue` y `cipher.id-token.session-attributes`. [IntegrationTimeoutProperties.java · 20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/dale/IntegrationTimeoutProperties.java#L20), `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar`

Si falta una propiedad sin valor por defecto, el error sale cuando Micronaut crea la pieza que la lee. Al arrancar solo crea las clases con `@Context`: `IntegrationTimeoutProperties` y, en la librería de cifrado, `SessionFilterConfiguration`. Si a una de ellas le falta una propiedad, el servicio no arranca. [IntegrationTimeoutProperties.java · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/dale/IntegrationTimeoutProperties.java#L11)

Las demás son `@Singleton` y se crean la primera vez que se usan: el servicio arranca y falla la petición que las necesita. `ParameterStoreValues` pide sus nueve propiedades a la vez, así que una que falte hace fallar la inscripción, aunque no la use. Comprobado en `SessionFilterConfiguration.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`; no se probó arrancando. [ParameterStoreValues.java · 17-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/aws/ps/ParameterStoreValues.java#L17-L49)

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Archivos y variables](archivos-y-variables.md) | Qué archivos de configuración tiene el proyecto, qué configura cada uno y qué variables de entorno hacen falta |
| [Propiedades](propiedades.md) | Cada propiedad que lee el servicio, para qué sirve y de dónde sale, y las clases que la leen |
| [Inconsistencias](inconsistencias.md) | Configuraciones y piezas que existen pero no hacen lo que parece |
