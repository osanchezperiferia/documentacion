---
title: Archivos y variables
summary: Los archivos de configuración de SDS Management, qué configura cada uno y las variables de entorno que hacen falta.
---
# Archivos y variables

Esta página lista los archivos de configuración que tiene el proyecto, qué configura cada uno y qué variables de entorno necesita el servicio. Sirve para saber dónde cambiar algo y qué preparar antes de arrancarlo.

## Archivos de configuración

| Archivo | Qué es | Qué configura | Para qué sirve | Evidencia |
|---|---|---|---|---|
| `src/main/resources/bootstrap.yml` | Archivo de arranque de Micronaut. Se lee siempre, antes que los demás | Nombre de la aplicación y cómo cargar Parameter Store | Que el servicio traiga de Parameter Store los parámetros que no están en el repositorio | [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/bootstrap.yml#L1-L13) |
| `src/main/resources/application.yml` | Configuración principal del servicio. Se lee siempre | Servidor, CORS, salud, SQS, rutas de Swagger, grupo de hilos del cliente de SDS, concurrencia de las colas, tiempo de espera y pool de las integraciones, y propiedades que nadie lee | Dar los valores que no cambian entre ambientes | [application.yml · 1-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/application.yml#L1-L68) |
| `src/main/resources/logback.xml` | Configuración de Logback, la librería de logs. Se lee siempre | Logs en consola con fecha, nivel, clase y línea; nivel de cada paquete | Decidir qué se escribe en el log y con qué formato | [logback.xml · 1-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/logback.xml#L1-L26) |
| `src/test/resources/application.yml` | Configuración de las pruebas. Solo se usa al correrlas | Nombre, mensajes, propiedades `management.*`, `info.*` y el tiempo de espera y pool de las integraciones | Que las pruebas tengan valores sin depender de AWS | [application.yml (test) · 1-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/test/resources/application.yml#L1-L36) |
| `src/test/resources/bootstrap.yml` | Archivo de arranque de las pruebas. Solo se usa al correrlas | Apaga la configuración distribuida y Parameter Store | Que las pruebas no se conecten a Parameter Store | [bootstrap.yml (test) · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/test/resources/bootstrap.yml#L4-L13) |

`src/main/resources/application-k8s.yml`: No se usa en local; aplica solo en los ambientes donde se despliega el servicio. [application-k8s.yml · 1-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/application-k8s.yml#L1-L16)

En `logback.xml`, los paquetes del servicio escriben en nivel `debug`, el descubrimiento de configuración y los clientes de AWS de Micronaut en `trace`, y el resto en `info`. El formato no tiene un identificador de traza. [logback.xml · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/logback.xml#L8), [logback.xml · 16-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/logback.xml#L16-L25)

## Variables de entorno

Solo las que el código o la configuración del proyecto leen y que hacen falta para trabajar en él. Van sin valores.

| Variable | Para qué sirve | Evidencia |
|---|---|---|
| `DALE_ENVIRONMENT` | Completa la ruta raíz de Parameter Store. Si falta, se usa el valor por defecto de `bootstrap.yml` | [bootstrap.yml · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/bootstrap.yml#L13) |
| `MICRONAUT_ENVIRONMENTS` | Activa entornos de Micronaut. En un equipo de desarrollo hace falta con `ec2`, porque Parameter Store solo se carga con ese entorno activo. Equivale a la propiedad de sistema `micronaut.environments` | `DefaultEnvironment` de micronaut-inject 3.6.0 |
| `MICRONAUT_SERVER_PORT` | Cambia el puerto HTTP, que si no vale 8080. Micronaut la convierte en `micronaut.server.port` | `EnvironmentPropertySource` de micronaut-inject 3.6.0 |
| `AWS_REGION` | Región del cliente de Parameter Store, si no está en el perfil de AWS | `CredentialsAndRegionFactory` de micronaut-aws-sdk-v2 3.7.0, [build.gradle · 53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/build.gradle#L53) |
| `AWS_PARAMS_DEFAULTREGION` | Da `aws.params.defaultRegion`, la región de los clientes de S3 y SQS, si no llega de Parameter Store. Ver [Inconsistencias](inconsistencias.md) | [S3Configuration.java · 16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/aws/queue/S3Configuration.java#L16), [SqsConfiguration.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/aws/queue/SqsConfiguration.java#L26) |
| `TZ` | Zona horaria del proceso. Ningún código la lee por nombre, pero la fecha de compensación se toma con la hora local del proceso | [UserSDSHandler.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L29), [CommonConstant.java · 69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L69) |

`application.yml` usa además `URL_GOU`, en `image.resource`, pero ningún código lee esa propiedad: no hace falta definirla. [application.yml · 47-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/application.yml#L47-L48)

Cómo usarlas para arrancar el servicio está en [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima).
