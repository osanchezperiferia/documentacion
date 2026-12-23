---
title: Archivos y variables
summary: Los archivos de configuración del proyecto, qué configura cada uno y las variables de entorno que hacen falta para trabajar en él.
---
# Archivos y variables

La configuración del servicio está repartida en unos pocos archivos del repositorio y en algunas variables del sistema donde corre. Esta página dice qué es cada archivo, qué configura y para qué sirve, y qué variables hay que conocer para trabajar en el servicio.

## Archivos de configuración

| Archivo | Qué es | Qué configura | Para qué sirve | Evidencia |
|---|---|---|---|---|
| `src/main/resources/bootstrap.yml` | Archivo de arranque de Micronaut. Se lee siempre, antes que los demás | Nombre de la aplicación y cómo cargar Parameter Store | Que el servicio traiga de Parameter Store los parámetros que no están en el repositorio | [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/resources/bootstrap.yml#L1-L13) |
| `src/main/resources/application.yml` | Configuración principal del servicio. Se lee siempre | CORS, hilos de los clientes HTTP, tiempo de espera y pool de las integraciones | Fijar los valores que no cambian entre ambientes | [application.yml · 1-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/resources/application.yml#L1-L45) |
| `src/main/resources/logback.xml` | Configuración de Logback, la librería de logs. Se lee siempre | Logs en consola con fecha, nivel, clase, línea y mensaje; nivel de cada paquete | Decidir qué se escribe en el log y con qué formato | [logback.xml · 1-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/resources/logback.xml#L1-L37) |
| `src/main/resources/log.properties` | Propiedades que carga `logback.xml` | El nombre de la aplicación | Ninguno: el formato del log no usa ese dato. Ver [Inconsistencias](inconsistencias.md) | [log.properties · 1](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/resources/log.properties#L1), [logback.xml · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/resources/logback.xml#L3) |
| `openapi.properties` | Configuración del generador de OpenAPI. Se lee al compilar | Vistas de la documentación y título, versión y descripción de la API | Generar la documentación OpenAPI de los endpoints | [openapi.properties · 1-8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/openapi.properties#L1-L8) |
| `src/test/resources/application-test.yml` | Configuración de las pruebas. Solo se usa al correrlas | Propiedades de prueba de Redis, S3, cifrado, ATH y cabeceras | Que las pruebas tengan valores sin depender de AWS | [application-test.yml (test) · 1-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/test/resources/application-test.yml#L1-L77) |
| `src/test/resources/bootstrap.yml` | Archivo de arranque de las pruebas. Solo se usa al correrlas | Apaga la configuración distribuida y Parameter Store | Que las pruebas no se conecten a Parameter Store | [bootstrap.yml (test) · 4-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/test/resources/bootstrap.yml#L4-L11) |

`src/main/resources/application-k8s.yml`: No se usa en local; aplica solo en los ambientes donde se despliega el servicio. [application-k8s.yml · 1-16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/resources/application-k8s.yml#L1-L16)

En `logback.xml`, los paquetes del servicio, los de las librerías internas y tres de Micronaut (`http.client`, `discovery` y `aws`) escriben en nivel `debug`; el resto, en `info` o `error`. [logback.xml · 14-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/resources/logback.xml#L14-L36)

## Variables de entorno

Solo las que la configuración del proyecto lee y que hacen falta para trabajar en él. Van sin valores.

| Variable | Para qué sirve | Evidencia |
|---|---|---|
| `DALE_ENVIRONMENT` | Completa la ruta raíz de Parameter Store. Si falta, se usa el valor por defecto de `bootstrap.yml` | [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/resources/bootstrap.yml#L13) |
| `MICRONAUT_ENVIRONMENTS` | Activa entornos de Micronaut. En un equipo de desarrollo hace falta con `ec2`, porque Parameter Store solo se carga con ese entorno activo. Equivale a la propiedad de sistema `micronaut.environments` | `DefaultEnvironment` de micronaut-inject 3.6.0 |
| `MICRONAUT_SERVER_PORT` | Cambia el puerto HTTP, que si no vale 8080. Micronaut la convierte en `micronaut.server.port` | `EnvironmentPropertySource` de micronaut-inject 3.6.0 |
| `AWS_REGION` | Región de Parameter Store y del cliente de S3 del servicio, si no está en el perfil de AWS | [SslConfig.java · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/SslConfig.java#L29), `CredentialsAndRegionFactory` de micronaut-aws-sdk-v2 |
| `TZ` | Zona horaria del proceso. Ningún código la lee por nombre; la cabecera `X-NextDt` lleva la hora en la zona del proceso | [GenerateOtpRequestHeadersFactory.java · 40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L40), [LegalRequestHeadersFactory.java · 53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L53) |

Cómo usarlas para arrancar el servicio está en [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima).
