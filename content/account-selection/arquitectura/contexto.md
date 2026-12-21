---
title: Con quién se comunica
summary: Qué recibe Account Selection y con qué servicios habla.
---
# Con quién se comunica

Esta página muestra a Account Selection como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla para hacerlo. Sirve para saber de quién depende el servicio: si uno de esos sistemas falla, el servicio no puede guardar ni entregar cuentas.

Vista de contexto, C4 nivel 1. El servicio no llama a otros microservicios ni a sistemas externos por HTTP. Su único servicio externo es KMS, que cifra y descifra el número de cuenta. La tabla de cuentas y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica Account Selection
  accDescr: Por dónde recibe trabajo Account Selection y con qué servicios habla
  CLI["Cliente de la API"]
  AS(["Account Selection"])
  KMS["AWS KMS<br/>llave que cifra el número de cuenta"]
  CLI -->|"1. HTTP/JSON"| AS
  AS -->|"2. AWS SDK"| KMS
```

**Paso a paso del diagrama**

1. El cliente de la API llama a uno de los cinco endpoints por HTTP. Ver [API](../api/index.md). [AccountController.java · 45-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L45-L48)
2. Al guardar y al leer una cuenta, el cliente de DynamoDB pide a KMS el material para cifrar o descifrar el número de cuenta, con la llave de `aws.params.keyArn`. [AwsConfiguration.java · 64-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L64-L81)

Además, el servicio lee y escribe la tabla de cuentas en DynamoDB y lee su configuración de Parameter Store. Son almacenes, no servicios: están en [Piezas del servicio](contenedores.md) y en [Datos](datos.md).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Account Selection | El microservicio: una sola aplicación Micronaut con la API HTTP. Ver [Piezas del servicio](contenedores.md) | [Application.java · 15-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L15-L26) |
| Cliente de la API | Llama a los endpoints por HTTP. Ver [API](../api/index.md) | [AccountController.java · 77-86](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L77-L86), [AccountController.java · 213-218](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L213-L218) |
| AWS KMS | Servicio de llaves de AWS. Da el material con que se cifra y descifra el número de cuenta en la tabla | [AwsConfiguration.java · 51-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L51-L62), [AwsConfiguration.java · 72-74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L72-L74) |
