---
title: Transacciones
summary: Qué es la consulta de transacciones por producto, el endpoint que la hace y de dónde salen sus datos.
---
# Transacciones

Qué es la consulta de transacciones para Product Transactions, qué endpoint la hace y de dónde salen sus datos.

## Qué es

Una transacción es un pago que recibió el comercio por uno de sus productos. El servicio la consulta en ATH y no la guarda. El producto llega con el nombre que usa quien llama y el servicio lo traduce al de ATH: `Pasarela` es `PPA`, `Link` es `LDP` y `QR` es `QR_COM`. Cualquier otro valor es un error. [RequestMapper.java · 19-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/mapper/RequestMapper.java#L19-L30), [IntegrationServiceHeaderConstant.java · 22-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/constant/IntegrationServiceHeaderConstant.java#L22-L27)

El código valida y traduce el producto, pero no lo envía a ATH: la consulta a ATH no lleva el producto. Ver [Llamada a ATH](consultar-por-producto.md#llamada-a-ath).

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/product/transactions` | Consulta en ATH las transacciones del comercio en un rango de fechas y devuelve una página | [Consultar transacciones por producto](consultar-por-producto.md) |

## De dónde salen los datos

Del usuario y del comercio en Redis, que el servicio lee por las librerías internas, y de las respuestas del servicio de selección de cuenta y de ATH. El servicio no tiene tablas propias. Ver [Datos](../../arquitectura/datos.md).
