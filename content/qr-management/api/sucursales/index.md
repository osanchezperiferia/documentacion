---
title: Sucursales
summary: Endpoints para registrar, consultar, listar y actualizar las sucursales de un comercio.
---
# Sucursales

Para crear una sucursal, el servicio la registra primero en un servicio externo de registro de sucursales, que le asigna un identificador llamado `merchantId`, y después la guarda en una tabla de DynamoDB. La consulta, el listado y las actualizaciones trabajan solo sobre esa tabla.

Todos los endpoints de este grupo están bajo la ruta `/v1/qr/branch-office`.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/qr/branch-office/register` | Registra una sucursal en el servicio externo y la guarda. | [Registrar sucursal](registrar.md) |
| GET | `/v1/qr/branch-office/{merchantId}` | Devuelve el detalle de una sucursal. | [Consultar sucursal](consultar.md) |
| GET | `/v1/qr/branch-office/commerce/{commerceId}` | Lista las sucursales de un comercio. | [Listar sucursales de un comercio](listar-por-comercio.md) |
| POST | `/v1/qr/branch-office/{merchantId}/name` | Cambia el nombre de una sucursal. | [Actualizar nombre de sucursal](actualizar-nombre.md) |
| POST | `/v1/qr/branch-office/{merchantId}/account` | Cambia la cuenta de una sucursal. | [Actualizar cuenta de sucursal](actualizar-cuenta.md) |

> **Por validar.** Qué sistema llama a estos endpoints. El código del servicio no lo indica.

## Dónde se guardan

Cada sucursal es una fila de una tabla de DynamoDB. El servicio toma el nombre de la tabla de la propiedad `qr.branch.dynamodb.name`, y la URL del servicio externo de registro de `qr.branch.register.api`. Ninguna de las dos está en el repositorio: el servicio las lee de AWS Systems Manager Parameter Store, cuya lectura está activada en `bootstrap.yml`.

En el ambiente `dale-portal-dev` están bajo la ruta `/dale-portal-dev/dale-portal-backend-qr-management/`:

| Propiedad | Parámetro | Tipo | Valor en dev |
|---|---|---|---|
| `qr.branch.dynamodb.name` | `qr/branch/dynamodb/name` | SecureString | `dale-portal_branches` |
| `qr.branch.register.api` | `qr/branch/register/api` | SecureString | No se consultó. |

La tabla tiene esta clave y estos índices:

| Elemento | Definición |
|---|---|
| Clave | `pk = BRANCH#<branchId>` y `sk = METADATA` |
| Índice `merchant-index` | Clave: `merchantId`. Lo usan la consulta y las actualizaciones. |
| Índice `commerce-index` | Clave: `commerceId`, con `cityId` como clave de orden. Lo usa el listado. |
| Índice `city-index` | Clave: `commerceId#cityId`. El servicio llena ese valor al registrar si llegan `commerceId` y `cityId`, pero ningún endpoint consulta este índice. |

En `dale-portal_branches`, los tres índices coinciden con los del código y traen **todos los atributos** de la fila, así que la consulta, el listado y las actualizaciones leen la sucursal completa.
