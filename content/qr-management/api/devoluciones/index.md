---
title: Devoluciones
summary: Qué es una devolución para QR Management, sus códigos de estado, los endpoints del grupo y dónde se guarda el estado.
---
# Devoluciones

Qué es una devolución para QR Management, qué significan sus códigos de estado, qué endpoints tiene el grupo y dónde se guarda el estado.

## Qué es una devolución

Una devolución es el reverso de un pago con QR que hace el comercio. El servicio no la hace desde la API: la procesa cuando recibe un mensaje de la cola de devoluciones. Toma los datos del comercio y del usuario de la caché y la cuenta de pago, y envía la devolución a un servicio externo. [GiveBackQrListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/GiveBackQrListener.java#L38-L42), [GiveBackQrHandler.java · 153-249](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L153-L249)

Cada paso deja una fila con un código de estado, y con esas filas se consulta en qué va la última devolución de un comercio. El comercio se identifica por su `idCommerce`. Después de cada código, el servicio también publica el estado por una suscripción. [GiveBackQrHandler.java · 262-270](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L262-L270)

Los endpoints del grupo rodean ese proceso: dan la lista de motivos para pedir una devolución, consultan su estado y envían el correo con el comprobante.

### Cómo avanza la devolución

```mermaid
flowchart TD
  accTitle: Pasos de una devolución y el código que deja cada uno
  A["Llega un mensaje a la cola de devoluciones"] --> P["Descifra los datos del mensaje"]
  P --> S01["01 · Empezó la devolución"]
  S01 --> B["Lee la caché del usuario y del comercio, y busca la cuenta de pago"]
  B --> B2{"¿Lo logró?"}
  B2 -->|No| PARA["Se detiene sin fila nueva: queda en 01"]
  B2 -->|Sí| S02["02 · Envía la devolución al servicio externo"]
  S02 --> C{"¿El servicio externo la aceptó?"}
  C -->|No| S04["04 · Error, con su descripción"]
  S04 --> S04B["04 · Error, otra vez y sin descripción"]
  C -->|Sí| S03["03 · Devolución hecha"]
```

**Paso a paso del diagrama**

1. Un mensaje de la cola de devoluciones inicia el proceso. [GiveBackQrListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/GiveBackQrListener.java#L38-L42)
2. Descifra los datos del mensaje y escribe `01`. [GiveBackQrHandler.java · 154-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L154-L164)
3. Lee la caché del usuario y la del comercio, y busca la cuenta de pago. Si algo de esto falla, el proceso se corta sin escribir otra fila, y la devolución queda en `01`. [GiveBackQrHandler.java · 178-192](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L178-L192)
4. Escribe `02` y llama al servicio externo de devoluciones. [GiveBackQrHandler.java · 206-217](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L206-L217)
5. Si el servicio externo devuelve un error, escribe `04` con la descripción del error. Luego lanza una excepción que el mismo método atrapa, y esta escribe **otro** `04`, más reciente y sin descripción. [GiveBackQrHandler.java · 218-231](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L218-L231), [GiveBackQrHandler.java · 243-248](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L243-L248)
6. Si la acepta, escribe `03`. [GiveBackQrHandler.java · 234-238](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L234-L238)

Cualquier otro fallo después del `02`, como armar el body o las cabeceras, también termina en un `04` sin descripción. [GiveBackQrHandler.java · 193-248](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L193-L248)

### Códigos de estado

| `status` | Qué significa | Evidencia |
|---|---|---|
| `01` | Empezó la devolución | [GiveBackQrHandler.java · 155-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L155-L164) |
| `02` | Va a enviar la devolución al servicio externo | [GiveBackQrHandler.java · 206-209](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L206-L209) |
| `03` | El servicio externo aceptó la devolución | [GiveBackQrHandler.java · 234-238](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L234-L238) |
| `04` | La devolución falló | [GiveBackQrHandler.java · 220-226](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L220-L226), [GiveBackQrHandler.java · 243-248](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L243-L248) |

Los códigos están definidos en [CommonConstant.java · 186-189](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L186-L189).

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/v1/qr/transaction/motive` | Devuelve la lista de motivos de devolución, que sale de la configuración | [Listar motivos de devolución](listar-motivos.md) |
| GET | `/v1/qr/transaction` | Devuelve el último estado de devolución de un comercio | [Consultar estado de devolución](consultar-estado.md) |
| POST | `/v1/qr/revtx/email` | Deja en la cola de notificaciones el correo con el comprobante de una devolución | [Enviar correo de devolución](enviar-correo.md) |

Solo la consulta del estado lee la tabla de devoluciones. Ninguno de los tres escribe en ella ni inicia una devolución.

> **Por validar.** Qué sistema llama a estos endpoints y quién deja el mensaje en la cola de devoluciones: el código no dice si el portal envía el correo después de consultar el estado, ni si sigue el estado con la consulta, con la suscripción o con las dos. Se resolvería con el equipo del portal.

## Dónde se guarda el estado

Cada paso escribe una fila nueva en una tabla de DynamoDB, sin cambiar las anteriores. Así, un comercio tiene varias filas por cada devolución. [QrTraceGiveBackService.java · 32-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceGiveBackService.java#L32-L45)

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de devoluciones | Tabla de DynamoDB con una fila por paso. Su nombre está fijo en el código, en la constante `TABLE_NAME` | [QrTraceGiveBackDynamodbTable.java · 24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceGiveBackDynamodbTable.java#L24) |
| Clave | `id`, un UUID nuevo por cada fila | [QrTraceGiveBackDynamodbTable.java · 46-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceGiveBackDynamodbTable.java#L46-L49), [QrTraceGiveBackService.java · 36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceGiveBackService.java#L36) |
| Índice `transaction-index` | Clave: `idCommerce`, con `transaction_index` como clave de orden: el código de estado y la fecha unidos por `#`, por ejemplo `03#1733800000000`. Lo usa la consulta del estado | [QrTraceGiveBackDynamodbTable.java · 51-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceGiveBackDynamodbTable.java#L51-L55), [QrTraceGiveBackDynamodbTable.java · 87-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceGiveBackDynamodbTable.java#L87-L91), [QrTraceGiveBackService.java · 47-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceGiveBackService.java#L47-L52) |
| Atributos | `status`; `updateDate`, el momento de la escritura en milisegundos desde 1970; `value` y `motive`, que llegan en el mensaje; `clientTransactionId`, y `description`, que solo se llena en el primer `04` | [QrTraceGiveBackDynamodbTable.java · 36-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceGiveBackDynamodbTable.java#L36-L44), [GiveBackQrHandler.java · 155-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L155-L164) |

El servicio escribe `clientTransactionId` siempre nulo o vacío: lo crea nulo y lo pone vacío antes del `03`. [GiveBackQrHandler.java · 161](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L161), [GiveBackQrHandler.java · 234](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L234)

> **Por validar.** Que `transaction-index` proyecte todos los atributos que lee la consulta. La consulta lee las filas del índice, no de la tabla, y sin ellos la respuesta saldría incompleta. Se resolvería revisando el índice en dev.
