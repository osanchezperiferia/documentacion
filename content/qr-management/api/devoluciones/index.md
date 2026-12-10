---
title: Devoluciones
summary: Qué es una devolución para QR Management, los endpoints del grupo y dónde se guarda el estado.
---
# Devoluciones

Qué es una devolución para QR Management, qué endpoints tiene el grupo y dónde se guarda el estado.

## Qué es

Una devolución es el reverso de un pago con QR que hace el comercio, que se identifica por su `idCommerce`. Cada paso de la devolución deja una fila con un código de estado, y con esas filas se consulta en qué va la última.

Los endpoints del grupo rodean ese proceso: dan la lista de motivos para pedir una devolución, consultan su estado y envían el correo con el comprobante.

La devolución no se hace desde la API: el servicio la procesa al leer una cola. Ver el proceso [Devolución del QR](../../procesos/devolucion-qr.md).

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/v1/qr/transaction/motive` | Devuelve la lista de motivos de devolución, que sale de la configuración | [Listar motivos de devolución](listar-motivos.md) |
| GET | `/v1/qr/transaction` | Devuelve el último estado de devolución de un comercio | [Consultar estado de devolución](consultar-estado.md) |
| POST | `/v1/qr/revtx/email` | Deja en la cola de notificaciones el correo con el comprobante de una devolución | [Enviar correo de devolución](enviar-correo.md) |

Solo la consulta del estado lee la tabla de devoluciones. Ninguno de los tres escribe en ella ni inicia una devolución.

Qué sistema llama a estos endpoints y quién deja el mensaje en la cola de devoluciones están por validar en [Con quién se comunica](../../arquitectura/contexto.md#diagrama).

> **Por validar.** El código no dice si el portal envía el correo después de consultar el estado, ni si sigue el estado con la consulta, con la suscripción o con las dos. Se resolvería con el equipo del portal.

## Dónde se guarda

En la tabla de devoluciones de DynamoDB, una fila por paso. Ver [Dónde se guarda el estado](../../procesos/devolucion-qr.md#dónde-se-guarda-el-estado).
