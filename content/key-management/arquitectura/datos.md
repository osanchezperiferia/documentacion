---
title: Datos
summary: Qué almacena Key Management en DynamoDB y qué rutas escriben o leen cada tabla.
---
# Datos

Key Management usa tres tablas DynamoDB. No usa Redis. Cada tabla tiene un nombre que llega desde Parameter Store y modelos de entidad que declaran sus claves.

| Almacén | Tipo | Qué guarda | Escriben | Leen | Detalle |
|---|---|---|---|---|---|
| `key.terms.table-name` | DynamoDB | Aceptación de términos: id, usuario cifrado y fecha | [Guardar términos](../api/terminos/guardar.md) | [Consultar términos](../api/terminos/consultar.md) | PK `id`; GSI `username-index` por `username` |
| `key.notif.table-name` | DynamoDB | Contraseña, estado y resultado de notificación | [Notificar llave](../api/sugerencias/notificar.md) | [Consultar notificaciones fallidas](../api/sugerencias/consultar-notificaciones-fallidas.md) | PK `userName` |
| `key.traceability.table-name` | DynamoDB | Usuario, banco, nombres y fecha de trazabilidad | [Guardar trazabilidad](../api/trazabilidad/guardar.md) | No hay lectura en el código | PK `id`; GSI `username-index` por `userName` |

Las propiedades de nombre están en [KeyParameters.java · 37-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L37-L44).

> **Por validar.** Los dos índices `username-index` se consultan leyendo atributos adicionales. El código no declara qué atributos proyectan los índices.