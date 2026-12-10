---
title: Inscripción del QR
summary: Qué es la inscripción del QR de un comercio, sus códigos de estado, los endpoints documentados del grupo y dónde se guarda el estado.
---
# Inscripción del QR

Qué es la inscripción del QR para QR Management, qué significan sus códigos de estado, qué endpoints del grupo están documentados y dónde se guarda el estado.

## Qué es la inscripción del QR

Inscribir el QR es dar de alta el QR de cobro de un comercio. El servicio lo hace en varios pasos cuando recibe un mensaje de la cola de inscripción: busca la cuenta de pago del comercio, registra el QR en un servicio externo y deja en cola la generación del QR. [QrEnrollListener.java · 42-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L42-L53), [RegisterQrHandler.java · 78-204](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L78-L204)

Cada paso deja una fila con un código de estado, y con esas filas se consulta en qué va la inscripción de un comercio. El comercio se identifica por su `idCommerce`. El registro de un QR físico, con `POST /v1/qr/physical`, también deja una fila con su propio código. [RegisterQrPhysicalHandler.java · 122-146](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L122-L146)

### Códigos de estado

| `status` | Qué significa | Evidencia |
|---|---|---|
| `00` | Empezó la inscripción | [RegisterQrHandler.java · 102-121](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L102-L121) |
| `01` | Encontró la cuenta de pago del comercio | [RegisterQrHandler.java · 214-218](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L214-L218) |
| `02` | Falló la búsqueda de la cuenta de pago; la inscripción se detiene | [RegisterQrHandler.java · 224-245](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L224-L245) |
| `03` | Va a enviar el registro al servicio externo | [RegisterQrHandler.java · 161-165](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L161-L165) |
| `04` | El servicio externo registró el QR | [RegisterQrHandler.java · 192-197](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L192-L197) |
| `05` | El servicio externo respondió con error; la inscripción se detiene | [RegisterQrHandler.java · 174-189](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L174-L189) |
| `06` | Dejó en cola la generación del QR. Es el último paso de una inscripción completa | [RegisterQrHandler.java · 253-259](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L253-L259) |
| `07` | Falló el envío a la cola de generación | [RegisterQrHandler.java · 268-278](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L268-L278) |
| `19` | Se registró un QR físico | [RegisterQrPhysicalHandler.java · 141-145](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L141-L145) |

Los códigos están definidos en [CommonConstant.java · 174-184](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L174-L184).

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/v1/qr` | Devuelve el estado de la inscripción del QR de un comercio | [Consultar estado de inscripción](consultar-estado.md) |

> **Por validar.** Qué sistema llama a la consulta del estado. Cada paso de la inscripción publica además su código por una suscripción (`setQrActivationStatus`), así que falta saber si el portal usa la consulta, la suscripción o las dos. Se resolvería con el equipo del portal. [RegisterQrHandler.java · 293-300](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L293-L300)

## Dónde se guarda el estado

Cada paso escribe una fila nueva en una tabla de DynamoDB; ninguna fila anterior se actualiza. Así, un comercio tiene una fila por paso y por cada intento de inscripción. [QrTraceRegisterService.java · 31-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceRegisterService.java#L31-L46), [QrTraceRegisterRepositoryDynamodb.java · 43-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/QrTraceRegisterRepositoryDynamodb.java#L43-L45)

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de inscripciones | Tabla de DynamoDB con una fila por paso. A diferencia de la de sucursales, su nombre está fijo en el código, en la constante `TABLE_NAME` | [QrTraceRegisterDynamodbTable.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L25) |
| Clave | `id`, un UUID nuevo por cada fila | [QrTraceRegisterDynamodbTable.java · 42-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L42-L45), [QrTraceRegisterService.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceRegisterService.java#L39) |
| Índice `registry-index` | Clave: `idCommerce`, con `updateDate` como clave de orden. Lo usa la consulta del estado | [QrTraceRegisterDynamodbTable.java · 47-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L47-L62) |
| Atributos | `status`; `updateDate`, el momento de la escritura en milisegundos desde 1970; `description` y `statusCode`, que solo se llenan en algunos pasos; y `stateQrPhysical`, `"false"` en la inscripción y `"true"` en el QR físico | [QrTraceRegisterDynamodbTable.java · 34-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L34-L40), [RegisterQrHandler.java · 111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L111), [RegisterQrPhysicalHandler.java · 160](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L160) |

> **Por validar.** Que `registry-index` proyecte `status`, `description` y `statusCode`. La consulta lee las filas del índice, no de la tabla, y sin esos atributos la respuesta saldría incompleta. Se resolvería revisando el índice en dev.
