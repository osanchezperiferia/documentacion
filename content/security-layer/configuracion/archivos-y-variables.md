---
title: Archivos y variables
summary: Los archivos de configuración del proyecto, qué configura cada uno y las variables de entorno que hacen falta para trabajar en él.
---
# Archivos y variables

La configuración del servicio está repartida en archivos del repositorio y variables del sistema donde corre. Esta página identifica cada archivo, qué configura y las variables que hay que conocer para trabajar en el servicio.

## Archivos de configuración

| Archivo | Qué es | Qué configura | Para qué sirve | Evidencia |
|---|---|---|---|---|
| `src/main/resources/bootstrap.yml` | Archivo de arranque de Micronaut. Se lee antes que los demás | Nombre de la aplicación y cómo cargar Parameter Store | Que el servicio traiga de Parameter Store los parámetros que no están en el repositorio | [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/bootstrap.yml#L1-L13) |
| `src/main/resources/application.yml` | Configuración principal del servicio. Se lee siempre | Servidor, salud, SQS, recursos de OpenAPI, región de AWS, cola de notificaciones, cifrado, analítica, carga masiva y tiempo de espera | Fijar los valores que están versionados | [application.yml · 1-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L1-L88) |
| `src/main/resources/logback.xml` | Configuración de Logback. Se lee siempre | Logs en consola con fecha, nivel, clase y mensaje; nivel de cada paquete | Decidir qué se escribe en el log y con qué formato | [logback.xml · 3-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/logback.xml#L3-L43) |
| `src/test/resources/application.yml` | Configuración de las pruebas. Solo se usa al correrlas | Propiedades de prueba de servidor, Cognito, SQS, validación de contraseñas, cifrado y tiempo de espera | Que las pruebas tengan valores sin depender de AWS Parameter Store | [application.yml (test) · 1-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/test/resources/application.yml#L1-L61) |
| `src/test/resources/bootstrap.yml` | Archivo de arranque de las pruebas. Solo se usa al correrlas | Apaga la configuración distribuida y Parameter Store | Que las pruebas no se conecten a Parameter Store | [bootstrap.yml (test) · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/test/resources/bootstrap.yml#L4-L13) |
| `src/main/resources/carga_menu.json` | Datos JSON versionados, en el formato de carga por lotes de DynamoDB | Diez opciones de menú para la [tabla de menú](../arquitectura/datos.md#tabla-de-menú) | Llenar esa tabla a mano. El servicio no lee este archivo | [carga_menu.json · 1-160](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/carga_menu.json#L1-L160) |
| `src/main/resources/readme_carga` | Archivo de texto versionado | Nada: solo trae el comando `aws dynamodb batch-write-item` | Saber cómo cargar `carga_menu.json` en la tabla de menú | [readme_carga · 1-4](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/readme_carga#L1-L4) |

`src/main/resources/application-k8s.yml`: No se usa en local; aplica solo en los ambientes donde se despliega el servicio. [application-k8s.yml · 1-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application-k8s.yml#L1-L16)

En `logback.xml`, los paquetes `io.netty`, varios de Micronaut y el cliente HTTP registran errores. El paquete del servicio registra `info`; el cliente HTTP registra `trace`. [logback.xml · 12-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/logback.xml#L12-L42)

## Variables de entorno

Solo las que el código o la configuración del proyecto leen y que hacen falta para trabajar en él. Van sin valores.

| Variable | Para qué sirve | Evidencia |
|---|---|---|
| `DALE_ENVIRONMENT` | Completa la ruta raíz de Parameter Store. Si falta, se usa el valor por defecto de `bootstrap.yml` | [bootstrap.yml · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/bootstrap.yml#L13) |
| `MICRONAUT_ENVIRONMENTS` | Activa entornos de Micronaut. En un equipo de desarrollo hace falta con `ec2`, porque Parameter Store solo se carga con ese entorno activo. Equivale a `micronaut.environments` | `DefaultEnvironment` de micronaut-inject 3.6.0 |
| `MICRONAUT_SERVER_PORT` | Cambia el puerto HTTP, que si no vale 8080. Micronaut la convierte en `micronaut.server.port` | `EnvironmentPropertySource` de micronaut-inject 3.6.0 |
| `AWS_REGION` | Aporta la región al cliente de Parameter Store mediante la cadena de credenciales y región de AWS SDK | `CredentialsAndRegionFactory` de micronaut-aws-sdk-v2 3.7.0 |
| `TZ` | Zona horaria del proceso. Ningún código la lee por nombre | No hay lectura por nombre en el repositorio |

Cómo usarlas para arrancar el servicio está en [Correr en local](../primeros-pasos/correr-en-local.md#configuración-mínima).
