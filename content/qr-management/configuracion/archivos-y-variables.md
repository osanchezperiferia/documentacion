---
title: Archivos y variables
summary: Los archivos de configuración del proyecto, qué configura cada uno y las variables de entorno que hacen falta para trabajar en él.
---
# Archivos y variables

La configuración del servicio está repartida en unos pocos archivos del repositorio y en algunas variables del sistema donde corre. Esta página dice qué es cada archivo, qué configura y para qué sirve, y qué variables hay que conocer para trabajar en el servicio.

## Archivos de configuración

| Archivo | Qué es | Qué configura | Para qué sirve | Evidencia |
|---|---|---|---|---|
| `src/main/resources/bootstrap.yml` | Archivo de arranque de Micronaut. Se lee siempre, antes que los demás | Nombre de la aplicación y cómo cargar Parameter Store | Que el servicio traiga de Parameter Store los parámetros que no están en el repositorio | [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/bootstrap.yml#L1-L13) |
| `src/main/resources/application.yml` | Configuración principal del servicio. Se lee siempre | Servidor, salud, SQS, pool de los clientes HTTP, región de AWS, nombres de tres colas, ruta de AppSync, tiempo de espera y pool de las integraciones, y pie de los correos | Fijar los valores que no cambian entre ambientes | [application.yml · 1-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L1-L43) |
| `src/main/resources/logback.xml` | Configuración de Logback, la librería de logs. Se lee siempre | Logs en consola con fecha, nivel, `traceId`, clase y línea; nivel de cada paquete | Decidir qué se escribe en el log y con qué formato | [logback.xml · 3-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/logback.xml#L3-L38) |
| `src/test/resources/application.yml` | Configuración de las pruebas. Solo se usa al correrlas | Propiedades de prueba de servidor, integraciones, correos y cifrado | Que las pruebas tengan valores sin depender de AWS | [application.yml (test) · 1-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/test/resources/application.yml#L1-L36) |
| `src/test/resources/bootstrap.yml` | Archivo de arranque de las pruebas. Solo se usa al correrlas | Apaga la configuración distribuida y Parameter Store | Que las pruebas no se conecten a Parameter Store | [bootstrap.yml (test) · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/test/resources/bootstrap.yml#L4-L13) |
| `src/test/resources/logback-test.xml` | Configuración de logs de las pruebas. Solo se usa al correrlas | Configuración vacía de logs | Usar los valores por defecto de Logback en las pruebas | [logback-test.xml · 1](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/test/resources/logback-test.xml#L1) |
| `bin/main/application.yml` | Copia que está fuera de `src/`. No la lee el build | Puerto, ruta base, mensajes, propiedades `management.*` y la dirección de un servicio | Ninguno: el servicio no la usa. Ver [Inconsistencias](inconsistencias.md) | [bin/main/application.yml · 1-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/bin/main/application.yml#L1-L25) |

`src/main/resources/application-k8s.yml`: No se usa en local; aplica solo en los ambientes donde se despliega el servicio. [application-k8s.yml · 1-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application-k8s.yml#L1-L16)

En `logback.xml`, los paquetes del servicio escriben en nivel `debug`, el cliente HTTP de Micronaut también en `debug`, y el resto en `info` o `error`. [logback.xml · 16-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/logback.xml#L16-L38)

El build no usa `bin/main/application.yml`: `build.gradle` no lo nombra ni cambia los `sourceSets`, así que Gradle solo toma los recursos de `src/main/resources`. [build.gradle · 1-140](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L1-L140)

## Variables de entorno

Solo las que el código o la configuración del proyecto leen y que hacen falta para trabajar en él. Van sin valores.

| Variable | Para qué sirve | Evidencia |
|---|---|---|
| `DALE_ENVIRONMENT` | Completa la ruta raíz de Parameter Store. Si falta, se usa el valor por defecto de `bootstrap.yml` | [bootstrap.yml · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/bootstrap.yml#L13) |
| `MICRONAUT_ENVIRONMENTS` | Activa entornos de Micronaut. En un equipo de desarrollo hace falta con `ec2`, porque Parameter Store solo se carga con ese entorno activo. Equivale a la propiedad de sistema `micronaut.environments` | `DefaultEnvironment` de micronaut-inject 3.6.0 |
| `MICRONAUT_SERVER_PORT` | Cambia el puerto HTTP, que si no vale 8080. Micronaut la convierte en `micronaut.server.port` | `EnvironmentPropertySource` de micronaut-inject 3.6.0 |
| `TZ` | Zona horaria del proceso. Ningún código la lee por nombre; las fechas que el código formatea sin zona usan la del proceso | [UserAvalRequestHeadersFactory.java · 57-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/UserAvalRequestHeadersFactory.java#L57-L58) |

Cómo usarlas para arrancar el servicio está en [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima).
