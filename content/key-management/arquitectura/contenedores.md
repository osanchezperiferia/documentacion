---
title: Piezas del servicio
summary: Las piezas que forman Key Management y dónde guarda y lee sus datos.
---
# Piezas del servicio

Esta página abre la caja de Key Management y muestra sus piezas: lo que atiende las peticiones, dónde guarda sus datos y de dónde saca su configuración y su certificado. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada dato.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de Key Management
  accDescr: La API HTTP, sus tablas, su configuración y su certificado
  CLI["Cliente de la API"]
  subgraph APP["Key Management · una aplicación Micronaut"]
    API["API HTTP"]
  end
  subgraph DDB["DynamoDB"]
    TTER[("Tabla de términos")]
    TNOT[("Tabla de notificaciones")]
    TTRA[("Tabla de trazabilidad")]
  end
  PST["Parameter Store"]
  S3["S3<br/>certificado gou.jks"]
  EXT["Servicios externos<br/>(ver Con quién se comunica)"]
  CLI -->|"1. HTTP/JSON"| API
  API -->|"2. Lee y escribe"| TTER
  API -->|"3. Lee y escribe"| TNOT
  API -->|"4. Escribe"| TTRA
  API -->|"5. HTTP"| EXT
  API -->|"6. Lee el certificado"| S3
  APP -->|"7. Lee al arrancar"| PST
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Todas las peticiones pasan por el filtro del `traceId`. [TraceIdFilter.java · 14-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/events/TraceIdFilter.java#L14-L15)
2. Los dos endpoints de términos leen el índice `username-index` y guardan una fila si la persona no estaba. [SaveTermsDynamoRepository.java · 32-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L32-L71)
3. Notificar llave escribe el resultado del aviso; Consultar notificaciones fallidas lo lee. [SaveNotificationDynamoRepository.java · 33-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L33-L81)
4. Guardar trazabilidad escribe una fila por llamada. [TraceabilityDynamoRepository.java · 34-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/TraceabilityDynamoRepository.java#L34-L47)
5. Los endpoints llaman a los servicios externos por HTTP. Ver [Integraciones](integraciones.md).
6. La primera vez que hace falta el cliente de los bancos, copia el certificado de S3 a `gou.jks` en el directorio de trabajo, si no existe. [HttpClientKeyConfiguration.java · 88-104](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/HttpClientKeyConfiguration.java#L88-L104), [SslConfig.java · 20-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/SslConfig.java#L20-L24)
7. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. [bootstrap.yml · 7-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/bootstrap.yml#L7-L14)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| Key Management | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta la API | [Application.java · 16-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L16-L23), [build.gradle · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L8) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Cuatro controladores con los 13 endpoints. Ver [API](../api/index.md) | [KeyController.java · 16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L16), [build.gradle · 23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L23) |
| Tabla de términos | DynamoDB | Una fila por persona que aceptó los términos. Ver [Datos](datos.md) | [KeyParameters.java · 37-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L37-L38) |
| Tabla de notificaciones | DynamoDB | El último aviso de llave de cada persona. Ver [Datos](datos.md) | [KeyParameters.java · 40-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L40-L41) |
| Tabla de trazabilidad | DynamoDB | Una fila por llamada de trazabilidad. Ver [Datos](datos.md) | [KeyParameters.java · 43-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L43-L44) |
| Cliente de DynamoDB | AWS SDK v2, cliente mejorado | Lo crea la aplicación con la región de `aws.dynamodb.region`; sin ella, no arranca el cliente | [DynamodbConfiguration.java · 18-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/aws/dynamo/DynamodbConfiguration.java#L18-L32), [ConfigProperties.java · 11-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/aws/ConfigProperties.java#L11-L12), [build.gradle · 61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L61) |
| Certificado | S3 y archivo local `gou.jks` | Almacén de claves del cliente Apache, con la contraseña de `certificate.password`. Sale del bucket y la ruta de `aws.s3.bucket` y `aws.s3.key` | [SslConfig.java · 20-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/SslConfig.java#L20-L24), [KeyParameters.java · 76-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L76-L80), [HttpClientKeyConfiguration.java · 52-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/HttpClientKeyConfiguration.java#L52-L57) |
| Parameter Store | AWS Systems Manager | De donde salen las propiedades que no están en el repositorio, como las URLs de los servicios externos y los nombres de las tablas | [bootstrap.yml · 7-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/bootstrap.yml#L7-L14), [build.gradle · 56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L56) |

Las propiedades que no están en los archivos de `src/main/resources` salen de Parameter Store, que el servicio activa en `bootstrap.yml`. [bootstrap.yml · 4-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/bootstrap.yml#L4-L14)
