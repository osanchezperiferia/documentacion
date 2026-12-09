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

## Lo que comparten

- **Cabeceras.** Ninguno lee cabeceras. Solo aplica el filtro de [trazabilidad](../index.md#trazabilidad) que tienen todas las rutas del servicio.
- **Autenticación.** Ninguno recibe tokens ni exige autenticación.
- **Validaciones.** Ninguno valida los datos de entrada: no hay campos obligatorios declarados, y un campo que no llega se procesa como nulo.
- **Respuestas.** Registrar y Consultar responden HTTP 200 aunque la operación no salga bien. El resultado está en el campo `statusCode` del cuerpo.
- **Errores inesperados.** Si ocurre un error que el código no controla, por ejemplo al leer o escribir en la tabla, el servicio responde HTTP 500 y el cuerpo es solo este texto: `Error, please wait a few minutes before you try again.`

> **Por validar.** Qué sistema llama a estos endpoints. El código del servicio no lo indica.

> **Por validar.** Si las respuestas incluyen los campos nulos. El repositorio no configura cómo se generan los JSON, así que los ejemplos muestran solo los campos que el servicio llena.

## Dónde se guardan

Cada sucursal es una fila de una tabla de DynamoDB. Su nombre se lee de la propiedad `qr.branch.dynamodb.name`, que no está en ningún archivo de configuración del repositorio. El servicio tiene activada la lectura de parámetros de AWS Systems Manager Parameter Store (en `bootstrap.yml`).

| Elemento | Definición en el código |
|---|---|
| Clave | `pk = BRANCH#<branchId>` y `sk = METADATA` |
| Índice `merchant-index` | Clave: `merchantId`. Lo usan la consulta y las actualizaciones. |
| Índice `commerce-index` | Clave: `commerceId`, con `cityId` como clave de orden. Lo usa el listado. |
| Índice `city-index` | Clave: `commerceId#cityId`. El servicio llena ese valor al registrar si llegan `commerceId` y `cityId`, pero ningún endpoint consulta este índice. |

En el ambiente `dale-portal-dev`, Parameter Store tiene las dos propiedades que no están en el repositorio, bajo la ruta `/dale-portal-dev/dale-portal-backend-qr-management/`:

| Propiedad | Parámetro | Tipo |
|---|---|---|
| `qr.branch.dynamodb.name` | `qr/branch/dynamodb/name` | SecureString |
| `qr.branch.register.api` | `qr/branch/register/api` | SecureString |

En dev, `qr/branch/dynamodb/name` apunta a la tabla `dale-portal_branches`. Sus tres índices coinciden con los del código y traen **todos los atributos** de la fila, así que la consulta, el listado y las actualizaciones leen la sucursal completa.

> **Por validar.** Los parámetros de los demás ambientes. Solo se revisó la cuenta de dev.
