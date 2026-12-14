---
title: Archivos y variables
summary: Los archivos del repositorio que configuran Key Management y sus variables de entorno.
---
# Archivos y variables

Esta página identifica los archivos que participan en la configuración y la variable que el proyecto lee para formar la ruta de parámetros.

## Archivos de configuración

| Archivo | Qué es | Qué configura | Para qué sirve | Evidencia |
|---|---|---|---|---|
| `src/main/resources/bootstrap.yml` | Archivo de arranque | Nombre y Parameter Store | Cargar parámetros externos | [bootstrap.yml · 1-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/bootstrap.yml#L1-L14) |
| `src/main/resources/application.yml` | Configuración principal | Salud, CORS, timeout y pool | Fijar valores locales | [application.yml · 1-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/application.yml#L1-L19) |
| `src/main/resources/logback.xml` | Configuración de logs | Formato y niveles del log | Incluir `traceId` en logs | [logback.xml · 3-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/logback.xml#L3-L26) |
| `src/test/resources/application.yml` | Configuración de pruebas | Salud y timeout | Ejecutar pruebas | [application.yml (test) · 1-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/test/resources/application.yml#L1-L16) |
| `src/test/resources/bootstrap.yml` | Arranque de pruebas | Apaga Parameter Store | Evitar llamadas externas en pruebas | [bootstrap.yml (test) · 1-8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/test/resources/bootstrap.yml#L1-L8) |

## Variables de entorno

| Variable | Para qué sirve | Evidencia |
|---|---|---|
| `DALE_ENVIRONMENT` | Forma la ruta raíz de Parameter Store | [bootstrap.yml · 10-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/bootstrap.yml#L10-L14) |