---
title: Con quién se comunica
summary: Qué recibe Key Management y con qué servicios habla.
---
# Con quién se comunica

Esta página muestra a Key Management como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla para hacerlo. Sirve para saber de quién depende el servicio: si uno de esos sistemas falla o cambia, algo de Key Management deja de funcionar.

Vista de contexto, C4 nivel 1. Cada caja agrupa servicios del mismo tipo; cada llamada y su propiedad está en [Integraciones](integraciones.md). Las tablas, el certificado y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica Key Management
  accDescr: Por dónde recibe trabajo Key Management y con qué servicios habla
  CLI["Cliente de la API"]
  KM(["Key Management"])
  PAS["Servicio de cuentas de pago"]
  LLA["Servicio de llaves<br/>inscribir, consultar, actualizar,<br/>eliminar, bloquear y suspender"]
  AUT["Autorización de cada banco"]
  BAN["Servicio de llaves de cada banco<br/>sugerencias y notificación"]
  CLI -->|"1. HTTP/JSON"| KM
  KM -->|"2. HTTP"| PAS
  KM -->|"3. HTTP"| LLA
  KM -->|"4. HTTP con certificado"| AUT
  KM -->|"5. HTTP con token y certificado"| BAN
```

**Paso a paso del diagrama**

1. El cliente de la API llama a los 13 endpoints por HTTP con JSON. Ver [API](../api/index.md). [TraceIdFilter.java · 14-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/events/TraceIdFilter.java#L14-L15), [KeyController.java · 16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L16)
2. Siete endpoints consultan la cuenta de pago del comercio cuando necesitan la cuenta o el banco. [PaymentAccountConsumerHttp.java · 70-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/portal/PaymentAccountConsumerHttp.java#L70-L79)
3. Los siete endpoints de llaves llaman al servicio de llaves, en seis URLs distintas. [KeyParameters.java · 10-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L10-L26)
4. Antes de hablar con un banco, el servicio pide un token a su servicio de autorización. [AuthTokenConsumerHttp.java · 38-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/AuthTokenConsumerHttp.java#L38-L64)
5. Pide sugerencias de llave al banco y le avisa la llave elegida. El banco sale de `bankId`. [BankSuggestionStrategyResolver.java · 19-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/BankSuggestionStrategyResolver.java#L19-L22), [KeyParameters.java · 46-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L46-L59)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Key Management | El microservicio: una sola aplicación Micronaut con la API HTTP. Ver [Piezas del servicio](contenedores.md) | [Application.java · 16-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L16-L23) |
| Cliente de la API | Llama a los endpoints por HTTP. Ver [API](../api/index.md) | [TraceIdFilter.java · 14-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/events/TraceIdFilter.java#L14-L15) |
| Servicio de cuentas de pago | Da la cuenta y el banco del comercio en un token | [AccountParameters.java · 11-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/AccountParameters.java#L11-L12), [PaymentAccountConsumerHttp.java · 30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/portal/PaymentAccountConsumerHttp.java#L30) |
| Servicio de llaves | Seis URLs para inscribir, consultar, actualizar, eliminar, bloquear y suspender | [KeyParameters.java · 10-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L10-L26) |
| Autorización de cada banco | Da el token de acceso de cada uno de los cinco bancos | [KeyParameters.java · 61-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L61-L74) |
| Servicio de llaves de cada banco | Una URL por banco, que recibe las sugerencias y las notificaciones | [KeyParameters.java · 46-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L46-L59) |
