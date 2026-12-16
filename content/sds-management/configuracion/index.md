---
title: Cómo se carga
summary: Qué lee SDS Management al arrancar, en qué orden y qué valor gana si una propiedad está en más de un lugar.
---
# Cómo se carga

La configuración es lo que el servicio necesita saber para conectarse con SDS, con sus colas y con AWS: direcciones, nombres, claves y tiempos de espera. Una parte está escrita en el repositorio y el resto llega de fuera según el ambiente. Si falta un dato o tiene un valor equivocado, el servicio no arranca o falla al llamar a SDS.

Esta página explica de dónde saca el servicio su configuración al arrancar y en qué orden. Las demás páginas de la sección nombran cada archivo, variable y propiedad, sin sus valores de ambiente.

El servicio es una aplicación Micronaut 3.6.0. Al arrancar lee primero `bootstrap.yml`, que activa la carga de configuración desde AWS Systems Manager Parameter Store y fija la ruta raíz de los parámetros. Esa ruta se arma con la variable de entorno `DALE_ENVIRONMENT`. Después lee `application.yml`. Parameter Store solo se consulta con el entorno `ec2` de Micronaut activo. El repositorio no lo activa: en un equipo de desarrollo hay que activarlo a mano, como explica [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima). [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/bootstrap.yml#L1-L13), [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/gradle.properties#L11)

Que Parameter Store necesite el entorno `ec2` y lea la ruta común y la del servicio sale de `AWSParameterStoreConfigClient` y `DefaultParameterQueryProvider`, en micronaut-aws-parameter-store 3.7.0, la versión que trae la plataforma de Micronaut 3.6.0. [build.gradle · 59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/build.gradle#L59)

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Arranque de la configuración de SDS Management
  accDescr: Archivos del repositorio, variables de entorno y Parameter Store, hasta quedar listo
  autonumber
  participant S as SDS Management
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
  S->>S: Queda listo para recibir peticiones HTTP y mensajes de las colas
```

**Paso a paso del diagrama**

1. Lee los archivos de configuración de `src/main/resources`. [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/bootstrap.yml#L1-L13), [application.yml · 1-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/application.yml#L1-L68)
2. `bootstrap.yml` activa la configuración distribuida y Parameter Store, con parámetros seguros y sin búsqueda por entorno. [bootstrap.yml · 4-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/bootstrap.yml#L4-L12)
3. Lee las variables de entorno. Las del repositorio están en [Variables de entorno](archivos-y-variables.md#variables-de-entorno).
4. `DALE_ENVIRONMENT` completa la ruta raíz. Si no existe, se usa el valor por defecto escrito en `bootstrap.yml`, que apunta a un ambiente. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/bootstrap.yml#L13)
5. Pide a Parameter Store los parámetros de `<raíz>/application` y de `<raíz>/<nombre de la aplicación>`. El nombre sale de `micronaut.application.name`. [bootstrap.yml · 2-3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/bootstrap.yml#L2-L3)
6. Con `useSecureParameters` en `true` también recibe los parámetros cifrados, ya descifrados. [bootstrap.yml · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/bootstrap.yml#L11)
7. Si una propiedad está en más de una fuente, gana la de mayor precedencia. Ver [Flujo](#flujo).
8. `IntegrationTimeoutProperties` se crea al arrancar (`@Context`). Si `sds.integration.timeout.default-seconds` no es mayor que cero, el servicio no arranca. [IntegrationTimeoutProperties.java · 12-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/provider/sds/IntegrationTimeoutProperties.java#L12-L29)
9. Con `micronaut.jms.sqs.enabled` en `true`, los listeners de las dos colas quedan activos. Micronaut atiende HTTP en su puerto por defecto, 8080, porque ningún archivo de `src/` lo cambia. [application.yml · 10-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/application.yml#L10-L12), [UserSDSListener.java · 27-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L27-L29)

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

Las posiciones salen de `CommandLinePropertySource`, `SystemPropertiesPropertySource`, `EnvironmentPropertySource` y `AbstractPropertySourceLoader`, en micronaut-inject 3.6.0, y de `DefaultParameterQueryProvider`, en micronaut-aws-parameter-store. Micronaut ordena las fuentes de menor a mayor posición y cada una pisa a la anterior. En el código del servicio, solo `sds.integration.timeout.seconds` trae valor por defecto, vacío. [IntegrationTimeoutProperties.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/provider/sds/IntegrationTimeoutProperties.java#L21)

Si falta una propiedad sin valor por defecto, el error sale cuando Micronaut crea la pieza que la lee. Al arrancar crea las clases con `@Context`: `IntegrationTimeoutProperties` y, en la librería de cifrado, `SessionFilterConfiguration`, que trae valor por defecto. También crea cada listener de las colas, porque micronaut-jms los registra al arrancar. Si a una de esas piezas le falta una propiedad, el servicio no arranca. Las demás son `@Singleton` y se crean la primera vez que se usan: el servicio arranca y falla la primera petición o el primer mensaje que las necesita. [UserSDSListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L38), [UserSDSParameterStore.java · 20-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/parameter/UserSDSParameterStore.java#L20-L43)

La librería del token no usa este mecanismo: lee sus parámetros directo de Parameter Store, con un cliente propio, bajo la ruta que le pasa el servicio en `sds.params.dale-runway`. Ver [Integraciones](../arquitectura/integraciones.md#otros).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Archivos y variables](archivos-y-variables.md) | Qué archivos de configuración tiene el proyecto, qué configura cada uno y qué variables de entorno hacen falta |
| [Propiedades](propiedades.md) | Cada propiedad que lee el servicio, para qué sirve y de dónde sale, y las clases que la leen |
| [Inconsistencias](inconsistencias.md) | Configuraciones que existen pero no hacen lo que parece |
