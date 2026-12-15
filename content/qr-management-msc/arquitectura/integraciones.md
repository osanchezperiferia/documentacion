---
title: Integraciones
summary: Los servicios HTTP, las colas y las integraciones AWS que usa QR Management MSC.
---
# Integraciones

Esta página lista lo que el servicio recibe de una cola y lo que envía fuera. Las cabeceras, cuerpos y campos leídos de las respuestas están en las páginas enlazadas.

## Servicios HTTP

El valor base de las URL que no está en `application.yml` llega desde Parameter Store. La columna URL indica la propiedad y lo que agrega el código.

| Sistema | Para qué | Método | URL | Detalle |
|---|---|---|---|---|
| Generación QR | Obtener la imagen o el dato QR | `POST` | valor de `qr.generation.api` + nada | [Generación de QR](../api/generacion-qr/generar.md#llamada-al-servicio-de-generación-qr) |
| Productos | Marcar el producto QR como activo cuando hay tokens | `PUT` | valor de `qr.product-registration.consumers.api` + nada | [Proceso de generación](../procesos/generacion-qr.md#llamada-al-servicio-de-productos) |
| AppSync | Publicar el estado de generación | `POST` | valor de `aws.appsync.subscription.host` + valor de `aws.appsync.uri-graphql` | [Proceso de generación](../procesos/generacion-qr.md#publicación-en-appsync) |

[GenerateQrParams.java · 9-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/parameter/GenerateQrParams.java#L9-L21), [ProductManagementRegisterProductConsumerHttp.java · 41-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/qr/ProductManagementRegisterProductConsumerHttp.java#L41-L43), [QrSubMutationParamStore.java · 19-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/parameter/QrSubMutationParamStore.java#L19-L28)

## Colas

| Cola | Nombre | Lee o escribe | Para qué | Detalle |
|---|---|---|---|---|
| Generación QR | `aws.sqs.qr-generation-queue`; `dale-portal-sqs-generations-qr` | Lee | Iniciar la generación del QR | [Generación de QR](../procesos/generacion-qr.md#entrada) |
| Actualización de comercio | `aws.sqs.qr-commerce-update-queue`; sin valor en el repositorio | Escribe | Enviar el QR generado y sus datos de correlación | [Generación de QR](../procesos/generacion-qr.md#mensaje-a-la-cola-de-actualización-de-comercio) |

[application.yml · 34-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L34-L36), [QrCommerceUpdatePort.java · 20-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/port/queue/QrCommerceUpdatePort.java#L20-L23)

## Otros

| Sistema | Para qué | Medio | Configuración | Detalle |
|---|---|---|---|---|
| Parameter Store | Entregar propiedades externas al arrancar | AWS Systems Manager | Ruta basada en `DALE_ENVIRONMENT` | [Cómo se carga](../configuracion/index.md) |
| DynamoDB | Guardar y consultar trazas de generación | AWS SDK v2 | `aws.params.defaultRegion` | [Datos](datos.md) |
| Redis | Leer el perfil del comercio | Jedis | `aws.redis.primary-endpoint`, `aws.redis.port` | [Datos](datos.md) |
| S3 | Firmar URL temporales de PDF | AWS SDK v1 | Buckets y minutos de vencimiento | [Tarjeta de exhibición](../api/tarjeta-exhibicion/index.md) |
| Analítica | Enviar eventos de error en forma asíncrona | Librería interna | Sin propiedad directa en el código | [Generación de QR](../procesos/generacion-qr.md) |
| Log de eventos de error | Registrar fallos de generación de carga masiva | Librería interna | `commons.path-error-event-logs` | [Generación de QR](../procesos/generacion-qr.md) |
