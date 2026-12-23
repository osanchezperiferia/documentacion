---
title: Generación de QR
summary: Qué es la traza de generación, los 2 endpoints del grupo y dónde se guarda.
---
# Generación de QR

Qué es la generación de QR para este servicio, qué endpoints la atienden y dónde queda su rastro.

## Qué es

Generar un QR es pedir al servicio externo de generación el contenido del código QR de un comercio a partir de su llave. Este servicio lo hace de dos formas. La generación completa llega por la cola de SQS y deja una traza en cada paso: está en [Generación de QR](../../procesos/generacion-qr.md). La generación directa llega por HTTP, devuelve el resultado en la misma respuesta y no deja trazas.

## Endpoints

Los dos están bajo `/v1/qr/qrcode`.

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/v1/qr/qrcode` | Devuelve la última traza guardada para el comercio | [Consultar estado](consultar-estado.md) |
| POST | `/v1/qr/qrcode/create` | Llama al servicio de generación y devuelve el QR o su error | [Generar QR](generar.md) |

## Dónde se guarda

Las trazas son filas de una tabla de DynamoDB. La generación completa por cola y las URL de tarjeta de exhibición las escriben; Consultar estado las lee. Generar QR no escribe en ella.

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de trazas, `dale-portal_generations_qr` | Una fila por cada paso guardado. Su nombre está fijo en el código | [QrTraceGenerationDynamodbTable.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L27) |
| Clave | `id` como llave de partición, un UUID nuevo en cada escritura, e `idCommerce` como llave de orden | [QrTraceGenerationDynamodbTable.java · 42-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L42-L51) |
| Índice `generate-index` | `idCommerce` como llave de partición y `updateDate` como llave de orden. Lo usa Consultar estado | [QrTraceGenerationDynamodbTable.java · 47-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L47-L48), [QrTraceGenerationDynamodbTable.java · 63-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L63-L64) |

Como cada escritura usa un `id` nuevo, la tabla guarda el historial completo y no solo el último estado. Ver [Datos](../../arquitectura/datos.md).
