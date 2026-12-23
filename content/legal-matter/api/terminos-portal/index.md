---
title: Términos del portal
summary: Los dos endpoints que registran la aceptación de los términos del portal y dónde queda guardada.
---
# Términos del portal

Qué es la aceptación de los términos del portal para Legal Matter, qué endpoints la registran y dónde queda. Los endpoints son del controlador `PortalTermsController`. [PortalTermsController.java · 31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L31)

## Qué es

Es la constancia de que una persona aceptó los términos y condiciones del portal y el tratamiento de sus datos. Quien llama envía los datos de la persona y de su equipo. El servicio agrega la versión y la ruta de los textos vigentes, que toma de su configuración. [PortalTermsHandler.java · 88-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L88-L92)

Los dos endpoints hacen exactamente lo mismo: reciben el mismo body y llaman al mismo handler. Solo cambia la ruta. [PortalTermsController.java · 89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L89), [PortalTermsController.java · 122](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L122)

## Endpoints

Los dos están bajo `/v1`.

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/terms` | Registra la aceptación de los términos del portal | [Aceptar términos del portal](aceptar-terminos.md) |
| POST | `/v1/token/terms` | Lo mismo, en otra ruta | [Aceptar términos con ruta de token](aceptar-terminos-token.md) |

## Dónde se guarda

| Elemento | Qué es | Evidencia |
|---|---|---|
| Aceptación | Fila de la [tabla de términos del portal](../../arquitectura/datos.md#tabla-de-términos-del-portal), una por petición correcta. El número de documento va cifrado con RSA | [PortalTermsDynamoRepository.java · 79-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/PortalTermsDynamoRepository.java#L79-L82), [PortalTermsService.java · 71-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L71-L73) |
| Evento de analítica | Mensaje en la cola de analítica, uno por aceptación o por error. Ver [Mensaje a la cola de analítica](aceptar-terminos.md#mensaje-a-la-cola-de-analítica) | [PortalTermsService.java · 74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L74), [PortalTermsHandler.java · 102-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L102-L117) |

Aceptar dos veces crea dos filas: el servicio no busca aceptaciones anteriores.
