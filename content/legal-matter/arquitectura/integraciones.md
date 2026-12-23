---
title: Integraciones
summary: La cola en la que escribe Legal Matter y los demás sistemas que usa, con su nombre y dónde está el detalle.
---
# Integraciones

Esta página lista lo que Legal Matter envía fuera: los eventos de analítica que deja en una cola. También dice de dónde trae su configuración. El cuerpo de cada mensaje está en la sección enlazada en *Detalle*.

El servicio no llama a otros servicios por HTTP: ninguna clase del código crea un cliente HTTP, aunque `build.gradle` incluye `micronaut-http-client`. [build.gradle · 42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L42)

## Colas

Es una cola de SQS. El servicio escribe en ella con la librería interna de analítica, que usa Micronaut JMS. No lee ninguna cola.

| Cola | Nombre (propiedad y valor) | Lee o escribe | Para qué | Detalle |
|---|---|---|---|---|
| Cola de analítica | `aws.sqs.analytic-queue`; no está en `application.yml` y la librería pone por defecto `dale-portal-sqs-analytics-kinesis-sender` · `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.6.0-0.5.jar` | Escribe | Dejar un evento por cada aceptación de los términos del portal, con éxito o con error | [Aceptar términos del portal](../api/terminos-portal/aceptar-terminos.md#mensaje-a-la-cola-de-analítica), [Aceptar términos con ruta de token](../api/terminos-portal/aceptar-terminos-token.md#mensaje-a-la-cola-de-analítica) |

Los términos del QR no dejan evento: la línea que lo haría está comentada. [PortalTermsService.java · 88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L88)

## Otros

| Sistema | Para qué | Medio | Configuración (propiedad) | Detalle |
|---|---|---|---|---|
| AWS X-Ray | El código prepara una traza por cada aceptación del portal, pero nunca la envía | SDK de X-Ray | Variable `AWS_XRAY_DAEMON_ADDRESS`; sin ella, `127.0.0.1:2000` · `DaemonConfiguration.class` en `aws-xray-recorder-sdk-core-2.11.0.jar` | [Traza de X-Ray](../api/terminos-portal/aceptar-terminos.md#traza-de-x-ray) |
| Librería de cifrado | Cifrar el documento con RSA y descifrar `idtoken` con AES | Librería interna | `cipher.*` · ver [Propiedades](../configuracion/propiedades.md#seguridad-y-cifrado) | [Filtro de sesión](../api/index.md#filtro-de-sesión) |
| Parameter Store | Dar las propiedades que no están en el repositorio | AWS Systems Manager, al arrancar | La ruta depende del ambiente · [bootstrap.yml · 7-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/bootstrap.yml#L7-L14) | [Piezas del servicio](contenedores.md) |

La clase principal intenta fijar la dirección del agente de X-Ray, pero no tiene efecto. Ver [Inconsistencias](../configuracion/inconsistencias.md). [Application.java · 32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L32)

Las tablas de DynamoDB están en [Datos](datos.md).
