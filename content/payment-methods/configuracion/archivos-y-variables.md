---
title: Archivos y variables
summary: Los archivos de configuración del proyecto, qué configura cada uno y las variables de entorno que hacen falta para trabajar en él.
---
# Archivos y variables

La configuración del servicio está repartida en unos pocos archivos del repositorio y en algunas variables del sistema donde corre. Esta página dice qué es cada archivo, qué configura y para qué sirve, y qué variables hay que conocer para trabajar en el servicio.

## Archivos de configuración

| Archivo | Qué es | Qué configura | Para qué sirve | Evidencia |
|---|---|---|---|---|
| `src/main/resources/bootstrap.yml` | Archivo de arranque de Micronaut. Se lee siempre, antes que los demás | Nombre de la aplicación y cómo cargar Parameter Store | Que el servicio traiga de Parameter Store los parámetros que no están en el repositorio | [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/bootstrap.yml#L1-L13) |
| `src/main/resources/application.yml` | Configuración principal del servicio. Se lee siempre | HTTPS, rutas de la documentación OpenAPI, salud, cliente HTTP de la caché de usuario, datos de CSC y tiempo de espera | Fijar los valores que no cambian entre ambientes | [application.yml · 1-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/application.yml#L1-L48) |
| `src/main/resources/logback.xml` | Configuración de Logback, la librería de logs. Se lee siempre | Logs en consola con fecha, `requestId`, aplicación, clase y nivel; nivel de cada paquete | Decidir qué se escribe en el log y con qué formato | [logback.xml · 1-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/logback.xml#L1-L32) |
| `src/main/resources/log.properties` | Propiedades que `logback.xml` carga | El nombre de la aplicación para el log | Dar el valor `application` a cada línea del log | [log.properties · 1](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/log.properties#L1), [logback.xml · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/logback.xml#L3) |
| `openapi.properties` | Propiedades del generador de la documentación OpenAPI. Se usa al compilar | Título, versión y descripción de la API, y las vistas Swagger UI y RapiDoc | Generar la documentación OpenAPI que publica el servicio | [openapi.properties · 1-8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/openapi.properties#L1-L8) |
| `src/test/resources/application-test.yml` | Configuración de las pruebas. Solo se usa al correrlas | Propiedades de prueba de CSC, S3, caché de usuario y tiempo de espera | Que las pruebas tengan valores sin depender de AWS | [application-test.yml · 1-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/test/resources/application-test.yml#L1-L62) |
| `src/test/resources/bootstrap.yml` | Archivo de arranque de las pruebas. Solo se usa al correrlas | Apaga la configuración distribuida y Parameter Store | Que las pruebas no se conecten a Parameter Store | [bootstrap.yml (test) · 1-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/test/resources/bootstrap.yml#L1-L11) |
| `src/test/resources/logback-test.xml` | Configuración de logs de las pruebas. Solo se usa al correrlas | Logs en consola, con los paquetes del servicio en `debug` | Ver más detalle en el log de las pruebas | [logback-test.xml · 1-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/test/resources/logback-test.xml#L1-L30) |

En `logback.xml`, los paquetes del servicio escriben en nivel `info`, y los de `com.avaldigitallabs.lib`, `io.micronaut.discovery` e `io.micronaut.aws`, en `debug`. [logback.xml · 14-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/logback.xml#L14-L31)

## Variables de entorno

Solo las que el código o la configuración del proyecto leen y que hacen falta para trabajar en él. Van sin valores.

| Variable | Para qué sirve | Evidencia |
|---|---|---|
| `DALE_ENVIRONMENT` | Completa la ruta raíz de Parameter Store. Si falta, se usa el valor por defecto de `bootstrap.yml` | [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/bootstrap.yml#L13) |
| `MICRONAUT_ENVIRONMENTS` | Activa entornos de Micronaut. En un equipo de desarrollo hace falta con `ec2`, porque Parameter Store solo se carga con ese entorno activo. Equivale a la propiedad de sistema `micronaut.environments` | `DefaultEnvironment` de micronaut-inject 3.6.0 |
| `MICRONAUT_SERVER_PORT` | Cambia el puerto HTTP, que si no vale 8080. Micronaut la convierte en `micronaut.server.port` | `EnvironmentPropertySource` de micronaut-inject 3.6.0 |
| `MICRONAUT_SERVER_SSL_PORT` | Cambia el puerto HTTPS, que si no vale 8443. Micronaut la convierte en `micronaut.server.ssl.port` | `EnvironmentPropertySource` de micronaut-inject 3.6.0 |
| `AWS_REGION` | Región del cliente que carga Parameter Store al arrancar, si no está en el perfil de AWS | `CredentialsAndRegionFactory` de micronaut-aws-sdk-v2 3.7.0 |

Cómo usarlas para arrancar el servicio está en [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima).
