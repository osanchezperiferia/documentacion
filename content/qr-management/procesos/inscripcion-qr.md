---
title: Inscripción del QR
summary: Cómo inscribe el servicio el QR de un comercio al leer la cola de inscripción, sus códigos de estado y dónde los guarda.
---
# Inscripción del QR

Inscribir el QR es dar de alta el QR de cobro de un comercio. El servicio lo hace en varios pasos cuando recibe un mensaje de la cola de inscripción: busca la cuenta de pago del comercio, registra el QR en un servicio externo y deja en cola la generación del QR. [QrEnrollListener.java · 42-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L42-L53), [RegisterQrHandler.java · 78-204](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L78-L204)

## Cómo avanza

```mermaid
flowchart TD
  accTitle: Pasos de la inscripción del QR y el código que deja cada uno
  A["Llega un mensaje a la cola de inscripción"] --> P["Descifra los datos, lee la caché del usuario y registra el producto"]
  P --> S00["00 · Empezó la inscripción"]
  S00 --> B{"¿Encontró la cuenta de pago?"}
  B -->|No| S02["02 · Se detiene"]
  B -->|Sí| S01["01 · Cuenta encontrada"]
  S01 --> S03["03 · Envía el registro al servicio externo"]
  S03 --> C{"¿El servicio externo registró el QR?"}
  C -->|No| S05["05 · Se detiene con el error"]
  C -->|Sí| S04["04 · QR registrado"]
  S04 --> D["Deja en cola la generación del QR"]
  D --> E{"¿Lo logró?"}
  E -->|No| S07["07 · Falló el envío"]
  E -->|Sí| S06["06 · Generación en cola"]
  S06 --> F["Publica el estado y deja en cola el correo de bienvenida"]
  F --> G{"¿Lo logró?"}
  G -->|No| S07
  G -->|Sí| FIN["Inscripción completa, con 06 como último código"]
```

**Paso a paso del diagrama**

