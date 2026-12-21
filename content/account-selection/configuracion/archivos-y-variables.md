---
title: Archivos y variables
summary: Los archivos de configuración del proyecto, qué configura cada uno y las variables de entorno que hacen falta para trabajar en él.
---
# Archivos y variables

La configuración del servicio está repartida en unos pocos archivos del repositorio y en algunas variables del sistema donde corre. Esta página dice qué es cada archivo, qué configura y para qué sirve, y qué variables hay que conocer para trabajar en el servicio.

## Archivos de configuración

| Archivo | Qué es | Qué configura | Para qué sirve | Evidencia |
|---|---|---|---|---|
| `src/main/resources/bootstrap.yml` | Archivo de arranque de Micronaut. Se lee siempre, antes que los demás | Nombre de la aplicación y cómo cargar Parameter Store | Que el servicio traiga de Parameter Store los parámetros que no están en el repositorio | [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/resources/bootstrap.yml#L1-L13) |
| `src/main/resources/application.yml` | Configuración principal del servicio. Se lee siempre | Nombre de la aplicación, rutas de la documentación OpenAPI, salud y tiempo de lectura del cliente HTTP | Fijar los valores que no cambian entre ambientes | [application.yml · 1-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/resources/application.yml#L1-L23) |
| `src/main/resources/logback.xml` | Configuración de Logback, la librería de logs. Se lee siempre | Logs en consola con fecha, `requestId`, nivel y clase; nivel de cada paquete | Decidir qué se escribe en el log y con qué formato | [logback.xml · 1-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/resources/logback.xml#L1-L33) |
| `src/main/resources/log.properties` | Propiedades que carga `logback.xml`. Se lee siempre | La propiedad `application`, con el nombre del servicio | Dejar el nombre del servicio disponible para Logback; el patrón de `logback.xml` no lo usa | [log.properties · 1](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/resources/log.properties#L1), [logback.xml · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/resources/logback.xml#L3) |
| `openapi.properties` | Propiedades del generador de la documentación OpenAPI. Se usa al compilar | Título, versión y descripción de la API, y las vistas Swagger UI, RapiDoc y RapiPDF | Generar la documentación OpenAPI que publica el servicio | [openapi.properties · 1-8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/openapi.properties#L1-L8) |
| `micronaut-cli.yml` | Configuración de la CLI de Micronaut. No se lee al compilar ni al correr | Tipo de aplicación, paquete por defecto, lenguaje, herramienta de construcción, pruebas y funciones del proyecto | Que la CLI de Micronaut genere código nuevo con esos valores | [micronaut-cli.yml · 1-6](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/micronaut-cli.yml#L1-L6) |
| `lombok.config` | Configuración de Lombok, que genera código de las clases al compilar. Se usa al compilar | Marca con `@Generated` el código que genera Lombok y no busca otro `lombok.config` en carpetas superiores | Que las herramientas de cobertura no cuenten el código generado | [lombok.config · 1-2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/lombok.config#L1-L2) |
| `src/test/resources/application.yml` | Configuración de las pruebas. Solo se usa al correrlas | Valores de prueba de `aws.params.*`, `dale.hash`, `header.application` y `cipher.id-token.session-attributes` | Que las pruebas tengan valores sin depender de AWS | [application.yml (test) · 1-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/test/resources/application.yml#L1-L36) |
| `src/test/resources/bootstrap.yml` | Archivo de arranque de las pruebas. Solo se usa al correrlas | Apaga la configuración distribuida y Parameter Store | Que las pruebas no se conecten a Parameter Store | [bootstrap.yml (test) · 1-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/test/resources/bootstrap.yml#L1-L11) |
| `src/test/resources/logback.xml` | Configuración de logs de las pruebas. Solo se usa al correrlas | Logs en consola | Ver el log de las pruebas | [logback.xml (test) · 1-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/test/resources/logback.xml#L1-L28) |

En `logback.xml`, los paquetes del servicio escriben en nivel `info` y los de las librerías internas, en `debug`. El cliente HTTP de Micronaut escribe en `trace`, y los módulos de AWS y de configuración distribuida, en `debug`. [logback.xml · 14-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/resources/logback.xml#L14-L28)

## Variables de entorno

Solo las que el código o la configuración del proyecto leen y que hacen falta para trabajar en él. Van sin valores.

| Variable | Para qué sirve | Evidencia |
|---|---|---|
| `DALE_ENVIRONMENT` | Completa la ruta raíz de Parameter Store. Si falta, se usa el valor por defecto de `bootstrap.yml` | [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/resources/bootstrap.yml#L13) |
| `MICRONAUT_ENVIRONMENTS` | Activa entornos de Micronaut. En un equipo de desarrollo hace falta con `ec2`, porque Parameter Store solo se carga con ese entorno activo. Equivale a la propiedad de sistema `micronaut.environments` | `DefaultEnvironment` de micronaut-inject |
| `MICRONAUT_SERVER_PORT` | Cambia el puerto HTTP, que si no vale 8080. Micronaut la convierte en `micronaut.server.port` | `EnvironmentPropertySource` de micronaut-inject |
| `AWS_REGION` | Región del cliente de Parameter Store de Micronaut, si no está en el perfil de AWS. No cambia la región de DynamoDB ni de KMS, que sale de `aws.params.defaultRegion` | `CredentialsAndRegionFactory` de micronaut-aws-sdk-v2 3.7.0 |

Cómo usarlas para arrancar el servicio está en [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima).
