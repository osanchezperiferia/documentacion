---
title: Introducción
summary: Grupos de endpoints de la API de QR Management y las reglas comunes de sus respuestas.
---
# Introducción

Qué grupos de endpoints tiene la API de QR Management y las reglas que comparten todas sus respuestas. Es una API REST que recibe y devuelve JSON.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Sucursales | Registrar, consultar, listar y actualizar las sucursales de un comercio | 5 | [Sucursales](sucursales/index.md) |

## Cómo responde la API

Estas reglas valen para todos los endpoints. Cada página de endpoint remite aquí y no las repite.

- **HTTP 200 no siempre es éxito.** Muchos endpoints responden HTTP 200 aunque la operación falle. El resultado real va en el campo `statusCode` del cuerpo, junto con `message`.
- **Error interno.** Responde HTTP 500 con el texto plano `Error, please wait a few minutes before you try again.`, no con JSON.
- **Petición sin body.** En los endpoints que exigen body, responde HTTP 400 con el error de Micronaut `Required Body [...] not specified`. La petición no llega al servicio.
- **Campos nulos o vacíos.** Los campos nulos y los de texto vacío (`""`) no aparecen en las respuestas. Es lo que hace Micronaut 3 por defecto, y el repositorio no lo cambia.

**Salida · lo que responde** cuando falta el body (`path` y `href` cambian según el endpoint):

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
      "href": "/v1/qr/branch-office/MERCH-001/name",
      "templated": false
    }
  }
}
```

## Autenticación

El servicio no exige autenticación; un endpoint que reciba un token lo indica en su página.

## Trazabilidad

Cada línea de log de una petición lleva el valor de `x-amzn-requestid` o, si no llega, de `X-Request-ID`; sin ninguna de las dos, el servicio genera uno.
