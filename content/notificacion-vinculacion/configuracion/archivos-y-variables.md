---
title: Archivos y variables
summary: Los archivos de configuración del proyecto, qué configura cada uno y las variables de entorno que sirven para trabajar en él.
---
# Archivos y variables

La configuración del servicio está repartida en unos pocos archivos del repositorio y en algunas variables del sistema donde corre. Esta página dice qué es cada archivo, qué configura y para qué sirve, y qué variables hay que conocer para trabajar en el servicio.

## Archivos de configuración

| Archivo | Qué es | Qué configura | Para qué sirve | Evidencia |
|---|---|---|---|---|
| `src/main/resources/bootstrap.yml` | Archivo de arranque de Micronaut. Se lee antes que los demás | Nombre de la aplicación y cómo cargar Parameter Store | Que el servicio pueda traer sus parámetros de AWS | [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/bootstrap.yml#L1-L13) |
| `src/main/resources/application.yml` | Configuración principal del servicio. Se lee siempre | Puerto, CORS, documentación Swagger, tema SNS, Commerce Management, reintentos y tiempo de espera | Dar un valor inicial a cada propiedad | [application.yml · 1-43](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/application.yml#L1-L43) |
| `src/main/resources/logback.xml` | Configuración de Logback, la librería de logs | Logs en consola con fecha, nivel, clase y mensaje; nivel `info` general y `TRACE` para la carga de configuración | Decidir qué se escribe en el log y con qué formato | [logback.xml · 3-19](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/logback.xml#L3-L19) |
| `src/main/resources/i18n/messages.properties` | Textos de los mensajes de error | Los mensajes de validación, el de `X-RqUID` y el de comercio no encontrado | Cambiar un texto sin tocar el código | [messages.properties · 1-10](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/i18n/messages.properties#L1-L10), [MessagesFactory.java · 19-24](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/MessagesFactory.java#L19-L24) |
| `build.gradle` | Archivo de construcción de Gradle | Plugins, dependencias, versión de Java, pruebas y clase principal | Compilar, probar y arrancar el servicio | [build.gradle · 1-131](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L1-L131) |
| `gradle.properties` | Propiedades de Gradle | Versión de Micronaut, versión del servicio y opciones de Gradle | Fijar versiones y el comportamiento de la construcción | [gradle.properties · 1-7](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/gradle.properties#L1-L7) |
| `settings.gradle` | Nombre del proyecto en Gradle | `rootProject.name` | Dar nombre al módulo y al jar | [settings.gradle · 1](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/settings.gradle#L1) |
| `openapi.properties` | Opciones de Micronaut OpenAPI al compilar | Swagger UI. También define una versión y una descripción, que no tienen efecto: ver [Inconsistencias](inconsistencias.md) | Generar la página de Swagger del servicio | [openapi.properties · 1-3](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/openapi.properties#L1-L3) |
| `api-docs.json` | Contrato de la API en formato Swagger 2.0, escrito aparte del código | Ruta, cabeceras, códigos de respuesta y acceso de `POST /v1/bonding` | Describir la API. El servicio no lo lee, y no coincide del todo con el código: ver [Inconsistencias](inconsistencias.md) | [api-docs.json · 1-179](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/api-docs.json#L1-L179) |
| `lombok.config` | Opciones de Lombok al compilar | Marca el código que genera Lombok | Distinguir el código generado, por ejemplo al medir la cobertura | [lombok.config · 1](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/lombok.config#L1) |
| `src/test/resources/application.yml` | Configuración de las pruebas. Solo se usa al correrlas | Una dirección local, un reintento y el tiempo de espera | Que las pruebas no dependan de otros sistemas | [application.yml (test) · 1-20](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/test/resources/application.yml#L1-L20) |
| `src/test/resources/bootstrap.yml` | Archivo de arranque de las pruebas | Solo el nombre de la aplicación, sin Parameter Store | Que las pruebas no se conecten a AWS | [bootstrap.yml (test) · 1-3](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/test/resources/bootstrap.yml#L1-L3) |
| `src/test/resources/logback-test.xml` | Configuración de logs de las pruebas | Configuración vacía de logs | Reemplazar la de `logback.xml` al correr las pruebas | [logback-test.xml · 1](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/test/resources/logback-test.xml#L1) |

## Variables de entorno

Solo las que sirven para trabajar en el servicio. Ninguna es obligatoria para arrancar en local.

| Variable | Para qué sirve | Evidencia |
|---|---|---|
| `DALE_ENVIRONMENT` | Completa la ruta raíz de Parameter Store. Si falta, se usa el valor por defecto de `bootstrap.yml` | [bootstrap.yml · 13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/bootstrap.yml#L13) |
| `MICRONAUT_ENVIRONMENTS` | Activa entornos de Micronaut. Con `ec2`, el servicio lee Parameter Store en un equipo de desarrollo | `DefaultEnvironment` de micronaut-inject 3.6.0 |
| `AWS_REGION` | Región del cliente de Parameter Store. Con `ec2` activo y sin región, el servicio no arranca | [build.gradle · 46](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L46) |
| `SERVICES_COMMERCE_MANAGEMENT_HOST` | Cambia la dirección de Commerce Management. Micronaut la convierte en `services.commerce-management.host` | [CommerceHttpClient.java · 19](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/CommerceHttpClient.java#L19) |
| `AWS_SNS_TOPIC_ARN` | Cambia el tema SNS. Micronaut la convierte en `aws.sns.topic-arn` | [SnsConfiguration.java · 20-27](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/aws/SnsConfiguration.java#L20-L27) |
| `MICRONAUT_SERVER_PORT` | Cambia el puerto HTTP. Micronaut la convierte en `micronaut.server.port` | [application.yml · 4-5](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/application.yml#L4-L5) |

Si Parameter Store está activo y tiene la misma propiedad, gana Parameter Store: ver [Flujo](index.md#flujo).

Cómo usarlas para arrancar el servicio está en [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima).
