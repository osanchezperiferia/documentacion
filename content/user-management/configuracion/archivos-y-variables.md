---
title: Archivos y variables
summary: Los archivos de configuración del proyecto, qué configura cada uno y las variables de entorno que hacen falta para trabajar en él.
---
# Archivos y variables

La configuración del servicio está repartida en unos pocos archivos del repositorio y en algunas variables del sistema donde corre. Esta página dice qué es cada archivo, qué configura y para qué sirve, y qué variables hay que conocer para trabajar en el servicio.

## Archivos de configuración

| Archivo | Qué es | Qué configura | Para qué sirve | Evidencia |
|---|---|---|---|---|
| `src/main/resources/bootstrap.yml` | Archivo de arranque de Micronaut. Se lee siempre, antes que los demás | Nombre de la aplicación y cómo cargar Parameter Store | Que el servicio traiga de Parameter Store los parámetros que no están en el repositorio | [bootstrap.yml · 1-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/bootstrap.yml#L1-L14) |
| `src/main/resources/application.yml` | Configuración principal del servicio. Se lee siempre | Nombre, CORS, salud, colas, hilos de Netty, tiempo de espera por defecto y pool de los clientes con certificado | Fijar los valores que no cambian entre ambientes | [application.yml · 1-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/application.yml#L1-L31) |
| `src/main/resources/logback.xml` | Configuración de Logback, la librería de logs. Se lee siempre | Logs en consola con fecha, nivel, `traceId`, clase y línea; nivel de cada paquete | Decidir qué se escribe en el log y con qué formato | [logback.xml · 1-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/logback.xml#L1-L27) |
| `src/test/resources/application.yml` | Configuración de las pruebas. Solo se usa al correrlas | Nombre, CORS, salud y tiempo de espera por defecto; no trae las colas ni el pool | Que las pruebas tengan valores sin depender de AWS | [application.yml (test) · 1-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/test/resources/application.yml#L1-L14) |
| `src/test/resources/bootstrap.yml` | Archivo de arranque de las pruebas. Solo se usa al correrlas | Apaga la configuración distribuida y Parameter Store | Que las pruebas no se conecten a Parameter Store | [bootstrap.yml (test) · 1-8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/test/resources/bootstrap.yml#L1-L8) |
| `gradle.properties` | Propiedades de Gradle | Versión de Java, de Micronaut y del proyecto | Fijar las versiones del build. La versión del proyecto la pisa `build.gradle`; ver [Inconsistencias](inconsistencias.md) | [gradle.properties · 1-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/gradle.properties#L1-L11) |

En `logback.xml`, los paquetes del servicio escriben en nivel `debug`; el cliente HTTP de Micronaut, `io.micronaut.aws` e `io.micronaut.discovery` también, y el resto en `info`. [logback.xml · 16-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/logback.xml#L16-L26)

## Variables de entorno

Solo las que el código o la configuración del proyecto leen y que hacen falta para trabajar en él. Van sin valores.

| Variable | Para qué sirve | Evidencia |
|---|---|---|
| `DALE_ENVIRONMENT` | Completa la ruta raíz de Parameter Store. Si falta, se usa el valor por defecto de `bootstrap.yml` | [bootstrap.yml · 14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/bootstrap.yml#L14) |
| `MICRONAUT_ENVIRONMENTS` | Activa entornos de Micronaut. En un equipo de desarrollo hace falta con `ec2`, porque Parameter Store solo se carga con ese entorno activo. Equivale a la propiedad de sistema `micronaut.environments` | `DefaultEnvironment` de micronaut-inject 3.6.0 |
| `MICRONAUT_SERVER_PORT` | Cambia el puerto HTTP, que si no vale 8080. Micronaut la convierte en `micronaut.server.port` | `EnvironmentPropertySource` de micronaut-inject 3.6.0 |
| `AWS_REGION` | Región de los clientes del AWS SDK que no reciben una propiedad: Parameter Store y S3. DynamoDB y SQS usan `aws.dynamodb.region` | `DefaultAwsRegionProviderChain` del AWS SDK v2 |

Las credenciales de AWS salen de la cadena por defecto del SDK (variables, perfil o rol de la máquina). Cómo usar estas variables para arrancar el servicio está en [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima).
