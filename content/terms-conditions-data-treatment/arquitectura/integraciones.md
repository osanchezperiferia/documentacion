---
title: Integraciones
summary: La cola en la que escribe Terms Conditions Data Treatment y los demás sistemas que usa por medio de librerías.
---
# Integraciones

Esta página lista los sistemas externos que usa Terms Conditions Data Treatment: la cola en la que deja sus eventos y las librerías con las que lee la configuración y el perfil del usuario. El servicio no llama por HTTP a otros sistemas y no lee colas.

## Colas

La cola es de SQS y el servicio escribe en ella con Micronaut JMS, a través de la librería interna de analítica.

| Cola | Nombre (propiedad y valor) | Lee o escribe | Para qué | Detalle |
|---|---|---|---|---|
| Cola de analítica | `aws.sqs.analytic-queue`; no está en `application.yml` y la librería pone por defecto `dale-portal-sqs-analytics-kinesis-sender` · `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar` | Escribe | Dejar un evento `ACEPT_TERM` con cada aceptación y con los intentos rechazados | [Guardar confirmación](../api/confirmaciones/guardar-confirmacion.md#mensaje-a-la-cola-de-analítica), [Consultar versión vigente](../api/versiones/consultar-version.md#mensaje-a-la-cola-de-analítica) |

El cliente de SQS toma su endpoint y su región de `aws.sqs.endpoint` y `aws.sqs.region`. [SqsClientFactory.java · 28-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/queue/SqsClientFactory.java#L28-L38), [SqsConfiguration.java · 15-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/queue/SqsConfiguration.java#L15-L22)

## Otros

| Sistema | Para qué | Medio | Configuración (propiedad) | Detalle |
|---|---|---|---|---|
| Parameter Store | Dar las propiedades que no están en el repositorio | AWS Systems Manager, al arrancar | La ruta depende del ambiente · [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/bootstrap.yml#L6-L13) | [Cómo se carga](../configuracion/index.md) |
| Librería de cifrado | Descifrar `idtoken` en cada petición | Librería interna `dale-portal-lib-encryption-utilities` · [build.gradle · 79-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L79-L81) | `cipher.*`, ver [Propiedades](../configuracion/propiedades.md#seguridad-y-cifrado) | [Filtro de sesión](../api/index.md#filtro-de-sesión) |
| Librería de Redis | Leer el perfil del usuario | Librería interna `dale-portal-lib-redis-utilities` · [build.gradle · 85-87](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L85-L87) | `aws.redis.*`, ver [Propiedades](../configuracion/propiedades.md#aws) | [Caché del usuario](datos.md#caché-del-usuario) |
| Librería de utilidades | Firmar la huella de la confirmación | Librería interna `dale-pasarela-commons` · [build.gradle · 78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L78) | `jwt-hash`, ver [Propiedades](../configuracion/propiedades.md#seguridad-y-cifrado) | [Huella de la confirmación](../api/confirmaciones/guardar-confirmacion.md#huella-de-la-confirmación) |

Las tablas y la caché están en [Datos](datos.md).
