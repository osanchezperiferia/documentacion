---
title: Archivos y variables
summary: Los archivos de configuración del proyecto, qué configura cada uno y las variables de entorno que hacen falta para trabajar en él.
---
# Archivos y variables

La configuración del servicio está repartida en unos pocos archivos del repositorio y en algunas variables del sistema donde corre. Esta página dice qué es cada archivo, qué configura y para qué sirve, y qué variables hay que conocer para trabajar en el servicio.

## Archivos de configuración

| Archivo | Qué es | Qué configura | Para qué sirve | Evidencia |
|---|---|---|---|---|
| `src/main/resources/bootstrap.yml` | Archivo de arranque de Micronaut. Se lee siempre, antes que los demás | Nombre de la aplicación y cómo cargar Parameter Store | Que el servicio traiga de Parameter Store los parámetros que no están en el repositorio | [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/bootstrap.yml#L1-L13) |
| `src/main/resources/application.yml` | Configuración principal del servicio. Se lee siempre | Nombre, rutas de la documentación OpenAPI, salud, SQS, hilos y clientes HTTP sin uso, y nombre y concurrencia de la cola | Fijar los valores que no cambian entre ambientes | [application.yml · 1-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/application.yml#L1-L50) |
| `src/main/resources/logback.xml` | Configuración de Logback, la librería de logs. Se lee siempre | Logs en consola con fecha, nivel resaltado en color, clase y mensaje; nivel de cada paquete | Decidir qué se escribe en el log y con qué formato | [logback.xml · 1-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/logback.xml#L1-L33) |
| `src/main/resources/log.properties` | Archivo de la librería interna de log | El nombre de la aplicación, `product-management` | Ninguno: no lo lee ningún código del servicio ni de sus librerías internas | [log.properties · 1](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/log.properties#L1) |
| `openapi.properties` | Configuración de micronaut-openapi, que lo lee al compilar | Título, versión y descripción de la documentación OpenAPI | Llenar los `${api.*}` de `@OpenAPIDefinition` en la documentación que se genera | [openapi.properties · 1-8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/openapi.properties#L1-L8), [Application.java · 15-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L15-L20), [build.gradle · 46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/build.gradle#L46) |
| `src/test/resources/application-test.yml` | Configuración de las pruebas. Solo se usa al correrlas, con el entorno `test` | Propiedades de prueba de AWS, Redis, notificaciones, cifrado y `validate-header.application`; SQS apagado | Que las pruebas tengan valores sin depender de AWS | [application-test.yml · 1-70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/test/resources/application-test.yml#L1-L70) |
| `src/test/resources/bootstrap.yml` | Archivo de arranque de las pruebas | Apaga la configuración distribuida y Parameter Store | Que las pruebas no se conecten a Parameter Store | [bootstrap.yml (test) · 1-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/test/resources/bootstrap.yml#L1-L11) |
| `src/test/resources/logback-test.xml` y `src/test/resources/log.properties` | Configuración de logs de las pruebas | Logs de las pruebas | Que las pruebas escriban su propio log | [logback-test.xml · 1-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/test/resources/logback-test.xml#L1-L30) |

En `logback.xml`, los paquetes del servicio escriben en nivel `info` y las librerías internas en `debug`. El cliente HTTP de Micronaut está en `trace` y `io.micronaut.aws` en `debug`. [logback.xml · 22-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/logback.xml#L22-L28)

Cada línea sigue el patrón `%d{yyyy-MM-dd HH:mm:ss.SS} %highlight([%-5p]) %c{2} - %msg%n`: fecha y hora con centésimas, nivel entre corchetes y resaltado en color, las dos últimas partes del nombre de la clase y el mensaje. No incluye el `requestId` de la petición. [logback.xml · 10](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/logback.xml#L10)

`application.yml` publica la documentación OpenAPI que genera micronaut-openapi en `/swagger/**`, `/rapidoc/**` y `/swagger-ui/**`. [application.yml · 4-17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/application.yml#L4-L17)

## Variables de entorno

Solo las que el código o la configuración del proyecto leen y que hacen falta para trabajar en él. Van sin valores.

| Variable | Para qué sirve | Evidencia |
|---|---|---|
| `DALE_ENVIRONMENT` | Completa la ruta raíz de Parameter Store. Si falta, se usa el valor por defecto de `bootstrap.yml`, `dale-pasarela-dev` | [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/bootstrap.yml#L13) |
| `MICRONAUT_ENVIRONMENTS` | Activa entornos de Micronaut. En un equipo de desarrollo hace falta con `ec2`, porque Parameter Store solo se carga con ese entorno activo. Equivale a la propiedad de sistema `micronaut.environments` | `DefaultEnvironment` de micronaut-inject |
| `MICRONAUT_SERVER_PORT` | Cambia el puerto HTTP, que si no vale 8080. Micronaut la convierte en `micronaut.server.port` | `EnvironmentPropertySource` de micronaut-inject |
| `AWS_REGION` | Región del cliente de Parameter Store de Micronaut, si no está en el perfil de AWS | Cadena de proveedores de región del AWS SDK, que usa micronaut-aws-parameter-store 3.7.0 |

Cómo usarlas para arrancar el servicio está en [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima).
