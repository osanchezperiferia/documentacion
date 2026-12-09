---
title: Introducción
summary: Qué es la API de QR Management, qué grupos de endpoints tiene y cómo responde.
---
# Introducción

La API de QR Management es una **API REST** que recibe y devuelve **JSON**.

## Endpoints

| Grupo | Qué cubre | Endpoints | Ver |
|---|---|---|---|
| Sucursales | Registrar, consultar, listar y actualizar las sucursales de un comercio. | 5 | [Sucursales](sucursales/index.md) |

## Cómo responde la API

Estas reglas valen para todos los endpoints. Cada página de endpoint remite aquí y no las repite.

- **HTTP 200 no siempre es éxito.** Muchos endpoints responden HTTP 200 aunque la operación no salga bien. El resultado real va en el campo `statusCode` del cuerpo, junto con `message`.
- **Error interno.** Responde HTTP 500 con el texto plano `Error, please wait a few minutes before you try again.` No es un objeto JSON.
- **Petición sin body.** En los endpoints que exigen body, responde HTTP 400 con el error de Micronaut `Required Body [...] not specified`. La petición no llega al servicio.
- **Campos nulos.** Los campos con valor nulo no aparecen en las respuestas.

Así llega el error de Micronaut cuando falta el body (`path` y `href` cambian según el endpoint):

```json
{
  "message": "Bad Request",
  "_embedded": {
    "errors": [
      {
        "message": "Required Body [requestDto] not specified",
        "path": "/requestDto"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/v1/qr/branch-office/MERCHANT-EJEMPLO-01/name",
      "templated": false
    }
  }
}
```

## Autenticación

El servicio no exige autenticación; los endpoints que reciben un token lo indican en su página.

## Trazabilidad

Si la petición trae la cabecera `X-Request-ID` (o `x-amzn-requestid`, que gana si llegan las dos), ese valor aparece en cada línea de log de la petición; si no, el servicio genera uno.
