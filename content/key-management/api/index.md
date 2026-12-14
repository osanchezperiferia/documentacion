---
title: Introducción
summary: Grupos de endpoints de Key Management, respuestas comunes y trazabilidad.
---
# Introducción

La API de Key Management es HTTP con JSON. Esta página agrupa sus rutas y describe lo común. Cada página de endpoint explica su entrada, salida y llamadas.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Llaves | Inscribir, consultar, actualizar, eliminar, bloquear y suspender | 7 | [Llaves](llaves/index.md) |
| Sugerencias y notificaciones | Consultar sugerencias, notificar y consultar fallos | 3 | [Sugerencias y notificaciones](sugerencias/index.md) |
| Términos | Guardar y consultar aceptación | 2 | [Términos](terminos/index.md) |
| Trazabilidad | Guardar trazabilidad | 1 | [Trazabilidad](trazabilidad/index.md) |

Micronaut también publica `GET /health`. [application.yml · 8-10](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/application.yml#L8-L10)

## Cómo responde la API

| Caso | HTTP | Cuerpo |
|---|---|---|
| Falta el body | 400 | Error generado por Micronaut |
| Falta una cabecera requerida por el controlador | 400 | Error generado por Micronaut |
| Operación de llave con fallo HTTP, timeout o JSON inválido | 200 | `GeneralKeyResponse` con `X-RqUID: ERROR` y descripción |
| Falla DynamoDB al guardar trazabilidad | 200 | `TraceabilityResponse` con código de error |

## Trazabilidad

El filtro HTTP crea `traceId` desde `x-amzn-requestid`, `X-Request-ID` o un UUID. Logback lo incluye en el formato de consola. [TraceIdFilter.java · 14-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/events/TraceIdFilter.java#L14-L29), [logback.xml · 3-9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/logback.xml#L3-L9) |