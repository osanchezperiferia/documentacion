---
title: Integraciones
summary: El servicio HTTP al que llama Notificación Vinculación EKS, el tema SNS en el que publica y de dónde lee su configuración.
---
# Integraciones

Esta página lista lo que Notificación Vinculación EKS envía fuera: el servicio al que le pregunta por el comercio y el tema en el que publica la vinculación. Las cabeceras, el cuerpo y lo que lee de cada respuesta están en la sección enlazada en *Detalle*.

El servicio no lee colas ni guarda datos en tablas o caché.

## Servicios HTTP

`application.yml` trae un valor de la URL para un ambiente, y Parameter Store puede cambiarlo al arrancar (ver [Cómo se carga](../configuracion/index.md)). La columna *URL* dice qué propiedades la forman.

| Sistema | Para qué | Método | URL | Detalle |
|---|---|---|---|---|
| Commerce Management | Buscar el comercio por el documento de su dueño | `POST` | valor de `services.commerce-management.host` + valor de `services.commerce-management.find-endpoint` (`/v1/commerce-profile/find` en `application.yml`) · [CommerceHttpClient.java · 19-23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/CommerceHttpClient.java#L19-L23), [application.yml · 30-34](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/application.yml#L30-L34) | [Notificar vinculación](../api/vinculacion/notificar-vinculacion.md#llamada-a-commerce-management) |

Si la llamada falla, el servicio la repite, salvo con 401, 403, 404 o 412, que toma como "no hay comercio". Cuando se agotan los intentos no responde un error propio, sino que trata el caso como comercio no encontrado. Ver [Reintentos y respaldo](../api/vinculacion/notificar-vinculacion.md#reintentos-y-respaldo).

## Temas SNS

Un tema SNS recibe un mensaje y lo reparte a quien esté suscrito. El servicio solo publica en él.

| Tema | Nombre (propiedad y valor en `application.yml`) | Lee o escribe | Para qué | Detalle |
|---|---|---|---|---|
| Tema de vinculaciones | `aws.sns.topic-arn`; en `application.yml`, el ARN termina en `dale-pagos-dev-notification-bounding` · [SnsConfiguration.java · 20-27](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/aws/SnsConfiguration.java#L20-L27), [application.yml · 25-28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/application.yml#L25-L28) | Escribe | Avisar la vinculación de un comercio, con sus productos y medios de pago | [Notificar vinculación](../api/vinculacion/notificar-vinculacion.md#mensaje-al-tema-de-vinculaciones) |

> **Advertencia.** Si la publicación falla, el error solo queda en el log y el mensaje se pierde: no hay reintento propio ni copia guardada. La API responde HTTP 201 igual. [SnsProducerAdapter.java · 57-59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L57-L59)

## Otros

| Sistema | Para qué | Medio | Configuración (propiedad) | Detalle |
|---|---|---|---|---|
| Parameter Store | Dar parámetros que cambian los valores del repositorio | AWS Systems Manager, al arrancar | La ruta depende del ambiente · [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/bootstrap.yml#L6-L13) | [Cómo se carga](../configuracion/index.md) |
