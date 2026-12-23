---
title: Con quién se comunica
summary: Por dónde recibe trabajo Legal Matter y a qué sistemas envía datos.
---
# Con quién se comunica

Esta página muestra a Legal Matter como una sola caja y, alrededor, por dónde le llega el trabajo y a qué otros sistemas envía datos. Sirve para saber de quién depende el servicio: si la cola de analítica falla, por ejemplo, la respuesta de una aceptación del portal cambia aunque ya esté guardada.

Vista de contexto, C4 nivel 1. La cola y sus propiedades están en [Integraciones](integraciones.md). Las tablas y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica Legal Matter
  accDescr: Por dónde recibe trabajo Legal Matter y a qué sistemas envía datos
  CLI["Cliente de la API"]
  LM(["Legal Matter"])
  ANA["Cola de salida<br/>analítica"]
  CLI -->|"1. HTTP/JSON"| LM
  LM -->|"2. SQS"| ANA
```

**Paso a paso del diagrama**

1. El cliente de la API llama a los 3 endpoints por HTTP con JSON. Ver [API](../api/index.md). [PortalTermsController.java · 60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L60), [PortalTermsController.java · 92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L92), [QrTermsController.java · 57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/QrTermsController.java#L57)
2. Por cada aceptación del portal, el servicio deja en la cola un evento de éxito o de error. Los términos del QR no dejan evento. [PortalTermsService.java · 74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L74), [PortalTermsHandler.java · 102-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L102-L117), [PortalTermsService.java · 88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L88)

El servicio no llama a otros servicios por HTTP ni lee colas. Tiene código para enviar trazas a AWS X-Ray, pero no llegan a salir: ver [Traza de X-Ray](../api/terminos-portal/aceptar-terminos.md#traza-de-x-ray).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Legal Matter | El microservicio: una sola aplicación Micronaut con la API HTTP. Ver [Piezas del servicio](contenedores.md) | [Application.java · 27-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L27-L34) |
| Cliente de la API | Llama a los endpoints por HTTP. Ver [API](../api/index.md) | [PortalTermsController.java · 31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L31), [QrTermsController.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/QrTermsController.java#L28) |
| Cola de salida | La cola de analítica, en la que el servicio escribe. Ver [Integraciones](integraciones.md#colas) | [AnalyticEventAcceptTermsLibrary.java · 61-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/analytic/AnalyticEventAcceptTermsLibrary.java#L61-L62) |
