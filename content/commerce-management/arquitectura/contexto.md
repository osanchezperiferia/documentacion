---
title: Con quién se comunica
summary: Qué recibe Commerce Management y con qué servicios habla, agrupados por plataforma.
---
# Con quién se comunica

Esta página muestra a Commerce Management como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla para hacerlo. Sirve para saber de quién depende el servicio: si uno de esos sistemas falla o cambia, algo de Commerce Management deja de funcionar.

Vista de contexto, C4 nivel 1. Cada llamada, cola y propiedad está en [Integraciones](integraciones.md). Las tablas, la caché, los buckets y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica Commerce Management
  accDescr: Por dónde recibe trabajo Commerce Management y con qué servicios habla
  CLI["Cliente de la API"]
  QIN["Colas de entrada<br/>perfil, administrador,<br/>activación del QR y merchant"]
  CM(["Commerce Management"])
  SES["Servicio de sesión<br/>usuario de la caché"]
  PRO["API de productos<br/>de la pasarela"]
  APS["AppSync<br/>estado de la activación del QR"]
  QOUT["Colas de salida<br/>notificaciones, perfil de cliente<br/>y analítica"]
  CLI -->|"1. HTTP/JSON"| CM
  QIN -->|"2. SQS"| CM
  CM -->|"3. HTTP"| SES
  CM -->|"4. HTTP"| PRO
  CM -->|"5. GraphQL sobre HTTP"| APS
  CM -->|"6. SQS"| QOUT
```

**Paso a paso del diagrama**

1. El cliente de la API llama a los 18 endpoints por HTTP con JSON. Ver [API](../api/index.md). [CommerceProfileController.java · 46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L46), [PublicRegionController.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/PublicRegionController.java#L29)
2. El servicio lee cuatro colas: actualizaciones del perfil, datos del administrador, activación del QR y código de comercio. Ver [Procesos asíncronos](../procesos/index.md). [UpdateCommerceListener.java · 43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/UpdateCommerceListener.java#L43), [AdminEmailListener.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/AdminEmailListener.java#L39), [QRCommerceUpdateListener.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/QRCommerceUpdateListener.java#L39), [SaveCommerceDataListener.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/SaveCommerceDataListener.java#L21)
3. Pide los datos del usuario de la sesión con el `idtoken`, en la URL de `api.portal.security`. Lo hacen Crear perfil, Actualizar perfil y Subir imagen. [UserCacheConsumer.java · 15-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/consumer/UserCacheConsumer.java#L15-L19), [UserCacheService.java · 43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/usercache/UserCacheService.java#L43)
4. Registra el producto de pago del comercio al pedir la URL de carga del QR, en la URL de `api.pasarela.product.host`. [UpdateProductConsumerHttp.java · 48-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/product/UpdateProductConsumerHttp.java#L48-L52), [UpdateProductConsumerHttp.java · 113](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/product/UpdateProductConsumerHttp.java#L113)
5. Publica el estado de cada paso de la activación del QR con una mutación GraphQL. [SubQrRegisterStatusConsumerHttp.java · 59-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L59-L65)
6. Deja en colas los correos, los datos del perfil de cliente y los eventos de analítica. [NotificationProducerPort.java · 18-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/queue/NotificationProducerPort.java#L18-L22), [CustomerProfileRepository.java · 20-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/repository/CustomerProfileRepository.java#L20-L29), [AnalyticEventLibrary.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/analytic/AnalyticEventLibrary.java#L28)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Commerce Management | El microservicio: una sola aplicación Micronaut con la API HTTP y los listeners de colas. Ver [Piezas del servicio](contenedores.md) | [Application.java · 25-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L25-L29) |
| Cliente de la API | Llama a los endpoints por HTTP. Ver [API](../api/index.md) | [CommerceController.java · 12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceController.java#L12) |
| Colas de entrada | Las cuatro colas que el servicio lee. Ver [Procesos asíncronos](../procesos/index.md) | [UpdateCommerceListener.java · 43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/UpdateCommerceListener.java#L43) |
| Servicio de sesión | Devuelve los datos del usuario de la sesión a partir del `idtoken` | [UserCacheConsumer.java · 15-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/consumer/UserCacheConsumer.java#L15-L19) |
| API de productos | Recibe el registro del producto de pago del comercio | [UpdateProductConsumerHttp.java · 46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/product/UpdateProductConsumerHttp.java#L46) |
| AppSync | Recibe el estado de cada paso de la activación del QR | [SubQrRegisterStatusConsumerHttp.java · 37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L37) |
| Colas de salida | Las colas de notificaciones, de perfil de cliente y de analítica, en las que el servicio escribe. Ver [Integraciones](integraciones.md#colas) | [NotificationProducerPort.java · 22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/queue/NotificationProducerPort.java#L22), [CustomerProfileRepository.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/repository/CustomerProfileRepository.java#L29) |
