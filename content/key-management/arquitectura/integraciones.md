---
title: Integraciones
summary: Servicios HTTP, almacenamiento y configuración externa usados por Key Management.
---
# Integraciones

Las URL base no están en el repositorio. El servicio las recibe como propiedades. Esta página muestra qué propiedad usa cada llamada y enlaza al detalle de las rutas.

## Servicios HTTP

| Sistema | Para qué | Método | URL | Detalle |
|---|---|---|---|---|
| Cuenta de pago | Completar datos de cuenta y banco | GET | valor de `api.account.configUrl` + `?product=QR` | [Operaciones de llaves](../api/llaves/index.md) |
| Servicio de llaves | Inscribir | POST | valor de `key.enrollment.configUrl` | [Inscribir](../api/llaves/inscribir.md) |
| Servicio de llaves | Consultar | GET | valor de `key.inquiry.configUrl` | [Consultar](../api/llaves/consultar.md) |
| Servicio de llaves | Consultar identidad y suspender | GET | valor de `key.identInquiry.configUrl` | [Consultar identidad](../api/llaves/consultar-identidad.md), [Suspender](../api/llaves/suspender.md) |
| Servicio de llaves | Actualizar, eliminar y bloquear | PUT | valores de `key.updateKeyUrl.configUrl`, `key.accountDelete.configUrl` y `key.blockKeyUrl.configUrl` | [Llaves](../api/llaves/index.md) |
| Autorización por banco | Obtener token | POST | valor de `key.authorization.endpoint-<banco>` | [Sugerencias](../api/sugerencias/consultar.md) |
| Servicio por banco | Sugerir o notificar | POST o PUT | valor de `key.suggestion.<banco>.url` | [Sugerencias](../api/sugerencias/index.md) |

## Otros

| Integración | Para qué | Evidencia |
|---|---|---|
| Parameter Store | Cargar valores seguros y URLs | [bootstrap.yml · 7-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/bootstrap.yml#L7-L14) |
| S3 | Descargar el certificado para el cliente Apache | [SslConfig.java · 20-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/SslConfig.java#L20-L24) |
| DynamoDB | Guardar datos propios del servicio | [DynamodbConfiguration.java · 18-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/aws/dynamo/DynamodbConfiguration.java#L18-L31) |