---
title: Piezas del servicio
summary: Las piezas que forman Account Selection, dónde guarda sus datos y de dónde saca la configuración.
---
# Piezas del servicio

Esta página abre la caja de Account Selection y muestra sus piezas: lo que atiende las peticiones, dónde guarda las cuentas, cómo las cifra y de dónde saca su configuración. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada dato.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de Account Selection
  accDescr: La API HTTP, el filtro de sesión, la tabla de cuentas, KMS y la configuración
  CLI["Cliente de la API"]
  subgraph APP["Account Selection · una aplicación Micronaut"]
    FIL["Filtro de sesión"]
    API["API HTTP"]
  end
  TAB[("Tabla de cuentas<br/>(DynamoDB)")]
  KMS["AWS KMS"]
  PST["Parameter Store"]
  CLI -->|"1. HTTP/JSON"| FIL
  FIL -->|"2. Con el comercio del token"| API
  API -->|"3. Lee y escribe"| TAB
  API -->|"4. Cifra y descifra el número de cuenta"| KMS
  APP -->|"5. Lee al arrancar"| PST
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Toda petición pasa primero por el filtro de sesión de la librería interna de cifrado. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión). `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`
2. Si la petición trae `idtoken`, el filtro lo descifra y deja en la petición el comercio del token. Después la petición llega al controlador. [AccountService.java · 106-116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L106-L116)
3. Los cinco endpoints leen la tabla de cuentas; guardar y asociar también la escriben. [AccountIntegrationImpl.java · 47-167](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L47-L167)
4. El cliente de DynamoDB cifra el número de cuenta al guardar y lo descifra al leer, con la llave de KMS de `aws.params.keyArn`. [AwsConfiguration.java · 64-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L64-L81)
5. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/resources/bootstrap.yml#L6-L13)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| Account Selection | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta la API | [Application.java · 15-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L15-L26), [build.gradle · 13-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L13-L15) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Un controlador con cinco endpoints, más `GET /health`. Ver [API](../api/index.md) | [AccountController.java · 45-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L45-L48), [build.gradle · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L29) |
| Filtro de sesión | Librería `dale-portal-lib-encryption-utilities` | Filtro HTTP que Micronaut aplica a todas las rutas. Descifra `idtoken` y guarda el usuario y el comercio en la petición | `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`, [build.gradle · 71-73](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L71-L73) |
| Tabla de cuentas | DynamoDB, con `DynamoDBMapper` del AWS SDK v1 | `dale-account_product_collect`: una fila por comercio, sitio y medio de pago, con la cuenta y su estado. Ver [Datos](datos.md) | [AccountProductCollectDynamoEntity.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/model/AccountProductCollectDynamoEntity.java#L26), [AwsConfiguration.java · 35-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L35-L49) |
| AWS KMS | DynamoDB Encryption Client 2.0.3 con `DirectKmsMaterialProvider` | Llave con que se cifra y firma el número de cuenta. La da `aws.params.keyArn` | [AwsConfiguration.java · 51-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L51-L81), [build.gradle · 55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L55) |
| Parameter Store | AWS Systems Manager | De donde salen las propiedades que no están en el repositorio, como la llave de KMS y la clave del JWT | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/resources/bootstrap.yml#L6-L13), [build.gradle · 53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L53) |

Las propiedades que no están en los archivos de `src/main/resources` salen de Parameter Store, que el servicio activa en `bootstrap.yml`. Ver [Propiedades](../configuracion/propiedades.md). [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/resources/bootstrap.yml#L6-L13)
