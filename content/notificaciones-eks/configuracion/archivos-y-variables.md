---
title: Archivos y variables
summary: Los archivos de configuración del proyecto, qué configura cada uno y las variables de entorno que hacen falta para trabajar en él.
---
# Archivos y variables

La configuración del servicio está repartida en unos pocos archivos del repositorio y en algunas variables del sistema donde corre. Esta página dice qué es cada archivo, qué configura y para qué sirve, y qué variables hay que conocer para trabajar en el servicio.

## Archivos de configuración

| Archivo | Qué es | Qué configura | Para qué sirve | Evidencia |
|---|---|---|---|---|
| `src/main/resources/bootstrap.yml` | Archivo de arranque de Micronaut. Se lee siempre, antes que los demás | Nombre de la aplicación y cómo cargar Parameter Store | Que el servicio traiga de Parameter Store lo que no está en el repositorio | [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/bootstrap.yml#L1-L13) |
| `src/main/resources/application.yml` | Configuración principal del servicio. Se lee siempre | Servidor, cola de SQS y tabla de plantillas | Fijar los valores que no cambian entre ambientes | [application.yml · 1-28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/application.yml#L1-L28) |
| `src/main/resources/logback.xml` | Configuración de Logback, la librería de logs. Se lee siempre | Logs en consola con fecha, nivel, clase, línea y mensaje; nivel de cada paquete | Decidir qué se escribe en el log y con qué formato | [logback.xml · 1-22](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/logback.xml#L1-L22) |
| `src/test/resources/application-test.yml` | Configuración de las pruebas. Solo se usa al correrlas | Propiedades de prueba y la cola apagada | Que las pruebas tengan valores sin depender de AWS | [application-test.yml (test) · 1-50](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/test/resources/application-test.yml#L1-L50) |
| `src/test/resources/bootstrap.yml` | Archivo de arranque de las pruebas. Solo se usa al correrlas | Apaga la configuración distribuida y Parameter Store | Que las pruebas no se conecten a Parameter Store | [bootstrap.yml (test) · 1-12](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/test/resources/bootstrap.yml#L1-L12) |
| `src/test/resources/logback-test.xml` | Configuración de logs de las pruebas. Solo se usa al correrlas | Nada: está vacía | Que las pruebas no usen la configuración de logs del servicio | [logback-test.xml (test) · 1](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/test/resources/logback-test.xml#L1) |

En `logback.xml`, el nivel general es `info`. Los paquetes de Micronaut que cargan la configuración y los de AWS están en `trace`; el cliente HTTP, en `debug`, y el resto de HTTP, en `error`. [logback.xml · 12-21](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/logback.xml#L12-L21)

## Variables de entorno

Solo las que el código o la configuración del proyecto leen y que hacen falta para trabajar en él. Van sin valores.

| Variable | Para qué sirve | Evidencia |
|---|---|---|
| `DALE_ENVIRONMENT` | Completa la ruta raíz de Parameter Store. Si falta, se usa el valor por defecto de `bootstrap.yml` | [bootstrap.yml · 13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/bootstrap.yml#L13) |
| `MICRONAUT_ENVIRONMENTS` | Activa entornos de Micronaut. En un equipo de desarrollo hace falta con `ec2` para cargar Parameter Store | `AWSParameterStoreConfigClient` de micronaut-aws-parameter-store 3.7.0 |
| `AWS_REGION` | Región de Parameter Store al arrancar y del cliente de S3 | [SslConfig.java · 29](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/SslConfig.java#L29), [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/bootstrap.yml#L6-L13) |
| `MICRONAUT_JMS_SQS_ENABLED` | En `false` apaga la cola, para arrancar sin AWS | [NotificationListener.java · 35](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L35) |
| `CIPHER_AES_SECRET_KEY`, `CIPHER_AES_TRANSFORMATION` | Dan las propiedades del filtro HTTP cuando no se usa Parameter Store | `AESDecryptionService.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar` |
| `MICRONAUT_SERVER_PORT` | Cambia el puerto HTTP, que si no vale 8080 | [application.yml · 4-5](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/application.yml#L4-L5) |

Cómo usarlas para arrancar el servicio está en [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima).
