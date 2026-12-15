---
title: Archivos y variables
summary: Archivos y variables que intervienen en la configuración del servicio.
---
# Archivos y variables

Esta página lista los archivos que el servicio lee y la variable que cambia la ruta de sus parámetros externos. No muestra valores propios de ambientes.

## Archivos de configuración

| Archivo | Qué es | Qué configura | Para qué sirve | Evidencia |
|---|---|---|---|---|
| `application.yml` | Configuración principal | Nombre, salud, SQS, endpoint AppSync y timeout por defecto | Entregar valores locales del servicio | [application.yml · 1-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L1-L45) |
| `bootstrap.yml` | Configuración de arranque | Cliente de configuración y Parameter Store | Cargar parámetros externos antes de crear el servicio | [bootstrap.yml · 1-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L1-L13) |
| `application-k8s.yml` | Archivo adicional de aplicación | Nombre, salud y parámetros AWS | No se usa en local; aplica solo en los ambientes donde se despliega el servicio | [application-k8s.yml · 1-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application-k8s.yml#L1-L16) |
| `logback.xml` | Configuración de logs | Formato, niveles y consola | Añadir fecha, nivel y `traceId` a los logs | [logback.xml · 3-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/logback.xml#L3-L26) |
| `src/test/resources/application.yml` | Configuración de pruebas | Salud y timeout por defecto | Ejecutar pruebas con valores locales | [application.yml (test) · 1-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/test/resources/application.yml#L1-L27) |
| `src/test/resources/bootstrap.yml` | Arranque de pruebas | Desactiva Parameter Store | Evitar llamadas a Parameter Store durante pruebas | [bootstrap.yml (test) · 1-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/test/resources/bootstrap.yml#L1-L13) |

## Variables de entorno

| Variable | Para qué sirve | Evidencia |
|---|---|---|
| `DALE_ENVIRONMENT` | Selecciona la ruta raíz de Parameter Store. Sin valor usa `dale-portal-pro` en producción y `dale-portal-dev` en pruebas | [bootstrap.yml · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L13), [bootstrap.yml (test) · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/test/resources/bootstrap.yml#L13) |
