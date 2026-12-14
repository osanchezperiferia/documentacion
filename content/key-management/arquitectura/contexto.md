---
title: Con quién se comunica
summary: Por dónde recibe trabajo Key Management y qué sistemas llama para gestionar llaves.
---
# Con quién se comunica

Esta página muestra por dónde entra una operación y los sistemas que el servicio usa para responderla. Sirve para identificar las dependencias de Key Management sin describir el interior de otros sistemas.

Vista de contexto, C4 nivel 1. El detalle de cada llamada está en [Integraciones](integraciones.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica Key Management
  C["Cliente de la API"] -->|"1. HTTP y JSON"| K(["Key Management"])
  K -->|"2. HTTP"| P["Servicio de cuenta de pago"]
  K -->|"3. HTTP"| L["Servicios de llaves"]
  K -->|"4. HTTP con token"| B["Servicios por banco"]
  K -->|"5. S3"| S["Archivo de certificado"]
  K -->|"6. DynamoDB"| D["Tablas propias"]
  K -->|"7. Parámetros"| A["Parameter Store"]
```

**Paso a paso del diagrama**

1. Los cuatro controladores reciben 13 rutas HTTP. Ver [API](../api/index.md). [KeyController.java · 16-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L16-L73)
2. Algunas operaciones consultan la cuenta de pago con una URL configurada y `product=QR`. [PaymentAccountConsumerHttp.java · 70-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/portal/PaymentAccountConsumerHttp.java#L70-L79)
3. Las operaciones de llave llaman seis URLs de `key.*.configUrl`. [KeyParameters.java · 10-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L10-L26)
4. Las sugerencias y notificaciones obtienen token y llaman una URL seleccionada por banco. [BankSuggestionStrategyResolver.java · 14-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/BankSuggestionStrategyResolver.java#L14-L22)
5. El cliente Apache obtiene el certificado desde S3 antes de las llamadas que lo usan. [SslConfig.java · 20-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/SslConfig.java#L20-L24)
6. El servicio guarda términos, trazabilidad y datos de notificación en DynamoDB. Ver [Datos](datos.md). [SaveTermsDynamoRepository.java · 22-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L22-L41)
7. Parameter Store aporta propiedades que no están en el repositorio. [bootstrap.yml · 7-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/bootstrap.yml#L7-L14)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Key Management | Aplicación Micronaut con API HTTP | [Application.java · 16-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L16-L22) |
| Servicio de cuenta de pago | Cliente HTTP que devuelve un token con datos de cuenta | [PaymentAccountConsumerHttp.java · 36-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/portal/PaymentAccountConsumerHttp.java#L36-L49) |
| Servicios de llaves | URLs configuradas para inscripción, consulta, actualización, bloqueo y eliminación | [KeyParameters.java · 10-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L10-L26) |
| Servicios por banco | URLs de autorización, sugerencia y notificación elegidas por `bankId` | [KeyParameters.java · 46-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L46-L74) |