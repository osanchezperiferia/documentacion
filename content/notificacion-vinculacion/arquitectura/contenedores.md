---
title: Piezas del servicio
summary: Las piezas que forman Notificación Vinculación EKS, con qué se conectan y de dónde sale su configuración.
---
# Piezas del servicio

Esta página abre la caja de Notificación Vinculación EKS y muestra sus piezas: lo que atiende las peticiones, a quién llama, dónde publica y de dónde saca su configuración. Sirve para saber qué necesita el servicio para funcionar. No hay tablas ni caché, porque el servicio no guarda datos.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de Notificación Vinculación EKS
  accDescr: La API HTTP, el cliente de Commerce Management, el cliente de SNS y la configuración
  CLI["Cliente de la API"]
  subgraph APP["Notificación Vinculación EKS · una aplicación Micronaut"]
    API["API HTTP"]
    HTC["Cliente HTTP"]
    SNC["Cliente de SNS"]
  end
  COM["Commerce Management"]
  TOP["Tema SNS<br/>de vinculaciones"]
  PST["Parameter Store"]
  CLI -->|"1. HTTP/JSON"| API
  API -->|"2. Busca el comercio"| HTC
  HTC -->|"3. HTTP/JSON"| COM
  API -->|"4. Entrega el mensaje"| SNC
  SNC -->|"5. SNS"| TOP
  APP -->|"6. Lee al arrancar"| PST
```

**Paso a paso del diagrama**

1. El cliente llama a la API. [BondingNotificationController.java · 32-49](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L32-L49)
2. El servicio de dominio pide el comercio a través de un puerto. [NotifyBondingService.java · 42-44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L42-L44)
3. El cliente HTTP llama a Commerce Management, con reintentos si falla por un error que no sea 401, 403, 404 o 412. [QueryCommerceAdapter.java · 55-68](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L55-L68)
4. Con el comercio encontrado, el dominio entrega la notificación para publicarla. [NotifyBondingService.java · 52-55](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L52-L55)
5. El cliente de SNS publica el mensaje en el tema. [SnsProducerAdapter.java · 48-55](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L48-L55)
6. Al arrancar, la aplicación lee parámetros de Parameter Store, si el entorno `ec2` está activo. Ver [Cómo se carga](../configuracion/index.md). [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/bootstrap.yml#L4-L13)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| Notificación Vinculación EKS | Micronaut, Java | Una sola aplicación, con un solo punto de entrada | [Application.java · 13-18](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/Application.java#L13-L18), [build.gradle · 3](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L3) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Un controlador con un endpoint. Ver [API](../api/index.md) | [BondingNotificationController.java · 30-49](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L30-L49), [build.gradle · 23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L23) |
| Cliente HTTP | Cliente declarativo de Micronaut | Llama a Commerce Management. Su tiempo de espera de conexión y de lectura sale de la configuración | [CommerceHttpClient.java · 19-24](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/CommerceHttpClient.java#L19-L24), [MicronautHttpClientTimeoutListener.java · 30-37](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/MicronautHttpClientTimeoutListener.java#L30-L37) |
| Cliente de SNS | AWS SDK v2, cliente síncrono | Lo crea la aplicación con la región de `aws.sns.region` | [SnsFactory.java · 24-28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/aws/SnsFactory.java#L24-L28), [build.gradle · 47](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L47) |
| Tema SNS de vinculaciones | Amazon SNS | Donde se publica cada vinculación. Propiedad `aws.sns.topic-arn` | [SnsConfiguration.java · 20-27](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/aws/SnsConfiguration.java#L20-L27), [SnsProducerAdapter.java · 51](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L51) |
| Commerce Management | Servicio HTTP externo | Donde se busca el comercio. Ver [Integraciones](integraciones.md#servicios-http) | [CommerceHttpClient.java · 19-24](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/CommerceHttpClient.java#L19-L24) |
| Parameter Store | AWS Systems Manager | De donde salen los parámetros que cambian los valores del repositorio | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/bootstrap.yml#L6-L13), [build.gradle · 46](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L46) |
