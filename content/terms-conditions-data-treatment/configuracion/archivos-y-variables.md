---
title: Archivos y variables
summary: Los archivos de configuración del proyecto, qué configura cada uno y las variables de entorno que hacen falta para trabajar en él.
---
# Archivos y variables

La configuración del servicio está repartida en unos pocos archivos del repositorio y en algunas variables del sistema donde corre. Esta página dice qué es cada archivo, qué configura y para qué sirve, y qué variables hay que conocer para trabajar en el servicio.

## Archivos de configuración

| Archivo | Qué es | Qué configura | Para qué sirve | Evidencia |
|---|---|---|---|---|
| `src/main/resources/bootstrap.yml` | Archivo de arranque de Micronaut. Se lee siempre, antes que los demás | Nombre de la aplicación y cómo cargar Parameter Store | Que el servicio traiga de Parameter Store los parámetros que no están en el repositorio | [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/bootstrap.yml#L1-L13) |
| `src/main/resources/application.yml` | Configuración principal del servicio. Se lee siempre | Rutas de la documentación OpenAPI, salud, SQS, endpoint y región de DynamoDB y de SQS, y un cliente HTTP y una caché que nadie usa | Fijar los valores que no cambian entre ambientes | [application.yml · 1-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/application.yml#L1-L46) |
| `src/main/resources/logback.xml` | Configuración de Logback, la librería de logs. Se lee siempre | Logs en consola con fecha, nivel y clase; nivel de cada paquete | Decidir qué se escribe en el log y con qué formato | [logback.xml · 1-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/logback.xml#L1-L32) |
| `src/main/resources/log.properties` | Propiedades que `logback.xml` carga | El nombre de la aplicación para el log | Dar el valor `application` a la configuración de logs, que hoy no lo usa en el formato | [log.properties · 1](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/log.properties#L1), [logback.xml · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/logback.xml#L3), [logback.xml · 10](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/logback.xml#L10) |
| `gradle.properties` | Propiedades de la construcción. Se usa al compilar | Versiones de Java, de Micronaut, del servicio y de las librerías | Tener las versiones en un solo lugar | [gradle.properties · 1-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/gradle.properties#L1-L21) |
| `openapi.properties` | Propiedades del generador de la documentación OpenAPI. Se usa al compilar | Título, versión y descripción de la API, y las vistas Swagger UI, RapiDoc y RapiPdf | Generar la documentación OpenAPI que publica el servicio | [openapi.properties · 1-8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/openapi.properties#L1-L8) |
| `src/test/resources/application.yml` | Configuración de las pruebas. Solo se usa al correrlas | Propiedades de prueba de DynamoDB, Redis, cifrado y cabeceras | Que las pruebas tengan valores sin depender de AWS | [application.yml (test) · 1-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/test/resources/application.yml#L1-L58) |
| `src/test/resources/bootstrap.yml` | Archivo de arranque de las pruebas. Solo se usa al correrlas | Apaga la configuración distribuida y Parameter Store | Que las pruebas no se conecten a Parameter Store | [bootstrap.yml (test) · 4-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/test/resources/bootstrap.yml#L4-L11) |
| `src/test/resources/logback.xml` | Configuración de logs de las pruebas. Solo se usa al correrlas | Logs en consola | Ver el log de las pruebas | [logback.xml (test) · 1-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/test/resources/logback.xml#L1-L28) |

En `logback.xml`, los paquetes del servicio escriben en nivel `info`, y el núcleo de Micronaut, en `error`. Los de configuración distribuida y AWS escriben en `debug`, lo que ayuda a ver qué parámetros se cargan al arrancar. [logback.xml · 14-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/logback.xml#L14-L31)

## Variables de entorno

Solo las que el código o la configuración del proyecto leen y que hacen falta para trabajar en él. Van sin valores.

| Variable | Para qué sirve | Evidencia |
|---|---|---|
| `DALE_ENVIRONMENT` | Completa la ruta raíz de Parameter Store. Si falta, se usa el valor por defecto de `bootstrap.yml` | [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/bootstrap.yml#L13) |
| `MICRONAUT_ENVIRONMENTS` | Activa entornos de Micronaut. En un equipo de desarrollo hace falta con `ec2`, porque Parameter Store solo se carga con ese entorno activo | [Run.run.xml · 8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/.run/Run.run.xml#L8) |
| `MICRONAUT_SERVER_PORT` | Cambia el puerto HTTP, que si no vale 8080. Micronaut la convierte en `micronaut.server.port` | `EnvironmentPropertySource` de micronaut-inject |
| `AWS_REGION` | Región del cliente de Parameter Store, si no está en el perfil de AWS | `CredentialsAndRegionFactory` de micronaut-aws-sdk-v2 3.7.0 |

Cómo usarlas para arrancar el servicio está en [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima).
