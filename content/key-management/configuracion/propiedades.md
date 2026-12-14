---
title: Propiedades
summary: Propiedades que lee Key Management y las clases que las consumen.
---
# Propiedades

Las propiedades permiten que el mismo código se conecte a recursos distintos. Sus valores sensibles no aparecen en el repositorio.

## Servidor y aplicación

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `micronaut.application.name` | Identifica la aplicación | Archivos | [application.yml · 1-3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/application.yml#L1-L3) |
| `micronaut.endpoints.health.enabled` | Publica salud | Archivo | [application.yml · 8-10](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/application.yml#L8-L10) |
| `key.integration.timeout.default-seconds` | Timeout por defecto | Archivo | [application.yml · 12-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/application.yml#L12-L15) |
| `key.integration.timeout.seconds` | Timeout configurado | Parameter Store | [IntegrationTimeoutProperties.java · 20-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/IntegrationTimeoutProperties.java#L20-L45) |

## AWS

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `aws.dynamodb.region` | Selecciona la región de DynamoDB | Parameter Store | [ConfigProperties.java · 9-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/aws/ConfigProperties.java#L9-L12) |
| `aws.s3.bucket`, `aws.s3.key` | Ubican el certificado | Parameter Store | [KeyParameters.java · 76-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L76-L80) |

## Servicios externos

Las propiedades `api.account.configUrl`, `key.*.configUrl`, `key.suggestion.*.url` y `key.authorization.*` se detallan en [Integraciones](../arquitectura/integraciones.md).

## Seguridad y cifrado

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `jwt.key.sha512` | Decodifica el token de cuenta | Parameter Store | [AccountParameters.java · 11-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/AccountParameters.java#L11-L15) |
| `certificate.password` | Abre el almacén de claves local | Parameter Store | [HttpClientKeyConfiguration.java · 52-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/HttpClientKeyConfiguration.java#L52-L64) |

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `KeyParameters` | Lee URLs, tablas, S3 y credenciales de cliente | [KeyParameters.java · 9-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L9-L114) |
| `AccountParameters` | Lee URL y clave de la cuenta de pago | [AccountParameters.java · 9-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/AccountParameters.java#L9-L15) |