---
title: Sucursales
summary: Qué es una sucursal, los 5 endpoints que la gestionan y dónde se guarda.
---
# Sucursales

Qué es una sucursal para QR Management, qué endpoints la gestionan y dónde queda guardada.

## Qué es una sucursal

Una sucursal es una sede de un comercio, con nombre, dirección, ciudad, cuenta bancaria y administrador propios. Pertenece a un comercio por su `commerceId`, y con ese valor se listan las sucursales del comercio. Para consultarla o actualizarla se usa su `merchantId`, que no genera QR Management: lo asigna el servicio de registro de sucursales al registrarla.

Toda sucursal se guarda con estado `ACTIVE`. Ningún endpoint cambia ese estado ni borra sucursales. [BranchProfileBodyFactory.java · 34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchProfileBodyFactory.java#L34)

> **Por validar.** El nombre real del servicio de registro de sucursales. El código solo da su URL (propiedad `qr.branch.register.api`) y lee su respuesta con el modelo `RielesGeneralResponse`; lo sabría el equipo dueño de QR Management.

## Endpoints

Los cinco están bajo `/v1/qr/branch-office`.

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/qr/branch-office/register` | Registra la sucursal en el servicio de registro y la guarda | [Registrar sucursal](registrar.md) |
| GET | `/v1/qr/branch-office/{merchantId}` | Devuelve todos los datos de una sucursal | [Consultar sucursal](consultar.md) |
| GET | `/v1/qr/branch-office/commerce/{commerceId}` | Lista las sucursales de un comercio, con un resumen de cada una | [Listar sucursales de un comercio](listar-por-comercio.md) |
| POST | `/v1/qr/branch-office/{merchantId}/name` | Cambia el nombre de una sucursal | [Actualizar nombre de sucursal](actualizar-nombre.md) |
| POST | `/v1/qr/branch-office/{merchantId}/account` | Cambia la cuenta bancaria de una sucursal | [Actualizar cuenta de sucursal](actualizar-cuenta.md) |

> **Por validar.** Qué sistema llama a estos endpoints; el código del servicio no lo dice. Pista, no confirmada: la documentación del portal menciona una pantalla de cambio de cuenta de una sucursal en el micro de enrollment. Se resolvería con el equipo del portal.

## Dónde se guardan

Cada sucursal es una fila de una tabla de DynamoDB. La consulta, el listado y las actualizaciones solo leen y escriben esa tabla; no llaman al servicio de registro.

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de sucursales | Tabla de DynamoDB con una fila por sucursal. Su nombre sale de la propiedad `qr.branch.dynamodb.name`, que no está en el repositorio | [QrRielesParamStore.java · 41-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/QrRielesParamStore.java#L41-L42) |
| Clave | `pk = BRANCH#<branchId>` y `sk = METADATA`. El `branchId` es un UUID que genera el servicio al registrar | [BranchProfileTable.java · 16-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/BranchProfileTable.java#L16-L17) |
| Índice `merchant-index` | Clave: `merchantId`. Lo usan la consulta y las dos actualizaciones | [BranchProfileTable.java · 72-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/BranchProfileTable.java#L72-L76) |
| Índice `commerce-index` | Clave: `commerceId`, con `cityId` como clave de orden. Lo usa el listado. Ver el aviso de [Listar](listar-por-comercio.md#salida) sobre las filas sin alguno de los dos | [BranchProfileTable.java · 55-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/BranchProfileTable.java#L55-L64) |
| Índice `city-index` | Clave: `commerceId#cityId`. Se llena al registrar si llegan los dos valores, pero ningún endpoint lo consulta | [BranchProfileTable.java · 66-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/BranchProfileTable.java#L66-L70), [BranchProfileDynamoRepository.java · 159-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L159-L164) |

La consulta y las dos actualizaciones leen la fila de `merchant-index`, no de la tabla, y las actualizaciones la reescriben con lo que leyeron. En dev, los tres índices coinciden con los del código y proyectan todos los atributos de la fila: la consulta devuelve la sucursal completa y una actualización solo cambia los campos de su endpoint. [BranchProfileDynamoRepository.java · 102-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L102-L110)
