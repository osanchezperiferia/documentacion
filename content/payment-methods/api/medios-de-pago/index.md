---
title: Medios de pago
summary: Qué es un medio de pago para Payment Methods, el endpoint que los lista y dónde está la lista.
---
# Medios de pago

Qué es un medio de pago para Payment Methods, qué endpoint los lista y dónde están guardados.

## Qué es

Un medio de pago es una forma de pagar, como `Pagos AVAL`, `TC` o `PSE`, los ejemplos que usan las pruebas del servicio. Cada uno tiene dos datos: un identificador y un nombre. El servicio no decide cuáles hay: responde los que estén en la lista de Parameter Store, en el mismo orden. [PaymentMethodInfo.java · 22-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/data/response/PaymentMethodInfo.java#L22-L32), [PSPaymentMethodsAdapter.java · 43-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/PSPaymentMethodsAdapter.java#L43-L51)

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/payment/methods` | Devuelve los medios de pago disponibles | [Listar medios de pago](listar.md) |

## Dónde se guarda

| Elemento | Qué es | Evidencia |
|---|---|---|
| Lista de medios de pago | Un parámetro de Parameter Store con todos los medios en un solo texto. El servicio solo lo lee | [ParameterKeyConfiguration.java · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/ParameterKeyConfiguration.java#L13), [PSPaymentMethodsProviderImpl.java · 29-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/PSPaymentMethodsProviderImpl.java#L29-L41) |
| Tabla de datos volátiles | Una fila de DynamoDB con la copia de la última lista respondida. El servicio la escribe y no la lee | [Constant.java · 34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L34), [CommonUtil.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L43-L46) |

Fichas en el diccionario de datos: [Lista de medios de pago](../../arquitectura/datos.md#lista-de-medios-de-pago) y [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).
