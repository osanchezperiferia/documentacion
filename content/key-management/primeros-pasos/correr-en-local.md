---
title: Correr en local
summary: Qué hace falta para levantar Key Management localmente, configurar sus dependencias y comprobar su salud.
---
# Correr en local

Para levantar Key Management no basta con clonar el repositorio. El servicio requiere Java, sus tres librerías internas y configuración de AWS para leer parámetros, datos y el certificado usado por algunas llamadas HTTP.

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y ejecutar el servicio | [build.gradle · 148-150](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L148-L150) |
| Gradle Wrapper | Construir y arrancar sin instalar Gradle globalmente | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/gradle/wrapper/gradle-wrapper.properties#L3) |
| Credenciales AWS | Leer Parameter Store, DynamoDB y el archivo de certificado de S3 | [bootstrap.yml · 7-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/bootstrap.yml#L7-L14), [SslConfig.java · 17-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/SslConfig.java#L17-L24) |

## Librerías internas

| Librería | Para qué la usa el servicio | Evidencia |
|---|---|---|
| `dale-pasarela-commons:1.1.0-6` | Utilidades comunes del portal | [build.gradle · 36-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L36-L39) |
| `dale-portal-lib-encryption-utilities:3.6.0-0.28` | Cifrado y lectura del token de cuenta | [build.gradle · 37-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L37-L39) |
| `dale-pasarela-application-log:1.0.7-0` | Aspectos de trazabilidad | [build.gradle · 39-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L39-L43) |

Los JAR están en `librerias/`. No cambies sus versiones para el repositorio ni subas cambios locales.

> **Por validar.** El código no indica de dónde obtener estas librerías si falta alguna en `librerias/`.

## Configuración mínima

Define `DALE_ENVIRONMENT` para formar la ruta de Parameter Store. El servicio carga propiedades seguras desde esa ruta. La región de DynamoDB, URLs, claves y nombres de tablas llegan desde allí. Ver [Configuración](../configuracion/index.md).

## Arrancar y comprobar

En PowerShell:

```powershell
$env:DALE_ENVIRONMENT = "<entorno>"
.\gradlew.bat run
```

En bash:

```bash
export DALE_ENVIRONMENT=<entorno>
./gradlew run
```

En IntelliJ IDEA, abre el proyecto como Gradle, selecciona JDK 11 y ejecuta la clase `com.avaldigitallabs.commerceportal.ms.Application`.

El puerto por defecto de Micronaut es 8080 porque el archivo principal no lo modifica. Comprueba `GET http://localhost:8080/health`. [application.yml · 4-10](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/application.yml#L4-L10)