---
title: Términos del QR
summary: El endpoint que registra la aceptación de los términos del QR y dónde queda guardada.
---
# Términos del QR

Qué es la aceptación de los términos del QR para Legal Matter, qué endpoint la registra y dónde queda. El endpoint es del controlador `QrTermsController`. [QrTermsController.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/QrTermsController.java#L28)

## Qué es

Es la constancia de que una persona con sesión en el portal aceptó los términos para usar el QR. El nombre y el documento no llegan en el body: el servicio los toma del token de sesión, que llega cifrado en `idtoken`. [QrTermsHandler.java · 81-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L81-L87)

En qué se diferencia de los [términos del portal](../terminos-portal/index.md):

| Punto | Términos del portal | Términos del QR | Evidencia |
|---|---|---|---|
| Datos de la persona | Del body | Del token de sesión | [PortalTermsMapper.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/mapper/PortalTermsMapper.java#L24-L27), [QrTermsHandler.java · 84-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L84-L87) |
| Dirección IP | Del body | De la cabecera `ipAddress` | [PortalTermsMapper.java · 30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/mapper/PortalTermsMapper.java#L30), [QrTermsHandler.java · 88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L88) |
| Versión | Si llega, tiene que ser la vigente | Acepta cualquier texto; si no llega, usa la vigente | [PortalTermsHandler.java · 80-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L80-L81), [QrTermsHandler.java · 90-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L90-L92) |
| Ruta del archivo | Siempre la de la configuración | `url` del body; si no llega, la de la configuración | [PortalTermsHandler.java · 90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L90), [QrTermsHandler.java · 97-105](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L97-L105) |
| Símbolos no permitidos | Los rechaza con HTTP 400 | No los revisa | [PortalTermsModel.java · 60-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/model/PortalTermsModel.java#L60-L70), [QrTermsModel.java · 19-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/model/QrTermsModel.java#L19-L49) |
| Tratamiento de datos | Guarda su ruta y su versión | No los guarda | [PortalTermsHandler.java · 91-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L91-L92), [QrTermsModel.java · 46-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/model/QrTermsModel.java#L46-L48) |
| Evento de analítica | Deja uno | No deja ninguno | [PortalTermsService.java · 74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L74), [PortalTermsService.java · 88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L88) |

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/qr/terms` | Registra la aceptación de los términos del QR | [Aceptar términos del QR](aceptar-terminos-qr.md) |

## Dónde se guarda

| Elemento | Qué es | Evidencia |
|---|---|---|
| Aceptación | Fila de la [tabla de términos del QR](../../arquitectura/datos.md#tabla-de-términos-del-qr), una por petición correcta. El número de documento va cifrado con RSA | [QrTermsDynamoRepository.java · 41-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/QrTermsDynamoRepository.java#L41-L47), [PortalTermsService.java · 85-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L85-L87) |

Aceptar dos veces crea dos filas: el servicio no busca aceptaciones anteriores.
