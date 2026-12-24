---
title: Piezas del servicio
summary: Las piezas que forman Notificaciones EKS, dónde lee sus datos y qué cola usa.
---
# Piezas del servicio

Esta página abre la caja de Notificaciones EKS y muestra sus piezas: el listener que recibe los pedidos, la cola que lee y escribe, las tablas, los certificados y de dónde sale la configuración. Sirve para saber qué necesita el servicio para funcionar.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de Notificaciones EKS
  accDescr: El listener, el endpoint de salud, la cola, las tablas, los certificados y la configuración
  CLI["Cliente de la API"]
  QNO["Cola de notificaciones<br/>(SQS)"]
  subgraph APP["Notificaciones EKS · una aplicación Micronaut"]
    SAL["Endpoint de salud"]
    LIS["Listener de<br/>notificaciones"]
  end
  subgraph DDB["DynamoDB"]
    TPL[("Tabla de plantillas")]
    VOL[("Tabla de datos volátiles")]
  end
  S3C["Certificados (S3)"]
  PST["Parameter Store"]
  CLI -->|"1. HTTP"| SAL
  QNO -->|"2. Mensaje"| LIS
  LIS -->|"3. Lee"| TPL
  LIS -->|"4. Lee y escribe"| VOL
  LIS -->|"5. Reintento"| QNO
  APP -->|"6. Baja el certificado"| S3C
  APP -->|"7. Lee la configuración"| PST
```

**Paso a paso del diagrama**

1. El cliente pide `GET /health`, que publica `micronaut-management`. [build.gradle · 59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L59)
2. El listener recibe cada mensaje de la cola, con la concurrencia de `aws.sqs.concurrency`. [NotificationListener.java · 45-46](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L45-L46)
3. Si el mensaje nombra una plantilla, la busca en la tabla de plantillas. [NotificationDataHandler.java · 81-84](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L81-L84), [TemplateDynamoRepository.java · 37-39](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/TemplateDynamoRepository.java#L37-L39)
4. La librería interna busca y guarda ahí el token de ATH. [AthTokenManager.java · 22](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L22), `Util.class` y `VolatileData.class` en `dale-pasarela-commons-1.1.0-6.jar`
5. Si el envío falla, el mensaje vuelve a la cola. [NotificationListener.java · 56-59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L56-L59), [NotificationProducerAdapter.java · 32-35](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationProducerAdapter.java#L32-L35)
6. Al crear el cliente HTTP, baja de S3 el certificado del gateway. La librería baja otro para pedir el token. [HttpClientNotificationConfiguration.java · 46-50](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/HttpClientNotificationConfiguration.java#L46-L50), [SslConfig.java · 40-44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/SslConfig.java#L40-L44)
7. Al arrancar lee su configuración de Parameter Store. La librería lee ahí otros parámetros cada vez que pide un token. [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/bootstrap.yml#L4-L13), `AwsConfiguration.class` en `dale-pasarela-commons-1.1.0-6.jar`

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| Notificaciones EKS | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta el listener y el endpoint de salud | [Application.java · 13-18](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/Application.java#L13-L18), [build.gradle · 3](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L3) |
| Endpoint de salud | Servidor HTTP de Micronaut (Netty) | `GET /health`. No hay controladores propios. Ver [API](../api/index.md) | [build.gradle · 23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L23), [build.gradle · 59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L59) |
| Listener de notificaciones | Micronaut JMS sobre SQS | Lee la cola y envía cada aviso. Ver [Enviar notificación](../procesos/enviar-notificacion.md) | [NotificationListener.java · 32-61](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L32-L61) |
| Cola de notificaciones | SQS | La que lee y en la que reintenta. Propiedad `aws.sqs.queue-name` | [NotificationListener.java · 45](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L45), [JmsNotificationProducer.java · 28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/JmsNotificationProducer.java#L28), [application.yml · 23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/application.yml#L23) |
| Cliente de SQS | AWS SDK v1 | Lo crea la aplicación con el endpoint y la región de `aws.sqs` | [SqsClientFactory.java · 33-44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/SqsClientFactory.java#L33-L44) |
| Tabla de plantillas | DynamoDB | Una fila por plantilla. El servicio solo la lee. Ver [Datos](datos.md#tabla-de-plantillas) | [NotificationTemplateDynamoEntity.java · 22-44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/model/NotificationTemplateDynamoEntity.java#L22-L44) |
| Tabla de datos volátiles | DynamoDB, dentro de `dale-pasarela-commons` | `dale-volatile_data`: el token de ATH mientras está vigente. Ver [Datos](datos.md#tabla-de-datos-volátiles) | `VolatileDynamoModel.class` en `dale-pasarela-commons-1.1.0-6.jar` |
| Certificados | S3 | Dos almacenes de llaves: uno para el gateway y otro para el servicio de token. Ver [Datos](datos.md#certificados) | [SslConfig.java · 31-44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/SslConfig.java#L31-L44), `AthTokenService.class` en `dale-pasarela-commons-1.1.0-6.jar` |
| Parameter Store | AWS Systems Manager | De donde salen las propiedades que no están en el repositorio, como la URL del gateway | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/bootstrap.yml#L6-L13), [build.gradle · 58](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L58) |
