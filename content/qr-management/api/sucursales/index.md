---
title: Sucursales
summary: Endpoints para registrar, consultar, listar y actualizar las sucursales de un comercio.
---
# Sucursales

Una sucursal es un punto de venta de un comercio. Para crearla, el servicio la registra primero en un proveedor externo, que le asigna un identificador llamado `merchantId`, y después la guarda en una tabla de DynamoDB. Las consultas y las actualizaciones trabajan solo sobre esa tabla.

Todos los endpoints de este grupo están bajo la ruta `/v1/qr/branch-office`.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/qr/branch-office/register` | Registra una sucursal en el proveedor y la guarda. | [Registrar sucursal](registrar.md) |
| GET | `/v1/qr/branch-office/{merchantId}` | Devuelve el detalle de una sucursal. | [Consultar sucursal](consultar.md) |
| GET | `/v1/qr/branch-office/commerce/{commerceId}` | Lista las sucursales de un comercio. | [Listar sucursales de un comercio](listar-por-comercio.md) |
| POST | `/v1/qr/branch-office/{merchantId}/name` | Cambia el nombre de una sucursal. | [Actualizar nombre de sucursal](actualizar-nombre.md) |
| POST | `/v1/qr/branch-office/{merchantId}/account` | Cambia la cuenta bancaria de una sucursal. | [Actualizar cuenta de sucursal](actualizar-cuenta.md) |

## Lo que comparten

- **Acceso.** No están publicados en el API Gateway. Ver [Autenticación](../index.md#autenticación).
- **Cabeceras.** No piden cabeceras propias; solo se usan las [cabeceras comunes](../index.md#cabeceras-comunes) de trazabilidad.
- **Validaciones.** El servicio no valida los datos de entrada: si falta un campo, se procesa como nulo.
- **Respuestas.** Varios endpoints responden HTTP 200 aunque la operación falle. El resultado real está en el campo `statusCode` del cuerpo, así que hay que revisarlo siempre.

## Dónde se guardan

Cada sucursal es una fila de una tabla de DynamoDB, cuyo nombre se configura en el parámetro `qr.branch.dynamodb.name`.

| Elemento | Valor |
|---|---|
| Clave | `pk = BRANCH#<branchId>` y `sk = METADATA` |
| Índice `merchant-index` | Busca por `merchantId`. Lo usan la consulta y las actualizaciones. |
| Índice `commerce-index` | Busca por `commerceId`, ordenado por `cityId`. Lo usa el listado. |
| Índice `city-index` | Busca por `commerceId#cityId`. El servicio lo llena al registrar, pero ningún endpoint lo consulta. |

> **Por validar.** Quién llama a estos endpoints. El código no lo indica y no aparecen en el contrato del API Gateway.

> **Por validar.** Si las respuestas omiten los campos vacíos o nulos. Depende de la configuración de Micronaut, que el repositorio no fija. Los ejemplos muestran solo los campos que el servicio llena.
