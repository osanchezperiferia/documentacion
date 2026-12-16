---
title: Piezas del servicio
summary: Las piezas que forman SDS Management, las colas que lee y de dónde saca el certificado, el token y la configuración.
---
# Piezas del servicio

Esta página abre la caja de SDS Management y muestra sus piezas: lo que atiende las peticiones y los mensajes y qué colas lee. También muestra de dónde saca el certificado, el token y su configuración. Sirve para saber qué necesita el servicio para funcionar. El servicio no tiene tablas propias.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de SDS Management
  accDescr: La API HTTP y los listeners de colas, el cliente de SDS, el certificado, el token y la configuración
  CLI["Cliente de la API"]
  QREG["Cola de registro de usuarios<br/>(SQS)"]
  QPASS["Cola de cambio de contraseña<br/>(SQS)"]
  subgraph APP["SDS Management · una aplicación Micronaut"]
    API["API HTTP"]
    LIS["Listeners de colas"]
    HTC["Cliente HTTP de SDS"]
    TKL["Librería del token"]
  end
  S3[("S3<br/>certificado del cliente")]
  JKS[("Archivo sds.jks<br/>en la carpeta de trabajo")]
  VOL[("Tabla de datos volátiles<br/>(DynamoDB)")]
  PST["Parameter Store"]
  SDS["SDS y su servicio de token<br/>(ver Con quién se comunica)"]
  CLI -->|"1. HTTP/JSON"| API
  QREG -->|"2. SQS"| LIS
  QPASS -->|"3. SQS"| LIS
  API -->|"4. Usa"| HTC
  LIS -->|"5. Usa"| HTC
  HTC -->|"6. Copia una vez"| S3
  HTC -->|"7. Escribe y lee"| JKS
  API -->|"8. Pide el token"| TKL
  LIS -->|"9. Pide el token"| TKL
  TKL -->|"10. Lee y escribe"| VOL
  HTC -->|"11. HTTPS"| SDS
  TKL -->|"12. HTTPS"| SDS
  APP -->|"13. Lee al arrancar"| PST
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Todas las peticiones pasan por el filtro de sesión de la librería de cifrado. Ver [Introducción](../api/index.md#filtro-de-sesión). [AuthorizationController.java · 30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/AuthorizationController.java#L30)
2. El listener de registro lee la cola de `aws.sqs.user-sds-queue`. [UserSDSListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L38)
3. El listener de cambio de contraseña lee la cola de `aws.sqs.change-pass-sds-queue`. [ChangePassSDSListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L38)
4. Los tres endpoints llaman a SDS con el mismo cliente HTTP. [SdsHttpClientExecutor.java · 35-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L35-L37)
5. Los dos listeners usan los mismos handlers que los endpoints, y por tanto el mismo cliente. [UserSDSListener.java · 40-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L40-L42), [ChangePassSDSListener.java · 40-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L40-L42)
6. Al crear el cliente, si no existe el archivo `sds.jks`, baja de S3 el objeto de `aws.s3.bucket` y `aws.s3.key`. [HttpClientSdsConfiguration.java · 81-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/provider/sds/HttpClientSdsConfiguration.java#L81-L89), [SslConfig.java · 26-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/SslConfig.java#L26-L40)
7. Copia ese objeto a `sds.jks` y lo usa como almacén de llaves del cliente, con la clave de `sds.certificate-password`. [HttpClientSdsConfiguration.java · 90-97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/provider/sds/HttpClientSdsConfiguration.java#L90-L97), [SslConstant.java · 14-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/SslConstant.java#L14-L16)
8. Cada endpoint pide el token antes de armar las cabeceras. [RequestHeadersFactory.java · 55-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L56)
9. Los procesos también, por los mismos handlers. [RequestHeadersFactory.java · 55-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L56)
10. La librería busca el token en la tabla de datos volátiles y, si no está o venció, guarda el nuevo. Comprobado en `CommonsUtil.class` y `VolatileData.class` de `dale-pasarela-commons-1.2.0.jar`. [TokenManagerUtil.java · 32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L32)
11. El cliente llama a SDS, con la base de URL de `domain.consumers.host`. Ver [Integraciones](integraciones.md). [SdsHttpClientExecutor.java · 35-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L35-L37), [UserSDSParameterStore.java · 32-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/parameter/UserSDSParameterStore.java#L32-L34)
12. La librería pide el token al servicio de token cuando no lo tiene guardado. Ver [Integraciones](integraciones.md#otros). `SDSAthTokenService.class` en `dale-pasarela-commons-1.2.0.jar`, [TokenManagerUtil.java · 32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L32)
13. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/bootstrap.yml#L6-L13)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| SDS Management | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta la API y los listeners | [Application.java · 28-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L28-L33), [build.gradle · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/build.gradle#L8) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Tres controladores con un endpoint cada uno. Ver [API](../api/index.md) | [AuthorizationController.java · 30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/AuthorizationController.java#L30), [build.gradle · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/build.gradle#L27) |
| Listeners de colas | Micronaut JMS sobre SQS | Dos listeners, uno por cola, que se activan con `micronaut.jms.sqs.enabled`. Ver [Procesos asíncronos](../procesos/index.md) | [UserSDSListener.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L27-L42), [ChangePassSDSListener.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L27-L42), [build.gradle · 60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/build.gradle#L60) |
| Cliente HTTP de SDS | Cliente HTTP de Micronaut | Un solo cliente con certificado de cliente, pool de hasta 100 conexiones, un grupo de 20 hilos propio y el tiempo de espera de las integraciones | [HttpClientSdsConfiguration.java · 40-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/provider/sds/HttpClientSdsConfiguration.java#L40-L76), [application.yml · 24-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/application.yml#L24-L28), [application.yml · 60-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/application.yml#L60-L68) |
| Certificado del cliente | S3 | Objeto con el almacén de llaves JKS. Ver [Datos](datos.md#certificado-del-cliente-de-sds) | [SslConfig.java · 26-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/SslConfig.java#L26-L40) |
| Archivo `sds.jks` | Disco local | Copia del certificado en la carpeta desde la que corre el servicio | [SslConstant.java · 14-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/SslConstant.java#L14-L15) |
| Cliente de S3 | AWS SDK v2 | Lo crea la aplicación con la región de `aws.params.defaultRegion` | [S3Configuration.java · 16-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/aws/queue/S3Configuration.java#L16-L24) |
| Librería del token | `dale-pasarela-commons` | Entrega el token de SDS y lo guarda mientras no vence | [TokenManagerUtil.java · 28-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L28-L40) |
| Tabla de datos volátiles | DynamoDB | Donde la librería guarda el token. Ver [Datos](datos.md#tabla-de-datos-volátiles) | `VolatileDynamoModel.class` en `dale-pasarela-commons-1.2.0.jar` |
| Cola de registro de usuarios | SQS | La lee el listener de registro. Propiedad `aws.sqs.user-sds-queue` | [UserSDSListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L38) |
| Cola de cambio de contraseña | SQS | La lee el listener de cambio de contraseña. Propiedad `aws.sqs.change-pass-sds-queue` | [ChangePassSDSListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L38) |
| Cliente de SQS | AWS SDK v1 | Lo crea la aplicación con la región de `aws.params.defaultRegion` | [SqsConfiguration.java · 26-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/aws/queue/SqsConfiguration.java#L26-L32) |
| Parameter Store | AWS Systems Manager | De donde salen las propiedades que no están en el repositorio, como la base de URL de SDS, los nombres de las colas y las llaves de cifrado | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/bootstrap.yml#L6-L13), [build.gradle · 59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/build.gradle#L59) |

Las propiedades que no están en los archivos de `src/main/resources` salen de Parameter Store, que el servicio activa en `bootstrap.yml`. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/bootstrap.yml#L6-L13)
