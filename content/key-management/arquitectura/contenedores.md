---
title: Piezas del servicio
summary: Qué componentes ejecuta Key Management, qué almacenes usa y cómo obtiene su configuración.
---
# Piezas del servicio

Key Management corre como una aplicación HTTP. No procesa colas. Sus operaciones pueden leer o escribir tres tablas de DynamoDB y consultan la configuración externa al iniciar.

Vista de contenedores, C4 nivel 2.

```mermaid
flowchart LR
  accTitle: Piezas de Key Management
  API["API HTTP"] -->|"1. Coordina"| APP["Handlers y servicios"]
  APP -->|"2. Llama"| HTTP["Clientes HTTP"]
  APP -->|"3. Lee o escribe"| DB["DynamoDB"]
  CFG["Parameter Store"] -->|"4. Configura"| API
  S3["S3"] -->|"5. Certificado"| HTTP
```

**Paso a paso del diagrama**

1. Los controladores delegan cada operación a un handler. [SuggestionController.java · 20-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/SuggestionController.java#L20-L39)
2. Los servicios de dominio delegan la salida a puertos implementados por clientes HTTP. [EnrollmentService.java · 13-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/EnrollmentService.java#L13-L19)
3. Los repositorios usan `DynamoDbEnhancedClient`. [TraceabilityDynamoRepository.java · 21-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/TraceabilityDynamoRepository.java#L21-L45)
4. `bootstrap.yml` habilita Parameter Store. [bootstrap.yml · 4-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/bootstrap.yml#L4-L14)
5. `SslConfig` descarga el archivo configurado desde S3. [SslConfig.java · 17-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/SslConfig.java#L17-L24)

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| API HTTP | Micronaut y Netty | Recibe las 13 rutas del servicio | [build.gradle · 25-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L25-L27) |
| Tablas propias | DynamoDB | Guarda términos, trazabilidad y notificaciones | [KeyParameters.java · 37-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L37-L44) |
| Configuración | Parameter Store | Entrega URLs, secretos y nombres de tablas | [bootstrap.yml · 7-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/bootstrap.yml#L7-L14) |