1. Un mensaje de la cola de inscripción inicia el proceso. [QrEnrollListener.java · 42-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L42-L53)
2. Antes de escribir cualquier fila, descifra los datos, lee la caché del usuario y, si llega un token de acceso, registra el producto. Si algo de esto falla, el comercio queda sin filas. [RegisterQrHandler.java · 82-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L82-L100)
3. Escribe `00`. [RegisterQrHandler.java · 102-121](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L102-L121)
4. Busca la cuenta de pago: escribe `01` si la encuentra y `02` si no, y en ese caso se detiene. [RegisterQrHandler.java · 206-247](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L206-L247)
5. Escribe `03` y llama al servicio externo de registro del QR. [RegisterQrHandler.java · 161-172](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L161-L172)
6. Si la respuesta no es un registro exitoso, escribe `05` con el error y se detiene. El cliente HTTP convierte cualquier fallo de la llamada en una respuesta de error, así que este paso también cubre tiempos agotados y respuestas sin JSON. [RegisterQrHandler.java · 174-190](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L174-L190), [RegisterQrConsumerHttp.java · 52-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RegisterQrConsumerHttp.java#L52-L71)
7. Si registró el QR, escribe `04` con la llave que asignó el servicio externo. [RegisterQrHandler.java · 192-201](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L192-L201)
8. Deja en cola la generación del QR y escribe `06`. Si no lo logra, escribe `07`. [RegisterQrHandler.java · 253-259](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L253-L259)
9. Después del `06` publica el estado y deja en cola el correo de bienvenida. Si cualquiera de las dos cosas falla, también escribe `07`, así que el comercio queda con un `06` y un `07` aunque la generación del QR sí quedó en cola. [RegisterQrHandler.java · 260-278](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L260-L278)

Si algo falla entre dos pasos que no tienen código propio, como leer la caché del comercio entre el `00` y el `01`, no se escribe fila nueva: la inscripción queda en el último código escrito. [RegisterQrHandler.java · 140-159](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L140-L159)

Después de cada código, el servicio también publica el estado por una suscripción. [RegisterQrHandler.java · 293-300](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L293-L300)

## Códigos de estado

| `status` | Qué significa | Evidencia |
|---|---|---|
| `00` | Empezó la inscripción | [RegisterQrHandler.java · 102-121](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L102-L121) |
| `01` | Encontró la cuenta de pago del comercio | [RegisterQrHandler.java · 214-218](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L214-L218) |
| `02` | Falló la búsqueda de la cuenta de pago; la inscripción se detiene | [RegisterQrHandler.java · 224-245](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L224-L245) |
| `03` | Va a enviar el registro al servicio externo | [RegisterQrHandler.java · 161-165](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L161-L165) |
| `04` | El servicio externo registró el QR | [RegisterQrHandler.java · 192-197](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L192-L197) |
| `05` | El servicio externo respondió con error; la inscripción se detiene | [RegisterQrHandler.java · 174-189](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L174-L189) |
| `06` | Dejó en cola la generación del QR. Es el último paso de una inscripción completa | [RegisterQrHandler.java · 253-259](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L253-L259) |
| `07` | Falló el envío a la cola de generación, o lo que sigue al `06`: publicar el estado o dejar en cola el correo de bienvenida | [RegisterQrHandler.java · 268-278](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L268-L278) |
| `19` | Se registró un QR físico | [RegisterQrPhysicalHandler.java · 141-145](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L141-L145) |

Los códigos están definidos en [CommonConstant.java · 174-184](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L174-L184).

## Dónde se guarda el estado

Cada paso escribe una fila nueva en una tabla de DynamoDB, sin cambiar las anteriores. Así, un comercio tiene una fila por paso y por cada intento de inscripción. Lo único que reescribe una fila existente es [Validar llaves](../api/inscripcion-qr/validar-llaves.md#qué-fila-actualiza), para guardar en ella el `MerchantID`. [QrTraceRegisterService.java · 31-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceRegisterService.java#L31-L46), [QrTraceRegisterRepositoryDynamodb.java · 43-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/QrTraceRegisterRepositoryDynamodb.java#L43-L45)

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de inscripciones | Tabla de DynamoDB con una fila por paso. A diferencia de la de sucursales, su nombre está fijo en el código, en la constante `TABLE_NAME` | [QrTraceRegisterDynamodbTable.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L25) |
| Clave | `id`, un UUID nuevo por cada fila | [QrTraceRegisterDynamodbTable.java · 42-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L42-L45), [QrTraceRegisterService.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceRegisterService.java#L39) |
| Índice `registry-index` | Clave: `idCommerce`, con `updateDate` como clave de orden. Lo usa la consulta del estado | [QrTraceRegisterDynamodbTable.java · 47-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L47-L62) |
| Atributos | `status`; `updateDate`, el momento de la escritura en milisegundos desde 1970; `description` y `statusCode`, que solo se llenan en algunos pasos; y `stateQrPhysical`, `"false"` en la inscripción y `"true"` en el QR físico | [QrTraceRegisterDynamodbTable.java · 34-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L34-L40), [RegisterQrHandler.java · 111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L111), [RegisterQrPhysicalHandler.java · 160](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L160) |

> **Por validar.** Que `registry-index` proyecte `status`, `description` y `statusCode`. La consulta lee las filas del índice, no de la tabla, y sin esos atributos la respuesta saldría incompleta. Validar llaves también reescribe la fila que leyó del índice, y borraría los atributos que el índice no trajera. Se resolvería revisando el índice en dev.

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Listener | Escucha la cola de la propiedad `aws.sqs.qr-enroll-queue` y pasa cada mensaje al handler | [QrEnrollListener.java · 42-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L42-L53) |
| Handler | Ejecuta la inscripción paso a paso y escribe el código de cada paso | [RegisterQrHandler.java · 78-204](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L78-L204) |
| Caché del usuario y registro del producto | Antes del `00`, descifra los datos, lee la caché del usuario y, si llega un token de acceso, registra el producto | [RegisterQrHandler.java · 82-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L82-L100) |
| Búsqueda de la cuenta de pago | Da el `01` o el `02` | [RegisterQrHandler.java · 206-247](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L206-L247) |
| Cliente del servicio externo de registro | Registra el QR y convierte cualquier fallo de la llamada en una respuesta de error | [RegisterQrConsumerHttp.java · 52-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RegisterQrConsumerHttp.java#L52-L71) |
| Servicio de trazas | Escribe cada fila nueva en la tabla de inscripciones | [QrTraceRegisterService.java · 31-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceRegisterService.java#L31-L46) |
| Tabla de inscripciones | Tabla de DynamoDB con una fila por paso. Ver [Dónde se guarda el estado](#dónde-se-guarda-el-estado) | [QrTraceRegisterDynamodbTable.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L25) |
| Cola de generación del QR | Recibe la generación del QR después del `04` | [RegisterQrHandler.java · 253-259](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L253-L259) |
| Cola del correo de bienvenida | Recibe el correo de bienvenida después del `06` | [RegisterQrHandler.java · 260-278](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L260-L278) |
| Suscripción de estado | Publica el estado después de cada código | [RegisterQrHandler.java · 293-300](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L293-L300) |

El estado de la inscripción se consulta con [Consultar estado de inscripción](../api/inscripcion-qr/consultar-estado.md).
