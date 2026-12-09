---
title: Errores comunes
summary: Las respuestas de error que puede devolver cualquier endpoint: código HTTP, statusCode, mensaje y cuándo ocurren.
---
# Errores comunes

Cuando algo falla, el servicio responde con un código HTTP de error y, casi siempre, con este cuerpo JSON:

```json
{
  "statusCode": "02",
  "message": "INVALID TOKEN"
}
```

- `statusCode` es un código interno del servicio, en texto. No es el código HTTP.
- `message` explica el error. En los errores de validación es el texto que define cada endpoint.

La única excepción es el error inesperado (HTTP 500), que responde con texto plano, no con JSON.

## Lista de errores

| HTTP | `statusCode` | `message` | Cuándo ocurre |
|---|---|---|---|
| 400 | `400` | `Branch profile not found` | Se quiere cambiar el nombre o la cuenta de una sucursal que no existe. |
| 400 | `02` | `INVALID TOKEN` | El `idtoken` no se puede leer. |
| 412 | `01` | `DISABLED CACHE` | No hay conexión con la caché Redis. |
| 412 | `01` | `PAYMENT ACCOUNT FIND ERROR` | Falla la consulta de la cuenta de pago del comercio. |
| 412 | `02` | `PAYMENT ACCOUNT UNAUTHORIZED` | El servicio de cuentas rechaza la consulta de la cuenta de pago. |
| 412 | `01` | `INVALID COMMERCE ID` | Se consulta el estado de inscripción del QR sin indicar el comercio. |
| 412 | `02` | Texto de la validación | Un valor que debe ser numérico no lo es. |
| 412 | `03` | Texto de la validación | Falta un valor obligatorio. |
| 412 | `04` | Texto de la validación | Un valor supera la longitud máxima. |
| 412 | `07` | Texto de la validación | El banco indicado no existe. |
| 412 | `08` | Texto de la validación | Falta el número de cuenta. |
| 412 | `1` | `RECIPIENT MUST BE ENTERED` | Al enviar un correo, falta el destinatario. |
| 412 | `2` | `YOU MUST ENTER A BODY, TEMPLATE OR EXTERNAL TEMPLATE CODE` | Al enviar un correo, falta el contenido o la plantilla. |
| 412 | `3` | `NOTIFICATION TYPE MUST BE ENTERED` | Al enviar un correo, falta el tipo de notificación. |
| 412 | `4` | `SUBJECT MUST BE ENTERED` | Al enviar un correo, falta el asunto. |
| 412 | `03` | Texto del error de cifrado | No se pudo descifrar el `idtoken`. |
| 500 | — | `Error, please wait a few minutes before you try again.` (texto plano) | Cualquier otro error: un fallo de DynamoDB o de un servicio externo, un dato nulo, etc. |

El mismo `statusCode` puede significar cosas distintas según el error: `01`, `02` y `03` se repiten. Para saber qué pasó, lee el `statusCode` junto con el código HTTP y el `message`.

## A tener en cuenta

- Algunos endpoints no usan esta lista: arman ellos mismos la respuesta de error, con su propio código dentro del cuerpo. La página de cada endpoint lo indica.
- El servicio tiene registrado un error más, `QrReturnStatusException` (HTTP 412), pero hoy ningún endpoint lo produce.

> **Por validar.** Qué responde el servicio cuando el body no es un JSON válido o falta una cabecera obligatoria. Eso lo resuelve Micronaut antes de llegar al código del servicio, y no se puede confirmar si la respuesta la produce Micronaut o el manejador general de este servicio.
