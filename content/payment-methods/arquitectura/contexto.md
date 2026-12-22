---
title: Con quién se comunica
summary: Qué recibe Payment Methods y con qué sistemas habla.
---
# Con quién se comunica

Esta página muestra a Payment Methods como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla para hacerlo. Sirve para saber de quién depende el servicio: si Parameter Store o DynamoDB fallan, la consulta de medios de pago deja de funcionar.

Vista de contexto, C4 nivel 1. Lo que hay dentro de la caja está en [Piezas del servicio](contenedores.md), y cada lectura y escritura, en [Integraciones](integraciones.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica Payment Methods
  accDescr: Por dónde recibe trabajo Payment Methods y con qué sistemas habla
  CLI["Cliente de la API"]
  PM(["Payment Methods"])
  PST["Parameter Store<br/>configuración y lista de medios de pago"]
  DDB["DynamoDB<br/>copia de la lista"]
  CLI -->|"1. HTTP/JSON"| PM
  PM -->|"2. AWS SDK, lee"| PST
  PM -->|"3. AWS SDK, escribe"| DDB
```

**Paso a paso del diagrama**

1. El cliente de la API llama al único endpoint por HTTP. Ver [API](../api/index.md). [PaymentMethodController.java · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/controller/PaymentMethodController.java#L29), [PaymentMethodController.java · 85-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/controller/PaymentMethodController.java#L85-L90)
2. Lee su configuración al arrancar y, en cada consulta, el parámetro con la lista de medios de pago. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/bootstrap.yml#L6-L13), [AwsConfiguration.java · 34-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L34-L40)
3. Guarda en DynamoDB una copia de la lista que va a responder, por medio de una librería interna. [PaymentMethodService.java · 108-118](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L108-L118), [CommonUtil.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L43-L46)

El servicio no lee ni escribe colas y no llama por HTTP a otros sistemas. El código tiene dos clientes HTTP, para CSC y para la caché de usuario, que ninguna consulta usa: ver [En el código, sin uso](integraciones.md#en-el-código-sin-uso).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Payment Methods | El microservicio: una sola aplicación Micronaut con la API HTTP. Ver [Piezas del servicio](contenedores.md) | [Application.java · 21-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L21-L26) |
| Cliente de la API | Llama al endpoint por HTTP. Ver [API](../api/index.md) | [PaymentMethodController.java · 85-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/controller/PaymentMethodController.java#L85-L90) |
| Parameter Store | Servicio de AWS que da la configuración y la lista de medios de pago | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/bootstrap.yml#L6-L13), [PSPaymentMethodsProviderImpl.java · 29-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/PSPaymentMethodsProviderImpl.java#L29-L41) |
| DynamoDB | Base de datos de AWS donde queda la copia de la lista. Ver [Datos](datos.md#tabla-de-datos-volátiles) | [CommonUtil.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L43-L46) |
