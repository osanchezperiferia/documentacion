---
title: Archivos y variables
summary: Los archivos de configuración del proyecto, qué configura cada uno y las variables de entorno que hacen falta para trabajar en él.
---
# Archivos y variables

La configuración del servicio está repartida en unos pocos archivos del repositorio y en algunas variables del sistema donde corre. Esta página dice qué es cada archivo, qué configura y para qué sirve, y qué variables hay que conocer para trabajar en el servicio.

## Archivos de configuración

| Archivo | Qué es | Qué configura | Para qué sirve | Evidencia |
|---|---|---|---|---|
| `src/main/resources/bootstrap.yml` | Archivo de arranque de Micronaut. Se lee siempre, antes que los demás | Nombre de la aplicación y cómo cargar Parameter Store | Que el servicio traiga de Parameter Store los parámetros que no están en el repositorio | [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/resources/bootstrap.yml#L1-L13) |
| `src/main/resources/application.yml` | Configuración principal del servicio. Se lee siempre | CORS, rutas de la documentación OpenAPI, salud, SQS, dos grupos de hilos de Netty y el pool y el tiempo de espera de los clientes de CSC y de DALE | Fijar los valores que no cambian entre ambientes | [application.yml · 1-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/resources/application.yml#L1-L54) |
| `src/main/resources/logback.xml` | Configuración de Logback, la librería de logs. Se lee siempre | Logs en consola con fecha, nivel, `traceId`, clase y línea; nivel de cada paquete | Decidir qué se escribe en el log y con qué formato | [logback.xml · 1-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/resources/logback.xml#L1-L35) |
| `openapi.properties` | Propiedades del generador de la documentación OpenAPI. Se usa al compilar | Título, versión y descripción de la API, y las vistas Swagger UI, RapiDoc y RapiPDF | Generar la documentación OpenAPI que publica el servicio | [openapi.properties · 1-8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/openapi.properties#L1-L8) |
| `lombok.config` | Configuración de Lombok, que genera código de las clases al compilar. Se usa al compilar | Marca con `@Generated` el código que genera Lombok y no busca otro `lombok.config` en carpetas superiores | Que las herramientas de cobertura no cuenten el código generado | [lombok.config · 1-2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/lombok.config#L1-L2) |
| `src/test/resources/application-test.yml` | Configuración de las pruebas. Solo se usa al correrlas | Propiedades de prueba de CSC, DALE, Redis, cifrado y otras que el servicio no lee | Que las pruebas tengan valores sin depender de AWS | [application-test.yml (test) · 1-99](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/test/resources/application-test.yml#L1-L99) |
| `src/test/resources/bootstrap.yml` | Archivo de arranque de las pruebas. Solo se usa al correrlas | Apaga la configuración distribuida y Parameter Store | Que las pruebas no se conecten a Parameter Store | [bootstrap.yml (test) · 1-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/test/resources/bootstrap.yml#L1-L13) |
| `src/test/resources/logback-test.xml` | Configuración de logs de las pruebas. Solo se usa al correrlas | Logs en consola, con los paquetes del servicio en `debug` y el cliente HTTP de Micronaut en `trace` | Ver más detalle en el log de las pruebas | [logback-test.xml · 1-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/test/resources/logback-test.xml#L1-L29) |

En `logback.xml`, los paquetes del servicio y de las librerías internas escriben en nivel `info`. El cliente HTTP de Micronaut y el módulo de AWS escriben en `debug`. [logback.xml · 14-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/resources/logback.xml#L14-L30)

`logback.xml` carga además `log.properties`, que no existe en el repositorio. Ver [Inconsistencias](inconsistencias.md). [logback.xml · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/resources/logback.xml#L3)

## Variables de entorno

Solo las que el código o la configuración del proyecto leen y que hacen falta para trabajar en él. Van sin valores.

| Variable | Para qué sirve | Evidencia |
|---|---|---|
| `DALE_ENVIRONMENT` | Completa la ruta raíz de Parameter Store. Si falta, se usa el valor por defecto de `bootstrap.yml` | [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/resources/bootstrap.yml#L13) |
| `MICRONAUT_ENVIRONMENTS` | Activa entornos de Micronaut. En un equipo de desarrollo hace falta con `ec2`, porque Parameter Store solo se carga con ese entorno activo. Equivale a la propiedad de sistema `micronaut.environments` | `DefaultEnvironment` de micronaut-inject |
| `MICRONAUT_SERVER_PORT` | Cambia el puerto HTTP, que si no vale 8080. Micronaut la convierte en `micronaut.server.port` | `EnvironmentPropertySource` de micronaut-inject |
| `AWS_REGION` | Región del cliente de Parameter Store de Micronaut, si no está en el perfil de AWS. No cambia la región de `dale-pasarela-commons`, que es fija | `CredentialsAndRegionFactory` de micronaut-aws-sdk-v2 3.7.0 |

Cómo usarlas para arrancar el servicio está en [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima).
