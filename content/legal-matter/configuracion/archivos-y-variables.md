---
title: Archivos y variables
summary: Los archivos de configuración del proyecto, qué configura cada uno y las variables de entorno que hacen falta para trabajar en él.
---
# Archivos y variables

La configuración del servicio está repartida en unos pocos archivos del repositorio y en algunas variables del sistema donde corre. Esta página dice qué es cada archivo, qué configura y para qué sirve, y qué variables hay que conocer para trabajar en el servicio.

## Archivos de configuración

| Archivo | Qué es | Qué configura | Para qué sirve | Evidencia |
|---|---|---|---|---|
| `src/main/resources/bootstrap.yml` | Archivo de arranque de Micronaut. Se lee siempre, antes que los demás | Nombre de la aplicación y cómo cargar Parameter Store | Que el servicio traiga de Parameter Store los parámetros que no están en el repositorio | [bootstrap.yml · 1-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/bootstrap.yml#L1-L14) |
| `src/main/resources/application.yml` | Configuración principal del servicio. Se lee siempre | CORS, salud, SQS, documentación OpenAPI, región de AWS y datos fijos de los eventos de analítica | Fijar los valores que no cambian entre ambientes | [application.yml · 1-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/application.yml#L1-L40) |
| `src/main/resources/logback.xml` | Configuración de Logback, la librería de logs. Se lee siempre | Logs en consola con fecha, nivel, clase y línea; nivel de cada paquete | Decidir qué se escribe en el log y con qué formato | [logback.xml · 1-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/logback.xml#L1-L26) |
| `src/main/resources/sampling-rules.json` | Reglas de muestreo de AWS X-Ray. Las lee el repositorio de los términos del portal al preparar su traza | Cuántas trazas se registran, por método y ruta | Hoy ninguno: la traza no se envía. Ver [Inconsistencias](inconsistencias.md#trazas-de-x-ray) | [sampling-rules.json · 1-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/sampling-rules.json#L1-L41), [PortalTermsDynamoRepository.java · 64-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/PortalTermsDynamoRepository.java#L64-L65) |
| `src/test/resources/application.yml` | Configuración de las pruebas. Solo se usa al correrlas | Propiedades de prueba | Que las pruebas tengan valores sin depender de AWS | [application.yml (test) · 1-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/test/resources/application.yml#L1-L28) |
| `src/test/resources/bootstrap.yml` | Archivo de arranque de las pruebas. Solo se usa al correrlas | Apaga Parameter Store | Que las pruebas no se conecten a Parameter Store | [bootstrap.yml (test) · 1-8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/test/resources/bootstrap.yml#L1-L8) |
| `bin/main/application.yml` | Copia que está fuera de `src/`. No la lee el build | Puerto y propiedades `management.*` e `info` | Ninguno: el servicio no la usa. Ver [Inconsistencias](inconsistencias.md) | [bin/main/application.yml · 1-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/bin/main/application.yml#L1-L18) |

`src/main/resources/application-k8s.yml`: No se usa en local; aplica solo en los ambientes donde se despliega el servicio. [application-k8s.yml · 1-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/application-k8s.yml#L1-L17)

En `logback.xml`, los paquetes del servicio escriben en nivel `debug`, la carga de Parameter Store en `trace` y el resto en `info`. [logback.xml · 16-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/logback.xml#L16-L25)

El build no usa `bin/main/application.yml`: `build.gradle` no lo nombra ni cambia los `sourceSets`, así que Gradle solo toma los recursos de `src/main/resources`. [build.gradle · 1-204](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L1-L204)

## Variables de entorno

Solo las que el código, la configuración o las librerías del proyecto leen y que hacen falta para trabajar en él. Van sin valores.

| Variable | Para qué sirve | Evidencia |
|---|---|---|
| `DALE_ENVIRONMENT` | Completa la ruta raíz de Parameter Store. Si falta, se usa el valor por defecto de `bootstrap.yml` | [bootstrap.yml · 14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/bootstrap.yml#L14) |
| `MICRONAUT_ENVIRONMENTS` | Activa entornos de Micronaut. En un equipo de desarrollo hace falta con `ec2`, porque Parameter Store solo se carga con ese entorno activo. Equivale a la propiedad de sistema `micronaut.environments` | `DefaultEnvironment` de micronaut-inject 3.6.0 |
| `MICRONAUT_SERVER_PORT` | Cambia el puerto HTTP, que si no vale 8080. Micronaut la convierte en `micronaut.server.port` | `EnvironmentPropertySource` de micronaut-inject 3.6.0 |
| `AWS_XRAY_DAEMON_ADDRESS` | Dirección a la que el SDK de X-Ray enviaría las trazas. Si falta, usa `127.0.0.1:2000` | `DaemonConfiguration.class` en `aws-xray-recorder-sdk-core-2.11.0.jar` |

Cómo usarlas para arrancar el servicio está en [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima).
